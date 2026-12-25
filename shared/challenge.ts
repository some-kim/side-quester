export type Member = { user_id: string; display_name: string };
export type Challenge = { id: string; name: string; starts_on: string; ends_on: string; invite_code: string; owner_id: string; format?: string; rules_text?: string | null; prize_text?: string | null; step_target?: number | null; core_goal?: number | null };
export type Entry = { id: string; challenge_id: string; user_id: string; title: string; category: string; earned_on: string; gross_cents: number; expense_cents: number; proof_kept: boolean; proof_uploaded?: boolean; proof_shared?: boolean; created_at?: string };
export type CheckIn = { challenge_id: string; user_id: string; period: number };
export const CATEGORIES = ['Freelance', 'Reselling', 'Tutoring', 'Creatives', 'Gig work', 'Business', 'Investment profit', 'Other'];
export const RULES = [
  ['Earn outside your regular job','No 9–5 income.'],
  ['Earned money only','No gifts, gambling, or inheritance.'],
  ['Investment limit','A maximum of $1,000 of your own money for investing.'],
  ['Keep proof','Save redacted statements or receipts separately; members can request verification.'],
  ['Check in every two weeks','Share your totals with the group.'],
  ['Play safely','No illegal activity or risking your life.'],
  ['Quarterly bonus prizes','Celebrate categories such as best month.'],
  ['Final reveal','Present your results and what you did at the end of the year.'],
  ['Dropouts','Forfeit the $200 contribution agreed upon by your group.'],
];
export const DEMO_DATE='2027-02-26';
export const DEMO_USER='me';
export const DEMO_CHALLENGE: Challenge={id:'demo',name:'2027 Money Challenge',starts_on:'2027-01-01',ends_on:'2027-12-31',invite_code:'DEMO27',owner_id:DEMO_USER};
export const DEMO_MEMBERS: Member[]=[{user_id:'me',display_name:'You'},{user_id:'j',display_name:'Jordan'},{user_id:'a',display_name:'Avery'},{user_id:'m',display_name:'Morgan'},{user_id:'r',display_name:'Riley'}];
const sample = (id:string,user_id:string,title:string,category:string,earned_on:string,gross_cents:number):Entry=>({id,challenge_id:'demo',user_id,title,category,earned_on,gross_cents,expense_cents:0,proof_kept:true});
export const DEMO_ENTRIES:Entry[]=[
  sample('d1','me','Website project','Freelance','2027-02-24',57500),
  sample('d2','j','Brand design','Freelance','2027-02-23',110000),
  sample('d3','a','Weekend tutoring','Tutoring','2027-02-21',18000),
  sample('d4','me','Python tutoring','Tutoring','2027-02-19',25000),
  sample('d5','m','Photography booking','Creatives','2027-02-14',35000),
  sample('d6','r','Local errands','Gig work','2027-02-11',20000),
  sample('d7','me','Landing page build','Freelance','2027-02-07',65000),
  sample('d8','j','Reselling sneakers','Reselling','2027-02-06',95000),
  sample('d9','a','Freelance editing','Freelance','2027-02-05',90000),
  sample('d10','m','Art commissions','Creatives','2027-01-25',43000),
  sample('d11','r','Craft market','Business','2027-01-23',35000),
  sample('d12','me','Data cleanup contract','Freelance','2027-01-20',37500),
  sample('d13','j','Consulting project','Freelance','2027-01-12',105000)
];
export const DEMO_CHECKINS: CheckIn[]=['j','a','m','r'].map(user_id=>({challenge_id:'demo',user_id,period:5}));
export const money=(cents:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:cents%100===0?0:2,minimumFractionDigits:cents%100===0?0:2}).format(cents/100);
// The app only tracks the amount earned; expense_cents is a legacy column, always saved as 0.
export const earned=(e:Entry)=>e.gross_cents;
export const localDay=()=>{const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(t=>parts.find(p=>p.type===t)?.value??'').join('-')};
const dayMs=86400000;
export const daysBetween=(a:string,b:string)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/dayMs);
export const periodFor=(c:Challenge,date:string)=>date<c.starts_on||date>c.ends_on?0:Math.floor(daysBetween(c.starts_on,date)/14)+1;
export const displayDate=(s:string)=>new Date(s+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
export const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export const rankMembers=(members:Member[],entries:Entry[])=>{const sorted=members.map(m=>({...m,total:entries.filter(e=>e.user_id===m.user_id).reduce((x,e)=>x+earned(e),0)})).sort((a,b)=>b.total-a.total||a.display_name.localeCompare(b.display_name));return sorted.map((m)=>({...m,rank:sorted.findIndex(x=>x.total===m.total)+1}));};
export type Proposal={id:string;challenge_id:string;proposer_id:string;starts_on:string;ends_on:string;rules_text:string|null;prize_text:string|null;status:'open'|'approved'|'rejected'|'withdrawn';created_at:string;proposal_votes:{voter_id:string;approve:boolean}[]};
export const votesNeeded=(members:number)=>Math.floor(members/2)+1;
export const addDays=(day:string,n:number)=>new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
// Up to `limit` people, always including you.
export function onStage<R extends {user_id:string}>(ranks:R[],me:string,limit=5):R[]{const top=ranks.slice(0,limit);if(top.some(r=>r.user_id===me)||!ranks.some(r=>r.user_id===me))return top;return [...top.slice(0,limit-1),ranks.find(r=>r.user_id===me)!];}
// First place in the middle: 4th, 2nd, 1st, 3rd, 5th.
export function podiumOrder<X>(list:X[]){const out:X[]=[];list.forEach((x,i)=>i%2?out.unshift(x):out.push(x));return out;}
