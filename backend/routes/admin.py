# routes/admin.py
from flask import Blueprint, request, jsonify
from db import users_collection, issues_collection, suggestions_collection, moderation_logs, grid_fs
from bson.objectid import ObjectId
import jwt
import os
from datetime import datetime

admin_bp = Blueprint("admin", __name__)
JWT_SECRET = os.getenv("JWT_SECRET_KEY")
socketio = None  # Placeholder for socketio instance

def init_admin_socket(sio):
    global socketio
    socketio = sio

def get_user_from_token(request):
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth.split(" ", 1)[1]
        try:
            return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        except Exception:
            return None
    return None

def require_admin(fn):
    def wrapper(*args, **kwargs):
        if request.method == "OPTIONS":
            return jsonify({}), 200
        user = get_user_from_token(request)
        if not user or user.get("role") != "System Administrator":
            return jsonify({"error": "System Administrator only"}), 403
        return fn(*args, **kwargs)
    wrapper.__name__ = fn.__name__
    return wrapper

@admin_bp.route("/overview", methods=["GET", "OPTIONS"])
@require_admin
def get_overview():
    try:
        total_users = users_collection.count_documents({})
        total_issues = issues_collection.count_documents({})
        resolved_issues = issues_collection.count_documents({"status": "Resolved"})
        resolved_percentage = (resolved_issues / total_issues * 100) if total_issues > 0 else 0

        recent_users = list(users_collection.find(
            {"role": {"$in": ["Citizen", "Government Officer", "NGO"]}},
            {"_id": 1, "name": 1, "email": 1, "role": 1}
        ).sort("_id", -1).limit(5))
        for user in recent_users:
            user["_id"] = str(user["_id"])

        recent_issues = list(issues_collection.find(
            {},
            {"_id": 1, "title": 1, "status": 1, "category": 1, "city": 1, "created_at": 1}
        ).sort("created_at", -1).limit(5))
        for issue in recent_issues:
            issue["_id"] = str(issue["_id"])
            issue["created_at"] = issue["created_at"].isoformat()

        return jsonify({
            "stats": {
                "total_users": total_users,
                "total_issues": total_issues,
                "resolved_percentage": round(resolved_percentage, 2)
            },
            "recent_users": recent_users,
            "recent_issues": recent_issues
        }), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching overview: {str(e)}"}), 500

@admin_bp.route("/users", methods=["GET", "OPTIONS"])
@require_admin
def get_users():
    try:
        users = list(users_collection.find(
            {"role": {"$in": ["Citizen", "Government Officer", "NGO"]}},
            {"_id": 1, "name": 1, "email": 1, "role": 1, "is_banned": 1, "city": 1, "ban_reason": 1}
        ))
        for user in users:
            user["_id"] = str(user["_id"])
        return jsonify({"users": users}), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching users: {str(e)}"}), 500

@admin_bp.route("/users/<user_id>", methods=["GET", "OPTIONS"])
@require_admin
def get_user_details(user_id):
    if request.method == "OPTIONS":
        return jsonify({}), 200
    try:
        user = users_collection.find_one(
            {"_id": ObjectId(user_id), "role": {"$in": ["Citizen", "Government Officer", "NGO"]}},
            {"password": 0}
        )
        if not user:
            return jsonify({"error": "User not found or not authorized"}), 404
        user["_id"] = str(user["_id"])
        if user.get("created_at"):
            user["created_at"] = user["created_at"].isoformat()
        return jsonify({"user": user}), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching user details: {str(e)}"}), 500

