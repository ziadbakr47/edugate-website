// Edugate CRM — app shell, routing, events, palette, shortcuts
const NAV=[
 {p:'home',ic:'home',a:0},
 {p:'leads',ic:'leads',a:0},
 {p:'inbox',ic:'inbox',a:0,cnt:()=>myConvos().filter(c=>c.unread).length},
 {p:'team',ic:'team',a:1},
 {p:'activity',ic:'activity',a:0}];
function shell(content){
 const dir=ui.lang==='ar'?'rtl':'ltr';
 const unread=myConvos().filter(c=>c.unread).length;
 return `<div class="shell">
 <aside id="aside">
  <div class="logo"><i>E</i>Edugate <b>CRM</b><span class="crmtag">DEMO</span></div>
  <div class="grp">${t('app')}</div>
  ${NAV.filter(n=>!n.a||isAdmin()).map(n=>`<a data-go="${n.p}" class="${R.page===n.p||(n.p==='leads'&&R.page==='lead')?'on':''}">${ico(n.ic)} ${t(n.p)} ${n.cnt&&n.cnt()?`<span class="cnt">${n.cnt()}</span>`:''}</a>`).join('')}
  <div class="sfoot">
   <div class="ucard" data-go="profile">${av(me.name,1)}<div><b>${esc(me.name)}</b><small>${isAdmin()?t('admin'):t('sales')}</small></div><span style="flex:1"></span>${ico('profile')}</div>
   <a data-act="logout">${ico('out')} ${t('logout')}</a>
  </div>
 </aside>
 <div class="wrap">
  <div class="topbar">
   <button class="ib burger" data-act="burger">${ico('menu')}</button>
   <div class="gsearch">${ico('search')}<input readonly placeholder="${t('palettePh')}" data-act="palette"><span class="kb"><kbd>Ctrl K</kbd></span></div>
   <span class="sp"></span>
   <button class="ib" data-act="theme" title="${t('theme')}">${ico('moon')}</button>
   <button class="ib" data-go="inbox" title="${t('inbox')}">${ico('bell')}${unread?`<span class="bdg">${unread}</span>`:''}</button>
   <div class="me" data-go="profile">${av(me.name)}<div><b style="font-size:13px">${esc(me.name)}</b><small>${isAdmin()?t('admin'):t('sales')}</small></div></div>
  </div>
  <main>${content}</main>
 </div></div>`;
}
/* ---------- command palette ---------- */
let palIdx=0;
function palActions(){
 const A=[
  {k:'actGoDash',run:()=>go('home')},
  {k:'actGoLeads',run:()=>go('leads')},
  {k:'actGoInbox',run:()=>go('inbox')},
  ...(isAdmin()?[{k:'actGoTeam',run:()=>go('team')}]:[]),
  {k:'actAddLead',run:()=>{closePal();addLeadModal()}},
  {k:'actKanban',run:()=>{ui.lview='kanban';saveUi();go('leads')}},
  {k:'actList',run:()=>{ui.lview='list';saveUi();go('leads')}},
  {k:'actTheme',run:()=>{ui.dark=!ui.dark;saveUi();render()}},
  {k:'actLogout',run:doLogout}];
 return A;
}
function palResults(q){
 q=(q||'').toLowerCase().trim();
 const out=[];
 const acts=palActions().filter(a=>!q||t(a.k).toLowerCase().includes(q));
 if(acts.length)out.push({pg:t('actions'),items:acts.map(a=>({label:t(a.k),ic:'zap',run:a.run}))});
 const L=myLeads().filter(l=>!q||(l.name+l.code+l.interest).toLowerCase().includes(q)).slice(0,6);
 if(L.length)out.push({pg:t('leads'),items:L.map(l=>({label:l.name,sub:l.code+' · '+stName(l.status),ic:'leads',run:()=>go('lead',l.id)}))});
 return out;
}
function palHtml(){
 const q=(document.getElementById('palq')||{}).value||'';
 const groups=palResults(q);
 let idx=-1;const flat=[];
 const inner=groups.map(g=>`<div class="pg">${g.pg}</div>`+g.items.map(it=>{idx++;flat.push(it);return `<div class="pr ${idx===palIdx?'sel':''}" data-pi="${idx}">${ico(it.ic)} <span>${esc(it.label)}</span><small>${esc(it.sub||'')}</small></div>`}).join('')).join('')||`<div class="empty" style="padding:30px">${t('noResults')}</div>`;
 window._palFlat=flat;
 return `<div class="pal" data-palx><div class="box">
  <input id="palq" placeholder="${t('palettePh')}" autocomplete="off" value="${esc(q)}">
  <div class="rs">${inner}</div>
  <div class="pf"><span><kbd>↑↓</kbd> ${t('open')}</span><span><kbd>Enter</kbd> ${t('open')}</span><span><kbd>Esc</kbd> ${t('close')}</span></div>
 </div></div>`;
}
function openPal(){palOpen=true;palIdx=0;render();const q=document.getElementById('palq');if(q){q.focus()} }
function closePal(){palOpen=false;palIdx=0;render()}
/* ---------- modals ---------- */
function addLeadModal(){
 formModal(t('addLead'),[
  field('name',t('name'),'text',''),
  field('phone',t('phone'),'text','+90'),
  field('nat',t('nat'),'select','Egypt',Object.keys(NATS).map(n=>[n,natName(n)])),
  field('interest',t('interest'),'text',''),
  field('source',t('source'),'select','instagram',SRCS.map(s=>[s[0],s[li2[ui.lang]]])),
  field('channel',t('channel'),'select','whatsapp',CHANS.map(c=>[c[0],c[li2[ui.lang]]])),
  field('status',t('status'),'select','new',LSTATUS.map(s=>[s[0],s[li2[ui.lang]]])),
  ...(isAdmin()?[field('assignee',t('rep'),'select','',[['',t('unassigned')]].concat(S.users.filter(u=>u.role==='sales'&&u.status==='active').map(u=>[u.id,u.name])))]:[]),
  field('notes',t('note'),'textarea','')
 ],d=>{
  if(!d.name||!d.phone){toast(t('required'));return false}
  const id=Math.max(0,...S.leads.map(l=>l.id))+1;
  const l={id,code:'EG-L-'+(S.seq.lead++),name:d.name,phone:d.phone,channel:d.channel,source:d.source,nat:d.nat,interest:d.interest,status:d.status,assignee:isAdmin()?(d.assignee||null):me.id,created:now(),updated:now(),nextFup:'',notes:d.notes||'',conv:null,hist:[{t:now(),by:me.name,kind:'create',ftype:'',note:''}]};
  if(l.assignee)l.hist.push({t:now(),by:me.name,kind:'assign',ftype:'',note:U(l.assignee).name});
  S.leads.push(l);audit('act_create',l.name);DB.save();toast(t('saved'));go('lead',l.id);
 });
}
function editLeadModal(l){
 formModal(t('edit')+' · '+l.name,[
  field('name',t('name'),'text',l.name),
  field('phone',t('phone'),'text',l.phone),
  field('nat',t('nat'),'select',l.nat,Object.keys(NATS).map(n=>[n,natName(n)])),
  field('interest',t('interest'),'text',l.interest),
  field('source',t('source'),'select',l.source,SRCS.map(s=>[s[0],s[li2[ui.lang]]])),
  field('channel',t('channel'),'select',l.channel,CHANS.map(c=>[c[0],c[li2[ui.lang]]])),
  field('notes',t('note'),'textarea',l.notes)
 ],d=>{
  if(!d.name||!d.phone){toast(t('required'));return false}
  Object.assign(l,{name:d.name,phone:d.phone,nat:d.nat,interest:d.interest,source:d.source,channel:d.channel,notes:d.notes,updated:now()});
  audit('act_lead_edit',l.name);DB.save();toast(t('saved'));
 });
}
function editRepModal(u){
 formModal(u?t('edit')+' · '+u.name:t('addRep'),[
  field('name',t('repName'),'text',u?u.name:''),
  field('email',t('email'),'text',u?u.email:''),
  field('pass',t('pass'),'text',u?u.pass:'')
 ],d=>{
  if(!d.name||!d.email||!d.pass){toast(t('required'));return false}
  if(u){Object.assign(u,{name:d.name,email:d.email,pass:d.pass});audit('act_rep_edit',u.name)}
  else{const id='s'+Date.now().toString(36);S.users.push({id,email:d.email,pass:d.pass,role:'sales',name:d.name,status:'active',created:today()});audit('act_rep_add',d.name)}
  DB.save();toast(t('saved'));
 });
}
function helpModal(){
 modal=()=>`<h3 style="margin-top:0">${t('shortcuts')}</h3>
  <div style="display:grid;gap:10px;font-size:13.5px">
   <div><kbd>Ctrl</kbd> + <kbd>K</kbd>: ${t('sk_palette')}</div>
   <div><kbd>?</kbd>: ${t('sk_help')}</div>
   <div><kbd>Esc</kbd>: ${t('sk_close')}</div>
  </div><p class="mact"><button class="btn ghost" id="mx">${t('close')}</button></p>`;
 render();
}
function doLogout(){me=null;sessionStorage.removeItem('egcrm_me');go('home');render()}
/* ---------- render ---------- */
function render(){
 const html=document.documentElement;
 html.lang=ui.lang;html.dir=ui.lang==='ar'?'rtl':'ltr';
 document.body.classList.toggle('dk',!!ui.dark);
 document.title=t('app');
 const app=document.getElementById('app');
 let body;
 if(!me)body=loginView();
 else{
  let p=R.page;
  if(p==='team'&&!isAdmin())p='home';
  const v={home:dashView,leads:()=>ui.lview==='list'?leadsView():kanbanView(),lead:()=>leadView(R.id),inbox:inboxView,team:teamView,activity:activityView,profile:profileView}[p]||dashView;
  body=shell(v());
 }
 app.innerHTML=body+(modal?`<div class="modal" data-mx><div class="card"><button class="ib mx-x" data-mxbtn>${ico('x')}</button>${modal()}</div></div>`:'')+(palOpen?palHtml():'');
}
/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const mx=e.target.closest('[data-mx]');
 if(mx&&e.target===mx){modal=null;render();return}
 const px=e.target.closest('[data-palx]');
 if(px&&e.target===px){closePal();return}
 const pi=e.target.closest('[data-pi]');
 if(pi){const it=(window._palFlat||[])[+pi.dataset.pi];if(it){closePal();it.run()}return}
 if(e.target.closest('#mx')||e.target.closest('[data-mxbtn]')){modal=null;render();return}
 const bk=e.target.closest('[data-bk]');if(bk)return; // handled on change
 const g=e.target.closest('[data-go]');
 if(g){if(g.dataset.csel)flt.inbox=Object.assign(flt.inbox||{},{sel:g.dataset.csel});const as=document.getElementById('aside');if(as)as.classList.remove('open');const parts=g.dataset.go.split('/');go(parts[0],parts[1]||null);return}
 const q=e.target.closest('[data-quick]');
 if(q){const u=S.users.find(x=>x.id===q.dataset.quick);if(u){me=u;sessionStorage.setItem('egcrm_me',u.id);go('home');render()}return}
 const a=e.target.closest('[data-act]');if(!a)return;
 const act=a.dataset.act,id=a.dataset.id;
 const lead=id?S.leads.find(l=>l.id==id):null;
 switch(act){
  case 'logout':doLogout();break;
  case 'burger':document.getElementById('aside').classList.toggle('open');break;
  case 'theme':ui.dark=!ui.dark;saveUi();render();break;
  case 'palette':openPal();break;
  case 'help':helpModal();break;
  case 'addlead':addLeadModal();break;
  case 'eledit':if(lead)editLeadModal(lead);break;
  case 'ldel':if(lead){modal=()=>`<h3 style="margin-top:0">${t('delLead')}</h3><p style="color:var(--mut)">${t('delConfirm')}</p><p class="mact"><button class="btn bad" data-act="ldel-go" data-id="${lead.id}">${t('delLead')}</button> <button class="btn ghost" id="mx">${t('cancel')}</button></p>`;render()}break;
  case 'ldel-go':if(lead){S.leads=S.leads.filter(l=>l.id!==lead.id);S.convos=S.convos.filter(c=>c.lead!==lead.id);audit('act_lead_del',lead.name);DB.save();modal=null;toast(t('saved'));go('leads');render()}break;
  case 'conv':if(lead){modal=()=>`<h3 style="margin-top:0">${t('convert')}</h3><p style="color:var(--mut)">${t('convertNote')}</p><p class="mact"><button class="btn" data-act="conv-go" data-id="${lead.id}">${t('convert')}</button> <button class="btn ghost" id="mx">${t('cancel')}</button></p>`;render()}break;
  case 'conv-go':if(lead){lead.conv=now();pushEvent(lead,'conv');audit('act_conv',lead.name);DB.save();modal=null;toast(t('converted'));render()}break;
  case 'chgst':if(lead&&a.dataset.st&&lead.status!==a.dataset.st){lead.status=a.dataset.st;pushEvent(lead,'status',a.dataset.st);audit('act_status',lead.name+' '+t('movedTo')+' '+stName(a.dataset.st));DB.save();toast(t('movedTo')+': '+stName(a.dataset.st));render()}break;
  case 'csv':{
   const rows=applyFlt(myLeads(),'leads');
   const head=['code','name','phone','channel','source','nat','interest','status','assignee','created','updated','nextFup'];
   const csv='﻿'+head.join(',')+'\n'+rows.map(l=>head.map(h=>{const v=h==='assignee'?(U(l.assignee).name||''):h==='status'?stName(l.status):h==='channel'?chName(l.channel):h==='source'?srcName(l.source):h==='nat'?natName(l.nat):(l[h]||'');return '"'+String(v).replace(/"/g,'""')+'"'}).join(',')).join('\n');
   const b=new Blob([csv],{type:'text/csv'});const u2=URL.createObjectURL(b);const al=document.createElement('a');al.href=u2;al.download='edugate-leads-'+today()+'.csv';al.click();URL.revokeObjectURL(u2);break}
  case 'bassign-go':{
   const sel=document.getElementById('bassign-sel');const rid=sel?sel.value:'';if(!rid){toast(t('required'));break}
   Object.keys(flt.bsel||{}).forEach(k=>{if(!flt.bsel[k])return;const l=S.leads.find(x=>x.id==k);if(l){l.assignee=rid;pushEvent(l,'assign',U(rid).name);audit('act_assign',l.name+' → '+U(rid).name)}});
   flt.bsel={};DB.save();toast(t('saved'));render();break}
  case 'bassign-clear':flt.bsel={};render();break;
  case 'lview':ui.lview=a.dataset.v;saveUi();render();break;
  case 'ichip':flt.inbox=Object.assign(flt.inbox||{},{chip:a.dataset.v,sel:null});render();break;
  case 'csel':flt.inbox=Object.assign(flt.inbox||{},{sel:a.dataset.id});render();const th=document.getElementById('cthread');if(th)th.scrollTop=th.scrollHeight;break;
  case 'addrep':editRepModal(null);break;
  case 'erep':{const u=S.users.find(x=>x.id===id);if(u)editRepModal(u);break}
  case 'trep':{const u=S.users.find(x=>x.id===id);if(u){u.status=u.status==='active'?'disabled':'active';audit(u.status==='active'?'act_rep_on':'act_rep_off',u.name);DB.save();toast(t('saved'));render()}break}
 }
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 const f=e.target;
 if(f.id==='lf'){
  const em=f.email.value.trim(),pw=f.pass.value;
  const u=S.users.find(x=>x.email.toLowerCase()===em.toLowerCase()&&x.pass===pw);
  if(!u){toast(t('wrong'));return}
  if(u.status!=='active'){toast(t('disabledAcc'));return}
  me=u;sessionStorage.setItem('egcrm_me',u.id);go('home');render();return;
 }
 if(f.id==='mf'){
  const d={};new FormData(f).forEach((v,k)=>d[k]=v);
  const keep=window._ms&&window._ms(d);
  if(keep===false){modal=null;render();return}
  modal=null;render();return;
 }
 if(f.id==='fupf'){
  const l=S.leads.find(x=>x.id==f.dataset.id);if(!l)return;
  const d={};new FormData(f).forEach((v,k)=>d[k]=v);
  l.nextFup=d.nf||'';
  pushEvent(l,'fup',d.note||'',d.ftype);
  audit('act_fup',l.name);DB.save();toast(t('fupSaved'));render();return;
 }
 if(f.id==='csendf'){
  const c=S.convos.find(x=>x.id==f.dataset.id);if(!c)return;
  const body=f.body.value.trim();if(!body)return;
  c.msgs.push({dir:'out',body,t:now()});
  const l=S.leads.find(x=>x.id===c.lead);
  if(l)pushEvent(l,'msg',body.slice(0,60));
  audit('act_msg',l?l.name:'');DB.save();render();
  const th=document.getElementById('cthread');if(th)th.scrollTop=th.scrollHeight;return;
 }
 if(f.id==='pwf'){
  const pw=f.pw.value.trim();if(!pw){toast(t('required'));return}
  me.pass=pw;DB.save();toast(t('saved'));render();return;
 }
});
let lastF=null;
document.addEventListener('input',e=>{
 const el=e.target.closest('[data-f]');if(!el||el.tagName!=='INPUT')return;
 const [id,k]=el.dataset.f.split('.');
 flt[id]=flt[id]||{};flt[id][k]=el.value;
 lastF={f:el.dataset.f,pos:el.selectionStart};
 render();
 const n=document.querySelector(`[data-f="${lastF.f}"]`);
 if(n){n.focus();try{n.setSelectionRange(lastF.pos,lastF.pos)}catch(x){}}
});
document.addEventListener('change',e=>{
 const el=e.target;
 const df=el.closest('[data-f]');
 if(df&&el.tagName==='SELECT'){const [id,k]=el.dataset.f.split('.');flt[id]=flt[id]||{};flt[id][k]=el.value;render();return}
 const bk=el.closest('[data-bk]');
 if(bk){flt.bsel=flt.bsel||{};flt.bsel[bk.dataset.bk]=el.checked;render();return}
 const ra=el.closest('[data-reassign]');
 if(ra){const l=S.leads.find(x=>x.id==ra.dataset.reassign);if(l){l.assignee=el.value||null;pushEvent(l,'assign',el.value?U(el.value).name:t('unassigned'));audit('act_assign',l.name+' → '+(el.value?U(el.value).name:t('unassigned')));DB.save();toast(t('saved'));render()}return}
 const qa=el.closest('[data-qassign]');
 if(qa){const l=S.leads.find(x=>x.id==qa.dataset.qassign);if(l&&el.value){l.assignee=el.value;pushEvent(l,'assign',U(el.value).name);const c=S.convos.find(x=>x.lead===l.id);if(c)c.auto=false;audit('act_assign',l.name+' → '+U(el.value).name);DB.save();toast(t('saved'));render()}return}
 const pl=el.closest('[data-plang]');
 if(pl){ui.lang=el.value;saveUi();render();return}
});
/* ---------- keyboard ---------- */
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palOpen?closePal():openPal();return}
 if(e.key==='Escape'){if(palOpen){closePal();return}if(modal){modal=null;render();return}return}
 if(palOpen){
  const n=(window._palFlat||[]).length;
  if(e.key==='ArrowDown'){e.preventDefault();palIdx=Math.min(n-1,palIdx+1);render();keepPalFocus()}
  if(e.key==='ArrowUp'){e.preventDefault();palIdx=Math.max(0,palIdx-1);render();keepPalFocus()}
  if(e.key==='Enter'){e.preventDefault();const it=(window._palFlat||[])[palIdx];if(it){closePal();it.run()}}
  return;
 }
 const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName);
 if(e.key==='?'&&!typing){helpModal()}
});
document.addEventListener('input',e=>{if(e.target.id==='palq'){palIdx=0;render();keepPalFocus()}});
function keepPalFocus(){const q=document.getElementById('palq');if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(x){}}}
/* ---------- drag & drop ---------- */
document.addEventListener('dragstart',e=>{const c=e.target.closest('[data-drag]');if(!c)return;e.dataTransfer.setData('text/plain',c.dataset.drag);e.dataTransfer.effectAllowed='move';c.classList.add('drag')});
document.addEventListener('dragend',e=>{document.querySelectorAll('.kcard.drag').forEach(x=>x.classList.remove('drag'));document.querySelectorAll('.kcol.over').forEach(x=>x.classList.remove('over'))});
document.addEventListener('dragover',e=>{const col=e.target.closest('[data-col]');if(col){e.preventDefault();col.closest('.kcol').classList.add('over')}});
document.addEventListener('dragleave',e=>{const col=e.target.closest('.kcol');if(col&&!col.contains(e.relatedTarget))col.classList.remove('over')});
document.addEventListener('drop',e=>{
 const col=e.target.closest('[data-col]');if(!col)return;e.preventDefault();
 col.closest('.kcol').classList.remove('over');
 const id=e.dataTransfer.getData('text/plain');const l=S.leads.find(x=>x.id==id);if(!l)return;
 if(!isAdmin()&&l.assignee!==me.id)return;
 const st=col.dataset.col;
 if(l.status!==st){l.status=st;pushEvent(l,'status',st);audit('act_status',l.name+' '+t('movedTo')+' '+stName(st));DB.save();toast(t('movedTo')+': '+stName(st));render()}
});
/* ---------- boot ---------- */
window.addEventListener('hashchange',()=>{parseHash();render()});
parseHash();
render();
if(location.search.indexOf('pal=1')>-1)openPal();
if(location.search.indexOf('dk=1')>-1){ui.dark=true;saveUi();render()}
const _ib=location.search.match(/ib=(\d+)/);if(_ib){flt.inbox={sel:_ib[1]};if(R.page!=='inbox')go('inbox');render()}
const _lv=location.search.match(/lv=(list|kanban)/);if(_lv){ui.lview=_lv[1];saveUi();render();if(R.page!=='leads')go('leads')}
