from app.integrations.openalex import build_params


def test_sort_by_citations():
    params = build_params("dados", 1, None, None, False, "citations")
    assert params["sort"] == "cited_by_count:desc"


def test_sort_by_date_excludes_future():
    params = build_params("dados", 1, None, None, False, "date")
    assert params["sort"] == "publication_date:desc"
    assert params["filter"].startswith("to_publication_date:")
