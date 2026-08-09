import withNuxt from './.nuxt/eslint.config.mjs';
import eslintConfigPrettier from 'eslint-config-prettier';
import pluginPrettier from 'eslint-plugin-prettier';

export default withNuxt({
  plugins: {
    prettier: pluginPrettier
  },
  rules: {
    'prettier/prettier': 'error',
    'vue/multi-word-component-names': [
      'error',
      {
        ignores: [
          'Header',
          'Footer',
          'index',
          'Intro',
          'Skills',
          'Projects',
          '[name]'
        ]
      }
    ]
  }
}).append(eslintConfigPrettier);
