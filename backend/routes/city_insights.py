# # routes/city_insights.py

# from flask import Blueprint, jsonify
# from bson import ObjectId
# from db import gujarat_collection
# import matplotlib.pyplot as plt
# import io
# import base64
# city_insights_bp = Blueprint('city_insights', __name__)

# def generate_pie_chart(data, title):
#     labels = list(data.keys())
#     values = list(data.values())
#     fig, ax = plt.subplots()
#     ax.pie(values, labels=labels, autopct='%1.1f%%', colors=['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AA66CC', '#FF6699'])
#     ax.set_title(title)
#     buf = io.BytesIO()
#     plt.savefig(buf, format='png')
#     buf.seek(0)
#     plt.close(fig)
#     return 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('utf-8')

# def generate_line_chart(data, title, color):
#     years = list(data.keys())
#     values = list(data.values())
#     fig, ax = plt.subplots()
#     ax.plot(years, values, color=color)
#     ax.set_title(title)
#     ax.set_xlabel('Year')
#     ax.set_ylabel('Value')
#     buf = io.BytesIO()
#     plt.savefig(buf, format='png')
#     buf.seek(0)
#     plt.close(fig)
#     return 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('utf-8')

# def generate_bar_chart(data, title):
#     labels = list(data.keys())
#     values = list(data.values())
#     fig, ax = plt.subplots()
#     ax.bar(labels, values, color='#00C49F')
#     ax.set_title(title)
#     ax.set_xlabel('Mode')
#     ax.set_ylabel('Percentage')
#     buf = io.BytesIO()
#     plt.savefig(buf, format='png')
#     buf.seek(0)
#     plt.close(fig)
#     return 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('utf-8')

# @city_insights_bp.route('/api/state-insights/gujarat', methods=['GET'])
# def get_state_insights():
#     # Use the exact ObjectId of the Gujarat document to query by _id
#     gujarat_id = ObjectId("68a3021e243908be142c3232")  # The ObjectId from your data

#     state_data = gujarat_collection.find_one({"_id": gujarat_id}, {"_id": 0})
#     if state_data:
#         charts = {}
#         # Generate charts
#         gen = state_data.get('general', {})
#         pop = gen.get('population', {})
#         age_dist = {k: v for k, v in pop.get('age_distribution_percent', {}).items() if k != 'source'}
#         charts['age_distribution'] = generate_pie_chart(age_dist, 'Age Distribution')

#         gdp_trend = {k: v for k, v in gen.get('gdp_usd_billion', {}).items() if k != 'source'}
#         charts['gdp_trend'] = generate_line_chart(gdp_trend, 'GDP Trend', '#0088FE')

#         unemp_trend = {k: v for k, v in gen.get('unemployment_rate_percent', {}).items() if k != 'source'}
#         charts['unemployment_trend'] = generate_line_chart(unemp_trend, 'Unemployment Trend', '#FF8042')

#         env = state_data.get('environment', {})
#         air_quality = env.get('air_quality', {})
#         air_trend = {k: v for k, v in air_quality.get('yearly_trends', {}).items() if k != 'source'}
#         charts['air_quality_trend'] = generate_line_chart(air_trend, 'Air Quality Trend', '#AA66CC')

#         trans = state_data.get('transport', {})
#         commute_modes = {k: v for k, v in trans.get('commute_modes_percent', {}).items() if k != 'source'}
#         charts['commute_modes'] = generate_bar_chart(commute_modes, 'Commute Modes')

#         safe = state_data.get('safety', {})
#         crime_break = {k: v for k, v in safe.get('crime_breakdown_percent', {}).items() if k != 'source'}
#         charts['crime_breakdown'] = generate_pie_chart(crime_break, 'Crime Breakdown')

#         budg = state_data.get('budget', {})
#         alloc_break = {k: v for k, v in budg.get('allocation_percent', {}).items() if k != 'source'}
#         charts['allocation_breakdown'] = generate_pie_chart(alloc_break, 'Allocation Breakdown')

#         state_data['charts'] = charts
#         return jsonify(state_data)
#     else:
#         return jsonify({"error": "State data not found"}), 404

# @city_insights_bp.route('/api/city-insights/<city_name>', methods=['GET'])
# def get_city_insights(city_name):
#     # Normalize input (e.g., lowercase, strip)
#     normalized_name = city_name.strip().lower()

