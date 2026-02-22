from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Mentor, Payment, Contact
from datetime import datetime
import razorpay
import hmac
import hashlib
import uuid

mentor_bp = Blueprint('mentors', __name__, url_prefix='/api/mentors')

def get_razorpay_client():
    """Initialize Razorpay client or return mock for testing"""
    key_id = current_app.config['RAZORPAY_KEY_ID']
    key_secret = current_app.config['RAZORPAY_KEY_SECRET']

    # Check if using dummy/test credentials
    if key_id == 'rzp_test_dummy' or key_id.startswith('rzp_test'):
        # Return mock client for testing
        return MockRazorpayClient(key_id, key_secret)

    # Return real Razorpay client for production
    return razorpay.Client(auth=(key_id, key_secret))

class MockRazorpayClient:
    """Mock Razorpay client for testing"""
    def __init__(self, key_id, key_secret):
        self.key_id = key_id
        self.key_secret = key_secret
        self.order = self

    def create(self, data):
        """Mock order creation"""
        return {
            'id': f"order_{uuid.uuid4().hex[:12]}",
            'amount': data['amount'],
            'currency': data['currency'],
            'receipt': data['receipt'],
            'status': 'created'
        }

@mentor_bp.route('/approved', methods=['GET'])
def get_approved_mentors():
    """Get all approved mentors (for students)"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    search = request.args.get('search', '', type=str)
    city = request.args.get('city', '', type=str)
    gender = request.args.get('gender', '', type=str)

    query = Mentor.query.filter_by(approval_status='approved')

    if search:
        query = query.join(User).filter(
            (User.first_name.ilike(f'%{search}%')) |
            (User.last_name.ilike(f'%{search}%')) |
            (Mentor.expertise.ilike(f'%{search}%'))
        )

    if city:
        query = query.filter(Mentor.city.ilike(f'%{city}%'))

    if gender:
        query = query.filter(Mentor.gender == gender)

    mentors = query.paginate(page=page, per_page=per_page)

    return jsonify({
        'mentors': [m.to_dict(include_email=False) for m in mentors.items],
        'total': mentors.total,
        'pages': mentors.pages,
        'current_page': page
    }), 200

@mentor_bp.route('/<int:mentor_id>', methods=['GET'])
def get_mentor(mentor_id):
    """Get mentor details"""
    mentor = Mentor.query.get(mentor_id)

    if not mentor:
        return jsonify({'error': 'Mentor not found'}), 404

    # Only show details if approved or if viewing own profile
    user_id = None
    try:
        user_id = get_jwt_identity()
    except:
        pass

    if mentor.approval_status != 'approved' and user_id != mentor.user_id:
        return jsonify({'error': 'Mentor not found'}), 404

    return jsonify(mentor.to_dict()), 200

@mentor_bp.route('/initiate-payment', methods=['POST'])
@jwt_required()
def initiate_payment():
    """Initiate Razorpay payment order"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'mentor':
        return jsonify({'error': 'Unauthorized'}), 403

    # Query mentor directly
    mentor = Mentor.query.filter_by(user_id=user_id).first()
    if not mentor:
        # Create if doesn't exist
        mentor = Mentor(user_id=user_id, approval_status='pending_payment')
        db.session.add(mentor)
        db.session.commit()  # Commit to get the mentor ID

    data = request.get_json()
    amount = data.get('amount', 99900)  # Default: 999 INR in paise

    if amount < 10000:  # Minimum 100 INR
        return jsonify({'error': 'Minimum amount is 100 INR'}), 400

    try:
        client = get_razorpay_client()
        order = client.order.create({
            'amount': int(amount),  # Amount in paise, must be int
            'currency': 'INR',
            'receipt': f'mentor_{user_id}_{int(datetime.utcnow().timestamp())}'
        })

        # Save payment record
        payment = Payment(
            mentor_id=mentor.id,
            amount=amount / 100,  # Convert back to INR
            razorpay_order_id=order['id'],
            status='pending'
        )
        db.session.add(payment)
        db.session.commit()

        return jsonify({
            'order_id': order['id'],
            'amount': amount,
            'currency': 'INR',
            'razorpay_key': current_app.config['RAZORPAY_KEY_ID']
        }), 200

    except Exception as e:
        db.session.rollback()
        print(f"Payment initiation error: {str(e)}")
        return jsonify({'error': f'Payment failed: {str(e)}'}), 500

