"""
Seed script — creates demo users, skills, sessions, and reviews.
Run: python3 seed.py
"""
import sqlite3, uuid, bcrypt, sys, os
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'skillswap.db')

USERS = [
    {'name': 'Rahul Kumar',   'email': 'rahul@dsu.edu.in',  'year': 3, 'branch': 'CSE',
     'bio': 'Placement-focused 3rd year. Strong in Networks, want to crack DSA.'},
    {'name': 'Priya Sharma',  'email': 'priya@dsu.edu.in',  'year': 2, 'branch': 'CSE',
     'bio': 'Solved 350+ LeetCode. Love teaching graphs and DP.'},
    {'name': 'Arjun Nair',    'email': 'arjun@dsu.edu.in',  'year': 4, 'branch': 'CSE',
     'bio': 'Final year, placed at Flipkart. Teaching DSA & System Design.'},
    {'name': 'Sneha Iyer',    'email': 'sneha@dsu.edu.in',  'year': 2, 'branch': 'ISE',
     'bio': 'UI/UX and React enthusiast. Available evenings.'},
    {'name': 'Dev Patel',     'email': 'dev@dsu.edu.in',    'year': 3, 'branch': 'CSE',
     'bio': 'DBMS and OS deep diver. Also learning ML.'},
]

TEACHES = [
    ('rahul@dsu.edu.in', 'Computer Networks', 'Advanced',     'Subnetting, TCP/IP, routing protocols'),
    ('priya@dsu.edu.in', 'DSA',               'Expert',       'Arrays to graphs, DP patterns, LeetCode prep'),
    ('priya@dsu.edu.in', 'Python',            'Advanced',     'OOP, data structures, scripting'),
    ('arjun@dsu.edu.in', 'DSA',               'Expert',       'Placement-focused, company-specific patterns'),
    ('arjun@dsu.edu.in', 'System Design',     'Advanced',     'HLD/LLD, design patterns, real systems'),
    ('sneha@dsu.edu.in', 'React',             'Intermediate', 'Hooks, state management, project walkthrough'),
    ('sneha@dsu.edu.in', 'UI/UX',             'Advanced',     'Figma, design systems, user research basics'),
    ('dev@dsu.edu.in',   'DBMS',              'Advanced',     'Normalization, SQL, transactions, indexing'),
    ('dev@dsu.edu.in',   'OS',                'Intermediate', 'Process management, memory, deadlock'),
]

LEARNS = [
    ('rahul@dsu.edu.in', 'DSA',           'high'),
    ('rahul@dsu.edu.in', 'System Design', 'medium'),
    ('priya@dsu.edu.in', 'UI/UX',         'low'),
    ('arjun@dsu.edu.in', 'Machine Learning', 'medium'),
    ('sneha@dsu.edu.in', 'DSA',           'medium'),
    ('sneha@dsu.edu.in', 'Computer Networks', 'low'),
    ('dev@dsu.edu.in',   'Python',        'medium'),
    ('dev@dsu.edu.in',   'React',         'low'),
]

def hsh(pw): return bcrypt.hashpw(pw.encode(), bcrypt.gensalt(12)).decode()

def run():
    # Re-init DB
    from database import init_db
    import flask
    app = flask.Flask(__name__)
    with app.app_context():
        init_db()

    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    db.execute('PRAGMA foreign_keys=ON')
    now = datetime.utcnow().isoformat()

    uid_map = {}

    # Users
    for u in USERS:
        uid = str(uuid.uuid4())
        uid_map[u['email']] = uid
        db.execute(
            'INSERT OR IGNORE INTO users (id,email,password,name,year,branch,bio,is_verified,created_at,updated_at) VALUES (?,?,?,?,?,?,?,1,?,?)',
            (uid, u['email'], hsh('password123'), u['name'], u['year'], u['branch'], u['bio'], now, now)
        )
    db.commit()
    print(f'Created {len(USERS)} users')

    # Teach listings
    for email, subject, prof, desc in TEACHES:
        lid = str(uuid.uuid4())
        db.execute(
            'INSERT OR IGNORE INTO skill_teach (id,user_id,subject,proficiency,description,max_per_week,availability,is_active,created_at,updated_at) VALUES (?,?,?,?,?,2,"[]",1,?,?)',
            (lid, uid_map[email], subject, prof, desc, now, now)
        )
    db.commit()
    print(f'Created {len(TEACHES)} teach listings')

    # Learn listings
    for email, subject, urgency in LEARNS:
        lid = str(uuid.uuid4())
        db.execute(
            'INSERT OR IGNORE INTO skill_learn (id,user_id,subject,urgency,is_active,created_at) VALUES (?,?,?,?,1,?)',
            (lid, uid_map[email], subject, urgency, now)
        )
    db.commit()
    print(f'Created {len(LEARNS)} learn listings')

    # 3 completed sessions with reviews
    sessions_data = [
        ('priya@dsu.edu.in', 'rahul@dsu.edu.in', 'DSA',
         datetime.utcnow() - timedelta(days=7), 5, 'Priya explained graph traversal perfectly. Highly recommend!'),
        ('arjun@dsu.edu.in', 'sneha@dsu.edu.in', 'System Design',
         datetime.utcnow() - timedelta(days=3), 5, 'Best session ever. Arjun explains with real-world examples.'),
        ('dev@dsu.edu.in',   'rahul@dsu.edu.in', 'DBMS',
         datetime.utcnow() - timedelta(days=10), 4, 'Clear explanations on normalization. Well prepared.'),
    ]

    for teacher_email, learner_email, subject, sched, rating, comment in sessions_data:
        sid = str(uuid.uuid4())
        teacher_id = uid_map[teacher_email]
        learner_id = uid_map[learner_email]
        db.execute(
            'INSERT OR IGNORE INTO sessions (id,teacher_id,learner_id,subject,status,scheduled_at,duration_mins,created_at,updated_at) VALUES (?,?,?,?,"completed",?,45,?,?)',
            (sid, teacher_id, learner_id, subject, sched.isoformat(), now, now)
        )
        rid = str(uuid.uuid4())
        db.execute(
            'INSERT OR IGNORE INTO reviews (id,session_id,reviewer_id,reviewee_id,overall_rating,comment,is_public,created_at) VALUES (?,?,?,?,?,?,1,?)',
            (rid, sid, learner_id, teacher_id, rating, comment, now)
        )
    db.commit()
    print('Created 3 completed sessions with reviews')

    # Streaks for teachers
    for email in ['priya@dsu.edu.in', 'arjun@dsu.edu.in', 'dev@dsu.edu.in']:
        uid = uid_map[email]
        streak_id = str(uuid.uuid4())
        db.execute(
            'INSERT OR IGNORE INTO teaching_streaks (id,user_id,current_streak,longest_streak,last_session_week,updated_at) VALUES (?,?,?,?,?,?)',
            (streak_id, uid, 3, 5, 22, now)
        )
    db.commit()

    # Check badges after seeding
    db.close()

    print('\n✅ Seed complete! Login with any user: password = password123')
    print('   e.g. priya@dsu.edu.in / password123')

if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(__file__) + '/..')
    run()