#     city_data = gujarat_collection.find_one(
#         {"city": {"$regex": f"^{normalized_name}$", "$options": "i"}},
#         {"_id": 0}
#     )
#     if city_data:
#         charts = {}
#         # Generate charts
#         gen = city_data.get('general', {})
#         pop = gen.get('population', {})
#         age_dist = {k: v for k, v in pop.get('age_distribution_percent', {}).items() if k != 'source'}
#         charts['age_distribution'] = generate_pie_chart(age_dist, 'Age Distribution')

#         gdp_trend = {k: v for k, v in gen.get('gdp_usd_billion', {}).items() if k != 'source'}
#         charts['gdp_trend'] = generate_line_chart(gdp_trend, 'GDP Trend', '#0088FE')

#         unemp_trend = {k: v for k, v in gen.get('unemployment_rate_percent', {}).items() if k != 'source'}
#         charts['unemployment_trend'] = generate_line_chart(unemp_trend, 'Unemployment Trend', '#FF8042')

#         env = city_data.get('environment', {})
#         air_quality = env.get('air_quality', {})
#         air_trend = {k: v for k, v in air_quality.get('yearly_trends', {}).items() if k != 'source'}
#         charts['air_quality_trend'] = generate_line_chart(air_trend, 'Air Quality Trend', '#AA66CC')

#         trans = city_data.get('transport', {})
#         commute_modes = {k: v for k, v in trans.get('commute_modes_percent', {}).items() if k != 'source'}
#         charts['commute_modes'] = generate_bar_chart(commute_modes, 'Commute Modes')

#         safe = city_data.get('safety', {})
#         crime_break = {k: v for k, v in safe.get('crime_breakdown_percent', {}).items() if k != 'source'}
#         charts['crime_breakdown'] = generate_pie_chart(crime_break, 'Crime Breakdown')

#         budg = city_data.get('budget', {})
#         alloc_break = {k: v for k, v in budg.get('allocation_percent', {}).items() if k != 'source'}
#         charts['allocation_breakdown'] = generate_pie_chart(alloc_break, 'Allocation Breakdown')

#         city_data['charts'] = charts
#         return jsonify(city_data)
#     else:
#         return jsonify({"error": "City not found"}), 404 
# routes/city_insights.py

from flask import Blueprint, jsonify
from bson import ObjectId
from db import gujarat_collection
import matplotlib.pyplot as plt
import io
import base64
city_insights_bp = Blueprint('city_insights', __name__)

def generate_pie_chart(data, title, source=None):
    labels = list(data.keys())
    values = list(data.values())
    fig, ax = plt.subplots()
    ax.pie(values, labels=labels, autopct='%1.1f%%', colors=['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AA66CC', '#FF6699'])
    ax.set_title(title)
    buf = io.BytesIO()
    plt.savefig(buf, format='png')
    buf.seek(0)
    plt.close(fig)
    return {'image': 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('utf-8'), 'source': source}

def generate_line_chart(data, title, color, source=None):
    years = list(data.keys())
    values = list(data.values())
    fig, ax = plt.subplots()
    ax.plot(years, values, color=color)
    ax.set_title(title)
    ax.set_xlabel('Year')
    ax.set_ylabel('Value')
    buf = io.BytesIO()
    plt.savefig(buf, format='png')
    buf.seek(0)
    plt.close(fig)
    return {'image': 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('utf-8'), 'source': source}

def generate_bar_chart(data, title, source=None):
    labels = list(data.keys())
    values = list(data.values())
    fig, ax = plt.subplots()
    ax.bar(labels, values, color='#00C49F')
    ax.set_title(title)
    ax.set_xlabel('Mode')
    ax.set_ylabel('Percentage')
    buf = io.BytesIO()
    plt.savefig(buf, format='png')
    buf.seek(0)
    plt.close(fig)
    return {'image': 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('utf-8'), 'source': source}

