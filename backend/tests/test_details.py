import httpx
from fastapi.testclient import TestClient

from app.integrations.openalex import rebuild_abstract, to_detail
from app.main import app

client = TestClient(app)
URL = "/api/v1/publications"


def test_rebuild_abstract_orders_words():
    assert rebuild_abstract({"mundo": [1], "Olá": [0]}) == "Olá mundo"


def test_rebuild_abstract_missing():
    assert rebuild_abstract(None) is None


def test_to_detail_maps_extra_fields():
    detail = to_detail(
        {
            "id": "https://openalex.org/W1",
            "topics": [{"display_name": "Tema", "score": 0.9}],
            "keywords": [{"display_name": "Palavra"}],
            "referenced_works": ["a", "b"],
        }
    )
    assert detail.topics[0].name == "Tema"
    assert detail.keywords == ["Palavra"]
    assert detail.references_count == 2
    assert detail.abstract is None


def test_detail_rejects_invalid_id():
    assert client.get(f"{URL}/abc").status_code == 422


def test_detail_returns_404(monkeypatch):
    async def fake_get_work(work_id):
        request = httpx.Request("GET", "https://api.openalex.org")
        response = httpx.Response(404, request=request)
        raise httpx.HTTPStatusError("not found", request=request, response=response)

    monkeypatch.setattr("app.api.routes.publications.get_work", fake_get_work)
    assert client.get(f"{URL}/W999").status_code == 404
