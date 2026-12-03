/* 별빛 서재 · 후기 (2026-12-04)
   서버가 없으므로 이 브라우저(localStorage)에만 쌓습니다.
   나중에 서버가 생기면 window.REVIEWS.add / list 만 바꾸면 같은 화면이 그대로 붙습니다.
   - 저장하는 것: 별점·한 줄 후기·닉네임(없으면 '익명')·남긴 화면 이름
   - 저장하지 않는 것: 생년월일·시각·금액·결제 정보
*/
(function () {
  'use strict';
  var KEY = 'starlit.reviews';
  var USER = null, NICK = '';      /* 로그인 사용자 id — 카카오 로그인을 붙이면 여기에 들어갑니다 */
  var LOCK_TXT = '로그인하면 후기를 남길 수 있어요';
  /* 은화 — shell.js와 같은 저장소를 씁니다 (새 저장소를 만들지 않습니다) */
  var COIN_KEY = 'starlit.coins';
  var COIN_LOG = 'starlit.coinLog';
  var COIN_START = 5000;
  var REWARD = 1000;
  var REWARD_KEY = 'starlit.reviewReward';   /* { 'sign|2026-12-04': at } — 중복 지급 방지 */
  var KIND_KO = { tarot: '타로', today: '오늘의 운세', sign: '별자리', love: '궁합', chart: '내 차트', elements: '연금술', full: '종합 리포트' };

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50))); } catch (e) {}
  }
  function add(r) {
    var list = read();
    var item = {
      id: r.id || ('r' + Date.now()),
      stars: Math.max(1, Math.min(5, +r.stars || 5)),
      text: String(r.text || '').slice(0, 60),
      name: (String(r.name || '').trim() || '익명').slice(0, 12),
      user: r.user || USER || null,
      kind: r.kind || 'today',
      at: Date.now()
    };
    var i = -1;
    for (var k = 0; k < list.length; k++) if (list[k] && list[k].id === item.id) { i = k; break; }
    if (i >= 0) list[i] = item; else list.unshift(item);
    write(list);
    return item;
  }
  function remove(id) {
    write(read().filter(function (x) { return x && x.id !== id; }));
  }
  function coinBalance() {
    var v = NaN;
    try { v = parseInt(localStorage.getItem(COIN_KEY), 10); } catch (e) { v = NaN; }
    return isNaN(v) ? COIN_START : v;
  }
  function todayKey() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function rewardMap() {
    try { var v = JSON.parse(localStorage.getItem(REWARD_KEY) || '{}'); return (v && typeof v === 'object') ? v : {}; }
    catch (e) { return {}; }
  }
  /* 후기 보상 — 같은 풀이 1번 · 하루 1건. 지급했으면 true */
  function reward(kind) {
    if (!USER) return false;
    var map = rewardMap(), day = todayKey();
    for (var k in map) if (map.hasOwnProperty(k) && k.indexOf('|' + day) > 0) return false;  /* 오늘 이미 받음 */
    var scope = kind + '|' + day;
    if (map[scope]) return false;
    try {
      localStorage.setItem(COIN_KEY, String(coinBalance() + REWARD));
      var log = JSON.parse(localStorage.getItem(COIN_LOG) || '[]');
      if (!Array.isArray(log)) log = [];
      log.unshift({ ko: '후기 남기기', n: REWARD, at: Date.now() });
      localStorage.setItem(COIN_LOG, JSON.stringify(log.slice(0, 50)));
      map[scope] = Date.now();
      localStorage.setItem(REWARD_KEY, JSON.stringify(map));
    } catch (e) { return false; }
    if (window.SHELL && window.SHELL.sync) { try { window.SHELL.sync(); } catch (e2) {} }
    return true;
  }
  function list(n) {
    var l = read();
    return n ? l.slice(0, n) : l;
  }
  function stars(n) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '">★</i>';
    return s;
  }

  /* 결과 화면 아래 후기 칸 — 로그인 전에는 잠금 안내만 */
  function blockHTML(kind) {
    if (!USER) {
      return '<div class="rv rv-locked" data-rv="' + kind + '">' +
        '<p class="rv-k">후기</p>' +
        '<p class="rv-t">이 풀이는 어땠나요</p>' +
        '<p class="rv-lock-line">' + LOCK_TXT + '</p>' +
        '<button class="rv-login" type="button" data-rv-login>카카오로 시작</button>' +
        '<p class="rv-msg" data-rv-msg></p>' +
        '<p class="rv-note">후기는 남긴 사람의 별점과 한 줄만 보입니다. 지어낸 후기는 쓰지 않습니다.</p>' +
        '</div>';
    }
    var mine = list().filter(function (x) { return x && x.kind === kind; })[0] || null;
    var n = mine ? mine.stars : 0;
    return '<div class="rv" data-rv="' + kind + '">' +
      '<p class="rv-k">후기</p>' +
      '<p class="rv-t">이 풀이는 어땠나요</p>' +
      '<div class="rv-stars" data-rv-stars role="radiogroup" aria-label="별점">' +
        [1, 2, 3, 4, 5].map(function (i) {
          return '<button type="button" class="rv-star' + (i <= n ? ' on' : '') + '" data-rv-star="' + i + '" ' +
            'role="radio" aria-checked="' + (i === n) + '" aria-label="별 ' + i + '개">★</button>';
        }).join('') +
      '</div>' +
      '<input class="rv-name" data-rv-name maxlength="12" placeholder="닉네임 (비우면 익명)" value="' + (mine ? mine.name === '익명' ? '' : esc(mine.name) : '') + '">' +
      '<textarea class="rv-text" data-rv-text maxlength="60" rows="2" placeholder="한 줄로 남겨 주세요 (60자까지)">' + (mine ? esc(mine.text) : '') + '</textarea>' +
      '<div class="rv-acts">' +
        '<button class="rv-b" type="button" data-rv-save>' + (mine ? '고치기' : '남기기') + '</button>' +
        (mine ? '<button class="rv-b2" type="button" data-rv-del>지우기</button>' : '') +
      '</div>' +
      '<p class="rv-msg" data-rv-msg></p>' +
      '<p class="rv-note">후기는 이 브라우저에만 저장됩니다. 지어낸 후기는 쓰지 않습니다.</p>' +
      '</div>';
  }

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* 화면 안에서 별점·저장·삭제 동작 */
  function bind(root, kind, after) {
    var box = (root || document).querySelector('[data-rv="' + kind + '"]');
    if (!box) return;
    var loginBtn = box.querySelector('[data-rv-login]');
    if (loginBtn) loginBtn.addEventListener('click', function () {
      var m = box.querySelector('[data-rv-msg]');
      if (m) m.textContent = '카카오 로그인은 준비 중입니다. 연결되면 여기서 바로 남길 수 있어요.';
    });
    var cur = 0;
    var mine = list().filter(function (x) { return x && x.kind === kind; })[0];
    if (mine) cur = mine.stars;
    function paint(n) {
      [].forEach.call(box.querySelectorAll('[data-rv-star]'), function (b) {
        var v = +b.getAttribute('data-rv-star');
        b.classList.toggle('on', v <= n);
        b.setAttribute('aria-checked', String(v === n));
      });
    }
    [].forEach.call(box.querySelectorAll('[data-rv-star]'), function (b) {
      b.addEventListener('click', function () {
        cur = +b.getAttribute('data-rv-star');
        paint(cur);
      });
    });
    var msg = box.querySelector('[data-rv-msg]');
    var save = box.querySelector('[data-rv-save]');
    if (save) save.addEventListener('click', function () {
      var text = (box.querySelector('[data-rv-text]').value || '').trim();
      if (!cur) { if (msg) msg.textContent = '별점을 먼저 눌러 주세요.'; return; }
      if (!text) { if (msg) msg.textContent = '한 줄만 적어 주세요.'; return; }
      var isNew = !mine;
      add({ id: mine ? mine.id : null, stars: cur, text: text,
        name: box.querySelector('[data-rv-name]').value, kind: kind });
      var paid = isNew ? reward(kind) : false;
      if (msg) msg.textContent = isNew
        ? (paid ? '고맙습니다. 후기가 쌓였어요 · 1,000은화를 넣었습니다.' : '고맙습니다. 후기가 쌓였어요.')
        : '고쳤습니다. 고맙습니다.';
      if (after) after();
    });
    var del = box.querySelector('[data-rv-del]');
    if (del) del.addEventListener('click', function () {
      if (mine) remove(mine.id);
      if (msg) msg.textContent = '지웠습니다.';
      if (after) after();
    });
  }

  /* 이 사이트에서 결제·이용한 횟수 (실데이터만) */
  function useCount() {
    var n = 0;
    try {
      var o = JSON.parse(localStorage.getItem('starlit.orders') || '[]');
      if (Array.isArray(o)) n += o.filter(function (x) { return x && x.status === 'paid'; }).length;
    } catch (e) {}
    try {
      var r = JSON.parse(localStorage.getItem('starlit.readings') || '[]');
      if (Array.isArray(r)) n += r.length;
    } catch (e2) {}
    return n;
  }

  /* 홈 — 실제로 쌓인 후기가 있을 때만 */
  function homeHTML(max) {
    var l = list(max || 3);
    if (!l.length) return '';
    return '<div class="rv-home"><p class="rv-home-k">남겨 주신 후기 · ' + list().length + '개</p>' +
      '<div class="rv-home-row">' + l.map(function (r) {
        return '<div class="rv-card"><p class="rv-c-stars">' + stars(r.stars) + '</p>' +
          '<p class="rv-c-t">' + esc(r.text) + '</p>' +
          '<p class="rv-c-n">' + esc(r.name) + ' · ' + esc(KIND_KO[r.kind] || '') +
          (useCount() ? ' · ' + useCount() + '번 이용' : '') + '</p></div>';
      }).join('') + '</div></div>';
  }

  window.REVIEWS = {
    add: add, list: list, remove: remove, blockHTML: blockHTML, bind: bind, homeHTML: homeHTML,
    user: function () { return USER; },
    setUser: function (id, name) { USER = id || null; if (name) NICK = name; }
  };
}());
