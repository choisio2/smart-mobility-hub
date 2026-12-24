# 스마트 모빌리티 웹 서비스 설계서

> 인터넷프로그래밍응용 Term Project 설계 정리본
> 작성일: 2026-12-23 / 버전: v1.0
> 이 문서는 개발 기준서이자 최종 보고서 작성용 참고 자료로 쓴다.
> **[확인 필요]** 표시는 공식 문서나 실제 호출로 아직 검증하지 않은 항목이다. 개발 착수 전 반드시 확인한다.

---

## 목차

1. 프로젝트 개요
2. 사용자와 시나리오
3. 요구사항
4. 시스템 아키텍처
5. 기술 스택
6. 외부 API 상세
7. 데이터베이스 설계
8. REST API 명세
9. 핵심 로직 설계
10. 프론트엔드 설계
11. 폴더 구조
12. 시드(목업) 데이터
13. 배포 설계
14. 보안 설계
15. 구현 순서와 일정
16. 테스트 체크리스트 (채점 시나리오)
17. 리스크와 대응
18. 확인 필요 항목 모음
19. 참고 자료

---

## 1. 프로젝트 개요

### 1.1 서비스 한 줄 소개

서울의 전기차 충전소와 따릉이 대여소를 하나의 지도에서 실시간으로 확인하고, 충전기를 시간대별로 예약하고, 자주 쓰는 장소를 찜해 관리하는 스마트 모빌리티 웹 서비스.

서비스명은 미정이다. (가칭 예: `EcoMove`, `충전ON`, `MoveSeoul`)

### 1.2 기획 배경

- 전기차 보급이 늘면서 충전기 자리를 두고 기다리거나 다투는 문제가 생긴다. 충전기의 실시간 상태를 보는 앱은 있지만 미리 시간을 잡아두는 경험은 드물다.
- 전기차와 공공자전거는 모두 친환경 이동 수단이지만 정보가 앱마다 흩어져 있다.
- 공공데이터(환경부 충전소 정보, 서울시 따릉이 정보)를 한 화면에 모으고 예약·찜 기능을 더해 일상적인 친환경 이동을 돕는다.

### 1.3 키워드 매핑

| 키워드 | 서비스에서 드러나는 곳 |
| --- | --- |
| 스마트 모빌리티 | 전기차 충전소 + 따릉이 통합 지도, 실시간 상태 조회 |
| 전기차 | 충전소 실시간 상태, 충전기 시간대 예약 |
| ESG / Eco | 친환경 이동 수단 이용 장려, 충전기 효율적 배분(예약으로 대기 줄이기) |
| 모빌리티 | 이동 수단 간 연계(충전소와 따릉이를 함께 보기) |
| 자율주행 | 이번 범위에서는 제외 (17장 참고). 확장 아이디어로만 언급 |

### 1.4 프로젝트 범위

**포함 (In Scope)**
- 회원가입, 로그인 (JWT)
- 통합 모빌리티 지도: 전기차 충전소 / 따릉이 레이어 토글, 마커 클러스터링, 상세 패널
- 충전기 예약: 날짜(오늘~7일 뒤) + 1시간 단위 슬롯, 중복 예약 방지
- 마이페이지: 내 예약 조회·시간 변경·취소, 찜 목록 조회·해제
- 공공 API 프록시, 캐시, 장애 시 목업 폴백
- 반응형 UI (PC 사이드 패널 / 모바일 바텀 시트)
- 메인 랜딩 3D 히어로 (마지막 단계)

**제외 (Out of Scope)**
- 실제 결제, 실제 충전기 제어
- 서울 외 지역 (데이터 양과 호출 한도 때문에 서울로 한정)
- 자율주행 관련 실시간 데이터 (서울 자율주행버스 공개 실시간 API를 찾지 못함)

### 1.5 서비스 가정 (보고서에 반드시 명시)

공공 충전기는 실제로는 예약제로 운영되지 않는다. 따라서 이 서비스의 예약 기능은 다음 가정 위에서 동작한다.

> "본 서비스와 제휴한 충전소(아파트·건물 공용 충전기 등)는 시간대 예약제로 운영된다."

구현 방식은 두 가지 중 하나를 선택한다. **(권장안: B)**

| 방식 | 설명 | 장점 | 단점 |
| --- | --- | --- | --- |
| A. 모든 충전소 예약 가능 | 공공 API의 `statId`만으로 어떤 충전소든 예약 | 구현이 가장 단순 | 현실과 동떨어져 보일 수 있음 |
| B. 제휴 충전소만 예약 가능 | 시드 데이터로 일부 `statId`를 "제휴 충전소"로 지정. 지도에서 제휴 충전소는 예약 버튼 활성화, 나머지는 조회만 | 서비스 설정이 자연스럽고 발표 때 설득력이 좋음 | `partnerStations` 컬렉션 1개 추가 |

이 문서는 B안 기준으로 작성하되, A안으로 바꿔도 `partnerStations` 검사만 빼면 되도록 설계한다.

---

## 2. 사용자와 시나리오

### 2.1 사용자 유형

| 유형 | 설명 | 주요 기능 |
| --- | --- | --- |
| 비회원 | 로그인하지 않은 방문자 | 랜딩, 지도 조회, 상세 패널 조회 |
| 회원 | 로그인한 사용자 | 비회원 기능 + 찜, 예약, 마이페이지 |

관리자 기능은 이번 범위에서 제외한다. 제휴 충전소는 시드 스크립트로 등록한다.

### 2.2 대표 사용자 시나리오

1. 사용자가 메인 페이지에 들어와 3D 히어로와 서비스 소개를 본다.
2. `[지도 바로 보기]`를 눌러 지도 화면으로 이동한다.
3. 상단 토글에서 `[전기차]`를 선택하고 근처 충전소 마커를 누른다.
4. 상세 패널에서 충전 가능 대수를 확인하고 `[♡ 찜하기]`를 누른다.
5. 제휴 충전소라면 `[예약하기]`를 눌러 내일 14:00 슬롯을 예약한다.
6. `[🚲 따릉이]`로 바꿔 목적지 근처 대여소의 잔여 자전거 수를 본다.
7. 마이페이지에서 예약을 15:00으로 바꾸거나 취소한다.
8. 찜한 충전소를 누르면 지도에서 해당 위치의 패널이 바로 열린다.

### 2.3 채점자(조교) 시나리오

채점자는 1~2분 안에 모든 CRUD를 확인할 수 있어야 한다.

1. 로그인 화면에서 `[테스트 계정으로 로그인]` 버튼 클릭
2. 지도에서 대표 제휴 충전소 클릭 → 예약 화면에서 **이미 마감된 슬롯이 회색으로 비활성화**된 것 확인
3. 빈 슬롯 예약 (Create)
4. 마이페이지에서 예약 목록 확인 (Read)
5. 예약 시간 변경 (Update)
6. 예약 취소 (Delete)
7. 찜 추가와 해제

---

## 3. 요구사항

### 3.1 기능 요구사항

| ID | 영역 | 요구사항 | 우선순위 |
| --- | --- | --- | --- |
| FR-01 | 인증 | 이메일·비밀번호·닉네임으로 회원가입한다 | 필수 |
| FR-02 | 인증 | 이메일·비밀번호로 로그인하면 JWT를 발급한다 | 필수 |
| FR-03 | 인증 | 로그인 화면에 테스트 계정 자동 입력 버튼을 둔다 | 필수 |
| FR-04 | 인증 | 로그아웃하면 토큰을 삭제한다 | 필수 |
| FR-10 | 지도 | 카카오맵을 표시하고 서울 중심으로 시작한다 | 필수 |
| FR-11 | 지도 | 전기차 / 따릉이 레이어를 토글한다 (한 번에 한 종류, 기본은 전기차) | 필수 |
| FR-12 | 지도 | 마커가 많을 때 클러스터링한다 | 필수 |
| FR-13 | 지도 | 마커 클릭 시 상세 패널을 연다 (PC 좌측 패널, 모바일 바텀 시트) | 필수 |
| FR-14 | 지도 | 전기차 패널에 충전소명, 주소, 충전기별 상태, 충전 가능 대수를 표시한다 | 필수 |
| FR-15 | 지도 | 따릉이 패널에 대여소명, 대여 가능 자전거 수, 빈 거치대 수를 표시한다 | 필수 |
| FR-16 | 지도 | 내 위치로 이동 버튼 (브라우저 위치 권한 사용) | 선택 |
| FR-17 | 지도 | URL 쿼리(`?type&id&lat&lng`)로 특정 마커 패널을 바로 연다 | 필수 |
| FR-20 | 찜 | 충전소·대여소를 찜하고 해제한다 | 필수 |
| FR-21 | 찜 | 같은 대상은 한 번만 찜된다 | 필수 |
| FR-30 | 예약 | 제휴 충전소에서만 예약 버튼이 활성화된다 | 필수 |
| FR-31 | 예약 | 날짜(오늘~7일 뒤)와 1시간 단위 슬롯(09:00~22:00)을 표시한다 | 필수 |
| FR-32 | 예약 | 이미 예약된 슬롯과 지나간 슬롯은 비활성화한다 | 필수 |
| FR-33 | 예약 | 같은 충전소·날짜·슬롯의 중복 예약을 DB 단에서 막는다 | 필수 |
| FR-34 | 예약 | 한 사용자는 같은 날 최대 2건까지 예약할 수 있다 | 선택 |
| FR-40 | 마이페이지 | 내 예약 목록(예정 / 지난 예약)을 조회한다 | 필수 |
| FR-41 | 마이페이지 | 예약 시간을 변경한다 | 필수 |
| FR-42 | 마이페이지 | 예약을 취소한다 | 필수 |
| FR-43 | 마이페이지 | 찜 목록을 전기차 / 따릉이 탭으로 나눠 보여준다 | 필수 |
| FR-44 | 마이페이지 | 찜 항목 클릭 시 지도로 이동해 패널을 연다 | 필수 |
| FR-50 | 랜딩 | 3D 히어로와 스크롤에 따라 이어지는 기능 소개를 보여준다 | 필수 (마지막 단계) |

### 3.2 비기능 요구사항

| ID | 항목 | 기준 |
| --- | --- | --- |
| NFR-01 | 반응형 | 360px 모바일부터 1920px 데스크톱까지 깨지지 않는다 |
| NFR-02 | 성능 | 지도 화면 첫 마커 표시 3초 이내 (캐시 적중 시) |
| NFR-03 | 가용성 | 공공 API 장애 시 목업 데이터로 지도와 예약이 계속 동작한다 |
| NFR-04 | 보안 | API 키는 서버 환경 변수에만 둔다. 비밀번호는 bcrypt 해시로 저장한다 |
| NFR-05 | 시간대 | 모든 날짜·슬롯 판단은 한국 시간(Asia/Seoul) 기준이다 |
| NFR-06 | 3D | 3D는 랜딩 첫 화면에만 둔다. 모바일 스크롤을 방해하지 않는다 |

---

## 4. 시스템 아키텍처

### 4.1 전체 구조

```
┌──────────────────────────── 사용자 브라우저 (PC / 모바일) ────────────────────────────┐
│  React SPA (Vite)                                                                    │
│   ├─ 카카오맵 JS SDK  ← dapi.kakao.com 에서 직접 로드 (JavaScript 키, 도메인 등록 필요)  │
│   └─ Axios → 우리 백엔드 API 호출 (JWT 헤더)                                            │
└───────────────────────────────┬──────────────────────────────────────────────────────┘
                                │ HTTPS (JSON)
                                ▼
┌──────────────────────── Express 서버 (Render) ────────────────────────┐
│  /api/auth          회원가입·로그인 (bcrypt, JWT)                         │
│  /api/mobility/*    공공 API 프록시 + 메모리 캐시 + 목업 폴백              │
│  /api/favorites     찜 CRUD (JWT 필요)                                    │
│  /api/reservations  예약 CRUD (JWT 필요, 중복 방지)                       │
└──────┬─────────────────────────────┬─────────────────────────────────────┘
       │ Mongoose                    │ HTTPS (서비스 키는 서버에만)
       ▼                             ▼
┌──────────────┐     ┌───────────────────────────────────────────────┐
│ MongoDB Atlas│     │ 공공 API                                        │
│ (Free 클러스터)│     │  ① 환경부/한국환경공단 전기차 충전소 (data.go.kr)  │
│ users        │     │  ② 서울시 따릉이 실시간 대여정보 (data.seoul.go.kr) │
│ favorites    │     └───────────────────────────────────────────────┘
│ reservations │
│ partnerStations│
└──────────────┘
```

