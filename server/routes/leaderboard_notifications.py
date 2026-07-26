from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db, row_to_dict, rows_to_list

leaderboard_bp    = Blueprint('leaderboard', __name__)
notifications_bp  = Blueprint('notifications', __name__)

# ── LEADERBOARD ──────────────────────────────────────────────────────────────
_lb_cache = {}

@leaderboard_bp.route('', methods=['GET'])
@jwt_required()
def get_leaderboard():
    import time
    subject = request.args.get('subject', '').strip()
    cache_key = subject or 'all'

    if cache_key in _lb_cache and time.time() - _lb_cache[cache_key]['ts'] < 3600:
        return jsonify(_lb_cache[cache_key]['data'])

    db    = get_db()
    query = '''
        SELECT DISTINCT u.id, u.name, u.year, u.branch, u.avatar_url
        FROM users u
        JOIN sessions s ON s.teacher_id = u.id
        WHERE s.status = "completed"
    '''
    params = []
    if subject:
        query += ' AND LOWER(s.subject) LIKE ?'
        params.append(f'%{subject.lower()}%')

    teachers = rows_to_list(db.execute(query, params).fetchall())
    result   = []
    for t in teachers:
        uid = t['id']
        sess_q = 'SELECT COUNT(*) FROM sessions WHERE teacher_id=? AND status="completed"'
        if subject:
            sess_q += ' AND LOWER(subject) LIKE ?'
            count = db.execute(sess_q, (uid, f'%{subject.lower()}%')).fetchone()[0]
        else:
            count = db.execute(sess_q, (uid,)).fetchone()[0]

        ratings = [r['overall_rating'] for r in rows_to_list(
            db.execute('SELECT overall_rating FROM reviews WHERE reviewee_id=? AND is_public=1', (uid,)).fetchall()
        )]
        avg  = round(sum(ratings)/len(ratings), 1) if ratings else 0
        score = avg * 20 + count * 2
        badges = rows_to_list(db.execute('SELECT * FROM badges WHERE user_id=?', (uid,)).fetchall())
        result.append({**t, 'sessionCount': count, 'avgRating': avg,
                       'reviewCount': len(ratings), 'badges': badges, 'score': score})

    result.sort(key=lambda x: x['score'], reverse=True)
    result = result[:20]
    _lb_cache[cache_key] = {'data': result, 'ts': __import__('time').time()}
    return jsonify(result)

# ── NOTIFICATIONS ─────────────────────────────────────────────────────────────

@notifications_bp.route('', methods=['GET'])
@jwt_required()
def get_notifications():
    db   = get_db()
    uid  = get_jwt_identity()
    rows = rows_to_list(
        db.execute('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50',
                   (uid,)).fetchall()
    )
    unread = sum(1 for r in rows if not r['is_read'])
    return jsonify({'notifications': rows, 'unreadCount': unread})

@notifications_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_read():
    db = get_db()
    db.execute('UPDATE notifications SET is_read=1 WHERE user_id=?', (get_jwt_identity(),))
    db.commit()
    return jsonify({'message': 'All marked as read.'})

@notifications_bp.route('/<nid>/read', methods=['PUT'])
@jwt_required()
def mark_read(nid):
    db  = get_db()
    row = row_to_dict(db.execute('SELECT * FROM notifications WHERE id=?', (nid,)).fetchone())
    if not row: return jsonify({'error': 'Not found.'}), 404
    if row['user_id'] != get_jwt_identity(): return jsonify({'error': 'Forbidden.'}), 403
    db.execute('UPDATE notifications SET is_read=1 WHERE id=?', (nid,))
    db.commit()
    return jsonify({'message': 'Marked as read.'})
