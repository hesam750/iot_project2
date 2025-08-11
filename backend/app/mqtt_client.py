import paho.mqtt.client as mqtt
import json
import threading
from datetime import datetime
from flask import current_app
from .db import db, SensorData, SystemLog, DeviceStatus
from . import socketio

class MQTTClient:
    def __init__(self, app=None):
        self.app = app
        self.client = None
        self.connected = False
        
    def init_app(self, app):
        self.app = app
        self.setup_mqtt()
        
    def setup_mqtt(self):
        """راه‌اندازی کلاینت MQTT"""
        self.client = mqtt.Client(self.app.config['MQTT_CLIENT_ID'])
        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message
        self.client.on_disconnect = self.on_disconnect
        
        # اتصال به broker
        try:
            self.client.connect(
                self.app.config['MQTT_BROKER'], 
                self.app.config['MQTT_PORT'], 
                60
            )
            # شروع loop در thread جداگانه
            self.client.loop_start()
        except Exception as e:
            print(f"خطا در اتصال MQTT: {e}")
            self.log_system_event('ERROR', f'MQTT connection failed: {e}', 'MQTT')
    
    def on_connect(self, client, userdata, flags, rc):
        """callback اتصال MQTT"""
        if rc == 0:
            self.connected = True
            print("✅ اتصال MQTT برقرار شد")
            self.log_system_event('INFO', 'MQTT connected successfully', 'MQTT')
            
            # subscribe به topic های مورد نیاز
            topics = [
                self.app.config['TOPIC_STATUS'],
                self.app.config['TOPIC_HEARTBEAT']
            ]
            
            for topic in topics:
                client.subscribe(topic)
                print(f"📡 Subscribe شد به: {topic}")
        else:
            self.connected = False
            print(f"❌ خطا در اتصال MQTT: {rc}")
            self.log_system_event('ERROR', f'MQTT connection failed with code: {rc}', 'MQTT')
    
    def on_message(self, client, userdata, msg):
        """پردازش پیام‌های دریافتی"""
        try:
            topic = msg.topic
            payload = msg.payload.decode()
            
            print(f"📩 پیام دریافتی از {topic}: {payload}")
            
            if topic == self.app.config['TOPIC_STATUS']:
                self.handle_status_message(payload)
            elif topic == self.app.config['TOPIC_HEARTBEAT']:
                self.handle_heartbeat_message(payload)
                
        except Exception as e:
            print(f"❌ خطا در پردازش پیام: {e}")
            self.log_system_event('ERROR', f'Message processing error: {e}', 'MQTT')
    
    def on_disconnect(self, client, userdata, rc):
        """callback قطع اتصال"""
        self.connected = False
        print("⚠️ اتصال MQTT قطع شد")
        self.log_system_event('WARNING', 'MQTT disconnected', 'MQTT')
    
    def handle_status_message(self, payload):
        """پردازش پیام وضعیت سنسورها"""
        try:
            data = json.loads(payload)
            
            # ذخیره در دیتابیس
            sensor_data = SensorData(
                temperature=data.get('t'),
                humidity=data.get('h'),
                gas_value=data.get('g'),
                gas_alert=data.get('ga', False),
                motion=data.get('m', False),
                voltage=data.get('v'),
                status=data.get('s', ''),
                auto_disabled_gas=data.get('adg', False),
                auto_disabled_power=data.get('adp', False),
                relay_gas=data.get('rg', False),
                relay_power=data.get('rp', False)
            )
            
            with self.app.app_context():
                db.session.add(sensor_data)
                db.session.commit()
                
                # ارسال به frontend از طریق WebSocket
                socketio.emit('sensor_data', sensor_data.to_dict())
                
                # بررسی هشدارها
                self.check_alerts(data)
                
        except Exception as e:
            print(f"❌ خطا در پردازش وضعیت: {e}")
            self.log_system_event('ERROR', f'Status processing error: {e}', 'MQTT')
    
    def handle_heartbeat_message(self, payload):
        """پردازش پیام heartbeat"""
        try:
            with self.app.app_context():
                device = DeviceStatus.query.filter_by(device_id='esp32-final-iot').first()
                if not device:
                    device = DeviceStatus(device_id='esp32-final-iot')
                    db.session.add(device)
                
                device.last_seen = datetime.utcnow()
                device.is_online = True
                db.session.commit()
                
                # اطلاع به frontend
                socketio.emit('device_status', device.to_dict())
                
        except Exception as e:
            print(f"❌ خطا در پردازش heartbeat: {e}")
    
    def check_alerts(self, data):
        """بررسی و ارسال هشدارها"""
        alerts = []
        
        if data.get('ga'):  # gas alert
            alerts.append('نشت گاز تشخیص داده شد!')
        
        if data.get('t', 0) > 30:  # temperature alert
            alerts.append(f'دما بالا: {data.get("t")}°C')
        
        if data.get('h', 0) > 70:  # humidity alert
            alerts.append(f'رطوبت بالا: {data.get("h")}%')
        
        if data.get('v', 0) > 240:  # voltage alert
            alerts.append(f'ولتاژ بالا: {data.get("v")}V')
        
        if data.get('m'):  # motion detected
            alerts.append('حرکت تشخیص داده شد')
        
        for alert in alerts:
            self.log_system_event('WARNING', alert, 'SENSOR')
            socketio.emit('alert', {'message': alert, 'timestamp': datetime.utcnow().isoformat()})
    
    def publish_command(self, command):
        """ارسال فرمان به دستگاه"""
        try:
            if self.connected:
                topic = self.app.config['TOPIC_COMMAND']
                payload = json.dumps(command)
                self.client.publish(topic, payload)
                print(f"📤 فرمان ارسال شد: {payload}")
                self.log_system_event('INFO', f'Command sent: {payload}', 'API')
                return True
            else:
                print("⚠️ MQTT متصل نیست")
                return False
        except Exception as e:
            print(f"❌ خطا در ارسال فرمان: {e}")
            self.log_system_event('ERROR', f'Command send error: {e}', 'API')
            return False
    
    def log_system_event(self, level, message, source):
        """ثبت رویداد سیستم"""
        try:
            with self.app.app_context():
                log = SystemLog(level=level, message=message, source=source)
                db.session.add(log)
                db.session.commit()
                
                # ارسال به frontend
                socketio.emit('system_log', log.to_dict())
        except Exception as e:
            print(f"❌ خطا در ثبت لاگ: {e}")

# نمونه سراسری
mqtt_client = MQTTClient()
