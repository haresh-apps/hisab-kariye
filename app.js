const API_URL='https://script.google.com/macros/s/AKfycbwh_STUe3i10pP-ZuYMzFrcIECPioWzdtHbVyi6rt7sfWJA0eAcrlDLLmARx6SLdB_k/exec', CUR='₹', PAY_URL='https://rzp.io/l/YOUR_PAYMENT_LINK';
// ---- Google Sheets backend client (talks to Code.gs web app) ----
const api=async(action,d={})=>{if(API_URL.includes('PASTE'))return{data:null,error:{message:'API_URL is not set. Paste your Apps Script Web app URL at the top of app.js.'}};try{const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,token:localStorage.getItem('hisab_tok'),...d})});
 const tx=await r.text();let j;try{j=JSON.parse(tx)}catch(_){return{data:null,error:{message:'Server sent a web page instead of data. In Apps Script, redeploy as Web app with Access = Anyone, and use the URL ending in /exec.'}}}return j.error?{data:null,error:{message:j.error}}:{data:j.data,error:null}}catch(e){return{data:null,error:{message:'Network error. Check API_URL and internet.'}}}};
const sb=(()=>{let AC=[],LC=null,HC=null,POLL=null,CBS=[],last='';
 const home=()=>{if(!HC||Date.now()-HC.t>3000)HC={t:Date.now(),p:api('home')};return HC.p};
 const ld=g=>{if(!LC||LC.g!==g||Date.now()-LC.t>1500)LC={g,t:Date.now(),p:api('load',{gid:g})};return LC.p};
 function q(t){let f={},op='sel',pl,cols='';
  const o={select(c){cols=c||'';return o},eq(k,v){f[k]=v;return o},in(k,a){f[k]=a;return o},order(){return o},limit(){return o},insert(p){op='ins';pl=p;return o},delete(){op='del';return o},then(a,b){return run().then(a,b)}};
  async function run(){
   if(op=='ins'){LC=HC=null;return api(t=='expenses'?'addExpense':'addSettlement',{gid:pl.group_id,...pl})}
   if(op=='del'){LC=HC=null;return api('delExpense',{id:f.id})}
   if(t=='profiles'){const r=await home();return r.error?r:{data:[{pro:r.data.pro}],error:null}}
   if(t=='group_members'&&cols.includes('groups(')){const r=await home();return r.error?r:{data:r.data.groups,error:null}}
   if(t=='expenses'&&Array.isArray(f.group_id)){const r=await home();return r.error?r:{data:r.data.previews,error:null}}
   const r=await ld(f.group_id);if(r.error)return r;
   return{data:t=='group_members'?r.data.members:t=='expenses'?r.data.expenses:r.data.settlements,error:null}}
  return o}
 const me=e=>({id:e,email:e});
 return{from:q,
  auth:{getSession:async()=>{if(!localStorage.getItem('hisab_tok'))return{data:{session:null}};const r=await home();
    if(r.error){localStorage.removeItem('hisab_tok');return{data:{session:null}}}return{data:{session:{user:me(r.data.email)}}}},
   onAuthStateChange:cb=>{AC.push(cb);return{}},
   signInWithOtp:async({email})=>({error:(await api('sendOtp',{email})).error}),
   verifyOtp:async({email,token})=>{const r=await api('verifyOtp',{email,code:token});if(r.error)return{error:r.error};
    localStorage.setItem('hisab_tok',r.data.token);HC=null;AC.forEach(c=>c('SIGNED_IN',{user:me(r.data.email)}));return{error:null}},
   signOut:async()=>{localStorage.removeItem('hisab_tok');HC=LC=null;AC.forEach(c=>c('SIGNED_OUT',null))}},
  channel:n=>{const c={on(a,b,cb){if(!CBS.includes(cb))CBS.push(cb);return c},
    subscribe(){clearInterval(POLL);last='';POLL=setInterval(async()=>{if(document.hidden)return;const r=await api('ver',{gid:n.slice(1)});
     if(r.error)return;if(last&&r.data!==last)CBS.forEach(f=>f());last=r.data},8000);return c}};CBS=[];return c},
  removeChannel:()=>{clearInterval(POLL);CBS=[]},
  rpc:async(n,a)=>{HC=LC=null;return n=='create_group'?api('createGroup',{name:a.gname,myname:a.myname}):api('joinGroup',{code:a.c,myname:a.myname})}}})();

