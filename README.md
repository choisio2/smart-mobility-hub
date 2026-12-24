# 스마트 모빌리티 웹 서비스

서울 전기차 충전소 + 따릉이 대여소 통합 지도, 제휴 충전기 시간대 예약, 찜·마이페이지를 제공하는 스마트 모빌리티 웹 서비스입니다.
인터넷프로그래밍응용 Term Project (MERN 스택).

전체 설계는 [`docs/design.md`](docs/design.md)를 따릅니다.

## 기술 스택

- client: React 18 + Vite, React Router v6, Tailwind CSS, Zustand, Axios, react-kakao-maps-sdk, Framer Motion
- server: Node.js 26 (LTS), Express, Mongoose, jsonwebtoken, bcryptjs, dayjs(utc, timezone), fast-xml-parser
- DB: MongoDB Atlas
- 배포: Cloudflare Workers(client), Render(server)

## 폴더 구조

```
client/   React (Vite)
server/   Express API
docs/     설계서(design.md), API 응답 캡처, 화면 캡처
```

세부 구조는 [`docs/design.md`](docs/design.md) 11장을 따릅니다.

## 준비 (최초 1회)

1. 아래 키들을 각자 발급받습니다 (설계서 6.5 체크리스트 참고).
   - Kakao Developers JavaScript 키
   - 공공데이터포털 전기차 충전소 API 키 (`DATA_GO_KR_KEY`)
   - 서울 열린데이터광장 따릉이 API 키 (`SEOUL_API_KEY`)
   - MongoDB Atlas 연결 문자열 (`MONGODB_URI`)
2. `server/.env.example`을 복사해 `server/.env`를 만들고 값을 채웁니다.
3. `client/.env.example`을 복사해 `client/.env`를 만들고 값을 채웁니다.
4. 공공 API 응답을 한 번 확인합니다.
   ```
   cd server && node scripts/checkApis.mjs
   ```

## 자주 쓰는 명령

```
cd server && npm run dev     # 백엔드 개발 서버 (nodemon)
cd server && node seed.js    # 시드 데이터 초기화
cd client && npm run dev     # 프론트 개발 서버 (http://localhost:5173)
cd client && npm run build   # 프론트 빌드
```
