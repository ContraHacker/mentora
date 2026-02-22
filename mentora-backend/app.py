import os
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from models import db
from config import get_config
from auth import auth_bp
from mentor_routes import mentor_bp
from student_routes import student_bp
from admin_routes import admin_bp

load_dotenv()

def create_app():
    """Create and configure Flask application"""
    app = Flask(__name__)

    # Load configuration
    app.config.from_object(get_config())

    # Initialize extensions
    db.init_app(app)
    CORS(app)
    jwt = JWTManager(app)

    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(mentor_bp)
    app.register_blueprint(student_bp)
    app.register_blueprint(admin_bp)

    # Error handlers
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({'error': 'Resource not found'}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({'error': 'Internal server error'}), 500

    @app.errorhandler(401)
    def unauthorized(e):
        return jsonify({'error': 'Unauthorized'}), 401

    @app.errorhandler(403)
    def forbidden(e):
        return jsonify({'error': 'Forbidden'}), 403

    # Create database tables
    with app.app_context():
        db.create_all()
        create_super_admin()

    # Health check endpoint
    @app.route('/health', methods=['GET'])
    def health():
        return jsonify({'status': 'ok'}), 200

    return app

def create_super_admin():
    """Create default super admin if it doesn't exist"""
    from models import User

    admin_email = 'admin@mentora.com'
    admin = User.query.filter_by(email=admin_email).first()

    if not admin:
        admin = User(
            email=admin_email,
            first_name='Admin',
            last_name='User',
            role='super_admin'
        )
        admin.set_password('admin123')  # Change in production!
        db.session.add(admin)
        db.session.commit()
        print(f"Created super admin: {admin_email}")

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)