### 4.2 설계 원칙

- **공공 API는 반드시 백엔드를 거친다.** 브라우저에서 직접 부르면 서비스 키가 노출되고 CORS 문제가 생긴다.
- **충전소 마스터 데이터는 DB에 전부 넣지 않는다.** 공공 API의 `statId`를 외래키처럼 쓰고, 화면 표시용 이름·주소만 예약·찜 문서에 복사해 둔다(비정규화). 원본 API가 잠시 죽어도 마이페이지는 정상 표시된다.
- **3D와 기능 화면은 라우트로 분리한다.** 지도 화면에는 WebGL을 띄우지 않는다.

---

## 5. 기술 스택

| 영역 | 기술 | 선택 이유 |
| --- | --- | --- |
| 프론트엔드 | React 18 + Vite | 빠른 개발 서버, 수업에서 배운 React와 일치 |
| 라우팅 | React Router v7 (v6 API로 사용) | `/`, `/map`, `/reserve/:statId`, `/mypage`, `/login` 분리. v6 전체 버전대에 보안 취약점(오픈 리다이렉트 등)이 있어 패치된 v7로 올림. 기본 라우팅 API(`BrowserRouter`, `Routes`, `Route`, `Link`, `useNavigate` 등)는 v6과 동일 |
| 스타일 | Tailwind CSS | `md:` 브레이크포인트로 PC/모바일 분기 쉬움 |
| 전역 상태 | Zustand | 로그인 정보, 선택된 마커, 찜 목록을 페이지 간 공유. Redux보다 코드가 짧음 |
| HTTP | Axios | 인터셉터로 JWT 자동 첨부, 401 공통 처리 |
| 지도 | Kakao Maps JS SDK + `react-kakao-maps-sdk` | 국내 주소·지명 정확도, React 컴포넌트로 마커·클러스터러 사용 가능 |
| 애니메이션 | Framer Motion | 바텀 시트·사이드 패널 슬라이드 |
| 3D | `three` 0.170 + `@react-three/fiber` 8 + `@react-three/drei` 9 | 랜딩과 에코 도시(21장) 전용. 외부 모델 없이 기본 도형으로 제작. fiber 9는 React 19용이라 8을 쓴다 |
| 백엔드 | Node.js 26 LTS + Express | 수업의 MERN 스택 |
| ODM | Mongoose | 스키마 정의, 인덱스, 검증 |
| 인증 | jsonwebtoken, bcryptjs | 토큰 기반 인증, 비밀번호 해시 |
| XML 파싱 | fast-xml-parser | 충전소 API 응답이 XML인 경우 대비 |
| 날짜 | dayjs + utc/timezone 플러그인 | 서버(UTC)에서 한국 시간 계산 |
| 검증 | express-validator 또는 zod | 요청 값 검증 |
| DB | MongoDB Atlas Free 클러스터 | 무료, 학습용으로 충분 |
| 배포(프론트) | Cloudflare Pages | 무료 정적 호스팅, SPA 라우팅 기본 지원 |
| 배포(백엔드) | Render Free Web Service | 무료 Node 서버 |

---

## 6. 외부 API 상세

### 6.1 카카오맵 JavaScript SDK (지도 표시)

| 항목 | 내용 |
| --- | --- |
| 용도 | 지도 표시, 마커, 클러스터러, 커스텀 오버레이 |
| 키 종류 | **JavaScript 키** (REST API 키 아님) |
| 로드 방식 | `//dapi.kakao.com/v2/maps/sdk.js?appkey={JS키}&libraries=clusterer&autoload=false` |
| 무료 쿼터 | 지도 Web(JavaScript) SDK 일 300,000건 (카카오 쿼터 문서 기준) |
| 쿼터 조건 | 개발자 계정 기준 **첫 번째로 카카오맵 API를 활성화한 앱에만** 무료 쿼터 제공 |
| 쿼터 초과 시 | 429 에러 |
| 키 노출 | JS 키는 브라우저에 노출되는 구조가 정상. 대신 **등록한 도메인에서만** 동작하도록 제한된다 |

**설정 절차**

1. Kakao Developers에서 앱 생성
2. 앱 설정에서 카카오맵 사용 설정 ON
3. `[플랫폼 키] > [JavaScript 키] > [JavaScript SDK 도메인]`에 아래 도메인 등록
   - `http://localhost:5173` (Vite 개발 서버)
   - `https://<프로젝트명>.pages.dev` (Cloudflare Pages 배포 주소)
   - 커스텀 도메인을 쓰면 그 주소도 추가
4. 프론트 `.env`에 `VITE_KAKAO_JS_KEY=...` 저장

> 주의: 예전 문서의 "플랫폼 > Web > 사이트 도메인" 메뉴는 앱 키별 설정으로 바뀌었다. 인터넷 블로그의 옛 화면과 메뉴가 다를 수 있다.

**react-kakao-maps-sdk 사용 예**

```jsx
import { Map, MapMarker, MarkerClusterer, useKakaoLoader } from "react-kakao-maps-sdk";

const [loading, error] = useKakaoLoader({
  appkey: import.meta.env.VITE_KAKAO_JS_KEY,
  libraries: ["clusterer"],
});
```

- (현재는 `MarkerClusterer`를 쓰지 않는다. 이유는 10.2 참고) 클러스터러를 쓰려면 SDK 로드 시 `libraries`에 `clusterer`가 반드시 들어가야 한다. 빠지면 `MarkerClusterer is not a constructor` 오류가 난다.
- `useKakaoLoader` 훅 이름과 옵션은 라이브러리 버전에 따라 다를 수 있다. **[확인 필요]** 설치한 버전의 공식 문서(react-kakao-maps-sdk.jaeseokim.dev)로 확인.

**카카오 로컬 REST API (선택)**
- 주소 검색, 키워드 장소 검색이 필요하면 REST API 키로 서버에서 호출한다.
- 이번 핵심 기능에는 필요 없다. 지도 상단 검색창을 넣을 때만 사용.

---

### 6.2 한국환경공단 전기자동차 충전소 정보 (전기차 레이어)

| 항목 | 내용 |
| --- | --- |
| 제공 | 한국환경공단 (공공데이터포털 데이터셋 `15076352`) |
| 신청 | 공공데이터포털 회원가입 → 데이터셋 활용신청 (개발계정 자동승인) |
| 주의 | **공공데이터포털 키가 이미 있어도 이 데이터셋에 대한 활용신청은 따로 해야 호출된다** |
| 기본 URL | `https://apis.data.go.kr/B552584/EvCharger` |
| 응답 형식 | `dataType=JSON` 지원 확인됨(2026-12-23 실제 호출) → fast-xml-parser는 안전망으로만 남겨둔다 |
| 일일 호출 한도 | 개발계정 한도 **[확인 필요]** (활용신청 후 마이페이지에서 확인) |

**오퍼레이션 2개**

| 오퍼레이션 | 용도 | 호출 빈도 |
| --- | --- | --- |
| `getChargerInfo` | 충전소·충전기 기본 정보 (위치, 이름, 타입, 운영기관, 이용시간 등 + 현재 상태) | 무겁다. 하루 1회 또는 서버 시작 시 1회 |
| `getChargerStatus` | 최근 N분 안에 상태가 바뀐 충전기만 조회 | 가볍다. 1~5분마다 |

**주요 요청 파라미터**

| 파라미터 | 설명 | 비고 |
| --- | --- | --- |
| `serviceKey` | 인증키 | 인코딩/디코딩 키 중 하나. 이중 인코딩 주의 |
| `pageNo` | 페이지 번호 | |
| `numOfRows` | 페이지당 결과 수 | 최소 10, 최대 9999 |
| `zcode` | 시도 코드 (행정구역코드 앞 2자리) | 서울 = `11` |
| `zscode` | 시군구 코드 (5자리) | 구 단위로 줄일 때 |
| `period` | 상태갱신 조회 범위(분) | `getChargerStatus` 전용. 기본 5, 최소 1, 최대 10 |
| `statId`, `chgerId` | 특정 충전소/충전기 | 상세 조회 시 |

**주요 응답 필드**

| 필드 | 의미 | 우리 서비스에서 |
| --- | --- | --- |
| `statId` | 충전소 ID (예: `ME000001`) | 예약·찜의 대상 ID |
| `chgerId` | 충전기 ID (충전소 내 번호) | 충전기별 상태 표시 |
| `statNm` | 충전소명 | 패널 제목 |
| `addr` | 주소 | 패널, 마이페이지 |
| `lat`, `lng` | 위도, 경도 | 마커 위치 |
| `useTime` | 이용 가능 시간 | 패널 |
| `busiNm` | 운영기관명 | 패널 |
| `chgerType` | 충전기 타입 (급속/완속 커넥터 종류) | 아이콘 구분 |
| `output` | 충전 용량(kW) | 패널 |
| `stat` | 충전기 상태 코드 | 가능/사용중 표시 |
| `statUpdDt` | 충전기 상태가 바뀐 일시 | 저장만 한다 ("N분 전 갱신"은 서버의 `updatedAt` 사용) |
| `parkingFree` | 주차료 무료 여부 (Y 무료 / N 유료 / 빈 값은 현장 확인) | 패널 |
| `limitYn` | 이용자 제한 여부 | 제한 충전소 표시 |

필드명은 데이터셋 명세 기준이며, 실제 응답(2026-12-23, 마포구 `zscode=11440`)에서 대소문자·존재 여부 확인 완료: `statNm, statId, chgerId, chgerType, addr, addrDetail, location, lat, lng, useTime, busiId, bnm, busiNm, busiCall, stat, statUpdDt, lastTsdt, lastTedt, nowTsdt, powerType, output, method, zcode, zscode, kind, kindDetail, parkingFree, note, limitYn, limitDetail, delYn, delDetail, trafficYn, year, floorNum, floorType, maker`. 표에 없던 `location`(빈 문자열), `method`(단독/동시), `kind`/`kindDetail` 등도 함께 내려온다.

**충전기 상태 코드(`stat`)**

코드표는 공식 활용가이드 v1.25 기준이다. 상태 막대 색은 사용 가능(초록), 충전 중(노랑), 나머지(회색) 세 가지로 묶는다.

| 코드 | 의미 | 화면 표시 |
| --- | --- | --- |
| 0 | 알 수 없음 | 회색 "확인 불가" |
| 1 | 통신 이상 | 회색 "통신 이상" |
| 2 | 충전 대기 | 초록 "사용 가능" |
| 3 | 충전 중 | 노랑 "충전 중" |
| 4 | 운영 중지 | 회색 "운영 중지" |
| 5 | 점검 중 | 회색 "점검 중" |
| 6 | 예약 중 | 회색 "예약 중" |
| 9 | 상태 미확인 | 회색 "확인 불가" |

**충전기 타입 코드(`chgerType`)** (공식 활용가이드 v1.25)

01 DC차데모, 02 AC완속, 03 DC차데모+AC3상, 04 DC콤보, 05 DC차데모+DC콤보, 06 DC차데모+AC3상+DC콤보, 07 AC3상, 08 DC콤보(완속), 09 NACS, 10 DC콤보+NACS, 11 DC콤보2(버스전용)

급속/완속은 타입이 아니라 `output`으로 나눈다. 40kW 이상이면 급속(친환경자동차법 시행령 제18조의7 기준)이고, 섞인 충전소는 둘 다 표시한다.

**데이터 양 문제와 대응 전략 (중요)**

- 서울에만 충전기가 수만 기 있다(서울시 발표 기준 2024년 10월 약 7만 2천 기). `getChargerInfo`는 충전기 단위로 행을 주므로 서울 전체를 받으면 수만 행, 여러 페이지 호출이 필요하다.
- 매번 요청마다 전체를 받으면 느리고 일일 한도를 금방 쓴다.

**전략: 마스터 캐시 + 상태 증분 갱신**

