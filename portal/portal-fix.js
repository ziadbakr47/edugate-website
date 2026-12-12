(function(){
  'use strict';
  try{
    if(typeof S==='undefined'||typeof render!=='function'||typeof t!=='function')return;
    var L=(typeof ui!=='undefined'&&ui.lang)||'ar';
    var M={ar:{dup:'موجود بالفعل في القائمة',nores:'لا نتائج مطابقة لبحثك',nomsg:'لا رسائل في هذا الصندوق',nosel:'اختر رسالة من القائمة لعرضها',logo:'شعار الوكالة'},
      en:{dup:'Already in the list',nores:'No results match your search',nomsg:'No messages in this folder',nosel:'Select a message from the list',logo:'Agency logo'},
      fr:{dup:'Déjà présent dans la liste',nores:'Aucun résultat pour cette recherche',nomsg:'Aucun message dans ce dossier',nosel:'Sélectionnez un message dans la liste',logo:"Logo de l'agence"},
      tr:{dup:'Listede zaten var',nores:'Aramanızla eşleşen sonuç yok',nomsg:'Bu klasörde mesaj yok',nosel:'Görüntülemek için listeden bir mesaj seçin',logo:'Ajans logosu'}};
    var m=M[L]||M.fr;
    var HIDE=[t('phone'),t('passport'),t('dob'),t('nat'),t('updated'),t('by'),t('created')];
    var changed=false;
    if(S.catalog){Object.keys(S.catalog).forEach(function(k){var a=S.catalog[k];if(!Array.isArray(a))return;var seen={},out=[];a.forEach(function(v){if(v&&typeof v==='object'){out.push(v);return;}var key=String(v).trim().toLowerCase();if(!key||seen[key]){changed=true;return;}seen[key]=1;out.push(v);});if(out.length!==a.length){S.catalog[k]=out;}});}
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
      Array.prototype.forEach.call(document.querySelectorAll('.tw table'),function(tb){
        var ths=tb.querySelectorAll('thead th');if(!ths.length)return;var idx=[];
        Array.prototype.forEach.call(ths,function(th,i){if(HIDE.indexOf(th.textContent.trim())>-1)idx.push(i+1);});
        idx.forEach(function(n){Array.prototype.forEach.call(tb.querySelectorAll('tr > *:nth-child('+n+')'),function(c){c.classList.add('hm');});});
      });
    }
    var _r=window.render;
    if(typeof _r==='function'&&!_r._polish){window.render=function(){var x=_r.apply(this,arguments);try{patch();}catch(e){}return x;};window.render._polish=1;}
    if(changed){DB.save();}
    patch();
    if(changed)render();
    window._polishReady=1;
  }catch(e){window._polishErr=String(e);}
})();
