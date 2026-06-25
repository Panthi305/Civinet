# routes/issues.py
from flask import Blueprint, jsonify, request
from db import issues_collection, users_collection, suggestions_collection, moderation_logs
from bson import ObjectId
import datetime

issues_bp = Blueprint('issues', __name__)

socketio = None  # Placeholder for socketio instance

def init_issues_socket(sio):
    global socketio
    socketio = sio

@issues_bp.route('/issues/kpis', methods=['GET'])
def get_kpis():
    try:
        active_issues = issues_collection.count_documents({"status": {"$in": ["Pending", "In Progress"]}})
        pending_issues = issues_collection.count_documents({"status": "Pending"})
        sla_breaches = issues_collection.count_documents({"slaHours": {"$lt": 0}})
        top_categories = list(issues_collection.aggregate([
            {"$group": {"_id": "$category", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 3}
        ]))
        top_categories = [item["_id"] for item in top_categories]
        return jsonify({
            "activeIssues": active_issues,
            "pendingIssues": pending_issues,
            "slaBreaches": sla_breaches,
            "topCategories": top_categories
        }), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching KPIs: {str(e)}"}), 500

@issues_bp.route('/issues', methods=['GET'])
def get_issues():
    try:
        status = request.args.get('status', '').split(',')
        query = {"status": {"$in": status}} if status and status[0] else {}
        issues = list(issues_collection.find(query, {
            "_id": 1, "title": 1, "status": 1, "category": 1, "city": 1, "user_id": 1, "created_at": 1
        }))
        for issue in issues:
            issue['_id'] = str(issue['_id'])
            issue['user_id'] = str(issue['user_id'])
            issue['created_at'] = issue['created_at'].isoformat()
            user = users_collection.find_one({"_id": ObjectId(issue['user_id'])}, {"name": 1})
            issue['reporterName'] = user.get('name', 'Unknown') if user else 'Unknown'
        return jsonify(issues), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching issues: {str(e)}"}), 500

@issues_bp.route('/suggestions', methods=['GET'])
def get_suggestions():
    try:
        suggestions = list(suggestions_collection.find({}, {
            "_id": 1, "user_id": 1, "text": 1, "status": 1, "created_at": 1
        }))
        for suggestion in suggestions:
            suggestion['_id'] = str(suggestion['_id'])
            suggestion['user_id'] = str(suggestion['user_id'])
            suggestion['created_at'] = suggestion['created_at'].isoformat()
            user = users_collection.find_one({"_id": ObjectId(suggestion['user_id'])}, {"name": 1})
            suggestion['proposerName'] = user.get('name', 'Unknown') if user else 'Unknown'
        return jsonify(suggestions), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching suggestions: {str(e)}"}), 500

@issues_bp.route('/suggestions/<suggestion_id>/status', methods=['PATCH'])
def update_suggestion_status(suggestion_id):
    try:
        data = request.get_json() or {}
        status = data.get('status')
        if not status or status not in ["Pending", "Approved", "Rejected"]:
            return jsonify({"error": "Valid status required"}), 400
        result = suggestions_collection.update_one(
            {"_id": ObjectId(suggestion_id)},
            {"$set": {"status": status, "updated_at": datetime.datetime.utcnow()}}
        )
        if result.modified_count == 0:
            return jsonify({"error": "Failed to update suggestion"}), 400
        if socketio:  # Check if socketio is initialized
            socketio.emit("admin:new_alert", {
                "type": "suggestion_updated",
                "message": f"Suggestion {suggestion_id} {status.lower()}"
            })
        return jsonify({"message": "Suggestion status updated"}), 200
    except Exception as e:
        return jsonify({"error": f"Error updating suggestion: {str(e)}"}), 500

@issues_bp.route('/notifications', methods=['GET'])
def get_notifications():
    try:
        logs = list(moderation_logs.find({}).sort("ts", -1).limit(10))
        for log in logs:
            log["_id"] = str(log["_id"])
            log["ts"] = log["ts"].isoformat()
        return jsonify(logs), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching notifications: {str(e)}"}), 500

@issues_bp.route('/analytics', methods=['GET'])
def get_analytics():
    try:
        resolution_trends = list(issues_collection.aggregate([
            {
                "$match": {"status": "Resolved"},
                "$group": {
                    "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$updated_at"}},
                    "resolved": {"$sum": 1}
                }
            },
            {"$sort": {"_id": 1}}
        ]))
        resolution_trends = [{"date": item["_id"], "resolved": item["resolved"]} for item in resolution_trends]

        sla_compliance = list(issues_collection.aggregate([
            {
                "$match": {"slaHours": {"$exists": True}},
                "$group": {
                    "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$updated_at"}},
                    "compliance": {
                        "$avg": {"$cond": [{"$gte": ["$slaHours", 0]}, 100, 0]}
                    }
                }
            },
            {"$sort": {"_id": 1}}
        ]))
        sla_compliance = [{"date": item["_id"], "compliance": item["compliance"]} for item in sla_compliance]

        category_distribution = list(issues_collection.aggregate([
            {"$group": {"_id": "$category", "value": {"$sum": 1}}}
        ]))
        category_distribution = [{"name": item["_id"], "value": item["value"]} for item in category_distribution]

        return jsonify({
            "resolutionTrends": resolution_trends,
            "slaCompliance": sla_compliance,
            "categoryDistribution": category_distribution
        }), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching analytics: {str(e)}"}), 500

@issues_bp.route('/insights/officer', methods=['GET'])
def get_insights():
    try:
        insights = list(issues_collection.aggregate([
            {
                "$match": {"assigned_officer": {"$exists": True}},
                "$group": {
                    "_id": "$assigned_officer",
                    "issues_count": {"$sum": 1},
                    "ward": {"$first": "$city"}
                }
            },
            {"$limit": 5}
        ]))
        for insight in insights:
            insight["_id"] = str(insight["_id"])
        return jsonify(insights), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching insights: {str(e)}"}), 500