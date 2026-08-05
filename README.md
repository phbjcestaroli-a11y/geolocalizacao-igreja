# Geolocalização de Membros — Igreja Araçagi, São Luís (MA)

Web app que gera membros fictícios de uma igreja espalhados pelos bairros de
São Luís - MA, mostra todos eles em um mapa e busca notícias reais de cada
bairro para ajudar a identificar onde a igreja pode focar ações sociais e
pastorais.

## Stack

- **Next.js (App Router) + TypeScript** — frontend e API routes no mesmo projeto
- **Prisma + SQLite** — persistência dos membros gerados (`dev.db`)
- **Leaflet + OpenStreetMap** (`react-leaflet` + `react-leaflet-cluster`) — mapa gratuito, sem chave de API
- **Google Notícias (RSS)** — busca de notícias reais por bairro, via proxy no backend (`/api/news`)
- **@faker-js/faker** — geração de nomes, telefones, ruas e e-mails fictícios (locale pt_BR)

## Como rodar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Busca de igrejas

A busca é limitada a **500 m** do morador selecionado. Para que os resultados
acompanhem o Google Maps (incluindo igrejas católicas, evangélicas e outras
classificadas como igreja), copie `.env.example` para `.env` e preencha
`GOOGLE_MAPS_API_KEY` com uma chave de servidor que tenha a **Places API (New)**
ativada. Sem a chave, o sistema continua usando o OpenStreetMap como alternativa.

## Como funciona

- A sede da igreja fica fixada no bairro **Araçagi** (marcador vermelho no mapa).
- O botão **"Gerar membros aleatórios"** cria N membros fictícios, cada um
  associado a um dos ~30 bairros reais de São Luís (coordenadas obtidas via
  geocoding do OpenStreetMap/Nominatim, ver `data/bairros.json`).
- A barra lateral esquerda mostra o ranking de bairros por número de membros.
- Clicar em um bairro leva o mapa até ele, destaca os membros daquele bairro
  (marcador laranja) e carrega no painel direito as principais notícias
  recentes sobre aquele bairro (Google Notícias), para ajudar a entender as
  necessidades da região.
- **"Limpar todos"** apaga todos os membros do banco.

## Re-gerar a lista de bairros

Os bairros e coordenadas ficam em `data/bairros.json`. Para regenerar (ou
adicionar novos bairros à lista em `scripts/geocode-bairros.mjs`):

```bash
node scripts/geocode-bairros.mjs
```

## Banco de dados

SQLite local em `dev.db` na raiz do projeto (não versionado). Para resetar o schema:

```bash
npx prisma migrate reset
```
