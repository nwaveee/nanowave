import { sitePath, siteUrl } from './site-url.mjs';

export const categories = [
  'Web Apps', 'Automation', 'AI Tools', 'Productivity', 'Education', 'Templates', 'Experiments'
];

export const statuses = {
  'Released': { label: '외부 공개', style: 'released' },
  'In Use': { label: '개인·내부 실사용', style: 'in-use' },
  'Prototype': { label: '프로토타입 구현', style: 'prototype' },
  'In Development': { label: '개발 중', style: 'development' },
  'Idea': { label: '아이디어 단계', style: 'idea' },
  'Archived': { label: '개발 종료', style: 'archived' }
};

const arrows = { right: '→', diagonal: '↗', left: '←', down: '↓' };
const notePath = note => sitePath(`/lab-notes/${note.slug}/`);
const projectPath = project => sitePath(`/projects/${project.slug}/`);
const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => escapeMap[char]);
const arrow = direction => `<span class="arrow" aria-hidden="true">${arrows[direction]}</span>`;
const brand = site => `<a class="brand" href="${sitePath('/')}" aria-label="${esc(site.name)} 홈">
  <img src="${sitePath('/assets/favicon.svg')}" alt="" width="32" height="32"><span>${esc(site.name)}</span>
</a>`;
const outbound = (href, label, css = 'text-link') =>
  `<a class="${css}" href="${esc(sitePath(href))}">${esc(label)} ${arrow('diagonal')}</a>`;

function statusBadge(status) {
  const { style, label } = statuses[status];
  return `<span class="status status--${style}" title="${label}"><span class="status-dot" aria-hidden="true"></span>${status}</span>`;
}

function sectionHeading(id, title, side = '') {
  return `<div class="section-heading"><h2 id="${id}">${title}</h2>${side}</div>`;
}

