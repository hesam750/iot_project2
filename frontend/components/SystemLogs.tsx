"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AlertTriangle, Info, XCircle, RefreshCw, Filter, FileText } from "lucide-react"
import { format } from "date-fns"

interface LogEntry {
  id: number
  timestamp: string
  level: string
  message: string
  source: string
}

export default function SystemLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [sourceFilter, setSourceFilter] = useState<string>("all")

  useEffect(() => {
    fetchLogs()
  }, [])

  useEffect(() => {
    filterLogs()
  }, [logs, levelFilter, sourceFilter])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const response = await fetch("http://localhost:5000/api/system/logs?limit=100")
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          setLogs(result.data)
        }
      }
    } catch (error) {
      console.error("خطا در دریافت لاگ‌ها:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterLogs = () => {
    let filtered = logs

    if (levelFilter !== "all") {
      filtered = filtered.filter((log) => log.level === levelFilter.toUpperCase())
    }

    if (sourceFilter !== "all") {
      filtered = filtered.filter((log) => log.source === sourceFilter.toUpperCase())
    }

    setFilteredLogs(filtered)
  }

  const getLevelIcon = (level: string) => {
    switch (level) {
      case "ERROR":
        return <XCircle className="h-5 w-5 text-red-400" />
      case "WARNING":
        return <AlertTriangle className="h-5 w-5 text-yellow-400" />
      case "INFO":
        return <Info className="h-5 w-5 text-blue-400" />
      default:
        return <Info className="h-5 w-5 text-gray-400" />
    }
  }

  const getLevelBadge = (level: string) => {
    switch (level) {
      case "ERROR":
        return (
          <Badge variant="destructive" className="backdrop-blur-sm">
            خطا
          </Badge>
        )
      case "WARNING":
        return (
          <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-200 border-yellow-500/30 backdrop-blur-sm">
            هشدار
          </Badge>
        )
      case "INFO":
        return (
          <Badge variant="secondary" className="bg-blue-500/20 text-blue-200 border-blue-500/30 backdrop-blur-sm">
            اطلاع
          </Badge>
        )
      default:
        return (
          <Badge variant="secondary" className="backdrop-blur-sm">
            {level}
          </Badge>
        )
    }
  }

  const getSourceBadge = (source: string) => {
    const colors = {
      MQTT: "bg-green-500/20 text-green-200 border-green-500/30",
      API: "bg-purple-500/20 text-purple-200 border-purple-500/30",
      SENSOR: "bg-orange-500/20 text-orange-200 border-orange-500/30",
      SYSTEM: "bg-gray-500/20 text-gray-200 border-gray-500/30",
    }

    return (
      <Badge
        variant="secondary"
        className={`${colors[source as keyof typeof colors] || "bg-gray-500/20 text-gray-200 border-gray-500/30"} backdrop-blur-sm`}
      >
        {source}
      </Badge>
    )
  }

  return (
    <div className="space-y-8" dir="rtl">
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0  rounded-3xl blur-xl"></div>
        <div className="relative backdrop-blur-xl bg-white/5 rounded-3xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl">
                <FileText className="w-8 h-8 text-blue-400" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">لاگ‌های سیستم</h2>
                <p className="text-blue-200/80 text-lg mt-1">مشاهده و تحلیل رویدادهای سیستم</p>
              </div>
            </div>
            <Button
              onClick={fetchLogs}
              disabled={loading}
              className=" hover:from-blue-600 hover:to-purple-600 transition-all duration-300"
            >
              <RefreshCw className={`h-5 w-5 mr-2 ${loading ? "animate-spin" : ""}`} />
              بروزرسانی
            </Button>
          </div>
        </div>
      </div>

      {/* Enhanced Filters */}
      <div className="relative">
        <div className="absolute inset-0 rounded-3xl blur-xl"></div>
        <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl text-white">
              <div className="p-2 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl">
                <Filter className="h-6 w-6 text-indigo-400" />
              </div>
              فیلترها
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-6">
              <div className="flex-1">
                <label className="text-lg font-medium mb-3 block text-white">سطح لاگ</label>
                <Select value={levelFilter} onValueChange={setLevelFilter}>
                  <SelectTrigger className="bg-white/5 border-white/10 backdrop-blur-sm text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه</SelectItem>
                    <SelectItem value="error">خطا</SelectItem>
                    <SelectItem value="warning">هشدار</SelectItem>
                    <SelectItem value="info">اطلاع</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="text-lg font-medium mb-3 block text-white">منبع</label>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger className="bg-white/5 border-white/10 backdrop-blur-sm text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه</SelectItem>
                    <SelectItem value="mqtt">MQTT</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                    <SelectItem value="sensor">سنسور</SelectItem>
                    <SelectItem value="system">سیستم</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Logs */}
      <div className="relative">
        <div className="absolute inset-0rounded-3xl blur-xl"></div>
        <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 rounded-3xl">
          <CardHeader>
            <CardTitle className="text-2xl text-white">لاگ‌ها</CardTitle>
            <CardDescription className="text-lg text-gray-200/80">
              {filteredLogs.length} مورد از {logs.length} لاگ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px]">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="relative">
                    <div className="absolute inset-0 bg-blue-500/20 rounded-2xl blur-lg animate-pulse"></div>
                    <div className="relative backdrop-blur-xl bg-white/5 rounded-2xl p-8 border border-white/10">
                      <div className="text-xl text-white animate-pulse">در حال بارگذاری...</div>
                    </div>
                  </div>
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gray-500/20 rounded-2xl blur-lg"></div>
                    <div className="relative backdrop-blur-xl bg-white/5 rounded-2xl p-8 border border-white/10">
                      <div className="text-xl text-gray-300">هیچ لاگی یافت نشد</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredLogs.map((log) => (
                    <div key={log.id} className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-white/10 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                      <div className="relative flex items-start gap-4 p-4 backdrop-blur-sm bg-white/5 rounded-2xl border border-white/10 hover:border-white/20 transition-all duration-300">
                        <div className="flex-shrink-0 mt-1">{getLevelIcon(log.level)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            {getLevelBadge(log.level)}
                            {getSourceBadge(log.source)}
                            <span className="text-sm text-gray-300">
                              {format(new Date(log.timestamp), "yyyy/MM/dd HH:mm:ss")}
                            </span>
                          </div>
                          <p className="text-lg text-white break-words leading-relaxed">{log.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
