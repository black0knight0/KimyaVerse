/* KimyaVerse 22 — çevrimiçi lig: Supabase RPC doğrulamalı mini sınav
   Çevrimiçi puanlar yalnızca sunucuda doğrulanan cevaplardan oluşur; kişisel oyun puanları ayrı tutulur. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const E=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=String(txt);return el};
let root=null,status=null,board=null,question=null,aliasField=null,gradeField=null,current=null,busy=false,lastUser=null,needsRefresh=true;
let leagueRealtime=null,leagueRealtimeClient=null,leagueRealtimeUser=null,leagueRefreshTimer=null;
function client(){try{return typeof kv17AuthClient!=='undefined'?kv17AuthClient:null}catch(_){return null}}
function session(){try{return typeof kv17Session!=='undefined'?kv17Session:null}catch(_){return null}}
function text(el,str){if(el)el.textContent=str}
function statusMessage(message,type=''){text(status,message);status.dataset.kind=type}
function isVisible(){return !!($('kv22')?.classList.contains('active'))}
async function rpc(name,params={}){const c=client();if(!c)throw Error('Hesap bağlantısı hazır değil. Sayfayı internete bağlıyken aç.');const r=await c.rpc(name,params);if(r.error)throw r.error;return r.data}
function explainError(err){const m=String(err?.message||err||'Bilinmeyen hata');if(/JWT|not authenticated|Giriş gerekli|401|403/i.test(m))return 'Lig için hesabına tekrar giriş yap.';
return 'Lig bağlantısı kurulamadı. Biraz sonra tekrar dene.'}
function clear(el){if(el)el.replaceChildren()}
function control(textValue,handler,secondary=false){const b=E('button','btn small'+(secondary?' alt':''),textValue);b.type='button';b.addEventListener('click',handler);return b}
function showGuest(){if(!root)return;clear(question);clear(board);root.querySelector('.kv22-online-actions').hidden=true;statusMessage('Çevrimiçi lig için hesapla giriş yap. Kişisel lig ve bilgi kartları giriş yapmadan çalışır.');
question.append(E('p','kv22-online-note','Bu sıralama sunucuda doğrulanan lig soruları ve diğer testlerin cevaplarından oluşur. Kişisel oyun puanları ayrı tutulur.'));
question.append(control('Hesaba Git',()=>{if(typeof go==='function')go('account')},true));}
async function refresh(force=false){if(!root||!isVisible())return;
const s=session(),uid=s?.user?.id||null;
if(!uid){lastUser=null;current=null;connectLeagueRealtime();showGuest();return}
root.querySelector('.kv22-online-actions').hidden=false;connectLeagueRealtime();
if(uid!==lastUser){current=null;needsRefresh=true;lastUser=uid}
if(!force&&!needsRefresh)return;
needsRefresh=false;
await getBoard();
}
function connectLeagueRealtime(){
 const c=client(),uid=session()?.user?.id||null;
 if(c===leagueRealtimeClient&&uid===leagueRealtimeUser&&leagueRealtime)return;
 if(leagueRealtime&&leagueRealtimeClient){try{leagueRealtimeClient.removeChannel(leagueRealtime)}catch(_){}}
 leagueRealtime=null;leagueRealtimeClient=c;leagueRealtimeUser=uid;
 if(!c||!uid||typeof c.channel!=='function')return;
 leagueRealtime=c.channel('kv22-league-updates-'+uid)
 .on('postgres_changes',{event:'UPDATE',schema:'public',table:'kv22_league_updates',filter:'id=eq.1'},scheduleBoardRefresh)
 .subscribe();
}
function scheduleBoardRefresh(){
 needsRefresh=true;
 clearTimeout(leagueRefreshTimer);
 if(!isVisible()||!session()?.user?.id)return;
 leagueRefreshTimer=setTimeout(()=>{
  if(!isVisible()||!session()?.user?.id)return;
  if(busy)scheduleBoardRefresh();
  else void getBoard();
 },350);
}
function emptyTable(t){const row=E('div','kv22-online-row');row.append(E('span','','Henüz sıralama yok. İlk doğrulanmış sorunu çöz!'));t.append(row)}
async function getBoard(){if(busy||!session()?.user?.id)return;const userId=session().user.id,grade=Number(gradeField.value);busy=true;const button=$('kv22OnlineRefresh');if(button)button.disabled=true;
statusMessage('Çevrimiçi sıralama yükleniyor…');
try{const payload=await rpc('kv22_league_board',{p_grade:grade});
if(userId!==session()?.user?.id||grade!==Number(gradeField.value)){scheduleBoardRefresh();return}
if(!payload||typeof payload!=='object')throw Error('Sıralama yanıtı geçersiz.');
statusMessage('Çevrimiçi sıralama aktif · '+(payload.week_start||'')+' haftası','ok');needsRefresh=false;
// Takma adi olmayan hesaplar sifirlanmaz; yalnizca herkese acik listede gosterilmez.
const allLeaders=Array.isArray(payload.leaders)?payload.leaders:[];
const leaders=allLeaders.filter(item=>{
 const alias=typeof item.alias==='string'?item.alias.trim():'';
 return alias.length>0&&!/^(kimya kaşifi|kaşif)$/i.test(alias);
});
clear(board);
const summary=E('div','kv22-online-summary');
summary.append(E('strong','',`Bu haftaki puanım · ${payload.my_points||0} XP`),E('span','',`${leaders.length} görünür yarışmacı · ${gradeField.value}. sınıf`));board.append(summary);
if(!leaders.length)emptyTable(board);
else for(const [i,item] of leaders.entries()){
const rank=i+1;
const r=E('div','kv22-online-row'+(rank<=3?' kv22-rank-'+rank:''));
const link=E('span','kv22-player-link');
link.append(E('span','kv22-rank-medal',String(rank)),E('span','',String(item.alias)+' · '+String(item.trophies||0)+' kupa'));
if(item.user_id){link.dataset.kv57UserId=String(item.user_id);link.tabIndex=0;}
r.append(link,E('strong','',String(item.points||0)+' XP'));board.append(r)}
const note=E('p','kv22-online-note','Her pazartesi 00.00 (Türkiye): yeni hafta başlar. Geçen haftanın ilk 3 oyuncusu altın, gümüş ve bronz kupa kazanır. Ödüller sonraki ilk lig sorgusunda sunucuda kesinleşir.');board.append(note);
}catch(e){needsRefresh=true;statusMessage(explainError(e),'error');board.append(E('p','kv22-online-note','Kişisel lig bu bağlantıdan bağımsız çalışmaya devam eder.'))}
finally{busy=false;if(button)button.disabled=false}}
const leagueModes=[['cards','Renkli Kartlar','🃏'],['mole','Köstebek Vurmaca','●'],['balloon','Balon Patlat','◉'],['show','Bilgi Yarışması','★']];
let leagueMode='cards',modePicker=null;
function modeButtons(){
 const el=E('div','kv74-mode-grid');for(const [id,title,art] of leagueModes){const btn=control('',()=>{if(busy)return;leagueMode=id;paintModes();if(current?.status==='ready'&&current.token)displayChallenge(current)},true);btn.dataset.mode=id;btn.classList.add('kv74-mode');btn.append(E('span','kv74-mode-art',art),E('strong','',title));el.append(btn)}modePicker=el;paintModes();return el
}
function paintModes(){modePicker?.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===leagueMode)))}
function displayChallenge(c){current=c;clear(question);
if(c.status==='limit'){question.append(E('p','kv22-online-note','Sunucunun eski sürümü günlük sınır uyguluyor.'));return}
if(c.status==='empty'){question.append(E('p','kv22-online-note','Bu sınıfta bugünkü soru havuzunu tamamladın. Yarın yeni tur açılır.'));return}
if(c.status!=='ready'||!Array.isArray(c.choices)||!c.token){question.append(E('p','kv22-online-note','Yeni lig sorusu şu anda oluşturulamadı.'));return}
const scene=E('section','kv74-scene kv74-'+leagueMode),head=E('div','kv74-question-head');head.append(E('span','kv22-online-topic',c.topic||'Lig sorusu'),E('h3','',c.question));scene.append(head);
const choices=E('div','kv74-options'),deck=c.choices.map((opt,i)=>({opt,i}));
for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
for(const [pos,{opt,i}] of deck.entries()){const btn=control('',()=>{if(!busy&&current===c)submit(i)},true);btn.classList.add('kv74-answer');btn.dataset.color=String(pos%4);if(leagueMode==='mole')btn.append(E('span','kv74-mole-face'));if(leagueMode==='show')btn.append(E('small','',String.fromCharCode(65+pos)));btn.append(E('strong','',opt));choices.append(btn)}
scene.append(choices);question.append(scene,E('p','kv22-online-note','Oyun biçimi puanı değiştirmez. Doğru +10 XP, yanlış −5 XP. Her soru günde bir kez puan kazandırır.'));
}
async function newChallenge(){if(busy||!session()?.user){refresh(true);return}busy=true;const start=$('kv22OnlineStart');if(start)start.disabled=true;
statusMessage('Sunucudan doğrulanabilir soru alınıyor...');
try{const c=await rpc('kv22_league_start',{p_grade:Number(gradeField.value)});displayChallenge(c);statusMessage(c.status==='ready'?'Soru hazır. Cevabını seç.':'Lig turu durumu güncellendi.','ok')}
catch(e){statusMessage(explainError(e),'error')}
finally{busy=false;if(start)start.disabled=false}}
async function submit(index){if(busy||!current?.token)return;busy=true;question.querySelectorAll('button').forEach(b=>b.disabled=true);
statusMessage('Cevabın doğrulanıyor...');
try{const r=await rpc('kv22_league_submit',{p_token:current.token,p_answer:index});
clear(question);const won=!!r.correct;
const points=Number(r.points||0);
const change=points>0?'+'+points:String(points);
question.append(E('h3','',(won?'Doğru cevap! ':'Yanlış cevap. ')+change+' lig XP'));
if(Number.isInteger(r.correct_choice)&&Array.isArray(current.choices))question.append(E('p','',`Doğru cevap: ${current.choices[r.correct_choice]}`));
question.append(E('p','kv22-online-note',`Bugün ${r.attempts_today||0} soru yanıtladın.`),control('Sonraki oyun sorusu →',newChallenge));
current=null;needsRefresh=true;statusMessage('Puanın sunucuda kaydedildi.','ok');
busy=false;await getBoard();
}catch(e){statusMessage(explainError(e),'error');question.querySelectorAll('button').forEach(b=>b.disabled=false)}
finally{busy=false}}
async function saveAlias(){const name=aliasField.value.trim();if(!/^[A-Za-z0-9_]{3,16}$/.test(name)){statusMessage('Takma ad 3–16 karakter olmalı; İngilizce harf, rakam veya _ kullan.','error');return}
if(busy)return;busy=true;try{await rpc('kv22_league_alias',{p_alias:name});statusMessage('Takma ad kaydedildi.','ok');needsRefresh=true}
catch(e){statusMessage(explainError(e),'error')}finally{busy=false}if(needsRefresh)await getBoard()}
function init(){const panel=$('kv22Panel-lig');if(!panel)return;root=E('section','kv22-box kv22-online');root.id='kv22Online';
root.append(E('h2','','Haftalık Lig'),E('p','kv22-online-note','Lig havuzundaki soruları çözerek haftalık sıralamaya katıl.'));
status=E('div','kv22-online-status','Hesap durumu kontrol ediliyor...');status.id='kv22OnlineStatus';status.setAttribute('role','status');status.setAttribute('aria-live','polite');root.append(status);
const actions=E('div','kv22-online-actions');
const controls=E('div','kv22-online-controls');
gradeField=E('select');gradeField.id='kv22OnlineGrade';gradeField.setAttribute('aria-label','Çevrimiçi lig sınıfı');for(const grade of [9,10,11,12]){const o=E('option','',grade+'. sınıf');o.value=grade;gradeField.append(o)}
try{if(typeof state!=='undefined'&&[9,10,11,12].includes(Number(state.grade)))gradeField.value=String(state.grade)}catch(_){}
gradeField.onchange=()=>{current=null;clear(question);clear(board);scheduleBoardRefresh()};
const refreshButton=control('Sıralamayı Yenile',()=>getBoard(),true);refreshButton.id='kv22OnlineRefresh';
const startButton=control('Lig oyununu başlat',newChallenge);startButton.id='kv22OnlineStart';controls.append(gradeField,refreshButton,startButton);
const aliasRow=E('div','kv22-online-alias');aliasField=E('input');aliasField.placeholder='Takma ad: Ornek_Kasif';aliasField.maxLength=16;aliasField.autocomplete='off';aliasField.id='kv22OnlineAlias';aliasField.setAttribute('aria-label','Çevrimiçi lig takma adı');aliasRow.append(aliasField,control('Takma Adı Kaydet',saveAlias,true));
const aliasTip=E('p','kv22-online-note','Takma ad yazmadan ligde görünemezsiniz. XP\'leriniz kaybolmaz; takma ad kaydedince sıralamaya katılırsınız.');
aliasTip.id='kv58AliasNotice';aliasRow.append(aliasTip);
const arcade=E('section','kv74-league-picker');arcade.append(E('h3','','Lig Oyunları'),E('p','kv22-online-note','Oyun tarzını seç, sunucudan gelen soruları oyna ve haftalık sıralamana XP kazan.'),modeButtons());actions.append(arcade,controls,aliasRow);root.append(actions);
question=E('div','kv22-online-question');question.id='kv22OnlineQuestion';board=E('div','kv22-online-board');board.id='kv22OnlineBoard';root.append(question,board);
panel.append(root);
const chip=$('kv17AuthChip');if(chip&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{needsRefresh=true;if(isVisible())refresh(true)}).observe(chip,{childList:true});
const nav=document.querySelector('nav [data-page="kv22"]');if(nav)nav.addEventListener('click',()=>{needsRefresh=true;setTimeout(()=>refresh(true),0)});
const tab=$('kv22Tab-lig');if(tab)tab.addEventListener('click',()=>refresh());
window.addEventListener('online',()=>{needsRefresh=true;refresh(true)});
window.addEventListener('kv44:xp-saved',scheduleBoardRefresh);
if(isVisible())refresh(true);else showGuest();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
