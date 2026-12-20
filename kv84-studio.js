/* One category menu for all renderers in 3D Studio. */
(() => {
 'use strict';
 const categories=[
   ['history','Atom Modelleri'],['elements','Element Atomları'],['molecules','Moleküller'],
   ['orbitals','Orbitaller'],['structures','Kristaller ve Yapılar'],['tools','Laboratuvar Araçları'],
   ['orbital-shapes','Orbital Şekilleri']
 ];
 function mount(){
   const page=document.getElementById('models'),header=page?.querySelector('.sectionhead');
   const legacy=document.getElementById('kv84OtherModels'),legacyTabs=document.getElementById('modelTabs'),picker=document.getElementById('modelSelect');
   const atlas=document.getElementById('kv79Gallery'),orbital=document.getElementById('kv82Orbital'),tools=document.getElementById('kv83Tools');
   if(!header||!legacy||!legacyTabs||!picker||!atlas||!orbital||!tools||document.getElementById('kv85ModelCategories'))return;
   const tabs=document.createElement('div');tabs.id='kv85ModelCategories';tabs.className='tabs kv85-model-categories';
   tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','3D model kategorileri');
   const stage=document.createElement('div');stage.className='kv85-model-stage';
   const panes=new Map(),buttons=new Map(),choices=new Map();
   const nativeGroups={molecules:'molecules',structures:'structures','orbital-shapes':'orbitals'};
   let selected='',engineGroup='',atomChoice=null;
   for(const [key,label] of categories){
     const control=document.createElement('button');control.type='button';control.id='kv85Tab-'+key;
     control.dataset.modelCategory=key;control.textContent=label;control.setAttribute('role','tab');control.setAttribute('aria-controls','kv85Pane-'+key);
     const pane=document.createElement('section');pane.id='kv85Pane-'+key;pane.className='kv85-model-pane';
     pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',control.id);pane.hidden=true;
     buttons.set(key,control);panes.set(key,pane);tabs.append(control);stage.append(pane);
     control.addEventListener('click',()=>selectCategory(key));
   }
   header.after(tabs,stage);
   for(const [key,node] of [['elements',atlas],['orbitals',orbital],['tools',tools]])panes.get(key).append(node);
   legacyTabs.hidden=true;legacyTabs.setAttribute('aria-hidden','true');
   const legacyHeading=legacy.querySelector('h2');
   if(legacyHeading)legacyHeading.hidden=true;
   // Bohr and historical atoms share the one existing Model seç control.
   picker.addEventListener('change',()=>{
     if(selected!=='history')return;
     const option=picker.selectedOptions[0],group=option?.dataset.atomGroup;
     if(!group)return;
     modelGroup=group;engineGroup=group;atomChoice={group,id:option.value};
     window.renderModelTabs?.();
   },true);
   function renderAtoms(){
     const opts=[];
     for(const [group,label] of [['history','Tarihsel atom modelleri'],['atoms','Elementlerin Bohr modelleri']]){
       const source=MODEL_GROUPS[group];if(!source?.length)continue;
       const optgroup=document.createElement('optgroup');optgroup.label=label;
       for(const model of source){
         const option=document.createElement('option');option.value=model.id;option.textContent=model.name;
         option.dataset.atomGroup=group;opts.push(option);optgroup.append(option);
       }
       if(group==='history')picker.replaceChildren();
       picker.append(optgroup);
     }
     const current=opts.find(o=>o.dataset.atomGroup===atomChoice?.group&&o.value===atomChoice?.id)||opts[0];
     if(!current)return;
     current.selected=true;modelGroup=current.dataset.atomGroup;engineGroup=modelGroup;
     window.renderModelTabs?.();window.setModel?.(current.value);refreshCanvas();
   }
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
       if(key==='history'){
         panes.get(key).append(legacy);renderAtoms();
       }else if(nativeGroups[key]){
         panes.get(key).append(legacy);renderLegacy(nativeGroups[key]);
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
   window.KV85Studio={openCategory:selectCategory,canvasVisible:()=>selected==='history'||Boolean(nativeGroups[selected])};
   selectCategory('history');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
