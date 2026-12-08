# 버딕트 노트 (웹판)

날마다 **한 일 · 내가 세운 기준 · 결정한 것 · 해야 할 거**를 적는 기록장의 웹 버전입니다.
안드로이드 앱 '버딕트'의 화면을 그대로 옮긴 웹판이고, 사이트 이름만 '버딕트 노트'입니다 — 칸반 화면은 앱의 `kanban.html` 을,
일정·브리핑 화면은 앱이 원격으로 받아 쓰는 이 `index.html` 을 씁니다.
파일을 내려받거나 설치할 필요 없이 **주소만 열면** 되고, 안드로이드 크롬에서는
**홈 화면에 추가**하면 앱처럼 열립니다.

- 탭: **칸반 · 일정 · 브리핑 · 맵 · 판단** (앱과 같은 다섯 자리, 첫 화면은 일정)
  - 칸반 — 미니 칸반보드(할 일/진행 중/완료). 카드 추가·수정·삭제·끌기·체크리스트·마감일·라벨·검색·보드 여러 개.
    앱의 `assets/kanban.html` 을 그대로 얹었고, `data/kanban/remote.json` 의 카드도 앱과 같은 규칙으로 병합합니다.
  - 일정 — 월 달력 · 날짜별 기록(한 일·내가 세운 기준·결정한 것·해야 할 거) · 체크박스 · 한 줄 추가
  - 브리핑 — 날짜별 알림 카드(미장 마감·점수 감시·속보·국장 마감) · 항목 체크. `data/briefings/` 에서 자동 갱신
  - 맵 — **앱에서만**. 마인드맵은 손가락으로 그리는 화면이라 웹으로 옮기지 않았습니다.
  - 판단 — 판단 일지(기준·결정을 남긴 날 모아 보기) · 메모(자유 서술, S펜 손글씨) · 앱에서만 되는 것 안내
- 저장: 각자 폰 브라우저의 `localStorage` 에만 남습니다. 서버가 없고, 어디로도 보내지 않습니다.
- 첫 방문에는 무엇을 적는 화면인지 보이도록 **예시**가 채워져 있고, `예시 지우기` 로 한 번에 비울 수 있습니다.
  (칸반은 앱과 같이 예시 카드로 시작하고, 칸반의 `⋯ → 모든 카드 지우기` 로 비웁니다.)
- 앱(안드로이드 WebView) 안에서 열면 **기기 달력 일정**이 그날 카드와 달력에 자동으로 얹힙니다
  (`window.VibeNoteCalendar.events(from,to)` 통로가 있을 때만 · 브라우저에서는 그 통로가 없어 표시되지 않습니다).
  앱의 일정 탭이 이 파일을 그대로 받아 그리므로, **여기서 일정 화면의 뼈대(`#pane-schedule`·`#sched-grid`·
  `#day-card`·`.tabs`·`vn-*` 저장 키)를 바꾸면 앱 일정 탭이 깨집니다.**
- 외부 CDN·폰트·추적 스크립트를 쓰지 않습니다(단일 HTML + 아이콘 + 서비스 워커).

## 주소

https://sibssae101-glitch.github.io/vibe-note/

## 저장 키

| 키 | 내용 |
|---|---|
| `vn-entries-v1` | 날짜별 기록 `{did, rules, decided, todos}` |
| `vn-briefings-v1` | 날짜별 브리핑 카드 |
| `vn-briefing-checks-v1` | 브리핑 항목 체크 `{"2026-11-22/07:00/0": true}` |
| `vn-notes-v1` | 메모 `[{id, text, created, updated, img?}]` — `img` 는 손글씨 PNG data URL |
| `vn-theme` | `light` / `dark` |
| `vn-brief-auto-v1` | 자동으로 받아 둔 브리핑 `{at, days:{YYYY-MM-DD:[…]}}` |
| `mkb-board-v1` (등) | 칸반보드 — 앱의 `kanban.html` 이 쓰는 키 그대로(보드마다 `mkb-board-<id>`) |
| `vn-example-v1`, `vn-example-brief-v1`, `vn-memos-migrated-v1` | 예시·이전자료 처리 표시 |

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | 화면 전체(HTML·CSS·JS 한 장 — 앱의 칸반 화면 포함, 외부 요청 없음) |
| `manifest.webmanifest` | 홈 화면에 추가할 때 쓰는 이름·아이콘·색 |
| `sw.js` | 오프라인 캐시(한 번 열면 인터넷 없이도 열림). `data/briefings/` 는 캐시에 가두지 않습니다 |
| `data/briefings/*.json` | 브리핑 배포본(`index.json` + 날짜별). 피클이 `notes/briefings/` 에 쌓은 것을 내보낸 것 — 손으로 고치지 않습니다 |
| `data/kanban/remote.json` | 하루가 넣어 둔 칸반 카드. 앱·웹이 열 때 받아 보드에 병합합니다 |
| `icon-*.png` | 홈 화면 아이콘 |

## 고칠 때

1. `index.html` 을 고친다. (앱의 칸반 화면을 다시 뽑을 때는 `apps/vibe-note/app/src/main/assets/kanban.html` 의
   `<style id="mkb-style">`·`<script id="mkb-script">` 를 그대로 옮긴다 — 손으로 고치지 않는다.)
2. 오프라인 캐시를 새로 받게 `sw.js` 의 `vibe-note-v18` 숫자를 올린다.
3. `main` 에 올리면 1~2분 뒤 GitHub Pages 에 반영된다. 이미 한 번 열어 본 사람은
   서비스 워커가 이전 화면을 캐시에 들고 있어, 다음에 열 때 새로 받아 간다.

기록은 방문자 브라우저에 있으므로 화면을 고쳐도 지워지지 않습니다.
