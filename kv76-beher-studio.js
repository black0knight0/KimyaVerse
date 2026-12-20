/* V76 — native educational lab; no external embeds or chemical preparation instructions */
(()=>{'use strict';
const $=id=>document.getElementById(id), E=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n}, B=(t,f,cls='kv76-btn')=>{const b=E('button',t,cls);b.type='button';b.onclick=f;return b};
const symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const names='Hidrojen|Helyum|Lityum|Berilyum|Bor|Karbon|Azot|Oksijen|Flor|Neon|Sodyum|Magnezyum|Alüminyum|Silisyum|Fosfor|Kükürt|Klor|Argon|Potasyum|Kalsiyum|Skandiyum|Titanyum|Vanadyum|Krom|Mangan|Demir|Kobalt|Nikel|Bakır|Çinko|Galyum|Germanyum|Arsenik|Selenyum|Brom|Kripton|Rubidyum|Stronsiyum|İtriyum|Zirkonyum|Niyobyum|Molibden|Teknesyum|Rutenyum|Rodyum|Paladyum|Gümüş|Kadmiyum|İndiyum|Kalay|Antimon|Tellür|İyot|Ksenon|Sezyum|Baryum|Lantan|Seryum|Praseodim|Neodim|Prometyum|Samaryum|Evropiyum|Gadolinyum|Terbiyum|Disprozyum|Holmiyum|Erbiyum|Tulyum|İterbiyum|Lutesyum|Hafniyum|Tantal|Volfram|Renyum|Osmiyum|İridyum|Platin|Altın|Cıva|Talyum|Kurşun|Bizmut|Polonyum|Astatin|Radon|Fransiyum|Radyum|Aktinyum|Toryum|Protaktinyum|Uranyum|Neptünyum|Plütonyum|Amerikyum|Küriyum|Berkelyum|Kaliforniyum|Einsteinyum|Fermiyum|Mendelevyum|Nobelyum|Lavrensiyum|Rutherfordiyum|Dubniyum|Seaborgiyum|Bohriyum|Hassiyum|Meitneriyum|Darmstadtiyum|Röntgenyum|Kopernikyum|Nihonyum|Flerovyum|Moskovyum|Livermoryum|Tenesin|Oganesson'.split('|');
const pos=z=>{if(z===1)return[1,1];if(z===2)return[1,18];if(z<=10)return[2,z<=4?z-2:z+8];if(z<=18)return[3,z<=12?z-10:z];if(z<=36)return[4,z-18];if(z<=54)return[5,z-36];if(z<=56)return[6,z-54];if(z<=71)return[8,z-54];if(z<=86)return[6,z-68];if(z<=88)return[7,z-86];if(z<=103)return[9,z-86];return[7,z-100]};
const norm=s=>s.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
let stopChallenge=()=>{},challengeView=null;
function periodic(host){const box=E('section',undefined,'kv76-studio kv78-challenge'),controls=E('div',undefined,'kv76-tools'),grid=E('div',undefined,'kv76-periodic'),stat=E('p'),input=E('input'),note=E('p'),select=E('select'),duration=E('select'),clock=E('strong','Süresiz','kv78-clock'),progress=E('progress');let found=new Set(),limit=20,quiz=true,started=false,ended=false,deadline=0,timer=null;
for(const n of [20,118]){const o=E('option',n===20?'İlk 20 element':'118 element');o.value=n;select.append(o)}select.value='20';
for(const [v,label] of [[0,'Süresiz'],[120,'2 dakika'],[300,'5 dakika'],[600,'10 dakika'],[900,'15 dakika']]){const o=E('option',label);o.value=v;duration.append(o)}duration.value='0';duration.setAttribute('aria-label','Oyun süresi');select.setAttribute('aria-label','Element sayısı');
input.type='text';input.placeholder='Element adı veya sembolü';input.autocomplete='off';input.setAttribute('aria-label','Element yaz');note.setAttribute('role','status');
const enter=B('Ekle',guess),start=B('Başlat',reset),explore=B('Keşif modu',()=>{stopChallenge();quiz=!quiz;started=false;ended=false;input.value='';note.textContent=quiz?'Başlat düğmesine basarak yeni oyun aç.':'Elementlere dokunarak isimlerini öğren.';draw()});
function stop(){if(timer!==null){clearInterval(timer);timer=null}}
function resume(){stop();if(quiz&&started&&!ended&&+duration.value){tick();if(!ended)timer=setInterval(tick,250)}}
stopChallenge=stop;
function finish(reason){ended=true;stop();note.textContent=reason+' '+found.size+' / '+limit+' element. Başlat ile yeniden oynayabilirsin.';draw()}
function tick(){if(!box.isConnected||!$('play')?.classList.contains('active')){stop();return}const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(!left)finish('Süre doldu!')}
function reset(){stop();limit=+select.value;found.clear();quiz=true;started=true;ended=false;input.value='';const seconds=+duration.value;note.textContent='Element adını veya sembolünü yazıp Ekle’ye bas.';clock.textContent=seconds?Math.floor(seconds/60)+':00':'Süresiz';if(seconds){deadline=Date.now()+seconds*1000;timer=setInterval(tick,250)}draw();input.focus()}
function settingsChanged(){stop();limit=+select.value;found.clear();started=false;ended=false;quiz=true;note.textContent='Yeni ayarları uygulamak için Başlat’a bas.';clock.textContent=+duration.value?'Hazır':'Süresiz';draw()}
select.onchange=duration.onchange=settingsChanged;
function guess(){if(!quiz||!started||ended)return;if(deadline&&+duration.value&&Date.now()>=deadline){finish('Süre doldu!');return}const s=norm(input.value);if(!s)return;const i=symbols.findIndex((x,i)=>i<limit&&(norm(x)===s||norm(names[i])===s));if(i<0){note.textContent='Bu element bulunamadı. Tekrar dene.';return}if(found.has(i+1)){note.textContent='Bu elementi zaten buldun.';input.value='';return}found.add(i+1);input.value='';note.textContent=names[i]+' — doğru!';if(found.size===limit){finish('Tebrikler, tabloyu tamamladın!');return}draw();input.focus()}
input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();guess()}};controls.append(select,duration,start,explore);const entry=E('div',undefined,'kv76-tools');entry.append(input,enter);const top=E('div',undefined,'kv78-challenge-top');top.append(stat,clock);box.append(E('h3','Periyodik Tablo Challenge'),E('p','İlk 20 veya 118 elementi seç. İstersen süreyle yarış, istersen süresiz öğren.'),controls,top,progress,entry,grid,note);host.append(box);
function draw(){stat.textContent=quiz?found.size+' / '+limit+' element':'Keşif modu';progress.max=limit;progress.value=quiz?found.size:limit;input.disabled=enter.disabled=!quiz||!started||ended;explore.textContent=quiz?'Keşif modu':'Oyun moduna dön';grid.replaceChildren();for(let z=1;z<=limit;z++){const [r,c]=pos(z);const cell=B('',()=>{if(!quiz||found.has(z))note.textContent=names[z-1]+' · '+symbols[z-1]+' · Atom numarası '+z},'kv76-element');cell.style.gridRow=r;cell.style.gridColumn=c;cell.style.setProperty('--family',String(c));cell.dataset.found=String(!quiz||found.has(z));cell.append(E('small',z),E('strong',!quiz||found.has(z)?symbols[z-1]:''));cell.setAttribute('aria-label',!quiz||found.has(z)?names[z-1]:'Atom numarası '+z);grid.append(cell)}}
note.textContent='Oyun ayarını seçip Başlat’a bas.';draw();return {box,resume}
}
function openElementChallenge(){window.go?.('play');const root=$('playContent');if(!root)return;root.className='gameboard';$('playTitle').textContent='Periyodik Tablo Challenge';$('playSubtitle').textContent='Periyodik tablo · isteğe bağlı süre';if(!challengeView){root.replaceChildren();challengeView=periodic(root)}else if(challengeView.box.parentNode!==root){root.replaceChildren(challengeView.box)}challengeView.resume()}
window.KV78ElementChallenge={open:openElementChallenge};

