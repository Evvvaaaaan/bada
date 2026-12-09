# 바라던 바다

포항 해수욕장의 수온·물때(조석)·파고·풍속 같은 바다 상태를 공공데이터 API에서 수집해 MariaDB에 저장하고, Spring Boot REST API와 React 화면으로 보여주는 웹 서비스입니다.

## 폴더 구조

```
bada/
├─ backend/    Spring Boot (Java 17, Gradle) REST API 서버
├─ frontend/   Vite + React 프론트엔드
├─ docs/       ERD·REST API 설계 자료, 협업 규칙(collaboration.md)
├─ .github/    PR·이슈 템플릿, CI(GitHub Actions)
├─ .gitignore
└─ README.md
```

## 실행 방법

### Backend

필요 환경: Java 17, MariaDB

설정은 환경 변수로 넣습니다. 값(비밀번호·키)은 저장소에 올리지 않습니다.

| 환경 변수 | 설명 | 기본값 |
|---|---|---|
| `DB_URL` | JDBC URL | `jdbc:mariadb://localhost:3306/bada` |
| `DB_USERNAME` / `DB_PASSWORD` | DB 접속 계정 | `bada` / (빈 값) |
| `JWT_SECRET` | 로그인 토큰 서명 키 (32바이트 이상, `openssl rand -base64 48`) | **필수** (`local` 프로필은 개발용 값 사용) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | 관리자 계정. 서버가 켜질 때 만들거나 비밀번호를 갱신 | (없으면 만들지 않음) |
| `FRONTEND_URL` | 소셜 로그인 후 돌아갈 프론트 주소 | `https://bada-phi.vercel.app` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth2 | (없으면 Google 로그인 불가) |
| `KAKAO_CLIENT_ID` / `KAKAO_CLIENT_SECRET` | 카카오 로그인 (REST API 키·클라이언트 시크릿) | (없으면 카카오 로그인 불가) |
| `DATA_GO_KR_KEY` | 공공데이터포털 인증키 (조위관측소 자동 수집) | (없으면 수집만 건너뜀) |
| `PORT` | 서버 포트 | `8080` |

```bash
cd backend
export DB_URL=jdbc:mariadb://localhost:3306/bada DB_USERNAME=bada DB_PASSWORD=비밀번호
./gradlew bootRun --args='--spring.profiles.active=local'   # local: 개발용 JWT 키, 로그인 후 localhost:5173으로 복귀
```

- Swagger UI: http://localhost:8080/swagger-ui/index.html (자물쇠 버튼에 `Bearer 토큰`을 넣으면 관리자 API 테스트 가능)
- 테스트: `./gradlew test`
- 비밀번호·API 키는 절대 커밋하지 마세요. (`.env` 파일은 `.gitignore`에 포함되어 있습니다.)

### Frontend

필요 환경: Node.js 20.19 이상 (개발: Node.js 22)

```bash
cd frontend
npm install
npm run dev       # 개발 서버 http://localhost:5173
npm run lint      # oxlint
npm run build     # 배포용 빌드 (dist/)
```

| 환경 변수 | 설명 | 기본값 |
|---|---|---|
| `VITE_API_BASE_URL` | 백엔드 주소. Vercel에는 `https://bada-ytxe.onrender.com` | `http://localhost:8080` |

`frontend/.env.example`을 `.env`로 복사해 바꿀 수 있습니다. Vite는 이 값을 **빌드할 때** 코드에 넣으므로, Vercel에서 값을 바꾸면 다시 배포해야 합니다.

## 프론트엔드 코드

**기술 스택**: React 19, Vite 8, Tailwind CSS 4(`@tailwindcss/vite`), Lenis(관성 스크롤), lucide-react(아이콘), oxlint

### 폴더 구조

```
frontend/src/
├─ main.jsx               React 시작점, index.css 불러오기
├─ App.jsx                해시 라우팅, 해변 목록·로그인 사용자 상태, 화면 조립
├─ index.css              Tailwind + 디자인 토큰(@theme), 스크롤 연동 애니메이션
├─ api/
│  └─ client.js           REST API 호출(apiFetch), JWT 토큰 저장(tokenStore), 오류(ApiError)
├─ pages/                 한 화면 단위
│  ├─ BeachList.jsx       해변 목록: 지역 필터·이름 검색 + 가로 아코디언
│  ├─ BeachDetail.jsx     해변 상세: 사진 히어로, 현재 관측값, 관측 기록, 다른 해변
│  ├─ Login.jsx           관리자 로그인 + Google·카카오 로그인 버튼
│  └─ Admin.jsx           관리자 회원 관리: 회원 목록, 로그인 내역
├─ components/            화면을 이루는 부분
│  ├─ Header.jsx          고정 메뉴바 (섹션 밝기에 따라 색 전환, 모바일 메뉴)
│  ├─ Hero.jsx            첫 화면: 큰 제목, 관측소 좌표, 해무 전환
│  ├─ Intro.jsx           최신 관측값으로 만든 문장 (ScrubText)
│  ├─ NowSection.jsx      지금의 바다: 파고·풍속·수온·조위 실측값
│  ├─ BeachCard.jsx       아코디언의 해변 한 칸
│  ├─ TideSection.jsx     최근 24시간 조위 곡선 (최저·최고 표시)
│  ├─ StationsSection.jsx 관측 지점 카드 (넓은 화면: 가로 고정 스크롤)
│  ├─ ObservationPanel.jsx 관측 기록 그래프(SVG)·표
│  ├─ LiveTab.jsx / Flyout.jsx 실시간 탭 → 관측 안내 패널
│  ├─ Cursor.jsx          커스텀 커서 (data-cursor 라벨)
│  ├─ Reveal.jsx / ScrubText.jsx / Swash.jsx 나타나기·단어 채움·장식
│  └─ Footer.jsx
├─ hooks/
│  ├─ useBeachDetails.js  해변 상세(좌표·설명) 여러 개 한 번에 조회
│  └─ usePinnedHorizontal.js 세로 스크롤 → 가로 이동
├─ lib/
│  └─ smoothScroll.js     Lenis 시작·정지, 해시 이동, 움직임 줄이기 설정 확인
└─ data/
   └─ oceanUi.js          관측 항목·단위, 해변 사진·영문 이름, 좌표·시각 표시 함수
```

