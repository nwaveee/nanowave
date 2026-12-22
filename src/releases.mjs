import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify, TextDecoder } from 'node:util';

const run = promisify(execFile);
const safeSegment = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function verify(condition, context) {
  if (!condition) throw new Error(`Invalid source archive: ${context}`);
}

function verifyFile(name, context) {
  verify(typeof name === 'string' && name.split('/').every(part => safeSegment.test(part)), context);
}

function deadlineDemo(html, review) {
  verify(/<head>/i.test(html), 'Deadline / HTML head');
  const policy = 'default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'';
  const robots = review ? '<meta name="robots" content="noindex, nofollow">' : '';
  return {
    path: '/demos/deadline/',
    review,
    html: html.replace(/<head>/i, `<head>\n<meta http-equiv="Content-Security-Policy" content="${policy}">${robots}`)
      .replaceAll('exam-countdown.', 'nsl-deadline-demo.')
  };
}

export async function loadReleases(projects, root, review) {
  const releases = new Map();
  for (const project of projects) {
    const source = project.source;
    if (!source) continue;
    const packages = source.packages ?? [];
    verify(Array.isArray(packages) && new Set(packages.map(pack => pack.id)).size === packages.length, project.id);
    verify(['repository', 'review', 'available'].includes(source.status), project.id);
    const approved = [];
    for (const pack of packages) {
      const context = `${project.id} / ${pack.id}`;
      verify(typeof pack.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pack.id), context);
      verify(Array.isArray(pack.files) && new Set(pack.files).size === pack.files.length, context);
      for (const file of pack.files) verifyFile(file, context);
      for (const step of pack.steps ?? []) {
        verify((step.files ?? []).every(file => pack.files.includes(file)), `${context} / setup file`);
      }
      if (source.status !== 'available' || pack.status !== 'approved') continue;
      verify(safeSegment.test(pack.version ?? '') && pack.files.length > 0 && pack.steps?.length > 0, `${context} / version or setup`);
      const legacyVersion = pack.legacyDownloadVersion;
      verify(legacyVersion == null || (/^v\d+$/.test(legacyVersion) && legacyVersion !== pack.version), `${context} / legacy download version`);
      if (pack.license != null) {
        verify(typeof pack.license.id === 'string' && pack.license.id.trim()
          && pack.files.includes(pack.license.file), `${context} / license`);
      }
      if (pack.singleFile) verify(pack.files.includes(pack.singleFile), `${context} / standalone file`);

      const releaseRoot = fileURLToPath(new URL('release-assets/', root));
      const packageRoot = resolve(releaseRoot, project.slug, pack.id);
      verify(await realpath(packageRoot) === packageRoot, `${context} / package directory`);
      const files = [];
      for (const name of pack.files) {
        const sourceFile = resolve(packageRoot, name);
        const resolved = await realpath(sourceFile);
        verify(resolved === sourceFile && resolved.startsWith(packageRoot + sep), `${context} / file path`);
        const text = decoder.decode(await readFile(resolved)).replace(/\r\n?/g, '\n');
        verify(!text.includes('\0'), `${context} / text file type`);
        files.push({ name, text });
      }
      const downloadBase = `/downloads/${project.slug}/${pack.id}`;
      const downloadPath = `${downloadBase}-${pack.version}`;
      const legacyDownloadPath = legacyVersion ? `${downloadBase}-${legacyVersion}` : null;
      approved.push({ ...pack, files, downloadPath, legacyDownloadPath });
    }
    verify(source.status !== 'available' || approved.length > 0, `${project.id} / approved source package`);
    let demo = null;
    if (project.slug === 'deadline') {
      const standalone = approved.find(pack => pack.demo === true && pack.singleFile);
      if (standalone) {
        demo = deadlineDemo(standalone.files.find(file => file.name === standalone.singleFile).text, review);
      } else if (review && process.env.NSL_DEADLINE_DEMO) {
        demo = deadlineDemo(await readFile(process.env.NSL_DEADLINE_DEMO, 'utf8'), true);
      }
    }
    releases.set(project.id, { ...source, approved, demo });
  }
  return releases;
}

export async function writeReleases(releases, dist) {
  for (const release of releases.values()) {
    for (const pack of release.approved) {
      const archive = fileURLToPath(new URL(`.${pack.downloadPath}.zip`, dist));
      const stage = await mkdtemp(join(tmpdir(), 'nsl-release-'));
      try {
        await mkdir(dirname(archive), { recursive: true });
        for (const file of pack.files) {
          const target = join(stage, file.name);
          await mkdir(dirname(target), { recursive: true });
          await writeFile(target, file.text);
        }
        await run('zip', ['-q', '-X', archive, ...pack.files.map(file => `./${file.name}`)], { cwd: stage });
        if (pack.singleFile) {
          const file = pack.files.find(item => item.name === pack.singleFile);
          await writeFile(new URL(`.${pack.downloadPath}.txt`, dist), file.text);
        }
        if (pack.legacyDownloadPath) {
          for (const extension of pack.singleFile ? ['zip', 'txt'] : ['zip']) {
            await copyFile(
              new URL(`.${pack.downloadPath}.${extension}`, dist),
              new URL(`.${pack.legacyDownloadPath}.${extension}`, dist)
            );
          }
        }
      } finally {
        await rm(stage, { recursive: true, force: true });
      }
    }
    if (release.demo) {
      const directory = new URL(`.${release.demo.path}`, dist);
      await mkdir(directory, { recursive: true });
      await writeFile(new URL('index.html', directory), release.demo.html);
    }
  }
}
