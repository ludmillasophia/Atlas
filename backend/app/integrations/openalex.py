import httpx

from app.core.config import OPENALEX_API_KEY
from app.schemas.publication import Publication, SearchResult

OPENALEX_URL = "https://api.openalex.org/works"


def to_publication(item: dict) -> Publication:
    source = (item.get("primary_location") or {}).get("source") or {}
    return Publication(
        id=item["id"].split("/")[-1],
        title=item.get("display_name") or "Sem título",
        year=item.get("publication_year"),
        authors=[
            a["author"]["display_name"]
            for a in item.get("authorships", [])
            if a.get("author", {}).get("display_name")
        ],
        source=source.get("display_name"),
        cited_by_count=item.get("cited_by_count", 0),
        doi=item.get("doi"),
        is_open_access=(item.get("open_access") or {}).get("is_oa", False),
    )


def build_filter(year_from: int | None, year_to: int | None, open_access: bool) -> str:
    filters = []
    if year_from:
        filters.append(f"from_publication_date:{year_from}-01-01")
    if year_to:
        filters.append(f"to_publication_date:{year_to}-12-31")
    if open_access:
        filters.append("open_access.is_oa:true")
    return ",".join(filters)


async def search_works(
    query: str,
    page: int,
    year_from: int | None = None,
    year_to: int | None = None,
    open_access: bool = False,
) -> SearchResult:
    headers = {}
    if OPENALEX_API_KEY:
        headers["Authorization"] = f"Bearer {OPENALEX_API_KEY}"

    params = {"search": query, "page": page, "per_page": 10}
    filters = build_filter(year_from, year_to, open_access)
    if filters:
        params["filter"] = filters

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(OPENALEX_URL, params=params, headers=headers)
        response.raise_for_status()
        data = response.json()

    return SearchResult(
        total=data["meta"]["count"],
        page=page,
        results=[to_publication(item) for item in data["results"]],
    )