```
[서버 시작 시 / 하루 1회]
  getChargerInfo(zcode=11, numOfRows=9999, pageNo=1..N) 전부 호출
  → statId 기준으로 묶어서 "충전소 목록" 메모리 캐시 생성
     { statId, statNm, addr, lat, lng, busiNm, useTime,
       chargers: [{ chgerId, chgerType, output, stat, statUpdDt }] }
  → (선택) MongoDB evStationCache 컬렉션에도 저장 (서버 재시작 대비)

[1~5분마다 또는 요청이 올 때 캐시가 오래됐으면]
  getChargerStatus(zcode=11, period=10) 호출
  → 바뀐 충전기의 stat, statUpdDt만 캐시에 덮어쓰기
  → 마지막 갱신 후 9분이 넘었으면 놓친 변경분이 있으므로 getChargerInfo 전체를 뒤에서 다시 받기
     (그동안은 기존 데이터와 기존 updatedAt으로 응답)

[프론트 요청 시]
  GET /api/mobility/ev?swLat&swLng&neLat&neLng
  → 캐시에서 현재 지도 화면(bounds) 안의 충전소만 잘라서 응답
```

- 지도 화면 범위만 잘라 보내면 프론트가 수만 개 마커를 그릴 일이 없다.
- 처음에는 `zscode`로 마포구(`11440`)만 받아 개발했고, 7단계 이후 서울 전체로 넓혔다. 2026-12-23 측정 기준 충전기 77,239기, 충전소 13,189곳, 8페이지이며 전부 받는 데 약 10초 걸린다.
- 한 페이지가 약 6MB, 최대 5.7초라 `getChargerInfo`만 타임아웃을 20초로 늘리고 3페이지씩 동시에 받는다. 서버가 켜질 때 미리 받아두고, 캐시가 만료되면 기존 캐시로 응답하면서 뒤에서 갱신한다. 실패하면 60초 동안은 재시도 없이 폴백한다.
- Render 무료 서버는 15분 동안 요청이 없으면 잠들고 메모리 캐시도 사라진다. 그래서 첫 요청 시 캐시가 비었으면 **먼저 목업이나 DB 캐시를 응답하고 백그라운드로 갱신**한다.

---

### 6.3 서울시 공공자전거 따릉이 실시간 대여정보 (따릉이 레이어)

| 항목 | 내용 |
| --- | --- |
| 제공 | 서울 열린데이터광장 (`OA-15493`, 서비스명 `bikeList`) |
| 신청 | 서울 열린데이터광장 회원가입 → 일반 인증키 발급 |
| 호출 형식 | `http://openapi.seoul.go.kr:8088/{KEY}/json/bikeList/{START}/{END}/` |
| 응답 형식 | JSON (요청 타입 JSON만 가능) |
| 1회 최대 | **1,000건**. 대여소가 1,000개를 넘으므로 나눠 호출해야 한다 |
| 프로토콜 | `http`, 포트 `8088`만 지원 확인됨(2026-12-23, https 요청 시 연결 실패). 서버에서 호출하므로 문제없음 |

**주요 응답 필드**

| 필드 | 의미 | 우리 서비스에서 |
| --- | --- | --- |
| `stationId` | 대여소 ID | 찜 대상 ID |
| `stationName` | 대여소 이름 (앞에 번호가 붙어 있음, 예: `"102. 망원역 1번출구 앞"`) | 패널 제목. `/^\d+\.\s*/` 제거 후 표시하고, 번호는 `stationNo`로 따로 내려준다 |
| `rackTotCnt` | 거치대 개수 | 패널 막대 칸 수 |
| `parkingBikeTotCnt` | 대여 가능 자전거 수 | 패널 핵심 숫자 |
| `shared` | 거치율(%) | 마커 색 구분 |
| `stationLatitude`, `stationLongitude` | 위도, 경도 | 마커 위치 |

- 빈 거치대 수 = `rackTotCnt - parkingBikeTotCnt` 이지만, 빈 거치대가 없어도 반납할 수 있어 화면에는 쓰지 않는다. 거치대보다 자전거가 많은 곳도 흔하다

**호출 전략**

> **주의 (확인됨, 2026-12-23):** `list_total_count`는 "서울 전체 대여소 수"가 아니라 **이번 요청 범위(START~END)에서 실제로 돌려준 건수**다. 범위를 1~5로 요청하면 5, 1~10으로 요청하면 10이 그대로 찍힌다. 따라서 전체 개수 판단에는 이 필드를 쓰지 말고, **받은 `row` 배열의 길이가 요청 건수(1,000)보다 작아지는 순간 더 이상 대여소가 없다고 판단**한다. 2026년 11월 기준 전체 대여소는 약 2,741곳으로 알려져 있어 3페이지(1~1000, 1001~2000, 2001~3000) 호출이면 충분하다.

```js
// 1~1000, 1001~2000, 2001~3000 ... row.length가 1000보다 작은 페이지가 나오면 그 뒤는 호출하지 않는다
const ranges = [[1, 1000], [1001, 2000], [2001, 3000]];
const results = await Promise.all(ranges.map(([s, e]) => fetchBike(s, e)));
```

- 응답을 **60~120초 메모리 캐시**한다. 새로고침마다 공공 API를 부르지 않는다.
- 전기차와 똑같이 `bounds` 쿼리로 화면 안의 대여소만 잘라 응답한다.

---

### 6.4 검토했지만 이번 범위에서 뺀 API

| API | 제외 이유 | 나중에 넣는다면 |
| --- | --- | --- |
| 서울 자율주행버스 실시간 위치 | 공개 실시간 API를 찾지 못함. 부산시 자율주행버스 상태 정보 API는 존재 | "자율주행 체험" 확장 탭 |
| 에어코리아 대기오염 | 핵심 기능과 직접 관련 없음 | 랜딩에 "오늘 따릉이 타기 좋은 날" 카드 |
| 서울시 시영주차장 실시간 주차대수 | 기능 범위가 넓어짐 | 지도 세 번째 레이어 |
| 네이버 뉴스 + Gemini 요약 | 범위 축소. 검색 결과를 AI에 넣는 약관 확인 필요 | 인사이트 탭 |

### 6.5 API 키 발급 체크리스트

- [ ] Kakao Developers 앱 생성, 카카오맵 활성화, JavaScript SDK 도메인 등록
- [ ] 공공데이터포털 회원가입, `15076352` 활용신청 (승인 후 1~2시간 뒤 동작하는 경우가 있음)
- [ ] 공공데이터포털 마이페이지에서 일일 트래픽 한도 확인
- [ ] 서울 열린데이터광장 인증키 발급
- [ ] 각 API를 브라우저나 Postman으로 한 번씩 직접 호출해 응답 구조 캡처 (보고서 자료로도 사용)

---

## 7. 데이터베이스 설계

### 7.1 컬렉션 개요

| 컬렉션 | 역할 | 비고 |
| --- | --- | --- |
| `users` | 회원 정보 | |
| `favorites` | 찜 (충전소·대여소 통합) | `type` 필드로 구분 |
| `reservations` | 충전기 예약 | 중복 방지 부분 유니크 인덱스 |
| `partnerStations` | 예약 가능한 제휴 충전소 목록 | B안일 때만 |
| `evStationCache` | 충전소 마스터 캐시 (선택) | 서버 재시작 대비 |

### 7.2 ERD (관계 개념도)

```
users (1) ────< (N) favorites
  │
  └─────────< (N) reservations >──────── (1) partnerStations
                     │                          │
                     └──── statId ─── (공공 API 충전소 ID) ───┘
```

### 7.3 `users`

| 필드 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `_id` | ObjectId | PK | |
| `email` | String | required, unique, lowercase, trim | 로그인 ID |
| `passwordHash` | String | required | bcrypt 해시 (원문 저장 금지) |
| `nickname` | String | required, 2~20자 | 표시 이름 |
| `cityLastSeenLevel` | Number | 기본 1 | 에코 도시에서 마지막으로 본 레벨 (21.3) |
| `createdAt`, `updatedAt` | Date | timestamps | |

인덱스: `{ email: 1 }` unique

### 7.4 `favorites`

| 필드 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `_id` | ObjectId | PK | |
| `userId` | ObjectId | required, ref `User` | |
| `type` | String | enum `["EV", "BIKE"]` | 대상 종류 |
| `targetId` | String | required | EV면 `statId`, BIKE면 `stationId` |
| `name` | String | required | 저장 시점의 이름 (비정규화) |
| `address` | String | | BIKE는 없을 수 있음 |
| `lat`, `lng` | Number | required | 지도 이동용 |
| `createdAt` | Date | timestamps | |

인덱스
- `{ userId: 1, type: 1, targetId: 1 }` **unique** → 같은 대상 중복 찜 방지
- `{ userId: 1, createdAt: -1 }` → 목록 조회 정렬

### 7.5 `reservations`

| 필드 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `_id` | ObjectId | PK | |
| `userId` | ObjectId | required, ref `User` | |
| `statId` | String | required | 충전소 ID |
| `stationName` | String | required | 비정규화 |
| `address` | String | | 비정규화 |
| `lat`, `lng` | Number | | 마이페이지 → 지도 이동용 |
| `date` | String | required, `YYYY-MM-DD` | **한국 시간 기준 날짜** |
| `timeSlot` | String | required, `HH:00`, 09:00~22:00 | 시작 시각 |
| `status` | String | enum `["CONFIRMED", "CANCELLED"]`, default `CONFIRMED` | |
| `cancelledAt` | Date | | 취소 시각 |
| `createdAt`, `updatedAt` | Date | timestamps | |

> 날짜를 `Date` 타입 대신 `"2026-12-24"` 문자열로 저장하는 이유: 서버(Render)가 UTC로 동작해 `Date` 비교 시 하루가 밀리는 시간대 버그를 피하고, 슬롯 단위 일치 검사를 단순하게 만들기 위함이다.

인덱스
- **중복 예약 방지**
  ```js
  reservationSchema.index(
    { statId: 1, date: 1, timeSlot: 1 },
    { unique: true, partialFilterExpression: { status: "CONFIRMED" } }
  );
  ```
  - `CONFIRMED` 상태인 문서끼리만 유니크가 적용된다.
  - 취소되면 `CANCELLED`가 되어 인덱스 대상에서 빠지고, 같은 슬롯을 다른 사람이 다시 예약할 수 있다.
  - 두 사람이 동시에 같은 슬롯을 눌러도 DB가 하나만 받아준다(애플리케이션 코드의 "조회 후 저장" 방식보다 안전).
- `{ userId: 1, date: -1, timeSlot: -1 }` → 마이페이지 목록
- `{ statId: 1, date: 1, status: 1 }` → 슬롯 조회

### 7.6 `partnerStations` (B안)

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `statId` | String, unique | 공공 API 충전소 ID |
| `name` | String | 표시 이름 |
| `address` | String | |
| `lat`, `lng` | Number | |
| `openHour`, `closeHour` | Number | 예약 가능 시간 (기본 9, 22) |
| `description` | String | 예: "○○아파트 지하 2층 공용 충전기" |

시드로 5~10곳 등록한다. 실제 공공 API에 있는 서울 충전소 `statId`를 골라 넣어야 지도 마커와 연결된다.

---

## 8. REST API 명세

### 8.1 공통 규칙

- Base URL: `https://<render-app>.onrender.com/api`
- 인증: `Authorization: Bearer <JWT>`
- 성공 응답
  ```json
  { "success": true, "data": { ... } }
  ```
- 실패 응답
  ```json
  { "success": false, "error": { "code": "SLOT_TAKEN", "message": "이미 예약된 시간입니다." } }
  ```

| HTTP | 언제 |
| --- | --- |
| 200 / 201 | 조회 성공 / 생성 성공 |
| 400 | 입력값 오류 (날짜 형식, 슬롯 범위, 지난 시간 등) |
| 401 | 토큰 없음·만료 |
| 403 | 다른 사람의 예약·찜을 수정하려 할 때 |
| 404 | 대상 없음 |
| 409 | 중복 (같은 슬롯 예약, 같은 대상 찜, 이미 가입된 이메일) |
| 503 | 공공 API 장애 + 폴백도 실패 |

### 8.2 인증

| Method | Path | 인증 | Body | 응답 data |
| --- | --- | --- | --- | --- |
| POST | `/auth/signup` | X | `{ email, password, nickname }` | `{ token, user }` |
| POST | `/auth/login` | X | `{ email, password }` | `{ token, user }` |
| GET | `/auth/me` | O | - | `{ user }` (새로고침 시 로그인 유지 확인) |

- 비밀번호 규칙: 8자 이상 (영문+숫자 권장)
- 토큰 만료: 7일 (`expiresIn: "7d"`) — 시연 중 만료되지 않도록
- `user` 응답에 `passwordHash`는 절대 포함하지 않는다.

### 8.3 모빌리티 (공공 API 프록시)

