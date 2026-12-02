/* KimyaVerse 22 — Öğrenme Merkezi (tek kaynak; eski lig yamalarının yerine)
   Kişisel/yerel öğrenme istatistikleri. Bu değerler ONLİNE SIRALAMA İÇİN GÜVENİLİR DEĞİLDİR. */
(()=>{
'use strict';
const ID='kimyaverse22_learning', $=id=>document.getElementById(id);
const decks={
9:[['Kimya bilimi neyi inceler?','Maddenin yapısını, özelliklerini ve değişimlerini.'],['Protonun yükü nedir?','Pozitif (+1).'],['Nötronun elektrik yükü nedir?','Yüksüzdür (0).'],['Atom numarası neyi gösterir?','Proton sayısını.'],['İzotop atomlar nedir?','Proton sayısı aynı, nötron sayısı farklı atomlar.'],['İyonik bağ nasıl oluşur?','Elektron alışverişiyle oluşan zıt yüklü iyonların çekimiyle.'],['pH 7 neyi ifade eder?','25 °C’de sulu çözelti için nötr kabul edilir.'],['Homojen karışım nedir?','Her yerinde aynı özellik gösteren karışım.']],
10:[['Mol nedir?','6,022 × 10²³ tane temel birim içeren madde miktarı.'],['Avogadro sabiti yaklaşık kaçtır?','6,022 × 10²³ mol⁻¹.'],['Kimyasal tepkimede ne korunur?','Kapalı sistemde toplam kütle ve her elementin atom sayısı.'],['Çözücü nedir?','Çözünen maddeyi çözen bileşen.'],['Derişim neyi ifade eder?','Belirli miktardaki çözeltide bulunan çözünen miktarını.']],
11:[['İdeal gaz denklemi nedir?','PV = nRT.'],['Ekzotermik tepkime nedir?','Çevreye ısı veren tepkime.'],['Endotermik tepkime nedir?','Çevreden ısı alan tepkime.'],['Katalizör neyi değiştirir?','Daha düşük aktivasyon enerjili tepkime yolu sağlar.'],['Denge sabiti sıcaklığa bağlı mıdır?','Evet, denge sabiti sıcaklıkla değişir.']],
12:[['Anot nedir?','Yükseltgenmenin gerçekleştiği elektrot.'],['Katot nedir?','İndirgenmenin gerçekleştiği elektrot.'],['Oksidasyon nedir?','Elektron verme olayıdır.'],['İndirgenme nedir?','Elektron alma olayıdır.'],['Esterleşme nedir?','Genellikle karboksilik asit ile alkolün ester oluşturması.']]
};
const leagues=[['Bronz',0,400,'#b98762'],['Gümüş',400,1000,'#b5c2df'],['Altın',1000,1800,'#f2c85e'],['Elmas',1800,3000,'#6ce0fb'],['Efsane',3000,Infinity,'#cf9cff']];
const achievements=[
 {id:'mendeleev',name:'Mendeleyev',rarity:'Efsanevi',color:'#f2c85e',initial:'M',rule:'Bir haftada 1.000 kişisel XP',note:'Periyodik sistemin gelişimine öncülük etti.',valid:d=>Object.values(d.weekly).some(x=>x>=1000)},
 {id:'curie',name:'Marie Curie',rarity:'Destansı',color:'#c19aff',initial:'C',rule:'7 günlük çalışma serisi',note:'Radyoaktivite araştırmalarıyla tanınır.',valid:d=>streak(d)>=7},
 {id:'dalton',name:'John Dalton',rarity:'Nadir',color:'#83cfff',initial:'D',rule:'Toplam 100 doğru cevap',note:'Modern atom teorisinin gelişimine katkıda bulundu.',valid:()=>getStats().correct>=100},
 {id:'lavoisier',name:'Lavoisier',rarity:'Özel',color:'#7ce6ca',initial:'L',rule:'20 deney oturumu tamamla',note:'Kütlenin korunumu çalışmalarına katkıda bulundu.',valid:d=>d.totalLabs>=20}
];
const today=(date=new Date())=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
function week(date=new Date()){const d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);d.setDate(d.getDate()-((d.getDay()+6)%7));return today(d)}
function safeNumber(n){return Number.isFinite(+n)?Math.max(0,Math.min(1000000,Math.floor(+n))):0}
function read(){let d={};try{d=JSON.parse(localStorage.getItem(ID)||'{}')||{}}catch(e){}
if(!d||typeof d!=='object'||Array.isArray(d))d={};
for(const key of ['days','weekly','cards','claimed','seasons','unlocked','cardDays','labLast'])if(!d[key]||typeof d[key]!=='object'||Array.isArray(d[key]))d[key]={};
d.totalLabs=safeNumber(d.totalLabs||0);
for(const k of Object.keys(d.weekly)){if(!/^\d{4}-\d\d-\d\d$/.test(k)){delete d.weekly[k];continue}d.weekly[k]=safeNumber(d.weekly[k])}
for(const k of Object.keys(d.days)){if(!/^\d{4}-\d\d-\d\d$/.test(k)){delete d.days[k];continue}const day=d.days[k];if(!day||typeof day!=='object'){delete d.days[k];continue}for(const field of ['cards','tests','labs'])day[field]=safeNumber(day[field])}
return d}
let data=read();let grade='9',index=0,flipped=false,currentTab='lig';
function save(){try{localStorage.setItem(ID,JSON.stringify(data))}catch(e){console.warn('KimyaVerse lig verisi kaydedilemedi',e)}}
function getStats(){try{if(typeof state!=='undefined')return state.stats||{}}catch(e){}return{}}
function getState(){try{if(typeof state!=='undefined')return state}catch(e){}return{}}
function tierFor(x){return leagues.find((t,i)=>x<t[2]||i===leagues.length-1)}
function streak(d){let n=0;const date=new Date();if(!d.days[today(date)]||!Object.values(d.days[today(date)]).some(x=>Number(x)>0))date.setDate(date.getDate()-1);
while(n<366){const day=d.days[today(date)];if(!day||!(day.cards+day.tests+day.labs))break;n++;date.setDate(date.getDate()-1)}return n}
function mk(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el}
function add(parent,...children){parent.append(...children);return parent}
function clear(parent){parent.replaceChildren();return parent}
function weeklyPoints(){return safeNumber(data.weekly[week()])}
function record(type,key='',points=0){const t=today(),w=week();data.days[t]??={cards:0,tests:0,labs:0};
const limit={cards:20,tests:30,labs:5}[type];if(!limit)return;
if(type==='cards'){
 data.cardDays[t]??={};if(data.cardDays[t][key]){render();return}data.cardDays[t][key]=true;
}
if(type==='labs'){
 const now=Date.now(),last=Number(data.labLast[key])||0;
 if(now-last<30000){render();return}data.labLast[key]=now;data.totalLabs++;
}
const before=data.days[t][type]||0;
data.days[t][type]=before+1;
if(before<limit)data.weekly[w]=weeklyPoints()+points;
claimDaily();unlock();save();render();
}
function claimDaily(){const d=data.days[today()]||{};if(!data.claimed[today()]&&d.cards>=5&&d.tests>=10&&d.labs>=1){data.claimed[today()]=true;data.weekly[week()]=weeklyPoints()+30}}
function unlock(){achievements.forEach(a=>{if(!data.unlocked[a.id]&&a.valid(data))data.unlocked[a.id]=today()})}
function seasons(){const now=week();for(const k of Object.keys(data.weekly)){if(k!==now&&!data.seasons[k]){const xp=safeNumber(data.weekly[k]);const rank=tierFor(xp)[0];data.seasons[k]={xp,tier:rank,reward:rank+' Sezonu'}}}
}
function build(){const root=$('kv22');if(!root)return;
const head=root.querySelector('.sectionhead'),area=root.querySelector('.kv22-grid'),missions=$('kv22Missions'),cards=$('kv22Flashcard')?.closest('.kv22-box'),profile=$('kv22Profile');
const panels={};const nav=mk('div','kv22-tabbar');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Öğrenme Merkezi');
for(const [id,label] of [['lig','Lig'],['gorev','Görevler'],['kart','Bilgi Kartları'],['koleksiyon','Koleksiyon'],['gecmis','Geçmiş'],['profil','Profil']]){
 const button=mk('button','',label);button.type='button';button.id='kv22Tab-'+id;button.dataset.kv22Tab=id;button.setAttribute('role','tab');button.setAttribute('aria-controls','kv22Panel-'+id);button.setAttribute('aria-selected','false');
 const panel=mk('section','kv22-tabpanel');panel.id='kv22Panel-'+id;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.hidden=true;panels[id]=panel;nav.append(button);
 button.onclick=()=>activate(id);
 button.onkeydown=e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const bs=Array.from(nav.querySelectorAll('button'));const current=bs.indexOf(button);const next=e.key==='Home'?0:e.key==='End'?bs.length-1:(current+(e.key==='ArrowRight'?1:bs.length-1))%bs.length;bs[next].focus();bs[next].click()};
 }
 head.after(nav);Object.values(panels).forEach(p=>root.append(p));
 const oldHeadings=[...root.querySelectorAll(':scope > h2')];
 if(area)panels.lig.append(area);
 const progress=mk('div','kv22-box kv22-progress');progress.id='kv22Progress';panels.lig.prepend(progress);
 if(missions)panels.gorev.append(missions);if(cards)panels.kart.append(cards);
 if(profile)panels.profil.append(profile);
 const guest=root.querySelector(':scope > .kv22-box');if(guest)panels.profil.append(guest);
 oldHeadings.forEach(x=>x.remove());
 panels.koleksiyon.append(mk('div','',''));panels.koleksiyon.firstChild.id='kv22Collection';
 panels.gecmis.append(mk('div','',''));panels.gecmis.firstChild.id='kv22SeasonHistory';
 function activate(id){currentTab=id;nav.querySelectorAll('button').forEach(b=>{const on=b.dataset.kv22Tab===id;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});Object.entries(panels).forEach(([k,p])=>p.hidden=k!==id);if(id==='lig'||id==='profil'||id==='koleksiyon'||id==='gecmis')render()}
 root.addEventListener('kv22:open',()=>{activate(currentTab);render()});nav.querySelector('button').click();
 return{activate,panels}
}
let ui;
function cardRender(){const box=$('kv22Flashcard');if(!box)return;const deck=decks[grade],item=deck[index%deck.length];clear(box);box.append(mk('span','kv22-tag',flipped?'CEVAP':'SORU'),mk('strong','',item[flipped?1:0]),mk('p','','Dokunarak çevir'));$('kv22CardCount').textContent=`${index%deck.length+1} / ${deck.length} • Çalışılan kart: ${safeNumber(data.cards[grade])}`}
function flip(){flipped=!flipped;cardRender()}
function next(known){const cardId=grade+':'+(index%decks[grade].length);if(known){data.cards[grade]=safeNumber(data.cards[grade])+1;record('cards',cardId,3)}index++;flipped=false;cardRender()}
function drawLeague(){const xp=weeklyPoints(),tier=tierFor(xp),idx=leagues.indexOf(tier),next=leagues[idx+1];$('kv22League').textContent=tier[0];$('kv22Weekly').textContent=xp.toLocaleString('tr-TR')+' XP';$('kv22Streak').textContent=streak(data)+' gün';
const p=$('kv22Progress');if(!p)return;clear(p);
const badge=mk('div','kv22-rankbadge',['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'][idx]);badge.style.setProperty('--tier',tier[3]);
const h=mk('div','kv22-proghead');const details=mk('div','');add(details,mk('div','kv22-tag','HAFTALIK KİŞİSEL İLERLEME'),mk('h2','',tier[0]+' Lig'),mk('p','',next?`${xp} XP · ${tier[2]-xp} XP sonra ${next[0]}`:`${xp} XP · En üst seviye`));add(h,badge,details);
const progress=mk('div','kv22-track');progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','Sonraki lig seviyesine ilerleme');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','100');const pct=next?Math.min(100,Math.max(0,Math.round(100*(xp-tier[1])/(tier[2]-tier[1])))):100;progress.setAttribute('aria-valuenow',String(pct));const fill=mk('div');fill.style.width=pct+'%';fill.style.background=tier[3];progress.append(fill);
const labels=mk('div','kv22-progfoot');add(labels,mk('span','',tier[1]+' XP'),mk('span','',next?tier[2]+' XP':'En üst seviye'));
add(p,h,progress,labels,mk('p','kv22-note','Haftalık puanlar bu tarayıcıya ait kişisel çalışma takibidir, çevrimiçi öğrenci sıralaması değildir. Pazartesi yeni hafta başlar.'))
}
function drawMissions(){const out=$('kv22Missions');if(!out)return;clear(out);const d=data.days[today()]||{};
for(const [label,key,target] of [['5 bilgi kartı çalış','cards',5],['10 soru çöz','tests',10],['1 deney tamamla','labs',1]]){const item=mk('div','kv22-box');add(item,mk('h3','',label),mk('div','kv22-big',`${Math.min(safeNumber(d[key]),target)} / ${target}`),mk('p','kv22-note',safeNumber(d[key])>=target?'Tamamlandı!':'Devam et'));out.append(item)}
if(data.claimed[today()])out.append(mk('p','kv22-note','Günün tüm görevleri tamamlandı: +30 kişisel XP.'))
}
function drawCollections(){const root=$('kv22Collection');if(!root)return;clear(root);add(root,mk('h2','','Bilim insanı koleksiyonu'),mk('p','kv22-note','Başarı kartları kalıcıdır. Açılma şartları kartlarda gösterilir.'));
const grid=mk('div','kv22-collection-grid');for(const a of achievements){const open=!!data.unlocked[a.id],item=mk('article','kv22-collect '+(open?'is-open':'is-locked'));item.style.setProperty('--rarity',a.color);const portrait=mk('div','kv22-portrait');const atom=mk('div','kv22-atom');add(atom,mk('i'),mk('i'),mk('i'),mk('b','',a.initial));portrait.append(atom);add(item,portrait,mk('div','kv22-collect-name',(open?'◆ ':'◇ ')+a.name),mk('div','kv22-rarity',a.rarity),mk('p','',a.note),mk('div','kv22-unlock',open?'AÇILDI · '+data.unlocked[a.id]:a.rule));grid.append(item)}root.append(grid)
}
function drawHistory(){const root=$('kv22SeasonHistory');if(!root)return;clear(root);root.append(mk('h2','','Geçmiş sezonlar'));const wrap=mk('div','kv22-box');wrap.append(mk('p','kv22-note','Her pazartesi kişisel hafta sayacı yenilenir; geçmiş sonuçlar saklanır. Gerçek rekabet sıralaması burada gösterilmez.'));
const seasons=Object.entries(data.seasons).filter(([k])=>/^\d{4}-\d\d-\d\d$/.test(k)).sort(([a],[b])=>b.localeCompare(a)).slice(0,8);if(!seasons.length)wrap.append(mk('p','','Henüz tamamlanmış sezon yok.'));
for(const [w,v] of seasons){const row=mk('div','kv22-row');add(row,mk('span','',w),mk('strong','',(v.tier||'Bronz')+' · '+safeNumber(v.xp)+' XP'),mk('span','kv22-tag',v.reward||'Katılım'));wrap.append(row)}root.append(wrap)
}
function drawProfile(){const root=$('kv22Profile');if(!root)return;clear(root);const s=getState(),stats=getStats();for(const [label,value] of [['Ana platform puanı',safeNumber(stats.score??s.xp)],['Çözülen soru',safeNumber(stats.attempts??Object.keys(s.answered||{}).length)],['Tamamlanan deney',safeNumber(s.labCount)],['Bilgi kartı tekrarı',Object.values(data.cards).reduce((a,b)=>a+safeNumber(b),0)]]){const box=mk('div','kv22-box');add(box,mk('h3','',label),mk('div','kv22-big',value.toLocaleString('tr-TR')));root.append(box)}}
function render(){if(!$('kv22'))return;seasons();unlock();claimDaily();save();drawLeague();drawMissions();drawCollections();drawHistory();drawProfile();cardRender()}
function initialize(){if(!$('kv22'))return;ui=build();if(!ui)return;
$('kv22Grade').value=grade;$('kv22Grade').onchange=e=>{grade=decks[e.target.value]?e.target.value:'9';index=0;flipped=false;cardRender()};
$('kv22Flip').onclick=flip;$('kv22Flashcard').onclick=flip;$('kv22Flashcard').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}};
$('kv22Again').onclick=()=>next(false);$('kv22Know').onclick=()=>next(true);
window.addEventListener('kv:question-answered',e=>{record('tests',e.detail?.key||'',e.detail?.correct?5:2)});
window.addEventListener('kv:lab-completed',e=>{record('labs',e.detail?.mode||'lab',20)});
document.querySelectorAll('nav [data-page="kv22"]').forEach(button=>button.addEventListener('click',()=>render()));
window.addEventListener('focus',()=>{if($('kv22')?.classList.contains('active'))render()});
render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize);else initialize();
})();
