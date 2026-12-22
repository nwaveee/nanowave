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
| `updates` | 최신순으로 `title`과 선택 항목 `description`, `date`를 등록. 날짜 형식은 `YYYY-MM-DD` |
| `image` | `public/assets/` 아래 이미지 파일을 두고 `src`, `alt`, 실제 `width`, `height` 등록. 예: `/assets/projects/todo-flow.png` |
| `links` | `launch` 웹서비스, `github` 저장소, `download` 다운로드, `sale` 상품 페이지. HTTPS 주소 또는 사이트 내부 절대 경로 사용 |

등록된 이미지와 링크만 화면에 표시합니다. 대표 프로젝트 Todo Flow에는 초기 자료를 바탕으로 만든 기능 구성도가 있으며 `image`를 등록하면 해당 이미지가 우선 표시됩니다. 공개용 이미지에는 계정, 학생, 조직 내부 정보가 제거된 파일을 사용합니다. `public/`에 두는 파일은 배포 시 접근할 수 있습니다.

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
- **자료 확보 후 추가** — 실제 프로젝트 화면, 웹앱 실행 및 저장소 주소, 다운로드 파일, 상품 페이지와 Instagram 주소.
- **향후 확장** — 빌드 단계에서 Notion API 또는 GitHub 릴리스 데이터를 연동하고, 공개할 프로젝트부터 실행·다운로드 링크를 등록합니다. 이후 피드백, 방문 통계 및 유료 기능을 필요에 따라 추가할 수 있습니다.

Space Grotesk는 SIL Open Font License로 배포됩니다. [라이선스](public/assets/fonts/OFL-Space-Grotesk.txt)