const COL=['#d4a017','#1f9d7a','#3b82f6','#e0457b','#8b5cf6','#f97316','#14b8a6','#ef4444'];
const KW={'🛒':'grocer|sabzi|vegetable|milk|fruit|egg|atta|rice|dal','🍲':'food|dinner|lunch|pizza|biryani|chai|tea|snack','🏠':'rent','💡':'electric|light|bijli','📶':'wifi|internet|recharge','🔥':'gas|cylinder','💧':'water','🚕':'uber|ola|auto|petrol|cab','🎬':'movie|party|netflix|trip','🧹':'maid|clean|soap|bai|cook'};
const ico=t=>{t=t.toLowerCase();for(const k in KW)if(new RegExp(KW[k]).test(t))return k;return '📦'};
let PRO=false,CH=null,cv='cat',cm='paid',U=null,G=null,V='login',GL=[],M=[],X=[],T=[],ch=null,email='',part=[],payer=null,o=false,sh=false,LP={};
const A=document.getElementById('app'),$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nm=id=>(M.find(m=>m.user_id===id)||{name:'?'}).name,ci=id=>Math.max(0,M.findIndex(m=>m.user_id===id));
const money=n=>CUR+(Math.round(n*100)/100).toLocaleString('en-IN');
const hm=t=>new Date(t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
const dl=t=>{const d=new Date(t),n=new Date(),k=x=>x.toDateString();return k(d)==k(n)?'Today':k(d)==k(new Date(n-864e5))?'Yesterday':d.toLocaleDateString([], {day:'numeric',month:'long',year:'numeric'})};
const av=(n,i,c='')=>`<div class="av ${c}" style="background:${COL[i%8]}">${esc((n||'?')[0]).toUpperCase()}</div>`;
const err=e=>alert(e.message||e);
sb.auth.getSession().then(({data})=>{U=data.session?.user||null;route()});
sb.auth.onAuthStateChange((_,s)=>{const u=s?.user||null;if(u?.id!==U?.id){U=u;route()}});
function route(){if(!U){V='login';G=null;return login()}V=G?V:'list';G?load():list()}

function login(step=1){V='login';A.innerHTML=`<div class="lg"><div style="display:flex;align-items:center;gap:14px;margin-bottom:6px"><img src="icon.svg" class="lgi big" alt=""><h1 class="brand" style="margin:0;font-size:34px">હિસાબ કરીએ</h1></div><p style="opacity:.85;margin:0 0 18px">Chat your expenses. Settle with ease.</p><div class="c">`+(step==1
 ?`<b>Enter your email</b><input id="em" type="email" placeholder="you@email.com" value="${esc(email)}"><button class="btn" onclick="sendOtp()">Send code</button>`
 :`<b>Enter the code</b><div class="mu">Sent to ${esc(email)}</div><input id="cd" inputmode="numeric" maxlength="8" placeholder="– – – – – –"><button class="btn" onclick="verify()">Verify</button><button class="btn g" onclick="login(1)">Change email</button>`)+`</div></div>`}
async function sendOtp(){email=$('#em').value.trim();if(!email)return;const{error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});error?err(error):login(2)}
async function verify(){const{error}=await sb.auth.verifyOtp({email,token:$('#cd').value.trim(),type:'email'});if(error)err(error)}

async function list(){V='list';
 const{data,error}=await sb.from('group_members').select('name,groups(id,name,code)').eq('user_id',U.id);if(error)return err(error);
 GL=data.map(r=>r.groups).filter(Boolean);LP={};const pr=await sb.from('profiles').select('pro').eq('user_id',U.id);PRO=!!(pr.data&&pr.data[0]&&pr.data[0].pro);
 if(GL.length){const{data:x}=await sb.from('expenses').select('group_id,amt,descr,created_at').in('group_id',GL.map(g=>g.id)).order('created_at',{ascending:false}).limit(150);(x||[]).forEach(e=>{if(!LP[e.group_id])LP[e.group_id]=e})}
 A.innerHTML=`<div class="hd"><img src="icon.svg" class="lgi" alt=""><b class="brand" style="flex:1;font-size:21px">હિસાબ કરીએ</b><button class="ib" title="Logout" onclick="if(confirm('Logout?'))sb.auth.signOut()">⏻</button></div>
 <div class="list">${GL.map((g,i)=>{const e=LP[g.id];return `<div class="it" onclick="openG(${i})">${av(g.name,i)}<div class="m"><div class="r1"><b>${esc(g.name)}</b><span>${e?dl(e.created_at):''}</span></div><p>${e?`${money(e.amt)} · ${esc(e.descr)}`:'Tap to add the first expense'}</p></div></div>`}).join('')||'<p class="mu" style="padding:30px;text-align:center">No groups yet.<br>Tap + to create your flat group or join with a code.</p>'}</div>
 <button class="fab" onclick="sh=!sh;list2()">＋</button>${sh?`<div class="sheet"><button onclick="mk()">Create new group</button><button class="g" onclick="jn()">Join with invite code</button><button class="g" onclick="sh=false;list2()">Cancel</button></div>`:''}`}
