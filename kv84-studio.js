/* Scroll between visible sections of the 3D studio without opening a tab or route. */
(() => {
 'use strict';
 function start(){
   const page=document.getElementById('models'),header=page?.querySelector('.sectionhead');
   if(!page||!header||page.querySelector('.kv84-studio-nav'))return;
   const nav=document.createElement('nav');nav.className='kv84-studio-nav';nav.setAttribute('aria-label','3D stüdyo bölümleri');
   const sections=[['Elementler','kv79Gallery'],['Orbital Mikroskobu','kv82Orbital'],['Laboratuvar Araçları','kv83Tools'],['Atom ve molekül modelleri','kv84OtherModels']];
   for(const [label,id] of sections){
     const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-controls',id);
     button.onclick=()=>{
       const target=document.getElementById(id);if(!target)return;
       const heading=target.querySelector('h2,h3');
       if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
       target.scrollIntoView({block:'start',behavior:'auto'});
     };
     nav.append(button);
   }
   header.after(nav);
   const atlas=document.getElementById('kv79Gallery'),orbitals=document.getElementById('kv82Orbital'),tools=document.getElementById('kv83Tools');
   if(atlas&&orbitals){atlas.after(orbitals);if(tools)orbitals.after(tools);}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
