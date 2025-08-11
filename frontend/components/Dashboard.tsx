"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {Button} from "@heroui/button";

import {
  Thermometer,
  Droplets,
  Zap,
  Activity,
  Wifi,
  WifiOff,
  Power,
  CheckCircle,
  Eye,
  Gauge,
  Flame,
  Signal,
  AlertTriangle,
  Sparkles,
  Shield,
  TrendingUp,
} from "lucide-react"
import type { Socket } from "socket.io-client"
import type { SensorData, SystemStatus } from "../types"
import { format } from "date-fns"
import SensorCharts from "./SensorCharts"
import ControlPanel from "./ControlPanel"
import SystemLogs from "./SystemLogs"
import { Meteors } from "./magicui/meteors"


interface DashboardProps {
  sensorData: SensorData | null
  systemStatus: SystemStatus | null
  isConnected: boolean
  socket: Socket | null
}

export default function Dashboard({ sensorData, systemStatus, isConnected, socket }: DashboardProps) {
  const [alerts, setAlerts] = useState<Array<{ message: string; timestamp: string }>>([])
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (socket) {
      socket.on("alert", (alert) => {
        setAlerts((prev) => [alert, ...prev.slice(0, 4)])
      })

      return () => {
        socket.off("alert")
      }
    }
  }, [socket])

  const getTemperatureStatus = (temp: number | null) => {
    if (!temp) return { color: "gray", status: "نامشخص", gradient: "from-gray-500/20 to-gray-600/20" }
    if (temp > 35) return { color: "red", status: "بالا", gradient: "from-red-500/20 to-pink-500/20" }
    if (temp < 10) return { color: "blue", status: "پایین", gradient: "from-blue-500/20 to-cyan-500/20" }
    return { color: "green", status: "نرمال", gradient: "from-green-500/20 to-emerald-500/20" }
  }

  const getHumidityStatus = (humidity: number | null) => {
    if (!humidity) return { color: "gray", status: "نامشخص", gradient: "from-gray-500/20 to-gray-600/20" }
    if (humidity > 70) return { color: "red", status: "بالا", gradient: "from-red-500/20 to-pink-500/20" }
    if (humidity < 30) return { color: "yellow", status: "پایین", gradient: "from-yellow-500/20 to-orange-500/20" }
    return { color: "green", status: "نرمال", gradient: "from-green-500/20 to-emerald-500/20" }
  }

  const getVoltageStatus = (voltage: number | null) => {
    if (!voltage) return { color: "gray", status: "نامشخص", gradient: "from-gray-500/20 to-gray-600/20" }
    if (voltage > 250 || voltage < 200)
      return { color: "red", status: "ناپایدار", gradient: "from-red-500/20 to-pink-500/20" }
    return { color: "green", status: "پایدار", gradient: "from-green-500/20 to-emerald-500/20" }
  }

  const tempStatus = getTemperatureStatus(sensorData?.temperature ?? null)
  const humidityStatus = getHumidityStatus(sensorData?.humidity ?? null)
  const voltageStatus = getVoltageStatus(sensorData?.voltage ?? null)

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* <Meteors number={30} /> */}
      {/* Enhanced Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
       

        {/* Floating particles */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <div
            
              key={i}
              className="absolute w-1 h-1 bg-white/20 rounded-full animate-twinkle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="container mx-auto p-6 space-y-8 relative z-10" dir="rtl">
        {/* Enhanced Header */}
        <div className="relative">
          <div className="absolute inset-0  rounded-3xl blur-xl"></div>
          <div className="relative backdrop-blur-xl bg-white/5 rounded-3xl p-8 border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl backdrop-blur-sm">
                    <Sparkles className="w-8 h-8 text-blue-400 animate-pulse" />
                  </div>
                  <div>
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-gradient-x">
                      داشبورد انرژی هوشمند
                    </h1>
                    <p className="text-blue-200/80 text-xl mt-2">سیستم نظارت و کنترل پیشرفته برق و گاز</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right space-y-2">
                  <div className="text-white font-mono text-2xl">{currentTime.toLocaleTimeString("fa-IR")}</div>
                  <div className="text-blue-200/60 text-lg">{currentTime.toLocaleDateString("fa-IR")}</div>
                  {sensorData && (
                    <div className="text-sm text-blue-300/60">
                      آخرین بروزرسانی: {format(new Date(sensorData.timestamp), "HH:mm:ss")}
                    </div>
                  )}
                </div>
                <div className="relative">
                  {isConnected ? (
                    <div className="relative">
                      <div className="absolute inset-0 bg-green-500/20 rounded-2xl  animate-pulse"></div>
                      <Badge
                        variant="default"
                        className="relative bg-gradient-to-r from-green-700 to-emerald-500 hover:from-green-800 hover:to-emerald-600 transition-all duration-300 px-6 py-3 text-lg"
                      >
                        <Wifi className="w-8 h-8 mr-2" />
                        متصل
                      </Badge>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="absolute inset-0 bg-red-500/20 rounded-2xl blur-lg animate-pulse"></div>
                      <Badge variant="destructive" className="relative px-6 py-3 text-lg">
                        <WifiOff className="w-5 h-5 mr-2" />
                        قطع
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Alerts */}
        {alerts.length > 0 && (
          <div className="space-y-3">
            {alerts.slice(0, 3).map((alert, index) => (
              <div key={index} className="relative">
                <div className="absolute inset-0 bg-red-500/20 rounded-2xl blur-lg animate-pulse"></div>
                <Alert
                  variant="destructive"
                  className="relative backdrop-blur-xl bg-red-500/10 border-red-500/30 rounded-2xl animate-slide-in-right"
                >
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                  <AlertDescription className="text-red-200 text-lg">
                    {alert.message} - {format(new Date(alert.timestamp), "HH:mm:ss")}
                  </AlertDescription>
                </Alert>
              </div>
            ))}
          </div>
        )}

        {/* Connection Status Alert */}
        {!isConnected && (
          <div className="relative">
            <div className="absolute inset-0 bg-red-500/20 rounded-2xl blur-lg animate-pulse"></div>
            <Alert
              variant="destructive"
              className="relative backdrop-blur-xl bg-red-500/10 border-red-500/30 rounded-2xl"
            >
              <WifiOff className="h-5 w-5" />
              <AlertDescription className="text-lg">
                اتصال به سرور قطع شده است. در حال تلاش برای اتصال مجدد...
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Enhanced Tabs */}
        <Tabs defaultValue="overview" className="space-y-8">
          <div className="relative">
            <div className="absolute inset-0 rounded-3xl blur-xl"></div>
            <TabsList className=" relative grid w-full grid-cols-4 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-3 h-16">
              <TabsTrigger
                value="overview"
                className="data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-lg transition-all duration-500 rounded-2xl text-lg text-white font-medium"
              >
                <Activity className="w-5 h-5 mr-2" />
                نمای کلی
              </TabsTrigger>
              <TabsTrigger
                value="charts"
                className="data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-lg transition-all duration-500 rounded-2xl text-lg text-white font-medium"
              >
                <TrendingUp className="w-5 h-5 mr-2" />
                نمودارها
              </TabsTrigger>
              <TabsTrigger
                value="control"
                className="data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-lg transition-all duration-500 rounded-2xl text-lg text-white font-medium"
              >
                <Shield className="w-5 h-5 mr-2" />
                کنترل
              </TabsTrigger>
              <TabsTrigger
                value="logs"
                className="data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-lg transition-all duration-500 rounded-2xl text-lg text-white font-medium"
              >
                <Signal className="w-5 h-5 mr-2" />
                لاگ‌ها
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-8">
            {/* Enhanced Sensor Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Temperature Card */}
              <div className="relative group">
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${tempStatus.gradient} rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500`}
                ></div>
                <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 group-hover:scale-105 rounded-3xl overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl"></div>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
                    <CardTitle className="text-lg font-medium text-orange-200">دما</CardTitle>
                    <div className="p-3 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl backdrop-blur-sm">
                      <Thermometer className="h-7 w-7 text-orange-400 group-hover:animate-bounce" />
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold text-white mb-3">
                      {sensorData?.temperature ? `${sensorData.temperature}°C` : "--"}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-orange-200/60">آستانه: 30°C</p>
                      <Badge
                        variant="secondary"
                        className={`${
                          tempStatus.color === "green"
                            ? "bg-green-500/20 text-green-200 border-green-500/30"
                            : tempStatus.color === "red"
                              ? "bg-red-500/20 text-red-200 border-red-500/30"
                              : tempStatus.color === "blue"
                                ? "bg-blue-500/20 text-blue-200 border-blue-500/30"
                                : "bg-gray-500/20 text-gray-200 border-gray-500/30"
                        } backdrop-blur-sm`}
                      >
                        {tempStatus.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Humidity Card */}
              <div className="relative group">
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${humidityStatus.gradient} rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500`}
                ></div>
                <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 group-hover:scale-105 rounded-3xl overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl"></div>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
                    <CardTitle className="text-lg font-medium text-blue-200">رطوبت</CardTitle>
                    <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl backdrop-blur-sm">
                      <Droplets className="h-7 w-7 text-blue-400 group-hover:animate-bounce" />
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold text-white mb-3">
                      {sensorData?.humidity ? `${sensorData.humidity}%` : "--"}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-blue-200/60">آستانه: 70%</p>
                      <Badge
                        variant="secondary"
                        className={`${
                          humidityStatus.color === "green"
                            ? "bg-green-500/20 text-green-200 border-green-500/30"
                            : humidityStatus.color === "red"
                              ? "bg-red-500/20 text-red-200 border-red-500/30"
                              : humidityStatus.color === "yellow"
                                ? "bg-yellow-500/20 text-yellow-200 border-yellow-500/30"
                                : "bg-gray-500/20 text-gray-200 border-gray-500/30"
                        } backdrop-blur-sm`}
                      >
                        {humidityStatus.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Gas Card */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 group-hover:scale-105 rounded-3xl overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h rounded-full blur-2xl"></div>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
                    <CardTitle className="text-lg font-medium text-yellow-200">گاز</CardTitle>
                    <div className="p-3 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl backdrop-blur-sm">
                      <Flame className="h-7 w-7 text-yellow-400 group-hover:animate-bounce" />
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold text-white mb-3">{sensorData?.gas_value || "--"}</div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-yellow-200/60">ppm</p>
                      {sensorData?.gas_alert ? (
                        <Badge variant="destructive" className="animate-pulse backdrop-blur-sm">
                          <AlertTriangle className="w-4 h-4 mr-1" />
                          هشدار
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-green-500/20 text-green-200 border-green-500/30 backdrop-blur-sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          ایمن
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Voltage Card */}
              <div className="relative group">
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${voltageStatus.gradient} rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500`}
                ></div>
                <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 group-hover:scale-105 rounded-3xl overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h- rounded-full blur-2xl"></div>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
                    <CardTitle className="text-lg font-medium text-purple-200">ولتاژ</CardTitle>
                    <div className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl backdrop-blur-sm">
                      <Zap className="h-7 w-7 text-purple-400 group-hover:animate-bounce" />
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold text-white mb-3">
                      {sensorData?.voltage ? `${sensorData.voltage}V` : "--"}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-purple-200/60">محدوده: 200-250V</p>
                      <Badge
                        variant="secondary"
                        className={`${
                          voltageStatus.color === "green"
                            ? "bg-green-500/20 text-green-200 border-green-500/30"
                            : voltageStatus.color === "red"
                              ? "bg-red-500/20 text-red-200 border-red-500/30"
                              : "bg-gray-500/20 text-gray-200 border-gray-500/30"
                        } backdrop-blur-sm`}
                      >
                        {voltageStatus.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Enhanced Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* System Status */}
              <div className="relative group">
                <div className="absolute inset-0 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 group-hover:scale-105 rounded-3xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-green-200 text-xl">
                      <div className="p-2 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl">
                        <Activity className="h-6 w-6 animate-pulse" />
                      </div>
                      وضعیت سیستم
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-white text-lg">وضعیت کلی:</span>
                        {sensorData?.status ? (
                          sensorData.status.includes("هشدار") || sensorData.status.includes("⚠️") ? (
                            <Badge variant="destructive" className="animate-pulse backdrop-blur-sm px-4 py-2">
                              هشدار
                            </Badge>
                          ) : (
                            <Badge
                              variant="default"
                              className="bg-gradient-to-r from-green-500 to-emerald-500 animate-pulse backdrop-blur-sm px-4 py-2"
                            >
                              نرمال
                            </Badge>
                          )
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-gray-500/20 text-gray-200 backdrop-blur-sm px-4 py-2"
                          >
                            نامشخص
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white text-lg">حرکت:</span>
                        {sensorData?.motion ? (
                          <Badge variant="destructive" className="animate-pulse backdrop-blur-sm px-4 py-2">
                            <Eye className="w-4 h-4 mr-1" />
                            تشخیص داده شد
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-gray-500/20 text-gray-200 backdrop-blur-sm px-4 py-2"
                          >
                            عدم تشخیص
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Relay Status */}
              <div className="relative group">
                <div className="absolute inset-0 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 group-hover:scale-105 rounded-3xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-blue-200 text-xl">
                      <div className="p-2 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-xl">
                        <Power className="h-6 w-6 animate-pulse" />
                      </div>
                      وضعیت رله‌ها
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-white text-lg">برق:</span>
                        <div className="flex items-center gap-3">
                          {sensorData?.relay_power ? (
                            <Badge
                              variant="default"
                              className="bg-gradient-to-r from-green-500 to-emerald-500 animate-pulse backdrop-blur-sm px-4 py-2"
                            >
                              <Zap className="w-4 h-4 mr-1" />
                              روشن
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-gray-500/20 backdrop-blur-sm px-4 py-2">
                              خاموش
                            </Badge>
                          )}
                          {sensorData?.auto_disabled_power && (
                            <Badge variant="destructive" className="text-sm animate-pulse backdrop-blur-sm">
                              اتوماتیک
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white text-lg">گاز:</span>
                        <div className="flex items-center gap-3">
                          {sensorData?.relay_gas ? (
                            <Badge
                              variant="default"
                              className="bg-gradient-to-r from-yellow-500 to-orange-500 animate-pulse backdrop-blur-sm px-4 py-2"
                            >
                              <Flame className="w-4 h-4 mr-1" />
                              روشن
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-gray-500/20 backdrop-blur-sm px-4 py-2">
                              خاموش
                            </Badge>
                          )}
                          {sensorData?.auto_disabled_gas && (
                            <Badge variant="destructive" className="text-sm animate-pulse backdrop-blur-sm">
                              اتوماتیک
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Device Status */}
              <div className="relative group">
                <div className="absolute inset-0 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 group-hover:scale-105 rounded-3xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-purple-200 text-xl">
                      <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
                        <Signal className="h-6 w-6 animate-pulse" />
                      </div>
                      وضعیت دستگاه
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-white text-lg">اتصال MQTT:</span>
                        {systemStatus?.mqtt_connected ? (
                          <Badge
                            variant="default"
                            className="bg-gradient-to-r from-green-500 to-emerald-500 animate-pulse backdrop-blur-sm px-4 py-2"
                          >
                            <Wifi className="w-4 h-4 mr-1" />
                            متصل
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="animate-pulse backdrop-blur-sm px-4 py-2">
                            <WifiOff className="w-4 h-4 mr-1" />
                            قطع
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white text-lg">دستگاه:</span>
                        {systemStatus?.device_status?.is_online ? (
                          <Badge
                            variant="default"
                            className="bg-gradient-to-r from-green-500 to-emerald-500 animate-pulse backdrop-blur-sm px-4 py-2"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            آنلاین
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="animate-pulse backdrop-blur-sm px-4 py-2">
                            آفلاین
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Enhanced Control Panel */}
            <div className="relative">
              <div className="absolute inset-0rounded-3xl blur-xl"></div>
              <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 rounded-3xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-indigo-200 text-2xl">
                    <div className="p-3 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl">
                      <Gauge className="h-7 w-7" />
                    </div>
                    پنل کنترل سریع
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <Button
                    color="danger"
                      className=" hover:to-pink-600 transition-all duration-300 transform hover:scale-105 h-16 text-lg rounded-2xl shadow-lg hover:shadow-xl"
                      disabled={!isConnected}
                    >
                      <Power className="w-6 h-6 mr-2" />
                      قطع اضطراری
                    </Button>
                    <Button
                    color="success"
                      className="text-white hover:to-emerald-600 transition-all duration-300 transform hover:scale-105 h-16 text-lg rounded-2xl shadow-lg hover:shadow-xl"
                      disabled={!isConnected}
                    >
                      <Zap className="w-6 h-6 mr-2" />
                      کنترل برق
                    </Button>
                    <Button
                    color="warning"
                      className="text-white hover:from-yellow-600 hover:to-orange-600 transition-all duration-300 transform hover:scale-105 h-16 text-lg rounded-2xl shadow-lg hover:shadow-xl"
                      disabled={!isConnected}
                    >
                      <Flame className="w-6 h-6 mr-2" />
                      کنترل گاز
                    </Button>
                    <Button
                    
                      className="text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 h-16 text-lg rounded-2xl shadow-lg hover:shadow-xl"
                      disabled={!isConnected}
                    >
                      <Activity className="w-6 h-6 mr-2" />
                      تنظیمات
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="charts">
            <SensorCharts />
          </TabsContent>

          <TabsContent value="control">
            <ControlPanel sensorData={sensorData} socket={socket} />
          </TabsContent>

          <TabsContent value="logs">
            <SystemLogs />
          </TabsContent>
        </Tabs>
      </div>

      <style jsx global>{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(-180deg); }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
        
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes slide-in-right {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes twinkle {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }
        
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
        
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
        
        .animate-slide-in-right {
          animation: slide-in-right 0.5s ease-out;
        }
        
        .animate-twinkle {
          animation: twinkle 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
