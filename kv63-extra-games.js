/* KV63: grade-scoped, playable mini-games; isolated from existing game engines. */
(function(){
"use strict";
const BANK={
9:[["Atomun merkezinde ne bulunur?","Çekirdek",["Elektron bulutu","İyon","Molekül"]],["Protonun yükü nedir?","Pozitif",["Negatif","Yüksüz","Değişken"]],["Atom numarası neyi gösterir?","Proton sayısı",["Nötron sayısı","Kütle","Katman sayısı"]],["Na hangi elementtir?","Sodyum",["Azot","Neon","Kalsiyum"]],["Suyun formülü nedir?","H₂O",["CO₂","O₂","NaCl"]],["Elektronun yükü nedir?","Negatif",["Pozitif","Yüksüz","İki"]],["Soy gazlardan biri hangisi?","Neon",["Klor","Sodyum","Magnezyum"]],["Periyodik tabloda yatay sıra nedir?","Periyot",["Grup","Blok","Orbital"]]],
10:[["Bir mol kaç taneciktir?","6,02 × 10²³",["100","22,4","12"]],["Asidin pH değeri genellikle nasıldır?","7'den küçük",["7'den büyük","Tam 7","Daima 14"]],["NaOH nasıl sınıflanır?","Baz",["Asit","Tuz","Element"]],["Kimyasal tepkimede korunan nedir?","Atom türü ve sayısı",["Molekül sayısı","Hacim","Renk"]],["HCl nedir?","Asit",["Baz","Soy gaz","Metal"]],["Nötr çözeltinin pH'ı yaklaşık kaçtır?","7",["1","14","0"]],["Çözelti hangi tür karışımdır?","Homojen",["Heterojen","Saf element","Bileşik"]],["Tepkime denklemi neden denkleştirilir?","Atom korunumu",["Renk eşitliği","Sıcaklık","Basınç"]]],
11:[["İdeal gaz denklemi hangisi?","PV=nRT",["F=ma","E=mc²","pH=-log V"]],["Ekzotermik tepkimede ne olur?","Isı açığa çıkar",["Isı alınır","Atom yok olur","Kütle artar"]],["Katalizör neyi değiştirir?","Aktivasyon enerjisini",["Denge sabitini","Atom türünü","Ürün formülünü"]],["Basınç birimi hangisidir?","Pascal",["Mol","Kelvin","Gram"]],["Endotermik tepkime nasıl ısı alışverişi yapar?","Isı alır",["Isı verir","Isı yoktur","Daima donar"]],["Tepkime hızı sıcaklıkla genellikle ne yapar?","Artar",["Sıfırlanır","Değişmez","Daima azalır"]],["Kelvin hangi büyüklüğün birimidir?","Sıcaklık",["Basınç","Hacim","Kütle"]],["Denge durumunda ileri ve geri hızlar?","Eşittir",["Sıfırdır","Farklıdır","Artar"]]],
12:[["Oksidasyon nedir?","Elektron verme",["Elektron alma","Proton alma","Nötron verme"]],["İndirgenme nedir?","Elektron alma",["Elektron verme","Isı verme","Buharlaşma"]],["Anot hangi olayın gerçekleştiği elektrottur?","Yükseltgenme",["İndirgenme","Nötrleşme","Yoğuşma"]],["Alkanların genel formülü?","CnH2n+2",["CnH2n","CnH2n-2","CnHn"]],["Esterleşmede genellikle ne oluşur?","Ester ve su",["Tuz ve hidrojen","Oksijen","Metal"]],["Elektroliz için gereken?","Elektrik enerjisi",["Güneş ışığı","Yalnızca basınç","Sürtünme"]],["Karbonun kaç değerlik elektronu vardır?","4",["2","6","8"]],["Alkenlerde hangi bağ bulunur?","Çift bağ",["Yalnız tek bağ","Üçlü bağ zorunlu","İyonik bağ"]]]
};
const MODES=[["Hızlı Tur","Doğru seçeneği bul"],["Doğru mu Yanlış mı","İfadeyi değerlendir"],["Zaman Avcısı","Süre bitmeden cevapla"],["Kimya Hafızası","Kavramı hatırla"],["Element Düellosu","Seri soruları çöz"],["Bilgi Merdiveni","Seviye seviye ilerle"],["Hata Avcısı","Yanlış şıkları ele"],["Kimya Maratonu","Arka arkaya puan topla"],["Kimya Tombalası","Kavramları kartta yakala"],["İpucu Dedektifi","İpuçlarıyla doğru kavramı bul"],["Üç Can Mücadelesi","Üç canla son bölüme ulaş"],["Gizli Kelime","Harfleri açarak cevabı bul"]];
const $=id=>document.getElementById(id);
const grade=()=>{try{let p=JSON.parse(localStorage.getItem("kv55_preferences_v1")||"null");return [9,10,11,12].includes(Number(p?.grade))?Number(p.grade):Number(document.querySelector("#kv55GradeSetting")?.value)||9}catch(_){return 9}};
function showGrade(){
 const g=grade(), student=(()=>{try{return JSON.parse(localStorage.getItem("kv55_preferences_v1")||"null")?.role!=="teacher"}catch(_){return true}})();
 const root=$("gameCards");if(!root)return;
 // Only the selected grade is shown for students; teachers retain their selectors.
 root.querySelectorAll("[data-kv63-grade]").forEach(x=>x.hidden=student&&Number(x.dataset.kv63Grade)!==g);
 root.querySelectorAll("[data-kv54-grade],[data-grade]").forEach(x=>{
   if(x.closest("#kv63Games"))return;
   const value=Number(x.dataset.kv54Grade||x.dataset.grade);
   if([9,10,11,12].includes(value))x.classList.toggle("kv63-grade-hidden",student&&value!==g);
 });
 const select=$("kv47GameGrade");if(select&&student&&select.value!==String(g)){select.value=String(g);select.dispatchEvent(new Event("change",{bubbles:true}));}
 root.querySelectorAll("[data-kv51-class]").forEach(x=>{const id=x.dataset.kv51Class;const cls=/^kv54-(balance|mol|separate)$/.test(id)?10:/^kv54-(gas|rate|equilibrium)$/.test(id)?11:/^kv54-(organic|cell|polymer)$/.test(id)?12:null;if(cls)x.classList.toggle("kv63-grade-hidden",student&&cls!==g);});
 const level=$("gamesLevel");if(level&&student)level.textContent=g+". Sınıf";
}
function start(g,mode){
 const play=$("playContent"),title=$("playTitle");if(!play)return;
 if(typeof window.go==="function")window.go("play");
 if(title)title.textContent=MODES[mode][0]+" · "+g+". sınıf";
 let index=0,score=0,remaining=90,ended=false,locked=false,streak=0,lives=3;
 const pool=[...BANK[g],...BANK[g]].sort(()=>Math.random()-.5);
 play.replaceChildren();
 const panel=document.createElement("section");panel.className="kv63-panel";play.append(panel);
 let timer=null;
 function draw(){
  if(ended)return;
  locked=false;
  if(index>=pool.length){finish();return}
  const q=pool[index],options=[q[1],...q[2]].sort(()=>Math.random()-.5);
  panel.replaceChildren();
  const h=document.createElement("h2");h.textContent=MODES[mode][0]+" · "+(index+1)+"/"+pool.length;
  const p=document.createElement("p");p.textContent=q[0];
  if(mode===2){const clock=document.createElement("p");clock.className="kv63-clock";clock.textContent="Kalan süre: "+remaining+" saniye";panel.append(clock);}
  const grid=document.createElement("div");grid.className="kv63-options";
  if(mode===3){p.textContent="Cevabı aklında tut: "+q[1];const reveal=document.createElement("button");reveal.type="button";reveal.textContent="Seçenekleri göster";reveal.onclick=()=>{reveal.remove();grid.hidden=false;p.textContent=q[0]};panel.append(reveal);grid.hidden=true;}
  if(mode===6){p.textContent="Hatalı seçenek hangisi? "+q[0];}
  if(mode===8){p.textContent="Kimya tombalası: "+q[0];}
  if(mode===9){p.textContent="İpucu: "+q[0];}
  if(mode===10){p.textContent="Kalan can: "+lives+" · "+q[0];}
  if(mode===11){p.textContent="Gizli cevap: "+q[1].replace(/[^\\s]/g,"_")+" · "+q[0];}
  const s=document.createElement("p");s.textContent="Puan: "+score;
  if(mode===6){options.splice(0,options.length,...[q[1],q[2][0]].sort(()=>Math.random()-.5));}
  options.forEach(opt=>{const b=document.createElement("button");b.type="button";b.textContent=opt;b.onclick=()=>{
    if(ended||locked)return;
    locked=true;
    const correct=mode===6?opt!==q[1]:opt===q[1];streak=correct?streak+1:0;if(mode===10&&!correct)lives--;score+=correct?(mode===4?10+Math.min(streak,5)*2:10):0;
    grid.querySelectorAll("button").forEach(x=>x.disabled=true);
    b.classList.add(correct?"kv63-correct":"kv63-wrong");
    const msg=document.createElement("p");msg.textContent=correct?"Doğru!":"Doğru cevap: "+(mode===6?q[2][0]:q[1]);panel.append(msg);
    setTimeout(()=>{if(!ended){if(mode===10&&lives<=0){finish();return}index++;draw()}},650);
  };grid.append(b)});
  panel.append(h,s,p,grid);
 }
 function finish(){ended=true;if(timer)clearInterval(timer);panel.replaceChildren();const h=document.createElement("h2");h.textContent="Tur tamamlandı · "+score+" puan";const b=document.createElement("button");b.textContent="Tekrar oyna";b.onclick=()=>start(g,mode);const back=document.createElement("button");back.textContent="Oyunlara dön";back.onclick=()=>window.go?.("games");panel.append(h,b,back);}
 draw();
 if(mode===2){timer=setInterval(()=>{if(ended){clearInterval(timer);return}remaining--;const clock=panel.querySelector(".kv63-clock");if(clock)clock.textContent="Kalan süre: "+remaining+" saniye";if(remaining<=0)finish()},1000);}
}
function mount(){
 const grid=$("gameCards");if(!grid)return;
 let box=$("kv63Games");if(!box){box=document.createElement("div");box.id="kv63Games";grid.append(box);
 for(let g=9;g<=12;g++)MODES.forEach((m,i)=>{
  const card=document.createElement("button");card.type="button";card.className="kv63-game-card";card.dataset.kv63Grade=String(g);
  const cover=document.createElement("div");cover.className="kv63-cover";cover.textContent=["⚛","✓","⏱","◇","✦","△","◎","∞","▦","⌕","♥","?"][i];
  const label=document.createElement("small");label.textContent=g+". SINIF · "+(i+1)+". OYUN";
  const name=document.createElement("strong");name.textContent=m[0];
  const desc=document.createElement("p");desc.textContent=m[1];
  card.append(cover,label,name,desc);card.onclick=()=>start(g,i);box.append(card);
 });}
 showGrade();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(mount,500));else setTimeout(mount,500);
document.addEventListener("change",e=>{if(["kv55GradeSetting","kv47GameGrade","profileGrade"].includes(e.target?.id))setTimeout(showGrade,50)});
window.addEventListener("storage",showGrade);
setInterval(()=>{if($("games")?.classList.contains("active")){mount();showGrade()}},1600);
})();