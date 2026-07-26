import uuid
from database import rows_to_list, row_to_dict
from services.notification_service import create_notification

CRITERIA = [
    {'tier': 'bronze', 'min_sessions': 5,  'min_rating': 4.0},
    {'tier': 'silver', 'min_sessions': 15, 'min_rating': 4.2},
    {'tier': 'gold',   'min_sessions': 30, 'min_rating': 4.5},
]

def check_and_award_badges(db, teacher_id):
    sessions = rows_to_list(db.execute(
        'SELECT id, subject FROM sessions WHERE teacher_id=? AND status="completed"',
        (teacher_id,)
    ).fetchall())

    by_subject = {}
    for s in sessions:
        subj = s['subject']
        if subj not in by_subject:
            by_subject[subj] = {'count': 0, 'ratings': []}
        by_subject[subj]['count'] += 1
        reviews = rows_to_list(db.execute(
            'SELECT overall_rating FROM reviews WHERE session_id=? AND reviewee_id=? AND is_public=1',
            (s['id'], teacher_id)
        ).fetchall())
        by_subject[subj]['ratings'].extend(r['overall_rating'] for r in reviews)

    for subject, data in by_subject.items():
        if not data['ratings']:
            continue
        avg = sum(data['ratings']) / len(data['ratings'])
        for c in CRITERIA:
            if data['count'] >= c['min_sessions'] and avg >= c['min_rating']:
                exists = db.execute(
                    'SELECT id FROM badges WHERE user_id=? AND badge_type="subject_expert" AND subject=? AND tier=?',
                    (teacher_id, subject, c['tier'])
                ).fetchone()
                if not exists:
                    db.execute(
                        'INSERT INTO badges (id,user_id,badge_type,subject,tier) VALUES (?,?,?,?,?)',
                        (str(uuid.uuid4()), teacher_id, 'subject_expert', subject, c['tier'])
                    )
                    create_notification(db, teacher_id, 'badge_earned',
                                        f"You earned a {c['tier'].capitalize()} badge for {subject}!")

    # Rising Star: first 3 public reviews all >= 4.0
    all_ratings = rows_to_list(db.execute(
        'SELECT overall_rating FROM reviews WHERE reviewee_id=? AND is_public=1 ORDER BY created_at ASC LIMIT 3',
        (teacher_id,)
    ).fetchall())
    if len(all_ratings) >= 3 and all(r['overall_rating'] >= 4 for r in all_ratings):
        exists = db.execute(
            'SELECT id FROM badges WHERE user_id=? AND badge_type="rising_star"', (teacher_id,)
        ).fetchone()
        if not exists:
            db.execute('INSERT INTO badges (id,user_id,badge_type,tier) VALUES (?,?,?,?)',
                       (str(uuid.uuid4()), teacher_id, 'rising_star', 'one_time'))
            create_notification(db, teacher_id, 'badge_earned', 'You earned the Rising Star badge!')