| Method | Path | 인증 | Query | 응답 data |
| --- | --- | --- | --- | --- |
| GET | `/mobility/ev` | X | `swLat, swLng, neLat, neLng` (선택) | `{ stations: [...], updatedAt, source }` |
| GET | `/mobility/ev/:statId` | X | - | `{ station, updatedAt, source }` 충전기별 상태(`chargers`), `useTime`, `busiNm`, `parkingFree`, `isPartner` 포함 |
| GET | `/mobility/bikes` | X | `swLat, swLng, neLat, neLng` (선택) | `{ stations: [...], updatedAt, source }` |
| GET | `/mobility/summary` | X | - | `{ availableChargers, availableBikes, updatedAt, source }` 서울 전체 합계 (랜딩 카드용) |

- `source`: `"live"` | `"cache"` | `"mock"` → 프론트에서 "실시간 / N분 전 / 예시 데이터" 배지 표시
- EV의 `updatedAt`은 전체 목록을 받은 시각이 아니라 **충전기 상태를 마지막으로 갱신한 시각**이다
- `/mobility/summary`는 위 두 목록과 같은 캐시를 합산한다. `updatedAt`은 둘 중 오래된 시각, `source`는 하나라도 `mock`이면 `mock`이다
- EV 목록 응답 예시
  ```json
  {
    "statId": "ME000001",
    "name": "○○ 공영주차장",
    "address": "서울특별시 마포구 ...",
    "lat": 37.55, "lng": 126.94,
    "available": 2, "charging": 1, "total": 4,
    "isPartner": true
  }
  ```

### 8.4 찜

| Method | Path | 인증 | Body / Query | 응답 data |
| --- | --- | --- | --- | --- |
| GET | `/favorites/me` | O | `?type=EV\|BIKE` (선택) | `{ favorites: [...] }` |
| POST | `/favorites` | O | `{ type, targetId, name, address, lat, lng }` | `{ favorite }` (201) |
| DELETE | `/favorites/:type/:targetId` | O | - | `{ deleted: true }` |

- 찜 해제 경로에 `type`을 넣는 이유: 충전소 ID와 대여소 ID가 우연히 같을 가능성을 없애기 위함
- 중복 찜 → 409 `ALREADY_FAVORITED`

### 8.5 예약

| Method | Path | 인증 | Body / Query | 응답 data |
| --- | --- | --- | --- | --- |
| GET | `/reservations/slots` | X (로그인 시 내 예약 표시) | `?statId&date` | `{ date, slots: [{ time, status }] }` |
| POST | `/reservations` | O | `{ statId, date, timeSlot }` | `{ reservation }` (201) |
| GET | `/reservations/me` | O | `?scope=upcoming\|past` | `{ reservations: [...] }` |
| PATCH | `/reservations/:id` | O | `{ date, timeSlot }` | `{ reservation }` |
| DELETE | `/reservations/:id` | O | - | `{ reservation }` (status가 CANCELLED로 바뀐 문서) |

- `slots[].status`: `"AVAILABLE"` | `"BOOKED"` (타인 예약) | `"MINE"` (내 예약) | `"PAST"` (지난 시간)
- `DELETE`는 문서를 지우지 않고 상태만 `CANCELLED`로 바꾼다(소프트 삭제). 이력 보존과 통계에 유리하다.
- 에러 코드: `SLOT_TAKEN`(409), `PAST_SLOT`(400), `OUT_OF_RANGE`(400, 7일 초과·운영시간 밖), `NOT_PARTNER`(400), `DAILY_LIMIT`(409, 선택), `NOT_OWNER`(403)

---

## 9. 핵심 로직 설계

### 9.1 중복 예약 방지 (POST /reservations)

```
1. 입력 검증: date 형식, timeSlot이 09:00~22:00 정각인지
2. 한국 시간 기준 now 계산 → 지난 슬롯이면 400 PAST_SLOT
3. 오늘 ~ 7일 뒤 범위 밖이면 400 OUT_OF_RANGE
4. (B안) partnerStations에 statId가 없으면 400 NOT_PARTNER
5. (선택) 같은 사용자의 같은 날 CONFIRMED 예약이 2건 이상이면 409 DAILY_LIMIT
6. Reservation.create(...) 시도
7. MongoDB 에러 코드 11000(중복 키) → 409 SLOT_TAKEN
```

```js
try {
  const r = await Reservation.create({ userId, statId, date, timeSlot, ... });
  return res.status(201).json({ success: true, data: { reservation: r } });
} catch (err) {
  if (err.code === 11000) {
    return res.status(409).json({ success: false, error: { code: "SLOT_TAKEN", message: "이미 예약된 시간입니다." } });
  }
  next(err);
}
```

**왜 "먼저 조회하고 없으면 저장"만으로는 부족한가**
두 요청이 거의 동시에 들어오면 둘 다 "비어 있음"을 확인한 뒤 둘 다 저장할 수 있다(경쟁 상태, race condition). 유니크 인덱스는 DB가 원자적으로 막아주므로 이 문제가 없다. 보고서의 기술적 핵심 포인트로 쓴다.

> 주의: 인덱스는 컬렉션에 데이터가 들어가기 전에 생성되어야 안전하다. 개발 중 스키마를 바꿨다면 Atlas에서 인덱스를 확인하거나 `Reservation.syncIndexes()`를 시드 스크립트에서 호출한다.

### 9.2 예약 시간 변경 (PATCH /reservations/:id)

```
1. 예약 조회 → 없으면 404
2. userId가 요청자와 다르면 403
3. status가 CANCELLED거나 이미 지난 예약이면 400
4. 새 date/timeSlot에 대해 9.1의 2~5번 검사
5. reservation.date, timeSlot 변경 후 save()
6. 11000 에러 → 409 SLOT_TAKEN (원래 예약은 그대로 유지됨)
```

같은 문서의 값만 바꾸므로 "새 예약 생성 + 기존 취소" 두 단계로 나눌 필요가 없고, 실패해도 기존 예약이 사라지지 않는다.

### 9.3 슬롯 조회 (GET /reservations/slots)

```
1. 09:00 ~ 21:00 시작 슬롯 배열 생성 (13개, 운영 종료 22:00)
2. 해당 statId + date + CONFIRMED 예약 조회
3. 각 슬롯 상태 결정
   - 지난 시간 → PAST
   - 예약 있음 & 내 것 → MINE
   - 예약 있음 & 남의 것 → BOOKED
   - 나머지 → AVAILABLE
```

슬롯 정의(시작·끝 시간)는 서버 상수 하나로 관리하고 프론트는 서버가 준 배열만 그린다. 운영시간을 바꿀 때 한 곳만 고치면 된다.

### 9.4 한국 시간 처리

```js
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import tz from "dayjs/plugin/timezone";
dayjs.extend(utc); dayjs.extend(tz);

const nowKST = () => dayjs().tz("Asia/Seoul");
const isPastSlot = (date, slot) =>
  dayjs.tz(`${date} ${slot}`, "YYYY-MM-DD HH:mm", "Asia/Seoul").isBefore(nowKST());
```

### 9.5 공공 API 프록시: 캐시 + 폴백

```
GET /api/mobility/bikes
  ├─ 캐시가 있고 120초 이내 → 캐시 응답 (source: "cache")
  ├─ 아니면 공공 API 호출 (타임아웃 5초)
  │    ├─ 성공 → 정규화 → 캐시 저장 → 응답 (source: "live")
  │    └─ 실패
  │         ├─ 오래된 캐시라도 있으면 → 그것 응답 (source: "cache")
  │         └─ 캐시도 없으면 → mockBikes.json 응답 (source: "mock")
  └─ bounds 쿼리가 있으면 범위 안의 것만 필터링
```

- 정규화: 공공 API 필드명을 우리 서비스 공통 형식(`id, name, address, lat, lng, ...`)으로 바꾼다. 프론트는 원본 API 구조를 몰라도 된다.
- 위도·경도가 문자열로 오면 `Number()`로 변환하고, 0이거나 없는 데이터는 제외한다.
- 같은 시점에 요청이 몰리면 공공 API를 여러 번 부르지 않도록 "진행 중인 Promise"를 공유한다(간단한 요청 합치기).

### 9.6 인증 미들웨어

```js
export const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ success: false, error: { code: "NO_TOKEN" } });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, email }
    next();
  } catch {
    res.status(401).json({ success: false, error: { code: "INVALID_TOKEN" } });
  }
};
```

모든 수정·삭제 쿼리에 `userId: req.user.id` 조건을 같이 건다. 다른 사람의 예약 ID를 알아도 수정할 수 없다.

---

## 10. 프론트엔드 설계

### 10.1 라우트

| 경로 | 페이지 | 로그인 필요 | 설명 |
| --- | --- | --- | --- |
| `/` | LandingPage | X | 3D 히어로 + 스크롤 기능 소개 3개 |
| `/map` | MapPage | X | 통합 지도. `?type=EV&id=...&lat=...&lng=...` 지원 |
| `/reserve/:statId` | ReservePage | O | 날짜 탭 + 슬롯 그리드 (모바일은 페이지, PC는 모달로도 가능) |
| `/eco-city` | EcoCityPage | O | 나의 3D 에코 도시, 이동 기록 (21장) |
| `/eco-city/levels` | EcoLevelsPage | O | 레벨별 도시 미리보기, 필요 포인트, 적립 기준 (21장) |
| `/mypage` | MyPage | O | 탭: 내 예약 / 찜한 충전소 / 찜한 따릉이 |
| `/login` | LoginPage | X | 로그인 + 테스트 계정 버튼 + 회원가입 전환 |
| `*` | NotFoundPage | X | |

로그인이 필요한 페이지는 `<ProtectedRoute>`로 감싸고, 비로그인 시 `/login?redirect=원래경로`로 보낸다.

### 10.2 화면 구성

**공통 레이아웃**
- 색은 두 종류로 나눈다. UI 색(버튼·탭·링크·선택)은 검정·회색, 상태 색(이용 가능 초록 / 주의 노랑 / 없음·오류 빨강 / 확인 불가 회색)은 채도를 낮춰 정보 표시에만 쓴다. 값은 `client/tailwind.config.js`에 있다
- 이모지 대신 선 아이콘(`common/Icons.jsx`)을 쓴다
- 상단 고정 내비게이션: 로고 | `Map` `My Eco City` `My Page` | 로그인/로그아웃
- 모바일(`md` 미만): 상단은 로고와 로그인만, 하단 탭바에 `[홈] [지도] [에코 도시] [마이]`

**지도 화면**
```
PC (md 이상)                              모바일 (md 미만)
┌────────┬──────────────────────┐        ┌──────────────────┐
│ 상세    │ [전기차][따릉이]          │        │[전기차][따릉이]    │
│ 패널    │                      │        │                  │
│ w-96   │       카카오맵         │        │     카카오맵       │
│        │                      │        │                  │
│        │                      │        ├──────────────────┤
│        │                      │        │ ▔▔ 바텀 시트 ▔▔   │
└────────┴──────────────────────┘        └──────────────────┘
```

- 지도 이동이 끝날 때(`onIdle`) 현재 bounds로 목록 API 재호출 (디바운스 300ms)
- `[현재 위치에서 다시 찾기]` 버튼: 지도를 움직이지 않아도 현재 화면 범위로 다시 조회한다. 결과가 없으면 "서울만 지원" 안내를 보여준다
- 지도 레벨 6 이상(멀리서 볼 때)은 격자로 묶어 검은 원으로 개수만 표시하고, 누르면 확대한다. 마커를 전부 만드는 `MarkerClusterer`는 서울 전체에서 화면이 7~13초 멈춰 직접 묶는 방식(`utils/gridCluster.js`)으로 바꿨다
- 마커 색: 사용 가능 있음(초록) / 충전 중이라 자리 없음(노랑) / 통신 이상·점검·중지로 이용 불가(회색), 제휴 충전소는 별 표시
- `[예약 가능 제휴만]` 버튼: 전기차 레이어에서 제휴 충전소만 보여준다. 받은 목록에서 걸러내므로 API를 다시 부르지 않는다
- 마커의 초록(`#57D025`)·노랑(`#F5F419`)은 지도 위에서 잘 보이도록 화면의 상태 색보다 밝게 쓴다
- 따릉이 마커 색: 잔여 0대(회색) / 1~3대(노랑) / 4대 이상(초록)
- 데이터 출처 배지: "실시간" / "3분 전 데이터" / "예시 데이터"
- 전기차 상세 패널 (위에서부터)
  1. 태그(급속/완속, 제휴), 닫기, 충전소명(22px), 주소와 복사 버튼
  2. 상태 카드: 사용 가능 수(44px), 충전기 1대당 1칸 막대(20칸마다 줄바꿈), 혼잡도 문구, 갱신 시각(11px, 목업이면 "예시 데이터")
  3. 충전기 목록: 번호, 타입, kW, 상태. 4대가 넘으면 접고 `[전체 보기]`
  4. 2×2 정보 칸: 이용 시간, 주차료, 운영 기관, 근처 따릉이(1km 안 가장 가까운 대여소, `/mobility/bikes`로 계산)
  5. 하단 고정: `[찜하기]` 아래 `[이 충전소 예약하기]`. 비제휴는 안내 문구
