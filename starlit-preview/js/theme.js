/* =========================================================
   별빛 서재 · 낮/밤 전환 (2026-12-04)
   · 기본값은 낮. 처음 정하는 순서:
     ① 주소의 ?theme=night|day (미리보기 확인용)
     ② 이 브라우저에 저장해 둔 선택 (starlit.theme)
     ③ 기기 설정(prefers-color-scheme) — 어두움이면 밤
   · 색은 css/night.css 가 맡고, 이 파일은 data-theme 만 바꿉니다.
   ========================================================= */
(function () {
  var KEY = 'starlit.theme';
  var mq = (window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

  function param() {
    var m = (location.search || '').match(/[?&]theme=(night|day)\b/);
    return m ? m[1] : null;
  }
  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function current() {
    return document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'day';
  }
  function label() {
    return current() === 'night' ? '밤' : '낮';
  }
  function paint(t) {
    document.documentElement.setAttribute('data-theme', t === 'night' ? 'night' : 'day');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'night' ? '#14161B' : '#FBF3DC');
    /* 브라우저 강제 반전(삼성 인터넷 등)이 끼어들지 않게 color-scheme 도 함께 */
    var cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.setAttribute('content', t === 'night' ? 'dark' : 'only light');
    var els = document.querySelectorAll('[data-theme-label]');
    for (var i = 0; i < els.length; i++) els[i].textContent = label();
  }
  function apply(t, save) {
    paint(t);
    if (save) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  }
  function toggle() {
    apply(current() === 'night' ? 'day' : 'night', true);
    /* 확인용 주소(?theme=)로 열었어도 직접 고른 뒤에는 그 선택이 남게 주소를 정리합니다 */
    try {
      if (param()) history.replaceState(null, '', location.pathname + (location.hash || ''));
    } catch (e) {}
  }

  window.STARLIT_THEME = { apply: apply, toggle: toggle, current: current, label: label };

  paint(current());

  /* 기기 설정이 바뀌면 따라간다 — 단, 직접 고른 적이 있으면 존중한다 */
  if (mq) {
    var onOs = function () {
      if (param() || stored()) return;
      apply(mq.matches ? 'night' : 'day', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onOs);
    else if (mq.addListener) mq.addListener(onOs);
  }

  document.addEventListener('DOMContentLoaded', function () { paint(current()); });
})();
