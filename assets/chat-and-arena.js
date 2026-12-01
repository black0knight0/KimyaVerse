/* KimyaVerse 15: Yalnızca istenen ekler — ana ders, test, 3D, pH ve kayıt kuralları değiştirilmez. */
'use strict';
(function(){
  const nav = document.getElementById('kv15ProfileMenu');
  const trigger = document.getElementById('headerProfile');
  if(nav && trigger){
    trigger.onclick = function(event){event.stopPropagation();const open=nav.hasAttribute('hidden');nav.toggleAttribute('hidden',!open);trigger.setAttribute('aria-expanded',String(open));};
    nav.querySelectorAll('[data-profile-link]').forEach(btn=>btn.onclick=()=>{nav.setAttribute('hidden','');trigger.setAttribute('aria-expanded','false');go(btn.dataset.profileLink)});
    document.addEventListener('click',event=>{if(!event.target.closest('.kv15-profile-wrap')){nav.setAttribute('hidden','');trigger.setAttribute('aria-expanded','false')}});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'){nav.setAttribute('hidden','');trigger.setAttribute('aria-expanded','false')}});
  }
})();

// 1. Kartların illüstrasyonları HTML içinde kodla çizilmiş SVG'dir. İnternet bağlantısı gerekmez.
const KV15_CARD_NAMES=['electron','lewis','quiz','unit','memory','arena'];
const kv15RenderOldGameCards = renderGameCards;
renderGameCards=function(){
  kv15RenderOldGameCards();
  document.querySelectorAll('#gameCards .card').forEach((card,index)=>{
    const image=card.querySelector('.cardphoto');
    if(!image)return;
    image.classList.add('kv15-game-art','kv15-art-'+(KV15_CARD_NAMES[index]||'quiz'));
    const badge=image.querySelector('.num');if(badge)badge.textContent=['ELEKTRON DİZİLİMİ','LEWIS YAPILARI','KARIŞIK TEST','ÜNİTE TESTİ','HAFIZA OYUNU','SINIF ARENASI'][index]||'KİMYAVERSE';
    if(index===5){const p=card.querySelector('.cardbody p');if(p)p.textContent='İstediğin kadar takımla süreli sınıf yarışması; kazanana kupa!';}
  });
};
renderGameCards();

