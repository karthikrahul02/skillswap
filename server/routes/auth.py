import uuid, os
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
import bcrypt
from database import get_db, row_to_dict
from services.email_service import send_otp_email

auth_bp = Blueprint('auth', __name__)

def gen_otp():
    import random
    return str(random.randint(100000, 999999))

def hash_pw(password):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(12)).decode()

def check_pw(password, hashed):
    return bcrypt.checkpw(password.encode(), hashed.encode())

def safe_user(user):
    if not user:
        return None
    d = dict(user) if not isinstance(user, dict) else user
    for f in ('password', 'otp', 'otp_expires_at'):
        d.pop(f, None)
    return d

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')
    name     = data.get('name', '').strip()
    year     = data.get('year')
    branch   = data.get('branch', '').strip()

    if not all([email, password, name, year, branch]):
        return jsonify({'error': 'All fields are required.'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters.'}), 400

    db = get_db()
    existing = db.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone()
    if existing:
        return jsonify({'error': 'Email already registered.'}), 409

    user_id = str(uuid.uuid4())
    otp = gen_otp()
    otp_expires = (datetime.utcnow() + timedelta(minutes=10)).isoformat()

    db.execute(
        '''INSERT INTO users (id, email, password, name, year, branch, otp, otp_expires_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
        (user_id, email, hash_pw(password), name, int(year), branch, otp, otp_expires)
    )
    db.commit()
    send_otp_email(email, otp)
    return jsonify({'message': 'Registered. Check console/email for your OTP.'}), 201

@auth_bp.route('/verify', methods=['POST'])
def verify_otp():
    data  = request.get_json()
    email = data.get('email', '').strip().lower()
    otp   = data.get('otp', '').strip()
    if not email or not otp:
        return jsonify({'error': 'Email and OTP required.'}), 400

    db   = get_db()
    user = row_to_dict(db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone())
    if not user:
        return jsonify({'error': 'User not found.'}), 404
    if user['is_verified']:
        return jsonify({'error': 'Email already verified.'}), 400
    if user['otp'] != otp:
        return jsonify({'error': 'Invalid OTP.'}), 400
    if datetime.fromisoformat(user['otp_expires_at']) < datetime.utcnow():
        return jsonify({'error': 'OTP expired. Request a new one.'}), 400

    db.execute(
        'UPDATE users SET is_verified=1, otp=NULL, otp_expires_at=NULL WHERE email=?', (email,)
    )
    db.commit()
    user['is_verified'] = True
    access_token  = create_access_token(identity=user['id'])
    refresh_token = create_refresh_token(identity=user['id'])
    return jsonify({
        'message': 'Email verified.',
        'accessToken': access_token,
        'refreshToken': refresh_token,
        'user': safe_user(user),
    })

@auth_bp.route('/login', methods=['POST'])
def login():
    data     = request.get_json()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')
    if not email or not password:
        return jsonify({'error': 'Email and password required.'}), 400

    db   = get_db()
    user = row_to_dict(db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone())
    if not user:
        return jsonify({'error': 'Invalid credentials.'}), 401
    if not user['is_verified']:
        return jsonify({'error': 'Please verify your email first.'}), 401
    if not check_pw(password, user['password']):
        return jsonify({'error': 'Invalid credentials.'}), 401

    access_token  = create_access_token(identity=user['id'])
    refresh_token = create_refresh_token(identity=user['id'])
    return jsonify({
        'accessToken': access_token,
        'refreshToken': refresh_token,
        'user': safe_user(user),
    })

@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    user_id       = get_jwt_identity()
    access_token  = create_access_token(identity=user_id)
    refresh_token = create_refresh_token(identity=user_id)
    return jsonify({'accessToken': access_token, 'refreshToken': refresh_token})

@auth_bp.route('/resend-otp', methods=['POST'])
def resend_otp():
    data  = request.get_json()
    email = data.get('email', '').strip().lower()
    db    = get_db()
    user  = row_to_dict(db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone())
    if not user:
        return jsonify({
            'error': 'User not found.'}), 404
    if user['is_verified']:
        return jsonify({'error': 'Already verified.'
                        }), 400

    otp     = gen_otp()
    expires = (datetime.utcnow() + timedelta(minutes=10)).isoformat()
    db.execute('UPDATE users SET otp=?, otp_expires_at=? WHERE email=?', (otp, expires, email))
    db.commit()
    send_otp_email(email, otp)
    return jsonify({'message': 'OTP resent.'})

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json()

    email = data.get('email', '').strip().lower()

    if not email:
        return jsonify({'error': 'Email is required.'}), 400

    db = get_db()

    user = row_to_dict(
        db.execute(
            'SELECT * FROM users WHERE email = ?',
            (email,)
        ).fetchone()
    )

    if not user:
        return jsonify({'error': 'No account found with this email.'}), 404

    otp = gen_otp()

    otp_expires = (
        datetime.utcnow() +
        timedelta(minutes=10)
    ).isoformat()

    db.execute(
        '''
        UPDATE users
        SET otp = ?,
            otp_expires_at = ?
        WHERE email = ?
        ''',
        (
            otp,
            otp_expires,
            email
        )
    )

    db.commit()

    send_otp_email(email, otp)

    return jsonify({
        'message': 'OTP sent successfully.'
    }), 200
@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()

    email = data.get('email', '').strip().lower()
    otp = data.get('otp', '').strip()
    password = data.get('password', '')
    confirm_password = data.get('confirmPassword', '')

    if not all([email, otp, password, confirm_password]):
        return jsonify({'error': 'All fields are required.'}), 400

    if password != confirm_password:
        return jsonify({'error': 'Passwords do not match.'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters.'}), 400

    db = get_db()

    user = row_to_dict(
        db.execute(
            'SELECT * FROM users WHERE email = ?',
            (email,)
        ).fetchone()
    )

    if not user:
        return jsonify({'error': 'User not found.'}), 404

    if user['otp'] != otp:
        return jsonify({'error': 'Invalid OTP.'}), 400

    if datetime.fromisoformat(user['otp_expires_at']) < datetime.utcnow():
        return jsonify({'error': 'OTP expired.'}), 400

    db.execute(
        '''
        UPDATE users
        SET password = ?,
            otp = NULL,
            otp_expires_at = NULL
        WHERE email = ?
        ''',
        (
            hash_pw(password),
            email
        )
    )

    db.commit()

    return jsonify({
        'message': 'Password reset successfully.'
    }), 200