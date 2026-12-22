import { access, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import {
  about, archive, categories, esc, home, labNotes, layout, noteDetail,
  notFound, projectDetail, statuses
} from './templates.mjs';
import { siteUrl } from './site-url.mjs';
import { loadReleases, writeReleases } from './releases.mjs';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const load = async file => JSON.parse(await readFile(new URL(`content/${file}.json`, root), 'utf8'));
const [site, projects, notes, sources] = await Promise.all(['site', 'projects', 'notes', 'sources'].map(load));

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const idPattern = /^NSL-\d{3,}$/;
const review = process.env.NSL_REVIEW === '1';
const noindex = review || !siteUrl || process.env.NSL_NOINDEX === '1';

function requireField(condition, message) {
  if (!condition) throw new Error(message);
}

function validLink(href, local = false) {
  if (typeof href !== 'string') return false;
  if (local && /^\/(?!\/)[a-zA-Z0-9/_%.~?=&-]*$/.test(href)) return true;
  if (!URL.canParse(href)) return false;
  const url = new URL(href);
  const hostedScript = url.hostname === 'script.googleusercontent.com'
    || (url.hostname === 'script.google.com' && /\/macros\/(?:[^/]+\/)*s(?:\/|$)/.test(url.pathname));
  return url.protocol === 'https:' && !hostedScript;
}

const ids = new Set(projects.map(project => project.id));
requireField(!review || !siteUrl, 'The private review build cannot use a public SITE_URL.');
requireField(ids.size === projects.length, 'Duplicate project ID.');
requireField(new Set(projects.map(project => project.slug)).size === projects.length, 'Duplicate project slug.');
requireField(new Set(notes.map(note => note.slug)).size === notes.length, 'Duplicate note slug.');
site.featuredProjects ??= [site.featuredProject];
requireField(Array.isArray(site.featuredProjects) && site.featuredProjects.length > 0, 'At least one featured project is required.');
for (const id of [...site.featuredProjects, ...site.homeProjects]) {
  requireField(ids.has(id), `Unknown home project: ${id}`);
}

for (const [channel, href] of Object.entries(site.channels)) {
  requireField(validLink(href), `Invalid channel link for ${channel}`);
}

for (const project of projects) {
  const { id, slug, status, image, updates } = project;
  project.source = sources[id];
  requireField(typeof slug === 'string' && slugPattern.test(slug) && idPattern.test(id), `Invalid project ID or slug: ${id}`);
  requireField(Object.hasOwn(statuses, status), `Unknown status for ${id}: ${status}`);
  requireField(project.categories.length && project.categories.every(category => categories.includes(category)), `Invalid categories for ${id}`);
  requireField(status !== 'Idea' || project.categories.includes('Experiments'), `Ideas need the Experiments category: ${id}`);
  for (const update of updates ?? []) {
    requireField(!update.date || datePattern.test(update.date), `Invalid update date for ${id}`);
  }
  for (const href of Object.values(project.links ?? {})) {
    requireField(!href || validLink(href, true), `Invalid project link for ${id}`);
  }
  const screenshots = Object.values(project.screenshots ?? {});
  requireField(!screenshots.length || (project.screenshots.desktop && project.screenshots.mobile && screenshots.length === 2), `Missing PC or mobile preview for ${id}`);
  for (const asset of [image, ...screenshots].filter(Boolean)) {
    requireField(
      /^\/assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(asset.src)
        && asset.alt && Number.isInteger(asset.width) && asset.width > 0
        && Number.isInteger(asset.height) && asset.height > 0,
      `Invalid image for ${id}`
    );
    await access(new URL(`public${asset.src}`, root));
  }
  for (const pack of project.source?.packages ?? []) {
    requireField(!pack.repository || validLink(pack.repository), `Invalid source repository for ${id}`);
  }
}
requireField(Object.keys(sources).every(id => ids.has(id)), 'Source record has an unknown project ID.');
for (const note of notes) {
  requireField(typeof note.slug === 'string' && slugPattern.test(note.slug), `Invalid note slug: ${note.slug}`);
  requireField(!note.date || datePattern.test(note.date), `Invalid date for ${note.slug}`);
  requireField(note.projects.every(id => ids.has(id)), `Unknown project in ${note.slug}`);
}

notes.sort((first, second) => (second.date ?? '').localeCompare(first.date ?? ''));
const releases = await loadReleases(projects, root, review);

const pages = [
  { path: '/', body: home(site, projects, notes) },
  { path: '/projects/', title: 'Projects', description: '나노서비스랩의 웹앱, 자동화, 학습 도구와 실험 프로젝트를 살펴보세요.', tab: 'Projects', body: archive(projects) },
  { path: '/lab-notes/', title: 'Lab Notes', description: '나노서비스랩의 개발 일지, 기술 연구, 실사용 기록을 모았습니다.', tab: 'Lab Notes', body: labNotes(notes) },
  { path: '/about/', title: 'About', description: '독립 디지털 연구소 나노서비스랩의 목적과 운영 방향을 소개합니다.', tab: 'About', body: about(site) },
  ...projects.map(project => ({
    path: `/projects/${project.slug}/`, title: project.name, description: project.summary, tab: 'Projects',
    image: project.screenshots?.desktop ?? project.image,
    sourceCopy: Boolean(releases.get(project.id)?.approved.length),
    body: projectDetail(project, notes, releases.get(project.id))
  })),
  ...notes.map(note => ({
    path: `/lab-notes/${note.slug}/`, title: note.title, description: note.summary, tab: 'Lab Notes',
    body: noteDetail(note, projects)
  }))
];

await rm(dist, { recursive: true, force: true });
await cp(new URL('public/', root), dist, { recursive: true });
await writeReleases(releases, dist);

await Promise.all(pages.map(async page => {
  const directory = new URL(`.${page.path}`, dist);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), layout(site, { ...page, noindex }));
}));
await writeFile(new URL('404.html', dist), layout(site, { title: '페이지를 찾을 수 없습니다', noindex: true, body: notFound() }));

if (noindex) {
  await writeFile(new URL('robots.txt', dist), 'User-agent: *\nDisallow: /\n');
} else {
  await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  const entries = pages.map(page => `  <url><loc>${esc(siteUrl + page.path)}</loc></url>`).join('\n');
  await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
}

console.log(`Built ${pages.length} pages and a 404 page in dist/.`);
