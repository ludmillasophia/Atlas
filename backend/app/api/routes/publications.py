import httpx
from fastapi import APIRouter, HTTPException, Query

from app.integrations.openalex import search_works
from app.schemas.publication import SearchResult

router = APIRouter(prefix="/api/v1/publications", tags=["publications"])


@router.get("", response_model=SearchResult)
async def search_publications(
    q: str = Query(min_length=2, max_length=200),
    page: int = Query(default=1, ge=1, le=500),
    year_from: int | None = Query(default=None, ge=1500, le=2100),
    year_to: int | None = Query(default=None, ge=1500, le=2100),
    open_access: bool = False,
):
    if year_from and year_to and year_from > year_to:
        raise HTTPException(status_code=422, detail="Intervalo de anos inválido")
    try:
        return await search_works(q, page, year_from, year_to, open_access)
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Falha ao consultar a OpenAlex")
