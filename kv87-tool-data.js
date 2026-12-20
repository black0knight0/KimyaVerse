/* KimyaVerse original lathe profiles. Coordinates are illustrative, not fabrication dimensions.
   Profiles begin at the outside base and meet the inside at the rim.
   Optional trim bands are for surface styling only: [[minimum y, maximum y, light, dark]]. */
(() => {
  'use strict';
  window.KV87ToolData = [
    {
      id:'deney-tupu',name:'Deney tüpü',symbol:'∪',subtitle:'Küçük örnekleri gözleme',accent:'#99ddfa',scale:1.17,
      profile:[[-.99,.015],[-.985,.065],[-.958,.13],[-.919,.185],[-.864,.218],[-.802,.233],[-.73,.238],[.83,.238],[.91,.245],[.948,.267],[.973,.257],[.982,.227],[.957,.211],[.91,.203],[.83,.2],[-.72,.2],[-.79,.192],[-.847,.172],[-.893,.135],[-.926,.076],[-.938,.011]],
      lines:[],
      use:'Az miktardaki örneklerin rengini veya görünür değişimini gözlemek için kullanılır.',
      compare:'Yuvarlak taban düz zeminde dik durmaz. Beherin aksine deney tüpü, tüplükte desteklenir.',
      marks:[['Yuvarlatılmış dip',[0,-.865,.218],'Tüpün dip kısmı geniş ve düz değildir; tüplük dik durmasına yardım eder.'],['Kalın ağız kenarı',[0,.954,.258],'Açıklık boyunca uzanan yuvarlatılmış cam kenar.']]
    },
    {
      id:'yuvarlak-balon',name:'Yuvarlak dipli balon',symbol:'◯',subtitle:'Isıtma düzeneklerinde cam kap',accent:'#c5b9ff',scale:1.09,
      profile:[[-.97,.012],[-.966,.11],[-.943,.231],[-.889,.359],[-.807,.473],[-.704,.565],[-.586,.636],[-.456,.678],[-.32,.691],[-.18,.673],[-.049,.625],[.068,.551],[.172,.458],[.255,.353],[.329,.236],[.383,.154],[.451,.122],[.851,.122],[.945,.146],[.973,.142],[.973,.108],[.947,.101],[.842,.094],[.452,.094],[.37,.113],[.302,.19],[.223,.309],[.141,.409],[.04,.499],[-.068,.572],[-.196,.623],[-.327,.644],[-.452,.63],[-.572,.591],[-.687,.52],[-.78,.429],[-.857,.322],[-.904,.212],[-.926,.104],[-.932,.01]],
      lines:[],
      use:'Yuvarlak gövdesiyle kontrollü ısıtma ve damıtma gibi laboratuvar düzeneklerinde kullanılan cam kaptır.',
      compare:'Balon jojede tek hacim çizgisi vardır; yuvarlak dipli balon hassas hacim ayarlamak için kullanılmaz.',
      marks:[['Küresel gövde',[.3,-.41,.605],'Yuvarlak geometri düz bir taban oluşturmaz; uygun bir düzenek desteği gerekir.'],['Bağlantı boynu',[0,.86,.13],'Dar boyun, düzeneğe bağlantı yapılan bölümdür.']]
    },
    {
      id:'cam-huni',name:'Cam huni',symbol:'▽',subtitle:'Aktarma ve süzme',accent:'#78e3c9',scale:1.16,
      profile:[[-.97,.074],[-.945,.081],[-.415,.082],[-.35,.095],[-.274,.141],[-.15,.228],[.02,.346],[.2,.479],[.391,.621],[.514,.707],[.567,.74],[.598,.738],[.603,.707],[.559,.675],[.493,.639],[.363,.547],[.176,.406],[-.005,.282],[-.166,.17],[-.285,.091],[-.34,.056],[-.923,.05],[-.972,.052]],
      lines:[],
      use:'Sıvıyı dar ağızlı kaba yönlendirir. Uygun filtre kâğıdıyla katı ve sıvıyı ayırmada kullanılır.',
      compare:'Cam huni tek çıkışlıdır. Ayırma hunisi, bunun aksine, karışmayan sıvıları ayırmak için musluklu ayrı bir alettir.',
      marks:[['Konik çanak',[.1,.409,.614],'Geniş açıklık akışı dar çıkışa yönlendirir ve filtre kâğıdına yatak olur.'],['Açık çıkış',[0,-.89,.083],'Huni boynunun ucu açıktır; üzerinde musluk veya ölçü çizgisi yoktur.']]
    },
    {
      id:'saat-cami',name:'Saat camı',symbol:'◡',subtitle:'Sığ, yuvarlak cam',accent:'#9ae1fa',scale:1.25,
      profile:[[-.291,.012],[-.29,.15],[-.279,.33],[-.254,.5],[-.214,.656],[-.16,.795],[-.117,.876],[-.103,.892],[-.084,.89],[-.075,.876],[-.094,.796],[-.138,.654],[-.176,.499],[-.2,.325],[-.211,.154],[-.214,.01]],
      lines:[],
      use:'Az miktardaki katı örnekleri taşımak, gözlemek veya bir beherin ağzını geçici olarak örtmek için kullanılan sığ cam parçadır.',
      compare:'Saat camı kavisli tek parçadır. Petri kabı düz tabanlıdır ve ayrı bir kapağı vardır.',
      marks:[['İçbükey yüzey',[0,-.208,.104],'İçe doğru hafif kavis, küçük örneğin ortada kalmasına yardım eder.'],['Yuvarlak kenar',[0,-.095,.883],'Saat camı kenarında yüksek duvar veya kapak bağlantısı bulunmaz.']]
    },
    {
      id:'petri',name:'Petri kabı',symbol:'⊙',subtitle:'Kapaklı, sığ gözlem kabı',accent:'#ebb9f4',scale:1.22,
      profile:[[-.35,.012],[-.35,.735],[-.347,.788],[-.325,.82],[-.294,.828],[-.093,.828],[-.059,.825],[-.046,.808],[-.054,.785],[-.077,.781],[-.282,.78],[-.299,.753],[-.301,.01]],
      lines:[],
      use:'Örnekleri düz bir yüzey üzerinde yayarak gözlemek için kullanılan sığ kaptır. Normalde ayrı bir kapakla birlikte kullanılır.',
      compare:'Bu 3D çizimde görünür olması için kapak gösterilmez. Saat camına göre kenarı daha dik, tabanı düzdür.',
      marks:[['Düz taban',[0,-.305,.27],'Örnekleri sığ ve düz bir alanda gözlemek için yüzey sağlar.'],['Kısa yan duvar',[0,-.14,.824],'Tabanı çevreler; gerçek Petri kabında ayrı kapak duvarın üzerine oturur.']]
    },
    {
      id:'dereceli-pipet',name:'Dereceli pipet',symbol:'↧',subtitle:'Farklı hacimlerde aktarma',accent:'#ffc5ad',scale:1.12,
      profile:[[-1.02,.021],[-.991,.027],[-.856,.049],[-.717,.081],[-.64,.086],[.872,.086],[.933,.101],[.957,.098],[.965,.075],[.945,.06],[.899,.058],[-.632,.058],[-.72,.052],[-.855,.026],[-.995,.014]],
      lines:[[.7,.092,'0'],[.47,.092,'1'],[.24,.092,'2'],[.01,.092,'3'],[-.22,.092,'4'],[-.45,.092,'5 mL']],
      use:'Ölçeği sayesinde seçilen hacimlerde sıvı aktarır. Buradaki örnek 5 mL dereceli pipettir.',
      compare:'Hacimsel pipetin tek hedef çizgisi vardır; dereceli pipette birden çok ara hacim işaretlenir.',
      marks:[['Hacim dereceleri',[0,.24,.094],'Birden çok çizgi farklı hacimlerin okunmasını sağlar.'],['Dar çıkış ucu',[0,-.887,.046],'Sıvının çıkış bölümü. Aktarma için pipet doldurucu kullanılır.']]
    },
    {
      id:'numune-sisesi',name:'Numune şişesi',symbol:'◇',subtitle:'Örnekleri saklama ve etiketleme',accent:'#f2be73',scale:1.23,
      glassTone:['#edb367','#4d2d19'],
      profile:[[-.73,.013],[-.73,.393],[-.727,.438],[-.705,.474],[-.667,.492],[-.584,.5],[.222,.5],[.309,.487],[.371,.457],[.431,.407],[.488,.334],[.539,.255],[.592,.223],[.713,.223],[.732,.242],[.761,.241],[.786,.218],[.788,.199],[.746,.185],[.617,.183],[.563,.213],[.517,.288],[.465,.369],[.405,.424],[.334,.459],[.226,.467],[-.582,.467],[-.65,.446],[-.683,.402],[-.692,.012]],
      lines:[],
      use:'Numuneleri uygun kapak ve tanımlayıcı etiketle saklamak için kullanılan cam şişedir.',
      compare:'Kahverengi cam, ışığa duyarlı bazı numuneleri korumaya yardımcı olabilir. Görselde şişenin kapağı çıkarılmıştır.',
      marks:[['Kapak oturma ağzı',[0,.738,.242],'Uygun kapağın veya tıpanın oturduğu boyun.'],['Etiket yüzeyi',[0,-.14,.506],'Numunenin ne olduğunu ayırt etmek için etiket cam gövdenin dışına yerleştirilir.']]
    },
    {
      id:'damlalik',name:'Damlalık',symbol:'◆',subtitle:'Bir seferde az sıvı verme',accent:'#a8c9ff',scale:1.14,
      trims:[[.38,1.03,'#7391bd','#273650']],
      profile:[[-.994,.02],[-.963,.029],[-.817,.05],[-.689,.081],[-.627,.091],[.356,.091],[.382,.124],[.419,.156],[.491,.165],[.967,.165],[1.015,.149],[1.044,.11],[1.06,.049],[1.063,.01],[1.033,.009],[1.017,.051],[.993,.09],[.939,.13],[.5,.13],[.422,.122],[.347,.056],[-.628,.056],[-.71,.05],[-.89,.024],[-.98,.013]],
      lines:[],
      use:'Sıvıyı damlalar halinde aktarmak için kullanılan alet. Bu modelde cam uç ve sıkılabilir başlık birlikte gösterilir.',
      compare:'Damlaların hacmi değişebilir. Hassas hacim ölçmek gerektiğinde dereceli veya hacimsel pipet kullanılır.',
      marks:[['Sıkılabilir başlık',[0,.8,.166],'Esnek başlık basıncı değiştirir; cam uç sıvının geçiş yoludur.'],['Dar cam uç',[0,-.88,.045],'Sıvının damlalar halinde çıktığı uç.']]
    }
  ];
})();