function mount(){const lab=$('lab');if(!lab||$('kv76Lab'))return;const root=E('section',undefined,'kv76-root kv78-hub');root.id='kv76Lab';const hero=E('header',undefined,'kv76-hero'),k=E('div');k.append(E('small','KİMYAVERSE · LABORATUVAR'),E('h2','Deneyini seç'),E('p','Çalışma alanını seç ve deneylerini yap.'));hero.append(k,E('span','KV / 78','kv76-mark'));const nav=E('div',undefined,'kv78-lab-grid'),host=E('div');root.append(hero,nav,host);lab.prepend(root);
function home(){if($('kv43SimBack'))$('kv43SimBack').click();lab.dataset.kv78View='home';hero.hidden=false;nav.hidden=false;host.replaceChildren()}
const sections=[
 ['Deney Tezgâhı','Damlalıkla örnek ekle, cam beherde değişimi izle.','beher',window.KV83Lab?.mount||(target=>target.append(E('p','Deney tezgâhı yüklenemedi. Sayfayı yenileyip tekrar dene.')))],
 ['Işık Spektrumu','Atomların yaydığı renkli çizgileri karşılaştır.','spectrum',window.KV82Lab?.spectrum],
 ['PhET Deneyleri','Etkileşimli simülasyon kütüphanesi.','phet',null],
];
for(const [name,desc,key,render] of sections){const b=B('',()=>{lab.dataset.kv78View=key;nav.hidden=true;hero.hidden=true;host.replaceChildren(B('← Laboratuvar ana sayfası',home));if(render)render(host);root.scrollIntoView?.({block:'start'})},'kv78-lab-card');const art=E('span',undefined,'kv78-lab-art');art.dataset.art=key;b.append(art,E('strong',name),E('p',desc),E('small','Çalışma alanını aç →'));nav.append(b)}
root.kv78Home=home;home()
}

