from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_mail import Mail, Message
from models import db, User, Mentor, Student, Payment, Contact
from datetime import datetime

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def check_admin(user):
    """Check if user is super admin"""
    return user and user.role == 'super_admin'

@admin_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get admin dashboard overview"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not check_admin(user):
        return jsonify({'error': 'Unauthorized'}), 403

    stats = {
        'total_users': User.query.count(),
        'total_mentors': Mentor.query.count(),
        'total_students': User.query.filter_by(role='student').count(),
        'pending_mentors': Mentor.query.filter_by(approval_status='pending_approval').count(),
        'approved_mentors': Mentor.query.filter_by(approval_status='approved').count(),
        'total_payments': Payment.query.filter_by(status='completed').count(),
        'total_revenue': db.session.query(db.func.sum(Payment.amount)).filter_by(status='completed').scalar() or 0
    }

    return jsonify(stats), 200

@admin_bp.route('/pending-mentors', methods=['GET'])
@jwt_required()
def get_pending_mentors():
    """Get list of mentors pending approval"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not check_admin(user):
        return jsonify({'error': 'Unauthorized'}), 403

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)

    mentors = Mentor.query.filter_by(approval_status='pending_approval').paginate(page=page, per_page=per_page)

    return jsonify({
        'mentors': [m.to_dict() for m in mentors.items],
        'total': mentors.total,
        'pages': mentors.pages,
        'current_page': page
    }), 200

@admin_bp.route('/mentors/<int:mentor_id>/approve', methods=['POST'])
@jwt_required()
def approve_mentor(mentor_id):
    """Approve a mentor"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not check_admin(user):
        return jsonify({'error': 'Unauthorized'}), 403

    mentor = Mentor.query.get(mentor_id)
    if not mentor:
        return jsonify({'error': 'Mentor not found'}), 404

    try:
        mentor.approval_status = 'approved'
        mentor.updated_at = datetime.utcnow()

        # Send approval email to mentor
        try:
            mail = Mail(current_app)
            msg = Message(
                subject='Your Mentora Profile Has Been Approved!',
                recipients=[mentor.user.email],
                body=f"""
Hello {mentor.user.first_name},

Congratulations! Your mentor profile on Mentora has been approved and is now visible to students.

You can now:
- View student inquiries in your dashboard
- Update your profile information at any time
- Manage your hourly rate and availability

Login to your dashboard: [Dashboard URL]

Best regards,
Mentora Team
            """
            )
            mail.send(msg)
        except Exception as mail_error:
            print(f"Email sending failed: {mail_error}")

        db.session.commit()

        return jsonify({
            'message': 'Mentor approved successfully',
            'mentor': mentor.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/mentors/<int:mentor_id>/reject', methods=['POST'])
@jwt_required()
def reject_mentor(mentor_id):
    """Reject a mentor"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not check_admin(user):
        return jsonify({'error': 'Unauthorized'}), 403

    mentor = Mentor.query.get(mentor_id)
    if not mentor:
        return jsonify({'error': 'Mentor not found'}), 404

    data = request.get_json()
    reason = data.get('reason', 'Your profile does not meet our requirements.')

    try:
        mentor.approval_status = 'rejected'
        mentor.rejected_reason = reason
        mentor.updated_at = datetime.utcnow()

        # Send rejection email
        try:
            mail = Mail(current_app)
            msg = Message(
                subject='Mentora Profile Review',
                recipients=[mentor.user.email],
                body=f"""
Hello {mentor.user.first_name},

Thank you for applying to become a mentor on Mentora.

Unfortunately, your application could not be approved at this time.

Reason: {reason}

You can reapply with updated information in your dashboard.

Best regards,
Mentora Team
            """
            )
            mail.send(msg)
        except Exception as mail_error:
            print(f"Email sending failed: {mail_error}")

        db.session.commit()

        return jsonify({
            'message': 'Mentor rejected',
            'mentor': mentor.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def get_all_users():
    """Get all users"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not check_admin(user):
        return jsonify({'error': 'Unauthorized'}), 403

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    role = request.args.get('role', '', type=str)

    query = User.query
    if role:
        query = query.filter_by(role=role)

    users = query.paginate(page=page, per_page=per_page)

    return jsonify({
        'users': [u.to_dict() for u in users.items],
        'total': users.total,
        'pages': users.pages,
        'current_page': page
    }), 200

@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user(user_id):
    """Get user details"""
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not check_admin(admin):
        return jsonify({'error': 'Unauthorized'}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify(user.to_dict()), 200

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    """Delete a user"""
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not check_admin(admin):
        return jsonify({'error': 'Unauthorized'}), 403

    if user_id == admin_id:
        return jsonify({'error': 'Cannot delete yourself'}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    try:
        db.session.delete(user)
        db.session.commit()
        return jsonify({'message': 'User deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users/<int:user_id>', methods=['PUT'])
@jwt_required()
def update_user(user_id):
    """Update a user's basic information"""
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not check_admin(admin):
        return jsonify({'error': 'Unauthorized'}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json()

    try:
        if 'first_name' in data:
            user.first_name = data['first_name']
        if 'last_name' in data:
            user.last_name = data['last_name']
        if 'email' in data and data['email'] != user.email:
            # Check if email already exists
            existing = User.query.filter_by(email=data['email']).first()
            if existing:
                return jsonify({'error': 'Email already in use'}), 400
            user.email = data['email']
        if 'role' in data:
            user.role = data['role']

        db.session.commit()
        return jsonify({
            'message': 'User updated successfully',
            'user': user.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/users/<int:user_id>/details', methods=['GET'])
@jwt_required()
def get_user_details(user_id):
    """Get detailed information about a user including mentor/student profile"""
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not check_admin(admin):
        return jsonify({'error': 'Unauthorized'}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    user_data = user.to_dict()
    
    if user.role == 'mentor' and user.mentor_profile:
        user_data['mentor_profile'] = user.mentor_profile.to_dict()
    
    if user.role == 'student' and user.student_profile:
        user_data['student_profile'] = user.student_profile.to_dict()

    return jsonify(user_data), 200

@admin_bp.route('/mentors/<int:mentor_id>/profile', methods=['PUT'])
@jwt_required()
def update_mentor_profile(mentor_id):
    """Update mentor profile as admin"""
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not check_admin(admin):
        return jsonify({'error': 'Unauthorized'}), 403

    mentor = Mentor.query.get(mentor_id)
    if not mentor:
        return jsonify({'error': 'Mentor not found'}), 404

    data = request.get_json()

    try:
        if 'bio' in data:
            mentor.bio = data['bio']
        if 'expertise' in data:
            mentor.expertise = data['expertise']
        if 'experience_years' in data:
            # Convert empty string to None for optional integer field
            mentor.experience_years = int(data['experience_years']) if data['experience_years'] else None
        if 'hourly_rate' in data:
            # Convert empty string to None for optional float field
            mentor.hourly_rate = float(data['hourly_rate']) if data['hourly_rate'] else None
        if 'monthly_rate' in data:
            # Convert empty string to None for optional float field
            mentor.monthly_rate = float(data['monthly_rate']) if data['monthly_rate'] else None
        if 'age' in data:
            # Convert empty string to None for optional integer field
            mentor.age = int(data['age']) if data['age'] else None
        if 'gender' in data:
            mentor.gender = data['gender']
        if 'university' in data:
            mentor.university = data['university']
        if 'education' in data:
            mentor.education = data['education']
        if 'city' in data:
            mentor.city = data['city']
        if 'resume_url' in data:
            mentor.resume_url = data['resume_url']
        if 'student_id' in data:
            mentor.student_id = data['student_id']
        if 'approval_status' in data:
            mentor.approval_status = data['approval_status']

        mentor.updated_at = datetime.utcnow()
        db.session.commit()
        return jsonify({
            'message': 'Mentor profile updated successfully',
            'mentor': mentor.to_dict(include_student_id=True)
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/students/<int:student_id>/profile', methods=['PUT'])
@jwt_required()
def update_student_profile(student_id):
    """Update student profile as admin"""
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not check_admin(admin):
        return jsonify({'error': 'Unauthorized'}), 403

    student = Student.query.get(student_id)
    if not student:
        return jsonify({'error': 'Student not found'}), 404

    data = request.get_json()

    try:
        if 'headline' in data:
            student.headline = data['headline']
        if 'bio' in data:
            student.bio = data['bio']

        db.session.commit()
        return jsonify({
            'message': 'Student profile updated successfully',
            'student': student.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/transactions', methods=['GET'])
@jwt_required()
def get_transactions():
    """Get all payment transactions"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not check_admin(user):
        return jsonify({'error': 'Unauthorized'}), 403

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status = request.args.get('status', '', type=str)

    query = Payment.query
    if status:
        query = query.filter_by(status=status)

    payments = query.order_by(Payment.created_at.desc()).paginate(page=page, per_page=per_page)

    return jsonify({
        'transactions': [p.to_dict() for p in payments.items],
        'total': payments.total,
        'pages': payments.pages,
        'current_page': page
    }), 200

@admin_bp.route('/contacts', methods=['GET'])
@jwt_required()
def get_all_contacts():
    """Get all contacts from students to mentors"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not check_admin(user):
        return jsonify({'error': 'Unauthorized'}), 403

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    mentor_id = request.args.get('mentor_id', '', type=int)

    query = Contact.query
    if mentor_id:
        query = query.filter_by(mentor_id=mentor_id)

    contacts = query.order_by(Contact.created_at.desc()).paginate(page=page, per_page=per_page)

    return jsonify({
        'contacts': [c.to_dict() for c in contacts.items],
        'total': contacts.total,
        'pages': contacts.pages,
        'current_page': page
    }), 200
