from pydantic import BaseModel


class Publication(BaseModel):
    id: str
    title: str
    year: int | None
    authors: list[str]
    source: str | None
    cited_by_count: int
    doi: str | None
    is_open_access: bool


class SearchResult(BaseModel):
    total: int
    page: int
    results: list[Publication]


class Topic(BaseModel):
    name: str
    score: float


class PublicationDetail(Publication):
    abstract: str | None
    topics: list[Topic]
    keywords: list[str]
    references_count: int
