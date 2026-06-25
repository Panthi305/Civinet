from flask import Blueprint, jsonify
import os
import requests
from dotenv import load_dotenv

# Load variables from .env
load_dotenv()

news_bp = Blueprint('news_bp', __name__)

NEWS_API_KEY = os.getenv("NEWS_API_KEY")

@news_bp.route('/api/news', methods=['GET'])
def get_news():
    url = (
        "https://newsapi.org/v2/everything"
        "?q=civil+infrastructure+construction+urban+roads"
        "&language=en"
        "&sortBy=publishedAt"
        f"&apiKey={NEWS_API_KEY}")
    try:
        response = requests.get(url)
        response.raise_for_status()
        data = response.json()
        return jsonify(data)
    except requests.RequestException as e:
        return jsonify({"error": "Failed to fetch news"}), 500
