from flask import Blueprint, request, jsonify, current_app
from db import issues_collection, users_collection, moderation_logs
from bson import ObjectId
from datetime import datetime
from routes.citizen import verify_token_and_role
import json
import os
import pandas as pd
import geopandas as gpd
import folium
from flask_cors import cross_origin
import traceback

officer_bp = Blueprint('officer', __name__)

@officer_bp.route('/kpis', methods=['GET'])
@cross_origin(origins=['http://localhost:5173'])
def get_kpis():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    try:
        query = {"assigned_officer": ObjectId(user_id)}
        active_issues = issues_collection.count_documents({**query, "status": {"$in": ["Pending", "In Progress"]}})
        pending_issues = issues_collection.count_documents({**query, "status": "Pending"})
        sla_breaches = issues_collection.count_documents({
            **query,
            "status": {"$ne": "Resolved"},
            "$expr": {"$gt": [{"$subtract": [datetime.utcnow(), "$created_at"]}, {"$multiply": ["$slaHours", 3600000]}]}
        })
        top_categories = list(issues_collection.aggregate([
            {"$match": query},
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

@officer_bp.route('/issues', methods=['GET'])
@cross_origin(origins=['http://localhost:5173'])
def get_issues():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    try:
        query = {"assigned_officer": ObjectId(user_id)}
        status = request.args.get('status', '').split(',')
        if status and status[0]:
            query["status"] = {"$in": status}
        category = request.args.get('category')
        if category:
            query["category"] = category
        since = request.args.get('since')
        if since:
            query["created_at"] = {"$gte": datetime.fromisoformat(since + 'T00:00:00')}
        issues = list(issues_collection.find(query, {
    "_id": 1, "title": 1, "status": 1, "category": 1, "city": 1,
    "user_id": 1, "created_at": 1, "location": 1, "slaHours": 1,
    "description": 1, "assigned_officer": 1}))

        for issue in issues:
            issue['_id'] = str(issue['_id'])
            issue['user_id'] = str(issue['user_id'])
            issue['created_at'] = issue['created_at'].isoformat()

            # Reporter name
            user = users_collection.find_one({"_id": ObjectId(issue['user_id'])}, {"name": 1})
            issue['reporterName'] = user.get('name', 'Unknown') if user else 'Unknown'

            # Assigned officer name
            if issue.get('assigned_officer'):
                officer = users_collection.find_one({"_id": ObjectId(issue['assigned_officer'])}, {"name": 1})
                issue['assigned_officer'] = officer.get('name', 'Unassigned') if officer else 'Unassigned'
            else:
                issue['assigned_officer'] = 'Unassigned'
        return jsonify(issues), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching issues: {str(e)}"}), 500

@officer_bp.route('/notifications', methods=['GET'])
@cross_origin(origins=['http://localhost:5173'])
def get_notifications():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    try:
        logs = list(moderation_logs.find({}).sort("ts", -1).limit(10))
        for log in logs:
            log["_id"] = str(log["_id"])
            log["ts"] = log["ts"].isoformat()
        return jsonify(logs), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching notifications: {str(e)}"}), 500

@officer_bp.route('/analytics', methods=['GET'])
@cross_origin(origins=['http://localhost:5173'])
def get_analytics():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    try:
        match = {"assigned_officer": ObjectId(user_id)}
        resolution_trends = list(issues_collection.aggregate([
            {"$match": {**match, "status": "Resolved"}},
            {"$group": {"_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$updated_at"}}, "resolved": {"$sum": 1}}},
            {"$sort": {"_id": 1}}
        ]))
        resolution_trends = [{"date": item["_id"], "resolved": item["resolved"]} for item in resolution_trends]

        sla_compliance = list(issues_collection.aggregate([
            {"$match": {**match, "slaHours": {"$exists": True}}},
            {"$group": {"_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$updated_at"}}, "compliance": {
                "$avg": {"$cond": [{"$gte": [{"$subtract": [datetime.utcnow(), "$created_at"]}, {"$multiply": ["$slaHours", 3600000]}]}, 0, 100]}
            }}},
            {"$sort": {"_id": 1}}
        ]))
        sla_compliance = [{"date": item["_id"], "compliance": item["compliance"]} for item in sla_compliance]

        category_distribution = list(issues_collection.aggregate([
            {"$match": match},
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

@officer_bp.route('/insights/officer', methods=['GET'])
@cross_origin(origins=['http://localhost:5173'])
def get_insights():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    try:
        insights = list(issues_collection.aggregate([
            {"$match": {"assigned_officer": ObjectId(user_id)}},
            {"$group": {"_id": "$city", "issues_count": {"$sum": 1}}},
            {"$sort": {"issues_count": -1}},
            {"$limit": 5}
        ]))
        for insight in insights:
            insight["_id"] = str(insight["_id"])
        return jsonify(insights), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching insights: {str(e)}"}), 500

@officer_bp.route('/city-issue-counts', methods=['GET'])
@cross_origin(origins=['http://localhost:5173'])
def get_city_issue_counts():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    try:
        match = {"assigned_officer": ObjectId(user_id)}
        category = request.args.get('category')
        if category:
            match["category"] = category
        status = request.args.get('status', '').split(',')
        if status and status[0]:
            match["status"] = {"$in": status}
        since = request.args.get('since')
        if since:
            match["created_at"] = {"$gte": datetime.fromisoformat(since + 'T00:00:00')}
        pipeline = [
            {"$match": match},
            {"$group": {"_id": "$city", "count": {"$sum": 1}}}
        ]
        counts = list(issues_collection.aggregate(pipeline))
        city_counts = {item['_id']: item['count'] for item in counts if item['_id']}
        return jsonify(city_counts), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching city issue counts: {str(e)}"}), 500

@officer_bp.route('/issues/<issue_id>/assign', methods=['PATCH'])
@cross_origin(origins=['http://localhost:5173'])
def assign_issue(issue_id):
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    data = request.get_json() or {}
    departmentId = data.get('departmentId')
    officerId = data.get('officerId')
    update_fields = {}
    if departmentId:
        update_fields["assigned_department"] = departmentId
    if officerId:
        update_fields["assigned_officer"] = ObjectId(officerId)
    if not update_fields:
        return jsonify({"error": "departmentId or officerId required"}), 400
    try:
        issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"error": "Issue not found"}), 404
        if issue["status"] == "Pending":
            update_fields["status"] = "In Progress"
        result = issues_collection.update_one(
            {"_id": ObjectId(issue_id)},
            {"$set": update_fields}
        )
        if result.modified_count == 0:
            return jsonify({"error": "Failed to assign issue"}), 400
        return jsonify({"message": "Issue assigned successfully"}), 200
    except Exception as e:
        return jsonify({"error": f"Error assigning issue: {str(e)}"}), 500

@officer_bp.route('/issues/<issue_id>/status', methods=['PATCH'])
@cross_origin(origins=['http://localhost:5173'])
def update_issue_status(issue_id):
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]
    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error
    data = request.get_json() or {}
    status = data.get('status')
    if not status:
        return jsonify({"error": "status required"}), 400
    try:
        result = issues_collection.update_one(
            {"_id": ObjectId(issue_id), "assigned_officer": ObjectId(user_id)},
            {"$set": {"status": status, "updated_at": datetime.utcnow()}}
        )
        if result.modified_count == 0:
            return jsonify({"error": "Failed to update status"}), 400
        return jsonify({"message": "Status updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": f"Error updating status: {str(e)}"}), 500

