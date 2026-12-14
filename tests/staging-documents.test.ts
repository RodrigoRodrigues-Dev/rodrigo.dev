import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stagingDocuments } from '../shared/staging-documents.ts';

const input = JSON.parse(
  readFileSync(
    new URL('../recovery/approved-sanity-projects.json', import.meta.url),
    'utf8'
  )
);
test('staging payload has deterministic ids and nested _keys', async () => {
  const first = await stagingDocuments(input);
  const second = await stagingDocuments(input);
  assert.equal(first.length, 4);
  assert.deepEqual(first, second);
  assert.equal(new Set(first.map((doc) => doc._id)).size, 4);
  for (const doc of first) {
    assert.equal(doc._id, 'portfolio-project-' + doc.id);
    assert.equal(doc._type, 'project');
    assert.ok(
      doc.technologies.every(
        (item) => item._type === 'technology' && item._key.length === 16
      )
    );
    assert.ok(
      doc.highlights.every(
        (item) => item._type === 'highlight' && item._key.length === 16
      )
    );
  }
});
test('staging payload fails closed on missing Cloudinary data', async () => {
  await assert.rejects(stagingDocuments([{ ...input[0], imagePageUrl: null }]));
});

test('production import skips identical records and refuses drift', async () => {
  const { missingDocuments } = await import('../shared/staging-documents.ts');
  const docs = await stagingDocuments(input);
  assert.deepEqual(missingDocuments(docs, []), docs);
  assert.deepEqual(
    missingDocuments(docs, [{ ...docs[0], _rev: 'opaque' }]),
    docs.slice(1)
  );
  assert.deepEqual(missingDocuments(docs, docs), []);
  assert.throws(() =>
    missingDocuments(docs, [{ ...docs[0], title: 'divergente' }])
  );
  assert.throws(() => missingDocuments(docs, [{ ...docs[0], _id: 'other' }]));
});
