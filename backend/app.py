from flask import Flask
from flask_cors import CORS
from flask_socketio import SocketIO
from routes.auth import auth_bp
from routes.news import news_bp
from routes.contact import contact_api
from routes.city_insights import city_insights_bp
from routes.gujarat_geojson import gujarat_geojson_bp
from routes.chat import chat_bp
from routes.admin import admin_bp, init_admin_socket
from routes.citizen import citizen_bp, init_citizen_socket
from routes.issues import issues_bp, init_issues_socket
from routes.officer import officer_bp
import os
from routes.citizen_feedback import feedback_bp
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
JWT_SECRET = os.getenv("JWT_SECRET_KEY")

# Create Flask app
app = Flask(__name__)

# Configure CORS to allow requests from frontend
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173"],
        "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        "allow_headers": ["Authorization", "Content-Type"]
    }
})

# Initialize SocketIO with specific CORS origin
socketio = SocketIO(app, cors_allowed_origins="http://localhost:5173", path="/socket.io")

# Register blueprints (REST APIs)
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(news_bp)
app.register_blueprint(contact_api)
app.register_blueprint(city_insights_bp)
app.register_blueprint(gujarat_geojson_bp)
app.register_blueprint(chat_bp)
app.register_blueprint(admin_bp, url_prefix='/api/admin')
app.register_blueprint(citizen_bp, url_prefix='/api/citizen')
app.register_blueprint(issues_bp, url_prefix='/api/issues')
app.register_blueprint(officer_bp, url_prefix='/api/officer')
app.register_blueprint(feedback_bp, url_prefix="/api")
# Import and initialize socket events
from routes.chat_socket import init_chat_socket
init_chat_socket(socketio, JWT_SECRET)
init_citizen_socket(socketio)
init_issues_socket(socketio)
init_admin_socket(socketio)

if __name__ == "__main__":
    socketio.run(app, debug=True, host="0.0.0.0", port=5000)    