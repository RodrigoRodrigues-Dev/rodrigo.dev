import { useState } from 'react';
import { useClient } from 'sanity';
import approved from '../../recovery/approved-sanity-projects.json';
import {
  stagingDocuments,
  missingDocuments,
  STAGING_DATASET,
  STAGING_PROJECT_ID
} from '../../shared/staging-documents.ts';

export function PortfolioImport() {
  const client = useClient({ apiVersion: '2025-05-15' }).withConfig({
    useCdn: false,
    perspective: 'published'
  });
  const config = client.config();
  const production = config.dataset === 'production';
  const allowed =
    config.projectId === STAGING_PROJECT_ID &&
    (config.dataset === STAGING_DATASET || production);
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
      const query = '*[_type == "project"]';
      if (production) {
        const source = await client
          .withConfig({ dataset: STAGING_DATASET })
          .fetch<unknown[]>(query);
        if (missingDocuments(docs, source).length !== 0)
          throw new Error(
            'Homologação incompleta: nenhuma escrita em produção.'
          );
      }
      const existing = await client.fetch<unknown[]>(query);
      const missing = missingDocuments(docs, existing);
      if (missing.length) {
        let transaction = client.transaction();
        for (const doc of missing)
          transaction = transaction.createIfNotExists(doc);
        await transaction.commit({ visibility: 'sync' });
      }
      const confirmed = await client.fetch<unknown[]>(query);
      if (missingDocuments(docs, confirmed).length !== 0)
        throw new Error(
          'Quantidade ou conteúdo confirmado diverge do catálogo.'
        );
      setResult(
        `${confirmed.length}/${docs.length} registros confirmados em ${config.dataset}. ${missing.length} criados; nenhum sobrescrito.`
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
      <h1>Importação de {production ? 'produção' : 'homologação'}</h1>
      <p>
        Projeto q33ckdsi · dataset {config.dataset}. Operação pela sessão
        autenticada.
      </p>
      <p>
        Quatro documentos reconstruídos e 12 imagens Cloudinary verificadas. As
        capturas de Nike e Cooks Delight são substitutas.
      </p>
      <ol>
        {approved.map((project) => (
          <li key={project.id}>{project.title}</li>
        ))}
      </ol>
      {production && (
        <p>
          Produção: a origem staging precisa coincidir integralmente com o
          catálogo aprovado. Bloqueia divergências e documentos incompletos.
        </p>
      )}
      <p>
        Cria apenas documentos ausentes e não sobrescreve nem altera as revisões
        dos existentes.
      </p>
      <button
        style={{ padding: '12px 18px', fontWeight: 600, cursor: 'pointer' }}
        type="button"
        disabled={!allowed || busy}
        onClick={importProjects}
      >
        {busy
          ? 'Importando…'
          : production
            ? 'Publicar catálogo aprovado em production'
            : 'Importar catálogo aprovado em staging'}
      </button>
      {!allowed && (
        <p role="alert">Bloqueado: projeto ou dataset não autorizado.</p>
      )}
      <p role={failed ? 'alert' : 'status'}>{result}</p>
    </main>
  );
}