- 혼잡도: 사용 가능 30% 이상 "여유 있음"(초록) / 30% 미만 "곧 만석"(노랑) / 0대이고 충전 중 있음 "만석"(빨강) / 0대이고 충전 중도 없음 "상태 확인 불가"(회색)
- 따릉이 상세 패널 (위에서부터)
  1. 태그(따릉이 대여소, 대여소 번호), 닫기, 대여소명(22px)
  2. 상태 카드 하나: 대여 가능 수(44px), 거치대 1개당 1칸 막대, 거치대 사용 문구, 갱신 시각. 빈 거치대가 없어도 반납할 수 있어 반납 가능 수는 표시하지 않는다. 카드 색은 0(빨강) / 1~3(노랑) / 4 이상(초록)
  3. 근처 다른 대여소: 1km 안에서 가까운 3곳의 거리와 대여 가능 수
  4. 하단 고정: `[찜하기]` 아래 `[카카오맵으로 길찾기]` (`map.kakao.com/link/to`, 새 탭)
- 모바일 시트는 요약과 하단 버튼(전기차 1·2·5, 따릉이 1·2·4)만 보이게 반만 열고, 위로 끌거나 손잡이를 누르면 전체를 보여준다. 반만 열린 상태에서 아래로 끌면 닫힌다

**예약 화면**
- 상단: 충전소명, 주소, "제휴 충전소" 배지
- 날짜 탭 8개 (오늘 ~ 7일 뒤, 가로 스크롤)
- 슬롯 그리드: PC 4열, 모바일 3열
- 슬롯 상태별 스타일: 가능(흰 배경) / 선택됨(검정) / 마감(회색, 비활성) / 내 예약(테두리 강조) / 지남(흐리게)
- 하단 고정 `[예약하기]` 버튼 → 확인 모달 → 성공 토스트 → 마이페이지 이동 버튼
- 409를 받으면 "방금 다른 사용자가 예약했습니다" 안내 후 슬롯 목록 새로고침

**마이페이지**
- 탭 1 내 예약: 다가오는 예약 / 지난 예약 구분. 카드에 `[시간 변경]` `[취소]`
  - 시간 변경은 예약 화면 컴포넌트를 재사용 (변경 모드)
- 탭 2, 3 찜: 카드 클릭 → `/map?type=EV&id=...&lat=...&lng=...`, 하트 버튼으로 해제

**랜딩 화면**
- 1섹션(헤더 제외 화면 높이): 밝은 배경(`#F8FAFC`), 왼쪽 40% 타이틀·부제·`[Explore Map →]`, 오른쪽 3D 도시 `<Hero3D />`. 768px 이하는 위아래로 쌓는다
- 3D 캔버스는 화면에 고정(`position: sticky`)하고 그 위로 글이 지나간다. 스크롤에 맞춰 메인 차가 달린다
- 2섹션 지금 서울은: 차 옆 카드에 `/mobility/summary` 결과 표시
- 3~5섹션: 통합 지도(대여소 옆) / 충전기 예약(충전 칸에 정지, 빛 링) / 찜·마이페이지(핀 쪽으로 이동)
- 6섹션: `[지도에서 시작하기]` 버튼 + 데이터 출처 푸터 (환경부·한국환경공단, 서울 열린데이터광장)

### 10.3 컴포넌트 구조

```
src/
├─ components/
│  ├─ layout/        Navbar, BottomTabBar, ProtectedRoute
│  ├─ map/           MobilityMap, StationLayer, LayerToggle, PartnerFilter, EvMarker, BikeMarker, ClusterMarker,
│  │                 DetailPanel (PC), BottomSheet (모바일), DetailSheet (2단 시트), DetailLayout,
│  │                 EvDetail, EvStatusCard, ChargerList, BikeDetail, CellBar, UpdatedLabel
│  ├─ reserve/       DateTabs, SlotGrid, ReserveConfirmModal
│  ├─ mypage/        ReservationCard, FavoriteCard, MyTabs
│  ├─ landing/       ScrollStory, HeroSection, StorySection, FinalSection, SummaryCard, Hero3D,
│  │                 storyTimeline(섹션 길이)
│  │  └─ city/       CityScene, Ground, EvCharger, ChargeRing, cityLayout(배치), roadPath, drivePath(주행)
│  ├─ three/         랜딩·에코 도시 공용 3D 요소: Building, Tree, Bush, MainCar, ParkedCar, Bicycle, Bar,
│  │                 BikeStation, Charger, MapPin, Slab, RoadSurface, StudioLights, ThreeBoundary, materials,
│  │                 carGeometry, roadGeometry, constants
│  ├─ ecocity/       EcoCity(틀·드래그·저장·밤 모드), EcoCity3D(캔버스), CityItems(요소·레벨업), Landmarks(가로등·관람차·열기구), citySlots(배치),
│  │                 EcoLevelCard, EcoMonthCard, EcoActivityItem, EcoActivityModal, EcoLevelList, EcoPointRules
│  └─ common/        Button, Badge, Toast, Spinner, EmptyState, SourceBadge, FavoriteButton, Icons
```

- `DetailPanel`과 `BottomSheet`는 같은 내용 컴포넌트(`EvDetail`, `BikeDetail`)를 감싸는 껍데기만 다르게 만든다. 화면 폭은 `useMediaQuery` 훅으로 판단.

### 10.4 상태 관리 (Zustand)

| 스토어 | 상태 | 액션 |
| --- | --- | --- |
| `useAuthStore` | `user`, `token` | `login`, `logout`, `restore` (localStorage) |
| `useMapStore` | `layer`, `selected`, `bounds` | `setLayer`, `select`, `clear` |
| `useFavoriteStore` | `favorites` (Set 형태로 빠른 조회) | `fetch`, `add`, `remove`, `isFavorite` |

토큰 저장 위치: localStorage (구현이 단순함). 보안상 httpOnly 쿠키가 더 안전하다는 점은 보고서 한계점에 적는다.

### 10.5 3D 히어로 원칙

- 랜딩과 에코 도시(`/eco-city`, 21장)에만 사용. 지도·예약·마이페이지에는 3D를 띄우지 않는다.
- 드래그 회전(OrbitControls) 사용 금지 → 모바일에서 스크롤 터치를 가로채기 때문. 캔버스는 `pointer-events: none`. 메인 차는 스크롤 위치에 맞춰 주행 곡선(`drivePath.js`)을 따라 달리고, 카메라는 차 이동량의 일부만 천천히 따라간다.
- 스크롤은 Framer Motion `useScroll`로 읽는다. 브라우저 기본 스크롤을 그대로 써서 모바일에서도 막히지 않는다.
- '동작 줄이기' 설정이면 섹션별 최종 위치만 보여준다. 모바일은 카메라 이동을 줄이고 빛 링을 뺀다.
- 외부 모델 파일 없이 three.js 기본 도형으로 만든다. `frameloop="demand"`로 움직임이 있을 때만 그린다.
- `React.lazy` + `<Suspense>`로 지연 로딩하고 로딩 중에는 배경색만 표시.
- 768px 이하에서는 `dpr={[1, 1.5]}`로 해상도를 낮추고 자전거·보조 차 수를 줄인다.
- WebGL을 쓸 수 없으면 `Hero3DBoundary`가 오류를 막아 제목과 버튼만 보여준다.

---

## 11. 폴더 구조

```
smart-mobility/
├─ client/                       # React (Vite)
│  ├─ public/
│  ├─ src/
│  │  ├─ api/                    # axios 인스턴스, authApi, mobilityApi, favoriteApi, reservationApi
│  │  ├─ components/             # 10.3 참고
│  │  ├─ hooks/                  # useMediaQuery, useDebounce
│  │  ├─ pages/                  # LandingPage, MapPage, ReservePage, EcoCityPage, EcoLevelsPage, MyPage, LoginPage, NotFoundPage
│  │  ├─ stores/                 # useAuthStore, useMapStore, useFavoriteStore
│  │  ├─ utils/                  # 상태코드 변환, 날짜 포맷
│  │  ├─ App.jsx
│  │  └─ main.jsx
│  ├─ .env                       # VITE_API_BASE_URL, VITE_KAKAO_JS_KEY
│  ├─ tailwind.config.js
│  └─ vite.config.js
│
├─ server/                       # Express
│  ├─ src/
│  │  ├─ config/                 # db.js, env.js
│  │  ├─ models/                 # User.js, Favorite.js, Reservation.js, PartnerStation.js, EcoActivity.js
│  │  ├─ routes/                 # auth.js, mobility.js, favorites.js, reservations.js
│  │  ├─ controllers/
│  │  ├─ services/               # evService.js, bikeService.js (공공 API 호출·정규화·캐시), ecoService.js (에코 포인트 집계)
│  │  ├─ middlewares/            # auth.js, errorHandler.js, validate.js
│  │  ├─ utils/                  # time.js (KST), slots.js, ecoRules.js (포인트·레벨 기준)
│  │  ├─ data/                   # partnerStations.js (제휴 충전소 목록), ecoSeed.js (tester 에코 기록)
│  │  ├─ mocks/                  # mockEvStations.json, mockBikes.json
│  │  └─ app.js
│  ├─ scripts/                   # checkApis.mjs, addPartners.mjs, addEcoSeed.mjs 등 개발용 1회성 스크립트 (배포 대상 아님)
│  ├─ seed.js
│  ├─ .env                       # MONGODB_URI, JWT_SECRET, DATA_GO_KR_KEY, SEOUL_API_KEY, CLIENT_ORIGIN
│  └─ package.json
│
├─ docs/                         # 이 설계서, 화면 캡처
│  └─ api-samples/                # checkApis.mjs가 저장하는 공공 API 응답 캡처(.json)
└─ README.md
```

---

## 12. 시드(목업) 데이터

`node seed.js` 한 번으로 아래 데이터를 채운다. 실행 시 기존 시드 데이터를 지우고 다시 넣는다(멱등).

| 데이터 | 내용 | 목적 |
| --- | --- | --- |
| 유저 | `tester@demo.com` / `other@demo.com` (비밀번호 동일, 예: `demo1234`) | 채점용 계정, 마감 슬롯을 만들 타인 계정 |
| 제휴 충전소 | 서울 25개 구의 실제 `statId` 54곳 (공영주차장·공공시설 위주, `server/src/data/partnerStations.js`). 기존 예약·찜을 지우지 않고 추가할 때는 `npm run add-partners` | 예약 가능 충전소 |
| tester 찜 | 충전소 2~3곳, 따릉이 대여소 2~3곳 | 마이페이지가 처음부터 비어 있지 않게 |
| tester 예약 | 오늘·내일 2~3건 | 조회·변경·취소 시연 |
| other 예약 | 대표 제휴 충전소의 오늘·내일 14:00, 15:00 등 | 마감 슬롯 표시, 중복 예약 방지 시연 |

- "오늘" 날짜는 시드 실행 시점 기준으로 계산한다. **채점 직전에 시드를 다시 실행**해야 예약이 "지난 예약"으로 밀리지 않는다.
- 목업 JSON(`mockEvStations.json`, `mockBikes.json`)은 실제 API 응답을 15개 정도 잘라서 정규화된 형식으로 저장한다. 제휴 충전소는 목업에도 반드시 포함한다.

---

## 13. 배포 설계

### 13.1 구성

| 대상 | 서비스 | 비고 |
| --- | --- | --- |
| 프론트엔드 | Cloudflare Pages | 빌드 명령 `npm run build`, 출력 `dist`, 루트 `client` |
| 백엔드 | Render Free Web Service | 시작 명령 `node src/app.js`, 루트 `server` |
| DB | MongoDB Atlas Free 클러스터 | 리전은 서울 또는 가까운 지역 |

