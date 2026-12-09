const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../src/sync.js','utf8');
function part(a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i,a);return src.slice(i,j)}
const run=s=>vm.runInContext(s,ctx);
const pack=desc=>({nt_moshkel_v1:JSON.stringify({rows:[{dev:'A',caseRef:'a',desc}]})});
let base=pack('old'),local=pack('mine'),remote=pack('other'),state={sha:'old',iv:'old'},writes=0,answer,allowed=true,fail='',messages=[];
const ctx=vm.createContext({
 LKEY:'log',UKEY:'users',PREV:'prev',CALC:{},QUIET:{},LABEL:{},cfg:{},T:{squash:100},
 window:{ntDept:{mine:()=>allowed},prompt:()=>answer},myDevs:()=>null,canWrite:()=>true,
 mode:()=>'w',fullWriter:()=>true,isAdmin:()=>true,st:()=>state,stSet:x=>Object.assign(state,x),
 collect:()=>({...local}),baseGet:()=>base,baseSet:x=>base=x,hashOf:JSON.stringify,
 getRef:()=>state.sha==='saved'?'saved':'remote',getFile:()=>({w:{iv:'new'}}),unseal:()=>({keys:remote}),pick:x=>x,
 applyKeys:x=>{local=x;return true},outgoing:x=>x,touchSeen:()=>false,logMake:()=>[],seal:()=>({}),
 putFile:()=>{writes++;if(fail)throw Error(fail);return 'saved'},
 setPhase:(p,n)=>{ctx.phase=p;ctx.note=n},setStage:()=>{},checkMe:()=>true,toast:x=>messages.push(x),fmtAt:()=>'',
 conflict:null,waiting:false,busy:false,incoming:null,needCode:false,frames:[],document:{hidden:true}
});
run(part('const IDF=','IDF.nt_kharid9_v1=')+'\n'+part('/* ---------- ادغام سه‌طرفه','/* ---------- تاریخچه تغییرات')+part('function errText','\n}')+'\n}\n'+part('async function sync(opt)','function unsent'));
(async()=>{
 const retry=()=>ctx.sync({manual:true,reviewIssues:true});
 await ctx.sync({});assert.equal(ctx.phase,'err');assert.equal(writes,0);assert.deepEqual(local,pack('mine'));
 allowed=false;answer='1';await retry();assert.match(ctx.note,/دسترسی/);assert.equal(writes,0);
 allowed=true;answer=null;await retry();assert.equal(writes,0);assert.equal(state.sha,'old');
 answer='۲';await retry();assert.equal(local.nt_moshkel_v1,remote.nt_moshkel_v1);
 local=pack('offline');fail='NET';await retry();assert.equal(ctx.phase,'off');assert.equal(local.nt_moshkel_v1,pack('offline').nt_moshkel_v1);
 fail='MOVED';messages=[];await retry();assert.equal(ctx.phase,'err');assert.equal(messages.length,0);
 fail='';await retry();assert.equal(state.sha,'saved');assert.equal(ctx.phase,'ok');
 state={sha:'old',iv:'old'};base=pack('old');local=pack('mine');answer='۱';
 await retry();assert.equal(state.sha,'saved');assert.equal(base.nt_moshkel_v1,pack('mine').nt_moshkel_v1);
 const db={a:'old',b:'untouched',prev:'backup'};
 Object.assign(ctx,{collect:()=>({a:db.a,b:db.b}),localStorage:{setItem(k,v){if(k==='c')throw Error('quota');db[k]=v},removeItem(k){delete db[k]}}});
 run('let deferSince=0;'+part('function applyKeys(keys,opt)','\n}')+'\n}');
 assert.throws(()=>ctx.applyKeys({a:'new',c:'large'},{now:true}),/FULL/);
 assert.deepEqual(db,{a:'old',b:'untouched',prev:'backup'});
 console.log('PASS conflict, scope, cancellation, offline retry, contention and quota rollback');
})().catch(e=>{console.error(e);process.exitCode=1});
