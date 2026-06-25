from flask import request
from flask_socketio import emit
from datetime import datetime
import jwt
from bson import ObjectId
from db import users_collection, chat_messages
from routes.chat_utils import moderate_and_warn

JWT_SECRET = None

def init_chat_socket(sio, jwt_secret):
    global JWT_SECRET
    JWT_SECRET = jwt_secret

    @sio.on("connect")
    def on_connect():
        emit("chat:server", {"message": "connected"})

    @sio.on("chat:send_message")
    def on_send_message(data):
        message = (data or {}).get("message", "").strip()
        token_to_use = (data or {}).get("token") or request.headers.get("X-Token")

        if not token_to_use:
            emit("chat:warning", {"message": "Please login to chat."}, to=request.sid)
            return

        try:
            payload = jwt.decode(token_to_use, JWT_SECRET, algorithms=["HS256"])
        except Exception:
            emit("chat:warning", {"message": "Invalid session. Please login again."}, to=request.sid)
            return

        user = users_collection.find_one({"_id": ObjectId(payload["user_id"])})
        if not user:
            emit("chat:warning", {"message": "User not found."}, to=request.sid)
            return

        if user.get("is_banned"):
            emit("chat:warning", {"message": "You are banned from chatting."}, to=request.sid)
            return

        ok, reason = moderate_and_warn(user, message)
        if not ok:
            emit("chat:warning", {"message": reason}, to=request.sid)
            return

        doc = {
            "sender_id": str(user["_id"]),
            "sender_name": user.get("name") or user.get("email", "User"),
            "message": message,
            "timestamp": datetime.utcnow()
        }
        ins = chat_messages.insert_one(doc)

        payload = {
            "_id": str(ins.inserted_id),
            "sender_id": doc["sender_id"],
            "sender_name": doc["sender_name"],
            "message": doc["message"],
            "timestamp": doc["timestamp"].isoformat()
        }

        emit("chat:new_message", payload, broadcast=True)