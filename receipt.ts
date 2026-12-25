// Picks an amount, date and description out of text read from a receipt.
// These are only suggestions: the person checks them before saving.
export type ReceiptFields={amount?:string;date?:string;title?:string};
const MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const GOOD=/received|paid you|sent you|you got|payment|deposit|payout|earned|total|amount/i;
const BAD=/balance|available|subtotal|sub total|\bfees?\b|\btax\b|\btip\b|discount|change due|card ending|limit/i;
const iso=(y:number,m:number,d:number)=>{const t=new Date(Date.UTC(y,m-1,d));return t.getUTCMonth()===m-1&&t.getUTCDate()===d?t.toISOString().slice(0,10):undefined;};
const shift=(day:string,n:number)=>new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);

function findAmount(lines:string[]){
  let best:{score:number;value:number}|undefined;
  lines.forEach((line,i)=>{
    for(const m of line.matchAll(/([+-]?)\s?(\$|USD)?\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{2})?(?![\d.,/:%-]*\d)/gi)){
      if(!m[2]&&!m[4])continue;
      const value=Number(m[3].replace(/,/g,'')+(m[4]??''));
      if(!(value>0&&value<=1e6))continue;
      // A label on this line counts more than one on the line above it.
      const label=GOOD.test(line)||BAD.test(line)?line:lines[i-1]??'';
      const score=(BAD.test(label)?-6:GOOD.test(label)?4:0)+(m[2]?2:0)+(m[4]?1:0)+(m[1]==='+'?2:m[1]==='-'?-2:0);
      if(!best||score>best.score||(score===best.score&&value>best.value))best={score,value};
    }
  });
  return best&&best.score>=0?best.value.toFixed(2):undefined;
}
function findDate(text:string,today:string){
  const year=Number(today.slice(0,4)),found:(string|undefined)[]=[];
  const month=(s:string)=>MONTHS.indexOf(s.slice(0,3).toLowerCase())+1;
  // Without a year, use the most recent time that day happened.
  const add=(y:string|undefined,m:number,d:number)=>{if(y)found.push(iso(y.length===2?2000+Number(y):Number(y),m,d));else{const v=iso(year,m,d);found.push(v&&v>today?iso(year-1,m,d):v);}};
  for(const m of text.matchAll(/\b(20\d{2})-(\d{2})-(\d{2})\b/g))add(m[1],Number(m[2]),Number(m[3]));
  // Whole month names only, on one line, so "MARKET 12" is not March 12.
  const name='(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  for(const m of text.matchAll(new RegExp('\\b'+name+'\\.?[ ]+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?[ ]+(20\\d{2}))?','gi')))add(m[3],month(m[1]),Number(m[2]));
  for(const m of text.matchAll(new RegExp('\\b(\\d{1,2})[ ]+'+name+'\\b\\.?(?:,?[ ]+(20\\d{2}))?','gi')))add(m[3],month(m[2]),Number(m[1]));
  for(const m of text.matchAll(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2}|\d{2})\b/g))add(m[3],Number(m[1]),Number(m[2]));
  const date=found.find(d=>d&&d<=today);
  if(date)return date;
  if(/\byesterday\b/i.test(text))return shift(today,-1);
  if(/\btoday\b/i.test(text))return today;
}
function findTitle(lines:string[]){
  for(const line of lines){const m=line.match(/^\W*(?:for|memo|note|description|what'?s it for)\s*[:\-]?\s+(.{3,})$/i);if(m&&/[a-z]{3}/i.test(m[1]))return m[1].trim().slice(0,100);}
}
export function readReceiptText(text:string,today:string):ReceiptFields{
  const lines=text.split(/\n/).map(l=>l.trim()).filter(Boolean);
  return {amount:findAmount(lines),date:findDate(text,today),title:findTitle(lines)};
}
