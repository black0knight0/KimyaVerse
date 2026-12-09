'use strict';
// Kurulum: Supabase proje ayarlarından Project URL ve publishable (anon) key kopyala.
// Bunlar genel erişime açık istemci bilgileri olabilir; service_role / secret key ASLA buraya yazılmamalıdır.
const KV17_SUPABASE_URL = 'https://aigugdpcuzhiqptotzfk.supabase.co';
const KV17_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_rboHEW_18AlWn7ltIgCQDw_B8aQozKJ';
let kv17AuthClient=null,kv17Session=null,kv17AuthBusy=false;
let kvCloudReady=false,kvCloudTimer=null,kvAuthMode='register',kvAuthStage=1;
let kvCloudRevision=null,kvCloudSaveInFlight=null,kvCloudPullInFlight=null,kv17AuthInitialized=false;
const kv17ById=id=>document.getElementById(id);
const kv17AuthMessage=msg=>{const e=kv17ById('kv17AuthStatus');if(e)e.textContent=msg};
const kvValidEmail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
function kvSetAuthMode(mode){kvAuthMode=mode;kv17ById('kvRegisterFlow').hidden=mode!=='register';kv17ById('kvLoginFlow').hidden=mode!=='login';kv17ById('kvRegTab').classList.toggle('alt',mode!=='register');kv17ById('kvLoginTab').classList.toggle('alt',mode!=='login');kv17AuthUI();kv17AuthMessage(mode==='login'?'E-posta ve şifrenle giriş yap.':'E-postana doğrulama kodu göndererek kayıt ol.');}
function kvRegStep(n){kvAuthStage=n;for(const [id,step] of [['kvRegEmail',1],['kv19CodeStep',2],['kvRegPassword',3],['kvRegProfile',4]])kv17ById(id).hidden=n!==step;kv17ById('kvAuthSteps').textContent=n+' / 4 · '+['','E-posta','Kod doğrulama','Şifre oluştur','Profil bilgileri'][n];}
window.kv28SignedIn=()=>!!kv17Session?.user?.id;
function kv17AuthUI(){const email=kv17Session?.user?.email||'',chip=kv17ById('kv17AuthChip');chip.textContent=email?'Giriş yapıldı ✓':'Giriş yapılmadı';chip.classList.toggle('logged',!!email);kv17ById('kv17SignOut').hidden=!email;kv17ById('kvCloudSyncNow').hidden=!email;
 const tabs=kv17ById('kv28AuthTabs'),reg=kv17ById('kvRegisterFlow'),login=kv17ById('kvLoginFlow'),warning=kv17ById('kv28GuestWarning');
 if(tabs)tabs.hidden=!!email;if(reg)reg.hidden=(!!email&&kvAuthStage!==3&&kvAuthStage!==4)||kvAuthMode!=='register';if(login)login.hidden=!!email||kvAuthMode!=='login';if(warning)warning.hidden=!!email;
 if(email)kv17ById('kvPasswordEmail').value=email;
 const head=kv17ById('kv17AuthPanel')?.querySelector('.kv17-auth-head h3');if(head)head.textContent=email?'Hesabın ve bulut ilerlemen':'Hesabını oluştur veya giriş yap';
}
async function kv17InitAuth(){
 try{
 if(kv17AuthInitialized && kv17AuthClient){
  const {data,error}=await kv17AuthClient.auth.getSession();
  if(error)throw error;
  kv17Session=data?.session||null;
  kv17AuthUI();
  if(kv17Session)await kvCloudPull();
  else kv17AuthMessage('Giriş yapmak için e-posta ve şifreni yaz.');
  return;
 }
 const mod=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.108.1/+esm');kv17AuthClient=mod.createClient(KV17_SUPABASE_URL,KV17_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const {data,error}=await kv17AuthClient.auth.getSession();if(error)throw error;kv17Session=data?.session||null;window.kv32AuthChanged?.(null,kv17Session?.user?.id||null);
 kv17AuthClient.auth.onAuthStateChange((event,session)=>{const oldId=kv17Session?.user?.id;kv17Session=session;if(oldId!==session?.user?.id){kvCloudReady=false;kvCloudRevision=null;}window.kv32AuthChanged?.(oldId,session?.user?.id||null);kv17AuthUI();if(event==='PASSWORD_RECOVERY'){kvSetAuthMode('register');kvRegStep(3);kv17AuthMessage('Şifre sıfırlama bağlantısı açıldı. Yeni şifreni oluştur.')}if(session?.user?.id&&(!kvCloudReady||oldId!==session.user.id)){setTimeout(()=>{if(kv17Session?.user?.id===session.user.id)kvCloudPull()},0)}else if(!session){kvCloudReady=false;kvCloudRevision=null}});
 kv17AuthInitialized=true;
 kv17AuthUI();if(kv17Session)await kvCloudPull();else kv17AuthMessage('Kayıt olmak için e-postanı doğrula veya Giriş Yap sekmesini seç.');
 }catch(err){kv17AuthMessage('Giriş servisine bağlanılamadı. Bağlantını kontrol edip yeniden dene.')}

}
async function kv17SendEmailCode(){if(kv17AuthBusy||!kv17AuthClient)return;const email=kv17ById('kv17LoginEmail').value.trim();if(!kvValidEmail(email)){kv17AuthMessage('Geçerli bir e-posta adresi yaz.');return}kv17AuthBusy=true;try{const {error}=await kv17AuthClient.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:'https://black0knight0.github.io/KimyaVerse/'}});if(error)throw error;kvRegStep(2);kv17AuthMessage('Kod gönderildi. Gelen kutunu kontrol et.');}catch(e){kv17AuthMessage('Kod gönderilemedi: '+e.message)}finally{kv17AuthBusy=false}}
async function kv17VerifyEmailCode(){if(kv17AuthBusy||!kv17AuthClient)return;const email=kv17ById('kv17LoginEmail').value.trim(),token=kv17ById('kv17LoginCode').value.trim();if(!/^(?:\d{6}|\d{8})$/.test(token)){kv17AuthMessage('E-postandaki 6 veya 8 haneli kodu gir.');return}kv17AuthBusy=true;try{const {data,error}=await kv17AuthClient.auth.verifyOtp({email,token,type:'email'});if(error)throw error;kv17Session=data.session;kvRegStep(3);kv17AuthUI();kv17AuthMessage('E-posta doğrulandı! Şimdi şifreni oluştur.');}catch(e){kv17AuthMessage('Kod doğrulanamadı: '+e.message)}finally{kv17AuthBusy=false}}
async function kvSavePassword(){if(!kv17Session){kv17AuthMessage('Önce e-postanı doğrula.');return}const a=kv17ById('kvNewPassword').value,b=kv17ById('kvNewPasswordAgain').value;if(a.length<8||a!==b){kv17AuthMessage('Şifreler aynı olmalı ve en az 8 karakter içermeli.');return}try{const {error}=await kv17AuthClient.auth.updateUser({password:a});if(error)throw error;kvRegStep(4);kv17AuthUI();kv17AuthMessage('Şifren kaydedildi. Profilini tamamla.')}catch(e){kv17AuthMessage('Şifre kaydedilemedi: '+e.message)}}
async function kvSaveRegisterProfile(){if(!kv17Session)return;const first=kv17ById('kvRegFirst').value.trim(),last=kv17ById('kvRegLast').value.trim();if(!first||!last){kv17AuthMessage('Adını ve soyadını yaz.');return}try{const {error}=await kv17AuthClient.auth.updateUser({data:{first_name:first,last_name:last}});if(error)throw error;state.profile.name=first+' '+last;state.grade=+kv17ById('kvRegGrade').value;store();renderProfile();refreshCounters();await kvCloudPush();kv17AuthMessage(kvCloudReady?'Hesabın hazır! Bulut kaydı kontrol ediliyor.':'Hesabın hazır, ancak bulut bağlantısı doğrulanamadı.');}catch(e){kv17AuthMessage('Profil kaydedilemedi: '+e.message)}}
async function kvPasswordSignIn(){if(!kv17AuthClient)return;const email=kv17ById('kvPasswordEmail').value.trim(),password=kv17ById('kvPasswordLogin').value;if(!kvValidEmail(email)||!password){kv17AuthMessage('E-posta ve şifreni yaz.');return}try{const {data,error}=await kv17AuthClient.auth.signInWithPassword({email,password});if(error)throw error;kv17Session=data.session;kv17AuthUI();await kvCloudPull();kv17AuthMessage(kvCloudReady?'Giriş başarılı! Bulut ilerlemen kontrol edildi.':'Giriş başarılı, ancak bulut ilerlemesi henüz yüklenemedi.')}catch(e){kv17AuthMessage('Giriş başarısız: '+e.message)}}
async function kvForgotPassword(){const email=kv17ById('kvPasswordEmail').value.trim();if(!kvValidEmail(email)){kv17AuthMessage('Önce e-posta adresini yaz.');return}try{const {error}=await kv17AuthClient.auth.resetPasswordForEmail(email,{redirectTo:'https://black0knight0.github.io/KimyaVerse/'});if(error)throw error;kv17AuthMessage('Şifre sıfırlama bağlantısı gönderildi. Gelen kutunu kontrol et.')}catch(e){kv17AuthMessage('Bağlantı gönderilemedi: '+e.message)}}
function kv28ResetGuest(){state=structuredClone(initial);state.stats={score:0,stars:0,combo:0,mistakes:0,correct:0,attempts:0,today:{}};state.responses={};sessionStorage.removeItem('kv28_guest_progress');
 try{kvCounters();refreshCounters();renderProfile();renderBadges();renderHome?.();}catch(e){console.warn('Görünüm yenileme',e)}
 try{const active=document.querySelector('.page.active');if(active?.id==='account')renderProfile()}catch(_){}
}
async function kv17SignOutEmail(){if(!kv17AuthClient)return;try{
 clearTimeout(kvCloudTimer);
 if(kvCloudReady){
  const userId=kv17Session?.user?.id;
  if(kvCloudSaveInFlight)await kvCloudSaveInFlight.operation;
  if(userId!==kv17Session?.user?.id||!await kvCloudPush()){
   throw new Error('İlerlemen eşitlenemedi. Bağlantını kontrol edip tekrar dene veya ilerleme yedeğini al.');
  }
 }
 const {error}=await kv17AuthClient.auth.signOut();if(error)throw error;
 kv17Session=null;kvCloudReady=false;kvCloudRevision=null;kv28ResetGuest();kv17AuthUI();kv17AuthMessage('Çıkış yapıldı. Hesap ilerlemen gizlendi; misafir oturumu başladı.');
 }catch(e){kv17AuthMessage('Çıkış yapılamadı: '+e.message)}}
