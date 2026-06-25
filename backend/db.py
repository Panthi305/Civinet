from pymongo import MongoClient
import os
from dotenv import load_dotenv
from gridfs import GridFS

load_dotenv()

client = MongoClient(os.getenv("MONGO_URI"))
db = client.CiviNet  # Use your DB name
users_collection = db.users  # Users collection
db1 = client.CityInsights  # Your DB name
gujarat_collection = db1.Gujarat  # Collection with city data   
chat_messages = db.chat_messages      # stores all chat messages
moderation_logs = db.moderation_logs
issues_collection = db.issues
departments_collection=db.departments_collection
grid_fs = GridFS(db)
suggestions_collection = db.suggestions 