from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class SensorData(db.Model):
    __tablename__ = 'sensor_data'
    
    id = db.Column(db.Integer, primary_key=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    temperature = db.Column(db.Float)
    humidity = db.Column(db.Float)
    gas_value = db.Column(db.Integer)
    gas_alert = db.Column(db.Boolean, default=False)
    motion = db.Column(db.Boolean, default=False)
    voltage = db.Column(db.Float)
    status = db.Column(db.String(200))
    auto_disabled_gas = db.Column(db.Boolean, default=False)
    auto_disabled_power = db.Column(db.Boolean, default=False)
    relay_gas = db.Column(db.Boolean, default=False)
    relay_power = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'timestamp': self.timestamp.isoformat(),
            'temperature': self.temperature,
            'humidity': self.humidity,
            'gas_value': self.gas_value,
            'gas_alert': self.gas_alert,
            'motion': self.motion,
            'voltage': self.voltage,
            'status': self.status,
            'auto_disabled_gas': self.auto_disabled_gas,
            'auto_disabled_power': self.auto_disabled_power,
            'relay_gas': self.relay_gas,
            'relay_power': self.relay_power
        }

class SystemLog(db.Model):
    __tablename__ = 'system_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    level = db.Column(db.String(20), nullable=False)  # INFO, WARNING, ERROR
    message = db.Column(db.Text, nullable=False)
    source = db.Column(db.String(50))  # MQTT, API, SYSTEM
    
    def to_dict(self):
        return {
            'id': self.id,
            'timestamp': self.timestamp.isoformat(),
            'level': self.level,
            'message': self.message,
            'source': self.source
        }

class DeviceStatus(db.Model):
    __tablename__ = 'device_status'
    
    id = db.Column(db.Integer, primary_key=True)
    device_id = db.Column(db.String(50), unique=True, nullable=False)
    last_seen = db.Column(db.DateTime, default=datetime.utcnow)
    is_online = db.Column(db.Boolean, default=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'last_seen': self.last_seen.isoformat(),
            'is_online': self.is_online
        }
