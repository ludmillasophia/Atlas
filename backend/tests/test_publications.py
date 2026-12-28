import httpx
from fastapi.testclient import TestClient

from app.integrations.openalex import build_filter, to_publication
from app.main import app
from app.schemas.publication import SearchResult

client = TestClient(app)
URL = "/api/v1/publications"
SEARCH = "app.api.routes.publications.search_works"


def test_build_filter_empty():
    assert build_filter(None, None, False) == ""


def test_build_filter_with_all_options():
    assert build_filter(2020, 2022, True) == (
        "from_publication_date:2020-01-01,"
        "to_publication_date:2022-12-31,"
        "open_access.is_oa:true"
    )


def test_to_publication_maps_fields():
    item = {
        "id": "https://openalex.org/W123",
        "display_name": "Um artigo",
        "publication_year": 2021,
        "authorships": [{"author": {"display_name": "Ana"}}],
        "primary_location": {"source": {"display_name": "Revista"}},
        "cited_by_count": 7,
        "open_access": {"is_oa": True},
    }
    publication = to_publication(item)
    assert publication.id == "W123"
    assert publication.authors == ["Ana"]
    assert publication.source == "Revista"
    assert publication.is_open_access is True


def test_to_publication_handles_missing_fields():
    publication = to_publication(
        {"id": "https://openalex.org/W1", "primary_location": None}
    )
    assert publication.title == "Sem título"
    assert publication.authors == []
    assert publication.source is None


def test_search_passes_filters(monkeypatch):
    received = []

    async def fake_search(*args):
        received.extend(args)
        return SearchResult(total=0, page=1, results=[])

    monkeypatch.setattr(SEARCH, fake_search)
    response = client.get(URL, params={"q": "dados", "year_from": 2020, "open_access": True})

    assert response.status_code == 200
    assert received == ["dados", 1, 2020, None, True, "relevance"]


def test_search_rejects_invalid_year_range():
    response = client.get(URL, params={"q": "dados", "year_from": 2022, "year_to": 2020})
    assert response.status_code == 422


def test_search_rejects_short_query():
    assert client.get(URL, params={"q": "a"}).status_code == 422


def test_search_returns_502_when_openalex_fails(monkeypatch):
    async def fake_search(*args):
        raise httpx.ConnectError("sem conexao")

    monkeypatch.setattr(SEARCH, fake_search)
    assert client.get(URL, params={"q": "dados"}).status_code == 502