// 2. KimyaBot: çevrimdışı cevaplayıcı korunur, konuşmalar yalnızca cihazda saklanır.
const KV15_CHAT_KEY='kimyaverse15_bot_gecmis';
let kv15Conversations=[];
let kv15ActiveChat='';
function kv15ChatSave(){try{localStorage.setItem(KV15_CHAT_KEY,JSON.stringify({chats:kv15Conversations.slice(0,35),active:kv15ActiveChat}))}catch(e){console.warn('Sohbet geçmişi kaydedilemedi',e)}}
function kv15ChatInit(){
 try{const x=JSON.parse(localStorage.getItem(KV15_CHAT_KEY)||'{}');kv15Conversations=Array.isArray(x.chats)?x.chats.filter(v=>v&&typeof v.id==='string'&&Array.isArray(v.messages)).slice(0,35):[];kv15ActiveChat=typeof x.active==='string'?x.active:''}catch{}
 if(!kv15Conversations.some(x=>x.id===kv15ActiveChat))kv15NewChat(false);
 kv15ChatRender();
}
function kv15NewChat(render=true){
 const x={id:String(Date.now())+'-'+Math.random().toString(36).slice(2,7),title:'Yeni sohbet',time:Date.now(),messages:[]};
 kv15Conversations.unshift(x);kv15Conversations=kv15Conversations.slice(0,35);kv15ActiveChat=x.id;kv15ChatSave();if(render)kv15ChatRender();
}
function kv15Current(){return kv15Conversations.find(x=>x.id===kv15ActiveChat)}
function kv15LoadChat(id){if(!kv15Conversations.some(x=>x.id===id))return;kv15ActiveChat=id;kv15ChatSave();kv15ChatRender()}
function kv15DeleteChat(id){const wasActive=id===kv15ActiveChat;kv15Conversations=kv15Conversations.filter(x=>x.id!==id);if(wasActive){if(kv15Conversations.length)kv15ActiveChat=kv15Conversations[0].id;else kv15NewChat(false)}kv15ChatSave();kv15ChatRender()}
function kv15ChatRender(){
 const list=document.getElementById('kv15History');
 const log=document.getElementById('mainChat');if(!list||!log)return;
 list.replaceChildren();
 kv15Conversations.forEach(chat=>{
  const item=document.createElement('div');item.className='kv15-history-item'+(chat.id===kv15ActiveChat?' selected':'');
  const open=document.createElement('button');open.type='button';open.className='kv15-history-open';open.title=chat.title;open.textContent='◷ '+chat.title;open.onclick=()=>kv15LoadChat(chat.id);
  const del=document.createElement('button');del.type='button';del.className='kv15-history-delete';del.textContent='×';del.title='Bu sohbeti sil';del.setAttribute('aria-label',chat.title+' sohbetini sil');del.onclick=()=>kv15DeleteChat(chat.id);
  item.append(open,del);list.append(item);
 });
 log.replaceChildren();const chat=kv15Current();if(!chat||!chat.messages.length){const intro=document.createElement('div');intro.className='bubble';intro.textContent='Merhaba! Atom, Lewis, asit–baz veya periyodik tablo hakkında soru sorabilirsin. Geçmiş sohbetlerin sol tarafta saklanır.';log.append(intro)}
 else chat.messages.forEach(m=>{const bubble=document.createElement('div');bubble.className='bubble'+(m.role==='user'?' user':'');bubble.textContent=String(m.text).slice(0,4000);log.append(bubble)});
 log.scrollTop=log.scrollHeight;
 const num=document.getElementById('kv15HistoryCount');if(num)num.textContent=kv15Conversations.length+' sohbet';
}
const kv15BaseAskBot=askBot;
askBot=function(place){
 if(place!=='main')return kv15BaseAskBot(place);
 const field=document.getElementById('mainAsk');const q=field.value.trim().slice(0,1200);if(!q)return;
 let chat=kv15Current();if(!chat){kv15NewChat(false);chat=kv15Current()}
 if(chat.messages.length===0){chat.title=q.length>29?q.slice(0,27)+'…':q}
 chat.messages.push({role:'user',text:q},{role:'bot',text:replyBot(q)});chat.messages=chat.messages.slice(-120);chat.time=Date.now();
 kv15Conversations.sort((a,b)=>b.time-a.time);kv15ChatSave();field.value='';kv15ChatRender();
};
kv15ChatInit();

