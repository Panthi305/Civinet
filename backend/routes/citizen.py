# routes/citizen.py
from flask import Blueprint, request, jsonify
from db import users_collection, issues_collection, suggestions_collection, moderation_logs, grid_fs
import jwt
import os
from bson import ObjectId
from datetime import datetime
import base64

citizen_bp = Blueprint('citizen', __name__)

JWT_SECRET = os.getenv('JWT_SECRET_KEY')
socketio = None  # Placeholder for socketio instance

def init_citizen_socket(sio):
    global socketio
    socketio = sio

def verify_token_and_role(token, allowed_roles):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        user_id = payload['user_id']
        role = payload['role']
        if role not in allowed_roles:
            return None, jsonify({'error': 'Unauthorized role'}), 403
        return user_id, None
    except jwt.ExpiredSignatureError:
        return None, jsonify({'error': 'Token expired'}), 401
    except jwt.InvalidTokenError:
        return None, jsonify({'error': 'Invalid token'}), 401

@citizen_bp.route('/profile', methods=['POST'])
def save_citizen_profile():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401

    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Citizen'])
    if error:
        return error

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    required_fields = ['fullName', 'phone', 'address', 'city', 'pincode', 'aadhaar']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'Missing field: {field}'}), 400

    profile_data = {
        'fullName': data['fullName'],
        'phone': data['phone'],
        'address': data['address'],
        'city': data['city'],
        'pincode': data['pincode'],
        'aadhaar': data['aadhaar'],
        'profile_completed': True
    }

    try:
        result = users_collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': profile_data}
        )
        if result.modified_count == 0:
            return jsonify({'error': 'Failed to update profile'}), 500
        return jsonify({'message': 'Profile saved successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Error saving profile: {str(e)}'}), 500

@citizen_bp.route('/profile', methods=['GET'])
def get_citizen_profile():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401

    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Citizen'])
    if error:
        return error

    user = users_collection.find_one({'_id': ObjectId(user_id)}, {
        'fullName': 1, 'email': 1, 'phone': 1, 'address': 1, 'city': 1, 'pincode': 1, 'aadhaar': 1, 'profile_completed': 1, '_id': 0
    })
    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify(user), 200

@citizen_bp.route('/issues', methods=['POST'])
def submit_issue():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401

    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Citizen'])
    if error:
        return error

    print("Submit Issue POST called")
    print("user_id:", user_id)
    print("Form data:", request.form)
    print("Files:", request.files)

    data = request.form
    required_fields = ['title', 'description', 'category', 'latitude', 'longitude']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Missing field: {field}'}), 400

    try:
        latitude = float(data['latitude'])
        longitude = float(data['longitude'])
        if not (-90 <= latitude <= 90) or not (-180 <= longitude <= 180):
            return jsonify({'error': 'Invalid coordinates'}), 400
    except ValueError:
        return jsonify({'error': 'Latitude and longitude must be valid numbers'}), 400

    user = users_collection.find_one({'_id': ObjectId(user_id)}, {'city': 1})
    if not user:
        return jsonify({'error': 'User not found'}), 404

    image_id = None
    if 'image' in request.files:
        image = request.files['image']
        if image and image.filename:
            if not image.filename.lower().endswith(('.png', '.jpg', '.jpeg')):
                return jsonify({'error': 'Invalid image format. Use PNG, JPG, or JPEG'}), 400
            try:
                image.stream.seek(0)  # Rewind stream to start
                image_id = grid_fs.put(image.stream, filename=image.filename, content_type=image.content_type)
            except Exception as e:
                print("GridFS put error:", e)
                return jsonify({'error': f'Failed to save image: {str(e)}'}), 500

    issue = {
        'user_id': ObjectId(user_id),
        'title': data['title'],
        'description': data['description'],
        'category': data['category'],
        'location': {
            'type': 'Point',
            'coordinates': [longitude, latitude]
        },
        'city': user.get('city', ''),
        'image_id': image_id,
        'status': 'Pending',
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow(),
        'assigned_officer': None,
        'rejection_reason': None,
        'slaHours': 72,
        'assigned_department': None
    }

    try:
        result = issues_collection.insert_one(issue)
        issue_id = str(result.inserted_id)
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "new_issue",
                "message": f"New issue reported: {issue['title']}",
                "issue_id": issue_id
            })
            moderation_logs.insert_one({
                "issue_id": issue_id,
                "type": "new_issue",
                "message": f"New issue reported: {issue['title']}",
                "ts": datetime.utcnow()
            })
        return jsonify({
            'message': 'Issue reported successfully',
            'issue_id': issue_id
        }), 201
    except Exception as e:
        if image_id:
            grid_fs.delete(image_id)
        return jsonify({'error': f'Error reporting issue: {str(e)}'}), 500

