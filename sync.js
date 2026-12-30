const Cloud=(()=>{
let db,auth,ready,uid,rows=null,show=()=>{},listening=false;
try{firebase.initializeApp(firebaseConfig);auth=firebase.auth();db=firebase.database()}catch(e){console.warn(e)}
const warn=e=>console.warn(e);
function signIn(){
 if(!db)return Promise.reject('offline');
 return ready||(ready=new Promise((ok,no)=>{
  const off=auth.onAuthStateChanged(u=>{if(u){off();uid=u.uid;ok()}else auth.signInAnonymously().catch(e=>{ready=null;no(e)})});
 }));
}
let queue=Promise.resolve();
const run=f=>{queue=queue.then(signIn).then(f).catch(warn)};
const me=()=>db.ref('students/'+uid);
let watching=false;
function presence(){
 if(watching)return;watching=true;
 db.ref('.info/connected').on('value',s=>{if(s.val()&&uid){const r=me().child('online');r.onDisconnect().set(false);r.set(true)}});
}
let who='';
return{
 start(name,roll,topic,total){run(async()=>{
  const old=(await me().once('value')).val();
  if(old&&old.roll&&old.roll!==roll){await me().child('online').set(false);await me().child('online').onDisconnect().cancel();await auth.signOut();ready=null;await signIn();listening=false}
  who=name;
  await me().update({name,roll,topic,total,done:0,score:0,online:true,at:firebase.database.ServerValue.TIMESTAMP});
  presence();
 })},
 progress(done,score){run(()=>me().update({done,score,at:firebase.database.ServerValue.TIMESTAMP}))},
 finish(score,total,topic){run(async()=>{
  await me().child('attempts').transaction(n=>(n||0)+1);
  const key=topic.replace(/[.#$\[\]\/]/g,' ');
  await db.ref('board/'+uid+'/'+key).transaction(b=>!b||score>b.score?{name:who,score,total,topic}:b);
 })},
 board(cb){show=cb;if(rows)cb(rows);signIn().then(()=>{
  if(listening)return;listening=true;
  db.ref('board').on('value',s=>{rows=Object.values(s.val()||{}).flatMap(u=>[u,...Object.values(u)]).filter(x=>x&&typeof x==='object'&&x.topic);show(rows)},e=>{listening=false;warn(e)});
 }).catch(warn)},
 remove(){run(async()=>{await me().remove();await db.ref('board/'+uid).remove()})}
};
})();
