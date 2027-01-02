'use strict';
window.SharedVault = (() => {
// Public browser API URL and publishable key, already used by Daylist and Tracking. The database enforces owner-only RLS; no service key, email address or user credentials are embedded.
const SB='https://wquilsukmqylflsuguuq.supabase.co',KEY='sb_publishable_tFozGWOnrsdZy6r7FiXAAA_m9TJsDvH',DB='derek-shared-account-v1',PKCE='derek-shared-login-v1',TTL=180*86400000,enc=new TextEncoder(),dec=new TextDecoder();
const $=id=>document.getElementById(id),rand=n=>crypto.getRandomValues(new Uint8Array(n)),b64=a=>btoa(Array.from(a,x=>String.fromCharCode(x)).join('')),un64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),url64=a=>b64(a).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
let cfg,auth=null,key=null,salt=null,cache=null,account=null,remember=true,expires=0,queue=Promise.resolve(),opened=false,cloudStatus='Not connected',syncQueued=false,epoch=0,refreshing=null,legacyRunning=false;
function db(mode,fn){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('account');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const d=r.result;try{const tx=d.transaction('account',mode),req=fn(tx.objectStore('account'));tx.oncomplete=()=>{d.close();resolve(req.result)};tx.onerror=tx.onabort=()=>{d.close();reject(tx.error)}}catch(e){d.close();reject(e)}}})}
async function derive(pass,s){const material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(data,k,s,kind){const iv=rand(12),buf=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('derek-shared-v1:'+kind)},k,enc.encode(JSON.stringify(data)));return JSON.stringify({v:1,kind,salt:b64(s),iv:b64(iv),data:b64(new Uint8Array(buf))})}
function envelope(raw,kind){const e=JSON.parse(raw);if(e.v!==1||e.kind!==kind||un64(e.salt).length!==16||un64(e.iv).length!==12)throw Error('Invalid encrypted account data');return e}
async function unseal(raw,k,kind){const e=envelope(raw,kind);return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(e.iv),additionalData:enc.encode('derek-shared-v1:'+kind)},k,un64(e.data))))}
const session=d=>({accessToken:d.access_token,refreshToken:d.refresh_token,expiresAt:Date.now()+Number(d.expires_in||3600)*1000});
const headers=t=>({apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'});
async function request(url,opts={}){return fetch(url,{...opts,signal:AbortSignal.timeout(12000)})}
async function storeRemember(){if(!remember||!key||!auth)return;const authCipher=await seal(auth,key,salt,'session');await db('readwrite',s=>s.put({key,salt:b64(salt),authCipher,expires},'remember'))}
async function setAuth(a){auth=a;if(remember&&key)await storeRemember().catch(()=>{});return true}
async function access(){if(!auth)return null;if(auth.expiresAt>Date.now()+60000)return auth.accessToken;if(refreshing)return refreshing;const old=auth,which=epoch;refreshing=(async()=>{try{if(remember&&key){try{const rec=await db('readonly',s=>s.get('remember'));if(rec?.authCipher&&rec.expires>Date.now()){const recent=await unseal(rec.authCipher,key,'session');if(recent.expiresAt>Date.now()+60000){auth=recent;return recent.accessToken}}}catch{}}const r=await request(SB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:old.refreshToken})});if(!r.ok)return null;const d=await r.json();if(!d.access_token||!d.refresh_token||epoch!==which)return null;await setAuth(session(d));return auth.accessToken}catch{return null}finally{refreshing=null}})();return refreshing}
async function latest(app){const token=await access();if(!token)throw Error('Sign in again to sync');const r=await request(SB+'/rest/v1/shared_app_vaults?select=version,envelope&app=eq.'+app+'&order=version.desc&limit=1',{headers:headers(token)});if(!r.ok)throw Error('Cloud unavailable — changes stay on this device');return (await r.json())[0]||null}
async function append(app,version,raw){const token=await access();if(!token)throw Error('Sign in again to sync');const r=await request(SB+'/rest/v1/shared_app_vaults',{method:'POST',headers:{...headers(token),Prefer:'return=minimal'},body:JSON.stringify({app,version,envelope:raw})});if(r.status===409)return false;if(!r.ok)throw Error('Cloud save unavailable — changes stay on this device');return true}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),clone=a=>structuredClone(a);
const rows=(app)=>app==='todo'?['from','to','empower']:['entries'];
function snapshot(app,s){const o={date:new Date().toISOString()};for(const f of rows(app))o[f]=clone(s[f]||[]);return o}
function kanbanHistory(app,history){if(app!=='kanban')return history.slice(0,20);let size=0;const kept=[];for(const item of history.slice(0,20)){const bytes=new TextEncoder().encode(JSON.stringify(item)).length;if(kept.length&&size+bytes>600000)break;kept.push(item);size+=bytes}return kept}
function clean(app,s){const result={};for(const f of rows(app))result[f]=clone(s[f]||[]);result.history=kanbanHistory(app,clone(s.history||[]));if(app==='todo')result.empowerAddress=typeof s.empowerAddress==='string'?s.empowerAddress:'';else result.revision=typeof s.revision==='string'?s.revision:crypto.randomUUID();return result}
function combineHistory(...lists){const seen=new Set();return lists.flat().filter(x=>{const k=JSON.stringify(x);if(seen.has(k))return false;seen.add(k);return true}).slice(0,20)}
// Merge notes by persistent ID, separately from workflow edits.
function mergeKanbanProject(b,l,r){
 const omit=p=>{const {notes,...rest}=p;return rest};
 const bb=omit(b),ll=omit(l),rr=omit(r);
 let value,conflict=false;
 if(same(ll,bb))value=rr;else if(same(rr,bb)||same(ll,rr))value=ll;else{value=rr;conflict=true}
 const map=p=>new Map((p.notes||[]).map(n=>[n.id,n]));
 const bm=map(b),lm=map(l),rm=map(r),notes=[];
 for(const id of new Set([...rm.keys(),...lm.keys(),...bm.keys()])){
  const bn=bm.get(id),ln=lm.get(id),rn=rm.get(id);
  let n;if(same(ln,bn))n=rn;else if(same(rn,bn)||same(ln,rn))n=ln;else{n=rn;conflict=true}
  if(n)notes.push(n)
 }
 return {value:{...value,notes},conflict}
}
function merge(app,base,local,remote){const next=clean(app,remote);let conflict=false;for(const f of rows(app)){const id=t=>app==='tracking'?t.night:t.id;const bm=new Map((base[f]||[]).map(t=>[id(t),t])),lm=new Map((local[f]||[]).map(t=>[id(t),t])),rm=new Map((remote[f]||[]).map(t=>[id(t),t]));const out=[];for(const i of new Set([...rm.keys(),...lm.keys(),...bm.keys()])){const b=bm.get(i),l=lm.get(i),r=rm.get(i);let value;if(app==='kanban'&&f==='entries'&&b&&l&&r&&[b,l,r].some(p=>p.notes!==undefined)){const m=mergeKanbanProject(b,l,r);value=m.value;conflict=conflict||m.conflict}else if(same(l,b))value=r;else if(same(r,b)||same(l,r))value=l;else{value=r;conflict=true}if(value)out.push(value)}next[f]=out}next.history=kanbanHistory(app,combineHistory(conflict?[snapshot(app,local)]:[],local.history||[],remote.history||[]));if(app==='todo'&&local.empowerAddress&&!remote.empowerAddress)next.empowerAddress=local.empowerAddress;return {data:next,conflict}}
function migrationMerge(app,remote,local){const next=clean(app,remote);let conflict=false;for(const f of rows(app)){const seen=new Map(next[f].map(t=>[app==='tracking'?t.night:t.id,t]));for(const t of local[f]||[]){const id=app==='tracking'?t.night:t.id;if(seen.has(id)){if(!same(seen.get(id),t))conflict=true;continue}if(app==='todo'&&f!=='empower'&&next[f].some(x=>x.text===t.text))continue;next[f].push(t);seen.set(id,t)}}next.history=kanbanHistory(app,combineHistory([snapshot(app,remote),snapshot(app,local)],local.history||[],remote.history||[]));return {data:next,conflict}}
const cacheKey=()=> 'derek-shared-cache-v1-'+cfg.app;
async function writeCache(c){const raw=await seal(c,key,salt,'cache:'+cfg.app);localStorage.setItem(cacheKey(),raw);cache=c}
function status(s){cloudStatus=s;cfg.status?.(s);const b=$('sharedSyncStatus');if(b)b.textContent=s}
function publish(){cfg.publish(cache.data,key,salt);status(cloudStatus)}
function enqueue(fn){const run=()=>navigator.locks?.request?navigator.locks.request('derek-shared-'+cfg.app,async()=>{if(opened&&cache&&key){try{const raw=localStorage.getItem(cacheKey());if(raw){const c=await unseal(raw,key,'cache:'+cfg.app);if(cfg.valid(c.data)&&cfg.valid(c.base))cache=c}}catch{}}return fn()}):fn();const q=queue.then(run,run);queue=q.catch(()=>{});return q}
async function syncInner(){if(!opened||!cache||!key)return;const which=epoch;try{status('Syncing…');for(let tries=0;tries<3;tries++){const row=await latest(cfg.app);if(which!==epoch)return;const ver=row?.version||0;let remote=row?await unseal(row.envelope,key,cfg.app):cfg.empty();if(!cfg.valid(remote))throw Error('Invalid cloud data — local records protected');remote=clean(cfg.app,remote);
let data=cache.data;if(cache.dirty&&ver!==cache.version){const m=merge(cfg.app,cache.base,data,remote);data=m.data;if(m.conflict)cfg.toast('An edit conflict was kept in recovery history.');}
if(!cache.dirty){if(ver!==cache.version)await writeCache({version:ver,base:remote,data:remote,dirty:false});status('Synced across devices');publish();return}
if(same(data,remote)){await writeCache({version:ver,base:remote,data:remote,dirty:false});status('Synced across devices');publish();return}
const raw=await seal(data,key,salt,cfg.app);if(!await append(cfg.app,ver+1,raw))continue;if(which!==epoch)return;await writeCache({version:ver+1,base:data,data,dirty:false});status('Synced across devices');publish();return}throw Error('Another device is editing — retrying shortly')}catch(e){status(cache.dirty?'Saved on device · sync pending':'Cloud unavailable · local copy');publish()}}
function sync(){if(!opened||syncQueued)return;syncQueued=true;enqueue(syncInner).finally(()=>{syncQueued=false})}
async function save(next,previous){if(!opened||!cache)return false;const wanted=clean(cfg.app,next),prev=clean(cfg.app,previous);const which=epoch;return enqueue(async()=>{if(!opened||which!==epoch)return false;try{const {data,conflict}=merge(cfg.app,prev,wanted,cache.data);await writeCache({...cache,data,dirty:true});status('Saved on device · syncing');publish();if(conflict)cfg.toast('A concurrent edit was saved in recovery history.');setTimeout(sync,0);return true}catch{cfg.toast('Could not save to device. Your entry has not been cleared.');return false}})}
async function open(k,s,pass){key=k;salt=s;let local=null;try{const raw=localStorage.getItem(cacheKey());if(raw)local=await unseal(raw,key,'cache:'+cfg.app);if(local&&(!cfg.valid(local.data)||!cfg.valid(local.base)))throw Error('Invalid cache')}catch{if(localStorage.getItem(cacheKey()))throw Error('This device has an unreadable encrypted cache. Export or recover it before continuing.');local=null}
if(local)cache=local;else {const row=await latest(cfg.app);const data=row?await unseal(row.envelope,key,cfg.app):cfg.empty();if(!cfg.valid(data))throw Error('Invalid remote vault');const c=clean(cfg.app,data);const initial=!row&&cfg.seed?cfg.seed():c;await writeCache({version:row?.version||0,base:c,data:initial,dirty:!row&&!!cfg.seed})}
opened=true;cfg.show();publish();sync();if(remember){await storeRemember().catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}setTimeout(()=>offerLegacy(pass),50)}
async function begin(){try{const verifier=url64(rand(32)),challenge=url64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(verifier))));sessionStorage.setItem(PKCE,JSON.stringify({verifier,app:cfg.app,created:Date.now()}));const q=new URLSearchParams({provider:'google',redirect_to:location.origin+'/tracking/',scopes:'openid email profile',code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'});location.assign(SB+'/auth/v1/authorize?'+q)}catch{gateError('Could not start Google sign-in.')}}

let emailCodePending='',emailCodeBusy=false,emailCodeReadyAt=0;
function resetEmailCode(){
 emailCodePending='';emailCodeReadyAt=0;
 $('sharedEmailPanel').hidden=true;
 $('sharedEmailCodeRow').hidden=true;
 $('sharedEmailAddress').value='';$('sharedEmailAddress').readOnly=false;
 $('sharedEmailCode').value='';$('sharedEmailSend').textContent='Send code';
 $('sharedEmailHint').textContent='';
}
function emailCodeMode(){
 resetEmailCode();gateError('');
 $('sharedEmailStart').hidden=true;$('sharedSignIn').hidden=true;
 $('sharedEmailPanel').hidden=false;$('sharedEmailAddress').focus();
}
function emailCodeBack(){resetEmailCode();gateError('');$('sharedEmailStart').hidden=false;$('sharedSignIn').hidden=false;$('sharedSignIn').focus()}
function emailCodeLock(busy){
 emailCodeBusy=busy;
 for(const id of ['sharedEmailSend','sharedEmailVerify','sharedEmailBack','sharedEmailStart','sharedSignIn'])$(id).disabled=busy;
}
async function sendEmailCode(){
 if(emailCodeBusy)return;
 const input=$('sharedEmailAddress'),email=input.value.trim().toLowerCase();
 if(!email||!input.checkValidity()){gateError('Enter your existing account email address.');input.focus();return}
 if(emailCodePending&&Date.now()<emailCodeReadyAt){gateError('Please wait a minute before requesting another code.');return}
 emailCodeLock(true);gateError('');
 try{
  const r=await request(SB+'/auth/v1/otp',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email,create_user:false})});
  if(!r.ok)throw Error(r.status===429?'Please wait before requesting another code.':'Could not send a code. Use your existing account email or continue with Google.');
  emailCodePending=email;emailCodeReadyAt=Date.now()+60000;
  input.readOnly=true;$('sharedEmailSend').textContent='Resend code';
  $('sharedEmailCodeRow').hidden=false;$('sharedEmailHint').textContent='Check your email on your phone and enter the verification code.';
  $('sharedEmailCode').focus();
 }catch(e){gateError(e.message||'Unable to send a code. Try again.')}finally{emailCodeLock(false)}
}
async function verifyEmailCode(){
 if(emailCodeBusy||!emailCodePending)return;
 const code=$('sharedEmailCode').value.trim();
 if(!/^\d{6,10}$/.test(code)){gateError('Enter the verification code from your email.');return}
 emailCodeLock(true);gateError('');
 try{
  const r=await request(SB+'/auth/v1/verify',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:emailCodePending,token:code,type:'email'})});
  const d=await r.json();
  if(!r.ok||!d.access_token||!d.refresh_token||d.user?.email?.toLowerCase()!==emailCodePending)throw Error('The code is invalid or expired. Try again or request a new one.');
  auth=session(d);
  // A code should only open the existing owner-authorized shared vault, never create one.
  account=await latest('account');
  if(!account)throw Error('No existing shared account was found. Use the email associated with your Google login.');
  gate('unlock');gateError('');$('password').focus();
 }catch(e){auth=null;account=null;gateError(e.message||'Could not verify the code. Try again.')}finally{emailCodeLock(false)}
}
function installEmailCode(form){
 const start=document.createElement('button');start.type='button';start.id='sharedEmailStart';start.className='btn quiet';start.textContent='Continue with email code';start.onclick=emailCodeMode;
 const panel=document.createElement('div');panel.id='sharedEmailPanel';panel.hidden=true;
 panel.innerHTML='<label for="sharedEmailAddress">Account email</label><input id="sharedEmailAddress" type="email" autocomplete="email" placeholder="you@example.com"><button type="button" class="btn primary" id="sharedEmailSend">Send code</button><div id="sharedEmailCodeRow" hidden><label for="sharedEmailCode">Verification code</label><input id="sharedEmailCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Enter code"><button type="button" class="btn primary" id="sharedEmailVerify">Verify code</button></div><p id="sharedEmailHint" role="status" style="margin:12px 0 0"></p><button type="button" class="btn quiet" id="sharedEmailBack">Back to sign-in</button>';
 form.append(start,panel);
 $('sharedEmailSend').onclick=sendEmailCode;$('sharedEmailVerify').onclick=verifyEmailCode;$('sharedEmailBack').onclick=emailCodeBack;
 for(const id of ['sharedEmailAddress','sharedEmailCode'])$(id).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();id==='sharedEmailAddress'?sendEmailCode():verifyEmailCode()}});
}

