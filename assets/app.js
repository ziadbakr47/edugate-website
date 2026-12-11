function ruN(n,u){if(document.documentElement.lang!=='ru')return n+' '+u;var F={'университетов':['университет','университета','университетов'],'специальностей':['специальность','специальности','специальностей']}[u];if(!F)return n+' '+u;var m=n%100,k=n%10,i=(m>10&&m<20)?2:(k===1?0:(k>=2&&k<=4?1:2));return n+' '+F[i]}
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var hdr=$('#hdr');function sc(){hdr&&hdr.classList.toggle('scrolled',window.scrollY>8)}sc();addEventListener('scroll',sc,{passive:true});
var b=$('#burger'),nav=$('#nav');
if(b){b.addEventListener('click',function(){var o=nav.classList.toggle('open');b.setAttribute('aria-expanded',o)});}
var norm=function(s){return (s||'').toString().toLowerCase().replace(/[\u064B-\u065F\u0640\u0307]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/İ/g,'i').replace(/I/g,'i').replace(/ı/g,'i').trim()};
// universities catalog
var grid=$('#ugrid');
if(grid){
  var cards=$$('.ucard',grid),q=$('#q'),fc=$('#fcountry'),fci=$('#fcity'),ft=$('#ftype'),cnt=$('#count'),emp=$('#empty'),more=$('#loadmore'),rst=$('#reset');
  var state={q:'',country:'',city:'',type:'',tg:{}},PAGE=24,shown=PAGE;
  var p=new URLSearchParams(location.search);
  if(p.get('q')){q.value=p.get('q');state.q=p.get('q')}
  if(p.get('country')){fc.value=p.get('country');state.country=fc.value;setTimeout(function(){},0)}
  if(p.get('city')){fci.value=p.get('city');state.city=fci.value}
  cards.forEach(function(c){c._n=norm(c.dataset.name+' '+c.dataset.city+' '+c.dataset.country+' '+(c.dataset.alias||''))});
  function apply(reset){
    if(reset)shown=PAGE;
    var nq=norm(state.q),vis=0,total=0;
    cards.forEach(function(c){
      var ok=(!nq||c._n.indexOf(nq)>-1)&&(!state.country||c.dataset.country===state.country)&&(!state.city||c.dataset.city===state.city)&&(!state.type||c.dataset.type===state.type);
      for(var k in state.tg){if(state.tg[k]&&c.dataset[k]!=='1')ok=false}
      if(ok){total++;if(total<=shown){c.hidden=false}else{c.hidden=true}}else c.hidden=true;
    });
    cnt.textContent=ruN(total,grid.dataset.unit||'جامعة');
    emp.hidden=total>0;more.hidden=total<=shown;
    var active=state.q||state.country||state.city||state.type||Object.keys(state.tg).some(function(k){return state.tg[k]});
    rst.hidden=!active;
  }
  q.addEventListener('input',function(){state.q=q.value;apply(true)});
  var cl={};cards.forEach(function(c){if(c.dataset.cityl)cl[c.dataset.city]=c.dataset.cityl});var cityByCountry={};cards.forEach(function(c){(cityByCountry[c.dataset.country]=cityByCountry[c.dataset.country]||{})[c.dataset.city]=1});
  function refillCities(){
    var cc={};
    if(state.country){cc=cityByCountry[state.country]||{}}else{cards.forEach(function(c){cc[c.dataset.city]=1})}
    var cur=state.city;
    fci.innerHTML='<option value="">'+(grid.dataset.allcities||'كل المدن')+'</option>'+Object.keys(cc).sort(function(x,y){return (cl[x]||x).localeCompare(cl[y]||y)}).map(function(ci){return '<option value="'+ci.replace(/"/g,'')+'">'+(cl[ci]||ci)+'</option>'}).join('');
    if(cur&&cc[cur]){fci.value=cur}else{fci.value='';state.city=''}
  }
  fc.addEventListener('change',function(){state.country=fc.value;refillCities();apply(true)});
  fci.addEventListener('change',function(){state.city=fci.value;apply(true)});
  $$('button',ft).forEach(function(bt){bt.addEventListener('click',function(){$$('button',ft).forEach(function(x){x.classList.remove('on')});bt.classList.add('on');state.type=bt.dataset.v;apply(true)})});
  $$('.tg').forEach(function(t){t.addEventListener('click',function(){t.classList.toggle('on');state.tg[t.dataset.k]=t.classList.contains('on');apply(true)})});
  more.addEventListener('click',function(){shown+=PAGE;apply()});
  rst.addEventListener('click',function(){q.value='';fc.value='';state={q:'',country:'',city:'',type:'',tg:{}};refillCities();$$('.tg').forEach(function(t){t.classList.remove('on')});$$('button',ft).forEach(function(x,i){x.classList.toggle('on',i===0)});apply(true)});
  var fs=$('#fsort');
  cards.forEach(function(c,i){c._i=i});
  if(fs){fs.addEventListener('change',function(){var v=fs.value,arr=cards.slice();
    if(v==='qs')arr.sort(function(x,y){return (parseInt(x.dataset.qs,10)||9999)-(parseInt(y.dataset.qs,10)||9999)||x._i-y._i});
    else if(v==='az')arr.sort(function(x,y){return x.querySelector('h3').textContent.localeCompare(y.querySelector('h3').textContent,document.documentElement.lang)});
    else arr.sort(function(x,y){return x._i-y._i});
    var par=arr[0].parentNode,anchor=more&&more.parentNode===par?more:null;arr.forEach(function(c){par.insertBefore(c,anchor)});cards=arr;apply(true)})}
  refillCities();apply(true);
}
// majors
var mg=$('#mgrid');
if(mg){
  var mc=$$('.mcard',mg),mq=$('#mq'),tabs=$('#mtabs'),mcnt=$('#mcount'),br='';
  mc.forEach(function(c){c._n=norm(c.dataset.name)});
  function ma(){var n=norm(mq.value),v=0;mc.forEach(function(c){var ok=(!n||c._n.indexOf(n)>-1)&&(!br||c.dataset.branch===br);c.hidden=!ok;if(ok)v++});mcnt.textContent=ruN(v,mg.dataset.unit||'تخصص')}
  mq.addEventListener('input',ma);
  $$('button',tabs).forEach(function(b){b.addEventListener('click',function(){$$('button',tabs).forEach(function(x){x.classList.remove('on')});b.classList.add('on');br=b.dataset.v;ma()})});
  ma();
}
// apply form -> WhatsApp
var f=$('#applyform');
if(f){
  var u=new URLSearchParams(location.search).get('u');if(u&&$('#funi'))$('#funi').value=u;
  f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f),l=[f.dataset.greet||'مرحبا Edugate، أريد التقديم للدراسة.'];
    $$('label',f).forEach(function(lab){var inp=lab.querySelector('input,select,textarea');if(!inp||!inp.name)return;var v=(d.get(inp.name)||'').trim();if(v)l.push(lab.firstChild.textContent.trim()+': '+v)});
    var t=l.join('\n');window.open('https://wa.me/905358693525?text='+encodeURIComponent(t),'_blank','noopener')});
}
})();

