/* KimyaVerse Deney Tezgâhı. An original, self-contained educational model. */
(() => {
 'use strict';
 const s = 'http://www.w3.org/2000/svg';
 const N = (tag, value, className) => {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
 };
 const V = (tag, attrs) => {
  const node = document.createElementNS(s, tag);
  Object.entries(attrs).forEach(([key,value]) => node.setAttribute(key, value));
  return node;
 };
 const Btn = (label, onClick, css) => {
  const button = N('button', label, css || 'kv83-lab-btn');
  button.type = 'button'; button.addEventListener('click', onClick); return button;
 };
 const labels = {
  water: ['Su', '#8edafa', 'Renksiz sanal örnek.'],
  acid: ['Asidik örnek', '#f4a578', 'Model pH’sını düşürür.'],
  base: ['Bazik örnek', '#9db6ff', 'Model pH’sını yükseltir.'],
  dye: ['Evrensel indikatör', '#9ad482', 'pH’ya göre renk verir.'],
  salt: ['Sanal kristaller', '#ffe3bb', 'Suda çözünme modeli.'],
 };
 const colorAt = (p) => p < 3.4 ? '#e84965' : p < 5.3 ? '#f28b55' : p < 6.7 ? '#eac957'
  : p < 7.3 ? '#55bd8b' : p < 8.9 ? '#48b6b0' : p < 10.9 ? '#548be5' : '#a36de5';
 const fmt = n => n.toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1});
 const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
 let nextId = 0;

 function mount(host) {
  const id = 'kv83-'+ ++nextId;
  const root = N('section',undefined,'kv83-lab');
  root.setAttribute('aria-label','Sanal deney tezgâhı');
  const intro = N('header',undefined,'kv83-lab-intro');
  intro.append(N('small','KİMYAVERSE · SANAL LAB'),N('h3','Deney Tezgâhı'),
   N('p','Tezgâhtaki bir araca dokun. Damlalıkla örnek ekle, beherde sonucu izle.'));
  const stage = N('div',undefined,'kv83-lab-stage');
  stage.innerHTML = `<svg viewBox="0 0 540 395" role="img" aria-label="Sanal cam beher, damlalık ve sıcaklık tablası">
 <defs>
  <linearGradient id="${id}-room" x2="0" y2="1"><stop stop-color="#0e162c"/><stop offset=".63" stop-color="#263758"/><stop offset="1" stop-color="#202946"/></linearGradient>
  <radialGradient id="${id}-light" cx=".46" cy=".48" r=".61"><stop stop-color="#8eb9ec" stop-opacity=".50"/><stop offset="1" stop-color="#24304d" stop-opacity="0"/></radialGradient>
  <linearGradient id="${id}-counter" x2="0" y2="1"><stop stop-color="#99a8c4"/><stop offset=".15" stop-color="#6a7897"/><stop offset="1" stop-color="#283653"/></linearGradient>
  <linearGradient id="${id}-glass" x2="1" y2="0"><stop stop-color="#d6eeff" stop-opacity=".6"/><stop offset=".14" stop-color="#a7d3f1" stop-opacity=".23"/><stop offset=".31" stop-color="#ecf8ff" stop-opacity=".03"/><stop offset=".73" stop-color="#9dcbf5" stop-opacity=".08"/><stop offset=".93" stop-color="#f2faff" stop-opacity=".36"/><stop offset="1" stop-color="#8dafdb" stop-opacity=".58"/></linearGradient>
  <linearGradient id="${id}-chrome" x2="0" y2="1"><stop stop-color="#eefaff"/><stop offset=".31" stop-color="#7593ba"/><stop offset=".63" stop-color="#d3e9fd"/><stop offset="1" stop-color="#425572"/></linearGradient>
  <linearGradient id="${id}-violet" x2="0" y2="1"><stop stop-color="#c4aeff"/><stop offset=".57" stop-color="#6956a6"/><stop offset="1" stop-color="#3b3066"/></linearGradient>
  <linearGradient id="${id}-fluid" x2=".22" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".90"/><stop offset=".23" class="kv83-fluid-hue" stop-opacity=".88"/><stop offset="1" class="kv83-fluid-hue" stop-opacity=".66"/></linearGradient>
  <radialGradient id="${id}-hot"><stop stop-color="#ffd18e" stop-opacity=".78"/><stop offset="1" stop-color="#d887f8" stop-opacity="0"/></radialGradient>
  <clipPath id="${id}-interior"><path d="M150 156L170 308Q180 331 252 331Q324 331 334 308L354 156Z"/></clipPath>
  <filter id="${id}-blur"><feGaussianBlur stdDeviation="7"/></filter>
 </defs>
 <path d="M0 0h540v395H0z" fill="url(#${id}-room)"/>
 <path d="M0 0h540v395H0z" fill="url(#${id}-light)"/>
 <path d="M0 266H540V395H0z" fill="url(#${id}-counter)"/>
 <path d="M0 266H540" stroke="#e5edff" stroke-opacity=".3"/>
 <path d="M0 302H540M0 361H540M52 266L7 395M452 266L497 395" stroke="#a2bde4" stroke-opacity=".12"/>
 <ellipse cx="252" cy="360" rx="137" ry="23" fill="#060d20" opacity=".64" filter="url(#${id}-blur)"/>
 <path d="M145 333L358 333L376 356Q372 368 253 368Q133 367 129 356Z" fill="#1e2843" stroke="#a1add3" stroke-width="1.5"/>
 <ellipse class="kv83-heat-glow" cx="253" cy="342" rx="121" ry="26" fill="url(#${id}-hot)" opacity="0"/>
 <ellipse cx="251" cy="338" rx="106" ry="15" fill="#374264" fill-opacity=".72" stroke="#afbbdf" stroke-opacity=".75"/>
 <path d="M125 36H393" stroke="#6583b2" stroke-opacity=".4" stroke-width="2"/>
 <path d="M228 0H276V38L263 60V101L257 111V127H248V111L242 101V60L228 38Z" fill="url(#${id}-glass)" stroke="url(#${id}-chrome)" stroke-width="2"/>
 <path d="M240 8V32L251 51V104" fill="none" stroke="#e5f9ff" stroke-opacity=".77" stroke-width="2" stroke-linecap="round"/>
 <path d="M220 52H291V67H220Q214 67 214 60Q214 52 220 52Z" fill="url(#${id}-chrome)" stroke="#88a3ca" stroke-width=".9"/>
 <rect x="281" y="42" width="14" height="35" rx="5" fill="url(#${id}-violet)" stroke="#c4afff" stroke-opacity=".75"/>
 <ellipse cx="252" cy="156" rx="104" ry="17" fill="#0b1225" fill-opacity=".24" stroke="#a4c3df" stroke-opacity=".62" stroke-width="1.7"/>
 <path d="M150 156L170 308Q180 331 252 331Q324 331 334 308L354 156" fill="#bbddff" fill-opacity=".10"/>
 <g clip-path="url(#${id}-interior)">
  <g class="kv83-fluid" style="transform:translateY(330px)">
   <path d="M132 0H374V180H132Z" fill="url(#${id}-fluid)"/>
   <ellipse class="kv83-liquid-surface" cx="252" cy="0" rx="112" ry="12"/>
   <path class="kv83-fluid-reflection" d="M146 0Q180 18 215 9T282 4T357 1" fill="none" stroke="#f7fdff" stroke-opacity=".62" stroke-width="2"/>
  </g>
  <g class="kv83-lab-grains"></g>
  <g class="kv83-lab-motes"></g>
 </g>
 <path d="M151 158L170 308Q182 331 252 331Q325 331 334 308L354 158" fill="url(#${id}-glass)" stroke="url(#${id}-chrome)" stroke-width="2.1"/>
 <path d="M151 159Q130 155 136 142Q149 142 160 146" fill="none" stroke="#e8f7ff" stroke-width="2.7" stroke-linecap="round" stroke-opacity=".76"/>
 <ellipse cx="252" cy="155" rx="103" ry="16" fill="none" stroke="#edf9ff" stroke-opacity=".53" stroke-width="1.7"/>
 <path d="M174 181L187 287" stroke="#e7f7ff" stroke-width="5" stroke-opacity=".43" stroke-linecap="round"/>
 <path d="M334 182L321 277" stroke="#d7edff" stroke-width="2" stroke-opacity=".5" stroke-linecap="round"/>
 <g class="kv83-lab-graduation"></g>
 <path class="kv83-lab-jet" d="M252 127V329" fill="none" stroke-linecap="round"/>
 <g class="kv83-lab-droplets"></g>
</svg>`;
  const graduation = stage.querySelector('.kv83-lab-graduation');
  for (let units=2;units<=12;units+=2) {
   const y = 329 - units*12;
   const stamp = V('text',{x:304,y:y+3,'text-anchor':'end'});
   stamp.textContent=units;
   graduation.append(V('path',{d:`M309 ${y}h${units % 4 ? 9 : 15}`}),stamp);
  }
  const motesView = stage.querySelector('.kv83-lab-motes');
  const motes = Array.from({length:15},(_,i)=>{
   const circle = V('circle',{cx:189 + (i*51)%130,r:1.25+(i%3)*.4});
   circle.style.animationDelay=-(i%8)*.215+'s'; motesView.append(circle);
   return circle;
  });
  const grains = stage.querySelector('.kv83-lab-grains');
  const trail = stage.querySelector('.kv83-lab-droplets');
  const jet = stage.querySelector('.kv83-lab-jet');
  const fluid = stage.querySelector('.kv83-fluid');
  const tools = N('div',undefined,'kv83-lab-tools'); tools.setAttribute('aria-label','Tezgâh araçları');
  const plate = N('div',undefined,'kv83-lab-live');
  plate.setAttribute('aria-label','Beher anlık durumu');
  const volumeBadge=N('span'), phBadge=N('span'), tempBadge=N('span');
  plate.append(volumeBadge,phBadge,tempBadge);
  const configs=[
   ['pour','Damlalık','<path d="m20 4-5-2-4 6 1 2-6 7-3 4 4-1 7-7 2 1 5-7z"/><path d="m11 8 5 5M5 18l2 2"/>'],
   ['vessel','Beher','<path d="M5 4h14M7 4l2 15q3 2 6 0l2-15M8 11h8M10 14h3"/>'],
   ['heat','Isıtıcı','<path d="M4 16h16v4H4zM7 13c-2-2 2-3 0-5m5 5c-2-2 2-3 0-6m5 6c-2-2 2-3 0-5"/>'],
  ];
  let active=null;
  const sheet=N('section',undefined,'kv83-lab-sheet'); sheet.id=id+'-tool';
  const status=N('p','Başlamak için damlalığa dokun.','kv83-lab-note');
  status.setAttribute('role','status');
  const panelTitle=N('h4'),panelDesc=N('p'),panelBody=N('div');
  const panelHead=N('header',undefined,'kv83-lab-sheet-head');
  const panelCopy=N('div');
  panelCopy.append(panelTitle,panelDesc); panelHead.append(panelCopy);
  sheet.append(panelHead,panelBody);

  let sample={water:2}, temperature=22, amount=1, busy=false, stirTimer;
  const get=(key)=>sample[key]||0;
  const total=()=>Object.values(sample).reduce((n,v)=>n+v,0);
  const vessel=()=> {
   const water=get('water'),acid=get('acid'),base=get('base');
   const solvent=water+acid+base;
   return {
    volume:total(), solvent, ph:solvent ? clamp(7+5*(base-acid)/solvent,2,12) : null,
    dissolved:Math.min(get('salt'),Math.floor(solvent/2)),
   };
  };
  const toolButtons=configs.map(([key,label,icon])=>{
   const b=Btn(label,()=>toggleTool(key),'kv83-tool');
   const prefix=V('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
   prefix.innerHTML=icon; b.prepend(prefix);
   b.setAttribute('aria-controls',sheet.id);b.dataset.tool=key;
   tools.append(b);return b;
  });
  // The drawing itself is clickable, while the matching buttons offer focus,
  // accessible names and the same actions for keyboard and assistive technology.
  const hotspots = [
   ['pour','M208 0h97v100l-39 32h-28l-30-34Z'],
   ['vessel','M136 142q115-19 231 0l-28 169q-11 26-87 26t-87-26Z'],
   ['heat','M128 338h247v34H128Z'],
  ];
  const activeSvg=stage.querySelector('svg');
  for (const [key,d] of hotspots) {
   const area=V('path',{d,class:'kv83-tool-hotspot','data-kv83-hotspot':key,'aria-hidden':'true'});
   area.addEventListener('click',()=>toggleTool(key));
   activeSvg.append(area);
  }
  stage.append(plate,tools); root.append(intro,stage,status,sheet,
   N('small','Eğitim modeli: sanal birimler ve yaklaşık renkler. Gerçek deney tarifi değildir.','kv83-lab-foot'));
  host.append(root);

  let materialButtons=[], contentsView=null, stepOutput=null, range=null, heatOutput=null;
  function render() {
   const {volume,solvent,ph,dissolved}=vessel(), level=329-Math.min(12,volume)*12;
   volumeBadge.textContent=volume+' / 12 birim';
   phBadge.textContent=ph===null ? 'pH —' : 'pH '+fmt(ph)+' · model';
   tempBadge.textContent=temperature+' °C';
   const dye=get('dye')>0 && ph!==null;
   root.style.setProperty('--kv83-liquid',dye ? colorAt(ph) : '#93c8e6');
   root.style.setProperty('--kv83-motion',(2.1-(temperature-22)/58*1.45).toFixed(2)+'s');
   root.style.setProperty('--kv83-heat',String((temperature-22)/58));
   fluid.style.transform='translateY('+level+'px)';
   fluid.style.opacity=solvent?'.96':'0';
   const precip=get('salt')-dissolved;
   grains.replaceChildren(...Array.from({length:Math.min(22,precip*4)},(_,i)=>
    V('circle',{cx:192+(i*47)%120,cy:309+(i*19)%13,r:1.7+(i%3)*.45,fill:i%2?'#ffedcf':'#d0b895'})));
   for (const [i,circle] of motes.entries()) {
    circle.style.display=temperature>22 && solvent && i<Math.min(15,solvent*3)?'':'none';
    circle.setAttribute('cy',String(level+7+(i*37)%100 * Math.max(0,329-level-16)/100));
   }
   materialButtons.forEach(b=>b.setAttribute('aria-disabled',String(busy || total()+amount>12)));
   if(contentsView) {
    const rows=Object.keys(labels).filter(key=>get(key)).map(key=>{
     const row=N('div',undefined,'kv83-lab-quantity');
     row.append(N('strong',labels[key][0]),N('span',get(key)+' birim'));
     if(key==='salt') row.append(N('small',dissolved+' çözünen · '+ precip +' dipte (model)'));
     return row;
    });
    contentsView.replaceChildren(...(rows.length?rows:[N('p','Beher boş. Damlalıktan bir örnek seç.')]));
   }
   if(heatOutput) heatOutput.textContent=temperature+' °C · '+(temperature<=22?'Isıtıcı kapalı':temperature<49?'Yavaş hareket':'Daha hızlı hareket');
  }
  function announce(message) { status.textContent=message; }
  function toggleTool(key) {
   // Clicking the open instrument keeps its tools in reach without scrolling.
   active=key; drawSelectedTool(); render();
  }
  function drawTools() {
   sheet.hidden=!active;
   toolButtons.forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.tool===active)));
   materialButtons=[]; contentsView=null; heatOutput=null;
   panelBody.replaceChildren();
   if(!active)return;
   if(active==='pour') {
    panelTitle.textContent='Damlalık';
    panelDesc.textContent='Miktarı ayarla, ardından eklemek istediğin örneğe dokun.';
    const doses=N('div',undefined,'kv83-dose');
    doses.setAttribute('role','group'); doses.setAttribute('aria-label','Ekleme miktarı');
    stepOutput=N('output');
    const down=Btn('−',()=>step(-1)),up=Btn('+',()=>step(1));
    down.setAttribute('aria-label','Miktarı azalt');up.setAttribute('aria-label','Miktarı artır');
    function step(change) {
     amount=clamp(amount+change,1,3);stepOutput.value=amount+' birim';
     down.disabled=amount===1;up.disabled=amount===3;if(change)render();
    }
    step(0);doses.append(down,stepOutput,up);
    panelHead.append(doses);
    const options=N('div',undefined,'kv83-lab-options');
    options.setAttribute('aria-label','Sanal malzemeler');
    for(const [key,[label,color,sub]] of Object.entries(labels)){
     const b=Btn('',()=>pour(key),'kv83-lab-option');
     const dot=N('i');dot.setAttribute('aria-hidden','true');dot.style.setProperty('--kv83-material',color);
     const wording=N('span');wording.append(N('strong',label),N('small',sub));
     b.append(dot,wording);options.append(b);materialButtons.push(b);
    }
    panelBody.append(options);
    return;
   }
   if(active==='vessel') {
    panelTitle.textContent='Beherin içindekiler';
    panelDesc.textContent='Eklediklerin ve miktarları burada listelenir.';
    contentsView=N('div',undefined,'kv83-content-list');
    const buttons=N('div',undefined,'kv83-panel-actions');
    buttons.append(Btn('Karıştır',()=> {
     if(busy)return;
     if(!total())return announce('Beher boş. Önce bir örnek ekle.');
     stage.classList.remove('kv83-stir');void stage.offsetWidth;stage.classList.add('kv83-stir');
     clearTimeout(stirTimer);stirTimer=setTimeout(()=>stage.classList.remove('kv83-stir'),700);
     announce(get('salt') ? 'Sanal kristaller dağıldı. Çözünen ve dipte kalan miktarı karşılaştır.' : 'Sanal örnek karıştırıldı.');
    }),Btn('Beheri boşalt',()=> {
     if(busy)return;
     sample={};render();announce('Beher boşaltıldı.');
    }));
    panelBody.append(contentsView,buttons);
    return;
   }
   panelTitle.textContent='Isıtıcı';
   panelDesc.textContent='Sıcaklığı değiştir ve sulu örnekteki tanecik hareketini gözlemle.';
   range=N('input');range.type='range';range.min='22';range.max='80';range.value=temperature;
   range.setAttribute('aria-label','Sanal sıcaklık');
   range.addEventListener('input',()=>{temperature=+range.value;render()});
   heatOutput=N('output',undefined,'kv83-heat-note');
   const control=N('div',undefined,'kv83-heat-control');
   control.append(range,heatOutput,Btn('Isıtıcıyı kapat',()=>{
    temperature=22;range.value=22;render();
   }));
   panelBody.append(control, N('small','Taneciklerin görünür hız farkı büyütülmüştür.'));
  }
  // Only one inline amount control is visible. A new one is created on return.
  function drawSelectedTool(){
   panelHead.querySelector('.kv83-dose')?.remove();
   drawTools();
  }
  function pour(key) {
   if (busy) return;
   if(total()+amount>12) return announce('Beher dolu. Miktarı azalt ya da beheri boşalt.');
   const dose=amount, target=329-Math.min(12,total()+dose)*12;
   const [name,color]=labels[key];
   const solid=key==='salt';
   busy=true; render();
   root.style.setProperty('--kv83-pour',color);
   jet.setAttribute('d','M252 127V'+Math.round(target));
   stage.classList.remove('kv83-pouring','kv83-stir');
   void stage.offsetWidth;
   stage.classList.toggle('kv83-granules',solid);
   stage.classList.add('kv83-pouring');
   trail.replaceChildren(...Array.from({length:dose+3},(_,i)=>{
    const dot=V('circle',{cx:252+(i%3-1)*(solid?5:2),cy:128,r:solid?2:3.3});
    dot.style.setProperty('--kv83-fall',(target-128+(i%3)*3)+'px');
    dot.style.animationDelay=i*.046+'s';
    return dot;
   }));
   announce(name+' ekleniyor…');
   const delay=reduceMotion()?0:310;
   setTimeout(()=>{
    if(!root.isConnected)return;
    sample[key]=get(key)+dose;
    render();
    announce(dose+' birim '+name.toLocaleLowerCase('tr')+' eklendi.'+(key==='dye'&&!vessel().solvent?' Rengi görmek için sulu örnek de ekle.':''));
    busy=false;render();
    setTimeout(()=>{
     if(!busy){stage.classList.remove('kv83-pouring','kv83-granules');trail.replaceChildren()}
    },215);
   },delay);
  }

  drawSelectedTool(); render();
 }
 window.KV83Lab={mount};
})();
