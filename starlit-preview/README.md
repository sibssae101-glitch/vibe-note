# 별빛 서재 · 미리보기 (noindex)

- 기준: 라이브 `daonwave323-dot/starlit-room` 커밋 `949f43f`의 사본
- 2026-12-04 (밤 테마): 라이브 그대로 + **밤 테마**를 얹었습니다.
  - `css/night.css` — `html[data-theme="night"]`에서 색만 덮어씀(레이아웃 0줄)
  - `js/theme.js` — 낮/밤 전환, `?theme=night` 확인용 주소 지원
  - 서랍(☰) → 계정 설정 → **화면** 줄에서 낮 ↔ 밤
  - 기본값은 낮. 기기 설정이 어두움이면 자동으로 밤, 직접 고르면 그 선택이 남습니다(localStorage `starlit.theme`).
- 확인 주소: `?theme=night` 를 붙이면 밤, 없으면 낮.
