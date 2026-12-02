/* 별빛서재 · 화면 그리기 (2026-12-02)
   대문 · 목록 · 상세 · 보관함 네 화면만 있습니다. 상세 안에서 결제 시트가 열립니다. */
(function () {
  'use strict';
  var S = window.SL, CAT = window.CATALOG, C = window.CONTENT;
  var q = new URLSearchParams(location.search);

  function catOf(id) {
    for (var i = 0; i < CAT.categories.length; i++) if (CAT.categories[i].id === id) return CAT.categories[i];
    return CAT.categories[0];
  }
  function prodOf(id) {
    for (var i = 0; i < CAT.products.length; i++) if (CAT.products[i].id === id) return CAT.products[i];
    return null;
  }
  function productsOf(cat) {
    return CAT.products.filter(function (p) { return p.cat === cat && !p.hidden; });
  }
  function priceTag(p) {
    return p.price ? S.won(p.price) + '원' : '무료';
  }
  function el(id) { return document.getElementById(id); }
  function setTitle(t) { var h = el('hdTitle'); if (h) h.textContent = t; }

  /* ---------- 대문 ---------- */
  function tileHTML(c, big) {
    return '<a class="tile t-' + (c.tone || 'warm') + (big ? ' lead' : '') + '" href="list.html?c=' + c.id + '">' +
      '<span class="tile-art"><img src="' + c.art + '" alt=""' + (c.mirror ? ' class="mirror"' : '') + '></span>' +
      '<span class="tile-tx"><b>' + c.ko + '</b><span>' + c.sub + '</span>' +
      '<i class="' + (c.price ? '' : 'free') + '">' + (c.price ? S.won(c.price) + '원부터' : '무료') + '</i></span></a>';
  }

  function renderHome() {
    var host = el('app');
    var byId = {};
    CAT.categories.forEach(function (c) { byId[c.id] = c; });
    var html = '<div class="home-head"><h1>무엇을 <em>볼까요</em></h1>' +
      '<p class="lead">점성술과 타로. 앞부분은 그냥 보시고, 더 깊은 부분만 결제합니다.</p></div>';
    var b = S.birth();
    if (b && window.NOTIFY) {
      html += '<a class="todaycard" href="detail.html?p=today">' +
        '<span class="tc-k">오늘의 운세 · 무료</span>' +
        '<b class="tc-l">' + S.esc(window.NOTIFY.line() || '오늘의 운세가 도착했습니다') + '</b>' +
        '<span class="tc-m">' + S.esc(b.name || '') + '</span>' +
        '<span class="tc-go">바로 보기 →</span></a>';
    }
    CAT.sections.forEach(function (sec) {
      html += '<section class="grp"><div class="grp-h"><h2>' + sec.title + '</h2><span>' + sec.sub + '</span></div>';
      if (sec.lead && byId[sec.lead]) html += tileHTML(byId[sec.lead], true);
      var items = (sec.items || []).filter(function (id) { return byId[id]; });
      if (items.length) {
        html += '<div class="grid' + (items.length === 1 ? ' one' : '') + '">' +
          items.map(function (id) { return tileHTML(byId[id], false); }).join('') + '</div>';
      }
      html += '</section>';
    });
    host.innerHTML = html;
  }

  /* ---------- 목록 ---------- */
  function renderList() {
    var c = catOf(q.get('c') || 'today');
    setTitle(c.ko);
    var items = productsOf(c.id);
    el('app').innerHTML =
      '<div class="home-head"><h1>' + c.ko + '</h1><p class="lead">' + c.line + '</p></div>' +
      '<div class="list">' + items.map(function (p) {
        return '<a class="item" href="detail.html?p=' + p.id + '">' +
          '<span class="item-art"><img src="' + p.art + '" alt=""></span>' +
          '<span class="item-tx"><b>' + p.ko + '</b><span>' + p.sub + '</span></span>' +
          '<span class="item-pr ' + (p.price ? '' : 'free') + '">' + priceTouch(p) + '</span></a>';
      }).join('') + '</div>';
    var back = document.querySelector('[data-back]');
    if (back) back.setAttribute('href', 'index.html');
  }
  function priceTouch(p) { return p.price ? S.won(p.price) + '원' : '무료'; }

  /* ---------- 상세 ---------- */
  function space() { return el('app'); }

  function birthGate(title) {
    var cur = S.birth();
    space().innerHTML = '<div class="dt-head"><p class="eyebrow">출생 정보</p><h1>' + title + '</h1>' +
      '<p class="lead">한 번만 넣으면 다음부터는 바로 결과를 보여 드립니다. 이 브라우저에만 저장합니다.</p></div>' +
      '<div class="card">' + S.birthFormHTML({ value: cur || {}, submit: '저장하고 보기' }) + '</div>';
    S.wireBirthForm(space(), function () { renderDetail(); });
  }

  function renderDetail() {
    var p = prodOf(q.get('p') || 'today');
    if (!p) { renderList(); return; }
    setTitle(p.ko);
    var back = document.querySelector('[data-back]');
    if (back) back.setAttribute('href', 'list.html?c=' + p.cat);

    var b = S.birth();
    if (p.needs === 'birth' && !b) { birthGate(p.ko); return; }
    if (p.needs === 'love' && !b) { birthGate(p.ko); return; }

    var ctx = { birth: b, chart: b ? S.chartOf(b) : null, product: p };
    var out = C[p.kind] ? C[p.kind](ctx, q.get('s')) : { free: '', full: '' };

    var head = '<div class="dt-head"><p class="eyebrow">' + catOf(p.cat).ko + '</p>' +
      '<h1>' + p.ko + '</h1><p class="lead">' + p.sub + '</p>' +
      '<p class="price">' + (p.price ? S.won(p.price) + '원 · 1회 결제' : '무료') + '</p>' +
      (b && (p.needs === 'birth' || p.needs === 'love') ? '<a class="edit-birth" href="#" data-edit-birth>생일 바꾸기</a>' : '') + '</div>';

    var shareBtn = out.share ? '<button class="btn ghost share" type="button" data-share>이미지로 저장 · 공유</button>' : '';
    var body = head + '<div id="free">' + out.free + shareBtn + '</div>';

    if (p.kind === 'chart' && p.price) {
      body += '<div class="topics" role="tablist" aria-label="볼 주제">' +
        [['chart', '전체 흐름'], ['chart-romance', '연애'], ['chart-work', '직장'], ['chart-money', '돈']].map(function (t) {
          return '<button type="button" class="topic' + (t[0] === p.id ? ' on' : '') + '" data-topic="' + t[0] + '">' + t[1] + '</button>';
        }).join('') + '</div><div id="topicLock"></div>';
      body += '<p class="foot">참고용입니다 · 생년월일은 이 브라우저에서만 계산합니다 · 결제 기록은 보관함에 남습니다</p>';
      space().innerHTML = body;
      if (out.mount) { try { out.mount(space()); } catch (e) {} }
      paintTopic(space(), ctx, 'chart');
      space().addEventListener('click', function (e) {
        var b = e.target.closest('[data-topic]');
        if (!b) return;
        [].forEach.call(space().querySelectorAll('[data-topic]'), function (x) { x.classList.toggle('on', x === b); });
        paintTopic(space(), ctx, b.getAttribute('data-topic'));
      });
      return;
    }

    if (p.price) {
      var blur = out.blur || '';
      if (out.full) {
        var plain = out.full.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (blur.length < 100 && plain) blur = (blur + ' ' + plain).trim();
      }
      blur = blur.slice(0, 300);
      body += '<div class="pw" data-product="' + p.id + '">' +
        '<p class="pw-blur">' + S.esc(blur) + '</p>' +
        '<div class="pw-fade"></div>' +
        '<div class="pw-gate"><p class="k"><i>유료</i> 여기부터 <b>' + p.ko + '</b>입니다</p>' +
        '<button class="pw-cta" type="button" data-pw-buy="' + p.id + '"><b>' + S.won(p.price) + '원</b>에 열기</button>' +
        '<p class="pw-note">한 번 결제 · 보관함에서 다시 열기</p></div>' +
        '<p class="pw-owned">구매함 — 보관함에서 다시 열 수 있습니다</p>' +
        '<div class="pw-full">' + (out.full || '') + '</div>' +
        '</div>';
    }
    if (out.tail) body += out.tail;
    body += '<p class="foot">참고용입니다 · 생년월일은 이 브라우저에서만 계산합니다 · 결제 기록은 보관함에 남습니다</p>';
    space().innerHTML = body;

    if (out.mount) {
      try { out.mount(space()); } catch (e) { /* 화면을 막지 않습니다 */ }
    }
    if (window.PAYWALL) window.PAYWALL.apply(space());
    var sb = space().querySelector('[data-share]');
    if (sb && out.share && window.SHARE) {
      sb.addEventListener('click', function () {
        var d = out.share;
        if (!d.name) { var bb = S.birth(); if (bb && bb.name) d.name = bb.name; }
        window.SHARE.save(d);
      });
    }
    var edit = space().querySelector('[data-edit-birth]');
    if (edit) edit.addEventListener('click', function (e) { e.preventDefault(); birthGate(p.ko); });
    loadOverride(p, out);
  }

  /* 내 차트 안의 주제(전체 흐름·연애·직장·돈) — 같은 차트에서 주제만 바꿉니다 */
  var topicCache = {};
  function paintTopic(root, ctx, id) {
    var prod = prodOf(id);
    if (!prod) return;
    var out = topicCache[id];
    if (!out && C[prod.kind]) { out = C[prod.kind](ctx); topicCache[id] = out; }
    out = out || { free: '', full: '' };
    var blur = out.blur || '';
    if (out.full) {
      var plain = out.full.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (blur.length < 100 && plain) blur = (blur + ' ' + plain).trim();
    }
    var host = root.querySelector('#topicLock');
    if (!host) return;
    host.innerHTML = '<div class="pw" data-product="' + prod.id + '">' +
      '<p class="pw-blur">' + S.esc(blur.slice(0, 300)) + '</p>' +
      '<div class="pw-fade"></div>' +
      '<div class="pw-gate"><p class="k"><i>유료</i> 여기부터 <b>' + prod.ko + '</b>입니다</p>' +
      '<button class="pw-cta" type="button" data-pw-buy="' + prod.id + '"><b>' + S.won(prod.price) + '원</b>에 열기</button>' +
      '<p class="pw-note">한 번 결제 · 보관함에서 다시 열기</p></div>' +
      '<p class="pw-owned">구매함 — 보관함에서 다시 열 수 있습니다</p>' +
      '<div class="pw-full" hidden>' + (out.full || '') + '</div></div>';
    if (window.PAYWALL) window.PAYWALL.apply(host);
  }

  /* 원고를 data/*.json 으로 보내면 여기서 갈아 끼웁니다.
     data/manifest.json = { "romance": "romance.json", ... }  (없으면 그냥 내장 문장) */
  var manifest = window.CONTENT_MANIFEST || null;   /* 원고 파일이 준비되면 data/manifest.js 에서 채웁니다 */
  function loadOverride(p, out) {
    if (!p.src || !manifest) return;
    var finish = function () {
      if (!manifest || !manifest[p.id]) return;
      fetch('data/' + manifest[p.id], { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j) return;
          if (j.free) { var f = el('free'); if (f) f.innerHTML = j.free; }
          if (j.full) {
            var full = document.querySelector('.pw-full');
            if (full) { full.innerHTML = j.full; if (window.PAYWALL) window.PAYWALL.apply(document); }
          }
        }).catch(function () {});
    };
    finish();
  }

  /* ---------- 보관함 ---------- */
  function renderLibrary() {
    var list = [];
    try { list = JSON.parse(localStorage.getItem('starlit.orders') || '[]'); } catch (e) { list = []; }
    list = (Array.isArray(list) ? list : []).filter(function (o) { return o && o.status === 'paid'; })
      .sort(function (a, b) { return b.at - a.at; });
    var seen = {};
    list = list.filter(function (o) { if (seen[o.product]) return false; seen[o.product] = 1; return true; });

    var html = '<div class="home-head"><h1>보관함</h1><p class="lead">결제한 결과를 다시 엽니다.</p></div>';
    if (!list.length) {
      html += '<div class="empty">아직 결제한 결과가 없습니다.<br>대문에서 무엇을 볼지 골라 보세요.</div>';
    } else {
      html += '<div class="lib">' + list.map(function (o) {
        var p = prodOf(o.product);
        var d = new Date(o.at);
        return '<a class="lib-item" href="detail.html?p=' + o.product + '">' +
          '<span class="ic">✦</span><span class="tx"><b>' + S.esc(o.name) + '</b>' +
          '<span>' + S.won(o.price) + '원 · ' + S.esc(o.methodName || '카드') + ' · ' +
          d.getFullYear() + '. ' + S.pad(d.getMonth() + 1) + '. ' + S.pad(d.getDate()) + '.</span></span>' +
          '<span class="go">다시 보기 ›</span></a>';
      }).join('') + '</div>';
    }
    html += '<p class="foot">결제 기록과 결과는 이 브라우저에만 저장됩니다</p>';
    el('app').innerHTML = html;
    var back = document.querySelector('[data-back]');
    if (back) back.setAttribute('href', 'index.html');
  }

  /* 그날 첫 방문이면 알림 한 번 (브라우저 알림을 허용한 경우에만) */
  if (window.NOTIFY && window.NOTIFY.on && location.pathname.indexOf('/detail') < 0) {
    setTimeout(function () { try { window.NOTIFY.fire(); } catch (e) {} }, 1200);
  }

  document.addEventListener('starlit:rerender', function () {
    if (document.body.getAttribute('data-page') === 'detail') renderDetail();
  });

  var page = document.body.getAttribute('data-page');
  if (page === 'home') renderHome();
  else if (page === 'list') renderList();
  else if (page === 'detail') renderDetail();
  else if (page === 'library') renderLibrary();
}());
