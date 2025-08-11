"use client"

import Dashboard from "@/components/Dashboard"
import { Meteors } from "@/components/magicui/meteors"
import { SensorData, SystemStatus } from "@/types"
import { useState, useEffect } from "react"

import { io, type Socket } from "socket.io-client"

export default function Home() {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [sensorData, setSensorData] = useState<SensorData | null>(null)
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // اتصال به WebSocket
    const newSocket = io("http://localhost:5000")
    setSocket(newSocket)

    newSocket.on("connect", () => {
      setIsConnected(true)
      console.log("✅ اتصال WebSocket برقرار شد")
    })

    newSocket.on("disconnect", () => {
      setIsConnected(false)
      console.log("⚠️ اتصال WebSocket قطع شد")
    })

    newSocket.on("sensor_data", (data: SensorData) => {
      setSensorData(data)
    })

    newSocket.on("system_status", (status: SystemStatus) => {
      setSystemStatus(status)
    })

    // دریافت داده‌های اولیه
    fetchInitialData()

    return () => {
      newSocket.close()
    }
  }, [])

  const fetchInitialData = async () => {
    try {
      // دریافت آخرین داده سنسور
      const sensorResponse = await fetch("http://localhost:5000/api/sensor-data")
      if (sensorResponse.ok) {
        const sensorResult = await sensorResponse.json()
        if (sensorResult.success) {
          setSensorData(sensorResult.data)
        }
      }

      // دریافت وضعیت سیستم
      const statusResponse = await fetch("http://localhost:5000/api/system/status")
      if (statusResponse.ok) {
        const statusResult = await statusResponse.json()
        if (statusResult.success) {
          setSystemStatus(statusResult.data)
        }
      }
    } catch (error) {
      console.error("خطا در دریافت داده‌های اولیه:", error)
    }
  }

  return (
    <main className="min-h-screen">
      
      <Dashboard sensorData={sensorData} systemStatus={systemStatus} isConnected={isConnected} socket={socket} />
    </main>
  )
}
