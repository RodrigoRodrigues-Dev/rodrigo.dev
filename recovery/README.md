# Recuperação do portfólio — 14/12/2026
Base: main 5339d2920a5769250d98f21ff2ea8dacb18bf90e. 69 commits, duas branches históricas, cinco deployments Vercel READY consultados (HTML SSR sem registros/URLs Cloudinary). A árvore de build da produção retornou 404. Screenshot versionado `.github/preview.jpg` (commit 9f59762, 23/02/2025) comprova Nike, CoinPulse, Weather App na época. Os repositórios Project-Images e Projects-Logos contêm arquivos nomeados para esses três e Cooks Delight, reforçando a presença do quarto. Não há dump original.

| Projeto | Repositório | Primeiro commit (ano reconstruído) | Demo Vercel HTTP 200 |
| --- | --- | --- | --- |
| Nike | nike-clone | 23b72a4, 12/11/2024 | https://nike-vibe-shop.vercel.app/ |
| CoinPulse | coin-pulse | 43fab7d, 26/12/2024 | https://coin-pulse-rodrigodev.vercel.app/ |
| Weather App | weather-app | f4e8908, 05/08/2024 | https://weather-app-rodrigodev.vercel.app/ |
| Cooks Delight | cooks-delight | 177016a, 25/04/2025 | https://cooks-delight-rodrigodev.vercel.app/ |

Descrições, tecnologia e destaques reconstruídos dos README e dependências públicas (não cópias do Mokky). Categoria, ID, ordem, capitalização exata das rotas e ano de publicação original não foram recuperados. Mantiveram-se títulos conhecidos e a rota /Projects/[name], com resolução case-insensitive. Links de demonstração são domínios associados aos projetos na Vercel; HTTP 200 não comprova que APIs internas dos demos funcionam.

## Imagens
Arquivos originais recuperados e hashes Git conferidos (10): Project-Images/{CoinPulse-Project.jpg, WeatherApp-Project.jpg, CooksDelight-Project.jpg, Nike-Project.jpg, imagesPages/coinPulseImagePage.png, imagesPages/weatherAppImagePage.png}; Projects-Logos/{CoinPulse Logo.png, Weather App Logo.png, Cooks Delight Logo.png, Nike Logo.png}. Duas capturas grandes (cooksDelightImagePage.png, nikeImagePage.png) falharam no transporte do conector. Usamos capturas públicas de README dos respectivos repos como substitutas locais provisórias. WebP local otimizado, sem metadados. As URLs originais Cloudinary não foram encontradas no ambiente dbs7ev5az, que continha a pasta Nike Clone. Após autorização específica do Rodrigo, os 12 WebPs (10 recuperados e duas capturas substitutas de Nike/Cooks Delight) foram enviados à pasta exclusiva portfolio. Todos os 12 novos URLs HTTP 200 image/webp, dimensões e SHA-256 idênticos aos arquivos locais verificados. Ver cloudinary-assets.json. Não são as URLs originais do Mokky.

## Estados distintos
- catalog.json: reconstrução com URLs Cloudinary novas, dimensões, procedência e estado approved_staging_cloudinary_verified. Não é o dump Mokky.
- approved-sanity-projects.json: quatro documentos completos para staging, com 12 URLs Cloudinary verificadas; seed dry-run aprovado. Este é o único input do seed. Não é autorização para corte em produção.
- content-fallback/projects.json: quatro cartões completos **para preview protegido** já com fotos e logos locais verificáveis. Candidatos reconstruídos, não histórico original e não aprovados para produção.
- Sanity q33ckdsi: production HTTP 200 e 0 documentos em 14/12/2026; staging criado 14/12 e HTTP 200 com zero documentos antes do seed. Growth Trial sem cobrança, downgrade automático para Free confirmado (2 datasets públicos).

## Operação
Nuxt SSR: `npm ci && npm run build`. `NUXT_CONTENT_SOURCE=sanity NUXT_SANITY_PROJECT_ID=q33ckdsi NUXT_SANITY_DATASET=staging` lê pela CDN publicada; snapshot independente é default e fallback. Sem token no runtime; API server-only. Se o catálogo estiver parcial, inválido, vazio, lento ou indisponível, retorna snapshot, preserva rotas e registra fallback. Se a rota for desconhecida com catálogo não autoritativo, retorna 503 (não 404 permanente). Preview noindex por padrão; não habilitar indexação antes da aprovação da migração.
Studio isolado: `cd studio && npm ci && npm run typecheck && npm run build`. `npm run dev` usa o staging. Seed `npm run seed` dry-run, `npm run seed -- --apply` apenas após preencher approved-sanity-projects.json e configurar token temporário local SANITY_WRITE_TOKEN; nunca comitar tokens. Mutação createIfNotExists, sem sobrescrever edições. Script recusa dataset production. Para corte, revisar registros/URLs, comparar snapshot, validar CMS sem fallback e aprovar deployment. Rollback: outro deployment validado com NUXT_CONTENT_SOURCE=snapshot, sem Mokky/Sanity/Cloudinary necessários para exibir assets locais. Não promover preview com variáveis staging em produção.

## Corte autorizado — 14/12/2026
Rodrigo aprovou subir o catálogo homologado em produção. O arquivo `staging-export.ndjson` é o backup dos quatro documentos publicados obtido pela API Sanity sem CDN; não contém credenciais nem rascunhos. O destino production estava vazio antes da carga. O Studio separado oferece dois workspaces (staging e production). A importação de produção valida igualdade exata com staging e catálogo aprovado, cria apenas registros ausentes, recusa divergências e não usa token persistente. O seed CLI continua limitado ao staging.

No projeto Vercel original, configurar **somente Production**: `NUXT_CONTENT_SOURCE=sanity`, `NUXT_SANITY_PROJECT_ID=q33ckdsi`, `NUXT_SANITY_DATASET=production`, `NUXT_ALLOW_INDEXING=true`. Preview mantém staging e noindex. A indexação é permitida somente no host canônico `rodrigors.dev`. O fallback local já aprovado integra o mesmo build; em caso de incidente CMS é automático. Para forçar rollback de conteúdo mantendo SEO e domínio, alterar apenas `NUXT_CONTENT_SOURCE=snapshot` em Production e redeploy do commit de migração validado (não reverter ao build Mokky). Para recuperar a integração, restaurar `sanity` e redeploy. Não modificar DNS, não mudar o 308 do domínio anterior.
