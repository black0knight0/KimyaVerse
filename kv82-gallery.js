/* KimyaVerse element atlas: rendered specimens and an orbital study tool. */
(() => {
  'use strict';
  const SHELLS = ['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p','6s','4f','5d','6p','7s','5f','6d','7p'].map(label=>[label,{s:2,p:6,d:10,f:14}[label[1]]]);
  const NOBLE = {He:2,Ne:10,Ar:18,Kr:36,Xe:54,Rn:86};
  const FIRST = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca'.split(' ');
  const configText = z => window.KV84ElementData?.config(z);
  const decoded=new Map();
  function decode(z){
    if(decoded.has(z))return decoded.get(z);
    const source=configText(z);
    if(!source){
      if(z>20)return null;
      return {occupancy:Object.fromEntries(SHELLS.slice(0,6).map(([k,cap],i)=>[k,Math.max(0,Math.min(cap,z-SHELLS.slice(0,i).reduce((n,[,max])=>n+max,0)))])),predicted:false};
    }
    const core=source.match(/^\[([A-Z][a-z]?)\]/)?.[1];
    const inherited=core?decode(NOBLE[core]):null;
    const occupancy={...(inherited?.occupancy||{})};
    for(const [,shell,count] of source.matchAll(/(\d[spdf])\s*(\d+)/g))occupancy[shell]=Number(count);
    if(Object.values(occupancy).reduce((a,b)=>a+b,0)!==z)return null;
    const data={occupancy,predicted:/predicted|estimated/i.test(source),source};
    decoded.set(z,data);return data;
  }
  const AXES = [[1,0,0],[0,1,0],[0,0,1]];
  const AXIS_LABELS = ['x','y','z'];
  const COLORS = ['#8ee2fa','#ffbe9a','#bca7ff'];
  const LOOK = {
    1:'Renksiz gaz', 2:'Renksiz gaz', 6:'Biçimine göre değişir: grafit koyu, saf elmas renksiz olabilir.',
    7:'Renksiz gaz', 8:'Renksiz gaz', 10:'Renksiz gaz', 11:'Gümüşi metal', 12:'Gümüşi metal',
    13:'Gümüşi metal', 14:'Koyu gri, metalik parlaklık', 16:'Sarı katı', 17:'Sarı-yeşil gaz', 18:'Renksiz gaz',
    26:'Gümüşi gri metal', 29:'Kızıl tonlu metal', 35:'Kızıl-kahverengi sıvı',47:'Gümüşi, parlak metal',
    79:'Sarı, parlak metal',80:'Gümüşi, parlak sıvı'
  };
  const el = (tag,text,className) => {
    const node = document.createElement(tag);
    if(text!==undefined) node.textContent=text;
    if(className) node.className=className;
    return node;
  };
  const button = (text,onClick,className='kv82-orbit-control') => {
    const n=el('button',text,className);
    n.type='button';
    n.addEventListener('click',onClick);
    return n;
  };
  const svgNode = (tag,attrs={},text) => {
    const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,String(v));
    if(text!==undefined)n.textContent=text;
    return n;
  };
  const trNumber = n => String(n).replace('.',',');
  const selectedZ = gallery => Number(gallery.querySelector('.kv79-tile[aria-pressed="true"]')?.dataset.z)||80;
  const superscript = n => [...String(n)].map(i=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+i]).join('');


  function mount(gallery) {
    if(gallery.dataset.kv82Gallery) return;
    const body=gallery.querySelector('.kv79-body'), facts=gallery.querySelector('.kv79-facts');
    const stage=gallery.querySelector('.kv79-stage');
    if(!body||!facts||!stage) return;
    gallery.dataset.kv82Gallery='ready';
    body.id='kv82-atlas-body';

    const explorer=el('section',undefined,'kv82-orbit');
    explorer.id='kv82Orbital';
    const intro=el('div',undefined,'kv82-orbit-intro');
    intro.append(el('small','ELEKTRON KATMANLARI'),el('h3','Orbital Mikroskobu'),el('p','Atomu ve alt kabuğu seç. s ve p şekillerini döndür, p eksenlerini tek tek ayır. d ve f için elektron doluluğunu incele.'));
    const chooser=el('label','Model atomu','kv82-orbit-chooser'), select=el('select');
    const atlasSelect=gallery.querySelector('.kv84-element-select select');
    for(const [index,source] of [...(atlasSelect?.options||[])].entries()){
      const option=el('option',source.textContent);option.value=String(index+1);select.append(option);
    }
    if(!select.options.length)for(const [index,symbol] of FIRST.entries()){
      const option=el('option',(index+1)+' · '+symbol);option.value=String(index+1);select.append(option);
    }
    select.value='80';chooser.append(select);

    const summary=el('div',undefined,'kv82-orbit-stats');
    summary.setAttribute('role','status');
    const zones=el('div',undefined,'kv82-orbit-zones');
    zones.setAttribute('role','group');
    zones.setAttribute('aria-label','Alt kabuk seçimi');
    const axisGroup=el('div',undefined,'kv82-orbit-axis');
    axisGroup.setAttribute('role','group');
    axisGroup.setAttribute('aria-label','Orbital yönünü seç');
    const action=el('div',undefined,'kv82-orbit-actions');
    const layout=el('div',undefined,'kv82-orbit-layout');
    const scene=el('div',undefined,'kv82-orbit-screen');
    scene.tabIndex=0;
    scene.setAttribute('aria-label','Orbital görünümü; ok tuşlarıyla döndür, Home tuşuyla sıfırla.');
    const svg=svgNode('svg',{viewBox:'0 0 500 320','aria-hidden':'true',focusable:'false'});
    scene.append(svg,el('span','Sürükle veya ok tuşlarıyla döndür','kv82-orbit-hint'));
    const notes=el('div',undefined,'kv82-orbit-notes');
    layout.append(scene,notes);
    let atomic=80, shell='2p', axis=-1, yaw=.55,pitch=-.48,drag=null;
    const reset=()=>{yaw=.55;pitch=-.48;draw()};

    const chooseAtom=z=>{
      atomic=z;
      select.value=String(z);
      const occupied=Object.keys(decode(z)?.occupancy||{}).filter(k=>decode(z).occupancy[k]>0);
      shell=occupied.sort((a,b)=>Number(b[0])-Number(a[0])||'spdf'.indexOf(b[1])-'spdf'.indexOf(a[1]))[0]||'1s';
      axis=-1;render();
    };
    select.addEventListener('change',()=>chooseAtom(+select.value));
    const resetButton=button('Açıyı sıfırla',reset);
    action.append(resetButton);
    const sourceLink=el('a','Dizilim kaynağı: PubChem','kv84-orbit-source');sourceLink.target='_blank';sourceLink.rel='noopener noreferrer';
    explorer.append(intro,chooser,summary,zones,axisGroup,layout,action,sourceLink);
    gallery.after(explorer);
    intro.tabIndex=-1;
    function jumpToOrbitals(){
      window.KV85Studio?.openCategory('orbitals',{scroll:true});
      intro.focus({preventScroll:true});
      if(!window.KV85Studio)explorer.scrollIntoView({block:'start',behavior:'auto'});
    }
    function projection([x,y,z]) {
      const h=Math.cos(yaw)*x+Math.sin(yaw)*z;
      const d=Math.cos(yaw)*z-Math.sin(yaw)*x;
      const v=Math.cos(pitch)*y-Math.sin(pitch)*d;
      const depth=Math.sin(pitch)*y+Math.cos(pitch)*d;
      return {x:250+112*h,y:157-112*v,d:depth};
    }

    function draw(){
      const isP=shell.endsWith('p');
      const defs=svgNode('defs'), shapes=[];
      for(const [i,color] of COLORS.entries()){
        const grad=svgNode('radialGradient',{id:'kv82Lobe'+i});
        for(const [offset,opacity] of [[0,.95],[.35,.74],[.72,.28],[1,0]]) grad.append(svgNode('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
        defs.append(grad);
      }
      svg.replaceChildren(defs);
      const center=projection([0,0,0]);
      for(let i=0;i<3;i++){
        const plus=projection(AXES[i].map(v=>v*1.27)), minus=projection(AXES[i].map(v=>v*-1.27));
        svg.append(svgNode('line',{x1:minus.x,y1:minus.y,x2:plus.x,y2:plus.y,stroke:COLORS[i],'stroke-opacity':.39,'stroke-dasharray':'4 6'}));
        const labelX=plus.x+(plus.x-center.x)*.08, labelY=plus.y+(plus.y-center.y)*.08;
        svg.append(svgNode('text',{x:labelX,y:labelY,fill:COLORS[i],'font-size':15,'text-anchor':'middle'},AXIS_LABELS[i]));
      }
      if(isP){
        for(let i=0;i<3;i++){
          if(axis!==-1&&axis!==i)continue;
          for(const sign of [-1,1]){
            const lobe = projection(AXES[i].map(v=>v*.53*sign));
            const dx=lobe.x-center.x,dy=lobe.y-center.y;
            const stretch=38+Math.hypot(dx,dy)*.61;
            shapes.push({depth:lobe.d,node:svgNode('ellipse',{
              cx:lobe.x,cy:lobe.y,rx:stretch,ry:31,
              fill:'url(#kv82Lobe'+i+')',
              transform:'rotate('+Math.atan2(dy,dx)*180/Math.PI+' '+lobe.x+' '+lobe.y+')'
            })});
          }
        }
      }else{
        shapes.push({depth:0,node:svgNode('circle',{cx:center.x,cy:center.y,r:90,fill:'url(#kv82Lobe0)'})});
      }
      shapes.push({depth:0,node:svgNode('circle',{cx:center.x,cy:center.y,r:5,fill:'#fff4dc'})});
      for(const shape of shapes.sort((a,b)=>a.depth-b.depth))svg.append(shape.node);
    }

    function render(){
      const configuration=decode(atomic),counts=configuration?.occupancy||{},name=shell;
      const isP=name[1]==='p', canDraw=isP||name[1]==='s';
      const slots={s:1,p:3,d:5,f:7}[name[1]],occupied=counts[name]||0;
      const shellLevels=Array.from({length:7},(_,i)=>Object.entries(counts).filter(([k])=>+k[0]===i+1).reduce((n,[,val])=>n+val,0)).filter(n=>n>0);
      const config=configuration?.source?.replace(/\s*\(.*\)\s*$/,'').replace(/(\d[spdf])(\d+)/g,(_,a,b)=>a+superscript(b)).replace(/\]([^ ])/g,'] $1') || SHELLS.map(([label])=>counts[label]?label+superscript(counts[label]):'').filter(Boolean).join(' ');
      summary.replaceChildren(el('span',configuration?'Dizilim: '+config:'Dizilim verisi doğrulanamadı.'),el('span','Katmanlar: '+(shellLevels.join(' · ')||'—')));
      if(configuration?.predicted)summary.append(el('span','Kaynakta tahmin olarak işaretli'));
      sourceLink.href='https://pubchem.ncbi.nlm.nih.gov/element/'+atomic;
      zones.replaceChildren(...SHELLS.filter(([label],i)=>counts[label]||(atomic<=20&&i<6)).map(([label,capacity])=>{
        const buttonNode=button('',()=>{
          shell=label;axis=-1;render();zones.querySelector('[data-shell="'+label+'"]')?.focus();
        });
        buttonNode.append(el('strong',label),el('small',(counts[label]||0)+'/'+capacity+' e⁻'));
        buttonNode.dataset.shell=label;
        buttonNode.setAttribute('aria-pressed',String(label===name));
        return buttonNode;
      }));
      axisGroup.replaceChildren();
      axisGroup.hidden=!isP;
      if(isP)for(const i of [-1,0,1,2]){
        const axisButton=button(i<0?'Üç yön birlikte':'p',()=>{
          axis=i;render();axisGroup.children[i+1]?.focus();
        });
        if(i>=0)axisButton.append(el('sub',AXIS_LABELS[i]));
        axisButton.setAttribute('aria-label',i<0?'Üç yön birlikte':'p '+AXIS_LABELS[i]+' yönünü ayır');
        axisButton.setAttribute('aria-pressed',String(axis===i));
        axisGroup.append(axisButton);
      }
      const orbitals=el('div',undefined,'kv82-orbit-boxes');
      for(let i=0;i<slots;i++){
        const arrows=(occupied>i?'↑':'')+(occupied>i+slots?'↓':'');
        const item=el('span',undefined,'kv82-orbit-box');
        const label=el('small',isP?'p':slots===1?name:String(i+1));
        if(isP) label.append(el('sub',AXIS_LABELS[i]));
        item.append(el('b',arrows||'—'),label);
        if(isP&&axis===i)item.dataset.selected='true';
        orbitals.append(item);
      }
      scene.hidden=!canDraw;
      layout.classList.toggle('kv84-occupancy-only',!canDraw);
      const description=isP?'p orbitallerinin iki lobu vardır. Üç p orbitali birbirine dik yönlerde uzanır.':canDraw?'s orbitali küresel simetriye sahiptir.':'Bu alt kabukta '+slots+' orbital vardır. Kutular elektron doluluğunu gösterir.';
      notes.replaceChildren(el('small','SEÇİLİ ALT KABUK'),el('h4',name+' · '+occupied+'/'+(slots*2)+' elektron'),orbitals,el('p',description));
      if(canDraw){notes.append(el('p','Bu, elektronun bulunma olasılığının şematik görünümüdür; elektronun izlediği bir yol değildir. Ölçek, faz ve radyal düğümler gösterilmez.','kv82-orbit-model-note'));draw();}
      else notes.append(el('p','d ve f şekilleri için aynı sayfadaki Atom ve molekül modelleri bölümünü kullanabilirsin.','kv82-orbit-model-note'));
    }

    scene.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home'].includes(e.key))return;
      e.preventDefault();
      if(e.key==='Home'){reset();return}
      if(e.key==='ArrowRight')yaw+=.13;
      if(e.key==='ArrowLeft')yaw-=.13;
      if(e.key==='ArrowDown')pitch=Math.min(1.48,pitch+.13);
      if(e.key==='ArrowUp')pitch=Math.max(-1.48,pitch-.13);
      draw();
    });
    scene.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
      drag=[e.clientX,e.clientY];scene.setPointerCapture?.(e.pointerId);
    });
    scene.addEventListener('pointermove',e=>{
      if(!drag||!e.isPrimary)return;
      yaw+=(e.clientX-drag[0])*.01;
      pitch=Math.max(-1.48,Math.min(1.48,pitch+(e.clientY-drag[1])*.01));
      drag=[e.clientX,e.clientY];draw();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(event,()=>{drag=null});

    function enhanceFacts(){
      const rows=facts.querySelector('dl');
      if(!rows||rows.dataset.kv82Processed)return;
      const z=selectedZ(gallery);
      rows.dataset.kv82Processed='true';

      for(const term of rows.querySelectorAll('dt')){
        const value=term.nextElementSibling;
        if(term.textContent==='Grup'&&value?.textContent==='f bloğu'){
          value.textContent='—';
          const blockTerm=el('dt','Blok'),blockValue=el('dd','f');
          value.after(blockTerm,blockValue);
        }
        if(term.textContent.includes('atom kütlesi')&&value&&/^\d/.test(value.textContent))value.textContent=trNumber(value.textContent);
      }
      if(LOOK[z])rows.append(el('dt','Görünüş'),el('dd',LOOK[z]));
      const orbLink=button('Bu elementin orbitallerini incele',()=>{chooseAtom(z);jumpToOrbitals()},'kv79-control kv84-orbit-link');
      orbLink.setAttribute('aria-controls','kv82Orbital');facts.append(orbLink);
    }
    new MutationObserver(enhanceFacts).observe(facts,{childList:true});
    enhanceFacts();chooseAtom(selectedZ(gallery));
  }

  function start(){
    const models=document.getElementById('models');
    if(!models)return;
    function check(){const gallery=document.getElementById('kv79Gallery');if(gallery)mount(gallery)}
    check();
    if(!document.getElementById('kv79Gallery'))new MutationObserver((_,observer)=>{
      if(document.getElementById('kv79Gallery')){check();observer.disconnect()}
    }).observe(models,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
