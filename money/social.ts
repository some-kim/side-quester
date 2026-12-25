import {Challenge, Member, Entry, CheckIn, earned, money, daysBetween, displayDate} from '../shared/challenge';
export type CompetitionFormat='income'|'first1000'|'streams'|'business90'|'consistent'|'fitness'|'seed100'|'teams'|'growth';
export type Format = {id:CompetitionFormat; title:string; detail:string; icon:string; ready:boolean};
export const FORMATS:Format[]=[
 {id:'income',title:'Annual money race',detail:'Earn the most side income during the challenge.',icon:'trophy-outline',ready:true},
 {id:'first1000',title:'First to $1,000',detail:'Reach $1,000 earned first. Same-day finishers tie.',icon:'flag-outline',ready:true},
 {id:'streams',title:'Five income streams',detail:'Count the different categories you earn from.',icon:'layers-outline',ready:true},
 {id:'business90',title:'90-day business sprint',detail:'Most earned from Business-category entries over 90 days.',icon:'rocket-outline',ready:true},
 {id:'consistent',title:'Most consistent earner',detail:'Score by completed biweekly check-ins.',icon:'calendar-outline',ready:true},
 {id:'fitness',title:'Steps + Core',detail:'A fitness challenge scored on daily steps and core days.',icon:'footsteps-outline',ready:true},
 {id:'seed100',title:'Turn $100 into $1,000',detail:'Requires a separate starting-capital ledger and budget rules.',icon:'wallet-outline',ready:false},
 {id:'teams',title:'Team vs. team',detail:'Requires team assignment and a choice of total or per-person scoring.',icon:'people-outline',ready:false},
 {id:'growth',title:'Highest percentage growth',detail:'Requires an agreed baseline and rules for zero-dollar starts.',icon:'trending-up-outline',ready:false},
];
export const formatInfo=(id?:string)=>FORMATS.find(f=>f.id===id)??FORMATS[0];
export type Comment={id:string;challenge_id:string;entry_id:string;user_id:string;body:string;created_at:string};
export const AWARDS=[{id:'creative',title:'Most creative side hustle',description:'A resourceful way to earn outside the usual paths.'},{id:'helpful',title:'Best teammate',description:'The friend who shares ideas and cheers everyone on.'},{id:'resourceful',title:'Most resourceful',description:'Someone who made the most of what they had.'}] as const;
export type AwardId=typeof AWARDS[number]['id'];
export type Vote={challenge_id:string;quarter:string;category:AwardId;voter_id:string;nominee_id:string};
export type RankAlert={id:string;challenge_id:string;message:string;date:string;read:boolean};
export const DEMO_COMMENTS:Comment[]=[
 {id:'s-c1',challenge_id:'demo',entry_id:'d1',user_id:'a',body:'Love this! How did you find your first website client?',created_at:'2027-02-24T18:00:00Z'},
 {id:'s-c2',challenge_id:'demo',entry_id:'d2',user_id:'m',body:'That is an incredible win!',created_at:'2027-02-23T21:00:00Z'},
 {id:'s-c3',challenge_id:'demo',entry_id:'d3',user_id:'r',body:'I’d love to try tutoring too.',created_at:'2027-02-21T18:00:00Z'}
];
export const DEMO_VOTES:Vote[]=[
 {challenge_id:'demo',quarter:'2027-Q1',category:'creative',voter_id:'j',nominee_id:'a'},
 {challenge_id:'demo',quarter:'2027-Q1',category:'creative',voter_id:'a',nominee_id:'m'},
 {challenge_id:'demo',quarter:'2027-Q1',category:'creative',voter_id:'m',nominee_id:'me'},
 {challenge_id:'demo',quarter:'2027-Q1',category:'helpful',voter_id:'r',nominee_id:'a'}
];
export const DEMO_ALERTS:RankAlert[]=[{id:'demo-alert-1',challenge_id:'demo',message:'You’re in second place. Jordan is currently leading the money race.',date:'2027-02-26',read:false}];
export const getQuarter=(date:string)=>date.slice(0,4)+'-Q'+(Math.floor((Number(date.slice(5,7))-1)/3)+1);
export function positiveStreams(entries:Entry[]){const sums=new Map<string,number>();for(const e of entries)sums.set(e.category,(sums.get(e.category)??0)+earned(e));return [...sums.values()].filter(v=>v>0).length}
function firstGoalDate(es:Entry[],target=100000){const dates=[...new Set(es.map(e=>e.earned_on))].sort();let total=0;for(const d of dates){total+=es.filter(e=>e.earned_on===d).reduce((a,e)=>a+earned(e),0);if(total>=target)return d;}return null;}
export function standings(members:Member[],entries:Entry[],checks:CheckIn[],format?:string){
 const f=formatInfo(format);const rows=members.map(m=>{const es=entries.filter(e=>e.user_id===m.user_id);const total=es.reduce((a,e)=>a+earned(e),0);let score=total;let finish:string|null=null;let label=money(total);
 if(f.id==='streams'){score=positiveStreams(es);label=score+(score===1?' stream':' streams');}
 else if(f.id==='consistent'){score=new Set(checks.filter(c=>c.user_id===m.user_id).map(c=>c.period)).size;label=score+(score===1?' check-in':' check-ins');}
 else if(f.id==='first1000'){finish=firstGoalDate(es);score=finish?1e12-Date.parse(finish)/86400000:total;label=finish?'Reached '+displayDate(finish):money(total)+' / $1,000';}
 else if(f.id==='business90'){score=es.filter(e=>e.category==='Business').reduce((a,e)=>a+earned(e),0);label=money(score);}
 return {...m,total,score,finish,label};}).sort((a,b)=>b.score-a.score||a.display_name.localeCompare(b.display_name));
 return rows.map(m=>({...m,rank:rows.findIndex(x=>x.score===m.score)+1}));
}
export const MILESTONES=[{id:'first',name:'First dollar',target:100,icon:'flash-outline'},{id:'hundred',name:'Triple digits',target:10000,icon:'cash-outline'},{id:'thousand',name:'1K club',target:100000,icon:'medal-outline'},{id:'five',name:'5K club',target:500000,icon:'trophy-outline'},{id:'ten',name:'10K club',target:1000000,icon:'diamond-outline'}];
export function achievements(entries:Entry[],checks:CheckIn[],user:string){
 const es=entries.filter(e=>e.user_id===user);const total=es.reduce((a,e)=>a+earned(e),0);const streams=positiveStreams(es);const count=new Set(checks.filter(c=>c.user_id===user).map(c=>c.period)).size;
 return [...MILESTONES.map(m=>({...m,description:'Earn '+money(m.target),progress:Math.max(0,Math.min(1,total/m.target)),unlocked:total>=m.target})),{id:'streams',name:'Diversified',icon:'layers-outline',description:'Earn from 5 categories',progress:Math.min(1,streams/5),unlocked:streams>=5},{id:'check',name:'Showing up',icon:'calendar-outline',description:'Complete 4 biweekly check-ins',progress:Math.min(1,count/4),unlocked:count>=4}];
}
export function cumulativeSeries(entries:Entry[],user:string,challenge:Challenge,now:string){
 const end=now<challenge.starts_on?challenge.starts_on:now>challenge.ends_on?challenge.ends_on:now;
 const actual=entries.filter(e=>e.user_id===user);
 const weeks=Math.max(1,Math.ceil((daysBetween(challenge.starts_on,end)+1)/7));
 const first=Math.max(0,weeks-12);
 return Array.from({length:weeks-first},(_,i)=>{const week=first+i;return {week:week+1,total:actual.filter(e=>Math.floor(daysBetween(challenge.starts_on,e.earned_on)/7)<=week).reduce((a,e)=>a+earned(e),0)}});
}

export function bestMonth(entries:Entry[],quarter:string){
 const totals=new Map<string,{user_id:string;month:string;total:number}>();
 for(const e of entries.filter(e=>getQuarter(e.earned_on)===quarter)){
  const month=e.earned_on.slice(0,7),key=e.user_id+'|'+month;
  const old=totals.get(key);totals.set(key,{user_id:e.user_id,month,total:(old?.total??0)+earned(e)});
 }
 const best=Math.max(0,...[...totals.values()].map(x=>x.total));
 return best>0?[...totals.values()].filter(x=>x.total===best):[];
}