### 13.2 플랫폼별 주의점

**Cloudflare Pages**
- 최상위에 `404.html`이 없으면 SPA로 간주하고 알 수 없는 경로를 `index.html`로 돌려준다. → React Router의 `/map`, `/mypage` 새로고침이 정상 동작한다.
- 따라서 `public/404.html`을 만들지 않는다.
- 환경 변수 `VITE_API_BASE_URL`, `VITE_KAKAO_JS_KEY`는 빌드 시점에 주입되므로 Pages 설정에 넣고 재배포한다.

**Render (무료)**
- 15분 동안 요청이 없으면 서버가 잠들고, 다음 요청 때 깨어나는 데 약 1분 걸린다.
- 잠들면 메모리 캐시와 로컬 파일 변경이 사라진다(파일 업로드 기능을 넣지 않는 이유).
- 대응
  - 채점·발표 직전에 서버 주소를 한 번 열어 깨워둔다.
  - 프론트 첫 로딩 때 `/api/health`를 먼저 호출하고 "서버를 깨우는 중..." 안내를 띄운다.
  - 외부 핑 서비스로 10분마다 깨우는 방법도 있으나, 무료 인스턴스 시간 정책 위반 여부 확인 후 사용 **[확인 필요]**.
- 환경 변수: `MONGODB_URI`, `JWT_SECRET`, `DATA_GO_KR_KEY`, `SEOUL_API_KEY`, `CLIENT_ORIGIN`

**MongoDB Atlas Free**
- 저장공간 512MB, 초당 작업 수 제한(요금 페이지 기준 최대 100 ops/s). 이 프로젝트 규모에는 충분하다.
- Network Access에 Render의 접속을 허용해야 한다. Render 무료 인스턴스는 고정 IP가 없으므로 보통 `0.0.0.0/0`을 허용한다. 대신 DB 계정 비밀번호를 길게 만든다.
- 오래 쓰지 않는 무료 클러스터는 비활성화될 수 있으므로 학기 말까지 주기적으로 사용한다.

**카카오맵**
- 배포 주소(`*.pages.dev`)를 JavaScript SDK 도메인에 등록하지 않으면 배포 후 지도가 안 뜬다. 배포 직후 가장 흔한 실수.

### 13.3 CORS

```js
app.use(cors({
  origin: [process.env.CLIENT_ORIGIN, "http://localhost:5173"],
}));
```

---

## 14. 보안 설계

| 위협 | 대응 |
| --- | --- |
| API 키 노출 | 공공 API 키는 서버 `.env`에만. `.gitignore`에 `.env` 추가. 카카오 JS 키는 도메인 제한으로 보호 |
| 비밀번호 유출 | bcrypt 해시(salt rounds 10) |
| 타인 데이터 수정 | 모든 수정·삭제 쿼리에 `userId` 조건 |
| 토큰 탈취 | 만료 7일, HTTPS 전용. localStorage 사용은 한계점으로 기록 |
| 잘못된 입력 | 날짜·슬롯 형식 검증, enum 검증, 문자열 길이 제한 |
| NoSQL 인젝션 | 쿼리에 요청 body 객체를 그대로 넣지 않고 필요한 필드만 꺼내 문자열로 사용 |
| 무차별 로그인 시도 | (선택) `express-rate-limit`로 로그인 API 제한 |

---

## 15. 구현 순서와 일정

| 단계 | 작업 | 완료 기준 |
| --- | --- | --- |
| 0. 준비 | API 키 발급, 각 API 직접 호출해 응답 확인, 저장소 생성 | 세 API 모두 응답 확인 |
| 1. 백엔드 기본 | Express 뼈대, DB 연결, User·Favorite·Reservation·PartnerStation 모델, 인덱스 | `seed.js` 실행 성공 |
| 2. 인증 | 회원가입·로그인·`/auth/me`, auth 미들웨어 | Postman으로 토큰 발급 확인 |
| 3. 공공 API 프록시 | bikeService, evService, 캐시, 폴백, bounds 필터 | 키를 일부러 틀려도 목업 응답 |
| 4. 찜·예약 API | CRUD + 중복 방지 + 시간 검증 | 같은 슬롯 동시 요청 시 하나만 성공 |
| 5. 프론트 기본 | 라우팅, 레이아웃, 로그인, axios 인터셉터 | 로그인 유지 |
| 6. 지도 | 카카오맵, 토글, 마커, 클러스터, PC 패널, 모바일 바텀 시트 | 휴대폰 실기기에서 확인 |
| 7. 예약·마이페이지 | 슬롯 그리드, 예약·변경·취소, 찜 목록, 지도 이동 연결 | 2.3 채점 시나리오 통과 |
| 8. 배포 | Render, Cloudflare Pages, Atlas, 카카오 도메인 등록 | 배포 주소에서 전체 시나리오 통과 |
| 9. 3D·마감 | Hero3D 교체, 디자인 다듬기, 로딩·빈 상태·에러 화면 | 모바일 스크롤 문제 없음 |
| 10. 문서 | README, 보고서, 화면 캡처, 발표 자료 | |

**원칙: 3D는 마지막.** 기능이 다 돌아간 뒤에 넣는다.

---

## 16. 테스트 체크리스트 (채점 시나리오)

**인증**
- [ ] 회원가입 → 자동 로그인
- [ ] 이미 있는 이메일로 가입 시 409 안내
- [ ] 테스트 계정 버튼으로 로그인
- [ ] 새로고침해도 로그인 유지
- [ ] 비로그인으로 `/mypage` 접근 시 로그인 화면으로 이동 후 원래 페이지 복귀

**지도**
- [ ] 레이어 토글 시 마커 전환
- [ ] 확대·축소 시 클러스터 동작
- [ ] 마커 클릭 시 PC 좌측 패널 / 모바일 바텀 시트
- [ ] 바텀 시트가 지도 스크롤·드래그를 방해하지 않음
- [ ] 공공 API 키를 틀리게 바꿔도 목업으로 동작 (`source: mock` 배지)

**찜**
- [ ] 찜 추가 → 하트 채워짐 → 마이페이지 반영
- [ ] 같은 대상 두 번 찜 불가
- [ ] 마이페이지에서 해제 → 지도 하트도 해제
- [ ] 찜 카드 클릭 → 지도 해당 위치로 이동해 패널 열림

**예약**
- [ ] 비제휴 충전소는 예약 버튼 비활성
- [ ] other 계정 예약 슬롯이 마감으로 표시
- [ ] 지난 시간 슬롯 비활성
- [ ] 빈 슬롯 예약 성공
- [ ] 브라우저 두 개(다른 계정)로 같은 슬롯 동시 예약 → 하나만 성공, 다른 쪽 409 안내
- [ ] 시간 변경 성공, 이미 찬 시간으로 변경 시 409 + 기존 예약 유지
- [ ] 취소 후 같은 슬롯이 다시 예약 가능

**반응형**
- [ ] 360px, 768px, 1280px에서 레이아웃 확인
- [ ] 실제 휴대폰에서 랜딩 스크롤이 3D에 막히지 않음

---

## 17. 리스크와 대응

| 리스크 | 가능성 | 영향 | 대응 |
| --- | --- | --- | --- |
| 공공 API 장애·지연 | 중 | 높음 | 캐시 + 목업 폴백, 타임아웃 5초 |
| 충전소 데이터 양이 많아 느림 | 높음 | 중 | 서버 캐시, bounds 필터, 개발 초기엔 구 단위 |
| 공공데이터포털 일일 한도 초과 | 중 | 중 | 마스터 정보 하루 1회 호출, 상태는 증분 조회 |
| Render 수면으로 첫 요청 1분 지연 | 높음 | 중 | 채점 전 깨우기, 로딩 안내 |
| 카카오 도메인 미등록으로 배포 후 지도 안 뜸 | 중 | 높음 | 배포 체크리스트에 포함 |
| 시간대 버그로 날짜가 하루 밀림 | 중 | 높음 | 날짜 문자열 저장 + dayjs KST 고정 |
| 3D 때문에 모바일 성능 저하 | 중 | 중 | 랜딩 한정, 모바일 대체 이미지 |
| 시드 예약이 지난 날짜가 됨 | 높음 | 중 | 채점 직전 시드 재실행 |
| 공공 충전기 예약이 비현실적이라는 지적 | 중 | 낮음 | 1.5절 "제휴 충전소" 가정으로 설명 |

---

## 18. 확인 필요 항목 모음

개발 착수 전에 하나씩 지운다.

- [x] 충전소 API `dataType=JSON` 지원 여부 → **지원함** (2026-12-23 실제 호출 확인, `docs/api-samples/ev-chargerInfo.raw.json`)
- [ ] 충전소 API 개발계정 일일 트래픽 한도 (공공데이터포털 마이페이지에서 직접 확인 필요)
- [x] 충전기 상태 코드(`stat`) 공식 정의 → 샘플에서 `stat: "2"`(충전 대기) 확인. 1·3·4·5·9 등 다른 코드는 실사용 중 추가 확인
- [x] 충전소 API 실제 응답 필드명 (대소문자, 누락 필드) → 6.2절에 실제 필드 36개 목록 반영 완료
- [x] 따릉이 `bikeList` `list_total_count` 의미 → **전체 대여소 수가 아니라 요청 범위 내 건수**로 확인됨(설계 정정, 6.3절 참고). https는 **미지원**(연결 실패) 확인
- [x] 따릉이 응답의 `stationName` 형식 (번호 접두어 제거 규칙) → `"102. 망원역 1번출구 앞"` 형태 확인, `/^\d+\.\s*/` 제거
- [ ] `react-kakao-maps-sdk` 설치 버전의 로더 훅 이름과 클러스터러 사용법 (6단계에서 확인)
- [ ] Render 무료 인스턴스에 외부 핑으로 깨우는 것이 허용되는지 (8단계 배포 시 확인)
- [ ] 제휴 충전소로 쓸 서울 실제 `statId` 5~10개 선정 — 0단계 확인 응답에서 마포구 후보 확보(`ME183004`, `ME183009`, `ME19A164`, `ME19A245`, `ME19A246`, `ME19A265`, `ME19A601` 등). 1단계 `seed.js`에서 최종 선정

---

## 19. 참고 자료

- 공공데이터포털 한국환경공단 전기자동차 충전소 정보: https://www.data.go.kr/data/15076352/openapi.do
- 서울 열린데이터광장 따릉이 실시간 대여정보: https://data.seoul.go.kr/dataList/OA-15493/A/1/datasetView.do
- 서울 열린데이터광장 Open API 이용안내: https://data.seoul.go.kr/together/guide/useGuide.do
- Kakao Maps API 공통 가이드: https://developers.kakao.com/docs/latest/ko/kakaomap/common
- Kakao Developers 쿼터: https://developers.kakao.com/docs/latest/ko/getting-started/quota
- Kakao Maps Web API 클러스터러 샘플: https://apis.map.kakao.com/web/sample/chickenClusterer/
- react-kakao-maps-sdk: https://react-kakao-maps-sdk.jaeseokim.dev
- Render Free 인스턴스: https://render.com/docs/free
- MongoDB Atlas Free 클러스터 제한: https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/
- MongoDB Atlas 요금: https://www.mongodb.com/pricing
- Cloudflare Pages SPA 서빙 규칙: https://developers.cloudflare.com/pages/configuration/serving-pages/
- 서울시 전기차 충전기 현황(2024.10): https://news.seoul.go.kr/env/?p=561131


# 설계서 추가: AI 모빌리티 어시스턴트 + 나의 3D 에코 도시

> `docs/design.md`에 이어지는 추가 설계 (20장, 21장)
> 작성일: 2026-12-24
> **[확인 필요]** 표시는 실제 호출이나 공식 문서로 아직 검증하지 않은 항목이다.

---

## 20. AI 모빌리티 어시스턴트

### 20.1 개요

사용자가 자연어로 질문하면 Gemini가 질문을 해석하고, **우리 서버가 가진 실시간 충전소·따릉이 데이터를 도구(function calling)로 조회**한 뒤 그 결과만을 근거로 답하는 챗봇이다.

핵심 원칙은 두 가지다.
- **AI는 숫자를 지어내지 않는다.** 충전 가능 대수, 거리, 대여 가능 대수는 반드시 서버 도구가 돌려준 값만 쓴다.
- **AI는 직접 데이터를 바꾸지 않는다.** 예약처럼 데이터를 바꾸는 일은 AI가 "예약 제안 카드"만 보여주고, 실제 예약은 사용자가 버튼을 눌러 기존 예약 API로 처리한다.

