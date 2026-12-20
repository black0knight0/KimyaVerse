/* One category menu for all renderers in 3D Studio. */
(() => {
 'use strict';
 const categories=[
   ['history','Atom Modelleri'],['elements','Element Atomları'],['molecules','Moleküller'],
   ['orbitals','Orbitaller'],['structures','Kristaller ve Yapılar'],['tools','Laboratuvar Araçları']
 ];
 function node(tag,cls,text){
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   if(text)el.textContent=text;
   return el;
 }
 function placeData(buttonRow,content,id,label){
   const button=node('button','kv79-control kv90-data-button');
   button.type='button';content.id=id;content.classList.add('kv90-data-content');
   button.setAttribute('aria-controls',id);
   const display=(open,scroll=false)=>{
     content.hidden=!open;button.textContent=label;button.setAttribute('aria-expanded',String(open));
     if(open&&scroll)content.scrollIntoView({block:'start',behavior:'auto'});
   };
   button.addEventListener('click',()=>display(content.hidden,true));
   display(false);buttonRow.append(button);
   return {button,setLabel:(text)=>{label=text;display(false);}};
 }
 function assembleCanvas(root,picker,{id,facts,label,tabs,ask,title,description,note}){
   const grid=root.querySelector('.grid2'),pickerLabel=picker?.closest('label');
   const view=grid?.querySelector('.modelview'),panel=grid?.querySelector('.modelcontrols');
   if(!grid||!view||!panel||!pickerLabel||!facts||!title||!description)return null;
   const upper=node('div','kv90-upper'),action=node('div','kv90-actions');
   pickerLabel.classList.add('kv90-pick');upper.append(pickerLabel,action);
   if(tabs)action.append(tabs);if(ask)action.append(ask);
   const data=placeData(action,facts,id,label);
   const settings=node('div','kv90-settings');
   const bar=panel.querySelector('.actionrow');
   settings.append(...[bar,...panel.querySelectorAll(':scope > label')].filter(Boolean));
   const overline=node('small','kv90-overline','SEÇİLİ MODEL');
   panel.prepend(overline,title,description);
   if(note)description.after(note);
   title.classList.add('kv90-title');
   panel.classList.add('kv90-facts');
   grid.classList.add('kv90-canvas-flow');
   grid.replaceChildren(upper,view,settings,panel);
   return {setLabel:data.setLabel,overline,view};
 }
 function mount(){
   const page=document.getElementById('models'),header=page?.querySelector('.sectionhead');
   const legacy=document.getElementById('kv84OtherModels'),legacyTabs=document.getElementById('modelTabs'),picker=document.getElementById('modelSelect');
   const atlas=document.getElementById('kv79Gallery'),orbital=document.getElementById('kv82Orbital'),tools=document.getElementById('kv83Tools');
   if(!header||!legacy||!legacyTabs||!picker||!atlas||!orbital||!tools||document.getElementById('kv85ModelCategories'))return;
   const tabs=document.createElement('div');tabs.id='kv85ModelCategories';tabs.className='tabs kv85-model-categories';
   tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','3D model kategorileri');
   const stage=document.createElement('div');stage.className='kv85-model-stage';
   const panes=new Map(),buttons=new Map(),choices=new Map();
   const nativeGroups={history:'history',molecules:'molecules',structures:'structures'};
   const guides={
     history:['ATOM KURAMI','Atom Modelleri','Dalton’dan modern atom kuramına: modelleri karşılaştır, her birinin neyi açıkladığına bak.'],
     molecules:['KİMYASAL BAĞLAR','Moleküller','Modeli çevirerek atomların uzaydaki dizilişini ve bağların yönünü incele.'],
     structures:['KATI MADDE','Kristaller ve Yapılar','Örgüde tekrar eden dizilimi takip et; farklı yapılarda taneciklerin nasıl yerleştiğini karşılaştır.'],
     tools:['LABORATUVAR','Laboratuvar Araçları','Bir araç seç, vitrinde çevir ve parçalarının ne işe yaradığını incele.']
   };
   let selected='',engineGroup='';
   for(const [key,label] of categories){
     const control=document.createElement('button');control.type='button';control.id='kv85Tab-'+key;
     control.dataset.modelCategory=key;control.textContent=label;control.setAttribute('role','tab');control.setAttribute('aria-controls','kv85Pane-'+key);
     const pane=document.createElement('section');pane.id='kv85Pane-'+key;pane.className='kv85-model-pane kv90-exhibit';
     pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',control.id);pane.hidden=true;
     if(guides[key]){
       const guide=document.createElement('header');guide.className='kv89-study-header';
       for(const [i,tag] of ['small','h2','p'].entries()){
         const entry=document.createElement(tag);entry.textContent=guides[key][i];guide.append(entry);
       }
       pane.append(guide);
     }
     buttons.set(key,control);panes.set(key,pane);tabs.append(control);stage.append(pane);
     control.addEventListener('click',()=>selectCategory(key));
   }
   header.after(tabs,stage);
   for(const [key,node] of [['elements',atlas],['orbitals',orbital],['tools',tools]])panes.get(key).append(node);
   legacyTabs.hidden=true;legacyTabs.setAttribute('aria-hidden','true');
   const legacyHeading=legacy.querySelector('h2');
   if(legacyHeading)legacyHeading.hidden=true;
   const legacyExhibit=assembleCanvas(legacy,picker,{
     id:'kv22ModelFacts',facts:document.getElementById('kv22ModelFacts'),label:'Model verileri',
     tabs:legacyTabs,ask:document.getElementById('kv55ModelAsk'),title:document.getElementById('modelName'),
     description:document.getElementById('modelInfo'),note:document.getElementById('kv18AtomInfo')
   });
   const toolPanel=tools.querySelector('.modelcontrols');
   assembleCanvas(tools,document.getElementById('kv87ToolSelect'),{
     id:'kv90ToolFacts',facts:tools.querySelector('.kv87-tool-facts'),label:'Araç bilgileri',
     title:toolPanel?.querySelector('h2'),description:toolPanel?.querySelector(':scope > p'),note:tools.querySelector('.kv87-tools-note')
   });
   const atlasPick=atlas.querySelector('.kv84-element-select');atlasPick?.classList.add('kv90-pick');
   const atlasView=atlas.querySelector('.kv79-stage');atlasView?.classList.add('kv90-view');
   function arrangeOrbit(){
     const pick=orbital.querySelector('.kv82-orbit-chooser'),view=orbital.querySelector('.kv89-orbit-visual');
     const controls=orbital.querySelector('.kv82-orbit-actions'),layout=orbital.querySelector('.kv82-orbit-layout');
     const notes=orbital.querySelector('.kv82-orbit-notes'),summary=orbital.querySelector('.kv82-orbit-stats');
     const zones=orbital.querySelector('.kv82-orbit-zones'),axis=orbital.querySelector('.kv82-orbit-axis');
     const source=orbital.querySelector('.kv84-orbit-source');
     if(!pick||!view||!controls||!layout||!notes||!summary||!zones||!axis||!source)return;
     const upper=node('div','kv90-upper'),actions=node('div','kv90-actions');
     const options=node('div','kv90-settings'),shellLabel=node('p','kv90-control-label','Alt kabuk seç');
     const facts=node('section','kv90-facts'),data=node('div','kv90-orbital-data');
     pick.classList.add('kv90-pick');upper.append(pick,actions);
     placeData(actions,data,'kv90OrbitalFacts','Orbital verileri');
     data.append(summary,source);facts.append(notes,data);
     options.append(shellLabel,zones,axis,controls);
     layout.replaceChildren(view,options,facts);
     layout.before(upper);
   }
   arrangeOrbit();
   function refreshCanvas(){
     requestAnimationFrame(()=>{
       if(!page.classList.contains('active'))return;
       if(legacy.getClientRects().length&&typeof window.fitModel==='function')window.fitModel();
       window.syncModelAnimation?.();
     });
   }
   function renderLegacy(group){
     if(engineGroup&&engineGroup!==group&&picker.value)choices.set(engineGroup,picker.value);
     if(engineGroup!==group||legacyTabs.querySelector('.sel')?.dataset.modeltab!==group){
       legacyTabs.querySelector('[data-modeltab="'+group+'"]')?.click();
       engineGroup=group;
       const value=choices.get(group);
       if(value&&[...picker.options].some(o=>o.value===value)){
         picker.value=value;picker.dispatchEvent(new Event('change',{bubbles:true}));
       }
     }
     refreshCanvas();
   }
   function selectCategory(key,{focus=false,scroll=false}={}){
     if(!panes.has(key))return false;
     for(const [name,control] of buttons){
       const active=key===name;
       control.setAttribute('aria-selected',String(active));control.classList.toggle('sel',active);control.tabIndex=active?0:-1;
       panes.get(name).hidden=!active;
     }
     if(key!==selected){
       selected=key;
       if(nativeGroups[key]){
         panes.get(key).append(legacy);renderLegacy(nativeGroups[key]);
         if(legacyExhibit){
           legacyExhibit.setLabel({history:'Model verileri',molecules:'Molekül verileri',structures:'Kristal verileri'}[key]);
           legacyExhibit.overline.textContent={history:'SEÇİLİ ATOM MODELİ',molecules:'SEÇİLİ MOLEKÜL',structures:'SEÇİLİ YAPI'}[key];
           legacyExhibit.view.querySelector('canvas')?.setAttribute('aria-label','Döndürülebilir 3D '+{history:'atom modeli',molecules:'molekül modeli',structures:'yapı modeli'}[key]);
         }
       }else{
         refreshCanvas();
       }
     }
     if(focus)buttons.get(key).focus({preventScroll:true});
     if(scroll)tabs.scrollIntoView({block:'start',behavior:'auto'});
     return true;
   }
   tabs.addEventListener('keydown',event=>{
     const current=event.target.closest('[data-model-category]');if(!current)return;
     const keys=categories.map(([key])=>key),index=keys.indexOf(current.dataset.modelCategory);
     let next;
     if(event.key==='Home')next=0;
     if(event.key==='End')next=keys.length-1;
     if(event.key==='ArrowRight')next=(index+1)%keys.length;
     if(event.key==='ArrowLeft')next=(index+keys.length-1)%keys.length;
     if(next===undefined)return;
     event.preventDefault();selectCategory(keys[next],{focus:true});
   });
   window.KV85Studio={openCategory:selectCategory,canvasVisible:()=>Boolean(nativeGroups[selected])};
   selectCategory('history');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
