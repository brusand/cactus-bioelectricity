#!/usr/bin/env python3
"""
Serveur Flask avec WebSocket temps réel
Interface web avec horodatage précis
"""

from flask import Flask, render_template, jsonify
from flask_socketio import SocketIO, emit
from flask_cors import CORS
from datetime import datetime
import threading
import time
import sys
import os

# Ajoute le dossier parent au path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from core.serial_reader import CactusSerialReader

# ============================================
# CONFIGURATION
# ============================================

app = Flask(__name__, 
            template_folder='../web/templates',
            static_folder='../web/static')
app.config['SECRET_KEY'] = 'cactus-secret-key-change-me'

CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Serial reader (global)
reader = None
monitoring_active = False

# ============================================
# ROUTES HTTP
# ============================================

@app.route('/')
def index():
    """Page principale dashboard"""
    return render_template('dashboard.html')

@app.route('/api/status')
def api_status():
    """Status système"""
    return jsonify({
        'status': 'online',
        'monitoring': monitoring_active,
        'timestamp': datetime.now().isoformat(),
        'server_time': datetime.now().strftime("%d/%m/%Y %H:%M:%S")
    })

@app.route('/api/data')
def api_data():
    """Dernières données"""
    if reader:
        return jsonify({
            'data': reader.get_latest_data(100),
            'timestamp': datetime.now().isoformat()
        })
    return jsonify({'error': 'No data'}), 503

@app.route('/api/events')
def api_events():
    """Derniers événements"""
    if reader:
        return jsonify({
            'events': reader.get_events(),
            'timestamp': datetime.now().isoformat()
        })
    return jsonify({'error': 'No events'}), 503

@app.route('/api/logs')
def api_logs():
    """Derniers logs"""
    if reader:
        return jsonify({
            'logs': reader.get_logs(),
            'timestamp': datetime.now().isoformat()
        })
    return jsonify({'error': 'No logs'}), 503

# ============================================
# WEBSOCKET EVENTS
# ============================================

@socketio.on('connect')
def handle_connect():
    """Client connecté"""
    print(f'📱 Client connected: {datetime.now().strftime("%H:%M:%S")}')
    emit('connected', {
        'message': 'Connected to Cactus Monitor',
        'timestamp': datetime.now().isoformat()
    })

@socketio.on('disconnect')
def handle_disconnect():
    """Client déconnecté"""
    print(f'📴 Client disconnected: {datetime.now().strftime("%H:%M:%S")}')

@socketio.on('request_data')
def handle_request_data():
    """Client demande données"""
    if reader:
        data = reader.get_latest_data(50)
        emit('data_update', {'data': data})

@socketio.on('request_events')
def handle_request_events():
    """Client demande événements"""
    if reader:
        events = reader.get_events()
        emit('events_update', {'events': events})

# ============================================
# THREAD MONITORING
# ============================================

def monitoring_thread():
    """Thread de monitoring continu"""
    global monitoring_active
    
    print("🚀 Monitoring thread started")
    
    while monitoring_active:
        if reader:
            msg = reader.update()
            
            if msg:
                msg_type = msg.get('type')
                
                # Push vers clients WebSocket
                if msg_type == 'data':
                    socketio.emit('data_update', {'data': [msg]})
                    
                elif msg_type == 'event':
                    socketio.emit('event_update', {'event': msg})
                    
                elif msg_type == 'log':
                    socketio.emit('log_update', {'log': msg})
        
        time.sleep(0.05)  # 20 Hz
    
    print("🛑 Monitoring thread stopped")

# ============================================
# DÉMARRAGE
# ============================================

def start_monitoring(port='/dev/ttyACM0'):
    """Démarre monitoring Serial"""
    global reader, monitoring_active
    
    try:
        reader = CactusSerialReader(port)
        monitoring_active = True
        
        # Lance thread monitoring
        thread = threading.Thread(target=monitoring_thread, daemon=True)
        thread.start()
        
        print("✅ Monitoring started")
        return True
        
    except Exception as e:
        print(f"❌ Failed to start monitoring: {e}")
        return False

# ============================================
# MAIN
# ============================================

if __name__ == '__main__':
    print("=" * 60)
    print("🌵 CACTUS MONITOR - Web Server")
    print("=" * 60)
    print()
    
    # Détecte port Serial
    import serial.tools.list_ports
    ports = list(serial.tools.list_ports.comports())
    
    if ports:
        print("📡 Ports Serial détectés:")
        for port in ports:
            print(f"   - {port.device}: {port.description}")
        
        # Utilise premier port par défaut
        serial_port = ports[0].device
    else:
        print("⚠️  Aucun port Serial détecté")
        serial_port = '/dev/ttyACM0'  # Valeur par défaut
    
    print()
    print(f"🔌 Tentative connexion: {serial_port}")
    print()
    
    # Démarre monitoring
    if start_monitoring(serial_port):
        print()
        print("🌐 Server starting...")
        print("   URL Local:  http://localhost:5000")
        print("   URL Réseau: http://raspberrypi.local:5000")
        print("   Press Ctrl+C to stop")
        print()
        
        # Lance serveur Flask avec WebSocket
        socketio.run(app, 
                    host='0.0.0.0',  # Accessible depuis réseau
                    port=5000,
                    debug=False,      # True pour développement
                    allow_unsafe_werkzeug=True)
    else:
        print("❌ Cannot start without Serial connection")
        print("   Vérifiez que l'Arduino est branché et détecté")
