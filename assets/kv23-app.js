/* KimyaVerse 23 · Study / Search / Feed / Podium / AI adapter
 * Original 22 features, progress and Supabase online league RPCs remain in place.
 * The new practice bank is LOCAL and NEVER grants server league XP.
 */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const CE=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=String(txt);return x};
const safeStore=(key,def)=>{try{const x=JSON.parse(localStorage.getItem(key)||'null');return x===null?def:x}catch{return def}};
const save=(key,x)=>{try{localStorage.setItem(key,JSON.stringify(x))}catch(e){console.warn('Yerel kayıt başarısız',e)}};
const STORE='kv33_practice_v1',FEED_STORE='kv23_feed_v1',BOT_STORE='kv23_ai_chat_v1';
let practice=safeStore(STORE,null);if(!practice||typeof practice!=='object'){const previous=safeStore('kv23_practice_v1',{done:0,right:0});practice={done:Math.max(0,Number(previous?.done)||0),right:Math.max(0,Number(previous?.right)||0),wrong:[],recent:[]};save(STORE,practice)}
if(!Array.isArray(practice.wrong))practice.wrong=[];if(!Array.isArray(practice.recent))practice.recent=[];
let feed=safeStore(FEED_STORE,{likes:[],saved:[],custom:[]});if(!feed||!Array.isArray(feed.likes)||!Array.isArray(feed.saved)||!Array.isArray(feed.custom))feed={likes:[],saved:[],custom:[]};
let savedOnly=false,feedGrade="all",feedSource="all";
let kv49Order=[];
function kv49ShuffleFeed(){
 // A fresh Fisher–Yates shuffle on each entry; never reshuffle after a like/save.
 const all=[...SHARED_VIDEOS,...feed.custom.map(x=>({...x,id:'vid-'+(x.videoId||x.reelId)}))].map(x=>x.id);
 for(let i=all.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
 // Avoid showing the exact same sequence when returning to the feed, if possible.
 if(all.length>1&&all.every((id,i)=>kv49Order[i]===id)){
  [all[0],all[1]]=[all[1],all[0]];
 }
 kv49Order=all;
}

let grade=9,topic='all',exam='all',mode='quick',total=10,session=[],index=0,score=0,answered=false,wrongOnly=false;
let kv44QuizAnswers=[];
let searchOpen=false;
const qb=Array.isArray(window.KV23_QUESTIONS)?window.KV23_QUESTIONS:[];
const WRITTEN=[
[9,'Günlük Kimya','Yağlı tabak ve kireçli musluk için hangi iki ürün seçilmeli? Güvenlik önlemi yaz.','Yağ için bulaşık deterjanı; kireç için etikete uygun asidik kireç çözücü. Ürünler karıştırılmaz, etikete uyulur, eldiven kullanılır.','1. Dönem · 1. Yazılı'],
[9,'Atom Modelleri','Dalton ve Thomson atom modelleri arasındaki en önemli farkı yaz.','Dalton atomu içi dolu ve bölünemez küre kabul eder. Thomson atomda elektron ve pozitif yük dağılımı olduğunu önerir.','1. Dönem · 1. Yazılı'],
[9,'Atom Modelleri','Rutherford altın levha deneyinden hangi iki sonuca vardı?','Atomun büyük kısmı boşluktur; pozitif yük ve kütlenin çoğu küçük bir çekirdekte toplanmıştır.','1. Dönem · 1. Yazılı'],
[9,'Atom Altı','Proton, nötron ve elektronun yüklerini karşılaştır.','Proton +1, nötron 0, elektron −1 bağıl yüklüdür.','1. Dönem · 1. Yazılı'],
[9,'Orbitaller','4s ve 3d orbitallerinin temel hâl doluş sırasını açıkla.','Çok elektronlu atomların temel hâl doluş sıralamasında 4s, 3d’den önce dolar.','1. Dönem · 1. Yazılı'],
[9,'Elektron Yerleşimi','Aufbau, Hund ve Pauli kurallarını birer cümleyle açıkla.','Aufbau: düşük enerjiden başlanır. Hund: eş enerjili orbitaller önce tek tek doldurulur. Pauli: bir orbitalde en fazla iki elektron ve zıt spin.','1. Dönem · 1. Yazılı'],
[9,'Periyodik Sistem','Nötr 11Na atomunun elektron dizilimini ve periyodunu yaz.','1s² 2s² 2p⁶ 3s¹; 3. periyot.','1. Dönem · 2. Yazılı'],
[9,'Bağlar','NaCl ve H₂ moleküllerindeki bağları karşılaştır.','NaCl iyonik bağ, H₂ apolar kovalent bağ içerir.','2. Dönem · Genel Tekrar'],
[10,'Kimyasal Değişim','Suyun elektrolizi sırasında kimyasal düzeyde ne değişir?','Su moleküllerinin bağları kırılır; H₂ ve O₂ molekülleri oluşur. Atom cinsleri korunur.','1. Dönem · 1. Yazılı'],
[10,'Kimyasal Hesap','H₂ + O₂ → H₂O tepkimesini denkleştir.','2H₂ + O₂ → 2H₂O. H ve O atom sayıları korunur.','1. Dönem · 1. Yazılı'],
[10,'Mol','2 mol su kaç gramdır? H=1, O=16 al.','Suyun mol kütlesi 18 g/mol; 2×18=36 g.','1. Dönem · 1. Yazılı'],
[10,'Mol','3 mol CO₂ kaç tane molekül içerir?','3×6,02×10²³ = 1,806×10²⁴ molekül.','1. Dönem · 2. Yazılı'],
[10,'Karışımlar','Tuzlu suyu saf tuz ve suya ayırmak için yöntem öner.','Basit damıtma ile su toplanabilir, tuz kapta kalır.','2. Dönem · Genel Tekrar'],
[10,'Asit ve Baz','Asit ve bazın tepkimesine günlük yaşamdan örnek ver.','Mide asidine karşı uygun antiasit kullanımı nötralleşmeyle ilişkilidir.','2. Dönem · Genel Tekrar'],
[11,'Modern Atom','Orbital ile Bohr yörüngesi arasındaki farkı yaz.','Bohr modeli belirli yörüngeler kullanır; kuantum orbital elektronun bulunma olasılığıyla tanımlanan bölgedir.','1. Dönem · 1. Yazılı'],
[11,'Gazlar','Sıcaklık sabitken gazın basıncı iki katına çıkarsa hacim nasıl değişir?','Boyle yasasına göre P×V sabit; hacim yarıya iner.','1. Dönem · 1. Yazılı'],
[11,'Gazlar','2 mol ideal gazın P, V, T ilişkisini yaz.','PV=nRT; burada n=2 olduğundan PV=2RT.','1. Dönem · 2. Yazılı'],
[11,'Çözeltiler','0,5 mol NaCl içeren 2 L çözeltinin molaritesi kaçtır?','M=n/V=0,5/2=0,25 mol/L.','2. Dönem · Genel Tekrar'],
[11,'Enerji','Ekzotermik ve endotermik tepkimeleri ΔH işaretine göre karşılaştır.','Ekzotermik ısı verir, ΔH<0; endotermik ısı alır, ΔH>0.','2. Dönem · Genel Tekrar'],
[11,'Denge','Dinamik kimyasal dengeyi tanımla.','Kapalı sistemde ileri ve geri tepkime hızları eşit olur; tepkimeler durmaz.','2. Dönem · Genel Tekrar'],
[12,'Elektrokimya','Galvanik hücrede anot ve katotta olan olayları yaz.','Anotta yükseltgenme, katotta indirgenme gerçekleşir. Elektron dış devrede anottan katoda akar.','1. Dönem · 1. Yazılı'],
[12,'Elektrokimya','Tuz köprüsü neden gereklidir?','İyon geçişiyle yük dengesini sağlar ve devrenin çalışmasını sürdürür.','1. Dönem · 1. Yazılı'],
[12,'Elektrokimya','Elektrolizin galvanik hücreden farkını yaz.','Galvanik hücre kendiliğinden tepkime ile elektrik üretir; elektrolizde dış elektrik enerjisi kullanılır.','1. Dönem · 1. Yazılı'],
[12,'Organik Kimya','Alkan ve alkenlerin bağ türlerini karşılaştır.','Alkanlarda C−C tek bağları; alkenlerde en az bir C=C çift bağı bulunur.','1. Dönem · 2. Yazılı'],
[12,'Fonksiyonel Gruplar','Alkol ve karboksilik asidin fonksiyonel gruplarını yaz.','Alkol: –OH; karboksilik asit: –COOH.','2. Dönem · Genel Tekrar'],
[12,'Polimer','Monomer ile polimer arasındaki ilişkiyi örnekle açıkla.','Eten monomerlerinin polimerleşmesiyle polietilen oluşur.','2. Dönem · Genel Tekrar']

,[9, "Günlük Kimya", "Bulaşık deterjanını önerilenin üç katı kullanmak neden uygun değildir?", "Yüzeyde kalıntı bırakabilir, fazladan durulama gerektirir ve gereksiz ürün tüketimine yol açar.", "1. Dönem · 1. Yazılı"],
[9, "Günlük Kimya", "Gübre kullanımında etiketin önerdiği miktara neden uyulur?", "Bitkiye zarar verme ve çevreyi kirletme riskini azaltmak için.", "1. Dönem · 1. Yazılı"],
[9, "Günlük Kimya", "Aşındırıcı uyarısı olan maddeyle çalışırken iki önlem yaz.", "Etikete uygun eldiven/gözlük kullanmak ve ürünü başka kimyasallarla karıştırmamak.", "1. Dönem · 1. Yazılı"],
[9, "Atom Modelleri", "Thomson modelinden Rutherford modeline geçişte hangi deneysel bulgu etkili oldu?", "Altın levha deneyinde alfa parçacıklarının çoğunun geçmesi ve azının büyük sapma göstermesi, çekirdekli atom modelini destekledi.", "1. Dönem · 1. Yazılı"],
[9, "Atom Modelleri", "Atom modellerinin değişmesi bilimin hangi özelliğine örnektir?", "Bilimsel bilgi yeni kanıtlarla değişip gelişebilir.", "1. Dönem · 1. Yazılı"],
[9, "Atom Altı", "17 proton ve 18 nötron içeren atomun atom ve kütle numaralarını bul.", "Atom numarası Z=17, kütle numarası A=17+18=35.", "1. Dönem · 1. Yazılı"],
[9, "Atom Altı", "Klor-35 ve klor-37 atomlarını proton ve nötron bakımından karşılaştır.", "İkisinin de 17 protonu vardır. Klor-35’te 18, klor-37’de 20 nötron bulunur.", "1. Dönem · 1. Yazılı"],
[9, "Atom Altı", "Elektronun kütlesi neden atom kütlesi hesabında çoğunlukla ihmal edilir?", "Elektronun kütlesi proton ve nötrona göre yaklaşık 1836 kat küçüktür.", "1. Dönem · 1. Yazılı"],
[9, "Orbitaller", "2pₓ, 2pᵧ ve 2p𝓏 orbitallerinin enerjilerini karşılaştır.", "Aynı alt kabukta bulundukları için çok elektronlu atomda eş enerjilidirler; yönelimleri farklıdır.", "1. Dönem · 1. Yazılı"],
[9, "Elektron Yerleşimi", "Azot atomunun 2p³ elektronlarını kutularla göster.", "Üç eş enerjili 2p orbitalinin her birinde aynı yönde birer elektron bulunur: [↑][↑][↑].", "1. Dönem · 1. Yazılı"],
[9, "Elektron Yerleşimi", "Fosfor (Z=15) için elektron dizilimini yaz.", "1s² 2s² 2p⁶ 3s² 3p³.", "1. Dönem · 1. Yazılı"],
[9, "Elektron Yerleşimi", "Klor (Z=17) için 3p kutu şemasını göster.", "3p⁵: [↑↓][↑↓][↑].", "1. Dönem · 1. Yazılı"],
[9, "Periyodik Sistem", "3. periyotta bulunan Na ve Cl atomlarını atom yarıçapına göre karşılaştır.", "Na atomunun yarıçapı genellikle Cl’den büyüktür; aynı periyotta soldan sağa etkin çekirdek çekimi artar.", "1. Dönem · 2. Yazılı"],
[9, "Bağlar", "NaCl ile H₂ bağını elektron alışverişi/ortaklaşması bakımından açıkla.", "NaCl zıt yüklü iyonların çekimine dayalı iyonik bağ; H₂ elektron ortaklaşmasına dayalı kovalent bağ içerir.", "2. Dönem · Genel Tekrar"],
[9, "Asit ve Baz", "25 °C’de pH 5 ve pH 10 çözeltilerini sınıflandır.", "pH 5 asidik, pH 10 baziktir.", "2. Dönem · Genel Tekrar"],
[10, "Kimyasal Değişim", "Demirin paslanması ile buzun erimesinin farkını yaz.", "Paslanma kimyasal, erime fiziksel değişimdir; erimede suyun kimyasal yapısı değişmez.", "1. Dönem · 1. Yazılı"],
[10, "Kimyasal Değişim", "Kapalı kapta tepkime öncesi 18 g madde varsa ürünlerin toplam kütlesi?", "18 gramdır. Kütlenin korunumu geçerlidir.", "1. Dönem · 1. Yazılı"],
[10, "Tepkime Türleri", "2Mg + O₂ → 2MgO tepkimesinin türünü yaz.", "Birleşme tepkimesi; aynı zamanda magnezyumun oksijenle yanmasıdır.", "1. Dönem · 1. Yazılı"],
[10, "Mol", "0,5 mol H₂O kaç gramdır? H=1, O=16.", "M(H₂O)=18 g/mol; 0,5×18=9 g.", "1. Dönem · 1. Yazılı"],
[10, "Kimyasal Hesap", "2H₂ + O₂ → 2H₂O tepkimesinde 3 mol O₂ kaç mol H₂O verir?", "3×2=6 mol H₂O (yeterli H₂ varsa).", "1. Dönem · 1. Yazılı"],
[10, "Kimyasal Hesap", "Teorik 40 g üründen 30 g elde edilirse yüzde verim kaçtır?", "30/40×100= %75.", "1. Dönem · 2. Yazılı"],
[10, "Mol", "1,204×10²⁴ H₂ molekülü yaklaşık kaç moldür?", "Avogadro sayısı 6,02×10²³ alınırsa 2 moldür.", "1. Dönem · 2. Yazılı"],
[10, "Karışımlar", "Şekerli su ve kumlu suyu homojenlik açısından karşılaştır.", "Şekerli su homojen çözeltidir; kumlu su heterojen karışımdır.", "2. Dönem · Genel Tekrar"],
[10, "Karışımlar", "Tuzlu sudan hem tuzu hem suyu geri kazanmak için yöntem öner.", "Damıtmayla su yoğunlaştırılıp toplanır; tuz kapta kalır.", "2. Dönem · Genel Tekrar"],
[10, "Asit ve Baz", "HCl ile NaOH nötralleşmesini denklemle yaz.", "HCl + NaOH → NaCl + H₂O.", "2. Dönem · Genel Tekrar"],
[11, "Modern Atom", "Bohr yörüngesi ile orbital kavramı arasındaki temel farkı yaz.", "Yörünge belirli bir yol gibi düşünülür; orbital bulunma olasılığını temsil eden uzay bölgesidir.", "1. Dönem · 1. Yazılı"],
[11, "Modern Atom", "n=3, l=1 için hangi alt kabuk söz konusudur?", "3p alt kabuğudur.", "1. Dönem · 1. Yazılı"],
[11, "Gazlar", "4 L ideal gazın sıcaklığı sabitken basınç iki katına çıkarılırsa V kaç L?", "Boyle yasasına göre 2 L olur.", "1. Dönem · 1. Yazılı"],
[11, "Gazlar", "Gaz yasalarında neden Kelvin sıcaklığı kullanılır?", "Gaz hacmi/basıncı ile doğru orantı mutlak sıcaklık üzerinden kurulur; Celsius oran hesaplarında uygun değildir.", "1. Dönem · 1. Yazılı"],
[11, "Gazlar", "Sabit basınçta 300 K ve 2 L olan gaz 450 K’de kaç L olur?", "V₂=2×450/300=3 L.", "1. Dönem · 2. Yazılı"],
[11, "Çözeltiler", "0,2 mol çözünen 500 mL çözeltide kaç M olur?", "500 mL=0,5 L; M=0,2/0,5=0,4 M.", "1. Dönem · 2. Yazılı"],
[11, "Çözeltiler", "1 M, 100 mL çözeltinin hacmi 200 mL’ye seyreltilirse yeni derişim?", "M₁V₁=M₂V₂ ⇒ M₂=0,5 M.", "2. Dönem · Genel Tekrar"],
[11, "Enerji", "ΔH=-80 kJ olan tepkime ısı alışverişi bakımından nasıldır?", "Ekzotermiktir; ısı açığa çıkarır.", "2. Dönem · Genel Tekrar"],
[11, "Hız", "Bir katının yüzey alanını artırmak tepkime hızını neden artırabilir?", "Temas alanı büyüyerek etkili çarpışma olasılığını artırabilir.", "2. Dönem · Genel Tekrar"],
[11, "Denge", "Dengede tepkimeler durur mu? Açıkla.", "Hayır. İleri ve geri tepkime hızları eşittir; dinamik denge vardır.", "2. Dönem · Genel Tekrar"],
[12, "Elektrokimya", "Zn → Zn²⁺ + 2e⁻ yarı tepkimesinin türünü yaz.", "Yükseltgenme; çinko elektron verir.", "1. Dönem · 1. Yazılı"],
[12, "Elektrokimya", "Galvanik pilde anot ve katot olaylarını yaz.", "Anotta yükseltgenme, katotta indirgenme gerçekleşir.", "1. Dönem · 1. Yazılı"],
[12, "Elektrokimya", "Tuz köprüsünün iki görevi nedir?", "İyonların yer değiştirmesini sağlayarak yük dengesini sürdürür; devrenin çalışmasını destekler.", "1. Dönem · 1. Yazılı"],
[12, "Elektrokimya", "E°katot=+0,34 V, E°anot=−0,76 V ise E°pil kaç V?", "E°pil=0,34−(−0,76)=1,10 V.", "1. Dönem · 1. Yazılı"],
[12, "Elektrokimya", "Galvanik pil ile elektroliz hücresinin enerji dönüşümlerini yaz.", "Galvanik: kimyasal→elektrik; elektroliz: elektrik→kimyasal.", "1. Dönem · 1. Yazılı"],
[12, "Organik Kimya", "CH₃−CH₂−CH₃ adını yaz.", "Propan.", "1. Dönem · 2. Yazılı"],
[12, "Organik Kimya", "Alkan ile alkeni C−C bağlarına göre karşılaştır.", "Alkanlarda yalnız tek C−C bağları; alkenlerde en az bir C=C bağı vardır.", "1. Dönem · 2. Yazılı"],
[12, "Fonksiyonel Gruplar", "CH₃COOH ile CH₃OH fonksiyonel gruplarını yaz.", "CH₃COOH karboksilik asit (−COOH), CH₃OH alkol (−OH) grubuna sahiptir.", "2. Dönem · Genel Tekrar"],
[12, "Polimer", "Etenin polimerleşmesiyle oluşan maddenin adı nedir?", "Polietilen (PE).", "2. Dönem · Genel Tekrar"],
[12, "Enerji ve Çevre", "Çevreyi korumak için polimer kullanımında iki yaklaşım yaz.", "Gereksiz tüketimi azaltmak, uygun malzemeleri yeniden kullanmak/geri dönüştürmek.", "2. Dönem · Genel Tekrar"]
];
const ANNOUNCEMENT='https://ogm.meb.gov.tr/www/9-10-ve-11-siniflara-yonelik-1-donem-1-yazili-ornek-sorulari-yayimlandi/icerik/2666/tr';
const SOURCES={
9:[['MEB OGM · 9. sınıf yazılı hazırlığı','https://ogmmateryal.eba.gov.tr/yaziliya-hazirlaniyorum','Resmî özgün sınav soruları ve PDF’ler'],['9. sınıf konuları · OGM','https://ogmmateryal.eba.gov.tr/dersler-cepte?ders=Kimya&sinif=9','Konu fasikülleri ve ders içeriği']],
10:[['MEB OGM · 10. sınıf yazılı hazırlığı','https://ogmmateryal.eba.gov.tr/yaziliya-hazirlaniyorum','Resmî yazılı PDF’leri'],['10. sınıf konuları · OGM','https://ogmmateryal.eba.gov.tr/dersler-cepte?ders=Kimya&sinif=10','Kimyasal değişim ve mol başta olmak üzere konular']],
11:[['MEB OGM · 11. sınıf yazılı hazırlığı','https://ogmmateryal.eba.gov.tr/yaziliya-hazirlaniyorum','Resmî yazılı PDF’leri'],['11. sınıf konuları · OGM','https://ogmmateryal.eba.gov.tr/dersler-cepte?ders=Kimya&sinif=11','Gazlar, modern atom, denge ve çözeltiler']],
12:[['12. sınıf konuları · OGM','https://ogmmateryal.eba.gov.tr/dersler-cepte?ders=Kimya&sinif=12','Elektrokimya ve organik kimya fasikülleri'],['MEB OGM · yazılı merkezi','https://ogmmateryal.eba.gov.tr/yaziliya-hazirlaniyorum','Bu merkezde şu an 12. sınıf yazılı seti gösterilmiyor.']]
};
function updateDash(){const x=$('kv23StatCount'),y=$('kv23StatSolved'),z=$('kv23StatAccuracy');if(x)x.textContent=qb.length+' soru';if(y)y.textContent=(practice.done||0)+' çözüm';if(z)z.textContent=(practice.done?Math.round(100*(practice.right||0)/practice.done):0)+'% doğru';const w=$('kv23WrongCount');if(w)w.textContent=practice.wrong.length+' yanlış tekrar';}
const EXAM_TOPICS={
9:{d1y1:['Günlük Kimya','Atom Modelleri','Atom Altı','Orbitaller','Elektron Yerleşimi'],d1y2:['Elektron Yerleşimi','Orbitaller','Periyodik Sistem','Bağlar'],d2y1:['Periyodik Sistem','Bağlar','Asit ve Baz'],d2y2:['Bağlar','Asit ve Baz','Günlük Kimya']},
10:{d1y1:['Kimyasal Değişim','Tepkime Türleri','Mol','Kimyasal Hesap'],d1y2:['Mol','Kimyasal Hesap','Karışımlar'],d2y1:['Karışımlar','Asit ve Baz'],d2y2:['Kimyasal Hesap','Mol','Asit ve Baz']},
11:{d1y1:['Modern Atom','Gazlar'],d1y2:['Gazlar','Çözeltiler'],d2y1:['Enerji','Hız','Denge'],d2y2:['Çözeltiler','Denge','Hız']},
12:{d1y1:['Elektrokimya'],d1y2:['Elektrokimya','Organik Kimya'],d2y1:['Organik Kimya','Fonksiyonel Gruplar'],d2y2:['Polimer','Fonksiyonel Gruplar','Enerji ve Çevre']}
};
function examPool(){const allowed=exam==='all'?null:(EXAM_TOPICS[grade]||{})[exam];return qb.filter(x=>x.grade===grade&&(!allowed||allowed.includes(x.topic)))}
function orderedQuestions(){let arr=examPool().filter(x=>topic==='all'||x.topic===topic);if(wrongOnly)arr=arr.filter(x=>practice.wrong.includes(qb.indexOf(x)));for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function fillTopics(){const s=$('kv23Topic');if(!s)return;const ts=[...new Set(examPool().map(x=>x.topic))].sort((a,b)=>a.localeCompare(b,'tr'));s.replaceChildren();for(const t of ['all',...ts]){const o=CE('option','',t==='all'?'Tüm konular':t);o.value=t;s.append(o)}if(ts.includes(topic))s.value=topic;else {topic='all';s.value='all'}updateCount()}
function updateCount(){const d=$('kv23TopicInfo');if(d){const n=examPool().filter(x=>topic==='all'||x.topic===topic).length;d.textContent=`${grade}. sınıf · ${n} kısa soru · sınav dönemi konu seçimi örnek çalışmadır, resmî senaryo değildir · Giriş yapan kullanıcıların yanıtları sunucuda doğrulanıp lig puanına eklenir.`}updateDash()}
function setMode(next){mode=next;for(const b of document.querySelectorAll('#kv23Modes button'))b.setAttribute('aria-selected',String(b.dataset.mode===next));
 $('kv23Quick').hidden=next!=='quick'&&next!=='wrong';$('kv23Written').hidden=next!=='written';$('kv23Sources').hidden=next!=='sources';
 wrongOnly=next==='wrong';if(next==='written')renderWritten();if(next==='sources')renderSources();if(next==='wrong'){topic='all';fillTopics();startQuiz()}if(next==='quick'){if(!session.length)showStart()}}
function showStart(){session=[];index=0;score=0;answered=false;const x=$('kv23Quiz');if(!x)return;x.replaceChildren();const h=CE('h2','','Hazırsan kısa bir tur yapalım');const p=CE('p','','Sorular kısa, açıklamalar anında. Yanlışları daha sonra tekrar çözebilirsin.');const b=CE('button','btn','Testi başlat →');b.onclick=startQuiz;x.append(h,p,b)}
function startQuiz(){grade=Number($('kv23Grade').value);topic=$('kv23Topic').value;total=Number($('kv23Count').value)||10;session=orderedQuestions().slice(0,total);index=0;score=0;answered=false;kv44QuizAnswers=[];if(!session.length){$('kv23Quiz').replaceChildren(CE('div','kv23-empty',wrongOnly?'Yanlış defterin boş. Önce kısa test çöz!':'Bu konuda henüz soru yok.'));return}showQuestion()}
function showQuestion(){
 const box=$('kv23Quiz');if(!box||index>=session.length){finishQuiz();return}
 box.replaceChildren();answered=false;const item=session[index];
 const head=CE('div','kv33-question-head');
 head.append(CE('span','kv33-chip',grade+'. sınıf'),CE('span','kv33-chip',item.topic),CE('span','kv33-chip',`${index+1} / ${session.length}`));
 const status=CE('span','kv33-qscore',`${score} doğru`);head.append(status);box.append(head);
 const title=CE('h2','kv33-question-title',item.q);box.append(title);
 const progress=CE('div','kv23-quiz-progress');progress.append(CE('span'));progress.firstChild.style.width=`${index/session.length*100}%`;box.append(progress);
 const choiceRoot=CE('div','kv33-choice-list');
 item.a.forEach((opt,i)=>{const b=CE('button','kv33-choice');b.type='button';b.append(CE('span','kv33-choice-letter',String.fromCharCode(65+i)),CE('span','kv33-choice-text',opt));b.onclick=()=>answer(i,choiceRoot);choiceRoot.append(b)});
 box.append(choiceRoot);window.KV44?.prepare(grade,item.topic,item.q);
 const bottom=CE('div','kv23-quiz-bottom');bottom.append(CE('small','','Bir seçenek seç · açıklamalı çözüm hemen gösterilir'));
 const skip=CE('button','btn ghost small','Soruyu geç');skip.onclick=()=>{if(!answered){answered=true;practice.done=(practice.done||0)+1;practice.wrong=[...new Set([...practice.wrong,qb.indexOf(item)])].slice(-500);save(STORE,practice);kv44QuizAnswers.push({topic:item.topic,question:item.q,correct:false,chosen:'Boş bırakıldı',expected:item.a[item.correct],explanation:item.why||''});window.KV44?.submit(grade,item.topic,item.q,'__BOŞ__',null)}index++;showQuestion()};bottom.append(skip);box.append(bottom)
}
function answer(choice,choices){
 if(answered)return;answered=true;const item=session[index],isRight=choice===item.correct;kv44QuizAnswers.push({topic:item.topic,question:item.q,correct:isRight,chosen:item.a[choice],expected:item.a[item.correct],explanation:item.why||''});
 if(isRight)score++;practice.done=(practice.done||0)+1;if(isRight)practice.right=(practice.right||0)+1;const id=qb.indexOf(item);
 if(isRight)practice.wrong=practice.wrong.filter(x=>x!==id);else practice.wrong=[...new Set([...practice.wrong,id])].slice(-500);
 practice.recent=[...practice.recent.slice(-39),{id,correct:isRight,date:Date.now()}];save(STORE,practice);updateDash();
 for(let i=0;i<choices.children.length;i++){const b=choices.children[i];b.disabled=true;if(i===item.correct)b.classList.add('kv33-correct');else if(i===choice)b.classList.add('kv33-incorrect')}
 const box=$('kv23Quiz');const feedback=CE('section','kv33-solution '+(isRight?'kv33-solution-ok':'kv33-solution-no'));
 feedback.setAttribute('aria-live','polite');
 const h=CE('h3','',isRight?'Doğru bildin!':'Bu soruyu birlikte çözelim');feedback.append(h);
 const yours=CE('p','',`Senin yanıtın: ${String.fromCharCode(65+choice)} · ${item.a[choice]}`);
 const correct=CE('p','',`Doğru yanıt: ${String.fromCharCode(65+item.correct)} · ${item.a[item.correct]}`);correct.className='kv33-solution-key';
 const why=CE('div','kv33-solution-reason');why.append(CE('strong','','Neden?'),CE('p','',item.why));
 feedback.append(yours,correct,why);box.append(feedback);
 const liveXP=CE('p','kv44-xp-feedback','Lig puanı hesaplanıyor…');feedback.append(liveXP);
 window.KV44?.submit(grade,item.topic,item.q,item.a[choice],liveXP);
 const bottom=box.querySelector('.kv23-quiz-bottom');bottom.replaceChildren(CE('span','',`${score} doğru · ${index+1} çözüldü`));
 const next=CE('button','btn small',index+1===session.length?'Sonucu gör':'Sonraki soru →');next.onclick=()=>{index++;showQuestion()};bottom.append(next);next.focus({preventScroll:true});
}
function finishQuiz(){const box=$('kv23Quiz');box.replaceChildren();box.append(CE('div','kv23-kicker','TUR TAMAMLANDI'),CE('h2','',`${score} / ${session.length} doğru`),CE('p','',`Başarı oranı: %${Math.round(100*score/session.length)}. Yanlışlarını tekrar bölümünde çözebilirsin.`));const r=CE('div','kv23-quiz-bottom');const again=CE('button','btn','Yeni tur');again.onclick=startQuiz;const wrong=CE('button','btn alt','Yanlışları tekrar et');wrong.onclick=()=>setMode('wrong');r.append(again,wrong);box.append(r);window.KV44?.mastery(box,kv44QuizAnswers,grade);updateDash()}
function renderWritten(){const root=$('kv23WritingList');root.replaceChildren();let shown=0;for(const [g,t,p,a,examLabel] of WRITTEN.filter(x=>x[0]===grade)){
const isFirst=examLabel.includes('1. Dönem · 1. Yazılı'),isSecond=examLabel.includes('1. Dönem · 2. Yazılı'),isLast=examLabel.includes('2. Dönem');
if(exam!=='all' && !((exam==='d1y1'&&isFirst)||(exam==='d1y2'&&isSecond)||(exam.startsWith('d2')&&isLast)))continue;
shown++;
 const item=CE('article','kv23-written-item');item.append(CE('span','kv23-kicker',examLabel+' · '+t),CE('h3','',p));const field=CE('textarea');field.placeholder='Cevabını buraya yaz. Kendin değerlendirmek için örnek yanıtı açabilirsin.';field.setAttribute('aria-label',p);item.append(field);
 const btn=CE('button','btn alt small','Örnek yanıtı göster');const rubric=CE('div','kv23-rubric',a);rubric.hidden=true;btn.onclick=()=>{rubric.hidden=!rubric.hidden;btn.textContent=rubric.hidden?'Örnek yanıtı göster':'Örnek yanıtı gizle'};item.append(btn,rubric);root.append(item)}
 if(!shown)root.append(CE('p','kv23-subnote','Bu dönem için özgün açık uçlu çalışma henüz yok. “Tüm yıl” seçeneğinde diğer soruları görebilirsin.'));const n=$('kv23WrittenInfo');if(n)n.textContent=`${grade}. sınıf · ${shown} özgün açık uçlu prova · çalışma dönemi konu dağılımı öneridir, resmî senaryo değildir · otomatik notlandırma yok.`}
function renderSources(){const x=$('kv23SourceList');x.replaceChildren();for(const [title,url,desc] of [...(grade<=11?[['MEB OGM · 2026 resmî 1. dönem 1. yazılı duyurusu',ANNOUNCEMENT,'9, 10 ve 11. sınıf için güncel resmî kaynak duyurusu']]:[]),...SOURCES[grade]]){const card=CE('article','kv23-source');card.append(CE('h3','',title),CE('p','',desc));const a=CE('a','', 'Kaynağı aç');a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(a);x.append(card)}const notice=CE('p','kv23-subnote','Bu bölümdeki MEB bağlantıları resmî kaynaklara gider. KimyaVerse mini testleri ve açık uçlu soruları özgündür; MEB sınavı olarak sunulmaz.');x.append(notice)}
function setGrade(v){grade=Number(v);topic='all';fillTopics();if(mode==='written')renderWritten();else if(mode==='sources')renderSources();else if(mode==='wrong')startQuiz();else showStart()}
window.kv23ReturnHome=function(){setMode("quick");showStart()};
function initPractice(){if(!$('kv23-practice'))return;grade=Number(window.state?.grade||9);if(![9,10,11,12].includes(grade))grade=9;$('kv23Grade').value=String(grade);$('kv23Grade').onchange=e=>setGrade(e.target.value);$('kv23Exam').onchange=e=>{exam=e.target.value;topic='all';fillTopics();if(mode==='written')renderWritten();else if(mode==='sources')renderSources();else showStart()};$('kv23Topic').onchange=e=>{topic=e.target.value;updateCount();showStart()};$('kv23Count').onchange=e=>{total=Number(e.target.value);showStart()};$('kv23Start').onclick=()=>{setMode('quick');startQuiz()};for(const b of document.querySelectorAll('#kv23Modes button'))b.onclick=()=>setMode(b.dataset.mode);fillTopics();setMode('quick');showStart();updateDash()}
// Snap-scrolling micro lessons. Embedded third-party videos are user-provided, not copied.
const LESSONS=[
['9','Elektronlar nerede?','Çekirdeğin çevresindeki orbitallerde bulunma olasılıklarıyla açıklanır.','⚛','Atom Altı'],
['9','Atomun kimliği','Bir elementin kimliği proton sayısıyla belirlenir.','11','Atom Altı'],
['9','Hund kuralı','Eş enerjili orbitaller önce tek tek elektron alır.','↑','Elektron Yerleşimi'],
['9','pH kaç olursa baz?','25 °C’de pH 7’den büyükse çözelti baziktir.','9','Asit ve Baz'],
['10','1 mol ne kadar?','Yaklaşık 6,02 × 10²³ taneciktir.','Nₐ','Mol'],
['10','Denklemi dengele','Her elementin atom sayısı giren ve ürünlerde eşit olmalı.','H₂','Kimyasal Hesap'],
['10','Fiziksel mi kimyasal mı?','Buzun erimesi fiziksel, paslanma kimyasal değişimdir.','⇌','Kimyasal Değişim'],
['10','Homojen karışım','Çözelti her yerinde aynı bileşime sahiptir.','○','Karışımlar'],
['11','Gazlar sıkışır mı?','Sabit sıcaklıkta basınç 2 katına çıkarsa hacim yarıya iner.','PV','Gazlar'],
['11','Molarite formülü','M = çözünen molü / çözeltinin litre cinsinden hacmi.','M','Çözeltiler'],
['11','Dinamik denge','İleri ve geri tepkime hızları eşit olur; tepkimeler durmaz.','⇄','Denge'],
['11','Katalizör ne yapar?','Daha düşük etkinleşme enerjili yol sağlayarak hızı artırır.','Ea','Hız'],
['12','Anotta ne olur?','Her zaman yükseltgenme gerçekleşir.','e⁻','Elektrokimya'],
['12','Alkanların formülü','Açık zincirli alkanlarda CₙH₂ₙ₊₂ kullanılır.','C','Organik Kimya'],
['12','Ester nasıl oluşur?','Karboksilik asit ve alkol uygun koşullarda esterleşebilir.','COO','Fonksiyonel Gruplar'],
['12','Monomerden polimere','Çok sayıda monomerin birleşmesiyle polimer oluşur.','∞','Polimer']
];
// Creator-owned educational videos remain on YouTube; only their official embeds are loaded after a click.
const FEATURED_VIDEOS=[
 {id:'featured-orbitals',videoId:'nboi3qfjBNY',title:'Orbitaller ve elektron dizilimi',detail:'KİMYA GARANTİ · Ersen Elgün · 9. sınıf kimya konu anlatımı',grade:'9',art:'▶',provider:'YouTube · KİMYA GARANTİ'},
 {id:'featured-written',videoId:'c0jxo4l7ltQ',title:'9. sınıf yazılıya hazırlık',detail:'Eminyum Kimya · Günlük yaşamdan orbitallere konu tekrarı',grade:'9',art:'▶',provider:'YouTube · Eminyum Kimya'}
];
const SHARED_VIDEOS=[{"id":"shared-yt-3T5TPLvSghU","platform":"youtube","videoId":"3T5TPLvSghU","original":"https://www.youtube.com/watch?v=3T5TPLvSghU","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-131p6welB4I","platform":"youtube","videoId":"131p6welB4I","original":"https://www.youtube.com/watch?v=131p6welB4I","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-evblRdleI6Q","platform":"youtube","videoId":"evblRdleI6Q","original":"https://www.youtube.com/watch?v=evblRdleI6Q","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-J0SbxKweVoM","platform":"youtube","videoId":"J0SbxKweVoM","original":"https://www.youtube.com/watch?v=J0SbxKweVoM","title":"Kırmızı lahanayla asit-baz testi","detail":"Kırmızı lahana özütüyle farklı maddelerin asitlik ve bazlık özellikleri gözleniyor.","topic":"Asit ve Baz","grade":"?","hashtags":["#Kimya","#AsitBaz","#KırmızıLahana"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-QpJfUnZXABc","platform":"youtube","videoId":"QpJfUnZXABc","original":"https://www.youtube.com/watch?v=QpJfUnZXABc","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-0TelmdxcjE4","platform":"youtube","videoId":"0TelmdxcjE4","original":"https://www.youtube.com/watch?v=0TelmdxcjE4","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-Lx8JAYv61L4","platform":"youtube","videoId":"Lx8JAYv61L4","original":"https://www.youtube.com/watch?v=Lx8JAYv61L4","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-Tq1KBulaMAM","platform":"youtube","videoId":"Tq1KBulaMAM","original":"https://www.youtube.com/watch?v=Tq1KBulaMAM","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-btcbZbLAQ3Q","platform":"youtube","videoId":"btcbZbLAQ3Q","original":"https://www.youtube.com/watch?v=btcbZbLAQ3Q","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-4ObjzjhHvdw","platform":"youtube","videoId":"4ObjzjhHvdw","original":"https://www.youtube.com/watch?v=4ObjzjhHvdw","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-w_PRp-2fC_g","platform":"youtube","videoId":"w_PRp-2fC_g","original":"https://www.youtube.com/watch?v=w_PRp-2fC_g","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-w-DrKb4dxOs","platform":"youtube","videoId":"w-DrKb4dxOs","original":"https://www.youtube.com/watch?v=w-DrKb4dxOs","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-cIH1-GajljE","platform":"youtube","videoId":"cIH1-GajljE","original":"https://www.youtube.com/watch?v=cIH1-GajljE","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-40HyA0fNf6M","platform":"youtube","videoId":"40HyA0fNf6M","original":"https://www.youtube.com/watch?v=40HyA0fNf6M","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-m3l2fqiq7Ec","platform":"youtube","videoId":"m3l2fqiq7Ec","original":"https://www.youtube.com/watch?v=m3l2fqiq7Ec","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-trXOmjew80Y","platform":"youtube","videoId":"trXOmjew80Y","original":"https://www.youtube.com/watch?v=trXOmjew80Y","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"},{"id":"shared-yt-7CNqIdlnDRw","platform":"youtube","videoId":"7CNqIdlnDRw","original":"https://www.youtube.com/watch?v=7CNqIdlnDRw","title":"Kimya videosu","detail":"Paylaşılan YouTube videosu; konu ve sınıf bilgileri henüz doğrulanmadı.","topic":"Konu belirlenecek","grade":"?","hashtags":["#Kimya","#KimyaKaydir"],"provider":"YouTube","art":"▶"}];
function videoId(url){try{const u=new URL(url);const host=u.hostname.toLowerCase();if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtu.be','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host))return null;const t=host.includes('youtu.be')?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})/)?.[1];return /^[A-Za-z0-9_-]{11}$/.test(t||'')?t:null}catch{return null}}
function toggleList(key,id){const list=feed[key];if(list.includes(id))feed[key]=list.filter(x=>x!==id);else feed[key].push(id);save(FEED_STORE,feed);renderFeed()}
function videoLinkData(url){try{const u=new URL(url);const host=u.hostname.toLowerCase();const yt=videoId(url);if(yt)return {platform:'youtube',videoId:yt,original:'https://www.youtube.com/shorts/'+yt};if(['instagram.com','www.instagram.com'].includes(host)){const m=u.pathname.match(/^\/reel\/([\w-]+)\/?$/);if(m)return {platform:'instagram',reelId:m[1],original:'https://www.instagram.com/reel/'+m[1]+'/'};}return null}catch{return null}}
function renderFeed(){
 const root=$('kv23ReelFeed');if(!root)return;
 const oldIndex=Number(root.dataset.active||0);
 root.replaceChildren();
 const items=[...SHARED_VIDEOS,...feed.custom.map(x=>({...x,id:'vid-'+(x.videoId||x.reelId)}))];
 if(kv49Order.length!==items.length||items.some(x=>!kv49Order.includes(x.id)))kv49ShuffleFeed();
 const positions=new Map(kv49Order.map((id,i)=>[id,i]));
 items.sort((a,b)=>(positions.get(a.id)??Infinity)-(positions.get(b.id)??Infinity));
 const filtered=items.filter(item=>{if(savedOnly&&!feed.saved.includes(item.id))return false;if(feedGrade!=='all'&&String(item.grade)!==feedGrade)return false;if(feedSource!=='all'&&item.platform!==feedSource)return false;return true});
 const count=$('kv24FeedCount');if(count)count.textContent=filtered.length+' video';
 if(!filtered.length){root.append(CE('div','kv23-empty','Bu bölümde video yok.'));root.dataset.active='0';return}
 filtered.forEach((item,i)=>{
  const isIG=item.platform==='instagram';const article=CE('article','kv23-reel kv25-short');article.dataset.index=i;article.dataset.itemId=item.id;
  const stage=CE('div','kv25-stage');const player=CE('div','kv25-player');stage.append(player);
  const iframe=CE('iframe');iframe.title=item.title||'Kimya videosu';iframe.loading=i<2?'eager':'lazy';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen; accelerometer; gyroscope';iframe.allowFullscreen=true;
  iframe.dataset.videoSrc=isIG?'https://www.instagram.com/reel/'+encodeURIComponent(item.reelId)+'/embed/':'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(item.videoId)+'?playsinline=1&autoplay=1&mute=1&loop=1&playlist='+encodeURIComponent(item.videoId)+'&controls=0&rel=0&enablejsapi=1';
  player.append(iframe);
  if(isIG){
   iframe.hidden=true;
   const choice=CE('div','kv-instagram-choice');
   const direct=CE('a','btn','Instagram’da izle ↗');
   direct.href='https://www.instagram.com/reel/'+encodeURIComponent(item.reelId)+'/';
   direct.target='_blank';
   direct.rel='noopener noreferrer';
   const embed=CE('button','btn ghost','Burada oynatmayı dene');
   embed.type='button';
   embed.onclick=()=>{
    iframe.hidden=false;
    iframe.src=iframe.dataset.videoSrc;
    choice.hidden=true;
   };
   choice.append(direct,embed);
   player.append(choice);
  }
  const overlay=CE('div','kv25-overlay');
  const meta=CE('div','kv25-meta');const topic=CE('strong','',item.title||item.topic||'Kimya');meta.append(topic);
  const tags=CE('div','kv25-hashtags');let labels=Array.isArray(item.hashtags)?item.hashtags.filter(x=>typeof x==='string'):[];
  if(!labels.length)labels=['#Kimya'];if(item.grade&&item.grade!=='?'&&!labels.some(x=>/Sinif|Sınıf/i.test(x)))labels.unshift('#'+item.grade+'Sinif');
  for(const tag of labels.slice(0,5))tags.append(CE('span','',tag));meta.append(tags);overlay.append(meta);
  const actions=CE('div','kv25-actions');const liked=feed.likes.includes(item.id),saved=feed.saved.includes(item.id);
  const like=CE('button',liked?'is-on':'',liked?'♥':'♡');like.type='button';like.title=liked?'Beğeniyi kaldır':'Beğen';like.setAttribute('aria-label',like.title);like.onclick=()=>toggleList('likes',item.id);
  const bookmark=CE('button',saved?'is-on':'',saved?'★':'☆');bookmark.type='button';bookmark.title=saved?'Kaydı kaldır':'Kaydet';bookmark.setAttribute('aria-label',bookmark.title);bookmark.onclick=()=>toggleList('saved',item.id);
  const link=CE('a','','↗');link.href=item.original||(isIG?'https://www.instagram.com/reel/'+item.reelId+'/':'https://www.youtube.com/shorts/'+item.videoId);link.target='_blank';link.rel='noopener noreferrer';link.title=isIG?'Instagram’da aç':'YouTube’da aç';link.setAttribute('aria-label',link.title);
  if(!isIG){
   const sound=CE('button','','♪');sound.type='button';sound.title='Sesi aç';sound.setAttribute('aria-label','Sesi aç');sound.classList.add('kv27-sound');
   sound.onclick=()=>{const frame=stage.querySelector('iframe');const unmute=stage.dataset.muted!=='false';stage.dataset.muted=unmute?'false':'true';
    if(frame?.contentWindow)frame.contentWindow.postMessage(JSON.stringify({event:'command',func:unmute?'unMute':'mute',args:[]}), 'https://www.youtube-nocookie.com');
    sound.textContent=unmute?'♫':'♪';sound.title=unmute?'Sesi kapat':'Sesi aç';sound.setAttribute('aria-label',sound.title)};
   actions.append(sound);
   stage.dataset.playing='true';stage.dataset.muted='true';
   const hint=CE('span','kv27-play-indicator','▶');hint.setAttribute('aria-hidden','true');stage.append(hint);
   stage.addEventListener('click',event=>{if(event.target.closest('button,a'))return;
    const frame=stage.querySelector('iframe');const shouldPlay=stage.dataset.playing!=='true';stage.dataset.playing=shouldPlay?'true':'false';
    if(frame?.contentWindow)frame.contentWindow.postMessage(JSON.stringify({event:'command',func:shouldPlay?'playVideo':'pauseVideo',args:[]}), 'https://www.youtube-nocookie.com');
    hint.classList.toggle('kv27-visible',!shouldPlay)});
  }
  actions.prepend(like,bookmark);actions.append(link);overlay.append(actions);stage.append(overlay);article.append(stage);root.append(article);
 });
 root.dataset.active=String(Math.min(oldIndex,filtered.length-1));root.scrollTop=Number(root.dataset.active)*root.clientHeight;
 const c=$('kv23SavedCount');if(c)c.textContent=feed.saved.length+' kayıt';
 // Yalnızca görünür videoyu yükle; sonraki videoya geçince eskisini durdur.
 if(window.kv25Observer)window.kv25Observer.disconnect();
 const loadVisible=()=>{const center=root.scrollTop+root.clientHeight/2;const active=Math.max(0,Math.min(root.children.length-1,Math.floor(center/Math.max(1,root.clientHeight))));root.dataset.active=String(active);
 const onReels=document.getElementById('kv23-reels')?.classList.contains('active');
 [...root.querySelectorAll('.kv25-short')].forEach((card,i)=>{const frame=card.querySelector('iframe');if(!frame)return;if(onReels&&i===active){if(!frame.hidden&&!frame.hasAttribute('src'))frame.src=frame.dataset.videoSrc}else if(frame.hasAttribute('src')){frame.removeAttribute('src')}})};
 root.onscroll=loadVisible;root.kv48UpdateVisible=loadVisible;loadVisible();
}
function initSavedFilter(){const head=$('kv23-reels')?.querySelector('.kv-feed-saved');if(!head||$('kv23SavedToggle'))return;
 const toggle=CE('button','btn alt small','Kaydedilenleri göster');toggle.id='kv23SavedToggle';toggle.type='button';toggle.setAttribute('aria-pressed','false');toggle.onclick=()=>{savedOnly=!savedOnly;updateSavedToggle();renderFeed()};head.append(toggle)
}
function updateSavedToggle(){const b=$('kv23SavedToggle');if(b){b.textContent=savedOnly?'Tüm akışa dön':'Kaydedilenleri göster';b.setAttribute('aria-pressed',String(savedOnly))}}
function initFeed(){const add=$('kv23AddVideo');if(!add)return;initSavedFilter();const gradeSelect=$('kv24FeedGrade'),sourceSelect=$('kv24FeedSource');if(gradeSelect)gradeSelect.onchange=()=>{feedGrade=gradeSelect.value;$('kv23ReelFeed').dataset.active='0';renderFeed()};if(sourceSelect)sourceSelect.onchange=()=>{feedSource=sourceSelect.value;$('kv23ReelFeed').dataset.active='0';renderFeed()};
 add.onclick=()=>{const input=$('kv23VideoLink');const raw=input.value.trim(),info=videoLinkData(raw);if(!info){$('kv23VideoStatus').textContent='Herkese açık Instagram Reels veya YouTube Shorts bağlantısı gir.';return}const id=info.videoId||info.reelId;if(SHARED_VIDEOS.some(x=>x.videoId===id||x.reelId===id)||FEATURED_VIDEOS.some(x=>x.videoId===id)||feed.custom.some(x=>x.videoId===id||x.reelId===id)){$('kv23VideoStatus').textContent='Bu video akışta zaten mevcut.';return}feed.custom.push({...info,title:(info.platform==='youtube'?'YouTube Shorts':'Instagram Reels')+' · yeni bağlantı',detail:'İçeriğin konusu ve sınıfı henüz doğrulanmadı.',topic:'Konu belirlenecek',grade:'?',hashtags:['#Kimya','#KonuBekliyor'],art:'▶'});feed.custom=feed.custom.slice(-100);save(FEED_STORE,feed);input.value='';$('kv23VideoStatus').textContent='Bağlantı yalnızca bu cihazdaki akışa eklendi; diğer ziyaretçilere otomatik yayınlanmaz.';savedOnly=false;feedGrade='all';feedSource='all';if(gradeSelect)gradeSelect.value='all';if(sourceSelect)sourceSelect.value='all';updateSavedToggle();$('kv23ReelFeed').dataset.active='0';renderFeed()};
 const root=$('kv23ReelFeed');root.addEventListener('scroll',()=>{const height=root.clientHeight||1;root.dataset.active=String(Math.round(root.scrollTop/height))},{passive:true});root.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();const next=Math.max(0,Math.min(root.children.length-1,Number(root.dataset.active||0)+(e.key==='ArrowDown'?1:-1)));root.children[next]?.scrollIntoView({behavior:'smooth',block:'nearest'});root.dataset.active=String(next)});root.kv49ShuffleOnEnter=()=>{kv49ShuffleFeed();root.dataset.active='0';renderFeed()};if($('kv23-reels').classList.contains('active'))renderFeed()}
