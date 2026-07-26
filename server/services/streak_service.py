import uuid
from datetime import datetime
from database import row_to_dict

def _week_number():
    today = datetime.utcnow()
    return today.isocalendar()[1]

def record_session_for_streak(db, teacher_id):
    current_week = _week_number()
    streak = row_to_dict(db.execute(
        'SELECT * FROM teaching_streaks WHERE user_id=?', (teacher_id,)
    ).fetchone())

    if not streak:
        db.execute(
            'INSERT INTO teaching_streaks (id,user_id,current_streak,longest_streak,last_session_week) VALUES (?,?,1,1,?)',
            (str(uuid.uuid4()), teacher_id, current_week)
        )
        return

    if streak['last_session_week'] == current_week:
        return  # already counted this week

    new_streak = streak['current_streak'] + 1 if streak['last_session_week'] == current_week - 1 else 1
    new_longest = max(new_streak, streak['longest_streak'])
    db.execute(
        'UPDATE teaching_streaks SET current_streak=?,longest_streak=?,last_session_week=? WHERE user_id=?',
        (new_streak, new_longest, current_week, teacher_id)
    )
