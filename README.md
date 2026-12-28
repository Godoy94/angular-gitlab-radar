# Marés NOAA 🌊

Monitor de tábua de marés e previsões oceânicas construído com **Angular 22** e dados reais da API pública [NOAA Tides & Currents](https://tidesandcurrents.noaa.gov/api/). Escolha estações costeiras, veja preamares e baixa-mares, acompanhe o gráfico SVG de altura da maré e salve estações favoritas.

![Captura de tela do Marés NOAA](docs/screenshot.png)

## Funcionalidades

- 🌊 Previsões de altura da maré (a cada 6 minutos) para estações costeiras dos EUA e territórios
- 📍 Estações em destaque (San Francisco, Nova York, Boston, Miami, Honolulu, Seattle...) e lista completa com busca por nome/ID e filtro por estado
- 📅 Períodos: hoje, amanhã e próximos 3 dias; fuso horário local da estação ou UTC
- 📈 Gráfico SVG de altura da maré com marcadores de preamar e baixa-mar
- 📋 Tábua de marés com preamares e baixa-mares, horários e alturas em metros (datum MLLW)
- 📊 Resumo com maior/menor altura, amplitude, próximo evento e nível de água observado mais recente
- ★ Estações favoritas salvas no `localStorage`
- ⏳ Estados de carregamento, erro com "Tentar novamente" e estados vazios
- 📱 Layout responsivo e acessível

## APIs utilizadas

- `GET https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?...&station=...&product=predictions&datum=MLLW&units=metric&format=json` — curva de previsão
- `GET ...datagetter?...&product=predictions&interval=hilo` — preamares e baixa-mares
- `GET ...datagetter?date=latest&station=...&product=water_level` — nível observado mais recente
- `GET https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions` — lista de estações

Nenhuma chave de API é necessária.

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rota com lazy loading)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`) com `forkJoin`
- **SVG** gerado a partir dos dados (sem biblioteca de gráficos)
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos de previsões, extremos, estações e respostas
├── pages/tides-page/        # Página principal (gráfico, tábua, estações, favoritas)
├── services/                # TidesService (NOAA) e FavoriteStationsService (localStorage)
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Períodos, estatísticas, filtros e geometria do gráfico SVG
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
