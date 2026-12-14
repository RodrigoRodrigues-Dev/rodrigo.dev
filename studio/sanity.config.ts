import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';
import { PortfolioImport } from './tools/PortfolioImport';

export default defineConfig({
  name: 'portfolio-staging',
  title: 'Portfólio — homologação',
  projectId: 'q33ckdsi',
  dataset: 'staging',
  plugins: [structureTool()],
  schema: { types: schemaTypes },
  tools: [
    {
      name: 'portfolio-import',
      title: 'Importar catálogo',
      component: PortfolioImport
    }
  ]
});
