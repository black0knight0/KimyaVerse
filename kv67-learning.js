/* KV67: native, curriculum-oriented activities and Turkish experiment instructions */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const E=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const button=(txt,fn,cls='btn alt')=>{const b=E('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const grade=()=>{try{const n=Number(JSON.parse(localStorage.getItem('kv55_preferences_v1')||'{}').grade);return [9,10,11,12].includes(n)?n:9}catch{return 9}};
const groups={
9:[
['Grup Bulma','Periyodik tablo','1–18',[['Li','Alkali metal'],['Na','Alkali metal'],['K','Alkali metal'],['Mg','Toprak alkali metal'],['Ca','Toprak alkali metal'],['F','Halojen'],['Cl','Halojen'],['Br','Halojen'],['He','Soy gaz'],['Ne','Soy gaz'],['Ar','Soy gaz']]],
['Atom Modeli Dedektifi','Dalton, Thomson, Rutherford, Bohr','⚛',[['İçi dolu küre','Dalton'],['Pozitif kürede elektronlar','Thomson'],['Küçük pozitif çekirdek','Rutherford'],['Belirli enerji katmanları','Bohr']]],
['Bağları Grupla','İyonik ve kovalent bağ','NaCl',[['NaCl','İyonik'],['MgO','İyonik'],['CaCl₂','İyonik'],['H₂','Kovalent'],['O₂','Kovalent'],['CO₂','Kovalent'],['H₂O','Kovalent']]],
['Orbital Sıralama','Aufbau ilkesi','1s',['1s','2s','2p','3s','3p','4s','3d','4p']]],
10:[
['Tepkime Aileleri','Tepkime türleri','→',[['HCl + NaOH → NaCl + H₂O','Nötralleşme'],['CH₄ + 2O₂ → CO₂ + 2H₂O','Yanma'],['AgNO₃ + NaCl → AgCl + NaNO₃','Çökelme'],['2Mg + O₂ → 2MgO','Yanma']]],
['Karışım Ayırma','Ayırma yöntemleri','↔',[['Kum + su','Süzme'],['Tuzlu sudan su elde etme','Damıtma'],['Demir tozu + kum','Mıknatıs'],['Zeytinyağı + su','Ayırma hunisi'],['Farklı büyüklükte katılar','Eleme']]],
['Mol Yolu','Mol ve kütle','mol',[['Kütleyi ölç','Molar kütleyi bul','Kütleyi molar kütleye böl','Mol birimiyle sonucu yaz']]],
['Çözelti Grupları','Homojen ve heterojen karışımlar','%',[['Şekerli su','Homojen'],['Tuzlu su','Homojen'],['Hava (temiz)','Homojen'],['Ayran','Heterojen'],['Kumlu su','Heterojen'],['Yağ ve su','Heterojen']]]],
11:[
['Gaz Yasaları','Gazlar','PV',[['P·V sabit (T sabit)','Boyle'],['V/T sabit (P sabit)','Charles'],['P/T sabit (V sabit)','Gay-Lussac'],['V/n sabit (T,P sabit)','Avogadro']]],
['Enerji Avcısı','Entalpi','ΔH',[['Buzun erimesi','Endotermik'],['Suyun donması','Ekzotermik'],['Suyun buharlaşması','Endotermik'],['Yanma','Ekzotermik'],['Yoğunlaşma','Ekzotermik']]],
['Hız Faktörleri','Tepkime hızı','Ea',[['Katalizör ekleme','Genellikle artırır'],['Sıcaklığı artırma','Genellikle artırır'],['Uygun katıyı öğütme','Genellikle artırır'],['Sıcaklığı azaltma','Genellikle azaltır']]],
['pH Merdiveni','Asit-baz dengesi','pH',['pH 1','pH 3','pH 5','pH 7','pH 9','pH 11','pH 13']]],
12:[
['Organik Aileler','Fonksiyonel gruplar','C–C',[['CH₄','Alkan'],['C₂H₆','Alkan'],['C₂H₄','Alken'],['C₂H₂','Alkin'],['CH₃OH','Alkol'],['CH₃COOH','Karboksilik asit']]],
['Pil Dedektifi','Elektrokimya','±',[['Elektron verme','Yükseltgenme'],['Elektron alma','İndirgenme'],['Anot tepkimesi','Yükseltgenme'],['Katot tepkimesi','İndirgenme']]],
['Karbon Zinciri','Organik adlandırma','Cₙ',['Metan','Etan','Propan','Bütan','Pentan','Hekzan']],
['Polimer Fabrikası','Monomer ve polimer','⟷',[['Eten','Polietilen'],['Propen','Polipropilen'],['Vinil klorür','PVC'],['Stiren','Polistiren']]]]
};
function game(g,item){
 const [title,topic,art,raw]=item;window.go?.('play');const root=$('playContent');if(!root)return;
 root.replaceChildren();root.className='gameboard';$('playTitle').textContent=title+' · '+g+'. sınıf';$('playSubtitle').textContent=topic;
 const panel=E('section',undefined,'kv67-game-panel');root.append(panel);
 let score=0,idx=0,order=Array.isArray(raw[0])&&raw.length===1?raw[0]:raw;
 const sorting=typeof order[0]==='string',deck=sorting?shuffle(order):shuffle(raw),selected=[],used=new Set();
 const info=E('p'),prompt=E('h3'),feedback=E('p','','kv67-result');feedback.setAttribute('role','status');
 const board=E('div',undefined,'kv67-board'),chosen=E('div',undefined,'kv67-sort-row');
 const reset=button('Yeniden başla',()=>game(g,item)),back=button('Oyunlara dön',()=>window.go?.('games'));
 panel.append(E('h2',title),info,prompt,chosen,board,feedback,reset,back);
 function end(){board.replaceChildren();chosen.replaceChildren();prompt.textContent='Etkinlik tamamlandı!';info.textContent='Puan: '+score;feedback.textContent='Bu puan alıştırma puanıdır; lig puanını değiştirmez.'}
 if(sorting){info.textContent='Doğru sırayı oluştur, sonra kontrol et.';
   prompt.textContent=title==='pH Merdiveni'?'En düşük pH değerinden en yükseğe sırala.':title==='Karbon Zinciri'?'Karbon sayısını küçükten büyüğe sırala.':title==='Orbital Sıralama'?'Düşük enerjiden yüksek enerjiye doldurma sırasını seç.':'İşlem adımlarını sırala.';
   function draw(){board.replaceChildren();chosen.replaceChildren();deck.forEach((x,i)=>{if(used.has(i))return;board.append(button(x,()=>{used.add(i);selected.push(i);draw()}))});selected.forEach((i,k)=>chosen.append(button((k+1)+'. '+deck[i],()=>{used.delete(i);selected.splice(k,1);draw()})));const check=button('Kontrol et',()=>{if(selected.every((i,k)=>deck[i]===order[k])){score=order.length*10;end()}else feedback.textContent='Sıra henüz doğru değil. Seçtiğin karta dokunarak geri alabilirsin.'},'btn');check.disabled=selected.length!==order.length;board.append(check,button('İpucu',()=>{let k=selected.findIndex((i,j)=>deck[i]!==order[j]);if(k<0)k=Math.min(selected.length,order.length-1);feedback.textContent=(k+1)+'. adım: '+order[k]}))}draw();return;
 }
 const labels=[...new Set(raw.map(x=>x[1]))],placed=new Map();let picked=null,checked=false,finished=false;
 info.textContent='Kartlara dokun ve uygun grubu seç. Bilgisayarda kartları sürükleyebilirsin.';
 prompt.textContent='Tüm kartları doğru gruplara yerleştir!';
 const controls=E('div',undefined,'kv67-sort-row'),counter=E('p');panel.insertBefore(counter,chosen);panel.insertBefore(controls,feedback);
 chosen.className='kv67-pool';board.className='kv67-buckets';
 function assign(i,label){if(finished||!Number.isInteger(i)||i<0||i>=deck.length)return;if(label===null)placed.delete(i);else if(labels.includes(label))placed.set(i,label);picked=null;checked=false;feedback.textContent='';draw()}
 function tile(i){const b=button(deck[i][0],()=>{picked=picked===i?null:i;draw()},'btn alt kv67-token');b.draggable=!finished;b.disabled=finished;b.setAttribute('aria-pressed',String(picked===i));b.classList.toggle('kv67-picked',picked===i);
 b.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'});
 if(checked&&placed.has(i))b.classList.add(placed.get(i)===deck[i][1]?'kv67-correct':'kv67-wrong');return b}
 function target(node,label){node.addEventListener('dragover',e=>{if(!finished){e.preventDefault();e.dataTransfer.dropEffect='move'}});node.addEventListener('drop',e=>{e.preventDefault();const value=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(value))assign(Number(value),label)})}
 const verify=button('Grupları kontrol et',()=>{if(finished||placed.size!==deck.length)return;checked=true;const correct=deck.filter((x,i)=>placed.get(i)===x[1]).length;score=correct*10;if(correct===deck.length){finished=true;feedback.textContent='Harika! Bütün kartlar doğru. '+score+' alıştırma puanı kazandın.';prompt.textContent='Etkinlik tamamlandı!'}else feedback.textContent=correct+' / '+deck.length+' doğru. Kırmızı çerçeveli kartları doğru gruba taşı ve tekrar kontrol et.';draw()},'btn');
 const hint=button('İpucu',()=>{const i=picked??deck.findIndex((x,k)=>placed.get(k)!==x[1]);if(i>=0)feedback.textContent='İpucu: '+deck[i][0]+' → '+deck[i][1]});
 const clear=button('Kartları geri al',()=>{if(finished)return;placed.clear();picked=null;checked=false;feedback.textContent='';draw()});
 controls.append(verify,hint,clear);
 function draw(){counter.textContent=placed.size+' / '+deck.length+' kart yerleştirildi';chosen.replaceChildren(E('strong','Yerleştirilecek kartlar'));
  const unassigned=E('div',undefined,'kv67-pool-tiles');deck.forEach((_,i)=>{if(!placed.has(i))unassigned.append(tile(i))});chosen.append(unassigned);
  if(!finished){const giveBack=button('Seçili kartı buraya geri al',()=>{if(picked!==null)assign(picked,null)});giveBack.disabled=picked===null||!placed.has(picked);chosen.append(giveBack)}
  board.replaceChildren();for(const label of labels){const bucket=E('section',undefined,'kv67-bucket'),select=button(label,()=>{if(picked===null){feedback.textContent='Önce bir kart seç.';return}assign(picked,label)},'btn kv67-bucket-title');select.disabled=finished;bucket.append(select);const inside=E('div',undefined,'kv67-pool-tiles');for(const [i,l] of placed)if(l===label)inside.append(tile(i));if(!inside.childElementCount)inside.append(E('span','Kartları buraya bırak','kv67-empty-bucket'));bucket.append(inside);target(bucket,label);board.append(bucket)}verify.disabled=finished||placed.size!==deck.length;hint.disabled=finished;clear.disabled=finished;
 }
 target(chosen,null);draw();
}
function addGames(){const root=$('gameCards');if(!root)return;let wrap=$('kv67Games');if(!wrap){wrap=E('div');wrap.id='kv67Games';root.append(wrap);for(const g of [9,10,11,12])for(const item of groups[g]){const b=button('',()=>game(g,item),'kv67-card');b.dataset.kv67Grade=g;b.append(E('div',item[2],'kv67-cover'),E('small',g+'. SINIF · ETKİNLİK'),E('strong',item[0]),E('p',item[1]));wrap.append(b)}}
 const g=grade();root.querySelectorAll('[data-kv67-grade]').forEach(n=>n.hidden=Number(n.dataset.kv67Grade)!==g);
 const titles=new Set();root.querySelectorAll('.kv64-card,.kv65-card,.kv66-card,.kv67-card,.kv47-game-card,.card').forEach(n=>{n.classList.remove('kv67-duplicate');if(n.hidden||n.classList.contains('kv54-hidden')||n.closest('[hidden]'))return;const title=n.querySelector('strong,h3')?.textContent.trim().toLocaleLowerCase('tr');if(!title)return;if(titles.has(title))n.classList.add('kv67-duplicate');else titles.add(title)});
}
const guides={
'build-an-atom':['Proton, nötron ve elektronun atom kimliğini nasıl belirlediğini keşfet.','Protonları çekirdeğe, nötronları çekirdeğe, elektronları katmanlara sürükle. Element adı, yük ve kütle numarasını izle.','Proton sayısını 6 yap; elektron sayısını değiştirerek iyon oluştur.'],
'isotopes-and-atomic-mass':['İzotopları ve ortalama atom kütlesini öğren.','Bir element seç, nötron sayısını ve izotop yüzdelerini değiştir. Kütle göstergesini karşılaştır.','Karbonun iki izotopunda proton sayısının sabit kaldığını göster.'],
'rutherford-scattering':['Atomun büyük bölümünün boşluk olduğunu ve pozitif çekirdeği incele.','Alfa parçacığı kaynağını aç, farklı atom modellerini karşılaştır ve saçılan parçacıkları izle.','Neden az sayıda parçacık büyük açıyla sapıyor?'],
'build-a-nucleus':['Çekirdek kararlılığı ve proton–nötron ilişkisi.','Proton ve nötron sayılarını değiştir, çekirdeğin kararlılık göstergesini gözle.','Aynı proton sayısıyla farklı nötron sayılarının etkisini karşılaştır.'],
'states-of-matter-basics':['Katı, sıvı ve gaz taneciklerini karşılaştır.','Bir madde seç; katı, sıvı ve gaz düğmelerini kullan. Isıtma/soğutma ile hareketi incele.','Gazdaki tanecikler ile katıdakilerin hareketini karşılaştır.'],
'states-of-matter':['Hâl değişimi, sıcaklık ve basıncı incele.','Maddeyi seç, ısı ekle veya çıkar. Basınç ve sıcaklık değiştikçe tanecikleri izle.','Sıvının gaz hâline geçerken tanecikler arası uzaklığını karşılaştır.'],
'density':['Yoğunluğun kütle ve hacimle ilişkisi.','Farklı blokları suya bırak, kütle ve hacimlerini karşılaştır; yoğunluğu hesapla.','Eşit hacimde farklı kütleli cisimlerin batma/yüzmesini gözle.'],
'build-a-molecule':['Atomları birleştirerek molekül oluştur.','Atomları çalışma alanına sürükle, birbirine yaklaştır; oluşan molekülü koleksiyona ekle.','İki hidrojen ve bir oksijen kullanarak su oluştur.'],
'molecule-shapes-basics':['Elektron bölgelerinin molekül şeklini nasıl belirlediğini öğren.','Merkez atoma bağ veya ortaklanmamış elektron çifti ekle; 3D modeli döndür.','İki ve üç bağ bölgesinin şeklini karşılaştır.'],
'molecule-shapes':['VSEPR ile molekül geometrisi ve bağ açıları.','Bağları ve yalnız elektron çiftlerini değiştir; açı ve geometri göstergelerini aç.','Su ve metanın şekillerinin neden farklı olduğunu incele.'],
'molecule-polarity':['Bağ ve molekül polarlığını keşfet.','Atomların elektronegatifliğini ve molekülün yönünü değiştir; dipol oklarını izle.','Simetrik ve simetrik olmayan yapıların toplam dipolünü karşılaştır.'],
'atomic-interactions':['Atomlar arası çekim ve itme kuvveti.','Atomları birbirine yaklaştır veya uzaklaştır. Potansiyel enerji ve kuvvet grafiğini izle.','Enerjinin en düşük olduğu uzaklığı bul.'],
'balancing-chemical-equations':['Atom sayısını koruyarak denkleştirme.','Denklemin katsayılarını artır veya azalt; iki taraftaki atom sayılarını karşılaştır.','H₂ ve O₂ ile su oluşumu denklemini en küçük katsayılarla denkleştir.'],
'reactants-products-and-leftovers':['Sınırlayıcı bileşen ve artan madde.','Girenlerin miktarını değiştir, ürün ve artan miktarını gözle.','Bir gireni azaltınca ürün miktarının neden sınırlı kaldığını bul.'],
'molarity':['Molariteyi mol ve hacimle ilişkilendir.','Çözünen madde miktarını ve çözelti hacmini değiştir. Molarite göstergesini izle.','Mol sayısı sabitken hacmi iki katına çıkar; derişimi karşılaştır.'],
'concentration':['Çözelti derişimi, doygunluk ve seyreltme.','Çözünen ekle, su ekle veya buharlaştır. Derişim ölçer ve çözünmeyen maddeyi gözle.','Su ekleyince derişim nasıl değişiyor?'],
'ph-scale-basics':['Günlük maddelerin asitlik ve bazlığını karşılaştır.','Bir sıvı seç ve pH ölçerle değerini gözle. Asit, nötr ve baz bölgesini karşılaştır.','Su, kahve ve sabunun pH değerlerini sırala.'],
'ph-scale':['pH, hidronyum ve hidroksit iyonları.','Sıvı seç, su ekleyerek seyrelt; pH ve iyon miktarını izle.','Asit seyreltildikçe pH değerinin hangi yöne gittiğini gözle.'],
'acid-base-solutions':['Asit/baz kuvveti ve derişimini ayırt et.','Asit veya baz seç; kuvvet ve derişimi değiştir. pH, tanecikler ve iletkenliği karşılaştır.','Aynı derişimde kuvvetli ve zayıf asidi karşılaştır.'],
'beers-law-lab':['Işığın çözeltide soğurulması ve derişim ilişkisi.','Çözelti seç, derişimi ve ışık dalga boyunu değiştir; absorbansı gözle.','Derişim artarken absorbansın nasıl değiştiğini kaydet.'],
'gas-properties':['Gaz basıncı, hacmi, sıcaklığı ve tanecik sayısı.','Kaba gaz pompala; hacmi ve sıcaklığı değiştir. Basınç göstergesini izle.','Sıcaklık yaklaşık sabitken hacmi azalt, basıncı karşılaştır.'],
'gases-intro':['Gaz taneciklerinin hareketi ve çarpışmaları.','Tanecik ekle, ısıt veya soğut; hareket ve basınç göstergelerini incele.','Sıcaklık artışının ortalama tanecik hızına etkisini gözle.'],
'diffusion':['Taneciklerin kendiliğinden yayılması.','İki bölmedeki tanecikleri ayarla, bölmeyi kaldır ve karışmalarını izle.','Sıcaklık veya tanecik özelliklerini değiştirerek yayılmayı karşılaştır.'],
'energy-forms-and-changes':['Enerji aktarımı ve dönüşümünü keşfet.','Isı kaynağını ve farklı maddeleri kullan; enerji simgelerini ve sıcaklığı gözle.','Isı alan ve veren sistemleri ayırt et.'],
'molecules-and-light':['Işık türlerinin moleküllerle etkileşimi.','Bir molekül ve ışık türü seç, kaynağı çalıştır. Dönme, titreşim ve diğer etkileri karşılaştır.','CO₂ ile farklı ışık türlerinin etkileşimini incele.'],
'blackbody-spectrum':['Sıcaklık ve ışınım spektrumu ilişkisi.','Sıcaklığı değiştir; ışınım grafiğini ve tepe dalga boyunu gözle.','Sıcaklık arttıkça spektrumun tepe noktasının kaymasını incele.'],
'coulombs-law':['Elektriksel kuvvet, yük ve uzaklık.','Yüklerin işaret ve büyüklüklerini değiştir, uzaklıklarını ayarla. Kuvvet oklarını izle.','Aynı işaretli ve farklı işaretli yükleri karşılaştır.'],
'balloons-and-static-electricity':['Elektriklenme ve yük aktarımı.','Balonu kazağa sürt, balonu duvara yaklaştır ve yüklerin hareketini incele.','Balonun duvara çekilmesini yük dağılımıyla açıkla.'],
'models-of-the-hydrogen-atom':['Hidrojen atomu modelleri ve spektrum.','Işık kaynağını aç, atom modellerini değiştir, spektrum göstergesini karşılaştır.','Bohr modelindeki enerji geçişlerini gözle.'],
'quantum-wave-interference':['Kuantum girişim desenlerini incele.','Kaynak ve yarık ayarlarını değiştir; ekran üzerinde biriken deseni karşılaştır.','Tek yarık ve çift yarığın sonuçlarını gözle.'],
'quantum-coin-toss':['Olasılıklı ölçüm sonuçlarını keşfet.','Simülasyondaki durum hazırlama ve ölçme kontrollerini kullan; tekrarların dağılımına bak.','Tek ölçüm ile çok sayıda ölçümün farkını açıkla.'],
'quantum-measurement':['Kuantum durumları ve ölçüm ilişkisi.','Başlangıç durumunu seç, ölçümü çalıştır; tekrarların sonuçlarını karşılaştır.','Ölçüm sonuçlarının dağılımının başlangıç durumuna bağlılığını incele.'],
'alpha-decay':['Alfa bozunması ve çekirdek kararlılığı.','Çekirdek seç, bozunmayı ve zaman göstergesini izle.','Alfa bozunmasında proton ve kütle sayısının nasıl değiştiğini düşün.'],
'beta-decay':['Beta bozunmasında çekirdek değişimi.','Çekirdek seç, bozunma ürünlerini ve zaman göstergesini gözle.','Beta eksi bozunmasında proton sayısının değişimini incele.'],
'membrane-transport':['Zar üzerinden madde geçişi ve tanecik dağılımı.','Zarın iki tarafındaki tanecikleri ve geçiş seçeneklerini değiştir.','Derişim farkının taşınıma etkisini karşılaştır.'],
'fourier-making-waves':['Birden çok dalganın toplamını incele.','Harmoniklerin genliklerini değiştir; oluşan toplam dalgayı gözle.','İki farklı harmonik ekleyip dalga şeklinin değişimini incele.'],
'wave-on-a-string':['Dalga hızı, genlik ve frekans.','Salınımı başlat; frekans, genlik ve gerilimi değiştir.','Frekans artarken dalga boyunun değişimini gözle.']
};
function labGuide(){const stage=$('kv43LabStage'),root=$('kv67LabGuide');if(!stage||!root||root.childElementCount)return;const g=guides[stage.dataset.sim];if(!g)return;root.append(E('h3','Bu deney nasıl kullanılır?'),E('p','Amaç: '+g[0]),E('p','Uygulama: '+g[1]),E('p','Mini görev: '+g[2]),E('p','İngilizce terimler: Play = Başlat · Reset = Sıfırla · Pause = Duraklat · Show = Göster · Settings = Ayarlar. Kontroller deneye göre değişebilir.'))}
const missions={
H2O:['Molekülün şeklini döndürerek incele.','O–H bağları neden düz bir çizgi oluşturmaz?','Bükük; merkez oksijendeki ortaklanmamış elektron çiftleri geometriyi etkiler.'],
CO2:['Karbonun iki yanındaki oksijenleri karşılaştır.','Molekülün geometrisi nedir?','Doğrusal; iki bağ bölgesi 180° açı yapar.'],
CH4:['Karbonu merkez al, dört hidrojeni say.','Bağlar yaklaşık kaç derece açı yapar?','109,5°; tetrahedral yapı.'],
NH3:['Üç hidrojenin uzaydaki dizilimini incele.','Molekül düzlemsel mi?','Hayır, üçgen piramidal.'],
O2:['İki atom ve aralarındaki bağı incele.','İki atom aynı element mi?','Evet; iki oksijen atomu, çift bağ.'],
N2:['Bağ çizgilerini ve atomları incele.','Bağ kaç katlıdır?','Üçlü kovalent bağ.'],
C2H6O:['Karbon zincirinin ucundaki oksijen ve hidrojeni bul.','Hangi fonksiyonel grup bulunur?','Hidroksil (–OH).'],
C6H6:['Modeli yandan ve üstten incele.','Karbon halkası düzlemsel mi?','Evet, benzen düzlemsel altıgen yapıdadır.'],
salt:['Farklı renklerdeki iyonların düzenini incele.','Bu yapı bağımsız NaCl moleküllerinden mi oluşur?','Hayır, düzenli iyon örgüsüdür.'],
diamond:['Karbon bağlarını farklı açılardan incele.','Her karbon yaklaşık kaç karbon komşusuna bağlanır?','Dört; tetrahedral ağ.'],
graphene:['Modeli yandan döndür.','Katman nasıl bir yapı gösterir?','Tek atom kalınlığında altıgen karbon ağı.'],
helix:['İki zincirin birbirinin etrafında sarılışını gözle.','Yapının adı nedir?','Çift sarmal.'],
'1s':['Bulutu döndür.','Temel şekli nedir?','Küresel olasılık dağılımı.'],
'2s':['İç ve dış küresel bölgeleri incele.','1s ile farkı nedir?','2s orbitalinde bir radyal düğüm vardır.'],
'2p':['İki lobu ve aradaki düğüm düzlemini incele.','Kaç lob görülür?','İki.'],
'3d':['Modeli farklı açılara çevir.','Gösterilen örnekte kaç lob vardır?','Dört.'],
'dz2':['Merkezdeki halka ve iki lobu incele.','3d orbitalinin bu örneği nasıl farklı?','İki lob ve halka biçimli bölge gösterir.'],
'4f':['Karmaşık olasılık dağılımını döndür.','Neden elektron yörüngesi olarak düşünmemelisin?','Orbital, elektronun bulunma olasılığını gösterir; sabit yol değildir.']
};
function modelTask(){const root=$('models'),sel=$('modelSelect');if(!root||!sel)return;let panel=$('kv67Mission');if(!panel){panel=E('section',undefined,'kv67-mission');panel.id='kv67Mission';(root.querySelector('.modelcontrols')||root).append(panel)}const id=sel.value;if(panel.dataset.model===id)return;panel.dataset.model=id;panel.replaceChildren();let data=missions[id];if(!data&&/^atom\d+$/.test(id)){const n=Number(id.slice(4));data=['Çekirdek ve elektron katmanlarını döndürerek incele.','Bu nötr atomda kaç proton ve elektron vardır?',n+' proton ve '+n+' elektron.']}if(!data)data=['Modeli döndür ve özelliklerini incele.','Bu model atom yapısını hangi açıdan açıklıyor?',$('modelInfo')?.textContent||'Modelin açıklamasıyla kendi gözlemini karşılaştır.'];const status=E('p');status.setAttribute('role','status');panel.append(E('h3','3D Keşif Görevi'),E('p',data[0]),E('p',data[1]),button('Yanıtı göster',()=>status.textContent=data[2]),button('Görevi tamamladım',()=>{status.textContent='Görev tamamlandı! '+data[2];try{const done=JSON.parse(localStorage.getItem('kv67_model_done')||'[]');if(!done.includes(id)){done.push(id);localStorage.setItem('kv67_model_done',JSON.stringify(done))}}catch(_){}}),status)}
function sync(){
 const g=grade(),label=$('gamesLevel');if(label)label.textContent=g+'. Sınıf';
 const tabs=$('kv66GradeTabs');if(tabs){tabs.dataset.grade=String(g);tabs.hidden=true}
 const selector=$('kv47GameGrade');if(selector&&selector.value!==String(g)&&[...selector.options].some(o=>o.value===String(g))){selector.value=String(g);selector.dispatchEvent(new Event('change',{bubbles:true}))}
 const lab=$('kv43LabControls')?.querySelector('.kv43-grades [data-grade="'+g+'"]');if(lab&&lab.getAttribute('aria-pressed')!=='true')lab.click();
 const reg=$('kvRegGrade');if(reg){reg.value=String(g);for(const option of reg.options){option.hidden=option.value!==String(g);option.disabled=option.value!==String(g)}}
 for(const id of ['kv55TeacherPanel','kv55TeacherLink'])if($(id))$(id).hidden=true;
 addGames();labGuide();modelTask();
}
let scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync()})}
function init(){const grid=$('gameCards'),stage=$('kv43LabStage'),models=$('modelSelect');if(grid)new MutationObserver(schedule).observe(grid,{childList:true,subtree:true});if(stage)new MutationObserver(schedule).observe(stage,{childList:true,subtree:true});if(models)new MutationObserver(schedule).observe(models,{childList:true});document.addEventListener('kv67-grade',schedule);document.addEventListener('change',schedule);document.addEventListener('click',e=>{if(e.target.closest('[data-page],[data-side-page],[data-feature],[data-modeltab]'))schedule()});setTimeout(sync,1400);setTimeout(sync,2600);sync()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();