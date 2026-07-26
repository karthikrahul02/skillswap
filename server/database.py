import sqlite3
import os
from flask import g

DB_PATH = os.getenv('DB_PATH', './skillswap.db')

def get_db():
    if 'db' not in g:
        g.db = sqlite3.connect(DB_PATH, detect_types=sqlite3.PARSE_DECLTYPES)
        g.db.row_factory = sqlite3.Row
        g.db.execute('PRAGMA journal_mode=WAL')
        g.db.execute('PRAGMA foreign_keys=ON')
    return g.db

def close_db(e=None):
    db = g.pop('db', None)
    if db is not None:
        db.close()

def init_db():
    db = sqlite3.connect(DB_PATH)
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            id          TEXT PRIMARY KEY,
            email       TEXT UNIQUE NOT NULL,
            password    TEXT NOT NULL,
            name        TEXT NOT NULL,
            year        INTEGER NOT NULL,
            branch      TEXT NOT NULL,
            bio         TEXT,
            avatar_url  TEXT,
            is_verified INTEGER DEFAULT 0,
            role        TEXT DEFAULT "student",
            otp         TEXT,
            otp_expires_at TEXT,
            created_at  TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            updated_at  TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now"))
        );

        CREATE TABLE IF NOT EXISTS skill_teach (
            id           TEXT PRIMARY KEY,
            user_id      TEXT NOT NULL,
            subject      TEXT NOT NULL,
            proficiency  TEXT NOT NULL,
            description  TEXT,
            max_per_week INTEGER DEFAULT 2,
            availability TEXT DEFAULT "[]",
            is_active    INTEGER DEFAULT 1,
            created_at   TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            updated_at   TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS skill_learn (
            id         TEXT PRIMARY KEY,
            user_id    TEXT NOT NULL,
            subject    TEXT NOT NULL,
            urgency    TEXT DEFAULT "medium",
            notes      TEXT,
            is_active  INTEGER DEFAULT 1,
            created_at TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS sessions (
            id           TEXT PRIMARY KEY,
            teacher_id   TEXT NOT NULL,
            learner_id   TEXT NOT NULL,
            subject      TEXT NOT NULL,
            status       TEXT DEFAULT "pending",
            scheduled_at TEXT NOT NULL,
            duration_mins INTEGER DEFAULT 45,
            topic_notes  TEXT,
            meeting_link TEXT,
            created_at   TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            updated_at   TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            FOREIGN KEY (teacher_id) REFERENCES users(id),
            FOREIGN KEY (learner_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS reviews (
            id             TEXT PRIMARY KEY,
            session_id     TEXT NOT NULL,
            reviewer_id    TEXT NOT NULL,
            reviewee_id    TEXT NOT NULL,
            overall_rating INTEGER NOT NULL,
            clarity_rating INTEGER,
            prep_rating    INTEGER,
            comment        TEXT,
            is_public      INTEGER DEFAULT 1,
            created_at     TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            FOREIGN KEY (session_id) REFERENCES sessions(id),
            FOREIGN KEY (reviewer_id) REFERENCES users(id),
            FOREIGN KEY (reviewee_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS badges (
            id         TEXT PRIMARY KEY,
            user_id    TEXT NOT NULL,
            badge_type TEXT NOT NULL,
            subject    TEXT,
            tier       TEXT,
            earned_at  TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS notifications (
            id         TEXT PRIMARY KEY,
            user_id    TEXT NOT NULL,
            type       TEXT NOT NULL,
            message    TEXT NOT NULL,
            is_read    INTEGER DEFAULT 0,
            related_id TEXT,
            created_at TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS teaching_streaks (
            id                TEXT PRIMARY KEY,
            user_id           TEXT UNIQUE NOT NULL,
            current_streak    INTEGER DEFAULT 0,
            longest_streak    INTEGER DEFAULT 0,
            last_session_week INTEGER,
            updated_at        TEXT DEFAULT (strftime("%Y-%m-%dT%H:%M:%SZ","now")),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    ''')
    db.commit()
    db.close()
    print('Database initialised at', DB_PATH)

def row_to_dict(row):
    if row is None:
        return None
    return dict(row)

def rows_to_list(rows):
    return [dict(r) for r in rows]
