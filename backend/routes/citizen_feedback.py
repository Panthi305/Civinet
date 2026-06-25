from flask import Blueprint, request, jsonify
from db import suggestions_collection
from bson import ObjectId
from datetime import datetime
from functools import wraps
import jwt, os

feedback_bp = Blueprint("feedback_bp", __name__)

JWT_SECRET = os.getenv("JWT_SECRET_KEY")

# Authentication decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization")
        if not token:
            return jsonify({"error": "Token is missing"}), 401
        try:
            token = token.split()[1]  # Bearer <token>
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        except Exception as e:
            return jsonify({"error": "Token is invalid"}), 401
        return f(user_data=data, *args, **kwargs)
    return decorated

@feedback_bp.route("/citizen/feedback", methods=["POST"])
@token_required
def submit_feedback(user_data):
    data = request.json
    email = data.get("email")
    rating = data.get("rating")
    comments = data.get("comments", "")

    if not email or not rating:
        return jsonify({"error": "Email and rating are required"}), 400
    if not (1 <= rating <= 5):
        return jsonify({"error": "Rating must be between 1 and 5"}), 400

    feedback = {
        "email": email,
        "rating": rating,
        "comments": comments,
        "submitted_at": datetime.utcnow(),
        "user_id": ObjectId(user_data.get("id"))
    }

    suggestions_collection.insert_one(feedback)
    return jsonify({"message": "Feedback submitted successfully!"})