// New podium for server-owned leaderboard. Never trust browser XP for online score.
function transformBoard(){const board=$('kv22OnlineBoard');if(!board)return;const rows=[...board.querySelectorAll(':scope > .kv22-online-row')];if(!rows.some(r=>r.querySelector('.kv22-rank-medal'))){if(board.childElementCount===0&&!board.querySelector('.kv23-podium')){const p=CE('div','kv23-podium');for(const rank of [1,2,3]){const slot=CE('div','kv23-podium-slot');slot.dataset.place=String(rank);slot.append(CE('div','kv23-cup',rank===1?'🏆':rank===2?'🥈':'🥉'),CE('div','kv23-rank',rank+'. sıra'),CE('span','kv23-playername','Henüz yarışmacı yok'),CE('div','kv23-points','—'));p.append(slot)}const other=CE('div','kv23-remaining');for(let rank=4;rank<=10;rank++){const slot=CE('div','kv36-rank-row');slot.append(CE('span','kv36-rank-number',rank+'.'),CE('span','kv36-rank-name','Henüz yarışmacı yok'),CE('span','kv36-rank-score','—'));other.append(slot)}board.append(p,CE('h3','kv23-other-title','4–10. sıralar'),other)}return;}
 const summary=board.querySelector('.kv22-online-summary');const note=board.querySelector('.kv22-online-note');const existing=rows.map(r=>{const link=r.querySelector('.kv22-player-link'),badge=r.querySelector('.kv22-rank-medal');return {rank:Number(badge?.textContent),link,points:r.querySelector('strong')?.textContent||'0 XP',source:r,name:link?.querySelector('span:nth-child(2)')?.textContent?.split(' · ')[0]||'Kaşif',cups:link?.querySelector('span:nth-child(2)')?.textContent?.split(' · ')[1]||'0 kupa'}});
 const podium=CE('div','kv23-podium');for(const rank of [1,2,3]){const person=existing.find(x=>x.rank===rank);const slot=CE('div','kv23-podium-slot');slot.dataset.place=String(rank);slot.append(CE('div','kv23-cup',rank===1?'🏆':rank===2?'🥈':'🥉'),CE('div','kv23-rank',rank+'. sıra'));const name=CE('span','kv23-playername',person?.name||'Henüz yarışmacı yok');if(person){name.tabIndex=0;name.dataset.kv57UserId=person.link.dataset.kv57UserId||''}slot.append(name,CE('div','kv23-points',person?.points||'—'),CE('small','kv23-cupcount',person?.cups||''));podium.append(slot)}
 const others=CE('div','kv23-remaining');for(let rank=4;rank<=10;rank++){const person=existing.find(x=>x.rank===rank);if(person){others.append(person.source)}else{const slot=CE('div','kv36-rank-row');slot.append(CE('span','kv36-rank-number',rank+'.'),CE('span','kv36-rank-name','Henüz yarışmacı yok'),CE('span','kv36-rank-score','—'));others.append(slot)}}
 for(const extra of existing.filter(x=>x.rank>10).sort((a,b)=>a.rank-b.rank))others.append(extra.source);
 board.replaceChildren();const week=CE('div','kv23-weekhead');week.append(CE('strong','','Haftalık şampiyonluk yarışı'));if(summary)week.append(summary);board.append(week,podium,CE('h3','kv23-other-title','Diğer yarışmacılar'),others);if(note)board.append(note);
}
function initPodium(){const root=$('kv22Online');if(!root)return;const board=$('kv22OnlineBoard'),q=$('kv22OnlineQuestion');if(board&&q&&board.nextSibling!==q)root.insertBefore(board,q);const panel=$('kv22Panel-lig');if(panel&&panel.firstElementChild!==root)panel.insertBefore(root,panel.firstElementChild);const h=$('kv22')?.querySelector('.sectionhead h1');if(h)h.textContent='KimyaVerse Ligi';const subtitle=$('kv22')?.querySelector('.sectionhead p');if(subtitle)subtitle.textContent='Çevrimiçi sıralama, haftalık kupa mücadelesi ve oyuncu profilleri.';const ver=$('kv22')?.querySelector('.sectionhead .pill');if(ver)ver.remove();let inTransform=false;const ob=new MutationObserver(()=>{if(inTransform)return;inTransform=true;try{transformBoard()}finally{inTransform=false}});ob.observe(board,{childList:true,subtree:false});transformBoard();}
// Academy compact explanations + one-click original short practice.
function enhanceLesson(){const article=$('lessonArticle');if(!article||article.querySelector('.kv23-lesson-actions'))return;
 const content=article.querySelector('#kv19LessonDetail')||article.querySelector('.lessoncopy')||article;
 const title=$('lessonTitle')?.textContent||'';
 const label=content.querySelector('.kv18-lesson-kicker')?.textContent||$('lessonGrade')?.textContent||String(grade);
 const currentGrade=Number(label.match(/(?:9|10|11|12)/)?.[0]||grade);
 const mapping={'Kimya Bilimi':'Günlük Kimya','Atom ve Periyodik Sistem':'Atom Altı','Kimyasal Türler Arası Etkileşimler':'Bağlar','Kimyasal Tepkimeler':'Tepkime Türleri','Mol Kavramı':'Mol','Modern Atom Teorisi':'Modern Atom','Kimya ve Elektrik':'Elektrokimya','Organik Bileşikler':'Organik Kimya','Gazlar':'Gazlar','Asitler ve Bazlar':'Asit ve Baz','Kimyasal Tepkimelerde Denge':'Denge'};
 const topics=[...new Set(qb.filter(x=>x.grade===currentGrade).map(x=>x.topic))];
 const target=mapping[title]||topics.find(t=>normalize(title).includes(normalize(t))||normalize(t).includes(normalize(title)))||topics[0]||'all';
 const count=qb.filter(x=>x.grade===currentGrade&&x.topic===target).length;
 const bar=CE('div','kv23-lesson-actions');const read=CE('button','btn alt small','Detaylı anlatımı göster');read.type='button';read.onclick=()=>{const short=article.classList.toggle('kv23-short');read.textContent=short?'Detaylı anlatımı göster':'Kısa özete dön'};
 const quiz=CE('button','btn small',count+' kısa soru çöz →');quiz.type='button';quiz.onclick=()=>{go('kv23-practice');$('kv23Grade').value=currentGrade;exam='all';$('kv23Exam').value='all';setGrade(currentGrade);topic=target;$('kv23Topic').value=topics.includes(target)?target:'all';updateCount();startQuiz()};bar.append(read,quiz);
 const note=CE('p','kv23-mini-line','Kısa özetle başla, ardından soru çöz. Tam konu anlatımı tek tık uzağında.');
 article.insertBefore(note,article.firstChild);article.insertBefore(bar,note.nextSibling);
 if(content.id==='kv19LessonDetail'){
   const tiles=[...content.querySelectorAll('.kv19-lesson-tile')];const summary=CE('div','kv23-lesson-summary');
   for(const tile of tiles.slice(0,3)){
     const p=tile.querySelector('p')?.textContent?.trim()||'';const sentence=p.split(/(?<=[.!?])\s+/u).filter(Boolean).slice(0,2).join(' ').slice(0,280);
     if(sentence)summary.append(CE('p','',sentence));
   }
   if(summary.children.length)content.insertBefore(summary,tiles[0]||content.firstChild);
 }
 article.classList.add('kv23-short');
}
// Navigation: five primary destinations + contextual more menu.
const NAV=[['home','Ana Sayfa'],['academy','Akademi'],['tests','Test Merkezi'],['kv22','Lig'],['kv23-reels','Kaydır']];
const MORE=[];
let go0;
function initNav(){const nav=document.querySelector('nav.mainnav');if(!nav)return;nav.replaceChildren();for(const [id,title] of NAV){const b=CE('button','',title);b.dataset.page=id;b.dataset.short=({'home':'Ana','academy':'Ders','kv23-practice':'Yazılı','kv22':'Lig','kv23-reels':'Kaydır'}[id]||title);b.setAttribute('aria-label',title);b.type='button';b.onclick=()=>go(id);nav.append(b)}
 const more=CE('div','kv23-more');const togg=CE('button','','Diğer ▾');togg.type='button';togg.setAttribute('aria-expanded','false');const list=CE('div','kv23-more-menu');list.hidden=true;
 for(const [id,title] of MORE){const b=CE('button','',title);b.type='button';b.onclick=()=>{list.hidden=true;togg.setAttribute('aria-expanded','false');go(id)};list.append(b)}togg.onclick=e=>{e.stopPropagation();list.hidden=!list.hidden;togg.setAttribute('aria-expanded',String(!list.hidden))};more.append(togg,list);nav.after(more);
 document.addEventListener('click',e=>{if(!more.contains(e.target)){list.hidden=true;togg.setAttribute('aria-expanded','false')}});
 const search=CE('button','kv23-search-button','⌕  Ara  Ctrl K');search.type='button';search.onclick=openSearch;more.before(search);
 go0=window.go;window.go=function(id){const out=go0(id);for(const b of nav.querySelectorAll('[data-page]'))b.classList.toggle('active',b.dataset.page===id);
 if(id==='lesson')setTimeout(enhanceLesson,0);
 if(id==='models'){setTimeout(resize3D,90);setTimeout(resize3D,320)}
 if(id==='bot'){setTimeout(drawChats,30)}
 if(id==='kv22'){setTimeout(()=>{if($('kv22Tab-lig'))$('kv22Tab-lig').click();transformBoard()},40)}
 return out};nav.querySelector('[data-page="home"]').classList.add('active');
}
function resize3D(){try{if(typeof fitModel==='function')fitModel();const c=$('modelCanvas');if(c?.width===0&&$('models')?.classList.contains('active'))setTimeout(()=>{if(typeof fitModel==='function')fitModel()},200)}catch(e){console.warn('3D yenileme',e)}}
function init3D(){const stage=$('kv22ModelStage');if(!stage)return;if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>{if($('models')?.classList.contains('active'))resize3D()});ro.observe(stage)}window.addEventListener('orientationchange',()=>setTimeout(resize3D,250));window.addEventListener('resize',()=>{if($('models')?.classList.contains('active'))resize3D()},{passive:true});
 if(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)){const quality=$('kv22Quality');if(quality){quality.value='low';quality.dispatchEvent(new Event('change'))}}}
