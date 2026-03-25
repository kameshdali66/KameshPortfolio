"""
Admin Router - Production-Ready CRUD Operations
With pagination, validation, and error handling
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Project, BlogPost, Skill, Experience, Booking, ContactMessage
from app.schemas import (
    ProjectCreate, ProjectUpdate, ProjectResponse,
    BlogPostCreate, BlogPostUpdate, BlogPostResponse,
    SkillCreate, SkillUpdate, SkillResponse,
    ExperienceCreate, ExperienceUpdate, ExperienceResponse,
    BookingUpdate, BookingResponse,
    ContactMessageResponse,
)
from app.auth import get_current_user
from app.utils import PaginationParams, paginate, PaginatedResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/admin", tags=["Admin"])


# ============ Projects ============
@router.get("/projects", response_model=PaginatedResponse[ProjectResponse])
def list_projects(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List all projects with pagination"""
    query = db.query(Project).order_by(Project.display_order)
    return paginate(query, PaginationParams(page=page, page_size=page_size))


@router.post("/projects", response_model=ProjectResponse, status_code=201)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Create a new project"""
    db_project = Project(**project.model_dump())
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    logger.info(f"Created project: {db_project.id} - {db_project.title}")
    return db_project


@router.put("/projects/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Update an existing project"""
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    for key, value in project.model_dump().items():
        setattr(db_project, key, value)

    db.commit()
    db.refresh(db_project)
    logger.info(f"Updated project: {db_project.id}")
    return db_project


@router.delete("/projects/{project_id}", status_code=204)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Delete a project"""
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    db.delete(db_project)
    db.commit()
    logger.info(f"Deleted project: {project_id}")
    return None


# ============ Blog Posts ============
@router.get("/blog", response_model=PaginatedResponse[BlogPostResponse])
def list_blog_posts(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List all blog posts with pagination"""
    query = db.query(BlogPost).order_by(BlogPost.published_at.desc())
    return paginate(query, PaginationParams(page=page, page_size=page_size))


@router.post("/blog", response_model=BlogPostResponse, status_code=201)
def create_blog_post(
    post: BlogPostCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Create a new blog post"""
    db_post = BlogPost(**post.model_dump())
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    logger.info(f"Created blog post: {db_post.id} - {db_post.title}")
    return db_post


@router.put("/blog/{post_id}", response_model=BlogPostResponse)
def update_blog_post(
    post_id: int,
    post: BlogPostUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Update a blog post"""
    db_post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Blog post not found")

    for key, value in post.model_dump().items():
        setattr(db_post, key, value)

    db.commit()
    db.refresh(db_post)
    logger.info(f"Updated blog post: {db_post.id}")
    return db_post


@router.delete("/blog/{post_id}", status_code=204)
def delete_blog_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Delete a blog post"""
    db_post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Blog post not found")

    db.delete(db_post)
    db.commit()
    logger.info(f"Deleted blog post: {post_id}")
    return None


# ============ Skills ============
@router.get("/skills", response_model=PaginatedResponse[SkillResponse])
def list_skills(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    category: Optional[str] = Query(None, description="Filter by category"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List all skills with optional category filter"""
    query = db.query(Skill)
    if category:
        query = query.filter(Skill.category == category)
    query = query.order_by(Skill.display_order, Skill.name)
    return paginate(query, PaginationParams(page=page, page_size=page_size))


@router.post("/skills", response_model=SkillResponse, status_code=201)
def create_skill(
    skill: SkillCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Create a new skill"""
    db_skill = Skill(**skill.model_dump())
    db.add(db_skill)
    db.commit()
    db.refresh(db_skill)
    logger.info(f"Created skill: {db_skill.id} - {db_skill.name}")
    return db_skill


@router.put("/skills/{skill_id}", response_model=SkillResponse)
def update_skill(
    skill_id: int,
    skill: SkillUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Update a skill"""
    db_skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not db_skill:
        raise HTTPException(status_code=404, detail="Skill not found")

    for key, value in skill.model_dump().items():
        setattr(db_skill, key, value)

    db.commit()
    db.refresh(db_skill)
    logger.info(f"Updated skill: {db_skill.id}")
    return db_skill


@router.delete("/skills/{skill_id}", status_code=204)
def delete_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Delete a skill"""
    db_skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not db_skill:
        raise HTTPException(status_code=404, detail="Skill not found")

    db.delete(db_skill)
    db.commit()
    logger.info(f"Deleted skill: {skill_id}")
    return None


# ============ Experience ============
@router.get("/experience", response_model=PaginatedResponse[ExperienceResponse])
def list_experiences(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List all experiences with pagination"""
    query = db.query(Experience).order_by(
        Experience.display_order, Experience.start_date.desc()
    )
    return paginate(query, PaginationParams(page=page, page_size=page_size))


@router.post("/experience", response_model=ExperienceResponse, status_code=201)
def create_experience(
    exp: ExperienceCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Create a new experience"""
    db_exp = Experience(**exp.model_dump())
    db.add(db_exp)
    db.commit()
    db.refresh(db_exp)
    logger.info(f"Created experience: {db_exp.id} - {db_exp.role} at {db_exp.company}")
    return db_exp


@router.put("/experience/{exp_id}", response_model=ExperienceResponse)
def update_experience(
    exp_id: int,
    exp: ExperienceUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Update an experience"""
    db_exp = db.query(Experience).filter(Experience.id == exp_id).first()
    if not db_exp:
        raise HTTPException(status_code=404, detail="Experience not found")

    for key, value in exp.model_dump().items():
        setattr(db_exp, key, value)

    db.commit()
    db.refresh(db_exp)
    logger.info(f"Updated experience: {db_exp.id}")
    return db_exp


@router.delete("/experience/{exp_id}", status_code=204)
def delete_experience(
    exp_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Delete an experience"""
    db_exp = db.query(Experience).filter(Experience.id == exp_id).first()
    if not db_exp:
        raise HTTPException(status_code=404, detail="Experience not found")

    db.delete(db_exp)
    db.commit()
    logger.info(f"Deleted experience: {exp_id}")
    return None


# ============ Bookings ============
@router.get("/bookings", response_model=PaginatedResponse[BookingResponse])
def list_bookings(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None, description="Filter by status"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List all bookings with optional status filter"""
    query = db.query(Booking)
    if status:
        query = query.filter(Booking.status == status)
    query = query.order_by(Booking.booking_date.desc(), Booking.timeslot)
    return paginate(query, PaginationParams(page=page, page_size=page_size))


@router.put("/bookings/{booking_id}", response_model=BookingResponse)
def update_booking(
    booking_id: int,
    booking: BookingUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Update booking status"""
    db_booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    old_status = db_booking.status
    db_booking.status = booking.status
    db.commit()
    db.refresh(db_booking)
    logger.info(f"Updated booking {booking_id}: {old_status} -> {booking.status}")
    return db_booking


# ============ Messages ============
@router.get("/messages", response_model=PaginatedResponse[ContactMessageResponse])
def list_messages(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List all contact messages with pagination"""
    query = db.query(ContactMessage).order_by(ContactMessage.created_at.desc())
    return paginate(query, PaginationParams(page=page, page_size=page_size))


@router.delete("/messages/{message_id}", status_code=204)
def delete_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Delete a contact message"""
    db_message = (
        db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    )
    if not db_message:
        raise HTTPException(status_code=404, detail="Message not found")

    db.delete(db_message)
    db.commit()
    logger.info(f"Deleted message: {message_id}")
    return None
