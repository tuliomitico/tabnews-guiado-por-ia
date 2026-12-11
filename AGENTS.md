# AGENTS.md

## Visão Geral do Projeto

- **Nome:** `tabnews-guiado-por-ia`
- **Objetivo:** Implementação do [TabNews](https://tabnews.com.br) para o [curso.dev](https://curso.dev) utilizando agentes de IA.

## Stack e Scripts

- **Framework:** Next.js (App Router)
- **Biblioteca de UI:** React
- **Banco de Dados:** PostgreSQL 19.0 (Docker via `compose.yaml`)
- **Testes:** Vitest
- **Scripts disponíveis:**
  - `npm run dev` — inicia o servidor de desenvolvimento
  - `npm run build` — gera o build de produção
  - `npm run start` — inicia a aplicação em modo de produção
  - `npm test` — gera o build e executa os testes E2E com Vitest
  - `npm run services:up` — sobe os serviços locais no Docker (PostgreSQL)
  - `npm run services:stop` — para os serviços locais no Docker
  - `npm run services:down` — derruba os containers locais no Docker

## Regras de Testes

- **Toda rota (páginas e endpoints de API) precisa de um teste E2E** que acesse o servidor Next.js real e o banco de dados PostgreSQL real (sem mocks de servidor ou banco de dados).
