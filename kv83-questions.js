/* KimyaVerse • Periyodik tablo soru bankası. Nötr atomlar, temel hâl. */
(() => {
  'use strict';
  const names = {group:'Grup',period:'Periyot',block:'Blok',type:'Element türü',idea:'Yorum sorusu'};
  const periods=['1','2','3','4'],groups=['1A','2A','3A','4A','5A','6A','7A','8A'],blocks=['s','p','d','f'],types=['Metal','Ametal','Yarı metal'];
  const endShell=['','1s¹','1s²','2s¹','2s²','2p¹','2p²','2p³','2p⁴','2p⁵','2p⁶','3s¹','3s²','3p¹','3p²','3p³','3p⁴','3p⁵','3p⁶','4s¹','4s²'];
  const elementType={alkali:'Metal',earth:'Metal',post:'Metal',transition:'Metal',metalloid:'Yarı metal',nonmetal:'Ametal',halogen:'Ametal',noble:'Ametal'};
  const shuffle = items => {const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out;};
  const e=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
  function b(text,fn,cls='kv80-btn'){const node=e('button',text,cls);node.type='button';node.onclick=fn;return node;}
  const q=(topic,stem,answer,choices,why)=>({topic,stem,answer,choices,why});
  const concepts=[
    ['Aynı periyotta olan iki element kesinlikle neyi paylaşır?', 'Elektron bulunan en dış katman numarasını', ['Son katmandaki elektron sayısını','Atom numarasını','Aynı element ailesini'], 'Periyot satırı gösterir. Örneğin Na ve Cl 3. periyottadır ama aynı grupta değildir.'],
    ['Na ve Li neden aynı A grubundadır?', 'Son katmanlarında birer elektron bulunur', ['İkisinde de aynı sayıda elektron vardır','Elektron bulunan katman sayıları aynıdır','Her ikisi de soy gazdır'], 'Li’nin dizilimi 2–1, Na’nınki 2–8–1’dir. İkisinin de son katmanında 1 elektron vardır.'],
    ['Hidrojen için hangisi doğrudur?', '1. gruptadır ama alkali metal değildir', ['1. gruptadır ve alkali metaldir','2. gruptadır ve toprak alkali metaldir','18. gruptadır ve soy gazdır'], 'Hidrojenin son katmanında bir elektron vardır, ancak özellikleri alkali metallerden farklıdır.'],
    ['Helyum hangi iki sınıflandırmayı birlikte taşır?', 's bloğu ve 18. grup', ['p bloğu ve 18. grup','s bloğu ve 2. grup','p bloğu ve 2. grup'], 'Helyumun dizilimi 1s²’dir. İlk katmanı doludur ve soy gazlarla birlikte 18. gruptadır.'],
    ['Na ve Al’nin ikisi de 3. periyotta. Blokları için hangisi doğrudur?', 'Na s bloğunda, Al p bloğundadır', ['Her ikisi de s bloğundadır','Her ikisi de p bloğundadır','Na p bloğunda, Al s bloğundadır'], 'Na’nın son dolan alt kabuğu 3s, Al’nin 3p’dir. Katman numarası aynı, alt kabuk harfi farklıdır.'],
    ['Periyodik tabloda sütunun adı nedir?', 'Grup', ['Periyot','Atom numarası','Elektron katmanı'], 'Sütunlar grupları, satırlar periyotları gösterir.'],
    ['A grubu gösteriminde 7A’nın modern grup numarası nedir?', '17', ['7','8','18'], '7A, halojenlerin bulunduğu 17. gruptur.'],
    ['Bir atomun elektron dizilimi katmanlara göre 2–8–7. Hangi bilgi çıkar?', '3. periyotta ve 7A grubundadır', ['2. periyotta ve 7A grubundadır','3. periyotta ve 8A grubundadır','7. periyotta ve 3A grubundadır'], 'Üç katmanda elektron var ve son katmanda 7 elektron var.'],
    ['Aynı grupta Li’den K’ye doğru atom yarıçapı genel olarak nasıl değişir?', 'Artar', ['Azalır','Değişmez','Önce azalır sonra artar'], 'Aşağıya doğru elektron bulunan katman sayısı arttığından yarıçap genel olarak artar.'],
    ['Na ile Cl aynı periyotta. Hangisi bağ elektronlarını daha güçlü çeker?', 'Cl', ['Na','İkisi eşit','İkisi de bağ elektronu çekmez'], 'Pauling ölçeğinde Cl’nin elektronegatifliği 3,16; Na’nın 0,93’tür.'],
    ['İlk iyonlaşma enerjisi neyi ölçer?', 'Gaz hâlindeki nötr atomdan ilk elektronu koparmak için gereken enerjiyi', ['Bir iyonun çekirdeğini ayırmak için gereken enerjiyi','Bir mol suyu buharlaştırmak için gereken enerjiyi','İki atoma birden elektron eklerken çıkan enerjiyi'], 'Ölçülen işlem, nötr gaz atomundan bir elektron uzaklaştırmaktır.'],
    ['He, Ne ve Ar için Pauling grafiğinde “veri yok” görünmesi ne demek?', 'Bu çizelgede Pauling değeri verilmemiştir', ['Elektronegatiflikleri kesinlikle sıfırdır','Hepsi s bloğundadır','Hepsinin ilk iyonlaşma enerjisi sıfırdır'], 'Eksik bir veri sıfır değildir. İlk iyonlaşma enerjisi ayrı bir özelliktir.']
  ];
  function makeBank({basic,shell20,aGroup,blockOf}) {
    const bank=[];
    for(const d of basic){
      const label=d.name+' ('+d.sym+')',s=shell20[d.z];
      bank.push(q('period',label+' hangi periyottadır?',String(d.period),periods,
        label+' için elektron bulunan katmanlar '+s.join('–')+' şeklinde; '+s.length+' katman vardır.'));
      bank.push(q('group',label+' hangi A grubundadır?',aGroup(d),groups,
        d.z===2?'Helyum 1s² ile dolu bir ilk katmana sahiptir ve 8A (18) grubundadır.':'Son katmanda '+s.at(-1)+' elektron vardır; '+aGroup(d)+' grubu, modern gösterimde '+d.group+'. gruptur.'));
      bank.push(q('block',label+' hangi bloktadır?',blockOf(d),blocks,'Son dolan alt kabuk '+endShell[d.z]+'. Harfi '+blockOf(d)+' olduğu için '+blockOf(d)+' bloğundadır.'));
      bank.push(q('type',label+' metal, ametal ya da yarı metalden hangisidir?',elementType[d.cat],types,d.sym+' → '+d.category+((d.cat==='noble'||d.cat==='halogen')?'; bu element ametal olarak sınıflandırılır.':'.')));
    }
    return bank.concat(concepts.map(([stem,answer,distractors,why])=>q('idea',stem,answer,[answer,...distractors],why)));
  }
  function mount(host,helpers) {
    const bank=makeBank(helpers),runArea=e('div',null,'kv83-question-area');
    const head=e('div',null,'kv83-question-head'),headCopy=e('div');
    headCopy.append(e('h3','Soru bankası'),e('p',bank.length+' farklı soru · Grup, periyot, blok, element türü ve yorum.' ));
    head.append(headCopy,helpers.openTableButton());host.append(head);
    const startView=e('div',null,'kv83-question-setup');
    const length=e('select');length.setAttribute('aria-label','Soru sayısı');
    for(const [n,label] of [[20,'20 soru'],[40,'40 soru'],[bank.length,'Tüm sorular ('+bank.length+')']]){const opt=e('option',label);opt.value=n;length.append(opt);}
    const description=e('p','Her turda sorular karışır, aynı soru o turda tekrar gelmez. Doğru yanıtı neden doğru olduğuyla birlikte görürsün.');
    startView.append(length,b('Başlat',()=>start(shuffle(bank).slice(0,+length.value),false)),description);
    const source=e('a','MEB 9. sınıf Etkileşim teması','kv83-question-source');source.href='https://tymm.meb.gov.tr/kimya-dersi/unite/92';source.target='_blank';source.rel='noopener noreferrer';
    host.append(startView,runArea,source);
    let run;
    function start(pool,retry){
      startView.hidden=true;run={pool,retry,index:0,score:0,missed:[]};draw();
      runArea.querySelector('h3')?.focus();
    }
    function draw(){
      runArea.replaceChildren();
      if(run.index===run.pool.length){
        runArea.append(e('h3',run.score+' / '+run.pool.length+' doğru'),e('p',run.missed.length?'İstersen sadece yanlış yaptığın soruları yeniden dene.':'Bu turdaki bütün sorular doğru.'));
        if(run.missed.length)runArea.append(b('Yanlışları tekrar et',()=>start(shuffle(run.missed),true)));
        runArea.append(b('Yeni tur seç',()=>{runArea.replaceChildren();startView.hidden=false;length.focus();}));
        runArea.querySelector('h3').tabIndex=-1;
        return;
      }
      const item=run.pool[run.index];
      const band=e('div',null,'kv83-question-band');
      band.append(e('small',names[item.topic]+(run.retry?' · Tekrar':'')),e('small',(run.index+1)+' / '+run.pool.length+' · '+run.score+' doğru'));
      const bar=e('progress');bar.max=run.pool.length;bar.value=run.index;bar.setAttribute('aria-label','Tur ilerlemesi');
      const title=e('h3',item.stem);title.tabIndex=-1;
      const choices=e('div',null,'kv80-answers'),feedback=e('p',null,'kv83-question-feedback');feedback.setAttribute('role','status');
      const next=b(run.index===run.pool.length-1?'Sonucu gör':'Sonraki soru',()=>{run.index++;draw();runArea.querySelector('h3')?.focus()});next.hidden=true;
      const opts=shuffle([item.answer,...shuffle(item.choices.filter(choice=>choice!==item.answer)).slice(0,3)]);
      let answered=false;
      for(const choice of opts) choices.append(b(choice,event=>{
        if(answered)return;answered=true;
        const correct=choice===item.answer;
        if(correct)run.score++;else run.missed.push(item);
        for(const option of choices.children){option.disabled=true;if(option.textContent===item.answer)option.classList.add('right');else if(option===event.currentTarget)option.classList.add('wrong');}
        feedback.replaceChildren(e('strong',correct?'Doğru!':'Doğru cevap: '+item.answer),document.createTextNode(' '+item.why));
        bar.value=run.index+1;next.hidden=false;next.focus({preventScroll:true});
      }));
      runArea.append(band,bar,title,choices,feedback,next);
    }
  }
  window.KV83Questions={mount};
})();