@admin_bp.route("/ban-user", methods=["POST", "OPTIONS"])
@require_admin
def ban_user():
    if request.method == "OPTIONS":
        return jsonify({}), 200
    data = request.get_json() or {}
    user_id = data.get("user_id")
    reason = data.get("reason", "Policy violation")
    if not user_id:
        return jsonify({"error": "user_id required"}), 400
    try:
        result = users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"is_banned": True, "ban_reason": reason}}
        )
        if result.modified_count == 0:
            return jsonify({"error": "Failed to ban user"}), 400
        moderation_logs.insert_one({
            "user_id": user_id,
            "type": "ban",
            "reason": reason,
            "ts": datetime.utcnow()
        })
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "user_banned",
                "message": f"User {user_id} banned for: {reason}"
            })
        return jsonify({"message": "User banned successfully"}), 200
    except Exception as e:
        return jsonify({"error": f"Error banning user: {str(e)}"}), 500

@admin_bp.route("/unban-user", methods=["POST", "OPTIONS"])
@require_admin
def unban_user():
    if request.method == "OPTIONS":
        return jsonify({}), 200
    data = request.get_json() or {}
    user_id = data.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id required"}), 400
    try:
        result = users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"is_banned": False, "ban_reason": None}}
        )
        if result.modified_count == 0:
            return jsonify({"error": "Failed to unban user"}), 400
        moderation_logs.insert_one({
            "user_id": user_id,
            "type": "unban",
            "ts": datetime.utcnow()
        })
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "user_unbanned",
                "message": f"User {user_id} unbanned"
            })
        return jsonify({"message": "User unbanned successfully"}), 200
    except Exception as e:
        return jsonify({"error": f"Error unbanning user: {str(e)}"}), 500

@admin_bp.route("/issues", methods=["GET", "OPTIONS"])
@require_admin
def get_issues():
    try:
        issues = list(issues_collection.find(
            {},
            {
                "_id": 1,
                "title": 1,
                "description": 1,
                "category": 1,
                "city": 1,
                "location": 1,
                "image_id": 1,
                "status": 1,
                "user_id": 1,
                "assigned_officer": 1,
                "created_at": 1,
                "updated_at": 1,
                "rejection_reason": 1
            }
        ))
        for issue in issues:
            issue["_id"] = str(issue["_id"])
            issue["user_id"] = str(issue["user_id"])
            if issue.get("image_id"):
                issue["image_id"] = str(issue["image_id"])
            if issue.get("assigned_officer"):
                issue["assigned_officer"] = str(issue["assigned_officer"])
            issue["created_at"] = issue["created_at"].isoformat()
            issue["updated_at"] = issue["updated_at"].isoformat()
        return jsonify({"issues": issues}), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching issues: {str(e)}"}), 500

@admin_bp.route("/issues/<issue_id>", methods=["PATCH", "OPTIONS"])
@require_admin
def update_issue(issue_id):
    if request.method == "OPTIONS":
        return jsonify({}), 200
    data = request.get_json() or {}
    status = data.get("status")
    assigned_officer = data.get("assigned_officer")
    rejection_reason = data.get("rejection_reason")
    if not status:
        return jsonify({"error": "status required"}), 400
    if status not in ["In Progress", "Rejected"]:
        return jsonify({"error": "Invalid status. Use 'In Progress' or 'Rejected'"}), 400
    if status == "Rejected" and not rejection_reason:
        return jsonify({"error": "rejection_reason required for Rejected status"}), 400
    update_fields = {"status": status, "updated_at": datetime.utcnow()}
    if assigned_officer:
        update_fields["assigned_officer"] = ObjectId(assigned_officer)
    elif status == "Rejected":
        update_fields["assigned_officer"] = None
        update_fields["rejection_reason"] = rejection_reason
    try:
        issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"error": "Issue not found"}), 404
        if issue["status"] != "Pending":
            return jsonify({"error": "Only Pending issues can be updated"}), 400
        result = issues_collection.update_one(
            {"_id": ObjectId(issue_id)},
            {"$set": update_fields}
        )
        if result.modified_count == 0:
            return jsonify({"error": "Failed to update issue"}), 400
        alert_message = f"Issue {issue_id} {'accepted' if status == 'In Progress' else 'rejected'}"
        if status == "Rejected":
            alert_message += f" for: {rejection_reason}"
            moderation_logs.insert_one({
                "issue_id": issue_id,
                "type": "issue_rejected",
                "reason": rejection_reason,
                "ts": datetime.utcnow()
            })
        if assigned_officer and status == "In Progress":
            officer = users_collection.find_one({"_id": ObjectId(assigned_officer)}, {"name": 1})
            alert_message += f" and assigned to {officer.get('name', 'Unknown') if officer else 'Unknown'}"
            moderation_logs.insert_one({
                "issue_id": issue_id,
                "type": "issue_assigned",
                "message": alert_message,
                "ts": datetime.utcnow()
            })
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "issue_updated",
                "message": alert_message
            })
        return jsonify({"message": "Issue updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": f"Error updating issue: {str(e)}"}), 500

