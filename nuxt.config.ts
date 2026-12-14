// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  css: ['~/assets/scss/main.scss'],
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
            @use "~/assets/scss/_colors.scss" as *;
            @use "~/assets/scss/_breakpoints.scss" as *;
          `
        }
      }
    }
  },
  modules: ['@nuxt/icon', '@vercel/analytics', '@nuxt/eslint'],
  typescript: {
    tsConfig: {
      exclude: ['../studio/**'],
      compilerOptions: { allowImportingTsExtensions: true }
    }
  },
  runtimeConfig: {
    contentSource: process.env.VERCEL_ENV === 'preview' ? 'sanity' : 'snapshot',
    sanityProjectId: 'q33ckdsi',
    sanityDataset: 'staging',
    allowIndexing: false
  },
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Rodrigo Rodrigues — Desenvolvedor Front-end',
      meta: [
        {
          name: 'description',
          content: 'Portfólio de Rodrigo Rodrigues, desenvolvedor front-end.'
        }
      ]
    }
  }
});
