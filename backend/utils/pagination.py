from typing import Optional
from pydantic import BaseModel


class PaginationParams(BaseModel):
    page: int = 1
    per_page: int = 20


class PaginatedResponse(BaseModel):
    data: list
    total: int
    page: int
    per_page: int
    total_pages: int


def paginate_query(query_result: list, total: int, page: int, per_page: int) -> dict:
    total_pages = max(1, (total + per_page - 1) // per_page)
    return {
        "data": query_result,
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": total_pages,
    }


def build_range(page: int, per_page: int) -> tuple[int, int]:
    start = (page - 1) * per_page
    end = start + per_page - 1
    return start, end
