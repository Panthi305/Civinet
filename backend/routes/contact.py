from flask import Blueprint, request, jsonify
from db import users_collection
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os

contact_api = Blueprint('contact_api', __name__)

def send_confirmation_email(to_email, user_name):
    subject = "Thank you for contacting CiviNet"
    sender_email = os.getenv("EMAIL_USER")
    sender_pass = os.getenv("EMAIL_PASS")
    body = f"""Dear {user_name},

Thank you for reaching out to us! We appreciate your message and will respond within 24 hours during business days.

Best regards,
CiviNet Team
"""
    msg = MIMEMultipart()
    msg["From"] = sender_email
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    try:
        server = smtplib.SMTP_SSL("smtp.gmail.com", 465)
        server.login(sender_email, sender_pass)
        server.sendmail(sender_email, to_email, msg.as_string())
        server.quit()
        return True
    except Exception as e:
        print("Mail error:", e)
        return False

@contact_api.route('/api/contact', methods=['POST'])
def submit_contact():
    data = request.get_json()
    required_fields = ['firstName', 'lastName', 'email', 'department', 'subject', 'message']
    if not all(data.get(f) for f in required_fields):
        return jsonify({"success": False, "error": "Missing fields"}), 400

    # Store submission in MongoDB
    users_collection.insert_one(data)
    sent = send_confirmation_email(data["email"], data["firstName"])
    return jsonify({"success": True, "emailSent": sent})