// 4. Sınıf Arenası — sınırsız takım, sıra, puan, bağımsız süre ve kupalı bitiş.
const kv15Arena={teams:[],rounds:5,duration:20,grade:9,index:0,questions:[],id:'',locked:false,end:0,ticker:null};
function kv15StopClock(){if(kv15Arena.ticker){clearInterval(kv15Arena.ticker);kv15Arena.ticker=null}}
function kv15ArenaAddTeam(name=''){
 const body=document.getElementById('kv15TeamRows');if(!body)return;
 const row=document.createElement('div');row.className='kv15-team-row';
 const input=document.createElement('input');input.type='text';input.maxLength=36;input.placeholder='Takım adı — örn. Atom Avcıları';input.value=name||'Takım '+(body.children.length+1);input.setAttribute('aria-label','Takım adı');
 const remove=document.createElement('button');remove.type='button';remove.className='btn alt small';remove.textContent='− Sil';remove.onclick=()=>{if(body.children.length<=2){toast('En az iki takım olmalı');return}row.remove();kv15ArenaUpdateTeamCount()};row.append(input,remove);body.append(row);kv15ArenaUpdateTeamCount();
}
function kv15ArenaUpdateTeamCount(){const n=document.querySelectorAll('#kv15TeamRows .kv15-team-row').length;const el=document.getElementById('kv15TeamCount');if(el)el.textContent=n+' takım';}
function kv15ArenaSetup(){
 kv15StopClock();kv15Arena.teams=[];kv15Arena.index=0;
 document.getElementById('playTitle').textContent='KimyaVerse • Sınıf Arenası';
 document.getElementById('playSubtitle').textContent='Süreli kimya soruları • Sınırsız takım • Canlı sıralama';
 document.getElementById('playContent').innerHTML=`<div class="kv15-arena-shell"><div class="kv15-arena-heading"><div><span class="kv15-kicker">TAKIM YARIŞMASI</span><h2>KimyaVerse Arena</h2><p>Arkadaşlarınla aynı ekranda yarış. Takımları oluştur, sınıfı ve zamanı seç, kupayı kap!</p></div><span class="kv15-trophy-mini" aria-hidden="true">🏆</span></div><div class="kv15-arena-settings"><div class="kv15-team-editor"><div class="kv15-between"><h3>Takımlar</h3><span id="kv15TeamCount" class="pill">2 takım</span></div><div id="kv15TeamRows"></div><button class="btn alt" onclick="kv15ArenaAddTeam()" type="button">＋ Takım ekle — Sınırsız</button><p class="hint">Her takım sırayla cevap verir. İstersen istediğin kadar takım ekleyebilirsin.</p></div><div class="kv15-arena-options"><h3>Yarışma kuralları</h3><label>Sınıf<select id="kv15ArenaGrade"><option value="9">9. sınıf</option><option value="10">10. sınıf</option><option value="11">11. sınıf</option><option value="12">12. sınıf</option></select></label><label>Takım başına soru sayısı<select id="kv15ArenaRounds"><option value="3">3 soru</option><option value="5" selected>5 soru</option><option value="10">10 soru</option><option value="15">15 soru</option><option value="20">20 soru</option></select></label><label>Her soru için süre<select id="kv15ArenaDuration"><option value="10">10 saniye</option><option value="15">15 saniye</option><option value="20" selected>20 saniye</option><option value="30">30 saniye</option><option value="45">45 saniye</option><option value="60">60 saniye</option></select></label><div class="kv15-rules"><b>Doğru:</b> +10 puan &nbsp; <b>Yanlış / süre aşımı:</b> −5 puan. Genel puan tablosuna da işlenir.</div><button class="btn kv15-start" type="button" onclick="kv15ArenaBegin()">Yarışmayı başlat →</button></div></div></div>`;
 kv15ArenaAddTeam('Takım 1');kv15ArenaAddTeam('Takım 2');document.getElementById('kv15ArenaGrade').value=String(state.grade);
}
function kv15ArenaBegin(){
 const list=[...document.querySelectorAll('#kv15TeamRows input')].map((x,i)=>x.value.trim().slice(0,36)||'Takım '+(i+1));
 if(list.length<2){toast('En az iki takım ekle');return}
 kv15StopClock();kv15Arena.teams=list.map((name,i)=>({name,score:0,correct:0,wrong:0,id:i}));
 kv15Arena.rounds=Number(document.getElementById('kv15ArenaRounds').value)||5;
 kv15Arena.duration=Number(document.getElementById('kv15ArenaDuration').value)||20;
 kv15Arena.grade=Number(document.getElementById('kv15ArenaGrade').value)||state.grade;
 kv15Arena.id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 kv15Arena.index=0;
 kv15Arena.questions=kvShuffle(KV_GRADE_BANK[kv15Arena.grade]);kv15ArenaQuestion();
}
function kv15ArenaLeaderboard(activeIndex){
 const teams=kv15Arena.teams;
 return `<div class="kv15-leaderboard">${teams.map((team,i)=>`<div class="kv15-leader ${i===activeIndex?'current':''}"><span class="kv15-team-dot" style="--team-hue:${(i*61+190)%360}"></span><span class="kv15-team-name">${KV_HTML(team.name)}</span><b>${team.score} <small>puan</small></b></div>`).join('')}</div>`;
}
function kv15ArenaQuestion(){
 kv15StopClock();kv15Arena.locked=false;
 const total=kv15Arena.rounds*kv15Arena.teams.length;
 if(kv15Arena.index>=total){kv15ArenaFinish();return}
 const currentIndex=kv15Arena.index%kv15Arena.teams.length;
 const team=kv15Arena.teams[currentIndex];
 if(kv15Arena.index>0&&kv15Arena.index%kv15Arena.questions.length===0)kv15Arena.questions=kvShuffle(KV_GRADE_BANK[kv15Arena.grade]);
 const q=kv15Arena.questions[kv15Arena.index%kv15Arena.questions.length];
 const currentRound=Math.floor(kv15Arena.index/kv15Arena.teams.length)+1;
 document.getElementById('playContent').innerHTML=`<div class="kv15-arena-play"><div class="kv15-between"><div><span class="kv15-kicker">TUR ${currentRound} / ${kv15Arena.rounds}</span><h2>${KV_HTML(team.name)} <span class="kv15-subtle">sıra sende!</span></h2></div><button type="button" class="btn ghost small" onclick="kv15ArenaSetup()">Yarışmadan çık</button></div>${kv15ArenaLeaderboard(currentIndex)}<section class="kv15-arena-question"><div class="kv15-between"><span>${kv15Arena.grade}. Sınıf · ${KV_HTML(q.topic)}</span><strong id="kv15ArenaTime">${kv15Arena.duration} sn</strong></div><div class="kv15-timer-track"><div id="kv15ArenaBar" style="width:100%"></div></div><h2>${KV_HTML(q.q)}</h2><div class="answers kv15-answer-grid">${q.choices.map((a,i)=>`<button type="button" data-kv15-choice="${i}"><strong>${String.fromCharCode(65+i)}</strong> ${KV_HTML(a)}</button>`).join('')}</div><div id="kv15ArenaResult" class="kv15-answer-result hidden" role="status"></div><div class="kv15-between"><button class="btn alt small" type="button" onclick="kv15ArenaHint()">💡 İpucu</button><button class="btn hidden" id="kv15ArenaNext" type="button" onclick="kv15ArenaNext()">Sonraki takım →</button></div><p class="hint hidden" id="kv15ArenaHintBox"></p></section></div>`;
 document.querySelectorAll('[data-kv15-choice]').forEach(b=>b.addEventListener('click',()=>kv15ArenaAnswer(Number(b.dataset.kv15Choice))));
 kv15Arena.end=Date.now()+kv15Arena.duration*1000;
 kv15Arena.ticker=setInterval(()=>{
  const remain=Math.max(0,kv15Arena.end-Date.now());const sec=Math.ceil(remain/1000);
  const el=document.getElementById('kv15ArenaTime'),bar=document.getElementById('kv15ArenaBar');
  if(el)el.textContent=sec+' sn';if(bar)bar.style.width=(100*remain/(kv15Arena.duration*1000)).toFixed(1)+'%';
  if(!remain)kv15ArenaAnswer(-1);
 },100);
}
function kv15ArenaHint(){
 const q=kv15Arena.questions[kv15Arena.index%kv15Arena.questions.length],hint=document.getElementById('kv15ArenaHintBox');
 if(hint){hint.textContent=q.hint||'Sorudaki anahtar kelimeyi düşün, diğer seçenekleri ele.';hint.classList.remove('hidden')}
}
function kv15ArenaAnswer(choice){
 if(kv15Arena.locked)return;kv15Arena.locked=true;kv15StopClock();
 const q=kv15Arena.questions[kv15Arena.index%kv15Arena.questions.length];const team=kv15Arena.teams[kv15Arena.index%kv15Arena.teams.length];
 const correct=choice===q.answer;team.score+=correct?10:-5;if(correct)team.correct++;else team.wrong++;
 kvAwardAnswer(correct,'kv15arena-'+kv15Arena.id+'-'+kv15Arena.index,q.explanation);
 document.querySelectorAll('[data-kv15-choice]').forEach(b=>{const n=Number(b.dataset.kv15Choice);b.disabled=true;b.classList.toggle('correct',n===q.answer);b.classList.toggle('wrong',choice===n&&!correct)});
 const box=document.getElementById('kv15ArenaResult');if(box){box.classList.remove('hidden');box.classList.add(correct?'is-correct':'is-wrong');const msg=(choice<0?'Süre doldu! ':correct?'Doğru cevap! +10 puan. ':'Yanlış cevap! −5 puan. ');box.textContent=msg+'Doğru cevap: '+q.choices[q.answer]+'. '+q.explanation;}
 const next=document.getElementById('kv15ArenaNext');if(next){next.classList.remove('hidden');const end=kv15Arena.index>=kv15Arena.rounds*kv15Arena.teams.length-1;next.textContent=end?'Kupayı göster →':'Sonraki takım →'}
}
function kv15ArenaNext(){if(!kv15Arena.locked)return;kv15Arena.index++;kv15ArenaQuestion()}
function kv15ArenaFinish(){
 kv15StopClock();const teams=[...kv15Arena.teams].sort((a,b)=>b.score-a.score);const best=teams[0].score;const winners=teams.filter(x=>x.score===best);
 let winnerNames=winners.map(x=>x.name).join(' & ');document.getElementById('playContent').innerHTML=`<div class="kv15-winner-screen"><div class="kv15-celebration" id="kv15Celebration"></div><span class="kv15-kicker">KİMYAVERSE ARENA • FİNAL</span><div class="kv15-winner-cup" role="img" aria-label="Birinci takımın kupası">🏆</div><h1>${winners.length>1?'Şampiyonlar!':'Şampiyon Takım!'}</h1><h2 id="kv15WinnerName"></h2><p>${best} puan · ${kv15Arena.rounds} tur · ${kv15Arena.teams.length} takım</p><div class="kv15-podium">${teams.map((p,i)=>`<div class="kv15-rank"><span>${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</span><b>${KV_HTML(p.name)}</b><strong>${p.score} puan</strong><small>${p.correct} doğru · ${p.wrong} yanlış</small></div>`).join('')}</div><div class="actionrow"><button class="btn" onclick="kv15ArenaSetup()">Yeni yarışma kur →</button><button class="btn alt" onclick="go('games')">Oyunlara dön</button></div></div>`;
 document.getElementById('kv15WinnerName').textContent=winnerNames;
 const layer=document.getElementById('kv15Celebration');const palette=['#a88cff','#3ee2fb','#fbd073','#e56df9','#85ffce','#ffffff'];
 for(let i=0;i<90;i++){const part=document.createElement('span');part.className='kv15-confetti';part.style.setProperty('--left',((i*57+31)%100)+'%');part.style.setProperty('--delay',((i*13)%31/10)+'s');part.style.setProperty('--duration',(3+((i*7)%25)/10)+'s');part.style.setProperty('--color',palette[i%palette.length]);layer.append(part)}
 kvSound('badge');state.gameCount++;store();checkBadges();
}
// Orijinal arena yerine yeni çok takımlı motor çalışır; diğer oyunlar değiştirilmez.
renderArena=function(reset=false){kv15ArenaSetup()};
const kv15BaseGo=go;
go=function(id){if(document.getElementById('play')?.classList.contains('active')&&id!=='play')kv15StopClock();kv15BaseGo(id);if(id==='bot')kv15ChatRender();};
// İsim girilmediyse takım sayısı arttıkça varsayılan adlar görünür.
