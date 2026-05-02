from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
# CORS is essential when the frontend and backend are on different ports (e.g., 8000 and 5000)
CORS(app)

@app.route('/api/weather', methods=['GET'])
def get_weather():
    city = request.args.get('city')
    
    if not city:
        return jsonify({"error": "City name is required"}), 400

    try:
        # 1. Geocoding API to get lat/long (Same logic as frontend, but on the server!)
        geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json"
        geo_response = requests.get(geo_url)
        geo_data = geo_response.json()

        if not geo_data.get('results'):
            return jsonify({"error": "City not found"}), 404

        location = geo_data['results'][0]
        lat, lon = location['latitude'], location['longitude']
        name, country = location['name'], location.get('country', '')

        # 2. Weather API to get current conditions
        weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto"
        weather_response = requests.get(weather_url)
        weather_data = weather_response.json()

        # Combine the location name with the weather data
        result = {
            "current": weather_data['current'],
            "location": {
                "name": name,
                "country": country
            }
        }
        
        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Server starting on http://127.0.0.1:5001")
    # debug=True allows the server to restart automatically when you change the code
    app.run(debug=True, port=5001)
