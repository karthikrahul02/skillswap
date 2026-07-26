import uuid, json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db, row_to_dict, rows_to_list

skills_bp = Blueprint('skills', __name__)

def enrich_listing(db, listing):
    uid = listing['user_id']
    user = row_to_dict(db.execute(
        'SELECT id,name,year,branch,avatar_url FROM users WHERE id=?', (uid,)
    ).fetchone())
    ratings = [r['overall_rating'] for r in rows_to_list(
        db.execute('SELECT overall_rating FROM reviews WHERE reviewee_id=? AND is_public=1', (uid,)).fetchall()
    )]
    user['avgRating']     = round(sum(ratings)/len(ratings), 1) if ratings else 0.0
    user['reviewCount']   = len(ratings)
    user['sessionsTaught'] = db.execute(
        'SELECT COUNT(*) FROM sessions WHERE teacher_id=? AND status="completed"', (uid,)
    ).fetchone()[0]
    user['badges'] = rows_to_list(db.execute('SELECT * FROM badges WHERE user_id=?', (uid,)).fetchall())
    listing['user'] = user
    return listing

# ── TEACH ────────────────────────────────────────────────────────────────────

@skills_bp.route('/teach', methods=['GET'])
def get_teach_listings():
    db      = get_db()
    subject = request.args.get('subject', '')
    year    = request.args.get('year')
    branch  = request.args.get('branch', '')
    sort    = request.args.get('sort', 'rating')

    query  = 'SELECT st.* FROM skill_teach st JOIN users u ON st.user_id=u.id WHERE st.is_active=1'
    params = []
    if subject:
        query += ' AND LOWER(st.subject) LIKE ?'
        params.append(f'%{subject.lower()}%')
    if year:
        query += ' AND u.year=?'
        params.append(int(year))
    if branch:
        query += ' AND LOWER(u.branch) LIKE ?'
        params.append(f'%{branch.lower()}%')

    rows = rows_to_list(db.execute(query, params).fetchall())
    enriched = [enrich_listing(db, r) for r in rows]

    if sort == 'sessions':
        enriched.sort(key=lambda x: x['user']['sessionsTaught'], reverse=True)
    else:
        enriched.sort(key=lambda x: x['user']['avgRating'], reverse=True)

    return jsonify(enriched)

@skills_bp.route('/teach', methods=['POST'])
@jwt_required()
def create_teach_listing():
    data        = request.get_json()
    subject     = data.get('subject', '').strip()
    proficiency = data.get('proficiency', '').strip()
    if not subject or not proficiency:
        return jsonify({'error': 'Subject and proficiency required.'}), 400

    db  = get_db()
    lid = str(uuid.uuid4())
    db.execute(
        '''INSERT INTO skill_teach (id,user_id,subject,proficiency,description,max_per_week,availability)
           VALUES (?,?,?,?,?,?,?)''',
        (lid, get_jwt_identity(), subject, proficiency,
         data.get('description'), int(data.get('maxPerWeek', 2)),
         json.dumps(data.get('availability', [])))
    )
    db.commit()
    row = row_to_dict(db.execute('SELECT * FROM skill_teach WHERE id=?', (lid,)).fetchone())
    return jsonify(row), 201

@skills_bp.route('/teach/<lid>', methods=['PUT'])
@jwt_required()
def update_teach_listing(lid):
    db  = get_db()
    row = row_to_dict(db.execute('SELECT * FROM skill_teach WHERE id=?', (lid,)).fetchone())
    if not row:
        return jsonify({'error': 'Not found.'}), 404
    if row['user_id'] != get_jwt_identity():
        return jsonify({'error': 'Forbidden.'}), 403

    data   = request.get_json()
    fields, values = [], []
    mapping = {'subject':'subject','proficiency':'proficiency','description':'description',
               'maxPerWeek':'max_per_week','availability':'availability','isActive':'is_active'}
    for key, col in mapping.items():
        if key in data:
            val = data[key]
            if key == 'availability': val = json.dumps(val)
            if key == 'isActive':     val = 1 if val else 0
            fields.append(f'{col}=?')
            values.append(val)

    if fields:
        values.append(lid)
        db.execute(f'UPDATE skill_teach SET {", ".join(fields)} WHERE id=?', values)
        db.commit()
    return jsonify(row_to_dict(db.execute('SELECT * FROM skill_teach WHERE id=?', (lid,)).fetchone()))

