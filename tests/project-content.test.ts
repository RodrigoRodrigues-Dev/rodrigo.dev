import type { Project } from '../types/project.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  validateCatalog,
  validateProject,
  resolveCatalog,
  findProject
} from '../shared/project-content.ts';

const snapshot: Project[] = JSON.parse(
  readFileSync(
    new URL('../content-fallback/projects.json', import.meta.url),
    'utf8'
  )
);
const sample = snapshot[0];
const cloud = (file: string) =>
  'https://res.cloudinary.com/test/image/upload/' + file;
const remote = snapshot.map((p) => ({
  ...p,
  imageUrl: cloud('card.png'),
  imagePageUrl: cloud('page.png'),
  logoUrl: cloud('logo.png')
}));
test('validates four local reconstructed projects and their local files', () => {
  assert.equal(validateCatalog(snapshot, 'snapshot').length, 4);
  for (const p of snapshot)
    for (const img of [p.logoUrl, p.imageUrl, p.imagePageUrl])
      assert.ok(existsSync(new URL('../public' + img, import.meta.url)));
});
test('validates same complete remote DTO and sorts it', () => {
  assert.deepEqual(
    validateCatalog([...remote].reverse(), 'sanity').map((p) => p.id),
    snapshot.map((p) => p.id)
  );
});
test('rejects incomplete, malformed and unsafe values', () => {
  for (const value of [
    null,
    {},
    { ...sample, id: '1' },
    { ...sample, year: NaN },
    { ...sample, routeName: 'a/b' },
    { ...sample, description: '' },
    { ...sample, imageUrl: 'https://other.example/image.png' },
    { ...sample, technologies: [{ name: 'Vue' }] },
    { ...sample, highlights: [{ title: 'x' }] },
    { ...sample, githubUrl: 'javascript:alert(1)' }
  ])
    assert.equal(validateProject(value, 'snapshot'), false);
  assert.equal(
    validateProject(
      {
        ...remote[0],
        logoUrl:
          'https://res.cloudinary.com.evil.test/test/image/upload/logo.png'
      },
      'sanity'
    ),
    false
  );
});
test('rejects duplicate routes/id and empty catalog', () => {
  assert.throws(() => validateCatalog([], 'snapshot'));
  assert.throws(() =>
    validateCatalog(
      [sample, { ...sample, id: 9, routeName: sample.routeName.toUpperCase() }],
      'snapshot'
    )
  );
  assert.throws(() =>
    validateCatalog([sample, { ...sample, routeName: 'Different' }], 'snapshot')
  );
});
test('server returns Sanity only for full, valid catalog', async () => {
  const catalog = await resolveCatalog({
    source: 'sanity',
    snapshot,
    read: async () => remote
  });
  assert.equal(catalog.source, 'sanity');
  assert.equal(catalog.authoritative, true);
  assert.equal(findProject(catalog, 'weather app')?.title, 'Weather App');
});
test('mode snapshot never accesses CMS', async () => {
  const catalog = await resolveCatalog({
    source: 'snapshot',
    snapshot,
    read: async () => {
      throw Error('must not call');
    }
  });
  assert.equal(catalog.source, 'snapshot');
  assert.equal(catalog.projects.length, 4);
});
for (const [name, read] of [
  [
    'network error',
    async () => {
      throw Error('offline');
    }
  ],
  ['empty', async () => []],
  ['partial', async () => remote.slice(0, 1)],
  ['invalid', async () => [{}]]
] as const)
  test('fallback on ' + name, async () => {
    let fallback = false;
    const catalog = await resolveCatalog({
      source: 'sanity',
      snapshot,
      read,
      onFallback: () => {
        fallback = true;
      }
    });
    assert.equal(catalog.source, 'snapshot');
    assert.equal(catalog.projects.length, 4);
    assert.equal(catalog.authoritative, false);
    assert.equal(fallback, true);
  });
test('unknown route is not found in either source', () => {
  assert.equal(
    findProject(
      { source: 'snapshot', authoritative: false, projects: snapshot },
      'not found'
    ),
    undefined
  );
});
