# Mapa de membros • São Luís, MA

Painel para visualizar a distribuição de moradores por bairro e consultar igrejas próximas. A sede em Araçagi serve de referência no mapa.

## Roteiro de demonstração

Abra o mapa e escolha um bairro no ranking. Selecione um marcador para ver os dados do morador e consultar igrejas em um raio de 500 metros. O mapa usa Leaflet e OpenStreetMap. A consulta de igrejas pode usar Google Places ou recorrer ao OpenStreetMap.

## Execução local

Com Node.js 22.13+ e npm, execute na raiz do projeto.

```bash
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para habilitar o Google Places, configure `GOOGLE_MAPS_API_KEY` no servidor com a Places API (New) ativa. A chave é opcional.

## Organização

| Diretório | Responsabilidade |
| --- | --- |
| `front/components/` | Painel React, mapa interativo, ranking e detalhes do morador |
| `back/lib/` | Dados de demonstração, consultas, tipos e funções geográficas compartilhadas |
| `back/prisma/` | Esquema e migrações SQLite |
| `app/` | Páginas e rotas HTTP do Next.js App Router |
| `back/data/` | Coordenadas locais dos bairros |

A rota `GET /api/members` lê uma lista fixa de demonstração em `back/lib/seedMembers.ts`. A rota de exclusão atua sobre o SQLite e não altera essa lista. A consulta de notícias por bairro está disponível em `/api/news`.

## Desenvolvimento

Use `npm run lint` para análise estática e `npm run build` para gerar a versão de produção. Para atualizar as coordenadas em `back/data/bairros.json`, revise a lista em `back/scripts/geocode-bairros.mjs` e execute `node back/scripts/geocode-bairros.mjs`.
