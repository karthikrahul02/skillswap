import uuid
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db, row_to_dict, rows_to_list
from services.notification_service import create_notification

sessions_bp = Blueprint('sessions', __name__)

def get_session_full(db, session_id):
    s = row_to_dict(db.execute('SELECT * FROM sessions WHERE id=?', (session_id,)).fetchone())
    if not s:
        return None
    for role in ('teacher', 'learner'):
        uid = s[f'{role}_id']
        s[role] = row_to_dict(db.execute(
            'SELECT id,name,avatar_url,year,branch FROM users WHERE id=?', (uid,)
        ).fetchone())
    s['reviews'] = rows_to_list(db.execute('SELECT * FROM reviews WHERE session_id=?', (session_id,)).fetchall())
    return s

def is_participant(session, user_id):
    return session['teacher_id'] == user_id or session['learner_id'] == user_id

@sessions_bp.route('', methods=['POST'])
@jwt_required()
def request_session():
    data        = request.get_json()
    learner_id  = get_jwt_identity()
    teacher_id  = data.get('teacherId')
    subject     = data.get('subject', '').strip()
    scheduled   = data.get('scheduledAt')

    if not teacher_id or not subject or not scheduled:
        return jsonify({'error': 'teacherId, subject, and scheduledAt required.'}), 400
    if teacher_id == learner_id:
        return jsonify({'error': 'Cannot request a session with yourself.'}), 400

    db = get_db()
    teacher = row_to_dict(db.execute('SELECT * FROM users WHERE id=?', (teacher_id,)).fetchone())
    if not teacher:
        return jsonify({'error': 'Teacher not found.'}), 404

    sid = str(uuid.uuid4())
    db.execute(
        '''INSERT INTO sessions (id,teacher_id,learner_id,subject,scheduled_at,topic_notes,meeting_link)
           VALUES (?,?,?,?,?,?,?)''',
        (sid, teacher_id, learner_id, subject, scheduled,
         data.get('topicNotes'), data.get('meetingLink'))
    )
    db.commit()

    learner = row_to_dict(db.execute('SELECT name FROM users WHERE id=?', (learner_id,)).fetchone())
    create_notification(db, teacher_id, 'session_requested',
                        f"{learner['name']} requested a session for {subject}.", sid)
    db.commit()
    return jsonify(get_session_full(db, sid)), 201

@sessions_bp.route('/my', methods=['GET'])
@jwt_required()
def my_sessions():
    user_id = get_jwt_identity()
    db      = get_db()
    role    = request.args.get('role')
    status  = request.args.get('status')

    query  = 'SELECT id FROM sessions WHERE '
    params = []
    if role == 'teacher':
        query += 'teacher_id=?'
        params.append(user_id)
    elif role == 'learner':
        query += 'learner_id=?'
        params.append(user_id)
    else:
        query += '(teacher_id=? OR learner_id=?)'
        params.extend([user_id, user_id])

    if status:
        query += ' AND status=?'
        params.append(status)
    query += ' ORDER BY scheduled_at DESC'

    ids = [r['id'] for r in rows_to_list(db.execute(query, params).fetchall())]
    return jsonify([get_session_full(db, i) for i in ids])

@sessions_bp.route('/<sid>', methods=['GET'])
@jwt_required()
def get_session(sid):
    db = get_db()
    s  = get_session_full(db, sid)
    if not s:
        return jsonify({'error': 'Not found.'}), 404
    if not is_participant(s, get_jwt_identity()):
        return jsonify({'error': 'Forbidden.'}), 403
    return jsonify(s)

def _change_status(sid, new_status, check_fn, notify_user_field, notify_msg_fn):
    user_id = get_jwt_identity()
    db = get_db()
    s  = get_session_full(db, sid)
    if not s:
        return jsonify({'error': 'Not found.'}), 404
    err = check_fn(s, user_id)
    if err:
        return jsonify({'error': err}), 400

    db.execute('UPDATE sessions SET status=? WHERE id=?', (new_status, sid))
    notify_uid = s[notify_user_field]['id']
    create_notification(db, notify_uid, f'session_{new_status}', notify_msg_fn(s), sid)
    db.commit()
    return jsonify(get_session_full(db, sid))

