import logging
from typing import Literal

import httpx
from fastapi import APIRouter, HTTPException, Path, Query

from app.integrations.openalex import get_work, search_works
from app.schemas.publication import PublicationDetail, SearchResult

router = APIRouter(prefix="/api/v1/publications", tags=["publications"])
logger = logging.getLogger("uvicorn.error")


def openalex_error(error: httpx.HTTPError) -> HTTPException:
    logger.warning("Falha na OpenAlex: %s", error)
    return HTTPException(status_code=502, detail="Falha ao consultar a OpenAlex")


@router.get("", response_model=SearchResult)
async def search_publications(
    q: str = Query(min_length=2, max_length=200),
    page: int = Query(default=1, ge=1, le=500),
    year_from: int | None = Query(default=None, ge=1500, le=2100),
    year_to: int | None = Query(default=None, ge=1500, le=2100),
    open_access: bool = False,
    sort: Literal["relevance", "citations", "date"] = "relevance",
):
    if year_from and year_to and year_from > year_to:
        raise HTTPException(status_code=422, detail="Intervalo de anos inválido")
    try:
        return await search_works(q, page, year_from, year_to, open_access, sort)
    except httpx.HTTPError as error:
        raise openalex_error(error)


@router.get("/{work_id}", response_model=PublicationDetail)
async def publication_detail(work_id: str = Path(pattern=r"^W\d+$")):
    try:
        return await get_work(work_id)
    except httpx.HTTPStatusError as error:
        if error.response.status_code == 404:
            raise HTTPException(status_code=404, detail="Publicação não encontrada")
        raise openalex_error(error)
    except httpx.HTTPError as error:
        raise openalex_error(error)
