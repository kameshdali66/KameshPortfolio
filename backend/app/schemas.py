"""
Pydantic Schemas with proper input validation
"""
from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import datetime, date
import re


# Auth Schemas
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=50)
    password: str = Field(..., min_length=1, max_length=128)


class Token(BaseModel):
    access_token: str
    token_type: str


# Project Schemas
class ProjectBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=5000)
    tech_stack: Optional[str] = "[]"
    image_url: Optional[str] = Field("", max_length=500)
    github_url: Optional[str] = Field("", max_length=500)
    live_url: Optional[str] = Field("", max_length=500)
    display_order: int = Field(0, ge=0)

    @field_validator("tech_stack")
    @classmethod
    def validate_tech_stack_json(cls, v: str) -> str:
        """Ensure tech_stack is valid JSON array"""
        import json
        try:
            parsed = json.loads(v or "[]")
            if not isinstance(parsed, list):
                raise ValueError("tech_stack must be a JSON array")
            return v
        except json.JSONDecodeError:
            raise ValueError("tech_stack must be valid JSON")


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    pass


class ProjectResponse(ProjectBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# Blog Schemas
class BlogPostBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    content: str = Field(..., min_length=1, max_length=100000)
    excerpt: Optional[str] = Field("", max_length=500)
    read_time_minutes: int = Field(5, ge=1, le=120)


class BlogPostCreate(BlogPostBase):
    pass


class BlogPostUpdate(BlogPostBase):
    pass


class BlogPostResponse(BlogPostBase):
    id: int
    published_at: datetime
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# Skill Schemas
class SkillBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    category: str = Field(..., min_length=1, max_length=50)
    icon: Optional[str] = Field("", max_length=100)
    display_order: int = Field(0, ge=0)


class SkillCreate(SkillBase):
    pass


class SkillUpdate(SkillBase):
    pass


class SkillResponse(SkillBase):
    id: int

    model_config = {"from_attributes": True}


# Experience Schemas
class ExperienceBase(BaseModel):
    company: str = Field(..., min_length=1, max_length=200)
    role: str = Field(..., min_length=1, max_length=200)
    start_date: date
    end_date: Optional[date] = None
    description: str = Field("", max_length=5000)
    display_order: int = Field(0, ge=0)

    @field_validator("end_date")
    @classmethod
    def end_date_after_start(cls, v, info):
        if v and info.data.get("start_date") and v < info.data["start_date"]:
            raise ValueError("end_date must be after start_date")
        return v


class ExperienceCreate(ExperienceBase):
    pass


class ExperienceUpdate(ExperienceBase):
    pass


class ExperienceResponse(ExperienceBase):
    id: int

    model_config = {"from_attributes": True}


# Booking Schemas
class BookingCreate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=20)
    session_type: str = Field(..., pattern=r"^(interview|counseling)$")
    booking_date: date
    timeslot: str = Field(..., pattern=r"^\d{2}:\d{2}-\d{2}:\d{2}$")
    notes: Optional[str] = Field(None, max_length=2000)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v):
        if v and not re.match(r"^[\d\s\+\-\(\)]{7,20}$", v):
            raise ValueError("Invalid phone number format")
        return v

    @field_validator("booking_date")
    @classmethod
    def booking_date_not_in_past(cls, v):
        if v < date.today():
            raise ValueError("Cannot book a date in the past")
        return v


class BookingUpdate(BaseModel):
    status: str = Field(..., pattern=r"^(pending|confirmed|cancelled)$")


class BookingResponse(BookingCreate):
    id: int
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


# Contact Schemas
class ContactCreate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    message: Optional[str] = Field(None, min_length=1, max_length=5000)


class ContactResponse(ContactCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# Alias for consistency
ContactMessageResponse = ContactResponse
