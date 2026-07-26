import uuid
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db, row_to_dict, rows_to_list
from services.notification_service import create_notification
from services.badge_service import check_and_award_badges
from services.streak_service import record_session_for_streak

reviews_bp = Blueprint('reviews', __name__)

@reviews_bp.route('', methods=['POST'])
@jwt_required()
def create_review():
    data          = request.get_json()
    reviewer_id   = get_jwt_identity()
    session_id    = data.get('sessionId')
    overall       = data.get('overallRating')

    if not session_id or not overall:
        return jsonify({'error': 'sessionId and overallRating required.'}), 400
    if not (1 <= int(overall) <= 5):
        return jsonify({'error': 'Rating must be 1–5.'}), 400

    db = get_db()
    s  = row_to_dict(db.execute('''
        SELECT s.*, t.name as teacher_name, l.name as learner_name
        FROM sessions s
        JOIN users t ON s.teacher_id=t.id
        JOIN users l ON s.learner_id=l.id
        WHERE s.id=?
    ''', (session_id,)).fetchone())

    if not s:
        return jsonify({'error': 'Session not found.'}), 404
    if s['status'] != 'completed':
        return jsonify({'error': 'Can only review completed sessions.'}), 400
    if reviewer_id not in (s['teacher_id'], s['learner_id']):
        return jsonify({'error': 'You are not part of this session.'}), 403

    exists = db.execute('SELECT id FROM reviews WHERE session_id=? AND reviewer_id=?',
                        (session_id, reviewer_id)).fetchone()
    if exists:
        return jsonify({'error': 'You already reviewed this session.'}), 409

    reviewee_id = s['learner_id'] if reviewer_id == s['teacher_id'] else s['teacher_id']
    is_public   = 1 if reviewer_id == s['learner_id'] else 0

    rid = str(uuid.uuid4())
    db.execute(
        '''INSERT INTO reviews (id,session_id,reviewer_id,reviewee_id,
           overall_rating,clarity_rating,prep_rating,comment,is_public)
           VALUES (?,?,?,?,?,?,?,?,?)''',
        (rid, session_id, reviewer_id, reviewee_id, int(overall),
         data.get('clarityRating'), data.get('prepRating'),
         data.get('comment'), is_public)
    )

    reviewer_name = s['teacher_name'] if reviewer_id == s['teacher_id'] else s['learner_name']
    create_notification(db, reviewee_id, 'review_received',
                        f"{reviewer_name} left you a review!", session_id)
    db.commit()

    if is_public:
        check_and_award_badges(db, reviewee_id)
        record_session_for_streak(db, reviewee_id)
        db.commit()

    return jsonify(row_to_dict(db.execute('SELECT * FROM reviews WHERE id=?', (rid,)).fetchone())), 201

@reviews_bp.route('/user/<uid>', methods=['GET'])
def user_reviews(uid):
    db = get_db()
    rows = rows_to_list(db.execute('''
        SELECT r.*, u.name as reviewer_name, u.avatar_url as reviewer_avatar,
               s.subject as session_subject, s.scheduled_at
        FROM reviews r
        JOIN users u ON r.reviewer_id=u.id
        JOIN sessions s ON r.session_id=s.id
        WHERE r.reviewee_id=? AND r.is_public=1
        ORDER BY r.created_at DESC
    ''', (uid,)).fetchall())
    return jsonify(rows)
