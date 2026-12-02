/* KimyaVerse 47 · scientific plates for Academy and teacher's Konu Kitabı */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(x,y,t,color='#d9edff',size=18,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-family="Segoe UI,Arial,sans-serif" font-weight="650">${esc(t)}</text>`;
const c=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const rect=(x,y,w,h,fill,stroke='#5b79ae',rx=13)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="2" rx="${rx}"/>`;
const line=(x1,y1,x2,y2,color='#9cc8f6',w=3)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
const arrow=(x1,y1,x2,y2,color='#9cc8f6')=>line(x1,y1,x2,y2,color)+`<path d="M${x2-9},${y2-7} L${x2},${y2} L${x2-9},${y2+7}" fill="none" stroke="${color}" stroke-width="3"/>`;
const svgStart='<svg viewBox="0 0 880 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kimya konusunun bilimsel açıklama şeması"><rect width="880" height="350" fill="#0b1e38"/>';
const dots=(x,y,n,spacing=28,color='#77d5ed')=>Array.from({length:n},(_,i)=>c(x+(i%5)*spacing,y+Math.floor(i/5)*spacing,8,color)).join('');
const kindFor=(title)=>{
 const s=String(title).toLocaleLowerCase('tr-TR');
 if(/güvenlik|sembol|laboratuvar/.test(s))return 'safety';
 if(/periyodik|element/.test(s))return 'periodic';
 if(/orbital|elektron dizilimi/.test(s))return 'orbital';
 if(/atom|izotop|çekirdek/.test(s))return 'atom';
 if(/bağ|molekül|etkileşim|lewis/.test(s))return 'bond';
 if(/denge/.test(s))return 'equilibrium';
 if(/elektrokimya|elektroliz|pil|galvanik|yükseltgenme/.test(s))return 'electro';
 if(/asit|baz|ph|titrasyon|tampon/.test(s))return 'acid';
 if(/gaz|basınç/.test(s))return 'gas';
 if(/mol|stokiyometri|miktar|sayma/.test(s))return 'mol';
 if(/çözelt|çözün|karışım|derişim|ayırma/.test(s))return 'solution';
 if(/organik|hidrokarbon|polimer|karbon/.test(s))return 'organic';
 if(/enerji|entalpi|entalp|ısı|hız|kinetik/.test(s))return 'energy';
 if(/sürdürülebilir|çevre|yeşil/.test(s))return 'environment';
 if(/tepkime|reaksiyon|kimyasal değiş/.test(s))return 'reaction';
 if(/hâl|hal değiş|maddelerin hâl/.test(s))return 'states';
 return 'chemistry';
};
const addBackground=(name,subtitle)=>label(440,40,name,'#eaf3ff',24)+label(440,66,subtitle,'#8cd9e8',13);
function shape(kind){let s='',caption='',name='';
 switch(kind){
 case 'atom':
 name='ATOMUN YAPISI';caption='Proton ve nötron çekirdektedir; elektronları gösteren dış halkalar, gerçek kesin yörüngeler değil öğretici sembollerdir.';
 s+=addBackground('Atomun merkezinden dışına','Çekirdek · proton · nötron · elektron');
 for(const r of [58,96,132])s+=`<ellipse cx="340" cy="188" rx="${r*1.36}" ry="${r*.70}" transform="rotate(${r-62} 340 188)" fill="none" stroke="#5872a5" stroke-width="2" stroke-dasharray="5 7"/>`;
 s+=c(340,188,43,'#314d82','#92acff')+c(326,181,14,'#fc8e8e')+c(355,180,14,'#81daf2')+c(338,204,14,'#fc8e8e')+c(374,218,10,'#9b8bfb');
 s+=line(380,183,485,130)+label(570,126,'Çekirdek','#e4eaf8',20)+label(570,148,'p⁺ ve n⁰','#97d5ea',16)+line(340,100,480,83)+label(583,88,'Elektron e⁻','#a6eeff',18)+c(340,100,10,'#7ee6f3');break;
 case 'orbital':
 name='ORBITAL MODELLERİ';caption='Orbital yüzeyleri elektronun bulunma olasılığını gösteren matematiksel modellerdir; parçacıkların çizdiği sabit yollar değildir.';
 s+=addBackground('Orbitallerin uzaydaki biçimi','s · p · d orbitallerinin temsili');
 s+=c(165,188,71,'#3c83ad','#98dcff')+c(165,188,47,'#69c5ec')+label(165,294,'s orbitali','#dcefff',19);
 s+=`<ellipse cx="420" cy="150" rx="45" ry="77" fill="#a391f3" opacity=".88"/><ellipse cx="420" cy="235" rx="45" ry="77" fill="#806adb" opacity=".9"/>`+c(420,193,8,'#ffffff')+label(420,315,'p orbitali','#dcefff',19);
 for(const [x,y] of [[639,152],[736,152],[639,238],[736,238]])s+=`<ellipse cx="${x}" cy="${y}" rx="41" ry="31" fill="${x===639?'#ed9ac7':'#a0b6ff'}" transform="rotate(${x===639?-35:35} ${x} ${y})"/>`;
 s+=c(686,195,9,'white')+label(686,315,'d orbitali (örnek)','#dcefff',19);break;
 case 'periodic':
 name='PERİYODİK SİSTEM';caption='Elementlerin atom numarasına göre sıralanışı ve benzer kimyasal davranış gösteren grupları vurgulayan ilk 20 element haritası.';
 s+=addBackground('Periyodik tablo · ilk 20 element','Satır = periyot · sütun = grup');
 const atomEls=[['H',1,0,0],['He',2,0,17],['Li',3,1,0],['Be',4,1,1],['B',5,1,12],['C',6,1,13],['N',7,1,14],['O',8,1,15],['F',9,1,16],['Ne',10,1,17],['Na',11,2,0],['Mg',12,2,1],['Al',13,2,12],['Si',14,2,13],['P',15,2,14],['S',16,2,15],['Cl',17,2,16],['Ar',18,2,17],['K',19,3,0],['Ca',20,3,1]];
 for(const [sym,n,row,col] of atomEls){const x=33+col*45,y=89+row*61; s+=rect(x,y,40,54,col===0?'#265e77':col===17?'#42487d':'#213956','#6c8fb6',5)+label(x+20,y+22,n,'#8fcbe8',11)+label(x+20,y+43,sym,'white',19)}break;
 case 'reaction':
 name='TEPKİMELER';caption='Denklemde kullanılan katsayılar, girenler ve ürünler arasında her elementin toplam atom sayısının korunmasını sağlar.';
 s+=addBackground('Kütlenin korunumu','2 H₂ + O₂  →  2 H₂O');
 for(const i of [0,1]){const x=105+i*124;s+=c(x,176,27,'#92cfff')+c(x+45,176,27,'#92cfff');}
 s+=label(333,183,'+','white',42)+c(397,154,29,'#ef8b96')+c(430,192,29,'#ef8b96')+arrow(492,175,566,175,'#cbbaff');
 for(const i of [0,1]){const x=645+i*111;s+=c(x,171,28,'#ef8b96')+c(x-37,206,20,'#9bcfff')+c(x+37,206,20,'#9bcfff');}
 s+=label(206,275,'2 hidrojen molekülü','#b7d8ff',17)+label(418,275,'1 oksijen','#ffaeb5',17)+label(703,275,'2 su molekülü','#b7f0f3',17);break;
 case 'bond':
 name='KİMYASAL BAĞLAR';caption='İyonik bağda zıt yüklü iyonlar arasında çekim; kovalent bağda atomlar arasında elektron ortaklaşması söz konusudur.';
 s+=addBackground('Bağ türlerini karşılaştır','İyonik örgü – kovalent molekül');
 s+=rect(45,95,355,205,'#102842');s+=label(218,123,'İYONİK','#bcdfff',18);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){const plus=(i+j)%2===0;const xx=115+i*102,yy=164+j*54;s+=c(xx,yy,23,plus?'#477fad':'#a15d93')+label(xx,yy+6,plus?'Na⁺':'Cl⁻','white',14)};
 s+=rect(469,95,365,205,'#102842')+label(651,123,'KOVALENT','#bcdfff',18)+c(616,201,53,'#d65e68')+c(678,225,32,'#87c8f3')+c(558,225,32,'#87c8f3')+line(592,220,615,209)+line(648,212,654,223)+label(651,285,'H₂O: ortak elektronlar','#b8edff',15);break;
 case 'acid':
 name='ASİTLER VE BAZLAR';caption='pH logaritmik ölçektir. Buradaki asit-baz renkleri ve ölçekteki bölgeler 25 °C sulu çözeltiler için eğitsel şemadır.';
 s+=addBackground('pH ölçeği · asitten baza','25 °C • çözeltiler');
 const cs=['#ec606d','#f28464','#f2a962','#fac55e','#e4cb60','#b9d37b','#83dcb2','#54d5bf','#48bbc5','#4da3d6','#588ad7','#6574d0','#765ec6','#8551bb','#9e4cba'];
 for(let i=0;i<15;i++){const x=35+i*53;s+=rect(x,120,47,74,cs[i],cs[i],6)+label(x+23,162,String(i),'#10152d',18)}
 s+=label(166,239,'ASİT','#ff9fa7',22)+label(430,239,'NÖTR','#9cffe1',22)+label(701,239,'BAZ','#baa5ff',22);
 s+=label(440,292,'Her 1 pH farkı ≈ 10 kat [H₃O⁺] farkı','#cbd9f4',17);break;
 case 'gas':
 name='GAZ YASALARI';caption='Aynı tanecik miktarı ve sabit sıcaklıkta hacim azalırsa, ideal yaklaşımda basınç artar.';
 s+=addBackground('Gazlarda basınç ve hacim','Boyle yasası · n ve T sabit');
 for(let j=0;j<2;j++){const x=j?512:96,w=j?205:330;s+=rect(x,102,w,180,'#123353','#8db6e3',8);for(let i=0;i<22;i++){const px=x+17+(i*47%(w-36)),py=120+(i*61%141);s+=c(px,py,5,'#91dfff')}}
 s+=arrow(447,187,491,187,'#c9b2ff')+label(257,311,'Büyük V · düşük P','#c3e6ff',18)+label(615,311,'Küçük V · yüksek P','#c3e6ff',18);break;
 case 'solution':
 name='ÇÖZELTİ VE DERİŞİM';caption='Çözelti derişimi, çözünenin çözelti hacmine oranıdır; derişim arttıkça birim hacimde daha çok tanecik bulunur.';
 s+=addBackground('Derişimi taneciklerle gör','Aynı hacim, farklı çözünen miktarı');
 for(const j of [0,1]){let x=j?496:95,n=j?28:9;s+=rect(x,116,285,190,'#174f7b','#9bdaf0',19);s+=rect(x,139,285,167,'#338cba55','#729cdd',9);s+=dots(x+38,161,n,46,'#ffc17e');s+=label(x+141,106,j?'Derişik çözelti':'Seyreltik çözelti','#e5f3ff',18)}break;
 case 'mol':
 name='MOL VE TANECİK';caption='Mol bir sayma birimidir. Bir mol, Avogadro sayısı kadar tanecik içerir; kütle için n = m / M kullanılır.';
 s+=addBackground('Tanecikleri mol ile say','Avogadro sayısı: 6,022 × 10²³');
 s+=rect(95,100,300,190,'#133855')+dots(142,155,20,48,'#85e2eb')+arrow(414,190,511,190,'#bba2ff')+rect(533,120,247,150,'#202c62')+label(653,176,'1 mol','#f0ecff',33)+label(653,213,'6,022 × 10²³','#a4eaff',22)+label(653,239,'tanecik','#d6ebff',17);break;
 case 'energy':
 name='TEPKİME ENERJİSİ';caption='Ekzotermik tepkimede ürünlerin entalpisi daha düşüktür (ΔH &lt; 0). Şemadaki dikey fark, entalpi değişimini gösterir.';
 s+=addBackground('Tepkime enerji profili','Ekzotermik örnek · aktivasyon enerjisi');
 s+=line(95,290,785,290,'#c6d8fa',2)+line(95,290,95,85,'#c6d8fa',2);
 s+=`<path d="M110 210 C260 210 290 102 388 100 S580 260 751 260" stroke="#83dfe8" stroke-width="5" fill="none"/>`+label(177,200,'Girenler','#d4f3ff',17)+label(692,250,'Ürünler','#d4f3ff',17)+label(405,87,'Eₐ','#b8c0ff',19)+line(130,206,130,260,'#efa3a8')+label(231,316,'Tepkime ilerlemesi','#a9c3e9',16);break;
 case 'equilibrium':
 name='KİMYASAL DENGE';caption='Dinamik dengede ileri ve geri tepkimeler sürer, ancak net derişim değişimleri sıfıra yaklaşır.';
 s+=addBackground('Dinamik denge','İleri hız = geri hız');
 s+=rect(54,116,250,155,'#1c3f5e')+label(179,162,'A + B','#9be9ff',27)+label(179,213,'GİRENLER','#c6d5f0',15);
 s+=arrow(316,160,558,160,'#69ddc5')+line(558,218,316,218,'#a8a3ee',4)+label(438,134,'İleri tepkime','#8dffd7',16)+label(438,249,'Geri tepkime','#c9b4ff',16)+rect(574,116,250,155,'#2a3162')+label(698,162,'C + D','#d4b6ff',27)+label(698,213,'ÜRÜNLER','#c6d5f0',15);break;
 case 'electro':
 name='ELEKTROKİMYA';caption='Galvanik pil örneğinde yükseltgenme anotta, indirgenme katotta gerçekleşir; elektronlar dış devrede anottan katoda gider.';
 s+=addBackground('Galvanik pilin parçaları','Zn | Zn²⁺ ‖ Cu²⁺ | Cu');
 s+=rect(79,150,270,145,'#174b64')+rect(528,150,270,145,'#174b64');s+=rect(171,125,35,160,'#8a9aa9','#d7e2ed')+rect(649,125,35,160,'#c78b59','#edd0a3')+`<path d="M187 125 L187 94 L665 94 L665 125" stroke="#8ddaff" stroke-width="4" fill="none"/>`+arrow(288,94,510,94,'#8ddaff');s+=label(207,325,'Zn · Anot','#c1eaff',17)+label(663,325,'Cu · Katot','#c1eaff',17)+label(440,82,'elektron akışı','#c1eaff',17)+label(440,246,'Tuz köprüsü','#e2c2ff',17);
 s+=`<path d="M349 250 Q440 118 528 250" stroke="#bda1ee" stroke-width="11" fill="none"/>`;break;
 case 'organic':
 name='ORGANİK MOLEKÜLLER';caption='Molekülün fonksiyonel grubu kimyasal özelliklerini büyük ölçüde etkiler. Çizimler yapıların basitleştirilmiş gösterimidir.';
 s+=addBackground('Organik kimyada fonksiyonel grup','Dört temel yapıyı ayırt et');
 for(const [i,formula,tag] of [[0,'CH₃–CH₃','Alkan'],[1,'CH₂=CH₂','Alken'],[2,'CH₃–OH','Alkol'],[3,'CH₃–COOH','Karboksilik asit']]){const x=39+(i%2)*419,y=97+Math.floor(i/2)*114;s+=rect(x,y,385,94,'#172f54')+label(x+192,y+37,formula,'#b9effb',23)+label(x+192,y+71,tag,'#c6bee8',17)}break;
 case 'safety':
 name='LABORATUVAR GÜVENLİĞİ';caption='Etiketteki GHS piktogramları tehlike türünü belirtir. Şemalar gerçek tehlike etiketlerinin sadeleştirilmiş örnekleridir.';
 s+=addBackground('Tehlike sembollerini tanı','Önce etiket · sonra deney');
 for(const [i,symbol,title] of [[0,'!','Tahriş'],[1,'♨','Yanıcı'],[2,'≋','Aşındırıcı'],[3,'☠','Zehirli']]){const x=47+i*205;s+=`<path d="M${x+75} 95 l70 83 -70 82 -70 -82 Z" stroke="#ef7f8c" fill="#f1edf3" stroke-width="8"/>`+label(x+75,199,symbol,'#15233b',44)+label(x+75,299,title,'#b6e4f7',17)}break;
 case 'states':
 name='MADDENİN HÂLLERİ';caption='Hâl modelleri tanecikler arası aralık ve hareket davranışını açıklar; resimde gösterilen tanecik konumları ölçekli değildir.';
 s+=addBackground('Katı · sıvı · gaz','Tanecik düzeni ve aralıkları');
 for(const j of [0,1,2]){const x=40+j*284;s+=rect(x,108,249,185,'#122e51');for(let n=0;n<20;n++){const cx=j===2?x+14+(n*61%220):x+34+(n%5)*42,cy=j===2?120+(n*83%157):j===0?155+Math.floor(n/5)*29:165+Math.floor(n/5)*26;s+=c(cx,cy,9,j===0?'#a5b1ff':j===1?'#83d8f0':'#f3be88')}s+=label(x+125,322,['Katı','Sıvı','Gaz'][j],'#ddf4ff',19)}break;
 case 'environment':
 name='YEŞİL KİMYA';caption='Yeşil kimyada hedef: daha az atık, daha güvenli madde ve daha verimli enerji kullanımıdır.';
 s+=addBackground('Sürdürülebilir kimya','Azalt · yenile · geri kazan');
 for(const [i,t] of [[0,'ATIK'],[1,'ENERJİ'],[2,'GÜVENLİK']]){const x=43+i*284;s+=rect(x,102,257,195,i===1?'#163e55':'#1e3555')+label(x+128,173,['♻','⚡','✓'][i],'#8affd4',66)+label(x+128,238,t,'#d6f7e9',19)}break;
 default:
 name='KİMYANIN TEMEL KAVRAMLARI';caption='Madde, yapı, özellik ve değişim birbiriyle ilişkilidir. Şema konunun temel kavramlarını ilişkilendirmek içindir.';
 s+=addBackground('Maddenin kimyasal öyküsü','Yapı · özellik · değişim');
 for(const [i,t] of [[0,'YAPI'],[1,'ÖZELLİK'],[2,'DEĞİŞİM']]){const x=70+i*280;s+=rect(x,128,230,145,i===1?'#31517b':'#1f3b5c')+label(x+115,206,t,'#c7ebff',25);if(i!==2)s+=arrow(x+238,206,x+270,206,'#89dbec')}
 }
 return {name,caption,markup:svgStart+s+'</svg>'};
}
function figure(title,short=false){const kind=kindFor(title),d=shape(kind);return `<figure class="kv47-figure"><div class="kv47-figure-head"><b>${esc(d.name)}</b><span>ŞEMATİK BİLİMSEL GÖRSEL</span></div>${d.markup}<figcaption>${esc(d.caption)} · KimyaVerse özgün eğitim çizimi</figcaption></figure>`}
function conceptCards(c){if(!c)return '';const bullets=(c.concepts||[]).slice(0,3).map(x=>String(x).split(/(?<=[.!?])\s+/)[0].slice(0,190));if(!bullets.length)return '';return `<div class="kv47-image-grid">${bullets.map((txt,i)=>`<article><span class="kv47-item-icon">${['①','②','③'][i]}</span><b>${['Temel yapı','Nasıl işler?','Akılda tut'][i]}</b><p>${esc(txt)}</p></article>`).join('')}</div>`}
function topicOfAcademy(){try{return TOPICS[activeLesson.grade]?.[activeLesson.index]?.[0]||$('lessonTitle')?.textContent||''}catch{return $('lessonTitle')?.textContent||''}}
function paintAcademy(){const article=$('lessonArticle');if(!article)return;article.querySelectorAll('.kv47-student-visuals').forEach(x=>x.remove());const title=topicOfAcademy();const course=(window.KV45_COURSE||[]).find(c=>c.grade===activeLesson.grade&&c.title.toLocaleLowerCase('tr-TR').includes(title.toLocaleLowerCase('tr-TR')));const node=document.createElement('section');node.className='kv47-student-visuals';node.innerHTML=figure(title)+conceptCards(course);const intro=article.querySelector('.kv43-lesson-extension');if(intro)intro.before(node);else article.prepend(node)}
function paintTeacher(){const host=$('kv34Lesson');if(!host)return;host.querySelectorAll('.kv47-book-visuals,.kv47-teacher-questions').forEach(x=>x.remove());const head=host.querySelector('.kv34-lesson-top');const title=head?.querySelector('h2')?.textContent||'';const grade=Number($('kv34Grade')?.value||9);const course=(window.KV45_COURSE||[]).find(c=>c.grade===grade&&c.title===title);if(!course)return;const visual=document.createElement('section');visual.className='kv47-book-visuals';visual.innerHTML=figure(title);head?.after(visual);teacherQuestions(host,course)}
const classTasks={
9:[['Proton, nötron ve elektronun konumlarını, yüklerini karşılaştırınız.','Proton (+) ve nötron (0) çekirdekte; elektron (−) çekirdek çevresinde, olasılık dağılımıyla tanımlanan orbitallerle gösterilir.'],['Kimyasal tepkimelerde kütle neden korunur? Bir örnekle açıklayınız.','Kapalı sistemde atom türleri ve toplam sayıları korunur. 2H₂ + O₂ → 2H₂O denkleminde 4 H ve 2 O atomu iki tarafta da vardır.'],['Asit, baz ve nötr çözeltiyi pH üzerinden karşılaştırınız.','25 °C için sulu çözeltilerde pH yaklaşık 7 ise nötr, 7’den küçükse asidik, 7’den büyükse baziktir.']],
10:[['Mol kavramını tanımlayıp 36 gram suyun mol sayısını bulunuz.','Mol, 6,022×10²³ taneciğe karşılık gelir. M(H₂O)≈18 g/mol olduğundan n=36/18=2 mol.'],['Homojen karışım örneği vererek ayırma yöntemi öneriniz.','Tuzlu su homojen karışımdır. Suyu geri kazanmak için damıtma, tuzu geri kazanmak için buharlaştırma uygulanabilir.'],['Denkleştirmede neden alt indisler değiştirilmez?','Alt indis değiştirmek bileşiğin kimliğini değiştirir. Atom sayısını eşitlemek için yalnız katsayılar düzenlenir.']],
11:[['İdeal gaz denklemindeki büyüklükleri ve birimlerini açıklayınız.','PV=nRT: P basınç, V hacim, n mol, T kelvin sıcaklıktır. R, seçilen birimlere uygun gaz sabitidir.'],['Ekzotermik ve endotermik tepkimeyi ΔH işaretiyle karşılaştırınız.','Ekzotermik olayda ΔH<0, endotermik olayda ΔH>0.'],['Orbital ve yörünge arasında nasıl bir fark vardır?','Orbital, elektronun bulunma olasılık dağılımıdır; sabit bir klasik yol değildir.']],
12:[['Galvanik hücrede anot ve katotta gerçekleşen olayları açıklayınız.','Anotta yükseltgenme, katotta indirgenme gerçekleşir. Elektronlar dış devrede anottan katoda gider.'],['Alkan ve alkenleri bağ yapılarına göre karşılaştırınız.','Alkanlar doymuş olup C–C tekli bağ içerir; alkenlerde en az bir C=C çift bağı vardır.'],['Yeşil kimyanın üç hedefini yazınız.','Atığı azaltma, daha güvenli madde ve çözücü kullanımı, enerji ve kaynak verimliliğidir.']]
};
function teacherQuestions(host,course){const sec=document.createElement('section');sec.className='kv47-teacher-questions';sec.innerHTML='<span class="kv43-teacher-tag">ÖĞRETMEN İÇİN · YAZILI YOKLAMA</span><h3>Açık uçlu soru ve cevap anahtarı</h3><p>Öğrencilerin cevabını tahtaya veya buraya yazdırın. Yanındaki düğmeyle örnek cevapları tek tek açın. Bu bölüm otomatik not ya da lig XP vermez.</p>';host.querySelector('#kv34-notes-section')?.before(sec);if(!sec.isConnected)host.append(sec);
 const own=[['Bu konunun ana fikrini neden-sonuç ilişkisiyle açıklayınız.',course.overview],['Çözümlü örneği adımlarıyla açıklayınız: '+course.worked,(course.solution||[]).map((s,i)=>`${i+1}. ${s}`).join(' ')],['Konu için geçerli temel kuralı veya bağıntıyı yazıp yorumlayınız.',course.formula]];
 own.forEach((t,i)=>sec.append(questionNode(t[0],t[1],i)));
 const collapsed=document.createElement('details');const sum=document.createElement('summary');sum.textContent=`Öğretmen Sunumu’ndan taşınan ${course.grade}. sınıf soruları (3)`;collapsed.append(sum);classTasks[course.grade]?.forEach((t,i)=>collapsed.append(questionNode(t[0],t[1],i+own.length)));sec.append(collapsed);
}
function questionNode(q,answer,i){const art=document.createElement('article');art.className='kv47-teacher-q';const title=document.createElement('strong');title.textContent=(i+1)+'. '+q;const row=document.createElement('div');row.className='kv47-teacher-answer';const box=document.createElement('textarea');box.placeholder='Sınıfın cevabını veya öğretmen notunu buraya yazın';box.setAttribute('aria-label',q);const b=document.createElement('button');b.className='btn alt small kv47-show-answer';b.textContent='Cevabı göster';b.type='button';const reveal=document.createElement('p');reveal.className='kv47-model-answer';reveal.textContent=answer;reveal.hidden=true;b.onclick=()=>{reveal.hidden=!reveal.hidden;b.textContent=reveal.hidden?'Cevabı göster':'Cevabı gizle'};row.append(box,b);art.append(title,row,reveal);return art}
function once(){
 const tab=document.querySelector('#kv33-studio [data-kv33-tab="teacher"]');tab?.remove();
 const teacher=$('kv33-pane-teacher');teacher?.remove();
 const heading=document.querySelector('#kv33-studio .sectionhead p');if(heading)heading.textContent='Öğretmenler için görselli Konu Kitabı, ders içi açık uçlu yoklamalar, cevap anahtarları ve müfredat kaynakları.';
 const tabReader=document.querySelector('#kv33-studio [data-kv33-tab="reader"]');if(tabReader)tabReader.textContent='Konu Kitabı · Öğretmen';
 const intro=$('kv34-reader');if(intro){const p=intro.querySelector('p');if(p)p.textContent='Akıllı tahtada anlat, şemayı birlikte incele, çözümlü örneği işle, öğrencilerden yazılı yanıt iste ve cevap anahtarını kontrollü aç.';const inner=document.createElement('div');inner.className='kv47-teacher-intro';inner.innerHTML='<span style="font-size:29px;color:#90d9f2">▣</span><div><strong>Öğretmen anlatımı için hazırlanmış konu kitabı</strong><p>Konu metinleri ve düzeni korunur; görsel şema ile açık uçlu sınıf soruları eklenir. Ayrı bir sunum oluşturulmaz.</p></div>';intro.after(inner)}
 if(typeof openLesson==='function'){const old=openLesson;openLesson=function(i){const result=old(i);try{paintAcademy()}catch(e){console.warn('Akademi görseli:',e)}return result}}
 const book=$('kv34Lesson');if(book){const ob=new MutationObserver(()=>{if(book.querySelector('.kv34-lesson-top')&&!book.querySelector('.kv47-book-visuals')){try{paintTeacher()}catch(e){console.warn('Konu kitabı görseli:',e)}}});ob.observe(book,{childList:true,subtree:false});paintTeacher()}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',once,{once:true});else once();
})();