/* V79: six-faced interactive CSS 3D element gallery, local data, no WebGL dependency. */
const weights='1.008 4.0026 6.94 9.0122 10.81 12.011 14.007 15.999 18.998 20.180 22.990 24.305 26.982 28.085 30.974 32.06 35.45 39.95 39.098 40.078 44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.630 74.922 78.971 79.904 83.798 85.468 87.62 88.906 91.224 92.906 95.95 - 101.07 102.91 106.42 107.87 112.41 114.82 118.71 121.76 127.60 126.90 131.29 132.91 137.33 138.91 140.12 140.91 144.24 - 150.36 151.96 157.25 158.93 162.50 164.93 167.26 168.93 173.05 174.97 178.49 180.95 183.84 186.21 190.23 192.22 195.08 196.97 200.59 204.38 207.2 208.98 - - - - - - 232.04 231.04 238.03 - - - - - - - - - - - - - - - - - - - - - - - - - -'.split(' ');
const families={
 alkali:['Alkali metal','#f4a56e'],earth:['Toprak alkali metal','#eac87e'],transition:['Geçiş metali','#d48bc7'],post:['Diğer metal','#86b8e8'],semi:['Yarı metal','#77d9c3'],non:['Ametal','#8fcef5'],halogen:['Halojen','#b5de83'],noble:['Soy gaz','#a499fc'],lan:['Lantanit','#e8a5b8'],act:['Aktinit','#c69bdc'],unknown:['Sınıflandırma belirsiz','#a4afc9']
};
function family(z){if(z>=57&&z<=71)return'lan';if(z>=89&&z<=103)return'act';if(z>=109)return'unknown';if([2,10,18,36,54,86].includes(z))return'noble';if([9,17,35,53,85].includes(z))return'halogen';if([3,11,19,37,55,87].includes(z))return'alkali';if([4,12,20,38,56,88].includes(z))return'earth';if([5,14,32,33,51,52].includes(z))return'semi';if([1,6,7,8,15,16,34].includes(z))return'non';if([13,31,49,50,81,82,83,84].includes(z))return'post';return'transition'}
function elementData(z){const [r,g]=pos(z),f=family(z);return {z,symbol:symbols[z-1],name:names[z-1],family:f,type:families[f][0],color:families[f][1],period:r===8?6:r===9?7:r,group:r>=8?null:g,mass:weights[z-1]&&weights[z-1]!=='-'?weights[z-1]:null,state:z>=104?'Kesin deneysel veri yok':[35,80].includes(z)?'Sıvı':[1,2,7,8,9,10,17,18,36,54,86].includes(z)?'Gaz':'Katı'}}
function mountGallery(){const models=$('models');if(!models||$('kv79Gallery'))return;
 const root=E('section',undefined,'kv79-gallery');root.id='kv79Gallery';
 root.kv86Elements=Array.from({length:118},(_,i)=>elementData(i+1));
 const header=E('header',undefined,'kv79-header'),heading=E('div');
 const title=E('h2','Elementler');title.tabIndex=-1;
 heading.append(E('small','3D KEŞİF STÜDYOSU'),title,E('p','Tablodan bir element seç. Cam vitrini döndür, elementin özelliklerine ve kullanımına bak.'));header.append(heading);
 const body=E('div',undefined,'kv79-body'),layout=E('div',undefined,'kv84-gallery-layout'),catalog=E('details',undefined,'kv84-element-catalog kv86-element-catalog');
 const catalogToggle=E('summary',undefined,'kv86-catalog-toggle'),catalogTitle=E('strong','Tablodan element seç'),picked=E('span',undefined,'kv86-catalog-picked');
 const compact=()=>matchMedia('(max-width:780px)').matches;
 catalog.open=!compact();catalogToggle.append(catalogTitle,picked);catalog.append(catalogToggle);
 const toolbar=E('div',undefined,'kv79-toolbar'),search=E('input'),filter=E('select'),count=E('span'),scroller=E('div',undefined,'kv79-table-scroll'),grid=E('div',undefined,'kv79-table'),legend=E('div',undefined,'kv79-legend');
 const detail=E('div',undefined,'kv79-detail'),stage=E('div',undefined,'kv79-stage'),space=E('div',undefined,'kv79-space'),cube=E('div',undefined,'kv79-cube'),facts=E('div',undefined,'kv79-facts'),tools=E('div',undefined,'kv79-toolbar kv84-model-controls');
 let selected=80,yaw=-19,pitch=-13,zoom=1,drag=null,auto=false,frame=0;
 const note=E('p','Cam vitrindeki görüntü temsilîdir; atomun veya saf örneğin fotoğrafı değildir.','kv79-note');
 const familyKey=E('details',undefined,'kv84-elements-legend');familyKey.append(E('summary','Renk anahtarı'),legend);
 count.setAttribute('role','status');
 search.type='search';search.placeholder='Element ara: Kalay, Sn, 50';search.setAttribute('aria-label','Element ara');search.oninput=drawGrid;
 search.addEventListener('keydown',event=>{if(event.key!=='Enter')return;const options=grid.querySelectorAll('.kv79-tile');if(options.length===1){event.preventDefault();options[0].click();}});filter.setAttribute('aria-label','Element ailesi');for(const [k,v] of [['all','Tümü'],['first','İlk 20 element'],...Object.entries(families).map(([k,v])=>[k,v[0]])]){const o=E('option',v);o.value=k;filter.append(o)}filter.value='all';filter.onchange=drawGrid;toolbar.append(search,filter,count);
 for(const [k,[label,color]] of Object.entries(families)){const x=E('span',label);x.style.setProperty('--ec',color);legend.append(x)}
 scroller.setAttribute('role','region');scroller.setAttribute('aria-label','118 element, yana kaydırılabilir');scroller.tabIndex=0;scroller.append(grid);space.append(cube);stage.append(space,E('span','Sürükle: döndür · Yakınlaştır: + / −','kv79-stage-hint'));
 const dataControl=B('Atom ve madde verileri',()=>{},'kv79-control kv86-data-button');dataControl.hidden=!window.KV84ElementData;
 const upperControls=E('div',undefined,'kv86-model-top-controls');upperControls.append(dataControl);detail.append(upperControls,stage,tools,note,facts);
 const autoBtn=B('Otomatik döndür',()=>{auto=!auto;autoBtn.setAttribute('aria-pressed',String(auto));autoBtn.textContent=auto?'Döndürmeyi durdur':'Otomatik döndür';if(auto){cancelAnimationFrame(frame);frame=requestAnimationFrame(animate)}else cancelAnimationFrame(frame)},'kv79-control');
 function transform(){cube.style.transform='translateZ(0) rotateX('+pitch+'deg) rotateY('+yaw+'deg) scale3d('+zoom+','+zoom+','+zoom+')'}
 function animate(){if(!auto||body.hidden||!models.classList.contains('active')){auto=false;autoBtn.textContent='Otomatik döndür';autoBtn.setAttribute('aria-pressed','false');return}yaw=(yaw+.27)%360;transform();frame=requestAnimationFrame(animate)}
 function reset(){yaw=-19;pitch=-13;zoom=1;transform()}
 tools.append(B('← Önceki',()=>show(Math.max(1,selected-1)),'kv79-control'),B('Sonraki →',()=>show(Math.min(118,selected+1)),'kv79-control'),B('−',()=>{zoom=Math.max(.65,zoom-.1);transform()},'kv79-control'),B('+',()=>{zoom=Math.min(1.35,zoom+.1);transform()},'kv79-control'),B('Sıfırla',reset,'kv79-control'),autoBtn);
 stage.tabIndex=0;stage.setAttribute('aria-label','Üç boyutlu element küpü, ok tuşlarıyla döndürülebilir');stage.onpointerdown=e=>{drag=[e.clientX,e.clientY];stage.setPointerCapture?.(e.pointerId)};stage.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.45;pitch=Math.max(-75,Math.min(75,pitch-(e.clientY-drag[1])*.45));drag=[e.clientX,e.clientY];transform()};stage.onpointerup=stage.onpointercancel=()=>drag=null;stage.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=12;if(e.key==='ArrowRight')yaw+=12;if(e.key==='ArrowUp')pitch-=12;if(e.key==='ArrowDown')pitch+=12;transform()};
 function chooseFromTable(z){
   show(z);
   if(compact()){
     catalog.open=false;
     catalogToggle.focus({preventScroll:true});
     layout.scrollIntoView({block:'start',behavior:'auto'});
   }else if(stage.getBoundingClientRect().top<100){
     detail.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
     stage.focus({preventScroll:true});
   }
 }
 function drawGrid(){
   const q=norm(search.value),f=filter.value;
   const filtered=Boolean(q)||f!=='all';
   grid.dataset.filtered=String(filtered);
   grid.replaceChildren();
   const matches=root.kv86Elements.filter(d=>(!q||norm(d.name).includes(q)||norm(d.symbol).includes(q)||String(d.z)===q)
     &&(f==='all'||(f==='first'&&d.z<=20)||f===d.family));
   for(const d of matches){
     const [r,g]=pos(d.z),card=B('',()=>chooseFromTable(d.z),'kv79-tile');
     if(!filtered){card.style.gridRow=r;card.style.gridColumn=g;}
     card.style.setProperty('--ec',d.color);card.dataset.z=d.z;card.setAttribute('aria-label',d.z+' '+d.name);
     card.setAttribute('aria-pressed',String(d.z===selected));card.append(E('small',d.z),E('strong',d.symbol),E('span',d.name));grid.append(card);
   }
   count.textContent=matches.length+' / 118 element';
   if(matches.length===0)grid.append(E('p','Bu aramada element bulunamadı.','kv86-no-results'));
 }
 function elementContext(d){
   const info=window.KV86ElementContext?.get(d.z);
   if(!info)return null;
   const card=E('section',undefined,'kv86-element-context');
   const places=E('div'),materials=E('div');
   places.append(E('h4','Doğada nerede bulunur?'),E('p',info.where));
   materials.append(E('h4','Hangi malzemelerde kullanılır?'),E('p',info.use));
   card.append(places,materials);
   if(info.url){const source=E('a','Kaynak: Royal Society of Chemistry');source.href=info.url;source.target='_blank';source.rel='noopener noreferrer';card.append(source)}
   return card;
 }
 function show(z){selected=z;const d=elementData(z);picked.textContent=d.name+' ('+d.symbol+')';cube.style.setProperty('--ec',d.color);stage.style.setProperty('--ec',d.color);stage.dataset.element=d.symbol;stage.dataset.specimen=z===80?'liquid':z===35?'bromine':d.state==='Gaz'?'gas':d.state==='Katı'?'solid':'unknown';stage.setAttribute('aria-label',d.name+' · Üç boyutlu cam vitrin, ok tuşlarıyla döndürülebilir');cube.replaceChildren();const matter=E('div',undefined,'kv82-specimen');matter.setAttribute('aria-hidden','true');matter.append(E('span',undefined,'kv84-matter'),E('span',undefined,'kv84-matter kv84-matter-mid'),E('span',undefined,'kv84-matter kv84-matter-back'));cube.append(matter);for(const face of ['front','back','left','right','top','bottom']){const n=E('div',undefined,'kv79-face kv79-'+face);n.append(E('small',String(d.z)),E('strong',d.symbol),E('span',d.name),E('small',d.mass||'—'));cube.append(n)}
 facts.replaceChildren(E('small','ELEMENT '+String(z).padStart(3,'0')+' / 118'),E('h3',d.name),E('p',d.type));const context=elementContext(d);if(context)facts.append(context);const rows=E('dl',undefined,'kv79-properties');for(const [k,v] of [['Atom numarası',d.z],['Sembol',d.symbol],['Bağıl atom kütlesi (yaklaşık)',d.mass||'Standart değer yok'],['Periyot',d.period],['Grup',d.group??'—'],['25 °C’de hâl',d.state]]){rows.append(E('dt',k),E('dd',v))}facts.append(rows);const source=E('a','PubChem’de elementi incele');source.href='https://pubchem.ncbi.nlm.nih.gov/element/'+z;source.target='_blank';source.rel='noopener noreferrer';facts.append(source);window.KV84ElementData?.mount(facts,d,{toggler:dataControl});for(const t of grid.children)t.setAttribute('aria-pressed',String(+t.dataset.z===z));transform()}
 catalog.append(toolbar,familyKey,scroller);layout.append(detail,catalog);body.append(layout);root.append(header,body);const anchor=models.querySelector('.sectionhead');if(anchor)anchor.after(root);else models.prepend(root);drawGrid();show(selected);
 new MutationObserver(()=>{if(!models.classList.contains('active')){auto=false;cancelAnimationFrame(frame);autoBtn.textContent='Otomatik döndür';autoBtn.setAttribute('aria-pressed','false')}}).observe(models,{attributes:true,attributeFilter:['class']})
}

function init(){mount();mountGallery();document.addEventListener('click',e=>{if(e.target.closest?.('[data-page="lab"],[data-side-page="lab"],[data-target="lab"]')&&!e.target.closest('#lab'))$('kv76Lab')?.kv78Home?.()});const lab=$('lab');if(lab){new MutationObserver(()=>{if(!$('kv76Lab'))mount()}).observe(lab,{childList:true});new MutationObserver(()=>{if(!lab.classList.contains('active'))$('kv76Lab')?.kv78Home?.()}).observe(lab,{attributes:true,attributeFilter:['class']})}const play=$('play');if(play)new MutationObserver(()=>{if(!play.classList.contains('active'))stopChallenge();else if(challengeView?.box.isConnected)challengeView.resume()}).observe(play,{attributes:true,attributeFilter:['class']});window.addEventListener('pagehide',()=>stopChallenge())}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();