from flask import Blueprint, request, jsonify, session
import psutil
import datetime

admin_bp = Blueprint('admin', __name__)

# Admin credentials
ADMIN_USERNAME = "muddassir"
ADMIN_PASSWORD = "admin123"
ADMIN_WHATSAPP = "+923243037456"
ADMIN_FACEBOOK = "https://www.facebook.com/muddassir.OP"

@admin_bp.route('/login', methods=['POST'])
def admin_login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
            session['admin_logged_in'] = True
            session['admin_username'] = username
            return jsonify({
                'success': True,
                'message': 'Login successful',
                'admin_info': {
                    'username': username,
                    'whatsapp': ADMIN_WHATSAPP,
                    'facebook': ADMIN_FACEBOOK
                }
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Invalid credentials'
            }), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/logout', methods=['POST'])
def admin_logout():
    session.pop('admin_logged_in', None)
    session.pop('admin_username', None)
    return jsonify({
        'success': True,
        'message': 'Logged out successfully'
    })

@admin_bp.route('/check-auth', methods=['GET'])
def check_auth():
    if session.get('admin_logged_in'):
        return jsonify({
            'authenticated': True,
            'username': session.get('admin_username'),
            'admin_info': {
                'whatsapp': ADMIN_WHATSAPP,
                'facebook': ADMIN_FACEBOOK
            }
        })
    else:
        return jsonify({'authenticated': False})

@admin_bp.route('/system-info', methods=['GET'])
def system_info():
    if not session.get('admin_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    
    try:
        # CPU information
        cpu_percent = psutil.cpu_percent(interval=1)
        cpu_count = psutil.cpu_count()
        cpu_freq = psutil.cpu_freq()
        
        # Memory information
        memory = psutil.virtual_memory()
        
        # Disk information
        disk = psutil.disk_usage('/')
        
        # Network information
        network = psutil.net_io_counters()
        
        # System uptime
        boot_time = psutil.boot_time()
        uptime = datetime.datetime.now() - datetime.datetime.fromtimestamp(boot_time)
        
        # Process count
        process_count = len(psutil.pids())
        
        return jsonify({
            'cpu': {
                'usage_percent': cpu_percent,
                'count': cpu_count,
                'frequency': cpu_freq.current if cpu_freq else None
            },
            'memory': {
                'total': memory.total,
                'available': memory.available,
                'used': memory.used,
                'percent': memory.percent
            },
            'disk': {
                'total': disk.total,
                'used': disk.used,
                'free': disk.free,
                'percent': disk.percent
            },
            'network': {
                'bytes_sent': network.bytes_sent,
                'bytes_recv': network.bytes_recv,
                'packets_sent': network.packets_sent,
                'packets_recv': network.packets_recv
            },
            'uptime': {
                'days': uptime.days,
                'hours': uptime.seconds // 3600,
                'minutes': (uptime.seconds % 3600) // 60,
                'seconds': uptime.seconds % 60
            },
            'processes': process_count,
            'boot_time': datetime.datetime.fromtimestamp(boot_time).isoformat()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/settings', methods=['GET', 'POST'])
def admin_settings():
    if not session.get('admin_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    
    if request.method == 'GET':
        return jsonify({
            'admin_info': {
                'username': ADMIN_USERNAME,
                'whatsapp': ADMIN_WHATSAPP,
                'facebook': ADMIN_FACEBOOK
            },
            'app_settings': {
                'debug_mode': True,
                'max_concurrent_tasks': 10,
                'default_time_interval': 60,
                'uptime_monitoring': True
            }
        })
    
    elif request.method == 'POST':
        # In a real application, you would save these settings to a database
        data = request.get_json()
        return jsonify({
            'success': True,
            'message': 'Settings updated successfully',
            'updated_settings': data
        })
