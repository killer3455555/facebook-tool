import os
import sys
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory, request, render_template_string, redirect, url_for, jsonify, session
from src.models.user import db
from src.routes.user import user_bp
from src.routes.facebook_tools import facebook_bp
from src.routes.admin import admin_bp
import requests
import time
import random
import string
from threading import Thread, Event
import psutil
import datetime

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = 'muddassir_facebook_tool_2025'

app.register_blueprint(user_bp, url_prefix='/api')
app.register_blueprint(facebook_bp, url_prefix='/tools')
app.register_blueprint(admin_bp, url_prefix='/admin')

# uncomment if you need to use database
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)
with app.app_context():
    db.create_all()

# Global variables for task management
stop_events = {}
threads = {}

# Admin credentials
ADMIN_USERNAME = "muddassir"
ADMIN_PASSWORD = "admin123"
ADMIN_WHATSAPP = "+923243037456"
ADMIN_FACEBOOK = "https://www.facebook.com/muddassir.OP"

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404

# System monitoring endpoint
@app.route('/api/system-status')
def system_status():
    try:
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        uptime = datetime.datetime.now() - datetime.datetime.fromtimestamp(psutil.boot_time())
        
        return jsonify({
            'cpu_usage': cpu_percent,
            'memory_usage': memory.percent,
            'memory_total': memory.total // (1024**3),  # GB
            'memory_used': memory.used // (1024**3),   # GB
            'disk_usage': disk.percent,
            'disk_total': disk.total // (1024**3),     # GB
            'disk_used': disk.used // (1024**3),       # GB
            'uptime_days': uptime.days,
            'uptime_hours': uptime.seconds // 3600,
            'uptime_minutes': (uptime.seconds % 3600) // 60
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
