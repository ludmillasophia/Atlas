from datetime import date

import httpx

from app.core.config import OPENALEX_API_KEY
from app.schemas.publication import Publication, PublicationDetail, SearchResult, Topic

OPENALEX_URL = "https://api.openalex.org/works"
SORT_OPTIONS = {"citations": "cited_by_count:desc", "date": "publication_date:desc"}


def auth_headers() -> dict:
    if not OPENALEX_API_KEY:
        return {}
    return {"Authorization": f"Bearer {OPENALEX_API_KEY}"}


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


def rebuild_abstract(index: dict | None) -> str | None:
    """A OpenAlex entrega o resumo como {palavra: [posições]}."""
    if not index:
        return None
    words = sorted((pos, word) for word, positions in index.items() for pos in positions)
    return " ".join(word for _, word in words)


def to_detail(item: dict) -> PublicationDetail:
    return PublicationDetail(
        **to_publication(item).model_dump(),
        abstract=rebuild_abstract(item.get("abstract_inverted_index")),
        topics=[
            Topic(name=t["display_name"], score=t.get("score", 0))
            for t in item.get("topics") or []
        ],
        keywords=[k["display_name"] for k in item.get("keywords") or []],
        references_count=len(item.get("referenced_works") or []),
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


def build_params(
    query: str,
    page: int,
    year_from: int | None,
    year_to: int | None,
    open_access: bool,
    sort: str,
) -> dict:
    params = {"search": query, "page": page, "per_page": 10}
    filters = build_filter(year_from, year_to, open_access)

    # Ordenando por data, exclui registros com data no futuro
    today = date.today()
    if sort == "date" and (not year_to or year_to >= today.year):
        kept = [f for f in filters.split(",") if f and not f.startswith("to_publication_date")]
        filters = ",".join([*kept, f"to_publication_date:{today.isoformat()}"])

    if filters:
        params["filter"] = filters
    if sort in SORT_OPTIONS:
        params["sort"] = SORT_OPTIONS[sort]
    return params


async def search_works(
    query: str,
    page: int,
    year_from: int | None = None,
    year_to: int | None = None,
    open_access: bool = False,
    sort: str = "relevance",
) -> SearchResult:
    params = build_params(query, page, year_from, year_to, open_access, sort)

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(OPENALEX_URL, params=params, headers=auth_headers())
        response.raise_for_status()
        data = response.json()

    return SearchResult(
        total=data["meta"]["count"],
        page=page,
        results=[to_publication(item) for item in data["results"]],
    )


async def get_work(work_id: str) -> PublicationDetail:
    async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
        response = await client.get(f"{OPENALEX_URL}/{work_id}", headers=auth_headers())
        response.raise_for_status()
        return to_detail(response.json())
