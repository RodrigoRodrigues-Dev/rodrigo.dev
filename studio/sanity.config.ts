import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';
import { PortfolioImport } from './tools/PortfolioImport';

const common = {
  projectId: 'q33ckdsi',
  schema: { types: schemaTypes },
  tools: [
    {
      name: 'portfolio-import',
      title: 'Importar catálogo',
      component: PortfolioImport
    }
  ]
};

export default defineConfig([
  {
    ...common,
    name: 'portfolio-staging',
    title: 'Portfólio — homologação',
    basePath: '/staging',
    dataset: 'staging',
    plugins: [structureTool()]
  },
  {
    ...common,
    name: 'portfolio-production',
    title: 'Portfólio — produção',
    basePath: '/production',
    dataset: 'production',
    plugins: [structureTool()]
  }
]);
