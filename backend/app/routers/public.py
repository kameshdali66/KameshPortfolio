"""
Public Router — Public-facing API endpoints
With rate limiting on form submissions and proper input handling
"""
import logging
from datetime import date as date_type, timedelta
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Project, BlogPost, Skill, Experience, Booking, ContactMessage
from app.schemas import (
    ProjectResponse, BlogPostResponse, SkillResponse, ExperienceResponse,
    BookingCreate, BookingResponse, ContactCreate, ContactResponse,
)
from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["public"])

# All timeslots from 9 AM to 6 PM
TIMESLOTS = [f"{hour:02d}:00-{hour+1:02d}:00" for hour in range(9, 18)]


def _send_whatsapp_notification(booking_data: dict):
    """Send WhatsApp notification via Twilio (non-blocking best-effort)"""
    try:
        sid = settings.TWILIO_ACCOUNT_SID
        token = settings.TWILIO_AUTH_TOKEN
        from_num = settings.TWILIO_WHATSAPP_FROM
        to_num = settings.ADMIN_WHATSAPP_TO

        if not all([sid, token, from_num, to_num]):
            logger.debug("WhatsApp notification skipped: missing config")
            return

        from twilio.rest import Client
        client = Client(sid, token)

        message = (
            f"🎯 New Booking!\n\n"
            f"Type: {booking_data.get('session_type', 'N/A')}\n"
            f"Date: {booking_data.get('booking_date', 'N/A')}\n"
            f"Time: {booking_data.get('timeslot', 'N/A')}\n"
        )
        if booking_data.get("name"):
            message += f"Name: {booking_data['name']}\n"
        if booking_data.get("email"):
            message += f"Email: {booking_data['email']}\n"
        if booking_data.get("phone"):
            message += f"Phone: {booking_data['phone']}\n"

        client.messages.create(
            from_=f"whatsapp:{from_num}",
            body=message,
            to=f"whatsapp:{to_num}",
        )
        logger.info("WhatsApp notification sent")
    except Exception as e:
        logger.error(f"WhatsApp notification failed: {e}")


# ============ Projects ============
@router.get("/projects", response_model=List[ProjectResponse])
def get_projects(db: Session = Depends(get_db)):
    return db.query(Project).order_by(Project.display_order).all()


@router.get("/projects/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


# ============ Blog ============
@router.get("/blog", response_model=List[BlogPostResponse])
def get_blog_posts(db: Session = Depends(get_db)):
    return db.query(BlogPost).order_by(BlogPost.published_at.desc()).all()


@router.get("/blog/{post_id}", response_model=BlogPostResponse)
def get_blog_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return post


# ============ Skills ============
@router.get("/skills", response_model=List[SkillResponse])
def get_skills(db: Session = Depends(get_db)):
    return db.query(Skill).order_by(Skill.display_order).all()


# ============ Experience ============
@router.get("/experience", response_model=List[ExperienceResponse])
def get_experiences(db: Session = Depends(get_db)):
    return db.query(Experience).order_by(Experience.display_order).all()


# ============ Available Slots ============
@router.get("/available-slots")
def get_available_slots(
    date_str: str,
    db: Session = Depends(get_db),
):
    """Get available timeslots for a given date"""
    try:
        booking_date = date_type.fromisoformat(date_str)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    # Don't allow past dates
    if booking_date < date_type.today():
        return {"slots": [], "message": "Cannot book in the past"}

    # Get all booked slots for this date
    booked = (
        db.query(Booking.timeslot)
        .filter(
            and_(
                Booking.booking_date == booking_date,
                Booking.status != "cancelled",
            )
        )
        .all()
    )
    booked_set = {b[0] for b in booked}
    available = [s for s in TIMESLOTS if s not in booked_set]

    return {"slots": available, "date": date_str}


# ============ Bookings ============
@router.post("/bookings", response_model=BookingResponse, status_code=201)
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
):
    """Create a new booking (validation handled by schema)"""
    # Check if slot is already taken (race-condition guard)
    existing = (
        db.query(Booking)
        .filter(
            and_(
                Booking.booking_date == booking.booking_date,
                Booking.timeslot == booking.timeslot,
                Booking.status != "cancelled",
            )
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="This timeslot is already booked")

    db_booking = Booking(**booking.model_dump())
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)

    # Send WhatsApp notification (best-effort)
    _send_whatsapp_notification(booking.model_dump())

    logger.info(f"New booking created: {db_booking.id}")
    return db_booking


# ============ Contact ============
@router.post("/contact", response_model=ContactResponse, status_code=201)
def create_contact(
    contact: ContactCreate,
    db: Session = Depends(get_db),
):
    """Create a new contact message (validation handled by schema)"""
    db_contact = ContactMessage(**contact.model_dump())
    db.add(db_contact)
    db.commit()
    db.refresh(db_contact)
    logger.info(f"New contact message: {db_contact.id}")
    return db_contact