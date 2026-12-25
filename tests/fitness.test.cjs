const test=require('node:test'),assert=require('node:assert/strict'),load=require('./load.cjs');
const F=load('fitness/scoring'),{DEMO_FITNESS:G,DEMO_DAYS}=load('fitness/demo'),{DEMO_MEMBERS:M,DEMO_DATE}=load('shared/challenge');
const day=(user_id,n,steps,core=false,plank_seconds=null)=>({challenge_id:'x',user_id,day:'2027-02-'+String(n).padStart(2,'0'),steps,core,plank_seconds});
const run=(user,steps,core,plank=()=>null)=>[...Array(28)].map((_,i)=>day(user,i+1,steps,i<core,plank(i)));
const two=[{user_id:'a',display_name:'Ana'},{user_id:'b',display_name:'Ben'}],after='2027-03-10';
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' is not '+y);
test('matches the spreadsheet: square root of step score times core score, capped',()=>{
 const [a,b]=F.fitnessStandings(two,[...run('a',9600,12),...run('b',20000,28)],G,after).sort((x,y)=>x.user_id.localeCompare(y.user_id));
 near(a.stepScore,1.2);near(a.coreScore,.75);near(a.overall,Math.sqrt(1.2*.75));near(b.overall,1.25);
 assert.equal(F.fitnessStandings([two[0]],run('a',9000,0),G,after)[0].overall,0);
});
test('missed days count as zero, and today only counts once logged',()=>{
 const d=[day('a',1,8000),day('a',3,8000)],avg=now=>F.fitnessStandings([two[0]],d,G,now)[0].average;
 near(avg('2027-02-03'),16000/3);near(avg('2027-02-04'),16000/3);near(avg('2027-02-05'),4000);near(avg('2027-02-28'),16000/27);near(avg('2027-03-01'),16000/28);
 assert.equal(F.fitnessStandings(two,[],G,'2027-01-20')[0].average,0);
 assert.equal(F.fitnessStandings(two,[],G,'2027-02-01')[0].average,0);
});
test('days outside the challenge do not count',()=>assert.equal(F.fitnessStandings([two[0]],[{...day('a',1,9000),day:'2027-01-31'}],G,after)[0].steps,0));
test('more core days wins a tie, and a full tie shares the rank',()=>{
 // Same overall score: 5,000 steps with 16 core days, 10,000 steps with 8.
 const r=F.fitnessStandings(two,[...run('a',10000,8),...run('b',5000,16)],G,after);
 assert.equal(r[0].overall,r[1].overall);assert.deepEqual(r.map(x=>[x.user_id,x.rank]),[['b',1],['a',2]]);
 assert.deepEqual(F.fitnessStandings(two,[...run('a',8000,16),...run('b',8000,16)],G,after).map(x=>x.rank),[1,1]);
});
test('awards',()=>{
 const r=F.fitnessStandings(two,[...run('a',9000,10,i=>i===0?30:i===8?60:null),...run('b',8000,20,i=>i===0?100:i===8?90:null)],G,after),w=Object.fromEntries(F.awards(r).map(x=>[x.id,[x.winners.map(p=>p.user_id).join(),x.value]]));
 assert.deepEqual(w,{average:['a','9,000'],total:['a','252,000'],core:['b','20 days'],plank:['b','100 sec'],improved:['a','+100%']});
 assert.ok(F.awards(F.fitnessStandings(two,[],G,after)).every(x=>!x.winners.length));
 assert.equal(F.awards(F.fitnessStandings(two,[...run('a',9000,10),...run('b',9000,10)],G,after))[0].winners.length,2);
});
test('headlines',()=>{
 const h=(days,now,me='a')=>F.fitnessHeadline(F.fitnessStandings(two,days,G,now),me,G,now),d=[...run('a',8000,16),...run('b',8000,4)];
 assert.equal(h(d,'2027-02-28'),'You lead Ben by 50 points');assert.equal(h(d,'2027-02-28','b'),'Ana leads you by 50 points');
 assert.equal(h(d,'2027-03-02'),'You lead Ben by 50 points');assert.equal(h(d,'2027-03-03'),'You won!');assert.equal(h(d,'2027-03-03','b'),'Ana won');
 assert.equal(h([],'2027-01-20'),'The race starts soon');assert.equal(h([],'2027-02-02'),'Nobody’s on the board yet');
});
test('logging stays open two days after the end',()=>assert.deepEqual(['2027-01-31','2027-02-01','2027-03-02','2027-03-03'].map(d=>F.canLog(G,d)),[false,true,true,false]));
test('checks what people type',()=>{
 assert.deepEqual(F.readDay('9,240',true,''),{steps:9240,core:true,plank_seconds:null});assert.deepEqual(F.readDay('0',false,'60'),{steps:0,core:false,plank_seconds:60});
 for(const x of [['',true,''],['12.5',true,''],['-5',true,''],['900000',true,''],['100',null,''],['100',true,'1:30'],['100',true,'0']])assert.ok(F.readDay(...x).error);
 assert.equal(F.checkGoals('2027-02-01','2027-02-28','8,000','16'),'');
 for(const x of [['2027-02-01','2027-02-10','8000','16'],['2027-02-01','2027-02-28','50','16'],['2027-02-01','2027-02-28','8000','1.5'],['2027-01-01','2028-03-01','8000','16']])assert.ok(F.checkGoals(...x));
});
test('calendar',()=>{assert.equal(F.monthCells('2027-02').length,28);assert.equal(F.monthCells('2027-05').indexOf('2027-05-01'),5);assert.deepEqual(F.nextMonth('2026-12-25'),{name:'January Steps + Core',start:'2027-01-01',end:'2027-01-31'});assert.equal(F.nextMonth('2027-01-31').end,'2027-02-28');assert.deepEqual(F.missedDays([day('a',1,5)],G,'2027-02-04'),['2027-02-02','2027-02-03']);});
test('the demo is a real race',()=>{const r=F.fitnessStandings(M,DEMO_DAYS,G,DEMO_DATE);assert.equal(new Set(r.map(x=>x.rank)).size,5);assert.ok(r.find(x=>x.user_id==='me').rank===2);});