@sessions_bp.route('/<sid>/accept', methods=['PUT'])
@jwt_required()
def accept_session(sid):
    def check(s, uid):
        if s['teacher_id'] != uid: return 'Only the teacher can accept.'
        if s['status'] != 'pending': return 'Session is not pending.'
    def msg(s): return f"Your session request for {s['subject']} was accepted."
    return _change_status(sid, 'accepted', check, 'learner', msg)

@sessions_bp.route('/<sid>/decline', methods=['PUT'])
@jwt_required()
def decline_session(sid):
    def check(s, uid):
        if s['teacher_id'] != uid: return 'Only the teacher can decline.'
        if s['status'] != 'pending': return 'Session is not pending.'
    def msg(s): return f"Your session request for {s['subject']} was declined."
    return _change_status(sid, 'declined', check, 'learner', msg)

@sessions_bp.route('/<sid>/complete', methods=['PUT'])
@jwt_required()
def complete_session(sid):
    user_id = get_jwt_identity()
    db = get_db()
    s  = get_session_full(db, sid)
    if not s:
        return jsonify({'error': 'Not found.'}), 404
    if not is_participant(s, user_id):
        return jsonify({'error': 'Forbidden.'}), 403
    if s['status'] != 'accepted':
        return jsonify({'error': 'Only accepted sessions can be completed.'}), 400

    db.execute('UPDATE sessions SET status="completed" WHERE id=?', (sid,))
    msg = f"Your session on {s['subject']} is complete. Leave a review!"
    create_notification(db, s['teacher_id'], 'session_completed', msg, sid)
    create_notification(db, s['learner_id'], 'session_completed', msg, sid)
    db.commit()
    return jsonify(get_session_full(db, sid))

@sessions_bp.route('/<sid>/cancel', methods=['PUT'])
@jwt_required()
def cancel_session(sid):
    user_id = get_jwt_identity()
    db = get_db()
    s  = get_session_full(db, sid)
    if not s:
        return jsonify({'error': 'Not found.'}), 404
    if not is_participant(s, user_id):
        return jsonify({'error': 'Forbidden.'}), 403
    if s['status'] not in ('pending', 'accepted'):
        return jsonify({'error': 'Cannot cancel this session.'}), 400

    if s['status'] == 'accepted':
        sched = datetime.fromisoformat(s['scheduled_at'].replace('Z',''))
        if (sched - datetime.utcnow()).total_seconds() < 4 * 3600:
            return jsonify({'error': 'Must cancel at least 4 hours before session.'}), 400

    db.execute('UPDATE sessions SET status="cancelled" WHERE id=?', (sid,))
    other_id = s['learner_id'] if user_id == s['teacher_id'] else s['teacher_id']
    create_notification(db, other_id, 'session_cancelled',
                        f"A session for {s['subject']} was cancelled.", sid)
    db.commit()
    return jsonify(get_session_full(db, sid))

@sessions_bp.route('/<sid>/meeting-link', methods=['PUT'])
@jwt_required()
def update_meeting_link(sid):
    db = get_db()
    s  = row_to_dict(db.execute('SELECT * FROM sessions WHERE id=?', (sid,)).fetchone())
    if not s:
        return jsonify({'error': 'Not found.'}), 404
    if s['teacher_id'] != get_jwt_identity():
        return jsonify({'error': 'Only the teacher can set the meeting link.'}), 403
    link = request.get_json().get('meetingLink', '')
    db.execute('UPDATE sessions SET meeting_link=? WHERE id=?', (link, sid))
    db.commit()
    return jsonify(get_session_full(db, sid))
