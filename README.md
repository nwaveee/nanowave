# NanoServiceLab

나노서비스랩의 프로젝트와 개발 기록을 공개하는 정적 웹사이트입니다. Node.js로 콘텐츠를 HTML로 빌드합니다. 배포 대상은 HTML, CSS, 브라우저 JavaScript, 이미지가 담긴 `dist/` 폴더입니다.

## 로컬 실행

Node.js 20 이상이 필요합니다. 패키지 설치 없이 실행할 수 있습니다.

```sh
npm run dev
```

브라우저에서 [localhost:3000](http://localhost:3000/)을 엽니다. 콘텐츠나 스타일을 수정한 뒤 다른 터미널에서 `npm run build`를 실행하고 새로고침합니다. 이미 빌드했다면 `npm run start`로 서버만 시작합니다. 포트는 `PORT=3100 npm run start`처럼 변경할 수 있습니다.

## 페이지

| 경로 | 내용 |
| --- | --- |
| `/` | 연구소 소개, Todo Flow, 선정 프로젝트, 최근 Lab Notes, 운영 방향 |
| `/projects/` | 카테고리 및 개발 상태로 필터링할 수 있는 프로젝트 아카이브 |
| `/projects/<slug>/` | 프로젝트 자료, 개발 상태, 업데이트, 관련 기록 및 등록된 링크 |
| `/lab-notes/` | 개발 일지와 연구·실사용 기록 |
| `/lab-notes/<slug>/` | 개별 글과 관련 프로젝트 |
| `/about/` | 연구소 소개 및 운영 안내 |

프로젝트 목록은 외부 공개, 개인·내부 실사용, 프로토타입, 개발 중 순으로 표시합니다. 아이디어는 Experiments에 모으고, 종료 프로젝트에는 Archived 상태를 표시합니다. 필터는 URL 쿼리에 반영되어 결과 화면을 공유할 수 있습니다.

## 콘텐츠 수정

| 파일 | 변경하는 내용 |
| --- | --- |
| [content/site.json](content/site.json) | 브랜드, 소개, 홈 대표 프로젝트, 홈에 표시할 프로젝트, 소셜 채널 |
| [content/projects.json](content/projects.json) | 프로젝트 데이터 |
| [content/sources.json](content/sources.json) | 소스 공개 상태와 패키지별 설치 절차 |
| [content/notes.json](content/notes.json) | Lab Notes 글 |
| [public/assets/site.css](public/assets/site.css) | 색상, 서체, 여백, 레이아웃 |
| [src/templates.mjs](src/templates.mjs) | 사이트의 공통 레이아웃과 페이지 템플릿 |

### 프로젝트 추가

`projects.json`에 객체를 추가하고 빌드합니다. `id`는 `NSL-009`처럼 고유한 값을 씁니다. `slug`가 상세 URL이 되므로 표시 이름만 바꿀 때는 `slug`를 유지합니다. 카테고리는 `Web Apps`, `Automation`, `AI Tools`, `Productivity`, `Education`, `Templates`, `Experiments` 중 여러 개를 지정할 수 있습니다. `Idea` 상태에는 `Experiments`를 포함합니다.

```json
{
  "id": "NSL-009",
  "slug": "example-tool",
  "name": "Example Tool",
  "summary": "도구의 한 줄 소개",
  "categories": ["Web Apps", "Productivity"],
  "status": "In Development",
  "background": "개발 배경과 해결하려는 문제",
  "features": ["기능 설명"],
  "stack": ["HTML", "JavaScript"]
}
```

| 선택 필드 | 쓰는 방법 |
| --- | --- |
| `statusNote` | 개발 상태에 덧붙일 짧은 설명 |
| `features`, `directions` | 구현 기능과 개발 방향을 각각 문자열 배열로 등록 |
| `stack` | 사용 기술 목록 |
| `image` | `public/assets/` 아래 이미지 파일을 두고 `src`, `alt`, 실제 `width`, `height` 등록. 예: `/assets/projects/todo-flow.png` |
| `screenshots` | `desktop`과 `mobile` 화면을 각각 `image`와 같은 형식으로 등록 |
| `links` | `launch` 웹서비스, `github` 공개 저장소, `sale` 상품 페이지. HTTPS 주소 또는 사이트 내부 절대 경로 사용 |

홈의 `featuredProjects`에는 대표 프로젝트 ID를 표시 순서대로 입력합니다. 홈과 Projects에는 `screenshots.desktop`이 표시되고, 상세의 Preview에는 PC와 모바일 화면이 모두 표시됩니다. 예시 데이터로 화면을 촬영하고 계정, 학생 및 조직 내부 정보가 화면과 파일 메타데이터에 없는지 확인합니다. `public/`에 두는 파일은 배포 시 접근할 수 있습니다.

### 소스코드 및 설치 가이드

`sources.json`의 키는 프로젝트 ID입니다. 개발 상태는 `projects.json`에서 관리합니다. 소스 상태 `review`는 공개 검토, `repository`는 등록된 공개 GitHub 저장소, `available`은 승인된 배포본을 뜻합니다.

공개 승인 후 다음과 같이 배포본을 등록합니다.

1. `release-assets/<프로젝트 slug>/<패키지 id>/`에 선별한 파일만 두고 `files`에 상대 경로를 명시합니다. 이 디렉터리는 기본적으로 Git에서 제외되므로, 승인된 개별 파일만 명시적으로 추가합니다. 검토용 원본과 운영 설정은 저장소 밖에 둡니다.
2. 패키지에 `status: "approved"`, `version`, 공개일 `publishedOn`(`YYYY-MM-DD`)을 등록하고 프로젝트의 소스 상태를 `available`로 바꿉니다. 별도로 승인된 라이선스가 있으면 `license.id`와 `license.file`을 등록하고, 라이선스 파일을 배포 파일 목록에도 포함합니다. 라이선스 정보가 없으면 상세 페이지에 미지정으로 표시합니다. Feedback Studio처럼 여러 패키지가 있는 경우 각각 승인할 수 있습니다.
3. `steps`에 제목, 설명 문단, 해당 단계에서 복사할 파일명을 넣습니다. 승인된 공개 저장소가 있으면 패키지에 `repository`를 추가합니다. `singleFile`을 지정하면 해당 파일을 단독 다운로드할 수 있습니다.
4. `npm run build`를 실행합니다. 승인된 배포본에는 표준 `zip` 명령이 필요합니다. 파일별 코드 열람과 복사, ZIP 다운로드는 같은 파일 목록을 사용합니다. 텍스트 줄바꿈은 빌드에서 LF로 통일합니다.

패키지의 `version`은 NanoServiceLab에서 공개하는 파일 버전입니다. 처음에는 `"1.0"`으로 시작하고, 파일을 새로 공개할 때 해당 패키지의 버전과 공개일을 함께 갱신합니다. 예를 들어 첫 파일 업데이트는 `"1.1"`입니다. 버전은 상세 페이지의 Source Code와 ZIP 파일명에 사용합니다. `legacyDownloadVersion`은 이름만 바뀐 첫 공개본의 이전 다운로드 주소를 유지합니다. 해당 패키지의 파일을 처음 갱신할 때 이 필드를 제거합니다.

검토 중인 패키지에는 공개 상태와 안내 문구만 표시됩니다. Deadline의 비공개 데모는 아래처럼 검토 빌드에 연결합니다. 공개 배포본에서 데모를 열려면 승인된 Deadline 패키지에 `singleFile`과 `demo: true`를 설정합니다.

```sh
NSL_REVIEW=1 NSL_DEADLINE_DEMO=/absolute/path/to/index.html npm run build
npm run start
```

### Lab Notes 추가

`notes.json`에 `slug`, `title`, `type`, `summary`, `projects`, `sections`를 등록합니다. `type`은 글의 성격에 따라 기술 연구, 시장 조사, 업데이트 등으로 지정할 수 있습니다. `projects` 배열에 프로젝트 ID를 넣으면 글과 프로젝트 상세가 연결됩니다. 관련 프로젝트가 없는 글은 빈 배열을 사용합니다. `sections`에는 `heading`과 문자열 배열 `paragraphs`를 등록합니다. `date`(선택)가 있는 글을 최신순으로 표시하고 날짜가 없는 글은 파일 순서를 유지합니다.

Instagram 주소를 받으면 `site.json`의 `channels.instagram`에 등록할 수 있습니다.

## Cloudflare Pages 배포

공개 배포가 결정되면 Cloudflare Pages에서 다음 값을 사용합니다.

| 항목 | 값 |
| --- | --- |
| Node.js | 20 이상 |
| 빌드 명령 | `npm run build` |
| 빌드 출력 폴더 | `dist` |
| `SITE_URL` | 실제 공개 사이트의 HTTPS 주소 |

`SITE_URL`을 설정하면 페이지별 canonical, 절대 Open Graph URL, `sitemap.xml`과 검색 허용 `robots.txt`를 생성합니다. 공개 주소가 없는 빌드와 `NSL_NOINDEX=1` 빌드는 검색 색인 제외로 설정됩니다. Pages의 미리보기 환경에도 `NSL_NOINDEX=1`을 설정할 수 있습니다. 검토용 빌드의 접근 제어는 호스팅의 인증 설정으로 관리합니다.

파일 업로드 방식이라면 공개 주소를 넣어 로컬 빌드 후 `dist/`의 내용만 업로드합니다.

```sh
SITE_URL=https://your-domain.example npm run build
```

API 키를 사용할 일이 생기면 호스팅의 빌드 환경 변수로 관리하고, 생성된 HTML·JavaScript나 JSON에 포함되지 않도록 합니다.

## GitHub Pages 배포

`nwaveee/nanowave`의 [GitHub Pages](https://nwaveee.github.io/nanowave/)는 `main` 브랜치의 [.github/workflows/pages.yml](.github/workflows/pages.yml)로 빌드·배포합니다. 저장소의 **Settings → Pages → Source**에서 **GitHub Actions**를 선택하면 `main`에 변경 사항을 올릴 때 배포가 실행됩니다.

워크플로는 Pages 주소를 `SITE_URL`로 전달합니다. 주소에 `/nanowave` 같은 경로가 있으면 빌드 시 내부 링크, 이미지, 메타데이터와 사이트맵에 반영합니다. 로컬에서 작업할 때는 기본 실행 명령인 `npm run dev`를 사용합니다.

## 구현 범위

- **구현** — 정적 페이지 14개와 404, 프로젝트 8개, Lab Notes 2개, 조합 필터, 선택 링크 및 이미지, 반응형 레이아웃, SEO 및 Open Graph.
- **소스 아카이브** — Todo Flow, Inventory Flow, Feedback Studio, Deadline의 예시 데이터 화면과 소스 공개 상태를 표시합니다. 승인된 패키지에 설치 가이드, 코드 열람·복사와 다운로드가 표시됩니다.
- **공개 검토** — 라이선스와 Apps Script 배포·권한을 검증한 뒤 프로젝트별 배포본을 승인합니다.
- **향후 확장** — 빌드 단계에서 Notion API 또는 GitHub 릴리스 데이터를 연동하고, 공개할 프로젝트부터 실행·다운로드 링크를 등록합니다. 이후 피드백, 방문 통계 및 유료 기능을 필요에 따라 추가할 수 있습니다.

Space Grotesk는 SIL Open Font License로 배포됩니다. [라이선스](public/assets/fonts/OFL-Space-Grotesk.txt)