geojson_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'guj2.geojson'))
@officer_bp.route('/issue_map_html', methods=['GET'])
@cross_origin(origins=['http://localhost:5173'])
def get_issue_map_html():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return jsonify({'error': 'Token missing or invalid'}), 401
    token = token.split(' ')[1]

    user_id, error = verify_token_and_role(token, ['Government Officer'])
    if error:
        return error

    try:
        if not os.path.exists(geojson_path):
            current_app.logger.error(f"GeoJSON file not found at: {geojson_path}")
            return jsonify({"error": "GeoJSON file not found"}), 500

        gujarat_gdf = gpd.read_file(geojson_path)
        current_app.logger.info(f"GeoDataFrame columns: {gujarat_gdf.columns.tolist()}")

        # Rename 'Name' to 'name' to match your dataset
        gujarat_gdf = gujarat_gdf.rename(columns={'Name': 'name'})

        query = {"assigned_officer": ObjectId(user_id)}
        category = request.args.get('category')
        status = request.args.get('status')
        date_range = request.args.get('dateRange')

        if category:
            query['category'] = category
        if status:
            query['status'] = status
        if date_range:
            try:
                start_date = datetime.fromisoformat(date_range + 'T00:00:00')
                query['created_at'] = {'$gte': start_date}
            except ValueError as ve:
                current_app.logger.error(f"Invalid date format: {date_range}, error: {str(ve)}")
                return jsonify({"error": "Invalid date format"}), 400

        issues_cursor = issues_collection.find(query, {
            "city": 1,
            "location.coordinates": 1,
            "status": 1,
            "title": 1,
            "created_at": 1
        })

        issues_list = []
        for doc in issues_cursor:
            coords = doc.get('location', {}).get('coordinates', None)
            if coords and len(coords) == 2:
                issues_list.append({
                    'city': doc.get('city', '').upper().strip(),
                    'longitude': coords[0],
                    'latitude': coords[1],
                    'status': doc.get('status', 'Unknown'),
                    'title': doc.get('title', ''),
                    'created_at': doc.get('created_at')
                })
            else:
                current_app.logger.warning(f"Invalid coordinates for issue: {doc.get('_id')}")

        issues_df = pd.DataFrame(issues_list)
        current_app.logger.info(f"Fetched {len(issues_list)} issues")

        if not issues_df.empty:
            gujarat_gdf['name'] = gujarat_gdf['name'].str.upper().str.strip()
            city_counts = issues_df.groupby('city').size().reset_index(name='issue_count')
            current_app.logger.info(f"City counts summary:\n{city_counts}")

            gujarat_gdf = gujarat_gdf.merge(city_counts, how='left', left_on='name', right_on='city')
            gujarat_gdf['issue_count'] = gujarat_gdf['issue_count'].fillna(0)
        else:
            gujarat_gdf['issue_count'] = 0
            current_app.logger.info("No issues found for the given query.")

        if 'name' not in gujarat_gdf.columns or 'issue_count' not in gujarat_gdf.columns:
            raise ValueError("Required columns 'name' and/or 'issue_count' missing in GeoDataFrame")

        m = folium.Map(location=[23.0225, 72.5714], zoom_start=7)

        folium.Choropleth(
            geo_data=gujarat_gdf,
            name='Issue Count',
            data=gujarat_gdf,
            columns=['name', 'issue_count'],
            key_on='feature.properties.name',
            fill_color='YlOrRd',
            fill_opacity=0.7,
            line_opacity=0.2,
            legend_name='Number of Issues'
        ).add_to(m)

        folium.GeoJson(
            gujarat_gdf,
            style_function=lambda x: {'fillColor': 'transparent', 'color': 'black', 'weight': 0.5},
            tooltip=folium.GeoJsonTooltip(
                fields=['name', 'issue_count'],
                aliases=['City:', 'Issues Count:'],
                localize=True
            )
        ).add_to(m)

        for _, row in issues_df.iterrows():
            try:
                folium.Marker(
                    location=[row['latitude'], row['longitude']],
                    popup=f"<b>{row['title']}</b><br>Status: {row['status']}<br>City: {row['city']}",
                    icon=folium.Icon(color='red' if row['status'] == 'Pending' else
                                     'orange' if row['status'] == 'In Progress' else
                                     'green' if row['status'] == 'Resolved' else
                                     'gray')
                ).add_to(m)
            except Exception as marker_err:
                current_app.logger.warning(f"Error adding marker for issue {row} - {marker_err}")

        current_app.logger.info("Map generated successfully")
        return m._repr_html_(), 200

    except Exception as e:
        current_app.logger.error(f"Error generating map HTML: {str(e)}")
        current_app.logger.error(traceback.format_exc())
        return jsonify({"error": f"Failed to generate map: {str(e)}"}), 500
