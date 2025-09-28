from flask import Blueprint, request, jsonify, render_template_string
import requests
import time
import random
import string
from threading import Thread, Event

facebook_bp = Blueprint('facebook_tools', __name__)

# Global variables for task management
stop_events = {}
threads = {}

headers = {
    'Connection': 'keep-alive',
    'Cache-Control': 'max-age=0',
    'Upgrade-Insecure-Requests': '1',
    'User-Agent': 'Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/56.0.2924.76 Safari/537.36',
    'user-agent': 'Mozilla/5.0 (Linux; Android 11; TECNO CE7j) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.40 Mobile Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
    'Accept-Encoding': 'gzip, deflate',
    'Accept-Language': 'en-US,en;q=0.9,fr;q=0.8',
    'referer': 'www.google.com'
}

def send_messages(access_tokens, thread_id, mn, time_interval, messages, task_id):
    stop_event = stop_events[task_id]
    while not stop_event.is_set():
        for message1 in messages:
            if stop_event.is_set():
                break
            for access_token in access_tokens:
                api_url = f'https://graph.facebook.com/v15.0/t_{thread_id}/'
                message = str(mn) + ' ' + message1
                parameters = {'access_token': access_token, 'message': message}
                response = requests.post(api_url, data=parameters, headers=headers)
                if response.status_code == 200:
                    print(f"Message Sent Successfully From token {access_token}: {message}")
                else:
                    print(f"Message Sent Failed From token {access_token}: {message}")
                time.sleep(time_interval)

@facebook_bp.route('/token-checker', methods=['GET', 'POST'])
def token_checker():
    if request.method == 'POST':
        data = request.get_json()
        token = data.get('token')
        
        if not token:
            return jsonify({'error': 'Token is required'}), 400
        
        try:
            # Check token validity
            url = f'https://graph.facebook.com/me?access_token={token}'
            response = requests.get(url)
            
            if response.status_code == 200:
                user_data = response.json()
                return jsonify({
                    'valid': True,
                    'user_id': user_data.get('id'),
                    'name': user_data.get('name'),
                    'message': 'Token is valid'
                })
            else:
                return jsonify({
                    'valid': False,
                    'message': 'Invalid token'
                })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    return jsonify({'message': 'Token checker endpoint'})

@facebook_bp.route('/uid-fetcher', methods=['GET', 'POST'])
def uid_fetcher():
    if request.method == 'POST':
        data = request.get_json()
        token = data.get('token')
        
        if not token:
            return jsonify({'error': 'Token is required'}), 400
        
        try:
            url = f"https://graph.facebook.com/v15.0/me/conversations?fields=id,name&access_token={token}"
            response = requests.get(url)
            result = response.json()

            if "data" in result:
                groups = result["data"]
                return jsonify({
                    'success': True,
                    'groups': groups
                })
            else:
                return jsonify({
                    'success': False,
                    'error': result.get("error", {}).get("message", "Invalid Token")
                })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    return jsonify({'message': 'UID fetcher endpoint'})

@facebook_bp.route('/convo-sender', methods=['POST'])
def convo_sender():
    try:
        data = request.get_json()
        
        access_tokens = data.get('tokens', [])
        thread_id = data.get('thread_id')
        hater_name = data.get('hater_name')
        time_interval = int(data.get('time_interval', 60))
        messages = data.get('messages', [])
        
        if not all([access_tokens, thread_id, hater_name, messages]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        task_id = ''.join(random.choices(string.ascii_letters + string.digits, k=20))
        
        stop_events[task_id] = Event()
        thread = Thread(target=send_messages, args=(access_tokens, thread_id, hater_name, time_interval, messages, task_id))
        threads[task_id] = thread
        thread.start()
        
        return jsonify({
            'success': True,
            'task_id': task_id,
            'message': 'Task started successfully'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@facebook_bp.route('/stop-task', methods=['POST'])
def stop_task():
    try:
        data = request.get_json()
        task_id = data.get('task_id')
        
        if not task_id:
            return jsonify({'error': 'Task ID is required'}), 400
        
        if task_id in stop_events:
            stop_events[task_id].set()
            return jsonify({
                'success': True,
                'message': f'Task {task_id} has been stopped'
            })
        else:
            return jsonify({
                'success': False,
                'message': f'No task found with ID {task_id}'
            })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@facebook_bp.route('/post-commenter', methods=['POST'])
def post_commenter():
    try:
        data = request.get_json()
        
        post_id = data.get('post_id')
        hater_name = data.get('hater_name')
        credentials = data.get('credentials', [])
        credentials_type = data.get('credentials_type', 'token')  # 'token' or 'cookie'
        comments = data.get('comments', [])
        time_interval = int(data.get('time_interval', 20))
        
        if not all([post_id, hater_name, credentials, comments]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        task_id = ''.join(random.choices(string.ascii_letters + string.digits, k=20))
        
        # Start commenting in background
        def comment_task():
            post_url = f'https://graph.facebook.com/v15.0/{post_id}/comments'
            
            while True:
                try:
                    for comment_index, comment in enumerate(comments):
                        credential_index = comment_index % len(credentials)
                        credential = credentials[credential_index]
                        
                        parameters = {'message': hater_name + ' ' + comment.strip()}
                        
                        if credentials_type == 'token':
                            parameters['access_token'] = credential
                            response = requests.post(post_url, json=parameters, headers=headers)
                        else:
                            headers['Cookie'] = credential
                            response = requests.post(post_url, data=parameters, headers=headers)
                        
                        current_time = time.strftime("%Y-%m-%d %I:%M:%S %p")
                        if response.ok:
                            print(f"[+] Comment No. {comment_index + 1} sent successfully")
                        else:
                            print(f"[x] Failed to send Comment No. {comment_index + 1}")
                        
                        time.sleep(time_interval)
                        
                        # Check if task should stop
                        if task_id in stop_events and stop_events[task_id].is_set():
                            return
                            
                except Exception as e:
                    print(f"Error in commenting: {e}")
                    time.sleep(30)
        
        stop_events[task_id] = Event()
        thread = Thread(target=comment_task)
        threads[task_id] = thread
        thread.start()
        
        return jsonify({
            'success': True,
            'task_id': task_id,
            'message': 'Post commenting started successfully'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
