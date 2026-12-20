/* Supplement existing exhibit descriptions; citations are shown in Kaynaklar. */
(() => {
 'use strict';
 const history={
  'hist-dalton':['Bu fikir neyi değiştirdi?','Bileşiklerde atomların küçük tam sayı oranlarında birleşmesi, aynı elementlerden oluşan farklı bileşiklerin kütle oranlarını açıklamaya yardımcı oldu. Örneğin CO ile CO₂ aynı elementleri farklı oranlarda içerir.'],
  'hist-thomson':['Bu fikrin dayanağı neydi?','Katot ışınlarının elektrik ve manyetik alanlarda sapması, atomun içinde negatif yüklü tanecikler bulunduğunu gösterdi. Böylece Dalton’un bölünemez atom fikri değişti.'],
  'hist-rutherford':['Deney nasıl yorumlandı?','Altın levhadan geçen taneciklerin çoğu çok az saparken çok azı büyük açılarla saptı. Atom hacminin büyük bölümünün boş olduğu, pozitif yükün küçük bir bölgede toplandığı sonucu buradan geldi.'],
  'hist-bohr':['Enerji katmanı neyi açıklar?','Hidrojenin yaydığı ışığın belirli renk çizgilerinde görünmesi, elektronun yalnızca belirli enerjilere sahip olmasıyla açıklanır. Daha düşük bir enerjiye geçerken aradaki fark kadar ışık enerjisi yayılır.'],
  'hist-modern':['Bulutu nasıl okumalı?','Noktaların yoğun olduğu bölgelerde elektronu bulma olasılığı daha yüksektir. Çizimdeki noktalar ayrı elektronlar değil, olasılık dağılımını görünür kılmak için çizilmiş örneklerdir.']
 };
 const molecules={
  H2O:['Bu şekil neden önemli?','Oksijen elektronları hidrojenden daha güçlü çeker. Bükük şekil nedeniyle bağların etkisi birbirini götürmez; su molekülü polardır. Bu, tuz gibi iyonik maddelerin suda çözünmesine yardımcı olur.'],
  CO2:['Bağları polar, molekülü neden apolar?','İki C=O bağının etkisi doğrusal ve simetrik yapıda zıt yönlerde birbirini götürür. Karbondioksit gazlı içeceklerde çözünmüş halde de bulunur.'],
  CH4:['Nerede karşılaşırız?','Metan doğal gazın başlıca bileşenidir. Dört eşdeğer C–H bağı simetrik dizildiğinden molekülün kalıcı dipolü yoktur.'],
  NH3:['O şekil nereden geliyor?','Azotun bağa katılmayan bir elektron çifti vardır; bu yüzden üç hidrojen düz bir üçgen oluşturmak yerine piramidin üç köşesinde yer alır. Amonyak polardır.'],
  O2:['Nerede karşılaşırız?','Atmosferdeki oksijenin büyük kısmı O₂ molekülü hâlindedir. İki atom aynı olduğu için bağ elektronları eşit paylaşılır ve molekül apolardır.'],
  N2:['Neden kolay tepkimeye girmez?','Havanın büyük bölümünü oluşturan N₂’de iki azotu bir arada tutan üçlü bağ kuvvetlidir. Bu bağın kopması çok enerji gerektirdiğinden N₂, birçok koşulda görece az tepkime verir.'],
  C2H6O:['Nerede karşılaşırız?','Etanol bazı el dezenfektanlarında ve parfümlerde çözücü olarak bulunur. Ucundaki –OH grubu suyla hidrojen bağı kurabilir.'],
  C6H6:['Halkada neyi düşünmelisin?','π elektronları tek bir çifte bağlı kalmaz; halka boyunca yayılır. Bu yüzden altı karbon–karbon bağı gerçek molekülde eşdeğerdir.'],
  H2:['Elementle molekül arasındaki fark ne?','Hidrojen elementin adıdır; H₂ bu elementin iki atomlu molekülüdür. Tek başına H yazıldığında bir hidrojen atomundan söz edilir.'],
  Cl2:['Sofra tuzundaki klorla aynı mı?','Hayır. Cl₂ iki nötr klor atomunun oluşturduğu moleküldür. Sofra tuzunda klor ise klorür iyonu (Cl⁻) hâlindedir; bu iki formun özellikleri aynı değildir.'],
  HCl:['Gazın ve çözeltinin adı aynı mı?','HCl gazına hidrojen klorür denir. Suda çözündüğünde hidroklorik asit çözeltisi oluşur; suda başlıca H₃O⁺ ve Cl⁻ iyonları bulunur.'],
  H2S:['Doğada nerede bulunur?','Bazı volkanik gazlarda ve jeotermal kaynaklarda bulunabilir. Hidrojen sülfür zehirli bir gazdır; bir gazın güvenli olup olmadığı kokusundan anlaşılmaz.'],
  SO2:['Doğada nerede bulunur?','Kükürt dioksit volkanik gazlarda bulunabilir. Atmosferdeki dönüşümleri asit yağmuru oluşumuna katkıda bulunabilir.']
 };
 const structures={
  salt:['Küçük bir küp, bütün kristali nasıl anlatıyor?','Gerçek sofra tuzu kristalinde her Na⁺ iyonunun en yakınında altı Cl⁻ iyonu, her Cl⁻ iyonunun en yakınında altı Na⁺ iyonu bulunur. Bu düzen tekrarlanır; tek tek NaCl molekülleri yoktur.'],
  diamond:['Neden bu kadar sert?','Her karbon dört komşusuna güçlü kovalent bağlarla bağlanır. Bağ ağı üç boyutta devam eder. Bu yüzden elmas, örneğin kesici ve aşındırıcı uçlarda kullanılabilir.'],
  graphene:['Grafit ile bağlantısı ne?','Grafen tek bir karbon katmanıdır. Grafitte bu katmanlardan çok sayıda üst üste bulunur. Karbonların katman içindeki bağ düzeni, grafenin elektrik iletmesine katkı sağlar.'],
  helix:['Sarmalın basamakları neyi temsil eder?','İki zincirin şeker-fosfat omurgası dışta kalır. İçte bazlar eşleşir: A, T ile; G, C ile. Model, bütün atomları değil bu temel düzeni gösterir.']
 };
 const tools={
  beher:['Su, okul deneylerindeki su bazlı çözeltiler veya su ve tuz gibi karıştırılacak maddeler konabilir.'],
  joje:['Çözelti hazırlanırken uygun çözücü ve içinde çözünmüş madde bulunur. Örneğin tuzlu su hazırlanırken balon joje toplam çözelti hacmini belirler; tuzu tartmak için kullanılmaz.'],
  erlen:['Karıştırılacak sıvı veya titrasyonda incelenen çözelti içine konur. Titrasyon düzeninde ölçülü sıvıyı veren araç büret, bu sıvıyı alan kap ise genellikle Erlenmayer’dir.'],
  mezur:['Hacmi okunacak sıvı konur. Örneğin bir beherdeki suyun yaklaşık kaç mililitre olduğunu ölçmek için mezür kullanılır.'],
  buret:['Titrasyonda derişimi bilinen çözelti büretin içine konur. Ölçeği okumayı öğrenirken güvenli örnek olarak su düşünülebilir. İncelenen çözelti bürete değil, aşağıdaki alıcı kaba konur.'],
  pipet:['Bir kaptan diğerine aynı belirli hacimde aktarılacak sıvı alınır; örneğin su veya sulu bir örnek. Cam pipeti doldurmak için pipet doldurucu kullanılır, sıvı ağızla çekilmez.'],
  'deney-tupu':['Az miktarda su, seyreltik bir okul çözeltisi ya da iri taneli bir örnek konabilir. Örneğin su ve suda çözünen bir maddenin görünümü tüpten incelenebilir.'],
  'yuvarlak-balon':['Öğretmenin seçtiği sıvı örnek konur; bir damıtma gösteriminde örneğin tuzlu su olabilir. Düzenekten gelen yoğunlaşmış sıvı başka bir kapta toplanır.'],
  'cam-huni':['Aktarma için içinden su gibi bir sıvı geçirilir. Süzmede hunide filtre kâğıdı bulunur; örneğin su-kum karışımındaki kum kâğıtta kalır. Huni bir saklama kabı değildir.'],
  'saat-cami':['Az miktarda tuz, şeker veya başka bir katı örnek yüzeyine konabilir. Beheri örtmek için kullanıldığında ise içine bir şey koymak gerekmez.'],
  petri:['Tuz kristalleri, kum taneleri gibi küçük katı örnekler düz tabanına yayılabilir. Bu sayede taneler üst üste gelmeden gözlenebilir.'],
  'dereceli-pipet':['Aktarılacak sıvı cam gövdeye alınır. Örneğin farklı hacimlerde su aktarmak için aynı pipetteki birden fazla çizgiden uygun olanı seçebilirsin.'],
  'numune-sisesi':['Kapak ve camla uyumlu bir örnek konur; örneğin gözlem için ayrılan bir su numunesi. Etiket üzerinde örneğin adı ve alınma tarihi yazabilir.'],
  damlalik:['Damlalar hâlinde verilecek sıvı alınır; örneğin su veya bir renk belirteci.']
 };
 const byModel={...history,...molecules,...structures};
 window.KV92StudyNotes={
  get(id,isTool){const data=isTool?tools[id]:byModel[id];return data?isTool?['İçine ne konur?',data[0]]:data:null;}
 };
})();