@city_insights_bp.route('/api/state-insights/gujarat', methods=['GET'])
def get_state_insights():
    gujarat_id = ObjectId("68a3021e243908be142c3232")
    state_data = gujarat_collection.find_one({"_id": gujarat_id}, {"_id": 0})
    if state_data:
        charts = {}
        # General
        gen = state_data.get('general', {})
        pop = gen.get('population', {})
        age_dist = {k: v for k, v in pop.get('age_distribution_percent', {}).items() if k != 'source'}
        charts['age_distribution'] = generate_pie_chart(age_dist, 'Age Distribution', pop.get('age_distribution_percent', {}).get('source'))

        gdp_trend = {k: v for k, v in gen.get('gdp_usd_billion', {}).items() if k != 'source'}
        charts['gdp_trend'] = generate_line_chart(gdp_trend, 'GDP Trend', '#0088FE', gen.get('gdp_usd_billion', {}).get('source'))

        unemp_trend = {k: v for k, v in gen.get('unemployment_rate_percent', {}).items() if k != 'source'}
        charts['unemployment_trend'] = generate_line_chart(unemp_trend, 'Unemployment Trend', '#FF8042', gen.get('unemployment_rate_percent', {}).get('source'))

        # Environment
        env = state_data.get('environment', {})
        air_quality = env.get('air_quality', {})
        air_trend = {k: v for k, v in air_quality.get('yearly_trends', {}).items() if k != 'source'}
        charts['air_quality_trend'] = generate_line_chart(air_trend, 'Air Quality Trend', '#AA66CC', air_quality.get('yearly_trends', {}).get('source'))

        # Transport
        trans = state_data.get('transport', {})
        commute_modes = {k: v for k, v in trans.get('commute_modes_percent', {}).items() if k != 'source'}
        charts['commute_modes'] = generate_bar_chart(commute_modes, 'Commute Modes', trans.get('commute_modes_percent', {}).get('source'))

        # Safety
        safe = state_data.get('safety', {})
        crime_break = {k: v for k, v in safe.get('crime_breakdown_percent', {}).items() if k != 'source'}
        charts['crime_breakdown'] = generate_pie_chart(crime_break, 'Crime Breakdown', safe.get('crime_breakdown_percent', {}).get('source'))

        # Budget
        budg = state_data.get('budget', {})
        alloc_break = {k: v for k, v in budg.get('allocation_percent', {}).items() if k != 'source'}
        charts['allocation_breakdown'] = generate_pie_chart(alloc_break, 'Allocation Breakdown', budg.get('allocation_percent', {}).get('source'))

        state_data['charts'] = charts
        return jsonify(state_data)
    else:
        return jsonify({"error": "State data not found"}), 404

@city_insights_bp.route('/api/city-insights/<city_name>', methods=['GET'])
def get_city_insights(city_name):
    normalized_name = city_name.strip().lower()
    city_data = gujarat_collection.find_one(
        {"city": {"$regex": f"^{normalized_name}$", "$options": "i"}},
        {"_id": 0}
    )
    if city_data:
        charts = {}
        # General
        gen = city_data.get('general', {})
        pop = gen.get('population', {})
        age_dist = {k: v for k, v in pop.get('age_distribution_percent', {}).items() if k != 'source'}
        charts['age_distribution'] = generate_pie_chart(age_dist, 'Age Distribution', pop.get('age_distribution_percent', {}).get('source'))

        gdp_trend = {k: v for k, v in gen.get('gdp_usd_billion', {}).items() if k != 'source'}
        charts['gdp_trend'] = generate_line_chart(gdp_trend, 'GDP Trend', '#0088FE', gen.get('gdp_usd_billion', {}).get('source'))

        unemp_trend = {k: v for k, v in gen.get('unemployment_rate_percent', {}).items() if k != 'source'}
        charts['unemployment_trend'] = generate_line_chart(unemp_trend, 'Unemployment Trend', '#FF8042', gen.get('unemployment_rate_percent', {}).get('source'))

        # Environment
        env = city_data.get('environment', {})
        air_quality = env.get('air_quality', {})
        air_trend = {k: v for k, v in air_quality.get('yearly_trends', {}).items() if k != 'source'}
        charts['air_quality_trend'] = generate_line_chart(air_trend, 'Air Quality Trend', '#AA66CC', air_quality.get('yearly_trends', {}).get('source'))

        # Transport
        trans = city_data.get('transport', {})
        commute_modes = {k: v for k, v in trans.get('commute_modes_percent', {}).items() if k != 'source'}
        charts['commute_modes'] = generate_bar_chart(commute_modes, 'Commute Modes', trans.get('commute_modes_percent', {}).get('source'))

        # Safety
        safe = city_data.get('safety', {})
        crime_break = {k: v for k, v in safe.get('crime_breakdown_percent', {}).items() if k != 'source'}
        charts['crime_breakdown'] = generate_pie_chart(crime_break, 'Crime Breakdown', safe.get('crime_breakdown_percent', {}).get('source'))

        # Budget
        budg = city_data.get('budget', {})
        alloc_break = {k: v for k, v in budg.get('allocation_percent', {}).items() if k != 'source'}
        charts['allocation_breakdown'] = generate_pie_chart(alloc_break, 'Allocation Breakdown', budg.get('allocation_percent', {}).get('source'))

        city_data['charts'] = charts
        return jsonify(city_data)
    else:
        return jsonify({"error": "City not found"}), 404