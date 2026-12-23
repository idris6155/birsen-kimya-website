/* Public API key only. Actual authorization is enforced in PostgreSQL RLS. */
const BK_CLOUD = (()=>{
 const url='https://aebwgrzsqijqhwcvuxta.supabase.co';
 const key='sb_publishable_tEaodDKPbLR9-R1Q_r4L2A_0bkbMzrG';
 const storage='bk-website-session-v1'; let session=null;
 try{session=JSON.parse(sessionStorage.getItem(storage)||'null')}catch{}
 function set(s){session=s;try{s?sessionStorage.setItem(storage,JSON.stringify(s)):sessionStorage.removeItem(storage)}catch{}}
 async function request(path,options={},token){const headers={apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(options.headers||{})};const res=await fetch(url+path,{...options,headers,signal:AbortSignal.timeout(12000)});const body=await res.json().catch(()=>null);if(!res.ok){const e=Error(body?.msg||body?.message||body?.error_description||'Bağlantı hatası ('+res.status+')');e.status=res.status;throw e;}return body;}
 async function verify(s){if(!s?.access_token||!s?.user?.id)throw Error('Oturum bulunamadı.');const rows=await request('/rest/v1/website_editors?select=user_id&user_id=eq.'+encodeURIComponent(s.user.id),{},s.access_token);if(!Array.isArray(rows)||rows.length!==1){const e=Error('Bu hesabın site yönetim yetkisi yok.');e.status=403;throw e;}return s;}
 return {
 userId(){return session?.user?.id||null},
 recordView(data){return request('/rest/v1/website_pageviews',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(data)})},
 async analytics(days){if(!await this.restore())throw Error('Yeniden giriş yapman gerekiyor.');return request('/rest/v1/rpc/website_analytics',{method:'POST',body:JSON.stringify({p_days:days})},session.access_token)},
 submit(data){return request('/rest/v1/rpc/website_submit',{method:'POST',body:JSON.stringify(data)})},
 async versions(offset=0){if(!await this.restore())throw Error('Yeniden giriş yapman gerekiyor.');return request('/rest/v1/rpc/website_versions',{method:'POST',body:JSON.stringify({p_offset:offset})},session.access_token)},
 async restoreVersion(revision,expected){if(!await this.restore())throw Error('Yeniden giriş yapman gerekiyor.');const rows=await request('/rest/v1/rpc/website_restore',{method:'POST',body:JSON.stringify({p_revision:revision,p_expected:expected})},session.access_token);if(!Array.isArray(rows)||rows.length!==1)throw Error('Geri yükleme doğrulanamadı.');return rows[0]},
 async inbox(offset){if(!await this.restore())throw Error();return request('/rest/v1/website_inbox?select=kind,email,fields,created_at&order=created_at.desc&limit=50&offset='+offset,{},session.access_token)},
 async read(){const rows=await request('/rest/v1/website_publication?select=content,revision,updated_at&id=eq.1',{cache:'no-store'});if(rows?.length!==1)throw Error('Yayın kaydı bulunamadı.');return rows[0]},async login(email,password){const s=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});try{await verify(s);set(s);return s;}catch(e){set(null);throw e;}},async restore(){try{if(!session)return false;if((session.expires_at||0)*1000<Date.now()+30000){session=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})});set(session)}await verify(session);return true}catch(e){if([400,401,403].includes(e?.status))set(null);return false}},async logout(){try{if(session)await request('/auth/v1/logout',{method:'POST'},session.access_token)}finally{set(null)}},async publish(content,rev){if(!(await this.restore()))throw Error('Oturum doğrulanamadı. Bağlantıyı veya girişi kontrol et; taslak korunuyor.');const body=JSON.stringify({content,revision:Number(rev)+1});if(new TextEncoder().encode(body).length>5800000)throw Error('Yayın boyutu sınırı aşıldı; büyük görselleri küçült.');const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
 const expected=Number(rev)+1, matches=row=>Number(row?.revision)===expected&&canonical(row.content)===canonical(content);
 let failure;try{const rows=await request('/rest/v1/website_publication?id=eq.1&revision=eq.'+encodeURIComponent(rev)+'&select=revision,updated_at',{method:'PATCH',headers:{Prefer:'return=representation'},body},session.access_token);if(!Array.isArray(rows)||rows.length!==1)failure=Error('Yayın sürümü değişmiş veya yetki yok. Taslak korunuyor.');}catch(e){failure=e}
 let actual;try{actual=await this.read()}catch(e){throw Error('Yayın doğrulanamadı. Taslak korunuyor; tekrar Yayınla ile kontrol edebilirsin.')}
 if(matches(actual))return actual;
 throw failure||Error('Yayın içeriği doğrulanamadı. Taslak korunuyor.');}};
})();

// Fetch the public publication in parallel with the route and editor scripts.
const bkInitialPublication=/^https?:$/.test(location.protocol)?BK_CLOUD.read().then(row=>({row}),error=>({error})):null;