function list2(){list()}
async function mk(){sh=false;if(!PRO&&GL.length>=1)return paywall();const g=prompt('Group name (e.g. Flat 302)');if(!g)return;const n=prompt('Your name');if(!n)return;const{data,error}=await sb.rpc('create_group',{gname:g,myname:n});error?err(error):enter(data)}
async function jn(){sh=false;if(!PRO&&GL.length>=1)return paywall();const c=prompt('Invite code');if(!c)return;const n=prompt('Your name');if(!n)return;const{data,error}=await sb.rpc('join_group',{c,myname:n});error?err(error):enter(data)}
function openG(i){enter(GL[i])}
function enter(g){G=g;V='chat';payer=U.id;part=[];o=false;if(ch)sb.removeChannel(ch);
 ch=sb.channel('g'+g.id);['expenses','settlements','group_members'].forEach(t=>ch.on('postgres_changes',{event:'*',schema:'public',table:t,filter:'group_id=eq.'+g.id},load));ch.subscribe();load()}
async function load(){if(!G)return;const[m,x,t]=await Promise.all([sb.from('group_members').select('user_id,name').eq('group_id',G.id),
 sb.from('expenses').select('*').eq('group_id',G.id).order('created_at'),sb.from('settlements').select('*').eq('group_id',G.id).order('created_at')]);
 if(m.error||x.error||t.error)return err(m.error||x.error||t.error);M=m.data;X=x.data;T=t.data;
 if(!part.length)part=M.map(a=>a.user_id);part=part.filter(p=>M.some(a=>a.user_id===p));V=='info'?info():V=='charts'?charts():chat()}

function bal(){const b={};M.forEach(m=>b[m.user_id]=0);X.forEach(e=>{b[e.payer]=(b[e.payer]||0)+e.amt;e.part.forEach(p=>b[p]=(b[p]||0)-e.amt/e.part.length)});T.forEach(s=>{b[s.from_user]+=s.amt;b[s.to_user]-=s.amt});return b}
function plan(){const b=bal(),d=[],c=[];for(const k in b){const v=Math.round(b[k]*100)/100;v>.01?c.push([k,v]):v<-.01&&d.push([k,-v])}
 const r=[];let i=0,j=0;d.sort((a,b)=>b[1]-a[1]);c.sort((a,b)=>b[1]-a[1]);while(i<d.length&&j<c.length){const a=Math.min(d[i][1],c[j][1]);r.push({from:d[i][0],to:c[j][0],amt:Math.round(a*100)/100});d[i][1]-=a;c[j][1]-=a;if(d[i][1]<.01)i++;if(c[j][1]<.01)j++}return r}

function chat(){V='chat';const keep=$('#tx')?.value||'',had=document.activeElement?.id=='tx';
 const it=[...X.map(e=>({k:'x',e,t:e.created_at})),...T.map(s=>({k:'s',s,t:s.created_at}))].sort((a,b)=>a.t<b.t?-1:1);let last='',h='';
 it.forEach(i=>{const d=dl(i.t);if(d!==last){h+=`<div class="dp"><span>${d}</span></div>`;last=d}
  if(i.k=='s'){h+=`<div class="sy"><span>💸 ${esc(nm(i.s.from_user))} paid ${esc(nm(i.s.to_user))} ${money(i.s.amt)}</span></div>`;return}
  const e=i.e,me=e.payer==U.id;
  h+=`<div class="b ${me?'out':'in'}" onclick="delX('${e.id}','${e.created_by}')">${me?'':`<div class="nm" style="color:${COL[ci(e.payer)%8]}">${esc(nm(e.payer))}</div>`}<div class="amt">${money(e.amt)}</div><div>${e.cat||'📦'} ${esc(e.descr)}</div><div class="sub">Split ${e.part.length===M.length?'equally':e.part.length+' ways'} · ${money(e.amt/e.part.length)} each</div><div class="tm">${hm(e.created_at)}${me?'<span class="tk">✓✓</span>':''}</div></div>`});
 if(!it.length)h='<div class="sy"><span>🔒 Type like “450 vegetables” to add an expense</span></div>';
 A.innerHTML=`<div class="hd"><button class="ib" onclick="G=null;V='list';ch&&sb.removeChannel(ch);list()">←</button>${av(G.name,0)}<div class="t" onclick="info()"><b>${esc(G.name)}</b><small>${M.map(m=>esc(m.name)).join(', ')}</small></div><button class="ib" onclick="info()">⋮</button></div>
 <div class="chat" id="fd">${h}</div>
 ${o?`<div class="opts"><select id="py" onchange="payer=this.value">${M.map(m=>`<option value="${m.user_id}" ${m.user_id==payer?'selected':''}>Paid by ${esc(m.name)}${m.user_id==U.id?' (you)':''}</option>`).join('')}</select><div class="mu">Split between:</div>${M.map(m=>`<span class="ch ${part.includes(m.user_id)?'on':''}" onclick="tp('${m.user_id}')">${esc(m.name)}</span>`).join('')}</div>`:''}
 <div class="bar"><button class="ib" onclick="o=!o;chat()" title="Payer &amp; split">＋</button><input id="tx" placeholder="Message – e.g. 450 vegetables" value="${esc(keep)}" onkeydown="if(event.key=='Enter')add()"><button class="snd" onclick="add()">➤</button></div>`;
 const f=$('#fd');f.scrollTop=f.scrollHeight;if(had)$('#tx').focus()}
