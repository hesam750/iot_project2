from flask import Flask
from flask_cors import CORS
from flask_socketio import SocketIO
from .config import Config
from .db import db

# ایجاد شیء SocketIO
socketio = SocketIO()

def create_app():
    # ساخت برنامه Flask
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # راه‌اندازی افزونه‌ها
    db.init_app(app)
    
    # فعال‌سازی CORS برای Flask و SocketIO
    CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})  # CORS برای API
    socketio.init_app(app, cors_allowed_origins="http://localhost:3000")  # CORS برای WebSocket
    
    # ثبت Blueprint‌ها
    from .api import api_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    
    # ایجاد جداول در دیتابیس
    with app.app_context():
        db.create_all()
    
    return app
