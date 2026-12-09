const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8'),s=read('sync.js');
const slice=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
const sha='a'.repeat(40);
let target=sha,posts=0,status=201;
const ctx=vm.createContext({window:{},phase:'ok',busy:false,waiting:false,conflict:null,hashOf:JSON.stringify,
 outgoing:x=>x,collect:()=>({}),baseGet:()=>({}),st:()=>({sha,hash:'{}'}),getRef:()=>sha,
 repoPath:()=>'/fake',bkName:()=> 'fake',gh:async(path,o)=>{
 if(o.method==='POST'){posts++;return {ok:status===201,status}}
 return {ok:true,json:async()=>({object:{sha:target}})}
 }});
vm.runInContext(slice('function requireBackupSync','async function bkNow'),ctx);
(async()=>{
 await ctx.bkTag('man');status=422;await ctx.bkTag('man');
 target='b'.repeat(40);await assert.rejects(ctx.bkTag('pre'),e=>!!e.text);
 ctx.waiting=true;await assert.rejects(ctx.bkTag('man'),e=>!!e.text);assert.equal(posts,3);
 ctx.waiting=false;ctx.collect=()=>({unsent:true});await assert.rejects(ctx.bkTag('pre'),e=>!!e.text);assert.equal(posts,3);
 const save=new Function('lsSet','pinGet','pinHash','newSalt','b','m','PINK','v1','return (async()=>{'+slice('b.disabled=true;\n    try{\n      const salt=newSalt()', 'pinMark(); pinLocked=false;')+'return true})()');
 for(const ok of [true,false]){
 const b={};let error=false;
 const success=await save(()=>ok,()=>({s:'s',h:'h'}),async()=>'h',()=>'s',b,()=>error=true,'key','dummy');
 assert.equal(!!success,ok);assert.equal(error,!ok);if(!ok)assert.equal(b.disabled,false);
 }
 vm.runInContext(read('stops.js'),ctx);
 const stop=ctx.window.ntStops;
 assert.equal(stop.dur('۲۳:۳۰','٠١:١٥'),105);
 assert.equal(stop.dur('23:30','24:00'),30);
 assert.equal(stop.dur('13:70','15:00'),null);
 const stops=[['۰۷:۰۰','۱۵:۰۰'],['08:50','09:20'],['23:30','00:30'],['08:00',''],['bad','12:00'],['23:30','00:30','1405/01/02']].map(([from,to,toD])=>({dev:'A',from,to,toD}));
 ctx.localStorage={getItem:()=>JSON.stringify({'1405/01/01|صبح':{stops}})};
 const data=stop.list('1405/01/01','1405/01/01',{prog:false});
 assert.deepEqual(Array.from(data,x=>x.min).sort(),[420,15,60,null,null,60].sort());
 console.log('PASS backup verification, PIN save and stop durations');
})().catch(e=>{console.error(e);process.exitCode=1});
