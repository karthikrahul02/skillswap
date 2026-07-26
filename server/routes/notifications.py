from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db, row_to_dict, rows_to_list

notifications_bp  = Blueprint('notifications', __name__)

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