### 20.2 예시 질문과 기대 동작

| 질문 | AI가 호출하는 도구 | 답변 형태 |
| --- | --- | --- |
| 홍대입구역 근처에 지금 빈 급속 충전기 있어? | `search_place` → `find_ev_stations` | 가까운 순 충전소 3곳 카드 |
| 내 주변 따릉이 대여소 알려줘 | `find_bike_stations` (브라우저 현재 위치 사용) | 대여 가능 대수가 많은 순 카드 |
| 여의도에서 따릉이 반납할 곳 | `search_place` → `find_bike_stations(minEmptyRacks)` | 빈 거치대가 있는 대여소 카드 |
| 창천공영주차장 내일 오후에 예약 돼? | `get_reservation_slots` | 가능한 시간 목록 + 예약 제안 카드 |
| 내 예약 언제야? | `get_my_reservations` (로그인 필요) | 예약 목록 요약 |
| 내 에코 포인트 몇 점이야? | `get_my_eco_summary` (21장) | 레벨, 포인트, 다음 레벨까지 남은 점수 |
| 오늘 점심 뭐 먹지? | 없음 | 서비스 범위 밖이라고 정중히 안내 |

### 20.3 화면 설계

**진입점**
- 지도(`/map`)와 마이페이지 우측 하단에 원형 플로팅 버튼(검정, 말풍선 아이콘)
- 랜딩에는 두지 않는다(3D 장면을 가리지 않기 위해)

**채팅 패널**
- PC: 우측에서 열리는 패널(너비 400px). 지도는 그대로 보임
- 모바일: 화면 아래에서 올라오는 전체 높이 시트
- 구성
  - 상단: "모빌리티 어시스턴트" 제목, 닫기, 대화 초기화
  - 첫 화면: 짧은 소개 한 줄 + 추천 질문 칩 4개 (위 표의 예시)
  - 메시지: 사용자 말풍선(오른쪽, 검정), AI 말풍선(왼쪽, 연회색)
  - **결과 카드**: AI 답변 아래에 충전소·대여소 카드 목록. 이름, 거리, 충전 가능 `2 / 6` 또는 대여 가능 `5대`, 상태 색. 누르면 지도에서 해당 마커로 이동하고 상세 패널이 열림
  - **예약 제안 카드**: "내일 14:00 예약하기" 버튼 → 기존 예약 화면(`/reserve/:statId?date=...&slot=...`)으로 이동
  - 로딩 중: "실시간 데이터를 확인하고 있어요" + 점 세 개 애니메이션
  - 입력창: 최대 300자, Enter 전송, Shift+Enter 줄바꿈
- 디자인 시스템(화이트·매트 블랙)을 그대로 따르고, AI 답변에 이모지를 쓰지 않는다

### 20.4 동작 구조

```
[브라우저]
  사용자 질문 + 최근 대화(최대 10개) + 현재 위치(허용 시) + 지도 중심 좌표
        │ POST /api/assistant/chat
        ▼
[Express 서버]
  1. 입력 검증, 요청 제한 확인
  2. Gemini 호출 (시스템 프롬프트 + 대화 + 도구 선언)
  3. Gemini가 도구 호출을 요청하면 → 서버가 직접 실행
       search_place       → 카카오 로컬 키워드 검색 (REST)
       find_ev_stations   → 기존 evService 캐시
       find_bike_stations → 기존 bikeService 캐시
       get_reservation_slots / get_my_reservations → MongoDB
     → 결과를 Gemini에 돌려줌 (최대 3회 반복)
  4. Gemini의 최종 답변 텍스트 + 서버가 도구 결과로 만든 카드 목록 응답
        │
        ▼
[브라우저] 답변 텍스트와 카드 렌더링
```

**카드는 서버가 만든다.** Gemini가 답변 문장 안에 숫자를 쓰더라도, 화면의 카드는 도구 결과에서 서버가 직접 만든 값으로 그린다. 그래서 AI가 숫자를 잘못 옮겨도 카드는 항상 정확하다.

**대화 저장:** 서버에 대화를 저장하지 않는다(무상태). 브라우저가 최근 대화 10개까지만 함께 보낸다. 구현이 단순하고 개인정보 부담이 적다. 새로고침하면 대화가 초기화된다.

### 20.5 도구(Function) 정의

| 도구 | 파라미터 | 반환 | 비고 |
| --- | --- | --- | --- |
| `search_place` | `query` (예: "홍대입구역") | `[{ name, address, lat, lng }]` 최대 3개 | 서울 밖 결과는 제외 |
| `find_ev_stations` | `lat`, `lng`, `radiusM`(기본 1000, 최대 3000), `onlyAvailable`(bool), `chargerType`("FAST"/"SLOW"/"ANY"), `partnerOnly`(bool), `limit`(기본 3, 최대 5) | `[{ statId, name, address, lat, lng, distanceM, available, total, isPartner, fastCount, slowCount }]` | 가까운 순 |
| `find_bike_stations` | `lat`, `lng`, `radiusM`, `minBikes`(대여용), `minEmptyRacks`(반납용), `limit` | `[{ stationId, name, lat, lng, distanceM, bikes, emptyRacks }]` | |
| `get_reservation_slots` | `statId`, `date`(YYYY-MM-DD) | `{ isPartner, slots: [{ time, status }] }` | 비제휴면 isPartner false |
| `get_my_reservations` | 없음 | `[{ stationName, date, timeSlot }]` 다가오는 예약만 | 로그인 필요, 아니면 "로그인 필요" 반환 |
| `get_my_eco_summary` | 없음 | `{ level, points, nextLevelPoints }` | 21장, 로그인 필요 |

- 날짜 표현("내일", "모레", "토요일")은 시스템 프롬프트에 **오늘 날짜(한국 시간)**를 넣어 AI가 `YYYY-MM-DD`로 바꾸게 한다.
- "내 주변", "여기"는 브라우저가 보낸 현재 위치(없으면 지도 중심 좌표)를 쓴다.
- 거리 계산은 하버사인 공식으로 서버에서 한다.

### 20.6 시스템 프롬프트 초안

```
너는 서울 스마트 모빌리티 서비스의 안내 도우미다.
오늘은 {YYYY-MM-DD (요일)}, 현재 시각은 {HH:mm}(한국 시간)이다.
사용자 현재 위치: {lat, lng 또는 "알 수 없음"}

규칙:
- 서울의 전기차 충전소, 따릉이 대여소, 이 서비스의 예약·찜·에코 포인트에 관한 질문만 답한다.
  그 밖의 질문에는 이 서비스에서 도울 수 있는 일을 짧게 안내한다.
- 충전 가능 대수, 대여 가능 대수, 거리, 예약 가능 시간은 반드시 도구 결과만 근거로 말한다.
  도구 결과가 없거나 비어 있으면 모른다고 말하고 지어내지 않는다.
- 장소 이름이 나오면 먼저 search_place로 좌표를 찾는다.
- 예약을 직접 하지 않는다. 가능한 시간을 알려주고 예약 버튼을 누르도록 안내한다.
- 존댓말로 3문장 이내로 짧게 답한다. 목록은 카드로 따로 보여지므로 문장에서 길게 나열하지 않는다.
- 이모지를 쓰지 않는다.
```

### 20.7 API 명세

**POST `/api/assistant/chat`** (로그인 선택, 로그인 시 개인 도구 사용 가능)

요청
```json
{
  "message": "홍대입구역 근처 빈 급속 충전기",
  "history": [{ "role": "user", "text": "..." }, { "role": "model", "text": "..." }],
  "location": { "lat": 37.557, "lng": 126.924 },
  "mapCenter": { "lat": 37.55, "lng": 126.94 }
}
```

응답
```json
{
  "success": true,
  "data": {
    "reply": "홍대입구역 근처에 지금 급속 충전이 가능한 곳이 2곳 있어요. 가장 가까운 곳은 약 350m 거리입니다.",
    "cards": [
      { "type": "EV", "id": "ME000123", "name": "○○ 공영주차장", "lat": 37.55, "lng": 126.92,
        "distanceM": 350, "available": 2, "total": 4, "isPartner": true }
    ],
    "actions": [
      { "type": "RESERVE", "statId": "ME000123", "date": "2026-12-25", "timeSlot": "14:00" }
    ],
    "usedTools": ["search_place", "find_ev_stations"]
  }
}
```
- `usedTools`는 화면 하단에 작게 "실시간 충전소 데이터 기준"처럼 출처 표시에 쓴다.

에러: `400 MESSAGE_TOO_LONG`, `429 TOO_MANY_REQUESTS`, `503 AI_UNAVAILABLE`(Gemini 장애 시 "지금은 답변할 수 없어요. 지도에서 직접 찾아보세요." 안내)

### 20.8 보안과 비용 관리

| 항목 | 방법 |
| --- | --- |
| API 키 | `GEMINI_API_KEY`, `KAKAO_REST_KEY`는 서버 `.env`에만 |
| 요청 제한 | `express-rate-limit`로 IP당 1분 10회, 하루 100회 |
| 입력 제한 | 메시지 300자, 대화 기록 10개 |
| 도구 반복 제한 | 한 질문당 도구 호출 최대 3회 |
| 개인 데이터 | `get_my_*` 도구는 JWT로 확인된 본인 데이터만, 비로그인 시 "로그인이 필요해요" 반환 |
| 프롬프트 주입 | 사용자 입력은 시스템 프롬프트와 분리해 전달, 도구는 읽기 전용만 제공 |
| 타임아웃 | Gemini 호출 15초, 초과 시 503 |

### 20.9 사용 기술

| 항목 | 내용 |
| --- | --- |
| SDK | `@google/genai` (Node.js) |
| 모델 | 환경 변수 `GEMINI_MODEL`로 지정. Gemini 모델 문서는 새 프로젝트에 `gemini-3.5-flash-lite` 또는 `gemini-3.8-flash`를 권장한다. **[확인 필요]** 내 프로젝트 무료 등급에서 쓸 수 있는 모델과 하루 호출 한도를 Google AI Studio의 Rate limits 화면에서 확인 |
| 키 발급 | Google AI Studio에서 API 키 발급 |
| 장소 검색 | 카카오 로컬 API 키워드 장소 검색 (REST API 키, 서버에서 호출). 지도와 같은 카카오 앱의 REST API 키 사용 |
| 데이터 처리 | 무료 등급은 입력이 제품 개선에 사용될 수 있다 → 개인정보(이름, 이메일)는 프롬프트에 넣지 않는다 |

### 20.10 테스트 시나리오

- [ ] 추천 질문 칩 4개가 모두 카드와 함께 답변됨
- [ ] 카드 클릭 시 지도 이동 + 상세 패널 열림
- [ ] "내일 14시 예약" 질문 → 예약 제안 카드 → 예약 화면에 날짜·시간이 미리 선택됨
- [ ] 비로그인으로 "내 예약" 질문 → 로그인 안내
- [ ] 서비스 밖 질문 → 정중한 범위 안내
- [ ] API 키를 틀리게 해도 화면이 깨지지 않고 503 안내 문구 표시
- [ ] 1분에 11번 질문 시 429 안내

---

## 21. 나의 3D 에코 도시

### 21.1 개요

친환경 이동을 기록하면 **에코 포인트**가 쌓이고, 레벨이 오를수록 랜딩과 같은 스타일의 **나만의 3D 미니 도시**에 나무, 공원, 따릉이 대여소, 충전소가 하나씩 늘어난다. 랜딩에서 만든 3D 컴포넌트를 재사용한다.

**숫자의 정직성:** 탄소 절감량(kg CO2)은 근거 있는 계수가 확보될 때만 보조 정보로 표시한다. 기본 지표는 서비스 안의 규칙으로 정한 "에코 포인트"이므로 꾸며낸 환경 수치를 보여주지 않는다.

### 21.2 포인트 규칙

| 활동 | 기록 방법 | 포인트 | 하루 상한 |
| --- | --- | --- | --- |
| 따릉이 이동 | 직접 기록 (거리 km) | 1km당 10점 | 30km (300점) |
| 도보 이동 | 직접 기록 (거리 km) | 1km당 10점 | 15km (150점) |
| 전기차 충전 | 직접 기록 (충전량 kWh, 선택) | 1회 30점 | 2회 |
| 충전기 예약 이용 | **자동**: 지난 예약 중 취소되지 않은 것 | 1건 20점 | - |

