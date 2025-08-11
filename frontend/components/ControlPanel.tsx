"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Power, Flame, RotateCcw, AlertTriangle, CheckCircle, Zap, Wind, Shield } from "lucide-react"
import type { Socket } from "socket.io-client"
import type { SensorData } from "../types"

interface ControlPanelProps {
  sensorData: SensorData | null
  socket: Socket | null
}

export default function ControlPanel({ sensorData, socket }: ControlPanelProps) {
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({})
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const sendCommand = async (command: any, actionName: string) => {
    setLoading((prev) => ({ ...prev, [actionName]: true }))
    setMessage(null)

    try {
      const response = await fetch("http://localhost:5000/api/control/relay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(command),
      })

      const result = await response.json()

      if (result.success) {
        setMessage({ type: "success", text: result.message })
      } else {
        setMessage({ type: "error", text: result.message })
      }
    } catch (error) {
      setMessage({ type: "error", text: "خطا در ارسال فرمان" })
    } finally {
      setLoading((prev) => ({ ...prev, [actionName]: false }))
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const handlePowerToggle = (enabled: boolean) => {
    sendCommand({ power: enabled }, "power")
  }

  const handleGasToggle = (enabled: boolean) => {
    sendCommand({ gas: enabled }, "gas")
  }

  const handleForcePowerToggle = (enabled: boolean) => {
    sendCommand({ power: enabled, force: true }, "force_power")
  }

  const handleForceGasToggle = (enabled: boolean) => {
    sendCommand({ gas: enabled, force: true }, "force_gas")
  }

  const handleResetPower = () => {
    sendCommand({ reset: "power" }, "reset_power")
  }

  const handleResetGas = () => {
    sendCommand({ reset: "gas" }, "reset_gas")
  }

  return (
    <div className="space-y-8" dir="rtl">
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 rounded-3xl blur-xl"></div>
        <div className="relative backdrop-blur-xl bg-white/5 rounded-3xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3  rounded-2xl">
                <Shield className="w-8 h-8 text-blue-400" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">پنل کنترل پیشرفته</h2>
                <p className="text-blue-200/80 text-lg mt-1">مدیریت هوشمند برق و گاز</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {socket?.connected ? (
                <div className="relative">
                  <div className="absolute inset-0 bg-green-500/20 rounded-2xl blur-lg animate-pulse"></div>
                  <Badge variant="default" className="relative bg-green-500 px-4 py-2 text-lg">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    آماده کنترل
                  </Badge>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500/20 rounded-2xl blur-lg animate-pulse"></div>
                  <Badge variant="destructive" className="relative px-4 py-2 text-lg">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    عدم اتصال
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <div className="relative">
          <div
            className={`absolute inset-0 ${message.type === "error" ? "bg-red-500/20" : "bg-green-500/20"} rounded-2xl blur-lg animate-pulse`}
          ></div>
          <Alert
            variant={message.type === "error" ? "destructive" : "default"}
            className="relative backdrop-blur-xl bg-white/5 border-white/10 rounded-2xl"
          >
            <AlertDescription className="text-lg">{message.text}</AlertDescription>
          </Alert>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Enhanced Power Control */}
        <div className="relative group">
          <div className="absolute inset-0 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
          <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl text-white">
                <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl">
                  <Power className="h-7 w-7 text-blue-400" />
                </div>
                کنترل برق
              </CardTitle>
              <CardDescription className="text-lg text-blue-200/80">مدیریت رله برق و تنظیمات ایمنی</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current Status */}
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl blur-lg"></div>
                <div className="relative flex items-center justify-between p-4 backdrop-blur-sm bg-white/5 rounded-2xl border border-white/10">
                  <span className="font-medium text-lg text-white">وضعیت فعلی:</span>
                  <div className="flex items-center gap-3">
                    {sensorData?.relay_power ? (
                      <Badge variant="default" className="bg-green-500 px-4 py-2 text-lg">
                        روشن
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-gray-500/20 px-4 py-2 text-lg">
                        خاموش
                      </Badge>
                    )}
                    {sensorData?.auto_disabled_power && (
                      <Badge variant="destructive" className="animate-pulse px-3 py-1">
                        قطع اتوماتیک
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Normal Control */}
              <div className="space-y-4">
                <h4 className="font-medium text-xl text-white">کنترل عادی</h4>
                <div className="flex items-center justify-between p-4 backdrop-blur-sm bg-white/5 rounded-2xl border border-white/10">
                  <span className="text-lg text-white">روشن/خاموش</span>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={sensorData?.relay_power || false}
                      onCheckedChange={handlePowerToggle}
                      disabled={loading.power || !socket?.connected}
                      className="scale-125"
                    />
                    {loading.power && <span className="text-sm text-blue-300 animate-pulse">در حال ارسال...</span>}
                  </div>
                </div>
              </div>

              {/* Force Control */}
              <div className="space-y-4 border-t border-white/10 pt-6">
                <h4 className="font-medium text-xl text-orange-400">کنترل اجباری</h4>
                <p className="text-sm text-orange-200/80">نادیده گیری حالت اتوماتیک و کنترل مستقیم</p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => handleForcePowerToggle(true)}
                    disabled={loading.force_power || !socket?.connected}
                    className="flex-1 h-12 text-white bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/30 hover:from-green-500 hover:to-emerald-400 hover:text-white transition-all duration-300"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    روشن اجباری
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleForcePowerToggle(false)}
                    disabled={loading.force_power || !socket?.connected}
                    className="flex-1 h-12 text-white bg-gradient-to-r from-red-500/20 to-pink-500/20 border-red-500/30 hover:from-red-600 hover:to-pink-700 hover:text-white transition-all duration-300"
                  >
                    خاموش اجباری
                  </Button>
                </div>
              </div>

              {/* Reset */}
              {sensorData?.auto_disabled_power && (
                <div className="space-y-4 border-t border-white/10 pt-6">
                  <Button
                    variant="secondary"
                    onClick={handleResetPower}
                    disabled={loading.reset_power || !socket?.connected}
                    className="w-full h-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:from-blue-500/30 hover:to-cyan-500/30 transition-all duration-300"
                  >
                    <RotateCcw className="w-5 h-5 mr-2" />
                    بازنشانی حالت اتوماتیک
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Gas Control */}
        <div className="relative group">
          <div className="absolute inset-0rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
          <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 hover:border-white/20 transition-all duration-500 rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl text-white">
                <div className="p-3 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl">
                  <Flame className="h-7 w-7 text-yellow-400" />
                </div>
                کنترل گاز
              </CardTitle>
              <CardDescription className="text-lg text-white">مدیریت رله گاز و سیستم ایمنی</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current Status */}
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl blur-lg"></div>
                <div className="relative flex items-center justify-between p-4 backdrop-blur-sm bg-white/5 rounded-2xl border border-white/10">
                  <span className="font-medium text-lg text-white">وضعیت فعلی:</span>
                  <div className="flex items-center gap-3">
                    {sensorData?.relay_gas ? (
                      <Badge variant="default" className="bg-green-500 px-4 py-2 text-lg">
                        روشن
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-gray-500/20 px-4 py-2 text-lg">
                        خاموش
                      </Badge>
                    )}
                    {sensorData?.auto_disabled_gas && (
                      <Badge variant="destructive" className="animate-pulse px-3 py-1">
                        قطع اتوماتیک
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Gas Alert Warning */}
              {sensorData?.gas_alert && (
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500/20 rounded-2xl blur-lg animate-pulse"></div>
                  <Alert
                    variant="destructive"
                    className="relative backdrop-blur-xl bg-red-500/10 border-red-500/30 rounded-2xl"
                  >
                    <AlertTriangle className="h-5 w-5" />
                    <AlertDescription className="text-lg">هشدار: نشت گاز تشخیص داده شده است!</AlertDescription>
                  </Alert>
                </div>
              )}

              {/* Normal Control */}
              <div className="space-y-4">
                <h4 className="font-medium text-xl text-white">کنترل عادی</h4>
                <div className="flex items-center justify-between p-4 backdrop-blur-sm bg-white/5 rounded-2xl border border-white/10">
                  <span className="text-lg text-white">روشن/خاموش</span>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={sensorData?.relay_gas || false}
                      onCheckedChange={handleGasToggle}
                      disabled={loading.gas || !socket?.connected}
                      className="scale-125"
                    />
                    {loading.gas && <span className="text-sm text-yellow-300 animate-pulse">در حال ارسال...</span>}
                  </div>
                </div>
              </div>

              {/* Force Control */}
              <div className="space-y-4 border-t border-white/10 pt-6">
                <h4 className="font-medium text-xl text-orange-400">کنترل اجباری</h4>
                <p className="text-sm text-orange-200/80">نادیده گیری سیستم ایمنی (خطرناک!)</p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => handleForceGasToggle(true)}
                    disabled={loading.force_gas || !socket?.connected}
                    className="flex-1 h-12 text-white bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/30 hover:from-green-500 hover:to-emerald-400 hover:text-white transition-all duration-300"
                  >
                    <Wind className="w-5 h-5 mr-2" />
                    روشن اجباری
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleForceGasToggle(false)}
                    disabled={loading.force_gas || !socket?.connected}
                    className="flex-1 h-12 text-white bg-gradient-to-r from-red-500/20 to-pink-500/20 border-red-500/30 hover:from-red-600 hover:to-pink-700 hover:text-white transition-all duration-300"
                  >
                    خاموش اجباری
                  </Button>
                </div>
              </div>

              {/* Reset */}
              {sensorData?.auto_disabled_gas && (
                <div className="space-y-4 border-t border-white/10 pt-6">
                  <Button
                    variant="secondary"
                    onClick={handleResetGas}
                    disabled={loading.reset_gas || !socket?.connected}
                    className="w-full h-12 text-white bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:from-yellow-500 hover:to-orange-600 hover:text-white transition-all duration-300"
                  >
                    <RotateCcw className="w-5 h-5 mr-2" />
                    بازنشانی حالت اتوماتیک
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Enhanced Safety Information */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-3xl blur-xl"></div>
        <Card className="relative backdrop-blur-xl bg-white/5 border-white/10 rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl text-white">
              <div className="p-3  rounded-2xl">
                <AlertTriangle className="h-7 w-7 text-orange-400" />
              </div>
              اطلاعات ایمنی
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-lg">
              <div className="space-y-4">
                <h4 className="font-medium text-xl text-white mb-3">قطع اتوماتیک برق:</h4>
                <ul className="space-y-3 text-blue-200/80">
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    ولتاژ بالاتر از 240V
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    حفاظت از تجهیزات
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    بازگشت اتوماتیک پس از عادی شدن
                  </li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="font-medium text-xl text-white mb-3">قطع اتوماتیک گاز:</h4>
                <ul className="space-y-3 text-yellow-200/80">
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    تشخیص نشت گاز
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    حفاظت از انفجار
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    نیاز به بازنشانی دستی
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
