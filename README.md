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
  - 맵 — 웹용 마인드맵(SVG). 노드 추가(자식·형제)·이름·끌어 옮기기·지우기(가지째)·확대·축소·화면 맞춤,
    이 기기 브라우저에 저장(`vn-map-v1`). 앱의 지도 파일(.json)·PNG·PDF 내보내기는 아직 없습니다.
  - 판단 — 판단 일지(기준·결정을 남긴 날 모아 보기) · 메모(자유 서술, S펜 손글씨) · 앱에서만 되는 것 안내
- 메모 편집기의 도구(앱의 NoteBridge·MemoVoice 자리):
  - **받아쓰기** — Web Speech API(`ko-KR`). 마이크 단추를 누르면 듣고, 알아들은 문장을 메모 끝에 붙입니다.
    안 되는 브라우저에서는 단추를 숨기고 그 사실을 적습니다(흉내 내지 않음).
  - **녹음** — `MediaRecorder` 로 녹음해 IndexedDB(`vn-audio-v1`)에 보관하고, 메모 안에서 재생·삭제.
    마이크 권한은 단추를 누를 때만 묻습니다. 저장에 실패하면 실패를 알립니다.
  - **복사·공유·PDF** — `navigator.clipboard`(실패하면 선택 폴백)·`navigator.share`(없으면 복사)·
    인쇄용 CSS + `window.print()`.
  - 브리핑에도 복사·PDF·공유가 있습니다.
- 일정 탭의 **일정 상자** — 브라우저에 저장하는 일정을 넣고 지웁니다(`vn-events-v1`).
  `.ics` 내보내기/가져오기(구글 캘린더 등과 주고받기), 공유. 넣은 일정은 그날 기록 위에 함께 보입니다.
  폰 달력 직접 읽기·정시 알람·홈 화면 위젯은 앱에만 있습니다.
- 판단 탭의 **알림** — 브라우저 알림을 허용하면, 이 화면을 열어 둔 동안 정한 시각에 '안 끝난 일'을 알립니다
  (서비스 워커의 `showNotification`). 화면을 닫아도 오는 알람은 앱에만 있습니다.
- **기기 간 동기화(선택)** — 판단 탭의 '동기화'에서 이메일·비밀번호로 로그인하면,
  `localStorage` 의 기록(`vn-*`·`mkb-*` 키)을 Supabase 표 `vn_state` 에 올리고 다른 기기와 맞춥니다.
  로그인하지 않거나 오프라인이면 지금처럼 이 기기에만 저장됩니다(먼저 로컬에 쓰고, 그다음 서버로 올립니다).
  충돌은 **키 단위로 `updated_at` 이 더 새것인 쪽이 이깁니다(마지막 쓰기 승리)**.
  표는 RLS 로 본인 행만 읽고 쓸 수 있고(`auth.uid() = user_id`), realtime(`postgres_changes`)으로 한 기기의
  변경이 다른 기기에 바로 반영됩니다. 사이트에 들어가는 것은 공개 키(publishable)뿐입니다.
  서버 주소·공개 키는 `sync.json` 에 있습니다.
- **웹 푸시(VAPID, Firebase 없이)** — 판단 탭 알림 칸의 **'이 기기에서 알림 받기'** 를 누르고 알림을 허용하면
  이 기기의 구독 정보가 `vn_push` 표에 올라갑니다(로그인 필요). 서버가 `send.py` 로 보내면 화면을 닫아도
  알림이 뜨고, 누르면 이 사이트가 열립니다. 서비스워커가 `push`·`notificationclick` 을 받습니다.
  VAPID **공개키만** `sync.json` 에 있고, 비밀키는 저장소 밖(`/workspace/work/_vn-push/`)에만 있습니다.
  (아이폰 사파리는 홈 화면에 추가한 뒤에만 푸시가 됩니다 — 안드로이드는 그대로 됩니다.)
- 저장: 로그인하지 않으면 각자 폰 브라우저의 `localStorage`·IndexedDB 에만 남습니다. 서버로 보내는 것은
  위 동기화에 로그인했을 때의 기록뿐입니다.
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
| `vn-map-v1` | 맵(마인드맵) 노드 `{v, nodes:[{id,parent,text,x,y}]}` |
| `vn-events-v1` | 웹 일정 `[{date,start,allDay,title,calendar}]` (.ics 가져오기 포함) |
| `vn-remind-v1` | 알림 시각 `{time:"08:00"}` |
| `vn-sync-meta-v1` | 동기화 기준 시각 `{키: 서버 updated_at}` — 어느 쪽이 새것인지 가리는 데만 씀 |
| `sb-<ref>-auth-token` | 로그인 세션(supabase-js 가 저장). 비밀번호는 저장하지 않음 |
| IndexedDB `vn-audio-v1` | 메모 녹음 `{id, memoId, ts, mime, blob}` |
| `vn-example-v1`, `vn-example-brief-v1`, `vn-memos-migrated-v1` | 예시·이전자료 처리 표시 |

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | 화면 전체(HTML·CSS·JS 한 장 — 앱의 칸반 화면 포함, 외부 요청 없음) |
| `manifest.webmanifest` | 홈 화면에 추가할 때 쓰는 이름·아이콘·색 |
| `sw.js` | 오프라인 캐시(한 번 열면 인터넷 없이도 열림). `data/briefings/` 는 캐시에 가두지 않습니다 |
| `data/briefings/*.json` | 브리핑 배포본(`index.json` + 날짜별). 피클이 `notes/briefings/` 에 쌓은 것을 내보낸 것 — 손으로 고치지 않습니다 |
| `data/kanban/remote.json` | 하루가 넣어 둔 칸반 카드. 앱·웹이 열 때 받아 보드에 병합합니다 |
| `sync.json` | 동기화 서버 주소와 **공개 키**(비밀 키는 넣지 않음) |
| `vendor/supabase.js` | supabase-js v2 UMD(외부 CDN 없이 쓰려고 저장소에 둠) |
| `icon-*.png` | 홈 화면 아이콘 |

## 고칠 때

1. `index.html` 을 고친다. (앱의 칸반 화면을 다시 뽑을 때는 `apps/vibe-note/app/src/main/assets/kanban.html` 의
   `<style id="mkb-style">`·`<script id="mkb-script">` 를 그대로 옮긴다 — 손으로 고치지 않는다.)
2. 오프라인 캐시를 새로 받게 `sw.js` 의 `vibe-note-v19` 숫자를 올린다.
   (화면 파일은 **네트워크 우선**이라 고치면 바로 보이지만, 캐시 이름은 그래도 올려 둔다 — 예전 사본이 남지 않게.)
3. `main` 에 올리면 1~2분 뒤 GitHub Pages 에 반영된다. 이미 한 번 열어 본 사람은
   서비스 워커가 이전 화면을 캐시에 들고 있어, 다음에 열 때 새로 받아 간다.

기록은 방문자 브라우저에 있으므로 화면을 고쳐도 지워지지 않습니다.
