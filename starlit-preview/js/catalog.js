/* 별빛서재 · 상품 한 곳 (2026-12-02)
   대문 격자 · 목록 · 상세 · 결제 시트가 모두 이 파일 하나를 읽습니다.
   카테고리가 늘어도 화면은 다섯 축 그대로입니다.
   원고를 다른 작업에서 data/*.json 으로 보내면 src 에 적힌 자리에서 먼저 읽습니다. */
window.CATALOG = {
  /* 대문 묶음 — 주제끼리 붙여 두고, 묶음마다 대표 카드를 하나 크게 */
  sections: [
    { title: '오늘 가볍게', sub: '바로 결과', lead: 'today', items: ['sign'] },
    { title: '나를 깊게', sub: '차트로 보는 내 자리', lead: 'saju', items: ['ziwei'] },
    { title: '궁합', sub: '두 사람의 별을 겹쳐', lead: 'love', items: [] },
    { title: '한 해', sub: '2027', items: ['newyear'], cols: 1 }
  ],

  categories: [
    { id: 'today', ko: '오늘의 운세', sub: '오늘 하늘을 내 자리로', art: 'assets/img/poses/hero-sit.jpg', tone: 'warm',
      price: 2900, line: '한 줄은 무료, 상세는 2,900원' },
    { id: 'tarot', ko: '타로', sub: '78장에서 한 장', art: 'assets/img/poses/throw.jpg', tone: 'deep',
      price: 4900, line: '뽑기는 무료, 풀이는 4,900원' },
    { id: 'saju', ko: '사주 · 차트', sub: '행성과 하우스로 보는 내 자리', art: 'assets/img/poses/explain.jpg', tone: 'warm',
      price: 9900, line: '원판과 한 줄은 무료, 전체 해설 9,900원' },
    { id: 'sign', ko: '별자리', sub: '12별자리 해설', art: 'assets/img/poses/orb-peek.jpg', tone: 'night',
      price: 2900, line: '앞 두 토막은 무료, 해설 2,900원', mirror: true },
    { id: 'love', ko: '궁합', sub: '두 사람의 별을 겹쳐', art: 'assets/img/poses/hand2.jpg', tone: 'rose',
      price: 29900, line: '관계 유형은 무료, 정밀 29,900원' },
    { id: 'newyear', ko: '신년운세 2027', sub: '총운과 열두 달', art: 'assets/img/poses/moon.jpg', tone: 'gold',
      price: 9900, line: '총운은 무료, 12개월 9,900원' },
    { id: 'ziwei', ko: '자미두수', sub: '열두 궁 명반', art: 'assets/img/poses/table.jpg', tone: 'night',
      price: 0, line: '원고 준비 중', mirror: true }
  ],

  products: [
    { id: 'today-line', cat: 'today', ko: '오늘의 한 문장', sub: '오늘 해와 달이 어디 있는지, 한 줄로',
      price: 0, art: 'assets/img/poses/hero-sit.jpg', needs: null, kind: 'today-line' },
    { id: 'today', cat: 'today', ko: '오늘의 운세 상세', sub: '오늘 하루를 내 자리로 읽기',
      price: 2900, art: 'assets/img/poses/hero-sit.jpg', needs: 'birth', kind: 'today', src: 'data/today.json' },

    { id: 'tarot-today', cat: 'tarot', ko: '오늘의 카드', sub: '한 장 뽑아 오늘을 읽기',
      price: 0, art: 'assets/img/poses/cards.jpg', needs: null, kind: 'tarot-today' },
    { id: 'tarot-three', cat: 'tarot', ko: '세 장 타로', sub: '지난 · 지금 · 앞으로',
      price: 4900, art: 'assets/img/poses/throw.jpg', needs: null, kind: 'tarot-three', src: 'data/tarot.json' },

    { id: 'chart', cat: 'saju', ko: '출생차트 정밀 리포트', sub: '행성 10 · 하우스 12 · 각도 · 노드',
      price: 9900, art: 'assets/img/poses/explain.jpg', needs: 'birth', kind: 'chart', src: 'data/chart.json' },

    { id: 'sign', cat: 'sign', ko: '내 별자리 해설', sub: '성격·관계·일·돈, 올해 남은 달',
      price: 2900, art: 'assets/img/poses/orb-peek.jpg', needs: null, kind: 'sign', src: 'data/signs.json' },

    { id: 'love', cat: 'love', ko: '궁합 정밀 + 1년 흐름', sub: '겹친 각도 · 다섯 자리 · 12개월',
      price: 29900, art: 'assets/img/poses/hand2.jpg', needs: 'love', kind: 'love', src: 'data/love.json' },

    { id: 'newyear', cat: 'newyear', ko: '2027 신년 운세', sub: '총운과 열두 달 흐름',
      price: 9900, art: 'assets/img/poses/moon.jpg', needs: 'birth', kind: 'newyear', src: 'data/newyear.json' },

    /* 내 차트 안에서 고르는 주제 — 목록에는 나오지 않습니다 (hidden) */
    { id: 'chart-romance', cat: 'saju', ko: '연애운', sub: '끌리는 방식과 열두 달',
      price: 4900, art: 'assets/img/poses/wink.jpg', needs: 'birth', kind: 'romance', hidden: true, src: 'data/romance.json' },
    { id: 'chart-work', cat: 'saju', ko: '직장운', sub: '일의 자리와 열두 달',
      price: 4900, art: 'assets/img/poses/serious.jpg', needs: 'birth', kind: 'work', hidden: true, src: 'data/work.json' },
    { id: 'chart-money', cat: 'saju', ko: '재물운', sub: '들어오고 나가는 자리와 열두 달',
      price: 4900, art: 'assets/img/poses/surprise.jpg', needs: 'birth', kind: 'money', hidden: true, src: 'data/money.json' },


    { id: 'ziwei', cat: 'ziwei', ko: '자미두수 명반', sub: '열두 궁으로 보는 명반',
      price: 0, art: 'assets/img/poses/table.jpg', needs: 'birth', kind: 'ziwei', soon: true, src: 'data/ziwei.json' }
  ]
};