- 예약 포인트는 저장하지 않고 요약 계산 때 예약 컬렉션에서 세서 더한다(이중 기록 방지).
- 미래 날짜 기록은 막는다. 과거는 최근 30일까지만 기록 가능.

### 21.3 레벨과 도시 성장

| 레벨 | 누적 포인트 | 새로 생기는 것 |
| --- | --- | --- |
| 1 | 0 | 빈 부지, 도로 한 줄, 내 차 한 대 |
| 2 | 100 | 나무 3그루 |
| 3 | 300 | 공원 잔디 구역 + 덤불 |
| 4 | 600 | 따릉이 대여소 (자전거 수는 이번 달 따릉이 기록 1건당 1대, 최소 1대·최대 6대) |
| 5 | 1,000 | 전기차 충전소 2기 |
| 6 | 1,500 | 연못 |
| 7 | 2,200 | 낮은 건물 3채 |
| 8 | 3,000 | 고층 빌딩 + 나무 추가 |
| 9 | 4,000 | 도로 확장 + 자동차가 도로를 순환 주행 |
| 10 | 5,500 | 도시 완성: 연못 위에서 돌아가는 대관람차, 하늘에 뜬 열기구 2개 |

**레벨 이름:** 1 빈 부지, 2 새싹 마을, 3 잔디 마을, 4 초록 동네, 5 충전 동네, 6 호수 동네, 7 작은 도시, 8 활기찬 도시, 9 달리는 도시, 10 에코 시티

**배치 방식:** 요소마다 정해진 자리(slot)가 있다. `citySlots.js`에 레벨별 좌표를 고정해 두면 새로고침해도 도시 모양이 항상 같다. 무작위 배치는 쓰지 않는다.

**레벨업 연출:** 사용자 문서에 마지막으로 본 레벨(`cityLastSeenLevel`)을 저장해 두고, 현재 레벨이 더 높으면 새 요소가 아래에서 솟아오르며 나타나는 애니메이션(0.6초)을 한 번 보여준 뒤 값을 갱신한다. 애니메이션이 끝난 뒤에 저장하므로 중간에 나가면 다음에 다시 재생된다. 기록을 지워 레벨이 내려가면 이 값도 함께 내려, 다시 오를 때 애니메이션이 또 재생된다.

### 21.4 화면 설계

**위치:** 독립 페이지 `/eco-city` (로그인 필요). 상단 메뉴 `My Eco City`, 모바일은 하단 탭바 `에코 도시`

**PC 레이아웃**
```
┌──────────────────────────────┬─────────────────────┐
│                              │ Lv.4  초록 동네       │
│        3D 미니 도시            │ 720 pt              │
│     (정사각형, 아이소메트릭)     │ ████████░░  다음 600→1000 │
│                              │ 다음 해금: 전기차 충전소  │
│                              ├─────────────────────┤
│                              │ 이번 달                │
│                              │ 따릉이 12km · 도보 8km │
│                              │ 충전 3회 · 예약 2건     │
│                              ├─────────────────────┤
│  [이미지로 저장]                │ [+ 이동 기록하기]       │
└──────────────────────────────┴─────────────────────┘
 최근 기록
 12/23 따릉이 3.2km  +32pt   [수정] [삭제]
 12/22 전기차 충전 40kWh  +30pt  [수정] [삭제]
 12/20 충전기 예약 이용 (자동)  +20pt
```

**모바일:** 도시 → 레벨 카드 → 이번 달 → 기록 목록 순서로 세로 배치

**기록 목록:** 한 달씩 보여주고 `이전 달`·`다음 달` 버튼으로 넘긴다.

**기록 모달:** 종류 선택(따릉이/도보/전기차 충전) → 날짜 → 거리 또는 충전량 → 메모(선택) → 저장. 저장 직후 서버가 계산한 획득 포인트를 토스트로 표시하고, 레벨이 오르면 도시 애니메이션 재생.

**레벨 안내 (`/eco-city/levels`):** 레벨 카드의 `레벨 안내 보기`로 들어간다. 3D 미리보기 하나와 1~10레벨 목록(필요 포인트, 해금 요소, 달성 상태), 포인트 적립 기준을 보여준다. 목록에서 레벨을 누르면 미리보기 도시가 그 단계로 바뀐다. 캔버스를 레벨마다 띄우면 모바일에서 무거워 하나만 쓴다.

**이미지로 저장:** 캔버스를 PNG로 내려받기 (`preserveDrawingBuffer: true` 필요). 발표 때 "내 도시 공유" 시연용.

### 21.5 데이터베이스

**`ecoActivities` (신규)**

| 필드 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `userId` | ObjectId | required, ref User | |
| `type` | String | enum `BIKE`, `WALK`, `EV_CHARGE` | |
| `date` | String | `YYYY-MM-DD`, 한국 시간 | 미래 불가, 30일 이내 |
| `distanceKm` | Number | BIKE·WALK 필수, 0.1~100 | |
| `energyKwh` | Number | EV_CHARGE 선택, 0~200 | |
| `memo` | String | 최대 100자 | |
| `points` | Number | 서버가 계산해서 저장 | 클라이언트 값 신뢰 금지 |
| `createdAt` | Date | timestamps | |

인덱스: `{ userId: 1, date: -1 }`

**`users` 필드 추가**
- `cityLastSeenLevel`: Number, 기본 1

**하루 상한 처리:** 기록 저장 시 같은 날 같은 종류의 기존 포인트 합을 구해, 상한을 넘는 만큼은 0점 처리하고 응답에 "오늘 따릉이 포인트 상한에 도달했어요" 안내(`notice`)를 담는다. 수정·삭제 뒤에도 그날 같은 종류의 기록을 등록 순서대로 다시 계산하므로, 앞 기록을 지우면 0점이던 뒤 기록의 포인트가 살아난다.

### 21.6 API 명세

| Method | Path | 인증 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/eco/summary` | O | `{ points, level, levelName, currentLevelPoints, nextLevelPoints, nextUnlock, unlockedLevels, lastSeenLevel, thisMonth: { bikeKm, bikeRecords, walkKm, evCharges, reservations } }` |
| GET | `/api/eco/levels` | O | 레벨 안내용 기준표 `{ levels: [{ level, points, name, unlock }], rules, reservationPoints, maxDaysBack }` |
| GET | `/api/eco/activities` | O | `?month=2026-12` 기록 목록 (자동 예약 포인트 항목 포함, `auto: true` 표시) |
| POST | `/api/eco/activities` | O | 기록 생성, 응답에 `{ activity, earnedPoints, levelUp: { from, to } \| null, notice }` |
| PATCH | `/api/eco/activities/:id` | O | 본인 기록만 수정, 포인트 재계산. 종류(`type`)는 바꿀 수 없다 |
| DELETE | `/api/eco/activities/:id` | O | 본인 기록만 삭제 |
| PATCH | `/api/eco/seen-level` | O | `cityLastSeenLevel`을 서버가 계산한 현재 레벨로 갱신 (요청 본문 없음) |

에러 코드: 미래 날짜 400 `FUTURE_DATE`, 30일보다 오래된 날짜 400 `OUT_OF_RANGE`, 그 밖의 입력 오류 400 `INVALID_INPUT`, 남의 기록 403 `NOT_OWNER`, 없는 기록 404 `NOT_FOUND`

레벨 기준표와 포인트 규칙은 서버 상수 파일 하나(`ecoRules.js`)로 관리하고, 프론트는 `/summary`와 `/levels` 응답만 사용한다.

### 21.7 3D 구현

- 랜딩의 도시 요소 컴포넌트(건물, 나무, 차, 자전거, 충전기, 핀)를 `components/three/`로 옮겨 랜딩과 에코 도시가 함께 쓴다.
- 에코 도시는 정사각형 땅 하나 위에 `citySlots.js`의 슬롯을 `level <= 현재 레벨`인 것만 렌더링한다.
- 카메라: 랜딩과 같은 Orthographic 아이소메트릭, 천천히 자동 회전(동작 줄이기 설정 시 정지)
- 마우스 드래그로 돌려 볼 수 있다. 터치는 받지 않아 모바일에서 스크롤을 막지 않는다.
- 도시가 화면 밖에 있으면 그리기를 멈춘다.
- 밤 조명 토글(모든 레벨): 배경을 짙은 남색으로, 창문·가로등·관람차 전구·열기구를 발광 재질로 바꾼다. 실제 조명을 늘리지 않아 모바일에서도 가볍다. 낮은 레벨에도 빛날 것이 있도록 가로등은 레벨 1부터 세운다

### 21.8 어시스턴트와 연결

20장의 `get_my_eco_summary` 도구로 "내 에코 포인트 몇 점이야?", "다음 레벨까지 얼마나 남았어?"에 답한다. 두 기능이 하나의 서비스로 묶여 보이게 하는 연결 고리다.

### 21.9 시드 데이터

- `tester` 계정에 최근 2주간 기록 8~10건을 넣어 **레벨 4(약 950점)** 로 시작 → 채점자가 처음 열었을 때 도시가 어느 정도 채워져 있음
- 다음 레벨까지 50점 정도만 남겨두어, 채점자가 "따릉이 5km" 하나만 기록해도 **레벨업 애니메이션을 바로 볼 수 있게** 설정. 예약 자동 포인트까지 합쳐 950~990점이 되도록 맞춘다
- 기존 예약·찜을 지우지 않고 에코 기록만 다시 넣을 때는 `npm run add-eco-seed`

### 21.10 테스트 시나리오

- [ ] 기록 추가 → 포인트 반영 → 레벨업 시 새 요소 등장 애니메이션
- [ ] 기록 삭제로 레벨이 내려가면 요소가 사라짐(애니메이션 없이)
- [ ] 미래 날짜, 31일 전 날짜 기록 거부
- [ ] 하루 상한 초과분 0점 처리와 안내
- [ ] 다른 사용자 기록 수정·삭제 시 403
- [ ] 지난 예약이 자동 포인트로 목록에 표시
- [ ] 이미지로 저장 동작
- [ ] 모바일에서 도시가 스크롤을 막지 않음

---

## 22. 구현 순서 (추가분)

| 단계 | 작업 |
| --- | --- |
| A1 | 3D 요소 컴포넌트를 `components/three/`로 분리 (랜딩 동작 그대로 유지 확인) |
| A2 | `ecoActivities` 모델, `ecoRules.js`, 에코 API, 시드 추가 |
| A3 | 나의 에코 도시 페이지(`/eco-city`): 레벨 카드, 기록 CRUD |
| A4 | 3D 미니 도시 + 슬롯 + 레벨업 애니메이션 |
| B1 | Gemini 키 발급, 무료 등급 모델·한도 확인, 카카오 REST 키 준비 |
| B2 | 도구 함수(search_place, find_ev_stations 등)를 일반 함수로 먼저 만들고 단독 테스트 |
| B3 | `/api/assistant/chat`에 Gemini 함수 호출 연결, 요청 제한 |
| B4 | 채팅 패널 UI, 결과 카드, 지도 이동 연결 |
| B5 | `get_my_eco_summary` 연결, 전체 시나리오 테스트 |

에코 도시(A)를 먼저 하는 이유: 외부 API 의존이 없어 막힐 일이 적고, 어시스턴트(B)의 마지막 도구가 에코 데이터를 쓰기 때문이다.

---

## 23. 확인 필요 항목 (추가분)

- [ ] Gemini 무료 등급에서 쓸 모델 ID와 하루 요청 한도 (Google AI Studio Rate limits 화면)
- [ ] `@google/genai` 최신 버전의 함수 호출 응답 형식 (functionCalls 필드 이름)
- [ ] 카카오 로컬 키워드 검색이 같은 앱의 REST API 키로 바로 호출되는지
- [ ] 탄소 절감 계수를 표시할 경우 공식 출처

## 참고 자료

- Gemini API 모델 목록: https://ai.google.dev/gemini-api/docs/models
- Gemini API 요청 한도: https://ai.google.dev/gemini-api/docs/rate-limits
- Gemini API 요금(무료 등급 데이터 사용 정책 포함): https://ai.google.dev/gemini-api/docs/pricing
- 함수 호출(Node.js 예시 포함): https://docs.cloud.google.com/vertex-ai/generative-ai/docs/multimodal/function-calling
- 카카오 로컬 API: https://developers.kakao.com/docs/latest/ko/local/common