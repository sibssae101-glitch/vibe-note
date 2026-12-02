/* 별빛서재 · 공유 카드 (2026-12-02)
   결과 첫 화면의 '이미지로 저장' 버튼 하나. 캔버스에 한 장을 그려 PNG로 내려받습니다.
   들어가는 것 — 이름(있으면) · 핵심 한 줄 · 6축 그래프 · 사이트 주소. */
(function () {
  'use strict';
  var W = 1080, H = 1350;
  var AX = ['중심', '감정', '사고', '관계', '추진', '성장'];

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function wrap(ctx, text, x, y, maxW, lh) {
    var words = String(text).split(' ');
    var line = '', lines = [];
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; }
      else line = t;
    });
    if (line) lines.push(line);
    lines.slice(0, 4).forEach(function (t, i) { ctx.fillText(t, x, y + i * lh); });
    return y + Math.min(lines.length, 4) * lh;
  }

  function radar(ctx, cx, cy, R, values) {
    var n = values.length;
    function pt(i, v) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v];
    }
    ctx.strokeStyle = 'rgba(201,183,138,.85)'; ctx.lineWidth = 1.5;
    [1, .66, .33].forEach(function (k) {
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var p = pt(i, k);
        if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath(); ctx.stroke();
    });
    for (var i = 0; i < n; i++) {
      var e = pt(i, 1);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(e[0], e[1]); ctx.strokeStyle = 'rgba(239,228,200,.95)'; ctx.stroke();
    }
    ctx.beginPath();
    values.forEach(function (v, i) {
      var p = pt(i, Math.max(0.12, Math.min(1, v)));
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(110,140,94,.16)'; ctx.fill();
    ctx.strokeStyle = '#2F5445'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#1E3A31'; ctx.font = '500 26px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.textAlign = 'center';
    for (var j = 0; j < n; j++) {
      var p2 = pt(j, 1.22);
      ctx.fillText(AX[j], p2[0], p2[1] + 8);
    }
    ctx.textAlign = 'left';
  }

  function makeCard(data) {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');

    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FDF8E9'); g.addColorStop(1, '#F7EBD1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#C9B78A'; ctx.lineWidth = 6;
    roundRect(ctx, 28, 28, W - 56, H - 56, 34); ctx.stroke();

    ctx.fillStyle = '#8C6B22'; ctx.font = '700 30px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.fillText('별빛서재', 84, 120);
    ctx.fillStyle = '#8C9A93'; ctx.font = '400 22px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.fillText(data.kind || '오늘의 결과', 84, 162);

    if (data.name) {
      ctx.fillStyle = '#1E3A31'; ctx.font = '700 40px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
      ctx.fillText(data.name, 84, 240);
    }

    ctx.fillStyle = '#1E3A31'; ctx.font = '700 54px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    var y = wrap(ctx, data.line || '', 84, data.name ? 330 : 280, W - 168, 76);

    radar(ctx, W / 2, Math.max(y + 300, 760), 210, data.axes || [.5, .5, .5, .5, .5, .5]);

    ctx.fillStyle = '#8C6B22'; ctx.font = '600 28px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.fillText(data.sub || '', 84, H - 130);
    ctx.fillStyle = '#8C9A93'; ctx.font = '400 24px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('starlitroom.com', W - 84, H - 130);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8C9A93'; ctx.font = '400 20px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.fillText('참고용 · 결정은 언제나 당신의 몫입니다', 84, H - 86);
    return c;
  }

  function save(data) {
    var c = makeCard(data);
    var name = '별빛서재-' + (data.kind || 'card').replace(/\s+/g, '') + '.png';
    c.toBlob(function (blob) {
      if (!blob) return;
      var file;
      try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: '별빛서재', text: data.line || '' }).catch(function () { dl(); });
      } else dl();

      function dl() {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      }
    }, 'image/png');
  }

  window.SHARE = { make: makeCard, save: save };
}());
