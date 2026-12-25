// Lets the tests load the app's TypeScript files, folders included.
const ts=require('typescript'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.join(__dirname,'..'),out=fs.mkdtempSync(path.join(os.tmpdir(),'sidequest-'));
for(const folder of ['shared','money','fitness']){
 if(!fs.existsSync(path.join(root,folder)))continue;fs.mkdirSync(path.join(out,folder));
 for(const f of fs.readdirSync(path.join(root,folder)).filter(f=>f.endsWith('.ts')))fs.writeFileSync(path.join(out,folder,f.replace('.ts','.js')),ts.transpileModule(fs.readFileSync(path.join(root,folder,f),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText);
}
module.exports=name=>require(path.join(out,name+'.js'));