function tp(id){const i=part.indexOf(id);i>=0?part.splice(i,1):part.push(id);chat()}
async function add(){const t=$('#tx').value.trim(),m=t.match(/\d+(\.\d+)?/);if(!m)return alert('Include the amount, e.g. “450 vegetables”');if(!part.length)return alert('Select at least one person');
 const descr=t.replace(m[0],'').replace(/^\s*(for|on|-)\s+/i,'').trim()||'Expense';
 const row={group_id:G.id,payer:payer||U.id,amt:+m[0],descr,cat:ico(descr),part:[...part]};
 X.push({...row,id:'tmp'+Date.now(),created_by:U.id,created_at:Date.now()});$('#tx').value='';chat();   // show instantly, save in background
 const{error}=await sb.from('expenses').insert(row);if(error)err(error);load()}
async function delX(id,by){if(by!==U.id)return;if(!confirm('Delete this expense?'))return;X=X.filter(e=>e.id!==id);chat();const{error}=await sb.from('expenses').delete().eq('id',id);if(error)err(error);load()}

function info(){V='info';const b=bal(),p=plan();
 A.innerHTML=`<div class="hd"><button class="ib" onclick="chat()">←</button><b>Group info</b></div><div class="pg">
 <div class="sec" style="text-align:center">${av(G.name,0,'l')}<h2 style="margin:4px 0">${esc(G.name)}</h2><div class="mu">Group · ${M.length} members</div></div>
 <div class="sec"><h4>Invite roommates</h4><div class="row"><span>Code: <b style="font-size:20px;letter-spacing:2px">${esc(G.code)}</b></span><button class="btn sm" onclick="inv()">Share</button></div></div>
 <div class="sec"><h4>Who gets / who pays</h4>${M.map(m=>{const v=b[m.user_id]||0;return `<div class="row"><span>${av(m.name,ci(m.user_id))}${esc(m.name)}${m.user_id==U.id?' (you)':''}</span><b class="${v>=0?'pos':'neg'}">${v>.01?'gets '+money(v):v<-.01?'pays '+money(-v):'settled ✓'}</b></div>`}).join('')}</div>
 <div class="sec"><h4>Settle up</h4>${p.map((q,i)=>`<div class="row"><span>${esc(nm(q.from))} → ${esc(nm(q.to))} <b>${money(q.amt)}</b></span><span style="display:flex;gap:6px"><button class="btn g sm" onclick="rem(${i})">Remind</button><button class="btn sm" onclick="pay(${i})">Paid</button></span></div>`).join('')||'<div class="mu">Everyone is settled 🎉</div>'}
 ${p.length?`<button class="btn g" onclick="wa()">Send summary on WhatsApp</button>`:''}</div>
 <div class="sec"><h4>Analytics</h4><button class="btn" onclick="charts()">📈 Charts ${PRO?'':'🔒 Pro'}</button></div><div class="sec"><h4>Your plan</h4><div class="row"><span>${PRO?'⭐ Pro – unlimited groups &amp; charts':'Free – 1 group'}</span>${PRO?'':'<button class="btn sm" onclick="upgrade()">Go Pro ₹99</button>'}</div></div><div class="sec"><h4>Total spent</h4><b style="font-size:22px">${money(X.reduce((s,e)=>s+e.amt,0))}</b> <span class="mu">· ${X.length} expenses</span></div></div>`}