@admin_bp.route("/suggestions", methods=["GET", "OPTIONS"])
@require_admin
def get_suggestions():
    try:
        suggestions = list(suggestions_collection.find(
            {},
            {"_id": 1, "user_id": 1, "text": 1, "status": 1, "created_at": 1}
        ))
        for suggestion in suggestions:
            suggestion["_id"] = str(suggestion["_id"])
            suggestion["user_id"] = str(suggestion["user_id"])
            suggestion["created_at"] = suggestion["created_at"].isoformat()
        return jsonify({"suggestions": suggestions}), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching suggestions: {str(e)}"}), 500

@admin_bp.route("/suggestions/<suggestion_id>", methods=["PATCH", "OPTIONS"])
@require_admin
def update_suggestion(suggestion_id):
    if request.method == "OPTIONS":
        return jsonify({}), 200
    data = request.get_json() or {}
    status = data.get("status")
    if not status or status not in ["Pending", "Approved", "Rejected"]:
        return jsonify({"error": "Valid status required"}), 400
    try:
        result = suggestions_collection.update_one(
            {"_id": ObjectId(suggestion_id)},
            {"$set": {"status": status, "updated_at": datetime.utcnow()}}
        )
        if result.modified_count == 0:
            return jsonify({"error": "Failed to update suggestion"}), 400
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "suggestion_updated",
                "message": f"Suggestion {suggestion_id} {status.lower()}"
            })
        return jsonify({"message": "Suggestion updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": f"Error updating suggestion: {str(e)}"}), 500

@admin_bp.route("/analytics", methods=["GET", "OPTIONS"])
@require_admin
def get_analytics():
    try:
        issues_by_category = list(issues_collection.aggregate([
            {"$group": {"_id": "$category", "count": {"$sum": 1}}}
        ]))
        issues_by_category = {item["_id"]: item["count"] for item in issues_by_category}

        user_growth = list(users_collection.aggregate([
            {
                "$group": {
                    "_id": {"$dateToString": {"format": "%Y-%m", "date": "$_id"}},
                    "count": {"$sum": 1}
                }
            },
            {"$sort": {"_id": 1}}
        ]))
        user_growth = [{"month": item["_id"], "count": item["count"]} for item in user_growth]

        return jsonify({
            "issues_by_category": issues_by_category,
            "user_growth": user_growth
        }), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching analytics: {str(e)}"}), 500

@admin_bp.route("/alerts", methods=["GET", "OPTIONS"])
@require_admin
def get_alerts():
    try:
        logs = list(moderation_logs.find({}).sort("ts", -1).limit(10))
        for log in logs:
            log["_id"] = str(log["_id"])
            log["ts"] = log["ts"].isoformat()
            if log.get("type") == "new_issue" and log.get("issue_id"):
                issue = issues_collection.find_one({"_id": ObjectId(log["issue_id"])}, {"status": 1})
                if issue:
                    log["issue_status"] = issue.get("status")
        return jsonify({"alerts": logs}), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching alerts: {str(e)}"}), 500