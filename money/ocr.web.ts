export type Picture={data:ArrayBuffer;mime:string};
export const canRead=true;
type Worker={recognize:(b:Blob)=>Promise<{data:{text:string}}>;terminate:()=>Promise<unknown>};
type Tesseract={createWorker:(lang:string,mode:number,options:object)=>Promise<Worker>};
const global=()=>(window as unknown as {Tesseract?:Tesseract}).Tesseract;

// Phone photos are large and can carry location data. Redrawing fixes both.
export async function shrinkImage(p:Picture):Promise<Picture>{
  const image=await createImageBitmap(new Blob([p.data],{type:p.mime}));
  const scale=Math.min(1,2200/Math.max(image.width,image.height));
  const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
  const draw=canvas.getContext('2d')!;draw.fillStyle='#fff';draw.fillRect(0,0,canvas.width,canvas.height);draw.drawImage(image,0,0,canvas.width,canvas.height);image.close();
  const blob=await new Promise<Blob|null>(done=>canvas.toBlob(done,'image/jpeg',.88));
  if(!blob)throw new Error('Could not open that image.');
  return {data:await blob.arrayBuffer(),mime:'image/jpeg'};
}
let loading:Promise<void>|undefined;
const load=()=>loading??=new Promise<void>((done,fail)=>{const el=document.createElement('script');el.src='/ocr/tesseract.min.js';el.onload=()=>done();el.onerror=()=>{loading=undefined;el.remove();fail(new Error('Could not load the reader.'));};document.head.appendChild(el);});
export async function readImageText(p:Picture):Promise<string>{
  const work=(async()=>{
    await load();const base=window.location.origin+'/ocr';
    const worker=await global()!.createWorker('eng',1,{workerPath:base+'/worker.min.js',corePath:base,langPath:base,errorHandler:()=>{}});
    try{return (await worker.recognize(new Blob([p.data],{type:p.mime}))).data.text;}finally{await worker.terminate();}
  })();
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{return await Promise.race([work,new Promise<never>((_,fail)=>{timer=setTimeout(()=>fail(new Error('Reading took too long.')),60000);})]);}finally{clearTimeout(timer);}
}