@citizen_bp.route('/issues', methods=['GET'])
def get_user_issues():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401

    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Citizen'])
    if error:
        return error

    try:
        issues = list(issues_collection.find({'user_id': ObjectId(user_id)}, {
            '_id': 1,
            'user_id': 1,
            'title': 1,
            'description': 1,
            'category': 1,
            'location': 1,
            'city': 1,
            'image_id': 1,
            'status': 1,
            'created_at': 1,
            'updated_at': 1,
            'assigned_officer': 1,
            'rejection_reason': 1,
            'slaHours': 1,
            'assigned_department': 1
        }))
        for issue in issues:
            issue['_id'] = str(issue['_id'])
            issue['user_id'] = str(issue['user_id'])
            if issue.get('image_id'):
                issue['image_id'] = str(issue['image_id'])
                issue['image_url'] = f"/api/citizen/issues/image/{issue['image_id']}"
            if issue.get('assigned_officer'):
                issue['assigned_officer'] = str(issue['assigned_officer'])
            issue['latitude'] = issue['location']['coordinates'][1]
            issue['longitude'] = issue['location']['coordinates'][0]
            issue['created_at'] = issue['created_at'].isoformat()
            issue['updated_at'] = issue['updated_at'].isoformat()
            del issue['location']
        return jsonify(issues), 200
    except Exception as e:
        return jsonify({'error': f'Error fetching issues: {str(e)}'}), 500

@citizen_bp.route('/issues/image/<image_id>', methods=['GET'])
def get_issue_image(image_id):
    try:
        file = grid_fs.get(ObjectId(image_id))
        image_data = base64.b64encode(file.read()).decode('utf-8')
        return jsonify({
            'image_data': f"data:{file.content_type};base64,{image_data}"
        }), 200
    except grid_fs.NoFile:
        return jsonify({'error': 'Image not found'}), 404
    except Exception as e:
        return jsonify({'error': f'Error fetching image: {str(e)}'}), 500

@citizen_bp.route('/issues/<issue_id>', methods=['PUT'])
def update_issue(issue_id):
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401

    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Citizen'])
    if error:
        return error

    try:
        issue = issues_collection.find_one({'_id': ObjectId(issue_id), 'user_id': ObjectId(user_id)})
        if not issue:
            return jsonify({'error': 'Issue not found or not owned by user'}), 404
        if issue['status'] != 'Pending':
            return jsonify({'error': 'Only pending issues can be updated'}), 403

        data = request.form
        required_fields = ['title', 'description', 'category', 'latitude', 'longitude']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing field: {field}'}), 400

        try:
            latitude = float(data['latitude'])
            longitude = float(data['longitude'])
            if not (-90 <= latitude <= 90) or not (-180 <= longitude <= 180):
                return jsonify({'error': 'Invalid coordinates'}), 400
        except ValueError:
            return jsonify({'error': 'Latitude and longitude must be valid numbers'}), 400

        image_id = issue.get('image_id')
        if 'image' in request.files:
            image = request.files['image']
            if image and image.filename:
                if not image.filename.lower().endswith(('.png', '.jpg', '.jpeg')):
                    return jsonify({'error': 'Invalid image format. Use PNG, JPG, or JPEG'}), 400
                if image_id:
                    grid_fs.delete(image_id)
                image_id = grid_fs.put(image, filename=image.filename, content_type=image.content_type)

        update_data = {
            'title': data['title'],
            'description': data['description'],
            'category': data['category'],
            'location': {
                'type': 'Point',
                'coordinates': [longitude, latitude]
            },
            'image_id': image_id,
            'updated_at': datetime.utcnow(),
            'rejection_reason': None
        }

        result = issues_collection.update_one(
            {'_id': ObjectId(issue_id), 'user_id': ObjectId(user_id)},
            {'$set': update_data}
        )
        if result.modified_count == 0:
            if image_id and image_id != issue.get('image_id'):
                grid_fs.delete(image_id)
            return jsonify({'error': 'Failed to update issue'}), 500
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "issue_updated",
                "message": f"Issue {issue_id} updated by user"
            })
        return jsonify({'message': 'Issue updated successfully'}), 200
    except Exception as e:
        if image_id and image_id != issue.get('image_id'):
            grid_fs.delete(image_id)
        return jsonify({'error': f'Error updating issue: {str(e)}'}), 500

@citizen_bp.route('/issues/<issue_id>', methods=['DELETE'])
def delete_issue(issue_id):
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401

    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Citizen'])
    if error:
        return error

    try:
        issue = issues_collection.find_one({'_id': ObjectId(issue_id), 'user_id': ObjectId(user_id)})
        if not issue:
            return jsonify({'error': 'Issue not found or not owned by user'}), 404
        if issue['status'] != 'Pending':
            return jsonify({'error': 'Only pending issues can be deleted'}), 403

        if issue.get('image_id'):
            grid_fs.delete(issue['image_id'])

        result = issues_collection.delete_one({'_id': ObjectId(issue_id)})
        if result.deleted_count == 0:
            return jsonify({'error': 'Failed to delete issue'}), 500
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "issue_deleted",
                "message": f"Issue {issue_id} deleted by user"
            })
        return jsonify({'message': 'Issue deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Error deleting issue: {str(e)}'}), 500

@citizen_bp.route('/suggestions', methods=['POST'])
def submit_suggestion():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401

    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Citizen'])
    if error:
        return error

    data = request.get_json()
    text = data.get('text')
    if not text:
        return jsonify({'error': 'Suggestion text required'}), 400

    suggestion = {
        'user_id': ObjectId(user_id),
        'text': text,
        'status': 'Pending',
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow(),
        'votes': 0,
        'comments': []
    }

    try:
        result = suggestions_collection.insert_one(suggestion)
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "new_suggestion",
                "message": f"New suggestion submitted: {text[:50]}..."
            })
        return jsonify({
            'message': 'Suggestion submitted successfully',
            'suggestion_id': str(result.inserted_id)
        }), 201
    except Exception as e:
        return jsonify({'error': f'Error submitting suggestion: {str(e)}'}), 500