@mentor_bp.route('/verify-payment', methods=['POST'])
@jwt_required()
def verify_payment():
    """Verify payment and update mentor status"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'mentor':
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    required_fields = ['razorpay_order_id', 'razorpay_payment_id', 'razorpay_signature']

    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing payment details'}), 400

    try:
        # Verify signature
        message = f"{data['razorpay_order_id']}|{data['razorpay_payment_id']}"
        key_secret = current_app.config['RAZORPAY_KEY_SECRET']

        # For testing with dummy credentials, skip signature verification
        if key_secret != 'secret_dummy':
            signature = hmac.new(
                key_secret.encode(),
                message.encode(),
                hashlib.sha256
            ).hexdigest()

            if signature != data['razorpay_signature']:
                return jsonify({'error': 'Invalid payment signature'}), 400

        # Update payment record
        payment = Payment.query.filter_by(
            razorpay_order_id=data['razorpay_order_id']
        ).first()

        if not payment:
            return jsonify({'error': 'Payment record not found'}), 404

        payment.razorpay_payment_id = data['razorpay_payment_id']
        payment.razorpay_signature = data['razorpay_signature']
        payment.status = 'completed'

        # Update mentor status
        mentor = payment.mentor
        mentor.approval_status = 'pending_approval'

        db.session.commit()

        return jsonify({
            'message': 'Payment verified successfully',
            'mentor': mentor.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        print(f"Payment verification error: {str(e)}")
        return jsonify({'error': f'Verification failed: {str(e)}'}), 500

@mentor_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_mentor_profile():
    """Get current mentor's profile"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'mentor':
        return jsonify({'error': 'Unauthorized'}), 403

    # Query mentor directly instead of using relationship
    mentor = Mentor.query.filter_by(user_id=user_id).first()

    if not mentor:
        # Create mentor profile if it doesn't exist (fallback)
        mentor = Mentor(user_id=user_id, approval_status='pending_payment')
        db.session.add(mentor)
        db.session.commit()

    return jsonify(mentor.to_dict()), 200

@mentor_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_mentor_profile():
    """Update mentor profile"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'mentor':
        return jsonify({'error': 'Unauthorized'}), 403

    # Query mentor directly instead of using relationship
    mentor = Mentor.query.filter_by(user_id=user_id).first()

    if not mentor:
        # Create mentor profile if it doesn't exist (fallback)
        mentor = Mentor(user_id=user_id, approval_status='pending_payment')
        db.session.add(mentor)
        db.session.flush()

    data = request.get_json()

    # Update fields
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
    if 'profile_photo_url' in data:
        mentor.profile_photo_url = data['profile_photo_url']
    if 'instagram_url' in data:
        mentor.instagram_url = data['instagram_url']
    if 'facebook_url' in data:
        mentor.facebook_url = data['facebook_url']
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

    mentor.updated_at = datetime.utcnow()

    try:
        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully',
            'mentor': mentor.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@mentor_bp.route('/enquiries', methods=['GET'])
@jwt_required()
def get_mentor_enquiries():
    """Get all enquiries/contacts sent to this mentor"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'mentor':
        return jsonify({'error': 'Unauthorized'}), 403

    # Get mentor profile
    mentor = Mentor.query.filter_by(user_id=user_id).first()
    if not mentor:
        return jsonify({'enquiries': [], 'total': 0}), 200

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    status = request.args.get('status', '', type=str)  # Filter by 'sent', 'read', 'replied'

    # Build query
    query = Contact.query.filter_by(mentor_id=mentor.id)

    if status:
        query = query.filter_by(status=status)

    # Order by newest first
    enquiries = query.order_by(Contact.created_at.desc()).paginate(page=page, per_page=per_page)

    return jsonify({
        'enquiries': [e.to_dict() for e in enquiries.items],
        'total': enquiries.total,
        'pages': enquiries.pages,
        'current_page': page
    }), 200

@mentor_bp.route('/enquiries/<int:contact_id>/mark-read', methods=['POST'])
@jwt_required()
def mark_enquiry_read(contact_id):
    """Mark an enquiry as read"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'mentor':
        return jsonify({'error': 'Unauthorized'}), 403

    # Get mentor profile
    mentor = Mentor.query.filter_by(user_id=user_id).first()
    if not mentor:
        return jsonify({'error': 'Mentor profile not found'}), 404

    # Get contact
    contact = Contact.query.get(contact_id)
    if not contact or contact.mentor_id != mentor.id:
        return jsonify({'error': 'Enquiry not found'}), 404

    try:
        contact.status = 'read'
        db.session.commit()
        return jsonify({
            'message': 'Enquiry marked as read',
            'enquiry': contact.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@mentor_bp.route('/enquiries/<int:contact_id>/mark-replied', methods=['POST'])
@jwt_required()
def mark_enquiry_replied(contact_id):
    """Mark an enquiry as replied"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != 'mentor':
        return jsonify({'error': 'Unauthorized'}), 403

    # Get mentor profile
    mentor = Mentor.query.filter_by(user_id=user_id).first()
    if not mentor:
        return jsonify({'error': 'Mentor profile not found'}), 404

    # Get contact
    contact = Contact.query.get(contact_id)
    if not contact or contact.mentor_id != mentor.id:
        return jsonify({'error': 'Enquiry not found'}), 404

    try:
        contact.status = 'replied'
        db.session.commit()
        return jsonify({
            'message': 'Enquiry marked as replied',
            'enquiry': contact.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
