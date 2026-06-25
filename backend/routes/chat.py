from flask import Blueprint, request, jsonify
from db import chat_messages

chat_bp = Blueprint("chat", __name__)

@chat_bp.route("/api/chat/history")
def chat_history():
    limit = min(int(request.args.get("limit", 50)), 200)
    docs = chat_messages.find({}).sort("timestamp", 1).limit(limit)

    messages = []
    for d in docs:
        messages.append({
            "_id": str(d.get("_id")),
            "sender_id": d.get("sender_id"),
            "sender_name":d.get("sender_name"),
            "message": d.get("message"),
            "timestamp": d.get("timestamp").isoformat() if d.get("timestamp") else None
        })

    return jsonify({"messages": messages})