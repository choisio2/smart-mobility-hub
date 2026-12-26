# Smart Mobility Hub

<img width="2840" height="1510" alt="image" src="https://github.com/user-attachments/assets/4d60ad96-a9af-4d48-98f0-43f8137d44d2" />


## 프로젝트 소개

서울시 전기차 충전소와 따릉이 대여소 정보를 하나의 지도에서 실시간으로 조회하고, 제휴 충전기를 시간대별로 예약할 수 있는 웹 서비스입니다.  
추가로 따릉이·도보·충전 기록을 남기면 포인트에 따라 3D 도시가 성장하는 에코 시티 기능을 포함합니다.

> **제휴 충전소 가정**  
> 공공 충전기는 실제로 예약제로 운영되지 않기 때문에, 서비스와 제휴한 아파트·건물 공용 충전기가 시간대 예약제로 운영된다고 가정했습니다. 실제 공공 API에 존재하는 서울 충전소 54곳을 제휴 충전소로 등록해 지도와 예약이 이어지도록 구성했습니다.

- 서비스 주소: https://mobility.choisio2.com


---

## 주요 기능

| 기능 | 설명 |
| --- | --- |
| 통합 모빌리티 지도 | 전기차 / 따릉이 레이어 전환, 상태별 마커 구분, 제휴 충전소 필터, 현재 화면 범위 기준 조회 |
| 상세 패널 | 충전기별 상태 막대 및 혼잡도, 이용 시간·주차료·운영기관, 반경 1km 내 따릉이 연계 |
| 충전기 시간대 예약 | 09:00~21:00 시작 1시간 단위 슬롯 예약, 시간 변경 및 취소 |
| 마이페이지 · 찜 | 다가오는 예약 / 지난 예약 관리, 찜한 충전소·대여소 클릭 시 해당 지도 위치 및 상세 패널 이동 |
| 나의 3D 에코 시티 | 따릉이·도보·충전 기록으로 포인트 적립, 10단계 레벨별 3D 도시 성장, 밤 모드, PNG 저장 |
| 3D 랜딩 페이지 | three.js 기본 도형으로 제작한 아이소메트릭 도시, 스크롤 연동 차량 주행, 서울 실시간 현황 카드 |
| 인증 | JWT 기반 회원가입·로그인, 테스트 계정 원클릭 로그인 |

---

## 기술 스택

**Frontend**

| 구분 | 기술 |
| --- | --- |
| Framework | React 18, Vite |
| Routing | React Router v7 |
| Styling | Tailwind CSS |
| State | Zustand |
| Network | Axios (JWT 인터셉터) |
| Map | Kakao Maps JavaScript SDK, react-kakao-maps-sdk |
| 3D / Animation | three.js, @react-three/fiber 8, @react-three/drei 9, Framer Motion |

**Backend**

| 구분 | 기술 |
| --- | --- |
| Runtime / Framework | Node.js 26 LTS, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth | jsonwebtoken, bcryptjs |
| Date | dayjs (utc, timezone) |

**Infra & External API**

| 구분 | 기술 |
| --- | --- |
| Hosting | Cloudflare Workers (Frontend), Render (Backend) |
| Domain | Cloudflare DNS (`mobility.choisio2.com`) |
| Public API | 한국환경공단 전기자동차 충전소 정보, 서울시 따릉이 실시간 대여정보 |

---

## 시스템 아키텍처

<img width="2004" height="598" alt="mermaid-diagram-2026-12-26-184334" src="https://github.com/user-attachments/assets/4178b43a-2b78-4df0-915b-b67609689df7" />


----

## UI

| 충전소 Map |
| --- |
| <img width="100%" src="https://github.com/user-attachments/assets/4bab06aa-cb6d-41ad-97c8-b4a9b393ca58" /> |

| 제휴 충전소 예약 | My Eco City |
| --- | --- |
| <img width="100%" src="https://github.com/user-attachments/assets/d93df239-9968-4f53-8dd6-39890f0b2549" /> | <img width="100%" src="https://github.com/user-attachments/assets/d7b1be9f-ee47-4b3a-88ab-d14d61d1988b" /> |
---

## 프로젝트 구조

 
```
smart-mobility
├── client/                    # React (Vite) 프론트엔드
│   ├── public/                # 정적 파일 (파비콘)
│   └── src/
│       ├── api/               # Axios 인스턴스, 도메인별 API 호출 함수
│       ├── components/
│       │   ├── common/        # 공용 UI (토스트, 스피너, 찜 버튼, 아이콘 등)
│       │   ├── layout/        # 네비게이션 바, 하단 탭 바, 로그인 보호 라우트
│       │   ├── landing/       # 랜딩 페이지 섹션, 스크롤 연동 3D 도시
│       │   ├── map/           # 카카오 지도, 마커·클러스터, 충전소·대여소 상세 패널
│       │   ├── reserve/       # 예약 날짜 탭, 시간대 선택, 예약 확인 모달
│       │   ├── mypage/        # 마이페이지 탭, 찜 카드, 예약 카드
│       │   ├── ecocity/       # 나의 에코 시티 (3D 도시, 레벨, 활동 기록)
│       │   └── three/         # 랜딩·에코 시티가 함께 쓰는 3D 모델과 재질
│       ├── hooks/             # 커스텀 훅 (디바운스, 미디어 쿼리)
│       ├── pages/             # 라우트별 화면 (랜딩, 지도, 예약, 마이페이지, 에코 시티, 로그인)
│       ├── stores/            # Zustand 전역 상태 (인증, 찜, 지도)
│       ├── utils/             # 날짜, 충전기 상태, 마커 아이콘, 클러스터링 등 유틸
│       ├── App.jsx            # 라우팅 설정
│       └── main.jsx           # 프론트엔드 진입점
│
├── server/                    # Express 백엔드
│   ├── scripts/               # 공공 API 점검, 제휴 충전소·테스트 데이터 추가 스크립트
│   ├── src/
│   │   ├── config/            # 환경 변수, MongoDB 연결
│   │   ├── routes/            # API 경로 정의
│   │   ├── controllers/       # 요청 처리, 응답 반환
│   │   ├── services/          # 공공 API 연동(충전소·따릉이), 요약, 에코 포인트 로직
│   │   ├── models/            # Mongoose 스키마 (사용자, 예약, 찜, 제휴 충전소, 에코 활동)
│   │   ├── middlewares/       # JWT 인증, 공통 에러 처리
│   │   ├── data/              # 제휴 충전소 목록, 시드 데이터
│   │   ├── mocks/             # 공공 API 장애 시 사용하는 예비 데이터
│   │   ├── utils/             # 한국 시간, 입력 검증, 지도 범위 계산 등 유틸
│   │   └── app.js             # Express 앱, 서버 진입점
│   └── seed.js                # DB 시드 데이터 초기화
│
└── docs/                      # 설계서(design.md), 공공 API 응답 샘플
```


----


## 데이터 출처
 
- [한국환경공단 전기자동차 충전소 정보](https://www.data.go.kr/data/15076352/openapi.do) (공공데이터포털)
- [서울시 공공자전거 실시간 대여정보](https://data.seoul.go.kr/dataList/OA-15493/A/1/datasetView.do) (서울 열린데이터광장)
- [Kakao Maps API](https://apis.map.kakao.com/)


 
 
