// Scoring for the Steps + Core challenge. Same formula as the group's spreadsheet:
// Overall = square root of (Step Score x Core Score), with each one capped at 125%.
import {addDays,Challenge,daysBetween,Member} from '../shared/challenge';
export type FitnessDay={challenge_id:string;user_id:string;day:string;steps:number;core:boolean;plank_seconds:number|null};
export const CORE_MINUTES=10,SCORE_CAP=1.25;
export const DEFAULT_GOALS={steps:8000,core:16};
// People can fill in or fix days until this long after the last day.
export const GRACE_DAYS=2;

export const isFitness=(c:{format?:string})=>c.format==='fitness';
export const goals=(c:Challenge)=>({steps:c.step_target??DEFAULT_GOALS.steps,core:c.core_goal??DEFAULT_GOALS.core});
export const lastDayToLog=(c:Challenge)=>addDays(c.ends_on,GRACE_DAYS);
export const canLog=(c:Challenge,now:string)=>now>=c.starts_on&&now<=lastDayToLog(c);
export const percent=(score:number)=>Math.round(score*100)+'%';
export const count=(n:number)=>Math.round(n).toLocaleString('en-US');
const latest=(c:Challenge,now:string)=>now<c.ends_on?now:c.ends_on;

// How many days the step average covers. Missed days count as 0 steps, but
// today only counts once it has been logged.
export function daysCounted(mine:FitnessDay[],c:Challenge,now:string){
 if(now<c.starts_on)return 0;
 const through=daysBetween(c.starts_on,latest(c,now))+1;
 return now<=c.ends_on&&!mine.some(d=>d.day===now)?through-1:through;
}
export type FitnessResult={user_id:string;display_name:string;score:number;overall:number;rank:number;label:string;steps:number;average:number;coreDays:number;stepScore:number;coreScore:number;firstPlank:number|null;lastPlank:number|null;bestPlank:number|null;plankGain:number|null};
export function fitnessStandings(members:Member[],days:FitnessDay[],c:Challenge,now:string):FitnessResult[]{
 const goal=goals(c);
 const rows=members.map(m=>{
  const mine=days.filter(d=>d.user_id===m.user_id&&d.day>=c.starts_on&&d.day<=c.ends_on).sort((a,b)=>a.day.localeCompare(b.day));
  const steps=mine.reduce((a,d)=>a+d.steps,0),n=daysCounted(mine,c,now),average=n?steps/n:0,coreDays=mine.filter(d=>d.core).length;
  const stepScore=Math.min(average/goal.steps,SCORE_CAP),coreScore=Math.min(coreDays/goal.core,SCORE_CAP),overall=Math.round(Math.sqrt(stepScore*coreScore)*1e6)/1e6;
  const planks=mine.flatMap(d=>d.plank_seconds?[d.plank_seconds]:[]),firstPlank=planks[0]??null,lastPlank=planks[planks.length-1]??null;
  return {user_id:m.user_id,display_name:m.display_name,overall,score:overall*100,label:percent(overall),steps,average,coreDays,stepScore,coreScore,firstPlank,lastPlank,bestPlank:planks.length?Math.max(...planks):null,plankGain:planks.length>1?lastPlank!/firstPlank!-1:null};
 }).sort((a,b)=>b.overall-a.overall||b.coreDays-a.coreDays||a.display_name.localeCompare(b.display_name));
 // More core days breaks a tie. If those match too, the rank is shared.
 return rows.map(r=>({...r,rank:r.overall?rows.findIndex(x=>x.overall===r.overall&&x.coreDays===r.coreDays)+1:rows.filter(x=>x.overall>0).length+1}));
}

export function fitnessHeadline(ranks:FitnessResult[],me:string,c:Challenge,now:string){
 if(now<c.starts_on)return 'The race starts soon';
 const over=now>lastDayToLog(c),first=ranks.filter(r=>r.rank===1),lead=first[0],mine=ranks.find(r=>r.user_id===me);
 if(!lead?.overall)return over?'Nobody scored this time':'Nobody’s on the board yet';
 const winning=mine?.rank===1;
 if(first.length>1)return over?'It’s a tie':winning?'You’re tied for first':'It’s a tie at the top';
 if(over)return winning?'You won!':lead.display_name+' won';
 const other=winning?ranks[1]:mine,points=Math.round(lead.overall*100)-Math.round((other?.overall??0)*100);
 if(winning&&!other)return 'You’re on the board';
 if(!points)return winning?'You’re just ahead of '+other!.display_name:lead.display_name+' is just ahead of you';
 return (winning?'You lead '+other!.display_name:lead.display_name+' leads you')+' by '+points+(points===1?' point':' points');
}

