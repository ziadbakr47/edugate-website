(function(){
  'use strict';
  try{
    if(typeof S==='undefined'||typeof render!=='function'||typeof t!=='function')return;
    var L=(typeof ui!=='undefined'&&ui.lang)||'ar';
    var M={
      ar:{dup:'موجود بالفعل في القائمة',nores:'لا نتائج مطابقة لبحثك',nomsg:'لا رسائل في هذا الصندوق',nosel:'اختر رسالة من القائمة لعرضها',logo:'شعار الوكالة'},
      en:{dup:'Already in the list',nores:'No results match your search',nomsg:'No messages in this folder',nosel:'Select a message from the list',logo:'Agency logo'},
      fa:{dup:'در فهرست موجود است',nores:'هیچ نتیجه‌ای با جستجوی شما مطابقت ندارد',nomsg:'در این پوشه پیامی نیست',nosel:'برای نمایش، پیامی را از فهرست انتخاب کنید',logo:'نشان آژانس'},
      ru:{dup:'Уже есть в списке',nores:'Нет результатов по вашему запросу',nomsg:'В этой папке нет сообщений',nosel:'Выберите сообщение из списка',logo:'Логотип агентства'},
      tk:{dup:'Sanawda eýýäm bar',nores:'Gözlegiňize gabat gelýän netije ýok',nomsg:'Bu bukjada habar ýok',nosel:'Görkezmek üçin sanawdan habar saýlaň',logo:'Agentligiň logosy'},
      uz:{dup:"Ro'yxatda allaqachon bor",nores:"Qidiruvingizga mos natija yo'q",nomsg:"Bu papkada xabar yo'q",nosel:"Ko'rish uchun ro'yxatdan xabar tanlang",logo:'Agentlik logotipi'}
    };
    var m=M[L]||M.ar;
    var changed=false;
    if(S.catalog){Object.keys(S.catalog).forEach(function(k){var a=S.catalog[k];if(!Array.isArray(a))return;var seen={},out=[];a.forEach(function(v){if(v&&typeof v==='object'){out.push(v);return;}var key=String(v).trim().toLowerCase();if(!key||seen[key]){changed=true;return;}seen[key]=1;out.push(v);});if(out.length!==a.length){S.catalog[k]=out;}});}

    var LOW=['passport','dob','phone','created','updated','nat','by'];
    var LOWSET=(function(){var s={};try{LOW.forEach(function(k){var e=(typeof I18N!=='undefined')&&I18N[k];if(!e||typeof e!=='object')return;Object.keys(e).forEach(function(l){var v=e[l];if(typeof v==='string'&&v)s[v.trim()]=1;});});}catch(e){}return s;})();

    function fitTables(){
      Array.prototype.forEach.call(document.querySelectorAll('.tw'),function(el){
        var tb=el.querySelector('table');if(!tb)return;
        var ths=Array.prototype.slice.call(tb.querySelectorAll('thead th'));
        if(!ths.length)return;
        function reset(){Array.prototype.forEach.call(tb.querySelectorAll('.hm'),function(c){c.classList.remove('hm');});}
        function hide(i){Array.prototype.forEach.call(tb.querySelectorAll('tr > *:nth-child('+(i+1)+')'),function(c){c.classList.add('hm');});}
        function over(){return el.scrollWidth-el.clientWidth>1;}
        reset();
        var cw=el.clientWidth;
        var keep=cw<420?2:(cw<640?3:(cw<900?4:(cw<1100?6:99)));
        for(var i=keep;i<ths.length;i++)hide(i);
        var guard=0;
        while(over()&&guard++<8){
          var done=0,i2,j2;
          for(i2=1;i2<ths.length;i2++){
            if(ths[i2].classList.contains('hm'))continue;
            if(LOWSET[ths[i2].textContent.trim()]){hide(i2);done=1;break;}
          }
          if(!done){for(j2=ths.length-1;j2>0;j2--){if(!ths[j2].classList.contains('hm')){hide(j2);done=1;break;}}}
          if(!done)break;
        }
      });
    }

    function fades(){
      Array.prototype.forEach.call(document.querySelectorAll('.tw'),function(el){
        el.classList.remove('fade-l','fade-r');
        var max=el.scrollWidth-el.clientWidth;
        if(max<=2)return;
        var rtl=getComputedStyle(el).direction==='rtl';
        var off=el.scrollLeft;
        if(rtl)off=Math.abs(off);
        if(off>1)el.classList.add(rtl?'fade-r':'fade-l');
        if(off<max-1)el.classList.add(rtl?'fade-l':'fade-r');
      });
    }

    function patch(){
      var lg=document.getElementById('plogo');
      if(lg){var host=lg.closest('.dz');if(host&&!host.parentNode.querySelector('.lbl-logo')){var lb=document.createElement('label');lb.className='lbl-logo';lb.textContent=m.logo;host.parentNode.insertBefore(lb,host);}}
      var cf=document.getElementById('cf');
      if(cf&&!cf.dataset.dupguard){cf.dataset.dupguard='1';cf.onsubmit=function(e){e.preventDefault();var k=cf.dataset.k;var inp=cf.querySelector('input[name=v]');var v=((inp&&inp.value)||'').trim();if(!v)return;var arr=S.catalog[k]||[];for(var i=0;i<arr.length;i++){if(String(arr[i]).trim().toLowerCase()===v.toLowerCase()){toast(m.dup);return;}}arr.push(v);DB.save();render();};}
      var q=document.querySelector('[data-dtq]');
      var searching=!!(q&&q.value.trim());
      Array.prototype.forEach.call(document.querySelectorAll('.tw .empty b'),function(b){if(searching)b.textContent=m.nores;});
      Array.prototype.forEach.call(document.querySelectorAll('.clist .empty b'),function(b){b.textContent=m.nomsg;});
      Array.prototype.forEach.call(document.querySelectorAll('.cmain .empty b'),function(b){b.textContent=m.nosel;});
      fitTables();
      fades();
    }

    var _r=window.render;
    if(typeof _r==='function'&&!_r._polish){window.render=function(){var x=_r.apply(this,arguments);try{patch();}catch(e){}return x;};window.render._polish=1;}
    document.addEventListener('scroll',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('tw')){try{fades();}catch(err){}}},true);
    if(document.fonts&&document.fonts.ready){document.fonts.ready.then(function(){try{fitTables();fades();}catch(e){}});}
    window.addEventListener('load',function(){setTimeout(function(){try{fitTables();fades();}catch(e){}},250);});
    var _rt=null;
    window.addEventListener('resize',function(){clearTimeout(_rt);_rt=setTimeout(function(){try{fitTables();fades();}catch(e){}},150);});
    if(changed){DB.save();}
    patch();
    if(changed)render();
    if(/[?&]measure=1/.test(location.href)){setTimeout(function(){try{var out=[];Array.prototype.forEach.call(document.querySelectorAll('.tw'),function(t){out.push(t.scrollWidth+':'+t.clientWidth+':'+t.className.replace(/tw ?/,''));});var d=document.createElement('div');d.id='measure';d.textContent='MEASURE '+out.join(' | ');document.body.appendChild(d);}catch(e){}},1500);}
    window._polishReady=1;
  }catch(e){window._polishErr=String(e);}
})();
