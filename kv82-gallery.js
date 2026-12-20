/* KimyaVerse element atlas: rendered specimens and a first-20 orbital study tool. */
(() => {
  'use strict';
  const SHELLS = [['1s',2], ['2s',2], ['2p',6], ['3s',2], ['3p',6], ['4s',2]];
  const ELEMENTS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca'.split(' ');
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
  const fill = z => SHELLS.map(([,capacity],i)=>{
    const remaining = z-SHELLS.slice(0,i).reduce((a,[,c])=>a+c,0);
    return Math.min(capacity,Math.max(0,remaining));
  });

  function mount(gallery) {
    if(gallery.dataset.kv82Gallery) return;
    const body=gallery.querySelector('.kv79-body'), facts=gallery.querySelector('.kv79-facts');
    const stage=gallery.querySelector('.kv79-stage');
    if(!body||!facts||!stage) return;
    gallery.dataset.kv82Gallery='ready';
    const open=gallery.querySelector('.kv79-header button');
    const headerCopy=gallery.querySelector('.kv79-header p');
    if(headerCopy) headerCopy.textContent='Cam vitrinde elementleri keşfet; ilk 20 elementin elektron dizilimini orbital şekilleriyle incele.';
    if(open) open.setAttribute('aria-controls','kv82-atlas-body');
    body.id='kv82-atlas-body';

    const explorer=el('section',undefined,'kv82-orbit');
    explorer.id='kv82Orbital';
    const intro=el('div',undefined,'kv82-orbit-intro');
    intro.append(el('small','ELEKTRON DİZİLİMİ / İLK 20 ELEMENT'),el('h3','Orbital Mikroskobu'),el('p','Nötr bir atom seç. Sonra dolu ya da boş bir alt kabuğu açıp orbitalin şeklini incele.'));
    const chooser=el('label','Model atomu','kv82-orbit-chooser'), select=el('select');
    for(const [index,symbol] of ELEMENTS.entries()){
      const option=el('option',(index+1)+' · '+symbol);
      option.value=String(index+1);
      select.append(option);
    }
    select.value='8';chooser.append(select);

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
    let atomic=8, shell=2, axis=-1, yaw=.55,pitch=-.48,drag=null, last=0;
    const reset=()=>{yaw=.55;pitch=-.48;draw()};

    const chooseAtom=z=>{
      atomic=z;
      select.value=String(z);
      const counts=fill(z);
      shell=counts.findLastIndex(n=>n>0);
      axis=-1;render();
    };
    select.addEventListener('change',()=>chooseAtom(+select.value));
    const resetButton=button('Açıyı sıfırla',reset);
    action.append(resetButton);
    explorer.append(intro,chooser,summary,zones,axisGroup,layout,action);
    body.append(explorer);
    intro.tabIndex=-1;
    const goToExplorer=button('Orbitalleri incele ↓',()=>{
      intro.focus({preventScroll:true});
      explorer.scrollIntoView({block:'start'});
    },'kv79-control kv82-atlas-orbits');
    goToExplorer.setAttribute('aria-controls','kv82Orbital');
    body.querySelector('.kv79-toolbar')?.append(goToExplorer);

    function projection([x,y,z]) {
      const h=Math.cos(yaw)*x+Math.sin(yaw)*z;
      const d=Math.cos(yaw)*z-Math.sin(yaw)*x;
      const v=Math.cos(pitch)*y-Math.sin(pitch)*d;
      const depth=Math.sin(pitch)*y+Math.cos(pitch)*d;
      return {x:250+112*h,y:157-112*v,d:depth};
    }

    function draw(){
      const isP=SHELLS[shell][0].endsWith('p');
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
      const counts=fill(atomic),isP=SHELLS[shell][0].endsWith('p'),name=SHELLS[shell][0];
      const config=SHELLS.map(([label],i)=>counts[i]?label+superscript(counts[i]):'').filter(Boolean).join(' ');
      const levels=[counts[0],counts[1]+counts[2],counts[3]+counts[4],counts[5]].filter(n=>n).join(' · ');
      summary.replaceChildren(el('span','Dizilim: '+config),el('span','Katmanlar: '+levels));
      zones.replaceChildren(...SHELLS.map(([label,capacity],i)=>{
        const b=button('',()=>{
          shell=i;axis=-1;render();zones.children[i]?.focus();
        });
        b.append(el('strong',label),el('small',counts[i]+'/'+capacity+' e⁻'));
        b.setAttribute('aria-pressed',String(i===shell));
        return b;
      }));
      axisGroup.replaceChildren();
      axisGroup.hidden=!isP;
      if(isP)for(const i of [-1,0,1,2]){
        const b=button(i<0?'Üç yön birlikte':'p',()=>{
          axis=i;render();axisGroup.children[i+1]?.focus();
        });
        if(i>=0)b.append(el('sub',AXIS_LABELS[i]));
        b.setAttribute('aria-label',i<0?'Üç yön birlikte':'p '+AXIS_LABELS[i]+' yönünü ayır');
        b.setAttribute('aria-pressed',String(axis===i));
        axisGroup.append(b);
      }
      const orbitals=el('div',undefined,'kv82-orbit-boxes');
      const boxes=isP?[0,1,2].map(i=>(counts[shell]>i?'↑':'')+(counts[shell]>i+3?'↓':'')):[['','↑','↑↓'][counts[shell]]];
      for(const [i,arrows] of boxes.entries()){
        const item=el('span',undefined,'kv82-orbit-box');
        const label=el('small',isP?'p':name);
        if(isP) label.append(el('sub',AXIS_LABELS[i]));
        item.append(el('b',arrows||'—'),label);
        if(isP&&axis===i)item.dataset.selected='true';
        orbitals.append(item);
      }
      const description=isP?'p orbitallerinin iki lobu vardır. Üç p orbitali birbirine dik yönlerde uzanır.':'s orbitali küresel simetriye sahiptir.';
      notes.replaceChildren(el('small','SEÇİLİ ALT KABUK'),el('h4',name+' · '+counts[shell]+'/'+SHELLS[shell][1]+' elektron'),orbitals,el('p',description),
        el('p','Bu, elektronun bulunma olasılığının şematik görünümüdür; elektronun izlediği bir yol değildir. Renkler yönleri ayırır. Ölçek, faz ve radyal düğümler gösterilmez.','kv82-orbit-model-note'));
      draw();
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
      stage.dataset.specimen = z===80?'liquid':z===35?'bromine':[26,29,47,79,11,12,13].includes(z)?'metal':'glass';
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
      if(z!==last&&z<=20)chooseAtom(z);
      last=z;
      if(z>20){
        const hint=el('p','Bu elementin orbital dizilimi burada modellenmiyor. Aşağıdaki Orbital Mikroskobu ilk 20 elementi gösterir.','kv82-cube-orbit-note');
        facts.append(hint);
      }
    }
    new MutationObserver(enhanceFacts).observe(facts,{childList:true});
    enhanceFacts();render();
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
