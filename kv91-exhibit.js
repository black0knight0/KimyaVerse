/* One display-case control system shared by all six 3D categories. */
(() => {
 'use strict';
 const el=(tag,cls,text)=>{
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(text!==undefined)node.textContent=text;
   return node;
 };
 const button=(text,fn,label)=>{
   const node=el('button','kv79-control',text);node.type='button';
   if(label)node.setAttribute('aria-label',label);
   node.addEventListener('click',fn);return node;
 };
 function footer(root,picker,context){
   const foot=el('footer','kv91-footer');
   foot.append(button("KimyaBot’a sor",()=>{
     const choice=picker.selectedOptions[0]?.textContent.trim()||'Seçili model';
     const {title,detail}=context();
     const text='3D Stüdyo · '+title+': '+choice+(detail?' ('+detail+')':'')+'. Bu modeli ve temel özelliklerini açıklayabilir misin?';
     window.go?.('bot');
     const field=document.getElementById('mainAsk');
     if(field){field.value=text;field.focus();}
   }));
   root.append(foot);
 }
 function toolbar(picker,motion){
   const root=el('div','kv91-toolbar');root.setAttribute('role','group');root.setAttribute('aria-label','Vitrin kontrolleri');
   const row=el('div','kv91-control-row');
   function step(offset){
     const index=picker.selectedIndex+offset;
     if(index<0||index>=picker.options.length)return;
     picker.selectedIndex=index;
     picker.dispatchEvent(new Event('change',{bubbles:true}));
   }
   const prev=button('← Önceki',()=>step(-1),'Önceki model'),next=button('Sonraki →',()=>step(1),'Sonraki model');
   const zoomOut=button('−',()=>motion.zoom(-1),'Uzaklaştır'),zoomIn=button('+',()=>motion.zoom(1),'Yakınlaştır');
   const reset=button('Sıfırla',motion.reset);
   const spin=button('Otomatik döndür',()=>{motion.toggle();sync();});
   spin.classList.add('kv91-spin');
   function sync(){
     prev.disabled=picker.selectedIndex<=0;next.disabled=picker.selectedIndex>=picker.options.length-1;
     const unavailable=motion.disabled?.()||false, active=!unavailable&&motion.spinning();
     for(const item of [zoomOut,zoomIn,reset,spin])item.disabled=unavailable;
     spin.setAttribute('aria-pressed',String(active));
     spin.textContent=active?'Döndürmeyi durdur':'Otomatik döndür';
   }
   picker.addEventListener('change',sync);
   new MutationObserver(sync).observe(picker,{childList:true,subtree:true});
   motion.watch?.(sync);
   row.append(prev,next,zoomOut,zoomIn,reset);
   root.append(row,spin);sync();return root;
 }
 function controlsForCanvas(root,picker,view,settings){
   const old=settings.querySelector('.actionrow'),range=settings.querySelector('input[type=range]');
   const sourceSpin=old?.querySelector('button:first-child'),sourceReset=old?.querySelector('button:nth-child(2)');
   if(!sourceSpin||!sourceReset||!range)return;
   const isSpinning=()=>sourceSpin.hasAttribute('aria-pressed')?sourceSpin.getAttribute('aria-pressed')==='true':sourceSpin.textContent.includes('durdur');
   if(isSpinning())sourceSpin.click();
   const motion={
     zoom(direction){
       const v=Number(range.value)+direction*15;range.value=String(Math.min(Number(range.max),Math.max(Number(range.min),v)));
       range.dispatchEvent(new Event('input',{bubbles:true}));
     },
     reset:()=>sourceReset.click(),
     spinning:isSpinning,toggle:()=>sourceSpin.click(),
     watch:sync=>new MutationObserver(sync).observe(sourceSpin,{attributes:true,attributeFilter:['aria-pressed'],childList:true,subtree:true})
   };
   view.after(toolbar(picker,motion));
   old.hidden=true;range.closest('label').hidden=true;
   const extra=el('details','kv91-options');extra.append(el('summary',null,'Görünüm ayarları'));
   const mode=view.querySelector('.kv22-model-mode'),quality=settings.querySelector('label:has(select)');
   if(mode)extra.append(mode);if(quality)extra.append(quality);
   settings.before(extra);settings.hidden=true;
   const hint=view.querySelector('.modeloverlay');
   if(hint)hint.textContent='Sürükle: döndür · Yakınlaştır: + / −';
 }
 function setupCanvasCard(root,picker,context,isTool){
   const card=root.querySelector('.kv90-facts'),overline=card?.querySelector('.kv90-overline');
   const title=card?.querySelector('.kv90-title'),text=title?.nextElementSibling;
   if(!card||!overline||!title||!text)return;
   card.classList.add('kv79-facts');
   const subtitle=el('p','kv91-subtitle'),body=el('div','kv86-element-context'),intro=el('div');
   const lead=el('h4'),rows=el('dl','kv79-properties');
   const extra=el('div','kv92-study-note'),extraTitle=el('h4'),extraText=el('p');
   extra.append(extraTitle,extraText);intro.append(lead,text);body.append(intro,extra);
   title.after(subtitle,body,rows);
   function refresh(){
     const {title:kind,lead:heading,props,subtitle:category}=context();
     const index=picker.selectedIndex;if(index<0)return;
     overline.textContent=kind.toLocaleUpperCase('tr-TR')+' '+String(index+1).padStart(3,'0')+' / '+picker.options.length;
     subtitle.textContent=category;lead.textContent=heading;
     const study=window.KV92StudyNotes?.get(picker.value,isTool);
     extra.hidden=!study;extraTitle.textContent=study?.[0]||'';extraText.textContent=study?.[1]||'';
     rows.replaceChildren(...props().flatMap(([a,b])=>b?[el('dt',null,a),el('dd',null,b)]:[]));
   }
   picker.addEventListener('change',refresh);
   new MutationObserver(refresh).observe(picker,{childList:true,subtree:true});
   new MutationObserver(refresh).observe(title,{childList:true,subtree:true});
   refresh();
 }
 function mount(){
   const page=document.getElementById('models');
   if(!page||page.classList.contains('kv91-ready'))return;
   const atlas=document.getElementById('kv79Gallery'),orbit=document.getElementById('kv82Orbital');
   const legacy=document.getElementById('kv84OtherModels'),tools=document.getElementById('kv83Tools');
   if(!atlas||!orbit||!tools||!legacy||!document.getElementById('kv85ModelCategories'))return;
   const atlasPick=atlas.querySelector('#kv89ElementSelect'),oldAtlas=atlas.querySelector('.kv84-model-controls');
   const oldAtlasButtons=oldAtlas?.querySelectorAll('button');
   if(oldAtlasButtons?.length===6&&atlasPick){
     const spin=oldAtlasButtons[5];
     oldAtlas.before(toolbar(atlasPick,{
       zoom:direction=>oldAtlasButtons[direction<0?2:3].click(),
       reset:()=>oldAtlasButtons[4].click(),
       spinning:()=>spin.getAttribute('aria-pressed')==='true',toggle:()=>spin.click(),
       watch:sync=>new MutationObserver(sync).observe(spin,{attributes:true,attributeFilter:['aria-pressed']})
     }));
     oldAtlas.hidden=true;footer(atlas,atlasPick,()=>({title:'Elementler'}));
   }
   const legacyPick=document.getElementById('modelSelect'),toolsPick=document.getElementById('kv87ToolSelect');
   const legacyNames={
     history:{title:'Atom modeli',subtitle:'Atom kuramının gelişimi',lead:'Model neyi açıklar?'},
     molecules:{title:'Molekül',subtitle:'Atomlar ve bağların uzaydaki dizilişi',lead:'Yapısı nasıl?'},
     structures:{title:'Kristal ve yapı',subtitle:'Katıların üç boyutlu düzeni',lead:'Yapıda hangi düzen var?'}
   };
   const legacyContext=()=>{
     const key=legacy.closest('.kv85-model-pane')?.id.replace('kv85Pane-','')||'history';
     return {...(legacyNames[key]||legacyNames.history),props:()=>{
       const selection=legacyPick.selectedOptions[0]?.textContent||'';
       if(key==='history'){
         const year=selection.match(/\((\d{4})\)\s*$/)?.[1];
         return [['Model türü',year?'Tarihsel atom modeli':'Modern olasılık modeli'],['Yıl',year]];
       }
       return key==='molecules'?[['Formül',selection.split(' · ')[1]],['Gösterim','Top–çubuk modeli']]:[['Gösterim','Temsilî 3B yapı']];
     }};
   };
   const toolsContext=()=>({title:'Laboratuvar aracı',subtitle:'Araç ve parçaları',lead:'Ne işe yarar?',
     props:()=>[['İncelenebilir parça',String(tools.querySelector('.kv87-tool-facts select')?.options.length||'')],['Gösterim','Temsilî 3B araç']]});
   for(const [root,picker,context] of [[legacy,legacyPick,legacyContext],[tools,toolsPick,toolsContext]]){
     const view=root.querySelector('.modelview'),settings=root.querySelector('.kv90-settings');
     if(!picker||!view||!settings)continue;
     controlsForCanvas(root,picker,view,settings);setupCanvasCard(root,picker,context,root===tools);footer(root,picker,context);
   }
   const orbitPicker=orbit.querySelector('.kv82-orbit-chooser select'),orbitView=orbit.querySelector('.kv89-orbit-visual');
   if(orbitPicker&&orbitView&&orbit.kv91Motion){
     orbitView.after(toolbar(orbitPicker,orbit.kv91Motion));
     orbit.querySelector('.kv82-orbit-actions')?.setAttribute('data-kv91-replaced','true');
     orbit.querySelector('.kv90-facts')?.classList.add('kv79-facts');
     footer(orbit,orbitPicker,()=>({title:'Orbital Mikroskobu',detail:orbit.querySelector('[data-shell][aria-pressed=true]')?.dataset.shell}));
   }
   page.classList.add('kv91-ready');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
