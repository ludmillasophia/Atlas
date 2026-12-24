# ATLAS - Knowledge Intelligence Platform

## Português

Plataforma para descobrir literatura científica e conectar publicações, autores e conceitos.

**Status:** em desenvolvimento. Hoje há a estrutura inicial do frontend e uma API com health check.

**Planejado:** busca via OpenAlex, filtros, biblioteca de publicações salvas, interface em português e inglês, busca semântica e mapa de conhecimento.

## English

A platform to discover scientific literature and connect publications, authors and concepts.

**Status:** in development. It currently has the initial frontend setup and an API with a health check.

**Planned:** OpenAlex search, filters, saved publications library, Portuguese and English interface, semantic search and knowledge map.

## Stack

React, TypeScript, Vite, Python, FastAPI

## Como executar / How to run (Windows PowerShell)

Backend:

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Frontend (em outro terminal / in another terminal):

```powershell
cd frontend
npm install
npm run dev
```
