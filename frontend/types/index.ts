export interface SensorData {
  id: number
  timestamp: string
  temperature: number | null
  humidity: number | null
  gas_value: number | null
  gas_alert: boolean
  motion: boolean
  voltage: number | null
  status: string
  auto_disabled_gas: boolean
  auto_disabled_power: boolean
  relay_gas: boolean
  relay_power: boolean
}

export interface SystemStatus {
  latest_sensor: SensorData | null
  device_status: {
    id: number
    device_id: string
    last_seen: string
    is_online: boolean
  } | null
  mqtt_connected: boolean
  statistics: {
    total_records: number
    alerts_count: number
    errors_count: number
  }
}

export interface LogEntry {
  id: number
  timestamp: string
  level: string
  message: string
  source: string
}

export interface ChartDataPoint {
  timestamp: string
  temperature: number | null
  humidity: number | null
  gas_value: number | null
  voltage: number | null
}
