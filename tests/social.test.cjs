const test=require('node:test'), assert=require('node:assert/strict'),ts=require('typescript'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const d=fs.mkdtempSync(path.join(os.tmpdir(),'sidequest-social-'));
for(const name of ['challenge','social']){const code=ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',name+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;fs.writeFileSync(path.join(d,name+'.js'),code);}
const {standings,achievements,cumulativeSeries,positiveStreams,bestMonth}=require(path.join(d,'social.js'));
const {DEMO_ENTRIES,DEMO_CHALLENGE,DEMO_MEMBERS,DEMO_CHECKINS}=require(path.join(d,'challenge.js'));
test('annual scoring uses side income',()=>assert.equal(standings(DEMO_MEMBERS,DEMO_ENTRIES,[],'income')[0].total,310000));
test('first to $1000 awards earliest date, not largest income',()=>assert.equal(standings(DEMO_MEMBERS,DEMO_ENTRIES,[],'first1000')[0].user_id,'j'));
test('income streams count each category once',()=>assert.equal(positiveStreams([{category:'Business',gross_cents:1000,expense_cents:0},{category:'Business',gross_cents:500,expense_cents:0},{category:'Freelance',gross_cents:1000,expense_cents:0}]),2));
test('check-ins count once per period',()=>assert.equal(standings(DEMO_MEMBERS,[],[...DEMO_CHECKINS,...DEMO_CHECKINS],'consistent')[0].score,1));
test('milestones unlock at threshold',()=>assert.equal(achievements(DEMO_ENTRIES,[], 'me').find(x=>x.id==='thousand').unlocked,true));
test('cumulative timeline ends at correct total',()=>assert.equal(cumulativeSeries(DEMO_ENTRIES,'me',DEMO_CHALLENGE,'2027-02-26').at(-1).total,185000));
test('best month compares monthly earnings within the quarter',()=>{const best=bestMonth(DEMO_ENTRIES,'2027-Q1');assert.equal(best[0].user_id,'j');assert.equal(best[0].month,'2027-02');assert.equal(best[0].total,205000);});
test.after(()=>fs.rmSync(d,{recursive:true,force:true}));
