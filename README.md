# GitLab Radar 🦊

Explorador de projetos open-source no GitLab construído com **Angular 22** e dados reais da [API pública do GitLab](https://docs.gitlab.com/api/projects/). Busque projetos por tecnologia, ordene por estrelas ou atividade, abra a ficha do repositório com linguagens e salve seus favoritos.

![Captura de tela do GitLab Radar](docs/screenshot.png)

## Funcionalidades

- 🔎 Busca de projetos públicos do GitLab com paginação de 20 por página (usa os cabeçalhos `X-Total`/`X-Total-Pages` quando disponíveis)
- ↕️ Ordenação por estrelas, atividade recente, atualização, criação ou nome
- 🏷️ Sugestões de busca e filtro por tópicos mais comuns da página
- 🧹 Refinamento local por nome, caminho ou descrição e filtro por mínimo de estrelas
- 📄 Ficha do repositório: estrelas, forks, namespace, branch padrão, datas de criação e última atividade, issues abertas, licença, tópicos e distribuição de linguagens em barras
- 🔗 Links para o projeto no GitLab e para o README
- ★ Projetos favoritos salvos no `localStorage`, com página própria, filtro, ordenação, remoção e limpeza com confirmação
- ⏳ Estados de carregamento, erro com "Tentar novamente" e estados vazios
- 📱 Layout responsivo e acessível

## APIs utilizadas

- `GET https://gitlab.com/api/v4/projects?order_by=star_count&per_page=20&search=...` — listagem e busca
- `GET https://gitlab.com/api/v4/projects/:id?license=true` — ficha do projeto
- `GET https://gitlab.com/api/v4/projects/:id/languages` — linguagens do projeto

Nenhuma chave de API é necessária.

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rotas com lazy loading)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`) com `forkJoin` na ficha do repositório
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos de projetos, consultas, páginas e linguagens
├── pages/
│   ├── explore-page/        # Busca, ordenação, filtros, lista paginada e ficha do repositório
│   └── favorites-page/      # Projetos favoritos
├── services/                # GitLabService (API) e FavoritesService (localStorage)
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Mapeamento, filtros, tópicos, linguagens e formatação
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
