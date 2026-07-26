import os
import uuid
import json
from datetime import datetime, timedelta, timezone
from functools import wraps

from flask import Flask, request, jsonify, g
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity, decode_token
)
from dotenv import load_dotenv
import bcrypt

from database import init_db, get_db
from routes.auth import auth_bp
from routes.users import users_bp
from routes.skills import skills_bp
from routes.sessions import sessions_bp
from routes.reviews import reviews_bp
from routes.leaderboard import leaderboard_bp
from routes.notifications import notifications_bp

load_dotenv()

app = Flask(__name__)

# Config
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET', 'skillswap_jwt_secret_dev')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=15)
app.config['JWT_REFRESH_TOKEN_EXPIRES'] = timedelta(days=7)
app.config['JWT_HEADER_TYPE'] = 'Bearer'

CORS(app, origins=[os.getenv('CLIENT_URL', 'http://localhost:5173')], supports_credentials=True)
jwt = JWTManager(app)

# Init database
with app.app_context():
    init_db()

# Register blueprints
app.register_blueprint(auth_bp,         url_prefix='/api/auth')
app.register_blueprint(users_bp,        url_prefix='/api/users')
app.register_blueprint(skills_bp,       url_prefix='/api/skills')
app.register_blueprint(sessions_bp,     url_prefix='/api/sessions')
app.register_blueprint(reviews_bp,      url_prefix='/api/reviews')
app.register_blueprint(leaderboard_bp,  url_prefix='/api/leaderboard')
app.register_blueprint(notifications_bp, url_prefix='/api/notifications')

@app.route('/health')
def health():
    return jsonify({'status': 'ok', 'timestamp': datetime.utcnow().isoformat()})

@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    print(f'SkillSwap server running on http://localhost:{port}')
    app.run(debug=True, port=port)
