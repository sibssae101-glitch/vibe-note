/* 별빛서재 · 화면 그리기 (2026-12-02 · 4축 정리판)
   대문은 네 카드(오늘의 운세 · 타로 · 별자리 · 내 차트)만 둡니다.
   나머지 상품은 그 화면 안에서 이어지는 카드로 들어갑니다.
     오늘의 카드 → 오늘의 운세 안
     신년 2027 → 별자리 안
     연애운·직장운·재물운·궁합 → 내 차트 안
   유료 경계는 어느 깊이에서도 '여기까지 무료 · 아래부터 유료 + 가격'으로 보입니다. */
(function () {
  'use strict';
  var S = window.SL, CAT = window.CATALOG, C = window.CONTENT;
  var q = new URLSearchParams(location.search);

  /* ---------- 공통 ---------- */
  function el(id) { return document.getElementById(id); }
  function catOf(id) {
    for (var i = 0; i < CAT.categories.length; i++) if (CAT.categories[i].id === id) return CAT.categories[i];
    return CAT.categories[0];
  }
  function prodOf(id) {
    for (var i = 0; i < CAT.products.length; i++) if (CAT.products[i].id === id) return CAT.products[i];
    return null;
  }
  function priceHTML(p) { return p.price ? S.won(p.price) + '원' : '무료'; }
  function setTitle(t) { var h = el('hdTitle'); if (h) h.textContent = t; }

  /* 하단 고지 3종 — 지침서 11쪽 문구 그대로, 모든 화면에 고정 */
  function noticeHTML() {
    return '<div class="notice">' +
      '<p>이 서비스는 오락과 자기 이해를 위한 것이며, 의학적·법적·재무적 조언이 아닙니다.</p>' +
      '<p>별자리와 카드는 미래를 확정하지 않습니다. 결정은 당신의 몫입니다.</p>' +
      '<p>생년월일·출생시간은 이 브라우저에만 저장되며 서버로 전송되지 않습니다.</p>' +
      '</div>';
  }

  /* ---------- 유료 경계 ---------- */
  function trialOn() { return !!(window.TRIAL && window.TRIAL.on()); }
  function blurText(out) {
    var blur = out.blur || '';
    if (out.full) {
      var plain = out.full.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (blur.length < 100 && plain) blur = (blur + ' ' + plain).trim();
    }
    return blur.slice(0, 300);
  }
  function boundHTML(p) {
    return '<p class="pw-bound"><span class="b1">여기까지 무료</span><span class="b2">아래부터 유료</span>' +
      '<b class="b-p">' + priceHTML(p) + '</b></p>';
  }
  function lockHTML(p, out) {
    if (trialOn()) {
      return boundHTML(p) +
        '<div class="pw trial" data-product="' + p.id + '">' +
        '<div class="tm-gate" data-trial-open="' + p.id + '" role="button" tabindex="0">' +
        '<p class="k"><i>유료</i> 여기부터 <b>' + p.ko + '</b>입니다 <span class="pw-pb">' + priceHTML(p) + '</span></p>' +
        '<p class="tm-line">시험 모드 — 잠금을 열어 두었습니다</p>' +
        '<span class="pw-cta"><b>' + priceHTML(p) + '</b> 전체 보기</span>' +
        '<p class="pw-note">누르면 유료 본문 전체가 팝업으로 뜹니다 · 실제 결제 아님</p>' +
        '</div><div class="pw-full">' + (out.full || '') + '</div></div>';
    }
    return boundHTML(p) +
      '<div class="pw" data-product="' + p.id + '">' +
      '<p class="pw-blur">' + S.esc(blurText(out)) + '</p>' +
      '<div class="pw-fade"></div>' +
      '<div class="pw-gate"><p class="k"><i>유료</i> 여기부터 <b>' + p.ko + '</b>입니다 <span class="pw-pb">' + priceHTML(p) + '</span></p>' +
      '<button class="pw-cta" type="button" data-pw-buy="' + p.id + '"><b>' + priceHTML(p) + '</b>에 열기</button>' +
      '<p class="pw-note">한 번 결제 · 보관함에서 다시 열기</p></div>' +
      '<div class="precheck"><p>결제 전 확인</p><ul><li>결제하면 이 화면에서 바로 열립니다</li>' +
      '<li>보관함에서 언제든 다시 볼 수 있습니다</li><li>생년월일과 결제 기록은 이 브라우저에만 저장됩니다</li></ul></div>' +
      '<p class="pw-owned">구매함 — 보관함에서 다시 열 수 있습니다</p>' +
      '<div class="pw-full">' + (out.full || '') + '</div></div>';
  }

  /* ---------- 대문 : 네 카드 ---------- */
  var HOME4 = [
    { id: 'today', ko: '오늘의 운세', sub: '오늘 온도와 한 줄, 그리고 오늘의 카드까지', badge: '한 줄은 무료 · 상세 2,900원' },
    { id: 'tarot', ko: '타로', sub: '78장에서 한 장, 또는 세 장. 그림과 한 줄은 무료', badge: '한 장 2,900원 · 세 장 4,900원' },
    { id: 'sign', ko: '별자리', sub: '내 별자리의 성격·관계·일·돈, 그리고 2027', badge: '한 줄은 무료 · 해설 2,900원' },
    { id: 'chart', ko: '내 차트', sub: '사주 네 기둥과 출생차트, 그 아래 연애·직장·돈·궁합', badge: '원판은 무료 · 정밀 9,900원' }
  ];

  function renderHome() {
    var host = el('app');
    if (!host) return;
    host.innerHTML =
      '<div class="home-head"><h1>오늘은 <em>어디를</em> 볼까요</h1>' +
      '<p class="lead">카드를 누르면 바로 열립니다. 생년월일은 이 브라우저 안에서만 계산합니다.</p></div>' +
      '<div class="fhome">' + HOME4.map(function (h) {
        var p = prodOf(h.id);
        if (!p) return '';
        return '<a class="fcard" href="detail.html?p=' + p.id + '">' +
          '<span class="fc-art"><img src="' + p.art + '" alt=""></span>' +
          '<span class="fc-body"><b>' + h.ko + '</b><span class="fc-sub">' + h.sub + '</span>' +
          '<span class="fc-foot"><span class="fc-badge">' + h.badge + '</span></span></span></a>';
      }).join('') + '</div>' +
      '<div class="home-blocks">' +
        '<a class="hblock" href="library.html"><b>보관함</b><span>결제한 결과를 다시 엽니다</span></a>' +
      '</div>' +
      '<p class="home-note">가격은 시험판 임시값입니다. 결제는 이 브라우저 안에서만 기록되고 실제 돈은 나가지 않습니다.</p>' +
      noticeHTML();
    var st = host.querySelector('[data-share-today]');
    if (st && window.SHARE && C['today-line']) {
      st.addEventListener('click', function () {
        var bb = S.birth();
        var out = C['today-line']({ birth: bb, chart: bb ? S.chartOf(bb) : null }, null);
        var d = (out && out.share) || { type: 'today', line: '' };
        d.art = d.art || 'assets/img/poses/lantern.jpg';
        window.SHARE.open(d);
      });
    }
  }

  /* ---------- 이어지는 카드 (화면 안에서 열림) ---------- */
  function subSection(title, note, ids) {
    return '<section class="subs"><div class="subs-h"><h2>' + title + '</h2><span>' + note + '</span></div>' +
      ids.map(function (id) {
        var p = prodOf(id);
        if (!p) return '';
        return '<article class="subcard" data-sub="' + id + '">' +
          '<button class="subhead" type="button" data-sub-open="' + id + '" aria-expanded="false">' +
          '<img class="subart" src="' + p.art + '" alt="">' +
          '<span class="subtx"><b>' + p.ko + '</b><i>' + p.sub + '</i></span>' +
          '<span class="subprice' + (p.price ? '' : ' free') + '">' + priceHTML(p) + '</span>' +
          '<span class="subarrow" aria-hidden="true">＋</span></button>' +
          '<div class="subbody" hidden></div></article>';
      }).join('') + '</section>';
  }

  function openSub(article, force) {
    var id = article.getAttribute('data-sub');
    var p = prodOf(id);
    var body = article.querySelector('.subbody');
    var btn = article.querySelector('[data-sub-open]');
    if (!p || !body) return;
    if (!body.hidden && !force) {
      body.hidden = true; btn.setAttribute('aria-expanded', 'false');
      article.classList.remove('on'); return;
    }
    article.classList.add('on');
    btn.setAttribute('aria-expanded', 'true');
    body.hidden = false;
    if (body.getAttribute('data-built') === '1') return;

    var b = S.birth();
    if ((p.needs === 'birth' || p.needs === 'love') && !b) {
      body.innerHTML = '<div class="card"><p class="p">생년월일을 한 번만 넣으면 이 자리부터 바로 계산합니다. 이 브라우저에만 저장됩니다.</p>' +
        S.birthFormHTML({ submit: '저장하고 보기' }) + '</div>';
      S.wireBirthForm(body, function () {
        document.dispatchEvent(new CustomEvent('starlit:rerender'));
        setTimeout(function () {
          var again = document.querySelector('[data-sub="' + id + '"]');
          if (again) openSub(again, true);
        }, 60);
      });
      return;
    }

    var ctx = { birth: b, chart: b ? S.chartOf(b) : null, product: p };
    var out = C[p.kind] ? C[p.kind](ctx, q.get('s')) : { free: '', full: '' };
    var html = '<div class="sub-free">' + (out.free || '') + '</div>';
    if (p.price && !(id === 'love' && !S.partner())) html += lockHTML(p, out);
    body.innerHTML = html;
    body.setAttribute('data-built', '1');
    try { if (out.mount && !(id === 'love' && !S.partner())) out.mount(body); } catch (e) {}
    if (window.PAYWALL) window.PAYWALL.apply(body);
    /* 궁합 — 상대 정보를 넣는 폼이 이 화면 안에만 있습니다 */
    var pn = body.querySelector('[data-pname]');
    if (pn && !S.partner()) {
      S.wireBirthForm(body, function (nb) {
        var mine = b;
        if (mine) S.saveBirth(mine);              /* 내 생일을 덮어쓰지 않습니다 */
        nb.name = (pn.value || '').trim() || '상대';
        S.savePartner(nb);
        document.dispatchEvent(new CustomEvent('starlit:rerender'));
        setTimeout(function () {
          var again = document.querySelector('[data-sub="love"]');
          if (again) openSub(again, true);
        }, 60);
      });
    }
  }

  function bindSubs(root) {
    [].forEach.call(root.querySelectorAll('[data-sub-open]'), function (b) {
      b.addEventListener('click', function () { openSub(b.closest('.subcard')); });
    });
  }

  /* ---------- 오늘의 카드 (오늘의 운세 화면 안) ---------- */
  function tarotDeck() { return window.TAROT78 || []; }
  function dayKey() { return S.dateKey(S.kstNow()); }
  function drawFor(key) {
    var list = tarotDeck();
    if (!list.length) return null;
    var h = 2166136261;
    for (var i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
    var h2 = Math.abs(h);
    var c = list[h2 % list.length];
    var rev = (h2 >> 8) % 2 === 1;
    return { card: c, rev: rev };
  }
  function cardArt(c) { return c.art || 'assets/img/tarot-cards/back.jpg'; }
  function conclOf(c, rev) {
    var t = rev ? (c.concl_rev || c.concl) : c.concl;
    if (Array.isArray(t)) return t.join(' ');
    if (t) return t;
    return (c.kw ? c.kw + '. ' : '') + (c.line || '');
  }

  function todayCardHTML() {
    var d = drawFor(dayKey() + '|card');
    if (!d) return '';
    var c = d.card;
    return '<section class="tday"><div class="tday-h"><h2>오늘의 카드</h2><span>한 장 뽑아 오늘을 읽습니다</span></div>' +
      '<div class="tday-body"><img class="tday-img' + (d.rev ? ' rev' : '') + '" src="' + cardArt(c) + '" alt="' + S.esc(c.ko) + '">' +
      '<div class="tday-tx"><p class="tday-k">' + (d.rev ? '역방향' : '정방향') + '</p><b>' + S.esc(c.ko) + '</b>' +
      '<p class="tday-l">' + S.esc(conclOf(c, d.rev)) + '</p></div></div>' +
      '<a class="tday-go" href="detail.html?p=tarot">타로에서 더 뽑아 보기 →</a></section>';
  }

  /* ---------- 상세 ---------- */
  function space() { return el('app'); }
  function birthGate(title) {
    var cur = S.birth();
    space().innerHTML = '<div class="dt-head"><p class="eyebrow">출생 정보</p><h1>' + title + '</h1>' +
      '<p class="lead">한 번만 넣으면 다음부터는 바로 결과를 보여 드립니다. 이 브라우저에만 저장합니다.</p></div>' +
      '<div class="card">' + S.birthFormHTML({ value: cur || {}, submit: '저장하고 보기' }) + '</div>' + noticeHTML();
    S.wireBirthForm(space(), function () { renderDetail(); });
  }

  function renderDetail() {
    var p = prodOf(q.get('p') || 'today');
    if (!p) { location.replace('index.html'); return; }
    setTitle(p.ko);
    var back = document.querySelector('[data-back]');
    if (back) back.setAttribute('href', 'index.html');

    if (p.kind === 'tarot-room') { renderTarotRoom(p); return; }

    var b = S.birth();
    if ((p.needs === 'birth' || p.needs === 'love') && !b) { birthGate(p.ko); return; }

    var ctx = { birth: b, chart: b ? S.chartOf(b) : null, product: p };
    var out = C[p.kind] ? C[p.kind](ctx, q.get('s')) : { free: '', full: '' };

    var head = '<div class="dt-head"><p class="eyebrow">' + catOf(p.cat).ko + '</p>' +
      '<h1>' + p.ko + '</h1><p class="lead">' + p.sub + '</p>' +
      '<p class="dt-price">' + (p.price ? '유료 <b>' + priceHTML(p) + '</b>' : '무료') + '</p>' +
      (b && (p.needs === 'birth' || p.needs === 'love') ? '<a class="edit-birth" href="#" data-edit-birth>생일 바꾸기</a>' : '') + '</div>';

    var shareBtn = out.share ? '<button class="btn ghost share" type="button" data-share>이미지로 저장 · 공유</button>' : '';
    var free = '<div id="free">' + (out.free || '') + shareBtn + '</div>';
    if (p.id === 'today') free = '<div id="free">' + (out.free || '') + todayCardHTML() + shareBtn + '</div>';

    var body = head + free;
    if (p.price) body += lockHTML(p, out);
    if (p.id === 'sign') body += subSection('이어서', '내 별자리에서 2027년으로', ['newyear']);
    if (p.id === 'chart') body += subSection('이어서', '같은 차트에서 주제만 바꿔 봅니다', ['chart-romance', 'chart-work', 'chart-money', 'love']);
    body += noticeHTML();
    space().innerHTML = body;

    if (out.mount) { try { out.mount(space()); } catch (e) {} }
    if (window.PAYWALL) window.PAYWALL.apply(space());
    bindSubs(space());
    var sb = space().querySelector('[data-share]');
    if (sb && out.share && window.SHARE) {
      sb.addEventListener('click', function () {
        var d = out.share;
        if (!d.name) { var bb = S.birth(); if (bb && bb.name) d.name = bb.name; }
        d.art = d.art || p.art;
        window.SHARE.open(d);
      });
    }
    var edit = space().querySelector('[data-edit-birth]');
    if (edit) edit.addEventListener('click', function (e) { e.preventDefault(); birthGate(p.ko); });
  }

  /* ---------- 타로 방 : 한 장 / 세 장 ---------- */
  var tstate = { mode: 'one', drawn: [], rev: [] };

  function saveDraw() {
    try { sessionStorage.setItem('starlit.troom', JSON.stringify({ mode: tstate.mode, ids: tstate.drawn.map(function (c) { return c.id; }), rev: tstate.rev })); } catch (e) {}
  }
  function loadDraw() {
    try {
      var v = JSON.parse(sessionStorage.getItem('starlit.troom') || 'null');
      if (!v || !v.ids || !v.ids.length) return false;
      var list = tarotDeck();
      tstate.mode = v.mode === 'three' ? 'three' : 'one';
      tstate.drawn = v.ids.map(function (id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }).filter(Boolean);
      tstate.rev = v.rev || [];
      return tstate.drawn.length === (tstate.mode === 'three' ? 3 : 1);
    } catch (e) { return false; }
  }

  function posName(i) { return ['지나온 것', '지금 자리', '앞으로'][i] || ''; }

  function tarotResultHTML() {
    var one = tstate.mode === 'one';
    var cards = tstate.drawn;
    if (!cards.length) return '';
    var shareLine;
    var hero;
    if (one) {
      var c = cards[0], rev = !!tstate.rev[0];
      hero = '<div class="tone-card"><div class="tc-imgwrap' + (rev ? ' rev' : '') + '"><img src="' + cardArt(c) + '" alt="' + S.esc(c.ko) + '"></div>' +
        '<div class="tc-tx"><p class="tc-k">오늘의 카드 · ' + (rev ? '역방향' : '정방향') + '</p>' +
        '<h2>' + S.esc(c.ko) + '</h2><p class="tc-kw">' + S.esc(c.kw || '') + ' · ' + S.esc(c.en || '') + '</p>' +
        '<p class="tc-line">' + S.esc(conclOf(c, rev)) + '</p></div></div>';
      shareLine = conclOf(c, rev);
    } else {
      hero = '<div class="tthree">' + cards.map(function (c, i) {
        return '<div class="t3"><p class="t3-pos">' + posName(i) + '</p>' +
          '<div class="t3-imgwrap' + (tstate.rev[i] ? ' rev' : '') + '"><img src="' + cardArt(c) + '" alt="' + S.esc(c.ko) + '"></div>' +
          '<b class="t3-name">' + S.esc(c.ko) + '</b><span class="t3-dir">' + (tstate.rev[i] ? '역방향' : '정방향') + '</span>' +
          '<p class="t3-line">' + S.esc(conclOf(c, tstate.rev[i])) + '</p></div>';
      }).join('') + '</div>';
      shareLine = cards.map(function (c, i) { return posName(i) + ' ' + c.ko; }).join(' · ');
    }

    var shareBtn = '<div class="tshare"><button class="btn ghost" type="button" data-tshare>이미지로 저장 · 공유</button>' +
      '<button class="btn ghost" type="button" data-tagain>다시 뽑기</button></div>';

    if (one) {
      var c1 = cards[0], r1 = !!tstate.rev[0];
      var p1 = prodOf('tarot-one');
      var out1 = tarotOneOut(c1, r1);
      return hero + shareBtn + lockHTML(p1, out1);
    }
    var p3 = prodOf('tarot-three');
    var out3 = tarotThreeOut(cards, tstate.rev);
    return hero + '<p class="t3-flow">' + S.esc(cards[0].ko + '에서 ' + cards[1].ko + '로, 다시 ' + cards[2].ko + '로 이어집니다.') + '</p>' +
      shareBtn + lockHTML(p3, out3);
  }

  function list(v) { return Array.isArray(v) ? v : (v ? [v] : []); }
  function paras(v) { return list(v).map(function (t) { return '<p class="p">' + S.esc(t) + '</p>'; }).join(''); }

  function tarotOneOut(c, rev) {
    var dir = rev ? 'reversed' : 'upright';
    var sec = [];
    sec.push('<section class="real-sec"><h2><i>①</i>' + (rev ? '역방향' : '정방향') + '으로 읽기</h2>' + paras(c[dir]) + '</section>');
    var here = list((c.pos && c.pos.present) || []).concat([c.focus]);
    sec.push('<section class="real-sec"><h2><i>②</i>이 자리에서의 뜻</h2>' + paras(here) + '</section>');
    sec.push('<section class="real-sec"><h2><i>③</i>연애 · 직장 · 돈</h2>' +
      '<div class="rows"><div class="row"><span class="g">연애</span><span class="tx">' + S.esc(list(c.love).join(' ')) + '</span></div>' +
      '<div class="row"><span class="g">직장</span><span class="tx">' + S.esc(list(c.career).join(' ')) + '</span></div>' +
      '<div class="row"><span class="g">돈</span><span class="tx">' + S.esc(list(c.money).join(' ')) + '</span></div></div></section>');
    sec.push('<section class="real-sec"><h2><i>④</i>오늘 할 한 가지</h2>' + paras(list(c.action).concat([c.focus])) + '</section>');
    var cau = list(c.caution).concat(list(c.reversed)[0] ? ['카드가 뒤집혀 나오면 — ' + list(c.reversed)[0]] : []);
    sec.push('<section class="real-sec caution"><h2><i>⑤</i>한 가지만 조심한다면</h2>' + paras(cau) + '</section>');
    return { free: '', blur: list(c.upright).join(' ') + ' ' + list(c.love).join(' '), full: sec.join('') };
  }

  function tarotThreeOut(cards, revs) {
    var sec = [];
    var flow = cards.map(function (c, i) {
      return posName(i) + '의 ' + c.ko + '는 ' + (revs[i] ? '안쪽으로 돌아선 자리' : '앞으로 나온 자리') +
        '에서 ' + conclOf(c, revs[i]) + '';
    }).join(' ');
    sec.push('<section class="real-sec"><h2><i>①</i>세 장을 겹쳐 읽기</h2><p class="p">' + S.esc(flow) + '</p>' +
      paras(['지나온 자리는 이미 지나간 일이지만 아직 마음 한쪽에 남아 있고, 지금 자리가 그 기억을 어떻게 쓰고 있는지를 보여 줍니다. ' +
        '앞으로의 카드는 정답이 아니라 다음에 발을 디딜 자리를 가리키는 표지예요. 세 장을 한 번에 읽으면 지금 무엇을 붙잡고 무엇을 놓아야 하는지가 조금 더 또렷해집니다.']) + '</section>');
    sec.push('<section class="real-sec"><h2><i>②</i>자리별 심화</h2>' + cards.map(function (c, i) {
      var dir = revs[i] ? 'reversed' : 'upright';
      return '<div class="t3deep"><h3>' + posName(i) + ' · ' + S.esc(c.ko) + ' <em>' + (revs[i] ? '역방향' : '정방향') + '</em></h3>' +
        paras(c[dir]) + paras(c.pos && c.pos[['past', 'present', 'future'][i]]) +
        '<div class="rows"><div class="row"><span class="g">연애</span><span class="tx">' + S.esc(list(c.love).join(' ')) + '</span></div>' +
        '<div class="row"><span class="g">직장</span><span class="tx">' + S.esc(list(c.career).join(' ')) + '</span></div>' +
        '<div class="row"><span class="g">돈</span><span class="tx">' + S.esc(list(c.money).join(' ')) + '</span></div></div>' +
        paras(list(c.caution).map(function (t) { return '조심할 한 가지 — ' + t; })) + '</div>';
    }).join('') + '</section>');
    sec.push('<section class="real-sec"><h2><i>③</i>오늘 할 한 가지</h2>' + paras(list(cards[1].action).concat([cards[1].focus])) + '</section>');
    return { free: '', blur: '세 장의 흐름과 자리별로 무엇이 걸려 있는지, 그리고 이번 주에 해 볼 작은 일 하나를 적었습니다.', full: sec.join('') };
  }

  function renderTarotRoom(p) {
    var host = space();
    var one = tstate.mode === 'one';
    var need = one ? 1 : 3;
    host.innerHTML =
      '<div class="dt-head"><p class="eyebrow">타로</p><h1>카드를 뽑아 볼까요</h1>' +
      '<p class="lead">78장 가운데 마음이 가는 카드를 고르세요. 그림과 이름, 한 줄은 무료입니다.</p></div>' +
      '<div class="tmodes" role="tablist" aria-label="뽑기 방식">' +
      '<button type="button" role="tab" data-mode="one" class="' + (one ? 'on' : '') + '">한 장 뽑기 <i>2,900원</i></button>' +
      '<button type="button" role="tab" data-mode="three" class="' + (!one ? 'on' : '') + '">세 장 뽑기 <i>4,900원</i></button></div>' +
      '<div class="troom-top">' +
      '<div class="tdeck" data-tdeck' + (tstate.drawn.length ? ' hidden' : '') + '>' +
      Array.apply(null, Array(7)).map(function (_, i) {
        return '<button type="button" class="tback" data-tpick="' + i + '" aria-label="' + (i + 1) + '번째 카드"><img src="assets/img/tarot-cards/back.jpg" alt=""></button>';
      }).join('') + '</div>' +
      (tstate.drawn.length ? '' : '<p class="thint">' + (one ? '마음에 드는 한 장을 누르세요' : '세 번 고릅니다 — 첫 장부터') + '</p>') +
      '</div>' +
      '<div data-tresult>' + (tstate.drawn.length ? tarotResultHTML() : '') + '</div>' +
      '<section class="tinfo"><h2>이 화면에서 쓰는 것</h2>' +
      '<div class="rows"><div class="row"><span class="g">무료</span><span class="tx">카드 그림 · 이름 · 한 줄 결론</span></div>' +
      '<div class="row"><span class="g">유료</span><span class="tx">정·역방향 의미, 이 자리에서의 뜻, 연애·직장·돈, 오늘 할 한 가지, 주의 한 줄</span></div>' +
      '<div class="row"><span class="g">기준</span><span class="tx">역방향은 나쁜 뜻이 아니라 안쪽으로 돌아선 상태로 읽습니다. 카드는 미래를 확정하지 않습니다.</span></div></div>' +
      '<p class="small">1차는 메이저 22장 일러스트부터 그리고, 마이너 56장은 임시 카드로 열어 둡니다. 지금 화면의 카드 78장 중 실제 일러스트는 8장입니다.</p></section>' +
      noticeHTML();

    var deck = host.querySelector('[data-tdeck]');
    var result = host.querySelector('[data-tresult]');
    var hint = host.querySelector('.thint');

    [].forEach.call(host.querySelectorAll('[data-mode]'), function (b) {
      b.addEventListener('click', function () {
        tstate.mode = b.getAttribute('data-mode');
        tstate.drawn = []; tstate.rev = [];
        try { sessionStorage.removeItem('starlit.troom'); } catch (e) {}
        renderTarotRoom(p);
      });
    });

    if (deck) {
      deck.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-tpick]');
        if (!btn || btn.disabled) return;
        btn.disabled = true;
        var listd = tarotDeck();
        var pick;
        var guard = 0;
        do {
          pick = Math.floor(Math.random() * listd.length);
          guard++;
        } while (tstate.drawn.some(function (c) { return c.id === listd[pick].id; }) && guard < 80);
        tstate.drawn.push(listd[pick]);
        tstate.rev.push(Math.random() < 0.38);
        var need2 = tstate.mode === 'one' ? 1 : 3;
        if (tstate.drawn.length < need2) { if (hint) hint.textContent = '한 장 더 — ' + posName(tstate.drawn.length); return; }
        saveDraw();
        if (hint) hint.textContent = '';
        deck.hidden = true;
        result.innerHTML = tarotResultHTML();
        if (window.PAYWALL) window.PAYWALL.apply(result);
        wireResult();
      });
    }
    wireResult();

    function wireResult() {
      var sh = result.querySelector('[data-tshare]');
      if (sh) sh.addEventListener('click', function () {
        var cards = tstate.drawn.map(function (c, i) {
          return { art: c.art, name: c.ko, pos: tstate.mode === 'one' ? '오늘' : posName(i) };
        });
        var line = tstate.mode === 'one' ? conclOf(tstate.drawn[0], tstate.rev[0])
          : tstate.drawn.map(function (c, i) { return posName(i) + ' ' + c.ko; }).join(' · ');
        window.SHARE.open({ type: 'tarot', kind: tstate.mode === 'one' ? '오늘의 카드' : '세 장 타로',
          cards: cards, line: line, sub: '78장 가운데', noSite: true, art: null });
      });
      var again = result.querySelector('[data-tagain]');
      if (again) again.addEventListener('click', function () {
        tstate.drawn = []; tstate.rev = [];
        try { sessionStorage.removeItem('starlit.troom'); } catch (e) {}
        renderTarotRoom(p);
      });
    }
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
    html += noticeHTML();
    el('app').innerHTML = html;
  }

  if (window.NOTIFY && window.NOTIFY.on && location.pathname.indexOf('/detail') < 0) {
    setTimeout(function () { try { window.NOTIFY.fire(); } catch (e) {} }, 1200);
  }

  document.addEventListener('starlit:rerender', function () {
    if (document.body.getAttribute('data-page') === 'detail') renderDetail();
  });

  var page = document.body.getAttribute('data-page');
  if (page === 'home') { if (el('app')) renderHome(); }
  else if (page === 'detail') {
    if (loadDraw()) { }                       /* 새로 고침해도 뽑은 카드를 그대로 */
    renderDetail();
  }
  else if (page === 'library') renderLibrary();
}());
