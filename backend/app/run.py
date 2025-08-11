from app import create_app, socketio
from .mqtt_client import mqtt_client

app = create_app()

# راه‌اندازی MQTT client
mqtt_client.init_app(app)

@socketio.on('connect')
def handle_connect():
    print('🔌 کلاینت متصل شد')

@socketio.on('disconnect')
def handle_disconnect():
    print('🔌 کلاینت قطع شد')

if __name__ == '__main__':
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
