from flask import Blueprint, send_file, abort
import os

gujarat_geojson_bp = Blueprint('gujarat_geojson', __name__)

@gujarat_geojson_bp.route('/api/gujarat-geojson')
def serve_gujarat_geojson():
    geojson_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'guj2.geojson')
    if not os.path.isfile(geojson_path):
        # Debug log or raise 404 error
        print(f"Gujarat.geojson file not found at path: {geojson_path}")
        abort(404, description="GeoJSON file not found")
    print(f"Serving Gujarat GeoJSON from: {geojson_path}")
    return send_file(geojson_path, mimetype='application/geo+json')