// Bulut verisi yalnızca giriş yapan kullanıcının RLS ile korunan satırında tutulur.
// Başka bir oturumdan kalan ilerleme yeni bir hesaba kendiliğinden aktarılmaz.
async function kvCloudPull(){
 const userId=kv17Session?.user?.id;
 if(!userId)return;
 if(kvCloudPullInFlight?.userId===userId)return kvCloudPullInFlight.operation;
 const operation=kvCloudPullOnce();
 kvCloudPullInFlight={userId,operation};
 try{return await operation}finally{if(kvCloudPullInFlight?.operation===operation)kvCloudPullInFlight=null}
}
async function kvCloudPullOnce(){
 if(!kv17Session?.user||!kv17AuthClient)return;
 const userId=kv17Session.user.id;
 kvCloudReady=false;
 try{
  const {data,error}=await kv17AuthClient.from('kv_progress').select('progress,updated_at').eq('user_id',userId).maybeSingle();
  if(error)throw error;
  if(kv17Session?.user?.id!==userId)return;
  kvCloudRevision=data?.updated_at||null;if(data?.progress&&typeof data.progress==='object'){
 try{localStorage.setItem('kv22_backup_before_cloud',JSON.stringify({saved_at:new Date().toISOString(),data:state}))}catch(_){}
 state={...structuredClone(initial),...data.progress};state.profile={...initial.profile,...(state.profile||{})};state.settings={...initial.settings,...(state.settings||{})};state.answered??={};state.completed??={};state.badges??={};
 // Bulut verisi yalnızca bu oturumun belleğine yüklenir; misafir ilerlemesiyle karışmaz.
 try{kvCounters();refreshCounters();renderProfile();renderBadges();applySettings();if(typeof renderHome==='function')renderHome()}catch(e){console.warn('Görünüm yenileme',e)}
 kv17AuthMessage('Buluttaki ilerlemen yüklendi. XP, yanlışlar ve rozetler bu cihazda da görünecek.');
 }else{
 // Yeni hesap için temiz ilerleme. Misafir ilerlemesi başka kullanıcıya otomatik aktarılmaz.
 state=structuredClone(initial);state.stats={score:0,stars:0,combo:0,mistakes:0,correct:0,attempts:0,today:{}};state.responses={};
 try{const g=Number(JSON.parse(localStorage.getItem('kv55_preferences_v1')||'{}').grade);if([9,10,11,12].includes(g))state.grade=g}catch(_){}
 try{kvCounters();refreshCounters();renderProfile();renderBadges()}catch(_){}
  kvCloudReady=true;
  if(!await kvCloudPush())return;
 }
 if(kv17Session?.user?.id===userId){kvCloudReady=true;const g=Number(state.grade);if([9,10,11,12].includes(g)){window.kv67CloudGrade=g;window.kv67SetGrade?.(g);}}
 }catch(e){
  if(kv17Session?.user?.id!==userId)return;
  kv17AuthMessage('İlerlemen yüklenemedi. Bağlantını kontrol edip tekrar dene.');
  kvCloudReady=false;
 }
}
async function kvCloudPush(){
 if(!kvCloudReady||!kv17Session?.user||!kv17AuthClient)return false;
 const userId=kv17Session.user.id;
 if(kvCloudSaveInFlight){
  const request=kvCloudSaveInFlight;
  if(request.userId!==userId){
   await request.operation;
   return kv17Session?.user?.id===userId&&kvCloudPush();
  }
  clearTimeout(kvCloudTimer);
  kvCloudTimer=setTimeout(kvCloudPush,1200);
  return request.operation;
 }
 const operation=kvCloudPushOnce();
 kvCloudSaveInFlight={userId,operation};
 try{return await operation}finally{if(kvCloudSaveInFlight?.operation===operation)kvCloudSaveInFlight=null}
}
async function kvCloudPushOnce(){
 const uid=kv17Session.user.id,snapshot=JSON.parse(JSON.stringify(state)),record={user_id:uid,progress:snapshot,updated_at:new Date().toISOString()};
 try{
  let resp;
  if(kvCloudRevision){
   resp=await kv17AuthClient.from('kv_progress').update({progress:record.progress,updated_at:record.updated_at}).eq('user_id',uid).eq('updated_at',kvCloudRevision).select('updated_at').maybeSingle();
  }else{
   resp=await kv17AuthClient.from('kv_progress').insert(record).select('updated_at').maybeSingle();
  }
  if(resp.error)throw resp.error;
  if(uid!==kv17Session?.user?.id)return false;
  if(!resp.data?.updated_at){
   kvCloudReady=false;
   try{localStorage.setItem('kv22_sync_conflict_backup',JSON.stringify({saved_at:new Date().toISOString(),data:snapshot}))}catch(_){}
   kv17AuthMessage('Başka cihazın verileri değişmiş olabilir. Yerel yedek korundu. Bu cihazdaki değişiklikleri kaybetmemek için ilerleme yedeğini dışa aktar; sonra bulut eşitlemesini yeniden aç.');
   return false;
  }
  kvCloudRevision=resp.data.updated_at;kv17AuthMessage('Buluta kaydedildi ✓');
  if(JSON.stringify(snapshot)!==JSON.stringify(state))window.kvCloudSchedule?.();
  return true;
 }catch(e){
  if(uid!==kv17Session?.user?.id)return false;
  // INSERT race/overlapping updates never overwrite another device silently.
  if(e?.code==='23505'){
   kvCloudReady=false;
   try{localStorage.setItem('kv22_sync_conflict_backup',JSON.stringify({saved_at:new Date().toISOString(),data:snapshot}))}catch(_){}
   kv17AuthMessage('Bulutta eşzamanlı kayıt bulundu. Yerel ilerleme yedeklendi; hesabı yeniden eşitlemeden önce ilerleme yedeğini dışa aktar.');
  }else kv17AuthMessage('İlerlemen eşitlenemedi. Bağlantını kontrol edip tekrar dene.');
  return false;
 }
}
window.kvCloudSchedule=()=>{if(!kvCloudReady)return;clearTimeout(kvCloudTimer);kvCloudTimer=setTimeout(kvCloudPush,900)};
window.addEventListener('pagehide',()=>{if(kvCloudReady)kvCloudPush()});
function kv17EnsureReconnectButton(){
 const panel=kv17ById('kv17AuthPanel'),chip=kv17ById('kv17AuthChip');
 if(!panel||!chip||kv17ById('kv17RetryConnect'))return;
 const button=document.createElement('button');
 button.id='kv17RetryConnect';button.type='button';button.className='btn alt';
 button.textContent='Bağlantıyı yeniden dene';
 button.style.cssText='margin:8px 0;padding:8px 12px;font-size:13px';
 button.onclick=async function(){
  button.disabled=true;button.textContent='Bağlanıyor…';
  try{await kv17InitAuth()}finally{button.disabled=false;button.textContent='Bağlantıyı yeniden dene'}
 };
 chip.insertAdjacentElement('afterend',button);
}
window.addEventListener('online',function(){if(!kvCloudReady&&kv17Session)kvCloudPull();else if(!kv17AuthInitialized)kv17InitAuth()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){kv17EnsureReconnectButton();kv17InitAuth()});else{kv17EnsureReconnectButton();kv17InitAuth()}
