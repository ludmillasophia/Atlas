# ATLAS - Knowledge Intelligence Platform

![CI](https://github.com/ludmillasophia/Atlas/actions/workflows/ci.yml/badge.svg)

![Tela de busca do ATLAS](docs/screenshot.png)

## Português

Plataforma para descobrir publicações científicas, usando dados da [OpenAlex](https://openalex.org).

**Já funciona:** busca por assunto, cartões com autores, ano, fonte e citações, indicação de acesso aberto, filtros por ano e acesso aberto, paginação e status da API. Testes com Pytest e CI no GitHub Actions.

**Planejado:** página de detalhes, biblioteca de salvos, interface em inglês, busca semântica e mapa de conhecimento.

## English

A platform to discover scientific publications, powered by [OpenAlex](https://openalex.org) data. The interface is currently in Portuguese.

**Working:** topic search, result cards with authors, year, source and citations, open access label, year and open access filters, pagination and API status. Pytest tests and GitHub Actions CI.

**Planned:** details page, saved library, English interface, semantic search and knowledge map.

## Arquitetura / Architecture

React + TypeScript (Vite) → FastAPI (Python) → OpenAlex API

A chave da API fica somente no backend. / The API key stays on the backend only.

## Como executar / How to run (Windows PowerShell)

Backend:

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env   # preencha / fill in OPENALEX_API_KEY
python -m uvicorn app.main:app --reload
```

Frontend (em outro terminal / in another terminal):

```powershell
cd frontend
npm install
npm run dev
```

## Testes / Tests

```powershell
cd backend
pip install -r requirements-dev.txt
python -m pytest -v
```
