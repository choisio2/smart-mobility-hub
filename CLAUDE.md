# CLAUDE.md

## 프로젝트 개요
- 서울 전기차 충전소 + 따릉이 대여소 통합 지도, 제휴 충전기 시간대 예약, 찜·마이페이지를 제공하는 스마트 모빌리티 웹 서비스
- 인터넷프로그래밍응용 Term Project (MERN 스택)
- **모든 구현은 `docs/design.md` 설계서를 따른다.** 설계서와 다르게 구현해야 할 이유가 생기면 먼저 나에게 묻고, 합의되면 설계서도 함께 수정한다.

## 기술 스택
- client: React 18 + Vite, React Router v6, Tailwind CSS, Zustand, Axios, react-kakao-maps-sdk, Framer Motion, three + @react-three/fiber 8 + @react-three/drei 9 (랜딩, 에코 시티 전용)
- server: Node.js 26 (LTS), Express, Mongoose, jsonwebtoken, bcryptjs, dayjs(utc, timezone), fast-xml-parser
- DB: MongoDB Atlas
- 배포: Cloudflare Workers(client), Render(server)
- 설계서에 없는 라이브러리를 추가할 때는 이유를 말하고 먼저 허락을 받는다.

## 폴더 구조
```
client/   React (Vite)
server/   Express API
docs/     설계서(design.md), API 응답 캡처, 화면 캡처
```
세부 구조는 설계서 11장을 따른다.

## 자주 쓰는 명령
```
cd server && npm run dev     # 백엔드 개발 서버 (nodemon)
cd server && node seed.js    # 시드 데이터 초기화 (예약·찜도 모두 지워짐)
cd server && npm run add-partners  # 제휴 충전소만 추가 (기존 데이터 유지)
cd server && npm run add-eco-seed  # tester의 에코 기록만 다시 넣기 (예약·찜 유지)
cd server && npm run add-tester-seed  # tester의 찜·예약 채우기 + 에코 기록 다시 넣기 (기존 찜·예약 유지)
cd client && npm run dev     # 프론트 개발 서버 (http://localhost:5173)
cd client && npm run build   # 프론트 빌드
```

## 작업 방식
- 설계서 15장의 단계 순서대로 진행한다. **한 번에 한 단계만** 작업하고, 끝나면 무엇을 만들었는지와 내가 직접 확인할 방법(실행 명령, 테스트 요청 예시)을 알려준 뒤 멈춘다.
- 코드를 쓰기 전에 만들 파일 목록과 계획을 먼저 보여준다.
- 작업이 끝나면 직접 실행해서 오류가 없는지 확인한다.
- 각 단계 끝에 커밋 메시지를 제안한다. 형식: `feat: ...`, `fix: ...`, `docs: ...`, `refactor: ...`
- 나는 이 코드로 보고서를 쓰고 발표해야 한다. 핵심 로직(중복 예약 방지, 캐시·폴백, 인증 등)은 왜 그렇게 짰는지 짧게 설명해 준다.
- 답변은 한국어 존댓말로 한다.

## 반드시 지킬 규칙
- API 키, DB 주소, JWT 비밀키는 절대 코드에 직접 쓰지 않는다. `server/.env`, `client/.env`로 관리하고 `.env.example`에 키 이름만 남긴다. 예외: `client/.env.production`은 브라우저에 공개되는 값(API 주소, 카카오 JavaScript 키)만 담아 커밋한다.
- `.env`, `node_modules`는 `.gitignore`에 포함한다.
- 공공 API는 반드시 server를 거쳐 호출한다. client에서 직접 부르지 않는다.
- 날짜·시간 판단은 항상 한국 시간(`Asia/Seoul`) 기준이다. 예약 날짜는 `YYYY-MM-DD` 문자열, 슬롯은 `HH:00` 문자열로 저장한다.
- 중복 예약 방지는 `reservations`의 부분 유니크 인덱스(`statId + date + timeSlot`, `status: CONFIRMED`)로 처리하고, 중복 키 에러(11000)는 409 `SLOT_TAKEN`으로 응답한다.
- 수정·삭제 쿼리에는 항상 `userId: req.user.id` 조건을 함께 건다.
- API 응답 형식은 설계서 8.1을 따른다. 성공 `{ success: true, data }`, 실패 `{ success: false, error: { code, message } }`
- 예약 취소는 문서를 지우지 않고 `status`를 `CANCELLED`로 바꾼다.
- 3D는 랜딩 페이지(`/`)와 나의 에코 시티 페이지(`/eco-city`)에만 쓴다. 지도·예약·마이페이지에는 넣지 않는다.

## 디자인 시스템 (Smart Mobility Minimal)
- 분위기: 흰 스튜디오 + 무광 검정의 에디토리얼 미니멀. 넓은 여백, 부드러운 그림자, 얇은 보더. 이모지·만화풍 아이콘·네온 그라데이션 금지
- UI 색상
  - Background `#FFFFFF`: 전체 배경, 네비게이션 바, 플로팅 카드
  - Surface `#F8FAFC`: 서브 배경, 지도·도시 바닥면
  - Primary `#111827`: 메인 타이틀, 주요 CTA 버튼, 활성 탭, 맵 핀
  - Road / Dark Accent `#1E293B`: 3D 도로 표면, 다크 보조 요소
  - Secondary Text `#64748B`: 한글 서브타이틀, 보조 설명, 비활성 탭
  - Border / Building `#E2E8F0`: 카드 보더, 구분선, 3D 건물 블록
- 상태 색상(정보 표시에만 사용): 이용 가능 `#4E8B57`, 주의 `#D9A23B`, 없음·오류 `#B5473F`, 확인 불가 `#94A3B8` → Tailwind `status-ok/warn/danger/off`
- 지도 마커만 예외로 밝은 색 사용: 이용 가능 `#57D025`, 주의 `#F5F419` (`utils/markerIcon.js`)
- 공용 클래스(`index.css`): `btn-primary`, `btn-secondary`, `text-link`, `field`
- 3D 색상: 잔디 `#E2F0DF`, 나무 `#8FBC8B`, 나무 그림자 `#6B9B68`, 물 `#DCEAF7`
- 글꼴: 제목 Inter 700(자간 좁게), 본문 Pretendard 400
- 3D 재질: 무광 (roughness 0.85, metalness 0.0)

## 코드 스타일
- JavaScript (ESM, `import/export`), 들여쓰기 2칸, 세미콜론 사용
- 파일 맨 위에 그 파일이 하는 일을 `/** */` 로 짧게 적는다.
- 큰 카테고리는 `// ── 이름 ──` 구분선으로 나눈다. 구분선 바로 다음 줄에는 빈 줄 없이 주석이나 코드를 쓴다.
- 함수 사이에는 빈 줄 1개, 카테고리의 마지막 함수 뒤에는 다음 구분선까지 빈 줄 2개를 둔다.
- 주석은 짧은 `//` 위주로 간단하게 쓴다. 이미 있는 주석은 지우지 않는다.
- 변수·함수 이름은 영어 camelCase, 컴포넌트는 PascalCase
