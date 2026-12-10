/* Nameplate — Supabase Auth 연결 자리
   ─────────────────────────────────────────────────────────────
   실제 키를 넣으면 이 파일만 고쳐서 소셜 로그인이 열린다.
   · url       : Supabase 프로젝트 주소 (지금 값은 윤창 님이 준 프로젝트)
   · anonKey   : 공개 anon 키. service_role 키는 절대 여기에 넣지 않는다.
                 (anon 키는 브라우저에 보여도 되는 공개 키다)
   · redirectTo: 로그인 뒤 돌아올 주소. 배포 주소로 바꾼다.
   · providers : Supabase 대시보드에서 켠 provider 이름.
                 카카오·구글은 기본 provider다.
                 네이버는 기본 provider가 아니라서 Custom OIDC나
                 Edge Function으로 붙인 뒤 그 식별자를 적는다.
   ─────────────────────────────────────────────────────────────
   키가 비어 있으면 NAuth.configured() 가 false이고,
   로그인 창은 ‘미리보기 체험 로그인’만 연다.
*/
window.NAuth = (function(){
  var CONFIG = {
    url: 'https://xnkklmhpuythjhomvdmq.supabase.co',
    anonKey: '',
    redirectTo: location.origin + location.pathname,
    providers: {
      kakao: 'kakao',
      google: 'google',
      naver: 'custom:naver'
    }
  };

  var client = null;

  function configured(){
    return !!(CONFIG.url && CONFIG.anonKey);
  }

  function getClient(){
    if (client) return Promise.resolve(client);
    if (!configured()) return Promise.reject(new Error('SUPABASE_ANON_KEY가 비어 있습니다'));
    return import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function(m){
      client = m.createClient(CONFIG.url, CONFIG.anonKey, {
        auth: { persistSession: true, detectSessionInUrl: true, autoRefreshToken: true }
      });
      return client;
    });
  }

  function signIn(provider){
    var name = CONFIG.providers[provider];
    if (!name) return Promise.reject(new Error('모르는 로그인 방식: ' + provider));
    return getClient().then(function(c){
      return c.auth.signInWithOAuth({ provider: name, options: { redirectTo: CONFIG.redirectTo } });
    }).then(function(res){
      if (res && res.error) throw res.error;
      return res;
    });
  }

  function session(){
    return getClient()
      .then(function(c){ return c.auth.getSession(); })
      .then(function(r){ return r.data ? r.data.session : null; });
  }

  function signOut(){
    if (!configured()) return Promise.resolve();
    return getClient().then(function(c){ return c.auth.signOut(); });
  }

  /* 로그인 뒤 돌아왔을 때 — 지금은 세션만 읽는다.
     사람 프로필을 서버에 올리는 일은 anon 키를 넣은 뒤에 붙인다. */
  function whoami(){
    if (!configured()) return Promise.resolve(null);
    return session().then(function(s){
      if (!s || !s.user) return null;
      var u = s.user;
      var meta = u.user_metadata || {};
      return {
        id: u.id,
        email: u.email || null,
        name: meta.name || meta.full_name || meta.nickname || null,
        handle: meta.preferred_username || null,
        provider: (u.app_metadata && u.app_metadata.provider) || null
      };
    });
  }

  return {
    config: CONFIG,
    configured: configured,
    signIn: signIn,
    session: session,
    signOut: signOut,
    whoami: whoami
  };
})();