function gateError(s){$('gateError').textContent=s;$('gateError').hidden=!s}
function gate(mode){$('restoreExternal').hidden=true;if($('restoreCloud'))$('restoreCloud').hidden=true;if($('cloudVersions'))$('cloudVersions').hidden=true;$('app').hidden=true;$('gate').hidden=false;$('gateTitle').textContent=mode==='signin'?'Open your account':mode==='create'?'Set your shared passphrase':'Unlock your account';$('gateDescription').textContent=mode==='signin'?'Sign in with Google or an email code. Your projects follow you across devices.':mode==='create'?'Choose one passphrase for Daylist, Tracking and Kanban. You only set it once; keep it safe.':'Use the same passphrase on every device. Your encrypted records will sync automatically.';$('sharedSignIn').hidden=mode!=='signin';$('sharedEmailStart').hidden=mode!=='signin';resetEmailCode();$('sharedFields').hidden=mode==='signin';$('password').required=mode!=='signin';$('confirmField').hidden=mode!=='create';$('confirmPassword').required=mode==='create';$('password').autocomplete=mode==='create'?'new-password':'current-password';$('unlockButton').textContent=mode==='create'?'Set passphrase':'Unlock account';$('unlockButton').hidden=mode==='signin';$('unlockButton').disabled=false}
async function fetchAccount(){account=await latest('account');if(!account){auth=null;gate('signin');throw Error('Sign in using the existing Daylist or Tracking account.')}gate('unlock')}
async function callback(){const u=new URL(location.href),code=u.searchParams.get('code'),pending=JSON.parse(sessionStorage.getItem(PKCE)||'null');if(!code||!pending||pending.app!==cfg.app)return false;sessionStorage.removeItem(PKCE);history.replaceState(null,'',location.pathname);if(Date.now()-pending.created>900000)throw Error('Sign-in expired. Try again.');const r=await request(SB+'/auth/v1/token?grant_type=pkce',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({auth_code:code,code_verifier:pending.verifier})});const d=await r.json();if(!r.ok||!d.access_token||!d.refresh_token)throw Error('Sign in with your personal Google account.');auth=session(d);await fetchAccount();return true}
async function unlock(e){e.preventDefault();if(!auth)return;const pass=$('password').value;if(!pass)return;const button=$('unlockButton');button.disabled=true;gateError('');remember=$('rememberDevice').checked;expires=Date.now()+TTL;try{let k,s;if(account){const env=envelope(account.envelope,'account');s=un64(env.salt);k=await derive(pass,s);const check=await unseal(account.envelope,k,'account');if(check.marker!=='derek-shared-account-v1')throw Error('Wrong passphrase')}else{throw Error('Your existing shared account is required.')}if(!remember)await db('readwrite',s=>s.delete('remember')).catch(()=>{});await open(k,s,pass);$('unlockForm').reset()}catch(err){gateError(err.name==='OperationError'?'Incorrect passphrase. Use your original shared passphrase.':err.message||'Could not unlock your account.');}finally{button.disabled=false}}
function legacyMarker(){return 'derek-shared-migrated-v1-'+cfg.app}
async function offerLegacy(pass,manual=false){if(legacyRunning||!opened||(!manual&&localStorage.getItem(legacyMarker())))return;const has=await cfg.hasLegacy?.();if(!has&&!manual)return;legacyRunning=true;try{let data=null;if(has){try{data=await cfg.legacy(pass)}catch{}}
if(!data){$('legacyDialog').showModal();return}await importLegacy(data)}finally{legacyRunning=false}}
async function importLegacy(data){if(!cfg.valid(data))throw Error('Existing data could not be opened');const n=rows(cfg.app).reduce((s,f)=>s+(data[f]||[]).length,0);if(!n&&!data.history.length){localStorage.setItem(legacyMarker(),'1');return}if(!confirm('Import '+n+' existing record'+(n===1?'':'s')+' from this device into your shared account? The old encrypted vault stays intact.'))return;await enqueue(async()=>{const m=migrationMerge(cfg.app,cache.data,clean(cfg.app,data));await writeCache({...cache,data:m.data,dirty:true});localStorage.setItem(legacyMarker(),'1');cfg.clearImport?.();status('Imported locally · syncing');publish();if(m.conflict)cfg.toast('Conflicting entries retained in recovery history.');else cfg.toast('Existing records imported')});sync()}
async function legacySubmit(e){e.preventDefault();const p=$('legacyPass').value;$('legacyError').textContent='';try{const data=await cfg.legacy(p,true);if(!data)throw Error('No previous records found');await importLegacy(data);$('legacyPass').value='';$('legacyDialog').close()}catch{$('legacyError').textContent='Could not open the old vault. Enter its original device passphrase.'}}
async function lock(){epoch++;opened=false;key=null;salt=null;auth=null;cache=null;account=null;refreshing=null;await db('readwrite',s=>s.delete('remember')).catch(()=>{});cfg.lock();gate('signin');localStorage.setItem('derek-shared-lock',crypto.randomUUID())}
async function init(options){cfg=options;const form=$('unlockForm');const sign=document.createElement('button');sign.type='button';sign.id='sharedSignIn';sign.className='btn primary';sign.textContent='Continue with Google';sign.onclick=begin;form.append(sign);installEmailCode(form);const fields=document.createElement('div');fields.id='sharedFields';const pass=$('password');const label=form.querySelector('label[for=password]');fields.append(label,pass,$('confirmField'),form.querySelector('.remember-device'));form.insertBefore(fields,$('unlockButton'));$('restoreExternal').hidden=true;if($('restoreCloud'))$('restoreCloud').hidden=true;if($('cloudVersions'))$('cloudVersions').hidden=true;form.addEventListener('submit',unlock);
const dlg=document.createElement('dialog');dlg.className='modal';dlg.id='legacyDialog';dlg.innerHTML='<form id="legacyForm"><h2>Import existing records</h2><p>Enter the passphrase you previously used on this device. The old encrypted vault will not be deleted.</p><label for="legacyPass">Previous passphrase</label><input id="legacyPass" type="password" required autocomplete="current-password"><p id="legacyError" class="error"></p><div class="modal-actions"><button type="button" class="btn" id="legacyCancel">Later</button><button class="btn primary" type="submit">Import</button></div></form>';document.body.append(dlg);$('legacyForm').onsubmit=legacySubmit;$('legacyCancel').onclick=()=>dlg.close();
const panel=$('backupDialog').querySelector('.settings-list');const reconnect=document.createElement('button');reconnect.className='btn';reconnect.textContent='Reconnect Google';reconnect.onclick=begin;const syncBtn=document.createElement('button');syncBtn.className='btn';syncBtn.id='sharedSyncButton';syncBtn.textContent='Sync now';syncBtn.onclick=()=>{sync();cfg.toast('Checking cloud for updates')};const legacyBtn=document.createElement('button');legacyBtn.className='btn';legacyBtn.textContent='Import previous device records';legacyBtn.onclick=()=>{$('backupDialog').close();offerLegacy(null,true)};const st=document.createElement('p');st.id='sharedSyncStatus';st.className='small';panel.prepend(st,syncBtn,reconnect);const importBtn=document.createElement('button');importBtn.className='btn';importBtn.textContent='Import encrypted backup file';importBtn.onclick=()=>$('backupInput').click();$('backupInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{cfg.setImport(await f.text());$('backupDialog').close();$('legacyDialog').showModal()}catch{cfg.toast('Invalid backup file')}finally{e.target.value=''}};
gate('signin');try{if(await callback())return;const record=await db('readonly',s=>s.get('remember'));if(record?.key&&record.expires>Date.now()){remember=true;expires=record.expires;auth=await unseal(record.authCipher,record.key,'session');await open(record.key,un64(record.salt));return}if(record)await db('readwrite',s=>s.delete('remember'))}catch(e){gateError(e.message||'Could not open your account. Sign in again.');gate('signin')}
}
function setupEvents(){window.addEventListener('online',sync);window.addEventListener('focus',sync);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});window.addEventListener('storage',e=>{if(e.key==='derek-shared-lock'&&opened){epoch++;opened=false;key=null;salt=null;auth=null;cache=null;cfg.lock();gate('signin')}else if(e.key===cacheKey()&&opened){enqueue(async()=>{try{const c=await unseal(e.newValue,key,'cache:'+cfg.app);if(cfg.valid(c.data)){cache=c;publish();sync()}}catch{}})}})}
async function portfolioQueue(){const token=await access();if(!token)throw Error('Sign in to import');const r=await request(SB+'/rest/v1/kanban_portfolio_import?select=batch,payload',{headers:headers(token)});if(!r.ok)throw Error('Import unavailable');return r.json()}
async function ackPortfolio(batches){const token=await access();if(!token)throw Error('Sign in to import');for(const batch of [...new Set(batches)]){if(typeof batch!=='string'||!batch)continue;const r=await request(SB+'/rest/v1/kanban_portfolio_import?batch=eq.'+encodeURIComponent(batch),{method:'DELETE',headers:headers(token)});if(!r.ok)throw Error('Import acknowledgement unavailable')}}

