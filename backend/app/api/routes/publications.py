import httpx
from fastapi import APIRouter, HTTPException, Query

from app.integrations.openalex import search_works
from app.schemas.publication import SearchResult

router = APIRouter(prefix="/api/v1/publications", tags=["publications"])


@router.get("", response_model=SearchResult)
async def search_publications(
    q: str = Query(min_length=2, max_length=200),
    page: int = Query(default=1, ge=1, le=500),
):
    try:
        return await search_works(q, page)
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Falha ao consultar a OpenAlex")
