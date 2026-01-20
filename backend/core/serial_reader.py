#!/usr/bin/env python3
"""
Serial Reader avec horodatage précis
Synchronise timestamps Arduino et système
"""

import serial
import json
import time
from datetime import datetime, timezone
from collections import deque

class CactusSerialReader:
    def __init__(self, port='/dev/ttyACM0', baudrate=115200):
        """Initialise connexion Serial avec synchro timestamps"""
        self.serial = serial.Serial(port, baudrate, timeout=1)
        time.sleep(2)  # Attente reset Arduino
        self.serial.reset_input_buffer()
        
        # Boot time Arduino (pour conversion timestamps)
        self.arduino_boot_time = time.time()
        
        # Buffers
        self.data_buffer = deque(maxlen=500)
        self.events_buffer = deque(maxlen=100)
        self.logs_buffer = deque(maxlen=200)
        
        print(f"✅ Serial connected: {port}")
        print(f"   Arduino boot time: {self.get_iso_timestamp()}")
    
    def get_iso_timestamp(self, arduino_ms=None):
        """
        Convertit timestamp Arduino (millis) en ISO 8601
        
        Args:
            arduino_ms: Timestamp Arduino en millisecondes
                       Si None, utilise temps système actuel
        
        Returns:
            str: Timestamp ISO 8601 avec timezone
        """
        if arduino_ms is None:
            dt = datetime.now(timezone.utc)
        else:
            # Convertit millis Arduino en timestamp Python
            system_time = self.arduino_boot_time + (arduino_ms / 1000.0)
            dt = datetime.fromtimestamp(system_time, tz=timezone.utc)
        
        # Format ISO 8601 avec microsecondes et timezone
        return dt.isoformat()
    
    def get_human_timestamp(self, arduino_ms=None):
        """
        Convertit en format lisible humain
        
        Returns:
            str: "30/12/2025 17:23:45.123"
        """
        if arduino_ms is None:
            dt = datetime.now()
        else:
            system_time = self.arduino_boot_time + (arduino_ms / 1000.0)
            dt = datetime.fromtimestamp(system_time)
        
        return dt.strftime("%d/%m/%Y %H:%M:%S.%f")[:-3]  # Garde 3 décimales (ms)
    
    def read_line(self):
        """Lit et parse une ligne JSON depuis Arduino"""
        try:
            if self.serial.in_waiting:
                line = self.serial.readline().decode('utf-8').strip()
                if line:
                    return json.loads(line)
        except json.JSONDecodeError as e:
            print(f"⚠️ JSON error: {e}")
        except Exception as e:
            print(f"⚠️ Read error: {e}")
        return None
    
    def process_message(self, msg):
        """
        Traite message Arduino et ajoute timestamps système
        
        Args:
            msg: dict avec type, data, timestamp_ms Arduino
        
        Returns:
            dict: Message enrichi avec timestamps ISO et humain
        """
        if not msg:
            return None
        
        msg_type = msg.get('type')
        arduino_ms = msg.get('timestamp_ms', 0)
        
        # Ajoute timestamps système
        msg['timestamp_iso'] = self.get_iso_timestamp(arduino_ms)
        msg['timestamp_human'] = self.get_human_timestamp(arduino_ms)
        msg['timestamp_system'] = time.time()
        
        # Stocke selon type
        if msg_type == 'data':
            self.data_buffer.append(msg)
        elif msg_type == 'event':
            self.events_buffer.append(msg)
            print(f"🌵 Event: {msg['event_type']} | {msg['signal_type']} | {msg['timestamp_human']}")
        elif msg_type == 'log':
            self.logs_buffer.append(msg)
            level_icon = {'info': 'ℹ️', 'warning': '⚠️', 'error': '❌'}.get(msg.get('level'), '📝')
            print(f"{level_icon} {msg['message']} | {msg['timestamp_human']}")
        
        return msg
    
    def update(self):
        """Lit et traite nouvelles données"""
        msg = self.read_line()
        if msg:
            return self.process_message(msg)
        return None
    
    def get_latest_data(self, count=100):
        """Retourne dernières données avec timestamps"""
        return list(self.data_buffer)[-count:]
    
    def get_events(self, count=50):
        """Retourne derniers événements"""
        return list(self.events_buffer)[-count:]
    
    def get_logs(self, count=100):
        """Retourne derniers logs"""
        return list(self.logs_buffer)[-count:]
    
    def close(self):
        """Ferme connexion Serial"""
        if self.serial.is_open:
            self.serial.close()
            print("🔌 Serial closed")