@skills_bp.route('/teach/<lid>', methods=['DELETE'])
@jwt_required()
def delete_teach_listing(lid):
    db  = get_db()
    row = row_to_dict(db.execute('SELECT * FROM skill_teach WHERE id=?', (lid,)).fetchone())
    if not row:
        return jsonify({'error': 'Not found.'}), 404
    if row['user_id'] != get_jwt_identity():
        return jsonify({'error': 'Forbidden.'}), 403
    db.execute('DELETE FROM skill_teach WHERE id=?', (lid,))
    db.commit()
    return jsonify({'message': 'Deleted.'})

# ── LEARN ────────────────────────────────────────────────────────────────────

@skills_bp.route('/learn', methods=['GET'])
@jwt_required()
def get_learn_listings():
    rows = rows_to_list(
        get_db().execute('SELECT * FROM skill_learn WHERE user_id=? AND is_active=1',
                         (get_jwt_identity(),)).fetchall()
    )
    return jsonify(rows)

@skills_bp.route('/learn', methods=['POST'])
@jwt_required()
def create_learn_listing():
    data    = request.get_json()
    subject = data.get('subject', '').strip()
    if not subject:
        return jsonify({'error': 'Subject required.'}), 400
    db  = get_db()
    lid = str(uuid.uuid4())
    db.execute(
        'INSERT INTO skill_learn (id,user_id,subject,urgency,notes) VALUES (?,?,?,?,?)',
        (lid, get_jwt_identity(), subject, data.get('urgency','medium'), data.get('notes'))
    )
    db.commit()
    return jsonify(row_to_dict(db.execute('SELECT * FROM skill_learn WHERE id=?', (lid,)).fetchone())), 201

@skills_bp.route('/learn/<lid>', methods=['DELETE'])
@jwt_required()
def delete_learn_listing(lid):
    db  = get_db()
    row = row_to_dict(db.execute('SELECT * FROM skill_learn WHERE id=?', (lid,)).fetchone())
    if not row:
        return jsonify({'error': 'Not found.'}), 404
    if row['user_id'] != get_jwt_identity():
        return jsonify({'error': 'Forbidden.'}), 403
    db.execute('DELETE FROM skill_learn WHERE id=?', (lid,))
    db.commit()
    return jsonify({'message': 'Deleted.'})

# ── RECOMMENDATIONS ───────────────────────────────────────────────────────────

@skills_bp.route('/recommendations', methods=['GET'])
@jwt_required()
def recommendations():
    user_id = get_jwt_identity()
    db      = get_db()

    learn_rows = rows_to_list(
        db.execute('SELECT subject FROM skill_learn WHERE user_id=? AND is_active=1', (user_id,)).fetchall()
    )
    if not learn_rows:
        return jsonify([])

    subjects = [r['subject'].lower() for r in learn_rows]
    me = row_to_dict(db.execute('SELECT year FROM users WHERE id=?', (user_id,)).fetchone())

    listings = rows_to_list(db.execute(
        'SELECT * FROM skill_teach WHERE is_active=1 AND user_id != ?', (user_id,)
    ).fetchall())

    scored = []
    for l in listings:
        if l['subject'].lower() not in subjects:
            continue
        score = 50
        teacher = row_to_dict(db.execute('SELECT * FROM users WHERE id=?', (l['user_id'],)).fetchone())
        year_diff = abs((teacher['year'] or 3) - me['year'])
        score += max(0, (4 - year_diff) * 5)
        ratings = [r['overall_rating'] for r in rows_to_list(
            db.execute('SELECT overall_rating FROM reviews WHERE reviewee_id=? AND is_public=1',
                       (l['user_id'],)).fetchall()
        )]
        if ratings:
            score += (sum(ratings)/len(ratings)) * 4
        session_count = db.execute(
            'SELECT COUNT(*) FROM sessions WHERE teacher_id=? AND status="completed"', (l['user_id'],)
        ).fetchone()[0]
        score += min(session_count * 0.5, 10)
        scored.append({**enrich_listing(db, l), 'matchScore': round(score)})

    scored.sort(key=lambda x: x['matchScore'], reverse=True)
    return jsonify(scored[:3])
