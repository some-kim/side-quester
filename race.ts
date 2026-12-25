// The numbers behind the Race screen: who is ahead, who moved, and the graph.
import {daysBetween,earned,money} from './challenge';
import type {Challenge,CheckIn,Entry,Member} from './challenge';
import {formatInfo,positiveStreams,standings} from './social';
export type Ranked=ReturnType<typeof standings>[number];
export const addDays=(day:string,n:number)=>new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
export const possessive=(name:string)=>name+'’s';
export const isMoneyRace=(format?:string)=>['income','business90'].includes(formatInfo(format).id);

// Up to `limit` people, always including you.
export function onStage(ranks:Ranked[],me:string,limit=5){const top=ranks.slice(0,limit);if(top.some(r=>r.user_id===me)||!ranks.some(r=>r.user_id===me))return top;return [...top.slice(0,limit-1),ranks.find(r=>r.user_id===me)!];}
// First place in the middle: 4th, 2nd, 1st, 3rd, 5th.
export function podiumOrder<X>(list:X[]){const out:X[]=[];list.forEach((x,i)=>i%2?out.unshift(x):out.push(x));return out;}

// Places gained (+) or lost (-) over the last four weeks.
export function movement(members:Member[],entries:Entry[],checks:CheckIn[],challenge:Challenge,now:string){
 const then=addDays(now,-28),moved:Record<string,number>={};
 if(then<challenge.starts_on||formatInfo(challenge.format).id==='consistent')return moved;
 const before=standings(members,entries.filter(e=>e.earned_on<=then),checks,challenge.format);
 if(!before.some(r=>r.score>0))return moved;
 for(const r of standings(members,entries,checks,challenge.format))moved[r.user_id]=before.find(b=>b.user_id===r.user_id)!.rank-r.rank;
 return moved;
}
export function headline(ranks:Ranked[],me:string,challenge:Challenge,now:string){
 const mine=ranks.find(r=>r.user_id===me),first=ranks.filter(r=>r.rank===1),lead=first[0],scored=ranks.some(r=>r.score>0);
 if(now<challenge.starts_on)return 'The race starts soon';
 const over=now>challenge.ends_on;
 if(!scored)return over?'Nobody scored this time':'Nobody’s on the board yet';
 const winning=mine?.rank===1;
 if(first.length>1)return over?'It’s a tie':winning?'You’re tied for first':'It’s a tie at the top';
 if(over)return winning?'You won!':lead.display_name+' won';
 if(!isMoneyRace(challenge.format))return winning?'You’re in the lead':possessive(lead.display_name)+' in the lead';
 if(winning)return ranks.length>1?'You’re ahead by '+money(lead.score-ranks[1].score):'You’re on the board';
 return possessive(lead.display_name)+' ahead by '+money(lead.score-(mine?.score??0));
}
const share=(a:number,max:number)=>max>0?a/max:0;
function traits(id:string,entries:Entry[],checks:CheckIn[],start:string){const mine=entries.filter(e=>e.user_id===id),weeks=new Map<number,number>();
 for(const e of mine){const w=Math.floor(daysBetween(start,e.earned_on)/7);weeks.set(w,(weeks.get(w)??0)+earned(e));}
 return {total:mine.reduce((a,e)=>a+earned(e),0),checks:new Set(checks.filter(c=>c.user_id===id).map(c=>c.period)).size,streams:positiveStreams(mine),best:Math.max(0,...weeks.values()),proof:share(mine.filter(e=>e.proof_uploaded||e.proof_kept).length,mine.length)};
}
export const bestWeek=(id:string,entries:Entry[],start:string)=>traits(id,entries,[],start).best;
// Each point is a share of the group's best, from 0 to 1.
export function compare(ids:string[],members:Member[],entries:Entry[],checks:CheckIn[],start:string){
 const all=new Map(members.map(m=>[m.user_id,traits(m.user_id,entries,checks,start)])),max=(k:'total'|'checks'|'streams'|'best')=>Math.max(0,...[...all.values()].map(t=>t[k]));
 return {labels:['Earned','Check-ins','Streams','Best week','Receipts'],shapes:ids.map(id=>{const t=all.get(id)??traits(id,entries,checks,start);return [share(t.total,max('total')),share(t.checks,max('checks')),share(t.streams,max('streams')),share(t.best,max('best')),t.proof];})};
}
// Running totals by day, for the "Over time" graph.
export function raceLines(ids:string[],entries:Entry[],start:string){return ids.map(id=>{let total=0;const points=entries.filter(e=>e.user_id===id&&e.earned_on>=start).sort((a,b)=>a.earned_on.localeCompare(b.earned_on)).map(e=>({day:daysBetween(start,e.earned_on),total:total+=earned(e)}));return {id,points,total};});}
// Keeps labels from covering each other. Takes positions from top to bottom.
export function spread(ys:number[],gap:number,bottom:number){const out=[...ys];for(let i=1;i<out.length;i++)out[i]=Math.max(out[i],out[i-1]+gap);let limit=bottom;for(let i=out.length-1;i>=0;i--){out[i]=Math.min(out[i],limit);limit=out[i]-gap;}return out;}
export function monthTicks(start:string,end:string){const out:{day:number;label:string}[]=[];const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];let d=start.slice(8)==='01'?start:nextMonth(start);while(d<=end){out.push({day:daysBetween(start,d),label:names[Number(d.slice(5,7))-1]});d=nextMonth(d);}const step=Math.ceil(out.length/6);return out.filter((_,i)=>i%step===0);}
const nextMonth=(d:string)=>{const y=Number(d.slice(0,4)),m=Number(d.slice(5,7));return m===12?`${y+1}-01-01`:`${y}-${String(m+1).padStart(2,'0')}-01`;};
