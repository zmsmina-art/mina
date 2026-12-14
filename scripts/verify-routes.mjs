/**
 * With Next running: node scripts/verify-routes.mjs [baseURL] [previous project root]
 * Set SITEMAP_FILE to a saved production sitemap.xml to run offline.
 * Only the public sitemap is fetched remotely. External destinations are compared as URLs.
 */
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const { parse } = createRequire(import.meta.url)('next/dist/compiled/node-html-parser');
const [, , base = 'http://localhost:3038', previous] = process.argv;
const origin = new URL(base).origin;
const production = 'https://minamankarious.com';
const errors = new Set();
const pages = new Map();
const extra = new Set(['/feed.xml', '/robots.txt', '/sitemap-images.xml']);
const outbound = new Set();

async function request(url) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(60000) });
  if (response.status !== 200) throw new Error(`${url} returned ${response.status}`);
  return response;
}

function sitemap(xml) {
  const paths = new Set();
  for (const loc of parse(xml).querySelectorAll('loc')) {
    const url = new URL(loc.text);
    if (url.origin !== production || paths.has(url.pathname)) errors.add(`Unexpected sitemap entry ${url}`);
    paths.add(url.pathname);
  }
  if (!paths.has('/')) throw new Error('Missing sitemap root');
  return paths;
}

function destination(href, route) {
  const url = new URL(href, origin + route);
  if (url.origin !== origin && url.origin !== production) return url.href;
  return (url.pathname.replace(/\/$/, '') || '/') + url.search + url.hash;
}

function links(doc, route) {
  return new Set(doc.querySelectorAll('a[href]').map(a => destination(a.getAttribute('href'), route)));
}

const live = sitemap(process.env.SITEMAP_FILE
  ? await readFile(process.env.SITEMAP_FILE, 'utf8')
  : await (await request(production + '/sitemap.xml')).text());
const current = sitemap(await (await request(origin + '/sitemap.xml')).text());
for (const route of live) if (!current.has(route)) errors.add(`Missing from sitemap: ${route}`);
for (const route of current) if (!live.has(route)) errors.add(`Added to sitemap: ${route}`);

for (const route of new Set([...live, ...current])) {
  try {
    const doc = parse(await (await request(origin + route)).text());
    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    if (!canonical || new URL(canonical).href !== production + route) errors.add(`${route}: canonical ${canonical}`);
    if (!doc.querySelector('main')) errors.add(`${route}: missing main`);
    const ids = doc.querySelectorAll('[id]').map(el => el.id);
    if (new Set(ids).size !== ids.length) errors.add(`${route}: duplicate id`);
    pages.set(route, { links: links(doc, route), ids: new Set(ids) });
  } catch (error) {
    errors.add(`${route}: ${error.message}`);
  }
}

let fragments = 0;
for (const [route, page] of pages) {
  for (const href of page.links) {
    if (!href.startsWith('/')) {
      outbound.add(href);
      continue;
    }
    const { pathname, hash } = new URL(href, origin);
    if (!current.has(pathname)) extra.add(pathname);
    if (hash) {
      fragments++;
      if (!pages.get(pathname)?.ids.has(decodeURIComponent(hash.slice(1)))) errors.add(`${route}: broken fragment ${href}`);
    }
  }
}
for (const route of extra) {
  try {
    const response = await request(origin + route);
    await response.body.cancel();
  } catch (error) {
    errors.add(error.message);
  }
}

if (previous) {
  const root = path.resolve(previous, 'public/_redesign');
  const files = (await readdir(root, { recursive: true })).filter(file => path.basename(file) === 'index.html');
  if (!files.length) throw new Error('No baseline pages found');
  let anchors = 0;
  for (const file of files) {
    const route = '/' + file.split(path.sep).slice(0, -1).join('/');
    const doc = parse(await readFile(path.join(root, file), 'utf8'));
    const page = pages.get(route);
    if (!page) {
      errors.add(`Missing previous page ${route}`);
      continue;
    }
    for (const href of links(doc, route)) {
      if (!page.links.has(href)) errors.add(`${route}: removed destination ${href}`);
    }
    // Bookmarked project, section and essay heading links may have no incoming links.
    for (const el of doc.querySelectorAll('h2[id], h3[id], article[id], li[id], section[id]')) {
      anchors++;
      if (!page.ids.has(el.id)) errors.add(`${route}: removed anchor #${el.id}`);
    }
  }
  console.log(`Compared destinations and ${anchors} section anchors on ${files.length} previous static pages.`);
}

console.log(`${pages.size}/${live.size} sitemap pages, ${extra.size} other paths, ${fragments} fragments, ${outbound.size} distinct external URLs.`);
for (const message of errors) console.error(message);
if (errors.size) process.exitCode = 1;
else console.log('Route checks passed.');
