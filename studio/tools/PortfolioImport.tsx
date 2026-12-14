import { useState } from 'react';
import { useClient } from 'sanity';
import approved from '../../recovery/approved-sanity-projects.json';
import {
  stagingDocuments,
  STAGING_DATASET,
  STAGING_PROJECT_ID
} from '../../shared/staging-documents.ts';

type Existing = { _id: string; id: number; routeName: string };

export function PortfolioImport() {
  const client = useClient({ apiVersion: '2025-05-15' }).withConfig({
    useCdn: false,
    perspective: 'published'
  });
  const config = client.config();
  const allowed =
    config.projectId === STAGING_PROJECT_ID &&
    config.dataset === STAGING_DATASET;
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const [failed, setFailed] = useState(false);

  async function importProjects() {
    if (!allowed || busy) return;
    setBusy(true);
    setFailed(false);
    setResult('Validando catálogo aprovado e identidades...');
    try {
      const docs = await stagingDocuments(approved);
      const existing = await client.fetch<Existing[]>(
        '*[_type == "project"]{_id,id,routeName}'
      );
      if (
        docs.some((doc) =>
          existing.some(
            (item) =>
              item._id !== doc._id &&
              (item.id === doc.id ||
                item.routeName?.toLowerCase() === doc.routeName.toLowerCase())
          )
        )
      ) {
        throw new Error('Conflito de ID ou rota com documento existente.');
      }
      let transaction = client.transaction();
      for (const doc of docs) transaction = transaction.createIfNotExists(doc);
      await transaction.commit({ visibility: 'sync' });
      const ids = docs.map((doc) => doc._id);
      const confirmed = await client.fetch<string[]>(
        '*[_type == "project" && _id in $ids]._id',
        { ids }
      );
      if (confirmed.length !== docs.length)
        throw new Error('Quantidade confirmada diverge do catálogo.');
      setResult(
        `${confirmed.length}/${docs.length} documentos presentes no staging. Nenhum documento existente foi sobrescrito.`
      );
    } catch (error) {
      setFailed(true);
      setResult(
        error instanceof Error ? error.message : 'Falha na importação.'
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main style={{ maxWidth: 720, margin: '32px auto', padding: 24 }}>
      <h1>Importação de homologação</h1>
      <p>
        Projeto q33ckdsi · dataset staging. A importação usa a sessão
        autenticada do Studio.
      </p>
      <p>
        Quatro documentos reconstruídos, 12 arquivos Cloudinary validados; as
        capturas de página de Nike e Cooks Delight são substitutas aprovadas
        para homologação.
      </p>
      <ol>
        {approved.map((project) => (
          <li key={project.id}>{project.title}</li>
        ))}
      </ol>
      <p>
        Operação idempotente: createIfNotExists, sem substituir edições e sem
        escrita em produção.
      </p>
      <button
        style={{ padding: '12px 18px', fontWeight: 600, cursor: 'pointer' }}
        type="button"
        disabled={!allowed || busy}
        onClick={importProjects}
      >
        {busy ? 'Importando…' : 'Importar catálogo aprovado'}
      </button>
      {!allowed && (
        <p role="alert">
          Bloqueado: projeto ou dataset diferente do staging autorizado.
        </p>
      )}
      <p role={failed ? 'alert' : 'status'}>{result}</p>
    </main>
  );
}
