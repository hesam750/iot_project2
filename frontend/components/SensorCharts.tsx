"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts"
import { format } from "date-fns"
import { TrendingUp, RefreshCw, BarChart3 } from "lucide-react"

interface ChartData {
  timestamp: string
  temperature: number | null
  humidity: number | null
  gas_value: number | null
  voltage: number | null
}

export default function SensorCharts() {
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [timeRange, setTimeRange] = useState("24")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchChartData()
  }, [timeRange])

  const fetchChartData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:5000/api/sensor-data/history?hours=${timeRange}&limit=100`)
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          const formattedData = result.data
            .map((item: any) => ({
              timestamp: format(new Date(item.timestamp), "HH:mm"),
              temperature: item.temperature,
              humidity: item.humidity,
              gas_value: item.gas_value,
              voltage: item.voltage,
            }))
            .reverse()

          setChartData(formattedData)
        }
      }
    } catch (error) {
      console.error("خطا در دریافت داده‌های نمودار:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8" dir="rtl">
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0  rounded-3xl blur-xl"></div>
        <div className="relative backdrop-blur-xl bg-white/5 rounded-3xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3  rounded-2xl">
                <BarChart3 className="w-8 h-8 text-blue-400" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">نمودارهای سنسورها</h2>
                <p className="text-blue-200/80 text-lg mt-1">تحلیل و بررسی داده‌های تاریخی</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-48 text-white bg-white/5 border-white/10 backdrop-blur-sm">
                  <SelectValue placeholder="انتخاب بازه زمانی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 ساعت گذشته</SelectItem>
                  <SelectItem value="6">6 ساعت گذشته</SelectItem>
                  <SelectItem value="24">24 ساعت گذشته</SelectItem>
                  <SelectItem value="72">3 روز گذشته</SelectItem>
                  <SelectItem value="168">1 هفته گذشته</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={fetchChartData}
                disabled={loading}
                className=" hover:to-purple-600 transition-all duration-300"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                بروزرسانی
              </Button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500/20 rounded-2xl blur-lg animate-pulse"></div>
            <div className="relative backdrop-blur-xl bg-white/5 rounded-2xl p-8 border border-white/10">
              <div className="text-2xl text-white animate-pulse">در حال بارگذاری...</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Temperature & Humidity Chart */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-blue-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <TrendingUp className="h-6 w-6 text-orange-400" />
                  دما و رطوبت
                </CardTitle>
                <CardDescription className="text-lg text-orange-200/80">
                  تغییرات دما (°C) و رطوبت (%) در طول زمان
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.6)" />
                    <YAxis stroke="rgba(255,255,255,0.6)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(0,0,0,0.8)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        backdropFilter: "blur(10px)",
                      }}
                      labelFormatter={(value) => `زمان: ${value}`}
                      formatter={(value: any, name: string) => [
                        value ? `${value}${name === "temperature" ? "°C" : "%"}` : "N/A",
                        name === "temperature" ? "دما" : "رطوبت",
                      ]}
                    />
                    <Legend formatter={(value) => (value === "temperature" ? "دما" : "رطوبت")} />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      stroke="#ef4444"
                      strokeWidth={3}
                      dot={false}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="humidity"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={false}
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Gas Sensor Chart */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <TrendingUp className="h-6 w-6 text-yellow-400" />
                  سنسور گاز
                </CardTitle>
                <CardDescription className="text-lg text-yellow-200/80">مقدار تشخیص گاز در طول زمان</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.6)" />
                    <YAxis stroke="rgba(255,255,255,0.6)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(0,0,0,0.8)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        backdropFilter: "blur(10px)",
                      }}
                      labelFormatter={(value) => `زمان: ${value}`}
                      formatter={(value: any) => [value || "N/A", "مقدار گاز"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="gas_value"
                      stroke="#f59e0b"
                      fill="url(#gasGradient)"
                      fillOpacity={0.6}
                      connectNulls={false}
                    />
                    <defs>
                      <linearGradient id="gasGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Voltage Chart */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <TrendingUp className="h-6 w-6 text-purple-400" />
                  ولتاژ
                </CardTitle>
                <CardDescription className="text-lg text-purple-200/80">تغییرات ولتاژ (V) در طول زمان</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.6)" />
                    <YAxis domain={["dataMin - 10", "dataMax + 10"]} stroke="rgba(255,255,255,0.6)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(0,0,0,0.8)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        backdropFilter: "blur(10px)",
                      }}
                      labelFormatter={(value) => `زمان: ${value}`}
                      formatter={(value: any) => [value ? `${value}V` : "N/A", "ولتاژ"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="voltage"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={false}
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Combined Overview */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <TrendingUp className="h-6 w-6 text-indigo-400" />
                  نمای کلی
                </CardTitle>
                <CardDescription className="text-lg text-indigo-200/80">
                  تمام سنسورها در یک نمودار (نرمال‌سازی شده)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.6)" />
                    <YAxis stroke="rgba(255,255,255,0.6)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(0,0,0,0.8)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        backdropFilter: "blur(10px)",
                      }}
                      labelFormatter={(value) => `زمان: ${value}`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      stroke="#ef4444"
                      strokeWidth={2}
                      dot={false}
                      name="دما"
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="humidity"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={false}
                      name="رطوبت"
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
