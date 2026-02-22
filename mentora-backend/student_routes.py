from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_mail import Mail, Message
from models import db, User, Student, Mentor, Contact

student_bp = Blueprint('students', __name__, url_prefix='/api/students')

@student_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get student dashboard data"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'student':
        return jsonify({'error': 'Unauthorized'}), 403

    student = user.student_profile
    if not student:
        return jsonify({'error': 'Student profile not found'}), 404

    # Get stats
    contacts_sent = Contact.query.filter_by(student_id=student.id).count()

    return jsonify({
        'student': student.to_dict(),
        'stats': {
            'contacts_sent': contacts_sent
        }
    }), 200

@student_bp.route('/mentors', methods=['GET'])
@jwt_required()
def browse_mentors():
    """Browse all approved mentors with search and filters"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    search = request.args.get('search', '', type=str)
    expertise = request.args.get('expertise', '', type=str)
    min_exp = request.args.get('min_exp', 0, type=int)
    max_rate = request.args.get('max_rate', 10000, type=float)
    sort_by = request.args.get('sort_by', 'latest', type=str)  # latest, rating, price_low, price_high

    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'student':
        return jsonify({'error': 'Unauthorized'}), 403

    # Base query - only approved mentors
    query = Mentor.query.filter_by(approval_status='approved').join(User)

    # Apply filters
    if search:
        query = query.filter(
            (User.first_name.ilike(f'%{search}%')) |
            (User.last_name.ilike(f'%{search}%')) |
            (Mentor.expertise.ilike(f'%{search}%'))
        )

    if expertise:
        query = query.filter(Mentor.expertise.ilike(f'%{expertise}%'))

    if min_exp > 0:
        query = query.filter(Mentor.experience_years >= min_exp)

    query = query.filter(Mentor.hourly_rate <= max_rate)

    # Apply sorting
    if sort_by == 'price_high':
        query = query.order_by(Mentor.hourly_rate.desc())
    elif sort_by == 'price_low':
        query = query.order_by(Mentor.hourly_rate.asc())
    elif sort_by == 'latest':
        query = query.order_by(Mentor.created_at.desc())

    mentors = query.paginate(page=page, per_page=per_page)

    return jsonify({
        'mentors': [m.to_dict(include_email=False) for m in mentors.items],
        'total': mentors.total,
        'pages': mentors.pages,
        'current_page': page
    }), 200

@student_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_student_profile():
    """Get current student's profile"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'student':
        return jsonify({'error': 'Unauthorized'}), 403

    student = user.student_profile
    if not student:
        return jsonify({'error': 'Student profile not found'}), 404

    return jsonify(student.to_dict()), 200

@student_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_student_profile():
    """Update student profile"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'student':
        return jsonify({'error': 'Unauthorized'}), 403

    student = user.student_profile
    if not student:
        return jsonify({'error': 'Student profile not found'}), 404

    data = request.get_json()

    if 'headline' in data:
        student.headline = data['headline']
    if 'bio' in data:
        student.bio = data['bio']

    try:
        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully',
            'student': student.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@student_bp.route('/contact-mentor', methods=['POST'])
@jwt_required()
def contact_mentor():
    """Send contact message to mentor"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'student':
        return jsonify({'error': 'Unauthorized'}), 403

    student = user.student_profile
    if not student:
        return jsonify({'error': 'Student profile not found'}), 404

    data = request.get_json()

    if not all(k in data for k in ['mentor_id', 'message']):
        return jsonify({'error': 'Missing required fields'}), 400

    mentor = Mentor.query.get(data['mentor_id'])
    if not mentor or mentor.approval_status != 'approved':
        return jsonify({'error': 'Mentor not found'}), 404

    try:
        # Create contact record
        contact = Contact(
            mentor_id=mentor.id,
            student_id=student.id,
            student_email=user.email,
            student_name=f"{user.first_name} {user.last_name}",
            student_phone=data.get('phone', ''),
            message=data['message']
        )
        db.session.add(contact)

        # Send email to mentor
        try:
            mail = Mail(current_app)
            msg = Message(
                subject=f'New contact from {user.first_name} {user.last_name}',
                recipients=[mentor.user.email],
                body=f"""
You have received a new contact request on Mentora.

From: {user.first_name} {user.last_name}
Email: {user.email}
Phone: {data.get('phone', 'Not provided')}

Message:
{data['message']}

---
Log in to your dashboard to see all contacts and social links.
                """
            )
            mail.send(msg)
        except Exception as mail_error:
            print(f"Email sending failed: {mail_error}")
            # Don't fail completely if email fails

        db.session.commit()

        return jsonify({
            'message': 'Contact sent successfully',
            'contact': contact.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@student_bp.route('/contacts', methods=['GET'])
@jwt_required()
def get_my_contacts():
    """Get all contacts sent by student"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'student':
        return jsonify({'error': 'Unauthorized'}), 403

    student = user.student_profile
    if not student:
        return jsonify({'error': 'Student profile not found'}), 404

    contacts = Contact.query.filter_by(student_id=student.id).order_by(Contact.created_at.desc()).all()

    return jsonify({
        'contacts': [c.to_dict() for c in contacts]
    }), 200