async function pay(i){const q=plan()[i];const{error}=await sb.from('settlements').insert({group_id:G.id,from_user:q.from,to_user:q.to,amt:q.amt});error?err(error):load()}
function inv(){const t=`Join our group "${G.name}" on હિસાબ કરીએ with code ${G.code} at ${location.href}`;navigator.share?navigator.share({text:t}).catch(()=>{}):(navigator.clipboard?.writeText(t),alert('Invite copied!'))}
function wa(){const b=bal();let t=`*${G.name} – હિસાબ કરીએ* 🏠\n`+M.map(m=>`${m.name}: ${b[m.user_id]>=0?'gets':'pays'} ${money(Math.abs(b[m.user_id]))}`).join('\n')+'\n\n*Settle up:*\n'+plan().map(q=>`${nm(q.from)} → ${nm(q.to)}: ${money(q.amt)}`).join('\n');open('https://wa.me/?text='+encodeURIComponent(t))}

function paywall(){if(confirm('Free plan allows 1 group.\n\nUpgrade to Pro (₹99/month) for unlimited groups and charts?'))upgrade()}
function upgrade(){if(sb.demoPro){sb.demoPro();PRO=true;alert('⭐ Pro activated (demo)');V=='info'?info():list()}else open(PAY_URL)}
function rem(i){const q=plan()[i];open('https://wa.me/?text='+encodeURIComponent(`Hi ${nm(q.from)}, please pay ${money(q.amt)} to ${nm(q.to)} for ${G.name} 🙏`))}
const CN={'🛒':'Groceries','🍲':'Food','🏠':'Rent','💡':'Electricity','📶':'Internet','🔥':'Gas','💧':'Water','🚕':'Travel','🎬':'Fun','🧹':'Cleaning','📦':'Other'};
function charts(){if(!PRO)return paywall();V='charts';
 A.innerHTML=`<div class="hd"><button class="ib" onclick="CH&&CH.destroy();CH=null;info()">←</button><b>Charts</b></div><div class="pg"><div class="sec">${[['cat','Category'],['mon','Monthly'],['day','Day-wise']].map(x=>`<span class="ch ${cv==x[0]?'on':''}" onclick="cv='${x[0]}';charts()">${x[1]}</span>`).join('')}${cv!='cat'?[['paid','Paid'],['share','Share']].map(x=>`<span class="ch ${cm==x[0]?'on':''}" onclick="cm='${x[0]}';charts()">${x[1]}</span>`).join(''):''}<canvas id="cv" style="margin-top:10px"></canvas></div><div class="sec" id="ct"></div></div>`;
 const tx=getComputedStyle(document.body).color,g='rgba(128,128,128,.25)',val=(e,id)=>cm=='paid'?(e.payer==id?e.amt:0):(e.part.includes(id)?e.amt/e.part.length:0);let cfg;
 if(cv=='cat'){const c={};X.forEach(e=>{const k=e.cat||'📦';c[k]=(c[k]||0)+e.amt});const k=Object.keys(c);
  cfg={type:'doughnut',data:{labels:k.map(x=>x+' '+(CN[x]||'Other')),datasets:[{data:k.map(x=>c[x]),backgroundColor:COL}]},options:{plugins:{legend:{labels:{color:tx}}}}};
  $('#ct').innerHTML='<h4>Category totals</h4>'+k.map(x=>`<div class="row"><span>${x} ${CN[x]||'Other'}</span><b>${money(c[x])}</b></div>`).join('')}
 else{const key=e=>new Date(e.created_at).toLocaleDateString('en-CA').slice(0,cv=='mon'?7:10),ks=[...new Set(X.map(key))].sort(),st=cv=='day';
  cfg={type:'bar',data:{labels:st?ks.map(s=>s.slice(5)):ks,datasets:M.map((m,i)=>({label:m.name,backgroundColor:COL[i%8],data:ks.map(k=>X.filter(e=>key(e)==k).reduce((s,e)=>s+val(e,m.user_id),0))}))},options:{scales:{x:{stacked:st,ticks:{color:tx},grid:{color:g}},y:{stacked:st,ticks:{color:tx},grid:{color:g}}},plugins:{legend:{labels:{color:tx}}}}};
  $('#ct').innerHTML=`<h4>${st?'Daily':'Monthly'} totals</h4>`+ks.slice(-14).reverse().map(k=>`<div class="row"><span>${k}</span><b>${money(X.filter(e=>key(e)==k).reduce((s,e)=>s+e.amt,0))}</b></div>`).join('')}
 CH&&CH.destroy();CH=window.Chart?new Chart($('#cv'),cfg):null;if(!CH)$('#cv').outerHTML='<div class="mu">Chart library failed to load.</div>'}
