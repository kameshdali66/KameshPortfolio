from sqlalchemy import Column, Integer, String, Text, DateTime, Date, JSON, Boolean
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    password_hash = Column(String(255))
    created_at = Column(DateTime, default=func.now())


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200))
    description = Column(Text)
    tech_stack = Column(Text)  # JSON string
    image_url = Column(String(500))
    github_url = Column(String(500))
    live_url = Column(String(500))
    display_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())


class BlogPost(Base):
    __tablename__ = "blog_posts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(300))
    content = Column(Text)
    excerpt = Column(String(500))
    published_at = Column(DateTime, default=func.now())
    read_time_minutes = Column(Integer, default=5)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    category = Column(String(50))  # language/framework/tool/soft
    icon = Column(String(100))
    display_order = Column(Integer, default=0)


class Experience(Base):
    __tablename__ = "experiences"

    id = Column(Integer, primary_key=True, index=True)
    company = Column(String(200))
    role = Column(String(200))
    start_date = Column(Date)
    end_date = Column(Date, nullable=True)
    description = Column(Text)
    display_order = Column(Integer, default=0)


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=True)
    email = Column(String(200), nullable=True)
    phone = Column(String(20), nullable=True)
    session_type = Column(String(50))  # interview/counseling
    booking_date = Column(Date)
    timeslot = Column(String(20))
    notes = Column(Text, nullable=True)
    status = Column(String(20), default="pending")  # pending/confirmed/cancelled
    created_at = Column(DateTime, default=func.now())


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=True)
    email = Column(String(200), nullable=True)
    message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=func.now())