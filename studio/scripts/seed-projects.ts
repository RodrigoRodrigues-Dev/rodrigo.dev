import { readFile } from 'node:fs/promises';
import { stagingDocuments } from '../../shared/staging-documents.ts';
import { validateCatalog } from '../../shared/project-content.ts';

const dataset = process.env.SANITY_DATASET || 'staging';
if (dataset !== 'staging') throw new Error('Seed restricted to staging');
const projectId = 'q33ckdsi';
const apply = process.argv.includes('--apply');
const path = new URL(
  '../../recovery/approved-sanity-projects.json',
  import.meta.url
);
const raw = JSON.parse(await readFile(path, 'utf8'));
if (Array.isArray(raw) && raw.length === 0) {
  console.log(
    '0 approved documents; no mutations (pending Cloudinary/editorial review).'
  );
  if (apply) process.exitCode = 1;
  process.exit(process.exitCode || 0);
}
const projects = validateCatalog(raw, 'sanity');
const docs = await stagingDocuments(raw);
for (const p of projects) {
  for (const url of [p.imageUrl, p.imagePageUrl, p.logoUrl]) {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(10000)
    });
    if (
      !response.ok ||
      !response.headers.get('content-type')?.startsWith('image/')
    ) {
      throw new Error('Image unavailable for ' + p.title);
    }
  }
}
console.log(
  `Validated ${docs.length} complete documents for ${dataset}; mode: ${apply ? 'apply' : 'dry-run'}`
);
if (apply) {
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!token)
    throw new Error(
      'Set a temporary write token in the local environment, never in Git'
    );
  const response = await fetch(
    `https://${projectId}.api.sanity.io/v2025-05-15/data/mutate/${dataset}?returnIds=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({
        mutations: docs.map((doc) => ({ createIfNotExists: doc }))
      }),
      signal: AbortSignal.timeout(15000)
    }
  );
  if (!response.ok) throw new Error('Mutation failed: HTTP ' + response.status);
  console.log(
    'Staging transaction completed; verify published catalog with uncached API.'
  );
}
