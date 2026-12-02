# 별빛서재 — 무료·유료 결제 시험판 (2026-12-02)

다섯 화면만 있습니다. 카테고리가 늘어도 화면은 늘지 않습니다.

| 화면 | 파일 | 하는 일 |
|---|---|---|
| 대문 | `index.html` | 카테고리 격자 (11개) + 한 줄 소개 |
| 목록 | `list.html?c=<카테고리>` | 그 카테고리 상품 카드만 |
| 상세 | `detail.html?p=<상품>` | 앞부분 무료 전문 → 흐림 + 잠금 → 결제 버튼 |
| 결제 시트 | (상세 위에 뜸) | 금액 · 결제수단 5 · 동의 · 결제 |
| 보관함 | `library.html` | 결제한 결과 다시 열기 |

## 카테고리 · 값

| 카테고리 | 상품 | 값 |
|---|---|---|
| 오늘의 운세 | 오늘의 한 문장 / 오늘의 운세 상세 | 0 / 2,900 |
| 타로 | 오늘의 카드 / 세 장 타로 | 0 / 4,900 |
| 사주 · 차트 | 출생차트 정밀 리포트 | 9,900 |
| 별자리 | 내 별자리 해설 | 0 |
| 궁합 | 궁합 정밀 + 1년 흐름 | 29,900 |
| 신년운세 2027 | 2027 신년 운세 | 9,900 |
| 연애운 · 직장운 · 재물운 | 각 1개 | 4,900 |
| 주역 | 오늘의 괘 | 2,900 |
| 자미두수 | 명반 (원고 준비 중) | — |

값은 `js/catalog.js` 한 파일에서만 고칩니다.

## 파일

```
index.html list.html detail.html library.html
css/app.css                  화면 한 벌
js/catalog.js                카테고리·상품·값
js/app.js                    네 화면 그리기 + data/manifest.json 연결
js/core.js                   출생정보 저장 · 계산 호출 · 원판 SVG · 폼
js/content.js                오늘 · 별자리 · 차트 · 타로 · 신년
js/content-love.js           궁합
js/content-extra.js          연애운 · 직장운 · 재물운 · 주역
js/paywall.js                결제 시트 (3단: 입력 → 진행 → 완료)
js/data.js js/planets.js js/houses.js js/cards.js   내장 콘텐츠
data/daily-lines.js data/synastry/synastry.js       내장 콘텐츠
engine/astro.js              천체 계산 (VSOP87 · ELP2000 · 플라시두스)
assets/img/poses · tarot_*   루나 그림 (그대로 사용)
```

## 원고를 갈아 끼우는 자리

`work/별빛서재-콘텐츠/`에서 원고가 오면 아래처럼 두면 화면이 그것으로 바뀝니다.

```
data/manifest.json   { "romance": "romance.json", "tarot-three": "tarot.json" }
data/romance.json    { "free": "<html>", "full": "<html>" }
```

`js/app.js`의 `loadOverride()`가 상품별로 읽습니다. 파일이 없으면 내장 문장으로 그립니다.

## 실제 결제를 붙일 때

`js/paywall.js`의 `pay()` 안 TODO 자리 한 곳입니다. 서버에서 주문번호·금액을 만들고,
PG SDK(토스페이먼츠·포트원) 호출 → successUrl에서 서버가 금액을 다시 확인한 뒤 `grant()`.

지금 열림 기록은 `localStorage['starlit.orders']` 하나입니다. 기기를 바꾸거나 저장소를 지우면
사라지므로, 실제 서비스에서는 회원·주문 DB에 남겨야 재열람이 보장됩니다.

## 지켜야 할 선

- 생년월일·출생지·결제 기록은 브라우저에만. 서버 전송 없음.
- 미래·시기·수익·건강을 단정하지 않음. 모든 해설은 참고용.
- 투자 종목·수익률 이야기를 화면에 넣지 않음.