export type Award={id:string;title:string;detail:string;icon:string;winners:FitnessResult[];value:string};
// Everyone tied for an award shares it.
export function awards(ranks:FitnessResult[]):Award[]{
 const best=(id:string,title:string,detail:string,icon:string,of:(r:FitnessResult)=>number|null,show:(n:number)=>string):Award=>{const top=Math.max(0,...ranks.map(r=>of(r)??0));return {id,title,detail,icon,winners:top>0?ranks.filter(r=>of(r)===top):[],value:top>0?show(top):''};};
 return [
  best('average','Step Queen','Best daily average','footsteps-outline',r=>r.average,count),
  best('total','Most Total Steps','','walk-outline',r=>r.steps,count),
  best('core','Core Queen','Most core days','flame-outline',r=>r.coreDays,n=>n+(n===1?' day':' days')),
  best('plank','Longest Plank Hold','','timer-outline',r=>r.bestPlank,n=>n+' sec'),
  best('improved','Most Improved Plank','First hold to latest','trending-up-outline',r=>r.plankGain,n=>'+'+Math.round(n*100)+'%'),
 ];
}

// The seven days shown when logging, ending on `last`.
export const week=(c:Challenge,last:string)=>[...Array(7)].map((_,i)=>addDays(last,i-6)).filter(d=>d>=c.starts_on);
export const newestDay=(c:Challenge,now:string)=>latest(c,now);
export const missedDays=(mine:FitnessDay[],c:Challenge,now:string)=>{const out:string[]=[];if(now<c.starts_on)return out;for(let d=c.starts_on;d<now&&d<=c.ends_on;d=addDays(d,1))if(!mine.some(x=>x.day===d))out.push(d);return out;};
// A month as calendar cells, Monday first. null is a blank before the 1st.
export function monthCells(month:string){const first=month+'-01',blanks=(new Date(first+'T00:00:00Z').getUTCDay()+6)%7,cells:(string|null)[]=Array(blanks).fill(null);for(let d=first;d.startsWith(month);d=addDays(d,1))cells.push(d);return cells;}
export const addMonths=(month:string,n:number)=>{const d=new Date(month+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7);};
export const dayName=(d:string,style:'short'|'long'='short')=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{weekday:style,timeZone:'UTC'});
export const monthName=(m:string)=>new Date(m+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'long',timeZone:'UTC'});

// What someone typed on the Log a day screen, checked and ready to save.
export function readDay(steps:string,core:boolean|null,plank:string):{error:string}|{steps:number;core:boolean;plank_seconds:number|null}{
 const s=steps.replace(/[,\s]/g,''),p=plank.trim();
 if(!/^\d+$/.test(s))return {error:'Enter your steps as a whole number, like 8500. Use 0 if you don’t know.'};
 if(Number(s)>200000)return {error:'That’s more than 200,000 steps. Check the number.'};
 if(core===null)return {error:'Choose Yes or No for core.'};
 if(p&&(!/^\d+$/.test(p)||Number(p)<1||Number(p)>7200))return {error:'Enter your plank hold in seconds, like 60, or leave it blank.'};
 return {steps:Number(s),core,plank_seconds:p?Number(p):null};
}
export function checkGoals(start:string,end:string,steps:string,core:string){
 const length=daysBetween(start,end)+1,s=Number(steps.replace(/[,\s]/g,'')),c=Number(core);
 if(length>366)return 'A fitness challenge can last up to one year.';
 if(!Number.isInteger(s)||s<1000||s>100000)return 'Choose a daily step target from 1,000 to 100,000.';
 if(!Number.isInteger(c)||c<1)return 'Enter how many core days to aim for.';
 if(c>length)return 'The core goal can’t be more than the '+length+(length===1?' day':' days')+' in the challenge.';
 return '';
}
// Suggests the next full calendar month.
export function nextMonth(now:string){const m=addMonths(now.slice(0,7),1);return {name:monthName(m)+' Steps + Core',start:m+'-01',end:addDays(addMonths(m,1)+'-01',-1)};}
