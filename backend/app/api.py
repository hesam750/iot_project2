from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta
from .db import db, SensorData, SystemLog, DeviceStatus
from .mqtt_client import mqtt_client
from . import socketio

api_bp = Blueprint('api', __name__)

@api_bp.route('/sensor-data', methods=['GET'])
def get_sensor_data():
    """دریافت آخرین داده‌های سنسور"""
    try:
        # آخرین رکورد
        latest = SensorData.query.order_by(SensorData.timestamp.desc()).first()
        
        if latest:
            return jsonify({
                'success': True,
                'data': latest.to_dict()
            })
        else:
            return jsonify({
                'success': False,
                'message': 'هیچ داده‌ای یافت نشد'
            }), 404
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'خطا در دریافت داده‌ها: {str(e)}'
        }), 500

@api_bp.route('/sensor-data/history', methods=['GET'])
def get_sensor_history():
    """دریافت تاریخچه داده‌های سنسور"""
    try:
        # پارامترهای query
        hours = request.args.get('hours', 24, type=int)
        limit = request.args.get('limit', 100, type=int)
        
        # محاسبه زمان شروع
        start_time = datetime.utcnow() - timedelta(hours=hours)
        
        # دریافت داده‌ها
        data = SensorData.query.filter(
            SensorData.timestamp >= start_time
        ).order_by(
            SensorData.timestamp.desc()
        ).limit(limit).all()
        
        return jsonify({
            'success': True,
            'data': [item.to_dict() for item in data],
            'count': len(data)
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'خطا در دریافت تاریخچه: {str(e)}'
        }), 500

@api_bp.route('/control/relay', methods=['POST'])
def control_relay():
    """کنترل رله‌ها"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'message': 'داده‌های ورودی نامعتبر'
            }), 400
        
        # ساخت فرمان
        command = {}
        
        if 'power' in data:
            command['power'] = 'on' if data['power'] else 'off'
        
        if 'gas' in data:
            command['gas'] = 'on' if data['gas'] else 'off'
        
        if 'force' in data:
            command['force'] = data['force']
        
        if 'reset' in data:
            command['reset'] = data['reset']
        
        # ارسال فرمان
        if mqtt_client.publish_command(command):
            return jsonify({
                'success': True,
                'message': 'فرمان با موفقیت ارسال شد',
                'command': command
            })
        else:
            return jsonify({
                'success': False,
                'message': 'خطا در ارسال فرمان'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'خطا در کنترل رله: {str(e)}'
        }), 500

@api_bp.route('/system/logs', methods=['GET'])
def get_system_logs():
    """دریافت لاگ‌های سیستم"""
    try:
        limit = request.args.get('limit', 50, type=int)
        level = request.args.get('level', None)
        
        query = SystemLog.query
        
        if level:
            query = query.filter(SystemLog.level == level.upper())
        
        logs = query.order_by(SystemLog.timestamp.desc()).limit(limit).all()
        
        return jsonify({
            'success': True,
            'data': [log.to_dict() for log in logs],
            'count': len(logs)
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'خطا در دریافت لاگ‌ها: {str(e)}'
        }), 500

@api_bp.route('/system/status', methods=['GET'])
def get_system_status():
    """دریافت وضعیت کلی سیستم"""
    try:
        # آخرین داده سنسور
        latest_sensor = SensorData.query.order_by(SensorData.timestamp.desc()).first()
        
        # وضعیت دستگاه
        device_status = DeviceStatus.query.filter_by(device_id='esp32-final-iot').first()
        
        # آمار کلی
        total_records = SensorData.query.count()
        alerts_count = SystemLog.query.filter(SystemLog.level == 'WARNING').count()
        errors_count = SystemLog.query.filter(SystemLog.level == 'ERROR').count()
        
        return jsonify({
            'success': True,
            'data': {
                'latest_sensor': latest_sensor.to_dict() if latest_sensor else None,
                'device_status': device_status.to_dict() if device_status else None,
                'mqtt_connected': mqtt_client.connected,
                'statistics': {
                    'total_records': total_records,
                    'alerts_count': alerts_count,
                    'errors_count': errors_count
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'خطا در دریافت وضعیت: {str(e)}'
        }), 500

@api_bp.route('/analytics/summary', methods=['GET'])
def get_analytics_summary():
    """دریافت خلاصه آنالیتیک"""
    try:
        hours = request.args.get('hours', 24, type=int)
        start_time = datetime.utcnow() - timedelta(hours=hours)
        
        # داده‌های اخیر
        recent_data = SensorData.query.filter(
            SensorData.timestamp >= start_time
        ).all()
        
        if not recent_data:
            return jsonify({
                'success': True,
                'data': {
                    'temperature': {'avg': 0, 'min': 0, 'max': 0},
                    'humidity': {'avg': 0, 'min': 0, 'max': 0},
                    'gas_value': {'avg': 0, 'min': 0, 'max': 0},
                    'voltage': {'avg': 0, 'min': 0, 'max': 0},
                    'alerts': {'gas': 0, 'motion': 0, 'total': 0}
                }
            })
        
        # محاسبه آمار
        temps = [d.temperature for d in recent_data if d.temperature is not None]
        hums = [d.humidity for d in recent_data if d.humidity is not None]
        gas_vals = [d.gas_value for d in recent_data if d.gas_value is not None]
        voltages = [d.voltage for d in recent_data if d.voltage is not None]
        
        gas_alerts = sum(1 for d in recent_data if d.gas_alert)
        motion_alerts = sum(1 for d in recent_data if d.motion)
        
        return jsonify({
            'success': True,
            'data': {
                'temperature': {
                    'avg': round(sum(temps) / len(temps), 2) if temps else 0,
                    'min': min(temps) if temps else 0,
                    'max': max(temps) if temps else 0
                },
                'humidity': {
                    'avg': round(sum(hums) / len(hums), 2) if hums else 0,
                    'min': min(hums) if hums else 0,
                    'max': max(hums) if hums else 0
                },
                'gas_value': {
                    'avg': round(sum(gas_vals) / len(gas_vals), 2) if gas_vals else 0,
                    'min': min(gas_vals) if gas_vals else 0,
                    'max': max(gas_vals) if gas_vals else 0
                },
                'voltage': {
                    'avg': round(sum(voltages) / len(voltages), 2) if voltages else 0,
                    'min': min(voltages) if voltages else 0,
                    'max': max(voltages) if voltages else 0
                },
                'alerts': {
                    'gas': gas_alerts,
                    'motion': motion_alerts,
                    'total': gas_alerts + motion_alerts
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'خطا در دریافت آنالیتیک: {str(e)}'
        }), 500
