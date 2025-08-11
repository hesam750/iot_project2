import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///iot_data.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # MQTT Configuration
    MQTT_BROKER = os.environ.get('MQTT_BROKER') or 'broker.hivemq.com'
    MQTT_PORT = int(os.environ.get('MQTT_PORT', 1883))
    MQTT_CLIENT_ID = os.environ.get('MQTT_CLIENT_ID') or 'flask-iot-dashboard'
    
    # MQTT Topics
    TOPIC_STATUS = os.environ.get('TOPIC_STATUS') or 'hesam/iot/final/status'
    TOPIC_COMMAND = os.environ.get('TOPIC_COMMAND') or 'hesam/iot/final/relay'
    TOPIC_HEARTBEAT = os.environ.get('TOPIC_HEARTBEAT') or 'hesam/iot/final/heartbeat'
