/* 별빛서재 · 상품 한 곳 (2026-12-02 · 4축 정리판)
   대문에는 네 카드(today · tarot · sign · chart)만 나옵니다.
   나머지는 그 화면 안에서 이어지는 카드로 열립니다(hidden: true).
   가격은 시험판 임시값이며, 근거 표는 work/별빛서재-가격-근거-2026-12-02.md 에 있습니다. */
window.CATALOG = {
  categories: [
    { id: 'today', ko: '오늘의 운세', sub: '오늘 하늘을 내 자리로', art: 'assets/img/poses/lantern.jpg', tone: 'warm',
      price: 2900, line: '한 줄과 오늘의 카드는 무료, 상세는 2,900원' },
    { id: 'tarot', ko: '타로', sub: '78장에서 한 장 또는 세 장', art: 'assets/img/poses/card-fan.jpg', tone: 'deep',
      price: 0, line: '그림과 한 줄은 무료, 해설은 2,900원부터' },
    { id: 'sign', ko: '별자리', sub: '12별자리 해설과 2027', art: 'assets/img/poses/skymap.jpg', tone: 'night',
      price: 2900, line: '한 줄은 무료, 해설 2,900원 · 신년 9,900원' },
    { id: 'saju', ko: '내 차트', sub: '사주와 출생차트', art: 'assets/img/poses/staff.jpg', tone: 'warm',
      price: 9900, line: '원판과 한 줄은 무료, 정밀 9,900원' },
    { id: 'love', ko: '궁합', sub: '두 사람의 별을 겹쳐', art: 'assets/img/poses/thread.jpg', tone: 'rose',
      price: 19900, line: '관계 유형은 무료, 정밀 19,900원' },
    { id: 'newyear', ko: '신년운세 2027', sub: '총운과 열두 달', art: 'assets/img/poses/moon.jpg', tone: 'gold',
      price: 9900, line: '테마는 무료, 12개월 9,900원' }
  ],

  products: [
    /* 대문 카드 하나 — 오늘의 운세 */
    { id: 'today', cat: 'today', ko: '오늘의 운세', sub: '오늘 온도와 한 줄, 그리고 오늘의 카드',
      price: 2900, art: 'assets/img/poses/lantern.jpg', needs: 'birth', kind: 'today' },

    /* 대문 카드 둘 — 타로 */
    { id: 'tarot', cat: 'tarot', ko: '타로', sub: '78장에서 한 장 또는 세 장',
      price: 0, art: 'assets/img/poses/card-fan.jpg', needs: null, kind: 'tarot-room' },
    { id: 'tarot-one', cat: 'tarot', ko: '한 장 타로', sub: '한 장으로 오늘을 읽기',
      price: 2900, art: 'assets/img/poses/deck-raise.jpg', needs: null, kind: 'tarot-one', hidden: true },
    { id: 'tarot-three', cat: 'tarot', ko: '세 장 타로', sub: '지난 · 지금 · 앞으로',
      price: 4900, art: 'assets/img/poses/card-fan.jpg', needs: null, kind: 'tarot-three', hidden: true },

    /* 대문 카드 셋 — 별자리 (그 안에 신년 2027) */
    { id: 'sign', cat: 'sign', ko: '내 별자리', sub: '성격·관계·일·돈, 그리고 2027',
      price: 2900, art: 'assets/img/poses/skymap.jpg', needs: null, kind: 'sign' },
    { id: 'newyear', cat: 'newyear', ko: '신년 2027', sub: '2027년의 큰 흐름과 열두 달',
      price: 9900, art: 'assets/img/poses/moon.jpg', needs: 'birth', kind: 'newyear', hidden: true },

    /* 대문 카드 넷 — 내 차트 (그 안에 연애·직장·재물·궁합) */
    { id: 'chart', cat: 'saju', ko: '내 차트', sub: '사주 네 기둥 · 출생차트 · 오행 · 대운',
      price: 9900, art: 'assets/img/poses/staff.jpg', needs: 'birth', kind: 'chart' },
    { id: 'chart-romance', cat: 'saju', ko: '연애운', sub: '끌리는 방식과 열두 달',
      price: 4900, art: 'assets/img/poses/mirror.jpg', needs: 'birth', kind: 'romance', hidden: true },
    { id: 'chart-work', cat: 'saju', ko: '직장운', sub: '일의 자리와 열두 달',
      price: 4900, art: 'assets/img/poses/quill.jpg', needs: 'birth', kind: 'work', hidden: true },
    { id: 'chart-money', cat: 'saju', ko: '재물운', sub: '들어오고 나가는 자리와 열두 달',
      price: 4900, art: 'assets/img/poses/pouch.jpg', needs: 'birth', kind: 'money', hidden: true },
    { id: 'love', cat: 'love', ko: '궁합', sub: '두 사람의 여섯 축과 열두 달',
      price: 19900, art: 'assets/img/poses/thread.jpg', needs: 'love', kind: 'love', hidden: true }
  ]
};
