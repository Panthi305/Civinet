from flask import Blueprint, request, jsonify
from db import users_collection
import bcrypt
import jwt
import datetime
import os
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from bson import ObjectId

auth_bp = Blueprint('auth', __name__)
JWT_SECRET = os.getenv('JWT_SECRET_KEY')

def generate_jwt(user_id, role):
    payload = {
        'user_id': str(user_id),
        'role': role,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    print("Received signup data:", data)

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')

    if not name or not email or not password or not role:
        return jsonify({'error': 'Missing one or more fields: name, email, password, role'}), 400

    if users_collection.find_one({'email': email}):
        return jsonify({'error': 'Email already exists'}), 400

    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

    user = {
        'name': name,
        'email': email,
        'password': hashed_password,
        'role': role,
        'is_banned': False,
        'profile_completed': False,  # Always false initially
        'designation': '' if role == 'Government Officer' else None,
        'department': '' if role == 'Government Officer' else None,
        'ward': '' if role == 'Government Officer' else None
    }

    result = users_collection.insert_one(user)
    token = generate_jwt(result.inserted_id, role)

    return jsonify({"token": token, "role": user["role"]}), 200

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = users_collection.find_one({'email': email})
    if not user:
        return jsonify({'error': 'Invalid email or password'}), 401
    
    if user.get("is_banned"):
        return jsonify({'error': 'Account banned. Contact support.'}), 403
    
    if not bcrypt.checkpw(password.encode('utf-8'), user['password']):
        return jsonify({'error': 'Invalid email or password'}), 401

    token = generate_jwt(user['_id'], user['role'])

    return jsonify({"token": token, "role": user["role"]}), 200

@auth_bp.route('/google-login', methods=['POST'])
def google_login():
    data = request.get_json()
    token = data.get('token')
    role = data.get('role', 'Citizen')
    if not token:
        return jsonify({'error': 'Missing token'}), 400

    try:
        CLIENT_ID = "649528107068-f9t7cus8eempfgpgb8eelvb3f75qg9cb.apps.googleusercontent.com"
        idinfo = id_token.verify_oauth2_token(token, google_requests.Request(), CLIENT_ID)

        email = idinfo.get('email')
        name = idinfo.get('name')
        google_user_id = idinfo.get('sub')

        if not email:
            return jsonify({'error': 'Invalid token data'}), 400

        user = users_collection.find_one({'email': email})

        if not user:
            user = {
                'name': name,
                'email': email,
                'password': '',
                'role': role,
                'google_user_id': google_user_id,
                'is_banned': False,
                'profile_completed': False,
                'designation': '' if role == 'Government Officer' else None,
                'department': '' if role == 'Government Officer' else None,
                'ward': '' if role == 'Government Officer' else None
            }
            users_collection.insert_one(user)
        else:
            role = user.get("role", "Citizen")

        token = jwt.encode(
            {
                'user_id': str(user.get('_id')),
                'role': role,
                'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24),
            },
            os.getenv('JWT_SECRET_KEY'),
            algorithm='HS256'
        )

        return jsonify({"token": token, "role": user["role"]}), 200

    except ValueError:
        return jsonify({'error': 'Invalid Google token'}), 400

@auth_bp.route('/profile', methods=['GET'])
def get_profile():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Missing or invalid token'}), 401

    try:
        token = token.split(' ')[1]
        decoded = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        user = users_collection.find_one({'_id': ObjectId(decoded['user_id'])})
        if not user:
            return jsonify({'error': 'User not found'}), 404
        return jsonify({
            'profile_completed': user.get('profile_completed', False),
            'name': user.get('name'),
            'designation': user.get('designation'),
            'department': user.get('department'),
            'ward': user.get('ward')
        }), 200
    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'Token expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'Invalid token'}), 401

@auth_bp.route('/profile', methods=['PATCH'])
def update_profile():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Missing or invalid token'}), 401

    try:
        token = token.split(' ')[1]
        decoded = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400

        update_fields = {
            'name': data.get('name'),
            'designation': data.get('designation'),
            'department': data.get('department'),
            'ward': data.get('ward'),
            'profile_completed': data.get('profile_completed', False)
        }
        update_fields = {k: v for k, v in update_fields.items() if v is not None}

        result = users_collection.update_one(
            {'_id': ObjectId(decoded['user_id'])},
            {'$set': update_fields}
        )
        if result.modified_count == 0:
            return jsonify({'error': 'No changes made'}), 400
        return jsonify({'message': 'Profile updated successfully'}), 200
    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'Token expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'Invalid token'}), 401