// Global smart search with no external data collection.
function normalize(s){return String(s||'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function results(query){const term=normalize(query).trim();if(term.length<2)return [];
 const list=[];for(const [id,label] of [...NAV,...MORE])if(normalize(label).includes(term))list.push({title:label,meta:'Bölüm',action:()=>go(id)});
 for(const g of [9,10,11,12]){for(const t of [...new Set(qb.filter(x=>x.grade===g).map(x=>x.topic))]){if(normalize(g+' '+t).includes(term)){list.push({title:t,meta:g+'. sınıf · kısa test',action:()=>{go('kv23-practice');$('kv23Grade').value=g;setGrade(g);topic=t;$('kv23Topic').value=t;updateCount();startQuiz()}})}}}
 for(const [i,item] of qb.entries()){if(normalize(item.q+' '+item.topic).includes(term))list.push({title:item.q,meta:item.grade+'. sınıf · '+item.topic,action:()=>{go('kv23-practice');$('kv23Grade').value=item.grade;setGrade(item.grade);topic=item.topic;$('kv23Topic').value=topic;session=[item];index=0;score=0;wrongOnly=false;setMode('quick');showQuestion()}})}
 return list.slice(0,28)
}
function renderSearch(){const x=$('kv23SearchResults');if(!x)return;x.replaceChildren();const q=$('kv23SearchInput').value.trim();if(q.length<2){x.append(CE('p','kv23-subnote','“orbital”, “mol”, “gazlar”, “yazılı” veya sınıf numarasını yaz.'));return}
 const hits=results(q);if(!hits.length){x.append(CE('p','kv23-subnote','Sonuç bulunamadı. Daha kısa bir kelime dene.'));return}
 for(const item of hits){const b=CE('button','kv23-search-hit');b.type='button';b.append(CE('b','',item.title),CE('small','',item.meta));b.onclick=()=>{closeSearch();item.action()};x.append(b)}
}
function openSearch(){const o=$('kv23SearchOverlay');if(!o)return;o.hidden=false;searchOpen=true;$('kv23SearchInput').focus();renderSearch()}
function closeSearch(){const o=$('kv23SearchOverlay');if(!o)return;o.hidden=true;searchOpen=false}
function initSearch(){const input=$('kv23SearchInput');if(!input)return;input.oninput=renderSearch;$('kv23CloseSearch').onclick=closeSearch;$('kv23SearchOverlay').addEventListener('click',e=>{if(e.target.id==='kv23SearchOverlay')closeSearch()});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}else if(e.key==='Escape'&&searchOpen)closeSearch()})}