// blog category filter
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var bt=$('#btabs');
if(bt){
  var bc=$$('#bloggrid .acard');
  $$('button',bt).forEach(function(b){b.addEventListener('click',function(){
    $$('button',bt).forEach(function(x){x.classList.remove('on')});b.classList.add('on');
    var v=b.dataset.v;bc.forEach(function(c){c.hidden=v&&c.dataset.cat!==v});
  })});
}

// compare universities
(function(){
  var D=window.UNIS_COMPARE;if(!D)return;
  var sels=$$('.cmp-sel'),out=$('#cmpout');
  var L=window.CMP_L||{};function yn(v){return v?(L.yes||'نعم'):'—'}
  sels.forEach(function(s){
    s.innerHTML='<option value="">'+(L.pick||'اختر جامعة…')+'</option>'+D.map(function(u,i){return '<option value="'+i+'">'+u.n+' — '+u.c+'</option>'}).join('');
    s.addEventListener('change',render);
  });
  var RL=L.rows||['النوع','الدولة','المدينة','سنة التأسيس','عدد الكليات','الدراسة بالإنجليزية','الدراسة بالتركية','سكن طلابي','طب بشري','طب أسنان','هندسة'];var rows=[[RL[0],function(u){return u.t}],[RL[1],function(u){return u.c}],[RL[2],function(u){return u.ci}],[RL[3],function(u){return u.f}],[RL[4],function(u){return u.fc}],[RL[5],function(u){return yn(u.en)}],[RL[6],function(u){return yn(u.tr)}],[RL[7],function(u){return yn(u.ho)}],[RL[8],function(u){return yn(u.me)}],[RL[9],function(u){return yn(u.de)}],[RL[10],function(u){return yn(u.eg)}]];
  function render(){
    var picks=sels.map(function(s){return s.value===''?null:D[+s.value]});
    if(!picks.some(Boolean)){out.innerHTML='<p class="cmp-hint">'+(L.hint||'اختر جامعتين أو ثلاثًا لتظهر المقارنة هنا.')+'</p>';return}
    var h='<table class="cmp-t"><thead><tr><th></th>'+picks.map(function(u){return u?'<th><a href="../universities/'+u.s+'/">'+u.n+'</a></th>':'<th class="empty">—</th>'}).join('')+'</tr></thead><tbody>';
    rows.forEach(function(r){h+='<tr><th>'+r[0]+'</th>'+picks.map(function(u){return '<td>'+(u?r[1](u):'<span class="empty">—</span>')+'</td>'}).join('')+'</tr>'});
    h+='</tbody></table><p class="cmp-note">'+(L.note||'الرسوم والخصومات تتغير كل عام. اسألنا عن الأرقام الحالية لهذه الجامعات قبل أن تقرر.')+'</p>';
    out.innerHTML=h;
  }
  render();
})();

