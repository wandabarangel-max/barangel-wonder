/* Wonder AI — Supabase Auth + cross-device workspace sync.
   Browser uses only the Supabase publishable key. RLS owns every private row. */
(function () {
  'use strict';
  const BW = window.BW = window.BW || {};
  const url = window.BA_SUPABASE_URL || '';
  const key = window.BA_SUPABASE_PUBLISHABLE_KEY || '';
  const KEYS = ['bw_barangel_library_v1','bw_uni','bw_script_agents_v1','bw_liked','bw_saved','bw_memories','bw_projects'];
  const IDB_STORES = ['messages','flash','cards','agents','bots','projects'];
  let client = null, session = null, syncing = false, timer = null;
  const state = { ready:false, user:null, error:'' };
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function toast(s){ if(BW.toast) BW.toast(s); }
  // Always return auth emails to the exact frontend currently in use.
  // This supports both the Vercel production domain and the GitHub Pages mirror.
  function authRedirectUrl(){
    if(window.BA_NATIVE?.isNative)return 'com.barangel.wonderai://auth/callback';
    return window.location.origin + window.location.pathname;
  }
  let sdkPromise = null;
  function loadSupabaseSdk(){
    if(window.supabase?.createClient)return Promise.resolve(true);
    if(sdkPromise)return sdkPromise;
    sdkPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      script.async=true;
      script.onload=()=>window.supabase?.createClient?resolve(true):reject(new Error('Supabase SDK loaded without createClient.'));
      script.onerror=()=>reject(new Error('Account sign-in is unavailable because the optional Supabase SDK could not load.'));
      document.head.appendChild(script);
    });
    return sdkPromise;
  }
  function initClient(){
    if (!url || !key || !window.supabase || !window.supabase.createClient) {
      state.error = 'Supabase client library or public project configuration is unavailable.';
      return false;
    }
    if (client) return true;
    client = window.supabase.createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    state.ready = true;
    client.auth.getSession().then(({data})=>{session=data.session||null;state.user=session?.user||null;renderButton();if(state.user)hydrate();});
    client.auth.onAuthStateChange((_event,s)=>{session=s||null;state.user=s?.user||null;renderButton();if(state.user)hydrate();});
    return true;
  }
  function allowedKey(k){return KEYS.includes(k);}
  function mergeValues(local,cloud){
    const empty=v=>v==null||(Array.isArray(v)&&v.length===0)||(typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===0)||(typeof v==='string'&&!v.trim());
    if(empty(local))return cloud;
    if(empty(cloud))return local;
    if(Array.isArray(local)&&Array.isArray(cloud)){
      const objects=[...local,...cloud].every(x=>x&&typeof x==='object'&&x.id);
      if(objects){const map=new Map(cloud.map(x=>[x.id,x]));const stamp=x=>{const v=x.updated_at||x.updatedAt||x.modifiedAt||x.created_at||x.ts;const n=typeof v==='number'?v:Date.parse(v||'');return Number.isFinite(n)?n:0;};for(const item of local){const old=map.get(item.id);if(!old||stamp(item)>=stamp(old))map.set(item.id,item);}return [...map.values()];}
      if([...local,...cloud].every(x=>['string','number','boolean'].includes(typeof x))){const map=new Map();for(const x of [...cloud,...local])map.set(JSON.stringify(x),x);return [...map.values()];}
      return local;
    }
    if(local&&cloud&&typeof local==='object'&&typeof cloud==='object'&&!Array.isArray(local)&&!Array.isArray(cloud))return {...cloud,...local};
    return local;
  }
  function isOnline(){return window.__BA_NETWORK_CONNECTED__!==false&&navigator.onLine!==false;}
  async function hydrate(){
    if(!client||!state.user||syncing)return;
    if(!isOnline()){state.error='Offline. Your work remains saved on this device and will sync when internet returns.';renderButton();return;}
    syncing=true;
    try{
      const {data,error}=await client.from('user_workspace_data').select('data_key,data_value').eq('user_id',state.user.id);
      if(error)throw error;
      const remote=new Map((data||[]).map(x=>[x.data_key,x.data_value]));
      const pending=[];
      const emptyValue=v=>v==null||(Array.isArray(v)&&v.length===0)||(typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===0)||(typeof v==='string'&&!v.trim());
      for(const k of KEYS){
        const local=localStorage.getItem(k);
        if(local!==null){
          try{const parsed=JSON.parse(local),cloud=remote.get(k);const merged=remote.has(k)?mergeValues(parsed,cloud):parsed;localStorage.setItem(k,JSON.stringify(merged));pending.push({user_id:state.user.id,data_key:k,data_value:merged,updated_at:new Date().toISOString()});}catch(_){}
        }else if(remote.has(k)){localStorage.setItem(k,JSON.stringify(remote.get(k)));}
      }
      for(const store of IDB_STORES){
        const keyName='idb_'+store;
        const localRows=await BW.db.all(store).catch(()=>[]);
        const cloudRows=remote.get(keyName);
        if(localRows.length){
          try{
            const versionOf=x=>{const value=x&&(x.updated_at||x.updatedAt||x.modifiedAt||x.created_at||x.ts);const parsed=typeof value==='number'?value:Date.parse(value||'');return Number.isFinite(parsed)?parsed:0;};
            const localById=new Map(localRows.filter(x=>x&&x.id).map(x=>[x.id,x]));
            const merged=new Map((Array.isArray(cloudRows)?cloudRows:[]).filter(x=>x&&x.id).map(x=>[x.id,x]));
            localRows.forEach(x=>{if(!x||!x.id)return;const cloud=merged.get(x.id);if(!cloud||versionOf(x)>=versionOf(cloud))merged.set(x.id,x);});
            for(const row of merged.values()){const local=localById.get(row.id);if(!local||versionOf(row)>versionOf(local))await BW.db.put(store,row);}
            const packed=[...merged.values()].slice(-250);
            if(JSON.stringify(packed).length<1200000)pending.push({user_id:state.user.id,data_key:keyName,data_value:packed,updated_at:new Date().toISOString()});
          }catch(_){}
        }else if(Array.isArray(cloudRows)){
          for(const row of cloudRows)if(row&&row.id)await BW.db.put(store,row);
        }
      }
      if(pending.length){const {error:e}=await client.from('user_workspace_data').upsert(pending,{onConflict:'user_id,data_key'});if(e)throw e;}
      state.error='';
    }catch(e){state.error=e.message||'Cloud sync failed';console.warn('Wonder Supabase sync:',e);}
    finally{syncing=false;renderButton();}
  }
  async function syncNow(){
    if(!client||!state.user)throw new Error('Sign in to your Wonder account before syncing.');
    if(!isOnline())throw new Error('You are offline. Your changes are stored on this device and will sync when internet returns.');
    await hydrate();
    const rows=[];
    for(const k of KEYS){const raw=localStorage.getItem(k);if(raw!==null){try{rows.push({user_id:state.user.id,data_key:k,data_value:JSON.parse(raw),updated_at:new Date().toISOString()});}catch(_){}}}
    for(const store of IDB_STORES){const values=await BW.db.all(store).catch(()=>[]);if(values.length){try{const packed=values.slice(-250);if(JSON.stringify(packed).length<1200000)rows.push({user_id:state.user.id,data_key:'idb_'+store,data_value:packed,updated_at:new Date().toISOString()});}catch(_){}}}
    if(rows.length){const {error}=await client.from('user_workspace_data').upsert(rows,{onConflict:'user_id,data_key'});if(error)throw error;}
    await hydrate();return rows.length;
  }
  function queueSync(){if(!state.user||!client||syncing)return;if(!isOnline()){state.error='Offline. Your work is saved locally and waiting to sync.';renderButton();return;}clearTimeout(timer);timer=setTimeout(()=>syncNow().catch(e=>{state.error=e.message;renderButton();}),1600);}
  function resumeSync(){if(state.user&&client&&isOnline()){state.error='';queueSync();}}
  window.addEventListener('online',resumeSync);
  window.addEventListener('ba:native-network',event=>{if(event.detail?.connected)resumeSync();else{state.error='Offline. Your work remains saved on this device.';renderButton();}});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resumeSync();});
  const originalSet=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
    originalSet.call(this,k,v);
    if(this===localStorage&&allowedKey(String(k))&&state.user&&client&&!syncing){
      queueSync();
    }
  };
  if(BW.db){const originalPut=BW.db.put.bind(BW.db),originalDel=BW.db.del.bind(BW.db);BW.db.put=(store,value)=>originalPut(store,value).then(r=>{if(IDB_STORES.includes(store))queueSync();return r;});BW.db.del=(store,id)=>originalDel(store,id).then(r=>{if(IDB_STORES.includes(store))queueSync();return r;});}
  function mount(){
    if(document.getElementById('ba-cloud-account'))return;
    const b=document.createElement('button');b.id='ba-cloud-account';b.type='button';b.textContent='☁ Account';
    b.style.cssText='border:1px solid rgba(222,185,91,.5);background:#17111f;color:#f2d58a;border-radius:999px;padding:8px 12px;font:600 12px Manrope, sans-serif;cursor:pointer;margin-left:8px;white-space:nowrap';
    const menu=document.getElementById('ba-menu-button');if(menu&&menu.parentNode)menu.parentNode.insertBefore(b,menu);else document.body.appendChild(b);
    b.addEventListener('click',openPanel);
  }
  function closePanel(){document.getElementById('ba-cloud-panel')?.remove();}
  function openPanel(){
    closePanel();
    const panel=document.createElement('div');panel.id='ba-cloud-panel';
    panel.style.cssText='position:fixed;z-index:99999;inset:0;background:rgba(0,0,0,.72);display:grid;place-items:center;padding:18px;font-family:Manrope, sans-serif';
    const inner=document.createElement('section');inner.style.cssText='width:min(460px,100%);max-height:88vh;overflow:auto;background:#100d17;color:#f5edda;border:1px solid rgba(221,184,88,.55);border-radius:18px;padding:22px;box-shadow:0 18px 70px #000';
    inner.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#e7c66c;letter-spacing:.08em">WONDER CLOUD ACCOUNT</b><button id="ba-cloud-close" style="background:none;color:#fff;border:0;font-size:24px">×</button></div><p id="ba-cloud-state" style="color:#c6bda9;line-height:1.5"></p><label style="display:block;margin:14px 0 6px">Email address</label><input id="ba-cloud-email" type="email" autocomplete="email" placeholder="you@example.com" style="box-sizing:border-box;width:100%;padding:12px;border-radius:9px;border:1px solid #77613b;background:#211b27;color:white"><button id="ba-cloud-google" type="button" style="margin-top:12px;width:100%;padding:12px;border:1px solid #77613b;border-radius:9px;background:#211b27;color:#f5edda;font-weight:700">Continue with Google</button><button id="ba-cloud-login" type="button" style="margin-top:9px;width:100%;padding:12px;border:0;border-radius:9px;background:#caa34c;color:#17100a;font-weight:700">Send email link / code</button><div id="ba-cloud-otp-wrap" style="display:none;margin-top:12px"><label for="ba-cloud-otp">Six-digit verification code</label><input id="ba-cloud-otp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Enter code" style="box-sizing:border-box;width:100%;padding:12px;border-radius:9px;background:#211b27;color:white"><button id="ba-cloud-verify" style="margin-top:9px;width:100%;padding:12px;background:#caa34c;color:#17100a">Verify code and sign in</button></div><button id="ba-cloud-sync" style="margin-top:9px;width:100%;padding:11px;border:1px solid #987a3f;border-radius:9px;background:#211b27;color:#f2d58a">Sync this device now</button><button id="ba-cloud-out" style="margin-top:9px;width:100%;padding:10px;border:1px solid #54485c;border-radius:9px;background:transparent;color:#ddd">Sign out</button><small style="display:block;margin-top:12px;color:#9f96a8">Your saved library and study progress are private to your signed-in account. Existing device data is preserved and uploaded after sign-in.</small>';
    panel.appendChild(inner);document.body.appendChild(panel);
    const status=inner.querySelector('#ba-cloud-state');
    const refresh=()=>{status.textContent=state.user?'Signed in as '+state.user.email+'. '+(state.error||'Cloud sync is available.'):'Sign in with your email to synchronise your library, study progress and saved workspace across devices.';};
    refresh();
    inner.querySelector('#ba-cloud-close').onclick=closePanel;
    panel.addEventListener('click',e=>{if(e.target===panel)closePanel();});
    inner.querySelector('#ba-cloud-google').onclick=async()=>{
      const btn=inner.querySelector('#ba-cloud-google');
      btn.disabled=true;btn.textContent='Opening Google sign-in…';
      try{
        await loadSupabaseSdk();if(!initClient())throw new Error(state.error);
        const {error}=await client.auth.signInWithOAuth({
          provider:'google',
          options:{
            redirectTo:authRedirectUrl(),
            queryParams:{access_type:'online',prompt:'select_account'}
          }
        });
        if(error)throw error;
      }catch(e){
        const message=String(e.message||'Google sign-in could not start.');
        status.textContent=/provider.*(disabled|not enabled|unsupported)|unsupported.*provider/i.test(message)
          ?'Google sign-in is not enabled in the Supabase project yet. Email sign-in remains available.'
          :message;
        btn.disabled=false;btn.textContent='Continue with Google';
      }
    };
    let resendCooldown=false;
    function startResendCooldown(seconds){
      const btn=inner.querySelector('#ba-cloud-login');
      resendCooldown=true;let remaining=seconds||60;
      btn.disabled=true;
      const tick=()=>{
        btn.textContent='Resend in '+remaining+'s';
        if(remaining<=0){resendCooldown=false;btn.disabled=false;btn.textContent='Resend email link / code';return;}
        remaining--;setTimeout(tick,1000);
      };
      tick();
    }
    inner.querySelector('#ba-cloud-login').onclick=async()=>{
      const email=inner.querySelector('#ba-cloud-email').value.trim();if(!email){status.textContent='Enter your email address first.';return;}
      if(resendCooldown)return;
      const btn=inner.querySelector('#ba-cloud-login');btn.disabled=true;btn.textContent='Sending sign-in email…';
      try{
        await loadSupabaseSdk();
        if(!initClient())throw new Error(state.error);
        const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:authRedirectUrl()}});
        if(error)throw error;
        inner.querySelector('#ba-cloud-otp-wrap').style.display='block';
        inner.querySelector('#ba-cloud-otp').focus();
        status.textContent='A sign-in link or one-time code has been sent to '+email+'. Open the link on this device, or enter the six-digit code if your email includes one.';
        startResendCooldown(60);
      }catch(e){
        const message=String(e.message||'Could not send sign-in email.');
        status.textContent=/rate limit|too many requests|429/i.test(message)
          ?'Supabase has temporarily limited email requests. Wait at least 60 seconds before trying again.'
          :message;
        btn.disabled=false;btn.textContent='Try email sign-in again';
      }
    };
    inner.querySelector('#ba-cloud-verify').onclick=async()=>{
      const email=inner.querySelector('#ba-cloud-email').value.trim(),token=inner.querySelector('#ba-cloud-otp').value.trim();
      if(!email){status.textContent='Enter your email address first.';return;}
      if(token.length!==6||!Array.from(token).every(ch=>ch>='0'&&ch<='9')){status.textContent='Enter the six-digit code from your email.';return;}
      const btn=inner.querySelector('#ba-cloud-verify');btn.disabled=true;btn.textContent='Verifying…';
      try{await loadSupabaseSdk();if(!initClient())throw new Error(state.error);const {data,error}=await client.auth.verifyOtp({email,token,type:'email'});if(error)throw error;session=data.session||null;state.user=data.user||(session&&session.user)||null;state.error='';renderButton();status.textContent='Email verified. You are signed in. Your Wonder workspace will now sync.';if(state.user)await hydrate();}
      catch(e){status.textContent=e.message||'That code could not be verified. Check it and try again.';}
      finally{btn.disabled=false;btn.textContent='Verify code and sign in';}
    };
    inner.querySelector('#ba-cloud-sync').onclick=async()=>{try{const n=await syncNow();status.textContent='Sync complete. '+n+' local sections uploaded.';}catch(e){status.textContent=e.message;}};
    inner.querySelector('#ba-cloud-out').onclick=async()=>{if(client)await client.auth.signOut();session=null;state.user=null;refresh();renderButton();};
  }
  function renderButton(){const b=document.getElementById('ba-cloud-account');if(b)b.textContent=state.user?'☁ Synced account':'☁ Account';try{window.dispatchEvent(new CustomEvent('ba:supabase-auth-change',{detail:{user:state.user,ready:state.ready,error:state.error}}));}catch(_){}}
  BW.supabase={get client(){return client;},ensureClient:async()=>{await loadSupabaseSdk();if(!initClient())throw new Error(state.error);return client;},get user(){return state.user;},get ready(){return state.ready;},get error(){return state.error;},syncNow,openAccount:openPanel,uploadFile:async(file,path)=>{if(!client||!state.user)throw new Error('Sign in first.');const safe=String(path||file.name).split('/').map(encodeURIComponent).join('/');const keyPath=state.user.id+'/'+safe;const {data,error}=await client.storage.from('wonder-files').upload(keyPath,file,{upsert:true,contentType:file.type||'application/octet-stream'});if(error)throw error;return data;},signedFileUrl:async(path,seconds=3600)=>{if(!client||!state.user)throw new Error('Sign in first.');const {data,error}=await client.storage.from('wonder-files').createSignedUrl(state.user.id+'/'+String(path||'').split('/').map(encodeURIComponent).join('/'),seconds);if(error)throw error;return data.signedUrl;},resources:async()=>{await loadSupabaseSdk();if(!initClient())throw new Error(state.error);const {data,error}=await client.from('resource_catalog').select('*').order('category');if(error)throw error;return data||[];}};
  function boot(){mount();renderButton();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  setTimeout(mount,500);
})();