// KV32: private, account-scoped chat history. No anonymous local chat is automatically
// attributed to a signed-in user; legacy import requires user confirmation.
let kv32User=null,kv32Generation=0,kv32Loading=false,kv32SyncTimer=null;
const kv32Deleted=new Set();
const kv32Key=id=>'kv32_bot_'+id;
function kv32SaveLocal(){
 if(kv32User){try{localStorage.setItem(kv32Key(kv32User),JSON.stringify(aiStore.chats))}catch(e){console.warn('Sohbet yedeği kaydedilemedi',e)}}
 else{try{sessionStorage.setItem('kv32_guest_bot',JSON.stringify(aiStore.chats))}catch(_){}}
}
function kv32Restore(id){
 try{const raw=id?localStorage.getItem(kv32Key(id)):sessionStorage.getItem('kv32_guest_bot');
 const chats=JSON.parse(raw||'[]');
 return Array.isArray(chats)?chats.filter(c=>c&&typeof c.id==='string'&&Array.isArray(c.messages)).slice(0,25):[];
 }catch(_){return []}
}
function kv32AuthChanged(oldId,newId){
 if(kv32User===newId)return;
 if(typeof aiStore==='undefined')return;
 kv32Generation++;clearTimeout(kv32SyncTimer);kv32Deleted.clear();
 kv32User=newId;aiStore={chats:kv32Restore(newId),active:null};
 if(typeof drawChats==='function')drawChats();
 if(newId)kv32LoadCloud(newId,kv32Generation);
}
async function kv32LoadCloud(uid,gen){
 const client=kv17AuthClient;if(!client)return;
 kv32Loading=true;
 try{
  const {data,error}=await client.from('kv_bot_chats').select('chat_id,title,messages,updated_at').eq('user_id',uid).order('updated_at',{ascending:false}).limit(100);
  if(error)throw error;
  if(kv32User!==uid||gen!==kv32Generation)return;
  const local=aiStore.chats;
  const merged=new Map((data||[]).map(x=>[x.chat_id,{id:x.chat_id,title:x.title,messages:x.messages||[]}]));
  for(const c of local)if(!merged.has(c.id))merged.set(c.id,c);
  aiStore.chats=[...merged.values()].slice(0,25);aiStore.active=null;
  kv32SaveLocal();drawChats();
  // Only locally created, previously unsynced chats are uploaded.
  for(const c of local)if(!(data||[]).some(x=>x.chat_id===c.id))kv32ScheduleSync();
 }catch(e){console.warn('KimyaBot geçmişi yüklenemedi:',e.message);kv32Status('Bulut geçmişi yüklenemedi; bu cihazdaki yedek korunuyor.')}
 finally{if(kv32User===uid&&gen===kv32Generation){kv32Loading=false;if(aiStore.chats.length)kv32ScheduleSync()}}
}
function kv32Status(message){
 let el=document.getElementById('kv32SyncStatus');
 if(!el){const aside=document.querySelector('#bot .kv15-bot-sidebar');if(!aside)return;el=document.createElement('p');el.id='kv32SyncStatus';el.className='small';aside.append(el)}
 el.textContent=message;
}
function kv32ScheduleSync(){
 if(!kv32User||kv32Loading)return;
 clearTimeout(kv32SyncTimer);
 const uid=kv32User,gen=kv32Generation;
 kv32SyncTimer=setTimeout(()=>kv32Push(uid,gen),750);
}
async function kv32Push(uid,gen){
 if(kv32User!==uid||gen!==kv32Generation||!kv17AuthClient)return;
 const client=kv17AuthClient;
 const removed=[...kv32Deleted];
 const rows=aiStore.chats.filter(c=>c.messages?.some(m=>m.role==='user')).map(c=>({
  user_id:uid,chat_id:String(c.id).slice(0,120),title:String(c.title||'Yeni sohbet').slice(0,160),
  messages:c.messages.slice(-48),updated_at:new Date().toISOString()
 }));
 try{
  if(rows.length){const {error}=await client.from('kv_bot_chats').upsert(rows,{onConflict:'user_id,chat_id'});if(error)throw error}
  if(removed.length){const {error}=await client.from('kv_bot_chats').delete().eq('user_id',uid).in('chat_id',removed);if(error)throw error}
  if(kv32User!==uid||gen!==kv32Generation)return;
  removed.forEach(id=>kv32Deleted.delete(id));
  kv32Status('Sohbet geçmişi buluta kaydedildi.');
 }catch(e){console.warn('KimyaBot senkronizasyon hatası',e);kv32Status('Buluta kaydedilemedi. Bu cihazdaki yedek korundu.')}
}
// Real AI uses Supabase Edge Function with server-held API key. No fabricated AI answers.
let aiStore={chats:kv32Restore(null),active:null};if(!aiStore||!Array.isArray(aiStore.chats))aiStore={chats:[],active:null};
aiStore.active=null;let aiBusy=false;
function currentChat(){let c=aiStore.chats.find(x=>x.id===aiStore.active);if(!c){c={id:String(Date.now())+Math.random().toString(36).slice(2,6),title:'Yeni sohbet',messages:[]};aiStore.chats.unshift(c);aiStore.active=c.id;}return c}
function aiSave(){aiStore.chats=aiStore.chats.filter(c=>Array.isArray(c.messages)&&c.messages.some(m=>m.role==='user')).slice(0,25);for(const c of aiStore.chats)c.messages=c.messages.slice(-48);kv32SaveLocal();kv32ScheduleSync()}