export function layout(site, { title, description, path, tab, body, noindex, image, sourceCopy }) {
  const pageTitle = title ? `${title} · ${site.name}` : `${site.name} — ${site.tagline.join(' ')}`;
  const nav = [['Projects', '/projects/'], ['Lab Notes', '/lab-notes/'], ['About', '/about/']]
    .map(([label, href]) =>
      `<a href="${sitePath(href)}"${tab === label ? ` aria-current="${path === href ? 'page' : 'true'}"` : ''}>${label}</a>`
    ).join('');
  const channelLinks = Object.entries({ github: 'GitHub', instagram: 'Instagram' })
    .filter(([key]) => site.channels[key])
    .map(([key, label]) => outbound(site.channels[key], label))
    .join('');
  const socialImage = image ?? { src: '/assets/open-graph.jpg', alt: site.tagline.join(' '), width: 1200, height: 630 };

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#191b18">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(description || site.description)}">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">' : ''}
  ${siteUrl && path ? `<link rel="canonical" href="${esc(siteUrl + path)}"><meta property="og:url" content="${esc(siteUrl + path)}">` : ''}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:title" content="${esc(pageTitle)}">
  <meta property="og:description" content="${esc(description || site.description)}">
  <meta property="og:image" content="${esc(siteUrl + socialImage.src)}">
  <meta property="og:image:alt" content="${esc(socialImage.alt)}">
  <meta property="og:image:width" content="${socialImage.width}">
  <meta property="og:image:height" content="${socialImage.height}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${sitePath('/assets/favicon.svg')}" type="image/svg+xml">
  <link rel="stylesheet" href="${sitePath('/assets/site.css')}">
  ${tab === 'Projects' && path === '/projects/' ? `<script defer src="${sitePath('/assets/filters.js')}"></script>` : ''}
  ${sourceCopy ? `<script defer src="${sitePath('/assets/source-copy.js')}"></script>` : ''}
</head>
<body>
  <a class="skip" href="#main">본문 바로 가기</a>
  <header class="site-header">
    <div class="wrap header-inner">
      ${brand(site)}
      <nav class="site-nav" aria-label="주 메뉴">${nav}</nav>
      ${site.channels.github ? outbound(site.channels.github, 'GitHub', 'header-github') : ''}
    </div>
  </header>
  <main id="main" tabindex="-1">${body}</main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div class="footer-brand">${brand(site)}<span class="mono">${esc(site.type)}</span></div>
      <nav class="footer-links" aria-label="하단 메뉴"><a href="${sitePath('/about/')}">About</a>${channelLinks}</nav>
    </div>
  </footer>
</body>
</html>`;
}

function wave() {
  return `<figure class="signal" aria-label="연구소 브랜드 그래픽. 격자 위에 겹쳐진 라임색 파형">
    <div class="signal-plot">
      <img src="${sitePath('/assets/signal-study.webp')}" width="1332" height="812" alt="" fetchpriority="high">
      <span class="plot-corner top-left"></span><span class="plot-corner top-right"></span>
      <span class="plot-corner bottom-left"></span><span class="plot-corner bottom-right"></span>
      <span class="signal-axis mono" aria-hidden="true">AMPLITUDE</span>
    </div>
    <figcaption class="signal-caption mono"><span><i></i> SIGNAL STUDY</span><span>TIME ${arrow('right')}</span></figcaption>
  </figure>`;
}

const sourceLabels = {
  'available': '소스코드 공개',
  'repository': '저장소 공개',
  'review': '소스 공개 검토 중'
};

function sourceBadge(project) {
  const status = project.source?.status;
  return status ? `<span class="source-badge source-badge--${status}">${sourceLabels[status]}</span>` : '';
}

function versionLabel(project) {
  return project.deploymentVersion
    ? `<span class="version-label mono">v${esc(project.deploymentVersion)}</span>`
    : '';
}

function screenshot(image, priority = false) {
  return `<img src="${esc(sitePath(image.src))}" alt="${esc(image.alt)}" width="${image.width}" height="${image.height}"${priority ? '' : ' loading="lazy"'}>`;
}

function thumbnail(project, priority = false) {
  const image = project.screenshots?.desktop ?? project.image;
  if (!image) return '';
  return `<figure class="project-thumbnail">${screenshot(image, priority)}${project.screenshots ? '<figcaption>예시 데이터</figcaption>' : ''}</figure>`;
}

function projectPreview(project, release) {
  const screenshots = project.screenshots;
  const image = project.image;
  const gallery = screenshots ? `<p class="preview-caption">${project.deploymentVersion ? `운영 v${esc(project.deploymentVersion)} 코드를 로컬에서 실행한 예시 화면입니다.` : '프로그램을 로컬에서 실행해 촬영한 예시 데이터 화면입니다.'}</p>
    <div class="preview-gallery">
      ${[['desktop', 'PC'], ['mobile', '모바일']].map(([device, label]) => {
        const view = screenshots[device];
        return `<figure>
          <a href="${esc(sitePath(view.src))}" aria-label="${label} 화면 크게 보기">${screenshot(view)}</a>
          <figcaption>${label}${view.caption ? ' · ' + esc(view.caption) : ''}</figcaption>
        </figure>`;
      }).join('')}
    </div>` : image ? `<figure class="project-image">${screenshot(image)}</figure>` : '<p>등록된 서비스 화면이 없습니다.</p>';
  const demo = release?.demo
    ? `<div class="demo-link"><a href="${sitePath(release.demo.path)}" class="button">Deadline 체험 ${arrow('diagonal')}</a>
       <span>${release.demo.review ? '검토용 데모 · ' : ''}입력 내용은 이 브라우저에만 저장됩니다.</span></div>`
    : '';
  return `<section class="body-section" id="preview"><h2>Preview</h2>${gallery}${demo}</section>`;
}

function projectCard(project, archived = false) {
  return `<article class="project-card ${archived ? 'project-card--filterable' : ''}"${archived
    ? ` data-categories="${esc(project.categories.join('|'))}" data-status="${project.status}"`
    : ''}>
    <a class="project-card-link" href="${projectPath(project)}">
      ${thumbnail(project)}
      <div class="card-meta"><span class="mono project-id">${project.id}</span>${statusBadge(project.status)}${versionLabel(project)}</div>
      <h3>${esc(project.name)}</h3>
      <p>${esc(project.summary)}</p>
      <div class="card-bottom"><span class="mono">${esc(project.categories.filter(category => category !== 'Experiments').join(' / ') || 'Experiments')}</span>${arrow('diagonal')}</div>
      ${sourceBadge(project)}
    </a>
  </article>`;
}

function noteRow(note) {
  return `<li><a href="${notePath(note)}" class="note-row">
    <span class="note-type">${esc(note.type)}</span>
    <span class="note-cell"><strong>${esc(note.title)}</strong><span>${esc(note.summary)}</span></span>
    <span class="note-date mono">${note.date ? `<time datetime="${note.date}">${note.date.replaceAll('-', '.')}</time>` : esc(note.projects[0] ?? '')}</span>
    ${arrow('diagonal')}
  </a></li>`;
}

function heroShowcase(projects) {
  const previews = projects.filter(project => project.screenshots?.desktop).slice(0, 2);
  if (!previews.length) return wave();
  return `<div class="hero-stage">
    <div class="hero-signal" aria-hidden="true"></div>
    ${previews.map((project, index) => `<a class="hero-window${index ? ' hero-window--secondary' : ''}" href="${projectPath(project)}">
      <span class="window-title"><strong>${esc(project.name)}</strong>${versionLabel(project)}</span>
      ${screenshot(project.screenshots.desktop, true)}
    </a>`).join('')}
    <span class="stage-caption mono">예시 데이터 화면</span>
  </div>`;
}

function showcaseCard(project) {
  return `<article class="showcase-card">
    <a class="showcase-link" href="${projectPath(project)}">
      ${thumbnail(project)}
      <div class="showcase-copy">
        <div class="card-meta">${versionLabel(project)}${statusBadge(project.status)}</div>
        <h3>${esc(project.name)}</h3>
        <p>${esc(project.summary)}</p>
        <span class="showcase-arrow" aria-hidden="true">${arrow('diagonal')}</span>
      </div>
    </a>
  </article>`;
}

export function home(site, projects, notes) {
  const featured = site.featuredProjects.map(id => projects.find(project => project.id === id));
  const selected = site.homeProjects.map(id => projects.find(project => project.id === id));
  return `<section class="hero" aria-labelledby="home-title">
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <p class="eyebrow mono"><span></span>${esc(site.type)}</p>
        <h1 id="home-title">${esc(site.tagline[0])}<br><em>${esc(site.tagline[1])}</em></h1>
        <p class="hero-intro">하루의 일을 정리하고, 마감까지 남은 시간을 확인하세요. 직접 만들어 쓰는 도구와 개발 기록을 모았습니다.</p>
        <div class="hero-actions">
          <a class="button button--lime" href="${sitePath('/projects/')}">프로젝트 둘러보기 ${arrow('right')}</a>
          <a class="hero-notes" href="${sitePath('/lab-notes/')}">Lab Notes ${arrow('diagonal')}</a>
        </div>
      </div>
      ${heroShowcase(featured)}
    </div>
  </section>
  <section class="wrap home-projects" aria-labelledby="selected-title">
    ${sectionHeading('selected-title', 'Selected Projects', `<a class="text-link section-link" href="${sitePath('/projects/')}">전체 프로젝트 ${arrow('diagonal')}</a>`)}
    <div class="showcase-grid">${featured.map(showcaseCard).join('')}</div>
    <div class="home-project-grid">${selected.map(project => projectCard(project)).join('')}</div>
  </section>
  <section class="home-notes" aria-labelledby="latest-title">
    <div class="wrap">
      ${sectionHeading('latest-title', 'Lab Notes', `<a class="text-link section-link" href="${sitePath('/lab-notes/')}">모든 기록 ${arrow('diagonal')}</a>`)}
      <ul class="note-list">${notes.slice(0, 3).map(noteRow).join('')}</ul>
    </div>
  </section>
  <section class="home-about">
    <div class="wrap home-about-inner">
      <h2>About the Lab</h2>
      <div><p>나노서비스랩은 일상과 학습, 업무에 쓰이는 도구를 만드는 1인 연구소입니다. 직접 사용하며 개선한 도구와 그 과정에서 얻은 것을 기록합니다.</p>
      <a href="${sitePath('/about/')}" class="text-link">연구소 소개 ${arrow('right')}</a></div>
    </div>
  </section>`;
}

function pageIntro(title, description, extras = '') {
  return `<section class="page-hero"><div class="wrap page-hero-inner">
    <h1>${esc(title)}</h1><p>${esc(description)}</p>${extras}
  </div></section>`;
}

export function archive(projects) {
  const rank = Object.keys(statuses);
  const order = [...projects].sort((first, second) =>
    rank.indexOf(first.status) - rank.indexOf(second.status) || first.id.localeCompare(second.id, 'en')
  );
  const active = order.filter(project => project.status !== 'Idea');
  const experiments = order.filter(project => project.status === 'Idea');
  const categoryButtons = categories.map(category => `<button type="button" data-category="${category}" aria-pressed="false">${category}</button>`).join('');
  const statusOptions = rank.map(status => `<option value="${status}">${status} · ${statuses[status].label}</option>`).join('');

  return `${pageIntro('Projects', '직접 만들고 사용하는 도구부터 다음에 실험할 아이디어까지 살펴볼 수 있습니다.')}
  <section class="wrap archive" aria-labelledby="archive-title">
    <h2 class="sr-only" id="archive-title">프로젝트 목록</h2>
    <div class="filters" hidden>
      <div class="filter-categories" role="group" aria-label="카테고리">
        <button type="button" data-category="" aria-pressed="true">All</button>${categoryButtons}
      </div>
      <label class="filter-state"><span class="sr-only">개발 상태</span>
        <select id="status-filter"><option value="">모든 상태</option>${statusOptions}</select>
      </label>
    </div>
    <p class="results-count" id="results-count" role="status" aria-live="polite">프로젝트 ${projects.length}개</p>
    <div class="archive-group" data-project-group>
      <div class="archive-grid">${active.map(project => projectCard(project, true)).join('')}</div>
    </div>
    <section class="archive-group experiments" data-project-group aria-labelledby="experiments-title">
      ${sectionHeading('experiments-title', 'Experiments')}
      <p class="experiments-intro">아직 구현 전인 아이디어를 모았습니다.</p>
      <div class="archive-grid">${experiments.map(project => projectCard(project, true)).join('')}</div>
    </section>
    <div class="empty-state" id="empty-state" hidden>
      <p>이 조건에 해당하는 프로젝트가 없습니다.</p>
      <button type="button" id="reset-filters" class="button">필터 초기화</button>
    </div>
  </section>`;
}

function relatedProjects(ids, projects) {
  const related = ids.map(id => projects.find(project => project.id === id));
  if (!related.length) return '';
  return `<section class="body-section">
    <h2>관련 프로젝트</h2>
    <ul class="related-list">${related.map(project => `<li><a href="${projectPath(project)}"><span class="mono">${project.id}</span>${esc(project.name)}${arrow('right')}</a></li>`).join('')}</ul>
  </section>`;
}

function timeline(updates) {
  return `<section class="body-section" id="changelog">
    <h2>Changelog</h2>
    ${updates?.length ? `<ol class="timeline">${updates.map(update => `<li>
      ${update.date ? `<time class="mono" datetime="${update.date}">${update.date}</time>` : ''}
      ${update.version ? `<span class="timeline-version mono">${esc(update.version)}</span>` : ''}
      <strong>${esc(update.title)}</strong>${update.description ? `<p>${esc(update.description)}</p>` : ''}
    </li>`).join('')}</ol>` : '<p>등록된 업데이트 기록이 없습니다.</p>'}
  </section>`;
}

function sourceId(pack, index) {
  return `file-${pack.id}-${index + 1}`;
}

function copyButton(pack, index) {
  const name = pack.files[index].name;
  return `<button type="button" class="button copy-button" data-copy-source="${sourceId(pack, index)}" data-filename="${esc(name)}" aria-label="${esc(name)} 전체 코드 복사">전체 복사</button>`;
}

function setupGuide(release) {
  const guides = release?.approved ?? [];
  const message = release?.setupMessage || '등록된 설치 가이드가 없습니다.';
  return `<section class="body-section" id="setup"><h2>Setup Guide</h2>
    ${guides.length ? guides.map(pack => `<section class="setup-package">
      <h3>${esc(pack.title)}</h3>
      <ol class="setup-steps">${pack.steps.map(step => `<li>
        <h4>${esc(step.title)}</h4>
        ${step.paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}
        ${step.files?.length ? `<div class="setup-files">${step.files.map(name => {
          const index = pack.files.findIndex(file => file.name === name);
          return `<div><a class="mono" href="#${sourceId(pack, index)}-panel">${esc(name)}</a>${copyButton(pack, index)}</div>`;
        }).join('')}</div>` : ''}
      </li>`).join('')}</ol>
    </section>`).join('') : `<p>${esc(message)}</p>`}
  </section>`;
}

function sourceCode(project, release) {
  const packages = release?.approved ?? [];
  const pending = (release?.packages ?? []).filter(pack => !packages.some(approved => approved.id === pack.id));
  const repository = release?.status === 'repository' ? project.links?.github : null;
  return `<section class="body-section" id="source"><h2>Source Code</h2>
    ${!packages.length ? `<p>${esc(release?.summary || '등록된 소스코드 배포본이 없습니다.')}</p>` : ''}
    ${repository ? `<div class="source-actions">${outbound(repository, 'GitHub 소스코드 보기', 'button')}</div>` : ''}
    ${packages.map(pack => `<section class="source-package">
      <h3>${esc(pack.title)} <span class="version mono">${esc(pack.version)}</span></h3>
      <p class="source-license">라이선스 ${esc(pack.license.id)}</p>
      <div class="source-actions">
        <a class="button button--dark" href="${sitePath(pack.downloadPath + '.zip')}" download>전체 소스코드 다운로드 ${arrow('down')}</a>
        ${pack.singleFile ? `<a class="button" href="${sitePath(pack.downloadPath + '.txt')}" download="${esc(pack.singleFile.split('/').at(-1))}">HTML 파일 다운로드 ${arrow('down')}</a>` : ''}
        ${pack.repository ? outbound(pack.repository, 'GitHub 소스코드 보기', 'button') : ''}
      </div>
      ${pack.files.map((file, index) => `<div class="source-file" id="${sourceId(pack, index)}-panel">
        <details>
          <summary class="mono">${esc(file.name)}</summary>
          <pre tabindex="0" aria-label="${esc(file.name)} 소스코드"><code id="${sourceId(pack, index)}">${esc(file.text)}</code></pre>
        </details>
        ${copyButton(pack, index)}
      </div>`).join('')}
    </section>`).join('')}
    ${pending.length ? `<ul class="review-packages">${pending.map(pack =>
      `<li><strong>${esc(pack.title)}</strong><span>${esc(pack.reviewNote || '공개 검토 중')}</span></li>`
    ).join('')}</ul><p class="source-license pending-license">배포 라이선스 검토 중</p>` : ''}
    ${packages.length ? '<p class="sr-only" id="copy-status" role="status" aria-live="polite"></p>' : ''}
  </section>`;
}

export function projectDetail(project, notes, release) {
  const actions = Object.entries({ launch: '웹서비스 실행', sale: '상품 페이지' })
    .filter(([key]) => project.links?.[key])
    .map(([key, label]) => outbound(project.links[key], label, key === 'launch' ? 'button button--lime' : 'button'))
    .join('');
  const sections = [
    ['overview','Overview'], ['preview','Preview'], ['features','Features'],
    ['setup','Setup Guide'], ['source','Source Code'], ['changelog','Changelog']
  ];
  const related = notes.filter(note => note.projects.includes(project.id));
  return `<div class="page-hero detail-hero"><div class="wrap page-hero-inner">
    <a class="back-link" href="${sitePath('/projects/')}">${arrow('left')} 프로젝트 목록</a>
    <div class="detail-topline"><span class="mono">${project.id}</span>${statusBadge(project.status)}${versionLabel(project)}${sourceBadge(project)}${project.statusNote ? `<span class="status-note">${esc(project.statusNote)}</span>` : ''}</div>
    <h1>${esc(project.name)}</h1><p>${esc(project.summary)}</p>
    ${actions ? `<div class="detail-actions">${actions}</div>` : ''}
  </div></div>
  <div class="detail-nav">
    <nav class="wrap" aria-label="프로젝트 상세 목차">${sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('')}</nav>
  </div>
  <div class="wrap detail-layout">
    <div class="detail-main">
      <section class="body-section" id="overview"><h2>Overview</h2><p>${esc(project.background)}</p>
        ${project.storage?.length ? `<dl class="storage-notes">${project.storage.map(({ label, text }) => `<div><dt>${esc(label)}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl>` : ''}
      </section>
      ${projectPreview(project, release)}
      <section class="body-section" id="features"><h2>Features</h2>
        ${[[project.features, '주요 기능'], [project.directions, '개발 방향']].filter(([items]) => items?.length)
          .map(([items, title]) => `<h3>${title}</h3><ul class="feature-list">${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`).join('')}
      </section>
      ${setupGuide(release)}
      ${sourceCode(project, release)}
      ${timeline(project.updates)}
      ${related.length ? `<section class="body-section"><h2>관련 개발 기록</h2><ul class="related-list">${related.map(note =>
        `<li><a href="${notePath(note)}">${esc(note.title)}${arrow('right')}</a></li>`
      ).join('')}</ul></section>` : ''}
    </div>
    <aside class="project-facts" aria-label="프로젝트 정보">
      <h2>프로젝트 정보</h2>
      <dl>
        <dt>개발 상태</dt><dd>${statusBadge(project.status)}<span class="fact-hint">${statuses[project.status].label}</span></dd>
        <dt>소스 공개 상태</dt><dd>${sourceBadge(project) || '<span class="fact-hint">미등록</span>'}</dd>
        <dt>카테고리</dt><dd class="fact-tags">${project.categories.map(item => `<a href="${sitePath('/projects/')}?category=${encodeURIComponent(item)}">${esc(item)}</a>`).join('')}</dd>
        ${project.stack?.length ? `<dt>기술 스택</dt><dd class="fact-tags">${project.stack.map(item => `<span>${esc(item)}</span>`).join('')}</dd>` : ''}
      </dl>
    </aside>
  </div>`;
}

export function labNotes(notes) {
  return `${pageIntro('Lab Notes', '개발 일지, 기술 연구, 그리고 직접 사용하며 알게 된 것을 기록합니다.')}
  <section class="wrap notes-index" aria-label="개발 및 연구 기록"><ul class="note-list">${notes.map(noteRow).join('')}</ul></section>`;
}

export function noteDetail(note, projects) {
  return `<article>
    <header class="page-hero detail-hero"><div class="wrap page-hero-inner">
      <a class="back-link" href="${sitePath('/lab-notes/')}">${arrow('left')} Lab Notes</a>
      <div class="detail-topline"><span class="note-type">${esc(note.type)}</span>
      ${note.date ? `<time class="mono" datetime="${note.date}">${note.date}</time>` : ''}</div>
      <h1>${esc(note.title)}</h1><p>${esc(note.summary)}</p>
    </div></header>
    <div class="wrap prose-wrap">
      ${note.sections.map(section => `<section class="body-section"><h2>${esc(section.heading)}</h2>
        ${section.paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}</section>`).join('')}
      ${relatedProjects(note.projects, projects)}
    </div>
  </article>`;
}

export function about(site) {
  return `${pageIntro('About', 'NanoServiceLab · 나노서비스랩')}
  <div class="wrap prose-wrap about-content">
    <section class="body-section">
      <h2>작은 불편에서 시작합니다</h2>
      <p>나노서비스랩은 개인이 운영하는 독립 디지털 연구소입니다. 일상생활, 학습, 업무에서 반복적으로 마주치는 작은 불편을 관찰하고, 필요한 도구를 직접 만듭니다.</p>
      <p>Python, Google Apps Script, Notion API, 웹 기술과 AI 등 문제에 맞는 기술을 선택합니다. 기존 서비스와 시장을 살펴보고, 직접 사용하면서 기능과 작업 흐름을 개선합니다.</p>
    </section>
    <section class="body-section">
      <h2>만든 도구와 과정을 기록합니다</h2>
      <p>Projects에는 실제로 쓰는 도구와 프로토타입, 앞으로 실험할 아이디어를 정리합니다. Lab Notes에는 기술 조사, 시행착오, 사용하면서 발견한 점을 남깁니다. 추후 일부 결과물은 상품으로 공개할 수 있습니다.</p>
      <p>직접 설치해 사용할 수 있도록 공개한 도구의 소스코드와 설치 방법을 정리합니다. Google 등 외부 서비스의 기능과 사용 한도는 각 제공자의 정책을 따릅니다. 현재 외주, 주문 제작, 유료 기술지원은 제공하지 않습니다.</p>
    </section>
    <div class="about-actions">
      <a class="button button--dark" href="${sitePath('/projects/')}">프로젝트 ${arrow('right')}</a>
      ${site.channels.github ? outbound(site.channels.github, 'GitHub', 'button') : ''}
      ${site.channels.instagram ? outbound(site.channels.instagram, 'Instagram', 'button') : ''}
    </div>
  </div>`;
}

export function notFound() {
  return `${pageIntro('페이지를 찾을 수 없습니다', '주소가 변경되었거나 페이지가 삭제되었을 수 있습니다.',
    `<div class="about-actions"><a class="button button--lime" href="${sitePath('/')}">홈으로 ${arrow('right')}</a>
    <a class="button button--outline" href="${sitePath('/projects/')}">프로젝트 목록 ${arrow('right')}</a></div>`
  )}`;
}
