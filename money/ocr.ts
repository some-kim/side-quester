// iPhone and Android: reading receipts is planned, so images are attached as they are.
export type Picture={data:ArrayBuffer;mime:string};
export const canRead=false;
export const shrinkImage=async(p:Picture):Promise<Picture>=>p;
export const readImageText=async(_p:Picture):Promise<string>=>'';