function kv30Format(node,text){
 node.replaceChildren();node.style.whiteSpace='normal';node.style.lineHeight='1.65';
 function inline(parent,value){String(value).split(/(\*\*[^*]+\*\*|`[^`]+`)/g).forEach(chunk=>{
  if(chunk.startsWith('**')&&chunk.endsWith('**')&&chunk.length>4){const b=document.createElement('strong');b.textContent=chunk.slice(2,-2);parent.append(b)}
  else if(chunk.startsWith('`')&&chunk.endsWith('`')&&chunk.length>2){const k=document.createElement('code');k.textContent=chunk.slice(1,-1);parent.append(k)}
  else parent.append(document.createTextNode(chunk))
 })}
 let ul=null;
 for(const line of String(text||'').split(/\r?\n/)){
  const t=line.trim();if(!t){ul=null;continue}
  const heading=t.match(/^#{1,4}\s+(.+)$/);
  if(heading){ul=null;const h=document.createElement('h3');h.style.margin='12px 0 7px';inline(h,heading[1]);node.append(h);continue}
  const li=t.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
  if(li){if(!ul){ul=document.createElement('ul');ul.style.paddingLeft='22px';node.append(ul)}const item=document.createElement('li');inline(item,li[1]);ul.append(item);continue}
  ul=null;const p=document.createElement('p');p.style.margin='0 0 10px';inline(p,t);node.append(p);
 }
}

function drawChats(){const history=$('kv15History'),log=$('mainChat');if(!history||!log)return;history.replaceChildren();log.replaceChildren();for(const c of aiStore.chats.filter(c=>c.messages?.some(m=>m.role==='user'))){const row=CE('div','kv15-history-item'+(c.id===aiStore.active?' selected':''));const b=CE('button','kv15-history-open',c.title);b.onclick=()=>{aiStore.active=c.id;aiSave();drawChats()};const del=CE('button','kv15-history-delete','×');del.setAttribute('aria-label','Sohbeti sil');del.onclick=()=>{kv32Deleted.add(c.id);aiStore.chats=aiStore.chats.filter(x=>x.id!==c.id);if(aiStore.active===c.id)aiStore.active=null;aiSave();drawChats()};row.append(b,del);history.append(row)}
 $('kv15HistoryCount').textContent=aiStore.chats.length+' sohbet';const c=aiStore.chats.find(x=>x.id===aiStore.active);if(!c||!c.messages.length)log.append(CE('div','bubble','Merhaba! Yeni bir kimya sorusu yaz. Eski konuşmaların soldaki Geçmiş bölümünde.'));
 for(const m of (c?.messages||[])){const x=CE('div','bubble'+(m.role==='user'?' user':''),m.text);if(m.role!=='user')kv30Format(x,m.text);log.append(x)}log.scrollTop=log.scrollHeight
}
function newAIChat(render=true){aiStore.active=null;if(render)drawChats()}
async function askAI(place){const field=$(place==='lesson'?'lessonAsk':'mainAsk');if(!field)return;const text=field.value.trim().slice(0,1000);if(!text||aiBusy)return;field.value='';const kv32RequestUser=kv32User;const c=currentChat();if(c.messages.length===0)c.title=text.slice(0,40);c.messages.push({role:'user',text});let pending={role:'bot',text:'Yanıt hazırlanıyor…'};c.messages.push(pending);aiSave();if(place==='main')drawChats();else{$('lessonChat')?.append(CE('div','bubble user',text),CE('div','bubble',pending.text))}
 aiBusy=true;try{const client=typeof kv17AuthClient!=='undefined'?kv17AuthClient:null;const auth=typeof kv17Session!=='undefined'?kv17Session:null;
 if(!client||!auth?.user)throw Error('KimyaBot’u kullanmak için giriş yap.');
 const grade=Number($('kv50BotGrade')?.value||state.grade);
 const history=c.messages.slice(0,-2).filter(m=>!m.text.startsWith('AI yanıtı alınamadı:'))
  .slice(-8).map(m=>({role:m.role==='bot'?'assistant':'user',content:m.text.slice(0,1000)}));
 const res=await client.functions.invoke('kimyabot',{
  body:{message:text,grade,history},
  signal:AbortSignal.timeout(27000)
 });
 if(res.error||!res.data?.answer?.trim())throw Error('Şu anda yanıt alınamadı. Biraz sonra tekrar dene.');
 pending.text=res.data.answer.slice(0,6000);

 }catch(e){pending.text='AI yanıtı alınamadı: '+String(e.message||e).slice(0,230)}
 finally{
  aiBusy=false;
  if(kv32RequestUser!==kv32User)return;
  aiSave();
  if(place==='main')drawChats();
  else{
    const log=$('lessonChat');
    const last=log?.querySelector('.bubble:last-child');
    if(last)last.textContent=pending.text;
  }
  if(place==='main'){
    window.dispatchEvent(new CustomEvent('kv-bot-answer',{
      detail:{text:pending.text,success:!pending.text.startsWith('AI yanıtı alınamadı:')}
    }));
  }
}
return pending.text;}
function initAI(){const bot=$('bot');if(!bot)return;const note=[...bot.querySelectorAll('p.small')].find(x=>x.textContent.includes('Bu sürümde gerçek AI'));if(note)note.textContent='KimyaBot hata yapabilir. Önemli bilgileri güvenilir kaynaklardan kontrol et.';
 const badge=bot.querySelector('.sectionhead .pill');if(badge)badge.remove();
 const aside=bot.querySelector('.kv15-bot-sidebar');const newButton=aside?.querySelector('.kv15-chat-new');if(newButton){newButton.removeAttribute('onclick');newButton.addEventListener('click',newAIChat)}

 window.askBot=askAI;window.quickAsk=q=>{$('mainAsk').value=q;askAI('main')};newAIChat()}
function initAccount(){
 const a=$('account'),auth=$('kv17AuthPanel'),grid=a?.querySelector('.acctgrid');
 if(!a||!auth||!grid)return;
 a.insertBefore(auth,grid);
 const heading=a.querySelector('.sectionhead p');
 if(heading)heading.textContent='Güvenli giriş yap, ardından takma adını ve öğrenme hedeflerini kişiselleştir.';
 const pill=a.querySelector('.sectionhead .pill');
 if(pill)pill.textContent='Öğrenci hesabı · 9–12';
 const tips=CE('div','kv23-auth-guide');
 tips.append(CE('span','','01 · E-postanı doğrula'),CE('span','','02 · Şifre oluştur'),CE('span','','03 · Takma adını seç'));
 const top=auth.querySelector('.kv17-auth-head');if(top)top.insertAdjacentElement('afterend',tips);
 const details=grid.querySelector('h3');if(details)details.textContent='Öğrenci profilini kişiselleştir';
}
function homeRefresh(){const hero=$('home')?.querySelector('.herotext');if(!hero)return;const buttons=CE('div','kv23-home-links');for(const [label,id] of [['Yazılıya hazırlan','kv23-practice'],['Test çöz','tests']]){const b=CE('button','',label);b.onclick=()=>go(id);buttons.append(b)}hero.append(buttons);const intro=hero.querySelector('p');if(intro)intro.textContent='9–12. sınıf kimya: kısa testler, yazılı provaları, gerçek çevrimiçi lig, 3D keşif, laboratuvar ve daha fazlası.';}
window.kv32AuthChanged=kv32AuthChanged;
if(typeof kv17Session!=='undefined'&&kv17Session?.user?.id)kv32AuthChanged(null,kv17Session.user.id);
function init(){initPractice();initFeed();initSearch();initNav();init3D();initPodium();initAI();initAccount();homeRefresh();const gb=$('kv23-practice');if(gb)gb.dataset.kv23Ready='1';}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