// count-up stats
(function(){
  var els=$$('.countup');if(!els.length)return;
  function fmt(n){return n.toLocaleString('en-US')}
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function anim(el){
    var to=+el.dataset.to,plus=el.dataset.plus;
    function final(){el.textContent=(plus?'+':'')+fmt(to)}
    if(reduced){final();return}
    var t0=null,dur=1600;
    function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/dur);var v=Math.round(to*(1-Math.pow(1-p,3)));
      el.textContent=(plus&&p===1?'+':'')+fmt(v);if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
    setTimeout(final,dur+100);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){anim(e.target);io.unobserve(e.target)}})},{threshold:.4});
    els.forEach(function(el){io.observe(el)});
  }else{els.forEach(function(el){el.textContent=(el.dataset.plus?'+':'')+fmt(+el.dataset.to)})}
})();

// language switcher
(function(){var l=document.querySelector('.langsw');if(!l)return;var b=l.querySelector('button');b.addEventListener('click',function(e){e.stopPropagation();var o=l.classList.toggle('open');b.setAttribute('aria-expanded',o)});document.addEventListener('click',function(){l.classList.remove('open');b.setAttribute('aria-expanded','false')})})();

/* Edugate: register the cache worker (surge serves everything with max-age=0) */
if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).catch(function(){})})}


/* Edugate: form confirmation line + copy fallback for the WhatsApp submit (adds to the handler above) */
(function(){
  var T={ar:'تم تجهيز رسالتك على واتساب — أرسلها من هناك لإكمال الطلب.',
         en:'Your message is ready in WhatsApp — send it there to complete the request.',
         fa:'پیام شما در واتساپ آماده شد — برای تکمیل درخواست، آن را از همان‌جا ارسال کنید.',
         ru:'Сообщение готово в WhatsApp — отправьте его там, чтобы завершить заявку.',
         tk:'Hatyňyz WhatsApp-da taýyn — haýyşy tamamlamak üçin şol ýerden iberiň.',
         uz:'Xabaringiz WhatsApp-da tayyor — arizani yakunlash uchun o‘sha yerdan yuboring.'};
  var C={ar:'انسخ الرسالة',en:'Copy the message',fa:'کپی پیام',ru:'Скопировать сообщение',tk:'Haty göçüriň',uz:'Xabarni nusxalang'};
  var L=(document.documentElement.lang||'ar').slice(0,2);
  function text(f){
    var d=new FormData(f),l=[f.dataset.greet||'مرحبا Edugate، أريد التقديم للدراسة.'];
    f.querySelectorAll('label').forEach(function(lab){
      var inp=lab.querySelector('input,select,textarea');
      if(!inp||!inp.name)return;
      var v=(d.get(inp.name)||'').toString().trim();
      if(!v)return;
      var nm=lab.firstChild&&lab.firstChild.textContent?lab.firstChild.textContent.trim():inp.name;
      l.push(nm+': '+v);
    });
    return l.join('\n');
  }
  function copy(t,btn){
    var done=function(){btn.textContent='✓';setTimeout(function(){btn.textContent=C[L]||C.en;},1400);};
    var legacy=function(){var ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(e){}document.body.removeChild(ta);done();};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,legacy);}else{legacy();}
  }
  document.querySelectorAll('form#applyform').forEach(function(f){
    f.addEventListener('submit',function(ev){
      if(f.checkValidity&&!f.checkValidity()){ev.preventDefault();ev.stopImmediatePropagation();if(f.reportValidity()){}}
    },true);
    f.addEventListener('submit',function(){
      var t=text(f);
      var url='https://wa.me/905358693525?text='+encodeURIComponent(t);
      var box=f.querySelector('.wa-confirm');
      if(!box){box=document.createElement('div');box.className='wa-confirm';
        box.style.cssText='margin-top:14px;padding:14px 16px;border-radius:12px;background:rgba(17,45,75,.06);border:1px solid rgba(17,45,75,.18);font-size:15px;line-height:1.75';
        f.appendChild(box);}
      box.innerHTML='';
      var p=document.createElement('p');p.style.margin='0 0 10px';p.textContent=T[L]||T.en;box.appendChild(p);
      var a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent='WhatsApp';
      a.style.cssText='font-weight:700;color:#112D4B;margin-inline-end:16px';box.appendChild(a);
      var b=document.createElement('button');b.type='button';b.textContent=C[L]||C.en;
      b.style.cssText='background:none;border:1px solid rgba(17,45,75,.3);border-radius:8px;padding:5px 12px;font:inherit;font-size:14px;cursor:pointer;color:#112D4B';
      b.onclick=function(){copy(t,b);};box.appendChild(b);
      box.scrollIntoView({block:'nearest'});
    });
  });
})();
