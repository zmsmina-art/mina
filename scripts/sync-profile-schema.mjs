/** Keep static, rewritten pages aligned with the Next.js identity source. Node 24+ or Bun. */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { profile, personSchema, organizationSchema } from '../src/lib/profile.ts';

const root = fileURLToPath(new URL('../public/_redesign/', import.meta.url));
const check = process.argv.includes('--check');
let changed = 0;
let inspected = 0;
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => entry.isDirectory() ? files(path.join(dir, entry.name)) : entry.name.endsWith('.html') ? [path.join(dir, entry.name)] : []));
  return nested.flat();
}
function sync(value) {
  if (Array.isArray(value)) return value.map(sync);
  if (!value || typeof value !== 'object') return value;
  // Full nodes only; preserve lightweight author references and article metadata.
  if (value['@type'] === 'Person' && value['@id'] === profile.id && ('givenName' in value || 'hasCredential' in value)) return personSchema;
  if (value['@type'] === 'Organization' && value['@id'] === organizationSchema['@id'] && 'founder' in value) return organizationSchema;
  const result = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, sync(v)]));
  const types = [].concat(value['@type'] || []);
  if (types.includes('ProfilePage') && value.mainEntity?.['@id'] === profile.id) {
    result.description = profile.description;
    result.dateModified = profile.updatedAtDateTime;
    result.primaryImageOfPage = { '@id': `${profile.url}/#primaryimage` };
    result.inLanguage = 'en-CA';
  }
  return result;
}
for (const file of await files(root)) {
  inspected++;
  const before = await readFile(file, 'utf8');
  const after = before.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (_, start, json, end) => {
    const oldValue = JSON.parse(json);
    const updated = sync(oldValue);
    if (JSON.stringify(updated) === JSON.stringify(oldValue)) return start + json + end;
    return start + JSON.stringify(updated).replace(/</g, '\\u003c') + end;
  });
  if (after !== before) {
    changed++;
    if (!check) await writeFile(file, after);
    console.log(`${check ? 'STALE' : 'SYNCED'} ${path.relative(root, file)}`);
  }
}
console.log(JSON.stringify({ inspected, changed, mode: check ? 'check' : 'write' }));
if (check && changed) process.exitCode = 1;
