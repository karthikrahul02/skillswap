from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db, row_to_dict, rows_to_list
import json

users_bp = Blueprint('users', __name__)

def build_user_profile(db, user_id):
    user = row_to_dict(db.execute('SELECT * FROM users WHERE id=?', (user_id,)).fetchone())
    if not user:
        return None
    for f in ('password', 'otp', 'otp_expires_at'):
        user.pop(f, None)

    user['teachListings'] = rows_to_list(
        db.execute('SELECT * FROM skill_teach WHERE user_id=? AND is_active=1', (user_id,)).fetchall()
    )
    user['learnListings'] = rows_to_list(
        db.execute('SELECT * FROM skill_learn WHERE user_id=? AND is_active=1', (user_id,)).fetchall()
    )
    user['badges'] = rows_to_list(
        db.execute('SELECT * FROM badges WHERE user_id=? ORDER BY earned_at DESC', (user_id,)).fetchall()
    )
    streak = row_to_dict(db.execute('SELECT * FROM teaching_streaks WHERE user_id=?', (user_id,)).fetchone())
    user['streak'] = streak

    reviews = rows_to_list(
        db.execute('''
            SELECT r.*, u.name as reviewer_name, u.avatar_url as reviewer_avatar,
                   s.subject as session_subject, s.scheduled_at
            FROM reviews r
            JOIN users u ON r.reviewer_id = u.id
            JOIN sessions s ON r.session_id = s.id
            WHERE r.reviewee_id=? AND r.is_public=1
            ORDER BY r.created_at DESC LIMIT 10
        ''', (user_id,)).fetchall()
    )
    user['reviewsReceived'] = reviews

    ratings = [r['overall_rating'] for r in reviews]
    user['avgRating'] = round(sum(ratings) / len(ratings), 1) if ratings else None
    user['totalSessionsTaught'] = db.execute(
        'SELECT COUNT(*) FROM sessions WHERE teacher_id=? AND status="completed"', (user_id,)
    ).fetchone()[0]

    return user

@users_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    db   = get_db()
    user = build_user_profile(db, user_id)
    if not user:
        return jsonify({'error': 'User not found.'}), 404
    return jsonify(user)

@users_bp.route('/<user_id>', methods=['GET'])
def get_profile(user_id):
    db   = get_db()
    user = build_user_profile(db, user_id)
    if not user:
        return jsonify({'error': 'User not found.'}), 404
    return jsonify(user)

@users_bp.route('/<user_id>', methods=['PUT'])
@jwt_required()
def update_profile(user_id):
    current = get_jwt_identity()
    if current != user_id:
        return jsonify({'error': 'Forbidden.'}), 403

    data = request.get_json()
    fields = []
    values = []
    for col in ('name', 'year', 'branch', 'bio', 'avatar_url'):
        key = 'avatarUrl' if col == 'avatar_url' else col
        if key in data:
            fields.append(f'{col}=?')
            values.append(int(data[key]) if col == 'year' else data[key])

    if not fields:
        return jsonify({'error': 'Nothing to update.'}), 400

    values.append(user_id)
    get_db().execute(f'UPDATE users SET {", ".join(fields)} WHERE id=?', values)
    get_db().commit()
    return jsonify(build_user_profile(get_db(), user_id))
