"""
Pagination utilities for API responses
"""
from typing import Generic, TypeVar, List
from pydantic import BaseModel


T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    """Standard paginated response format"""
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_prev: bool


class PaginationParams(BaseModel):
    """Pagination query parameters"""
    page: int = 1
    page_size: int = 20
    
    @property
    def offset(self) -> int:
        return (self.page - 1) * self.page_size
    
    @property
    def limit(self) -> int:
        return self.page_size


def paginate(query, pagination: PaginationParams):
    """
    Apply pagination to a SQLAlchemy query
    
    Returns: (items, total_count)
    """
    # Get total count
    total = query.count()
    
    # Apply pagination
    items = (
        query
        .offset(pagination.offset)
        .limit(pagination.limit)
        .all()
    )
    
    # Calculate pagination metadata
    total_pages = (total + pagination.page_size - 1) // pagination.page_size
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=total_pages,
        has_next=pagination.page < total_pages,
        has_prev=pagination.page > 1
    )
