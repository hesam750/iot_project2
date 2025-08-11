from flask_socketio import SocketIO, emit
from .mqtt_client import mqtt_client

socketio = SocketIO()

def on_message(client, userdata, msg):
    data = msg.payload.decode()
    emit('mqtt_message', {'data': data}, broadcast=True)

def setup_socket_handlers(app):
    socketio.init_app(app)
    mqtt_client.on_message = on_message
