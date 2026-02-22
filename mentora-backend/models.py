from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    first_name = db.Column(db.String(120), nullable=False)
    last_name = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'super_admin', 'mentor', 'student'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    mentor_profile = db.relationship('Mentor', backref='user', uselist=False, cascade='all, delete-orphan')
    student_profile = db.relationship('Student', backref='user', uselist=False, cascade='all, delete-orphan')

    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Check if provided password matches hash"""
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        """Convert user to dictionary"""
        return {
            'id': self.id,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'role': self.role,
            'created_at': self.created_at.isoformat()
        }

class Mentor(db.Model):
    __tablename__ = 'mentors'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    bio = db.Column(db.Text, nullable=True)
    expertise = db.Column(db.String(500), nullable=True)  # Comma-separated
    experience_years = db.Column(db.Integer, nullable=True)
    monthly_rate = db.Column(db.Float, nullable=True)
    hourly_rate = db.Column(db.Float, nullable=True)
    profile_photo_url = db.Column(db.String(500), nullable=True)
    instagram_url = db.Column(db.String(255), nullable=True)
    facebook_url = db.Column(db.String(255), nullable=True)
    age = db.Column(db.Integer, nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    university = db.Column(db.String(255), nullable=True)
    education = db.Column(db.String(255), nullable=True)
    city = db.Column(db.String(255), nullable=True)
    resume_url = db.Column(db.String(500), nullable=True)
    student_id = db.Column(db.String(100), nullable=True)
    approval_status = db.Column(db.String(20), default='pending_payment')  # pending_payment, pending_approval, approved, rejected
    rejected_reason = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    payments = db.relationship('Payment', backref='mentor', lazy=True, cascade='all, delete-orphan')
    contacts = db.relationship('Contact', backref='mentor', lazy=True, cascade='all, delete-orphan')

    def to_dict(self, include_email=True, include_student_id=False):
        """Convert mentor to dictionary"""
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'bio': self.bio,
            'expertise': self.expertise,
            'experience_years': self.experience_years,
            'hourly_rate': self.hourly_rate,
            'monthly_rate': self.monthly_rate,
            'profile_photo_url': self.profile_photo_url,
            'instagram_url': self.instagram_url,
            'facebook_url': self.facebook_url,
            'age': self.age,
            'gender': self.gender,
            'university': self.university,
            'education': self.education,
            'city': self.city,
            'resume_url': self.resume_url,
            'approval_status': self.approval_status,
            'created_at': self.created_at.isoformat()
        }
        if include_email:
            data['email'] = self.user.email
        if include_student_id and self.student_id:
            data['student_id'] = self.student_id
        return data

class Student(db.Model):
    __tablename__ = 'students'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    headline = db.Column(db.String(255), nullable=True)
    bio = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    contacts = db.relationship('Contact', backref='student', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        """Convert student to dictionary"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'email': self.user.email,
            'headline': self.headline,
            'bio': self.bio,
            'created_at': self.created_at.isoformat()
        }

class Payment(db.Model):
    __tablename__ = 'payments'

    id = db.Column(db.Integer, primary_key=True)
    mentor_id = db.Column(db.Integer, db.ForeignKey('mentors.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(10), default='INR')
    razorpay_order_id = db.Column(db.String(255), nullable=True)
    razorpay_payment_id = db.Column(db.String(255), nullable=True, unique=True)
    razorpay_signature = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(20), default='pending')  # pending, completed, failed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """Convert payment to dictionary"""
        return {
            'id': self.id,
            'mentor_id': self.mentor_id,
            'amount': self.amount,
            'currency': self.currency,
            'razorpay_order_id': self.razorpay_order_id,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }

class Contact(db.Model):
    __tablename__ = 'contacts'

    id = db.Column(db.Integer, primary_key=True)
    mentor_id = db.Column(db.Integer, db.ForeignKey('mentors.id'), nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=True)
    student_email = db.Column(db.String(120), nullable=False)
    student_name = db.Column(db.String(120), nullable=False)
    student_phone = db.Column(db.String(20), nullable=True)
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='sent')  # sent, read, replied
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        """Convert contact to dictionary"""
        return {
            'id': self.id,
            'mentor_id': self.mentor_id,
            'mentor_name': f"{self.mentor.user.first_name} {self.mentor.user.last_name}",
            'student_email': self.student_email,
            'student_name': self.student_name,
            'student_phone': self.student_phone,
            'message': self.message,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }
