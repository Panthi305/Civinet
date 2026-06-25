from datetime import datetime
import os, smtplib
from email.mime.text import MIMEText
from db import users_collection, moderation_logs

# Basic bad words list
BANNED_WORDS = {"idiot","stupid","nonsense","abuse","kill","hate","racist",}

def send_warning_email(email, name, reason):
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    from_addr = os.getenv("FROM_EMAIL", "no-reply@civilverse.ai")

    if not (smtp_host and smtp_user and smtp_pass and email):
        return False

    subject = "CivilVerse – Community Chat Warning"
    body = f"""Hi {name},

We detected a message that violates our community guidelines ({reason}).
This is your first warning. Repeated violations may lead to an account ban.

Please keep CivilVerse respectful and constructive.

— CivilVerse Team
"""
    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = from_addr
    msg["To"] = email

    try:
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
        return True
    except Exception:
        return False

def moderate_and_warn(user_doc, text):
    lower = text.lower()
    if any(bw in lower for bw in BANNED_WORDS):
        new_warnings = int(user_doc.get("warnings", 0)) + 1
        ban_this_user = new_warnings >= 3
        users_collection.update_one(
            {"_id": user_doc["_id"]},
            {
                "$set": {
                    "warnings": new_warnings,
                    "is_banned": ban_this_user
                }
            }
        )
        moderation_logs.insert_one({
            "user_id": str(user_doc["_id"]),
            "email": user_doc.get("email"),
            "name": user_doc.get("name"),
            "type": "warning",
            "reason": "profanity",
            "message_excerpt": text[:200],
            "ts": datetime.utcnow()
        })
        if new_warnings == 1:
            send_warning_email(user_doc.get("email"), user_doc.get("name"), "profanity")
        if ban_this_user:
            return (False, "You have been banned from chatting due to repeated violations.")
        return (False, "Message violates guidelines.")
    return (True, None)