### 화면 주소 (해시 라우팅)

| 주소 | 화면 |
|---|---|
| `#home`, `#beaches`, `#now`, `#tide`, `#stations` | 메인 (해당 섹션으로 이동) |
| `#beach/{id}` | 해변 상세 |
| `#login` | 로그인 |
| `#admin` | 관리자 회원 관리 (ADMIN만) |
| `#oauth?token=...` | 소셜 로그인 후 백엔드가 돌려보내는 주소. 토큰을 저장하고 `#home`으로 이동 |

### API 연동 방식

- 모든 요청은 `api/client.js`의 `apiFetch`를 거칩니다. 저장된 JWT가 있으면 `Authorization: Bearer` 헤더를 자동으로 붙이고, 401이 오면 토큰을 지웁니다.
- 토큰은 `localStorage`의 `bada.accessToken`에 저장합니다. (사생활 보호 모드 등으로 저장이 막혀도 화면은 동작)
- 오류는 백엔드 공통 오류 형식(`{ status, code, message }`)을 `ApiError`로 바꿔 화면에 메시지를 보여줍니다.

| 함수 | 요청 |
|---|---|
| `api.beaches()` / `api.beach(id)` | `GET /api/beaches`, `GET /api/beaches/{id}` |
| `api.observations(id, size)` | `GET /api/beaches/{id}/observations?sort=observedAt,desc` |
| `api.login(username, password)` / `api.me()` | `POST /api/auth/login`, `GET /api/auth/me` |
| `api.oauthUrl("google" \| "kakao")` | 소셜 로그인 시작 주소 (`/oauth2/authorization/{provider}`) |
| `api.adminMembers(page, sort)` / `api.adminLoginHistory(page, memberId)` | `GET /api/admin/members`, `GET /api/admin/login-history` |

### 스타일

- Tailwind 클래스로 작성합니다. 공통 색·글꼴·화면 폭 기준은 `index.css`의 `@theme`에 있습니다.
  - 색: `ink`(본문), `muted`(보조), `paper`(바탕), `abyss`(어두운 섹션), `sea`, `buoy`(강조 주황), `hair`(구분선)
  - 글꼴: `font-display`(Oswald, 큰 영문 제목·라벨), `font-serif`(Noto Serif KR), `font-script`(Cormorant Garamond 이탤릭), 본문 Pretendard
  - 화면 폭: `sm` 600px, `md` 820px, `lg` 1100px
- 반응형: 해변 아코디언은 모바일에서 세로 카드, 관측 지점은 모바일에서 손가락으로 넘기는 목록
- 움직임 줄이기(`prefers-reduced-motion`) 설정이면 관성 스크롤·커서·가로 고정·스크롤 애니메이션을 끄고 내용을 바로 보여줍니다.

## 배포 URL

| 구분 | URL |
|---|---|
| Frontend (Vercel) | https://bada-phi.vercel.app |
| Backend (Render) | https://bada-ytxe.onrender.com |
| Swagger UI | https://bada-ytxe.onrender.com/swagger-ui/index.html |

Render 무료 서버는 요청이 없으면 잠들어서, 첫 접속에 깨어나는 데 50초 정도 걸릴 수 있습니다.

## 팀원과 담당 기능

| 이름 | 담당 |
|---|---|
| 송준선 | Backend: 해변·관측 기록 CRUD, Query Method, 공통 예외 처리, Swagger 테스트, Spring Security 로그인, 복합 검색, Render 배포 |
| 손동현 | Frontend: React 화면·API 연동, Vercel 배포 / Backend: 파일 업로드·다운로드, 공공데이터 수집 |

## 협업 규칙

Git flow(Fork → feature 브랜치 → PR → 리뷰 → merge), 커밋 메시지, PR·코드 리뷰 규칙은 [docs/collaboration.md](docs/collaboration.md)를 참고하세요.