const taskImageBucket='kanban-task-images',taskImageMax=20*1024*1024,taskImageId=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function taskImagePath(token,id){if(!taskImageId.test(id))throw Error('Invalid image reference');const segment=token.split('.')[1];const body=JSON.parse(atob(segment.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(segment.length/4)*4,'=')));if(!taskImageId.test(body.sub))throw Error('Invalid account');return body.sub+'/'+id}
function taskImageAAD(id){return enc.encode('kanban-task-image-v1:'+id)}
async function taskImageRequest(id,method='GET',data=null){const token=await access();if(!token||!opened||!key)throw Error('Sign in to access images');const path=taskImagePath(token,id);const base=SB+'/storage/v1/object/'+(method==='GET'?'authenticated/':'')+taskImageBucket+'/'+path;const opts={method,headers:{apikey:KEY,Authorization:'Bearer '+token},signal:AbortSignal.timeout(120000)};if(data){opts.headers['Content-Type']='application/octet-stream';opts.headers['x-upsert']='false';opts.body=data}return fetch(base,opts)}
async function readTaskImageBytes(id,k){const response=await taskImageRequest(id);if(!response.ok)throw Error('Image could not be downloaded');const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length<29||bytes.length>taskImageMax+28)throw Error('Invalid encrypted image');return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:taskImageAAD(id)},k,bytes.slice(12))}
async function uploadTaskImage(file,id){if(!opened||!key||!taskImageId.test(id)||!file.size||file.size>taskImageMax)throw Error('Invalid image or file is too large');const k=key,which=epoch,raw=await file.arrayBuffer(),iv=rand(12),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:taskImageAAD(id)},k,raw));if(which!==epoch||!opened)throw Error('Account locked');const bytes=new Uint8Array(iv.length+cipher.length);bytes.set(iv);bytes.set(cipher,iv.length);const response=await taskImageRequest(id,'POST',bytes);if(!response.ok){const problem=await response.json().catch(()=>({}));if(response.status!==409&&String(problem.statusCode)!=='409'&&!/duplicate|already exists/i.test(String(problem.message||problem.error||'')))throw Error('Image upload failed — try again');const previous=new Uint8Array(await readTaskImageBytes(id,k)),original=new Uint8Array(raw);if(previous.length!==original.length||previous.some((x,i)=>x!==original[i]))throw Error('Image upload conflict')}if(which!==epoch||!opened)throw Error('Account locked');return {id,name:file.name.slice(0,255),type:file.type,size:file.size}}
async function downloadTaskImage(ref){if(!opened||!key)throw Error('Sign in to view images');const which=epoch,k=key,raw=await readTaskImageBytes(ref.id,k);if(which!==epoch||!opened||raw.byteLength!==ref.size)throw Error('Image unavailable');return new Blob([raw],{type:ref.type})}
async function deleteDraftTaskImage(ref){if(!opened||!key)return;try{await taskImageRequest(ref.id,'DELETE')}catch{}}

return {uploadTaskImage,downloadTaskImage,deleteDraftTaskImage,portfolioQueue,ackPortfolio,init:async cfg=>{setupEvents();await init(cfg);setInterval(sync,15000)},save,sync,lock,access,setAuth,merge,migrationMerge,clean,seal,unseal,derive,begin,status:()=>cloudStatus};
})();

