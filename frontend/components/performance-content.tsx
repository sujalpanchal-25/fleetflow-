"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Truck, Fuel, Clock, Award } from "lucide-react"

export function PerformanceContent() {
  // State for dynamic data
  const [stats, setStats] = useState({
    fleetUtilization: 0,
    avgFuelEfficiency: 8.1,
    onTimeDelivery: 0,
    topRating: 4.9
  })
  const [driverList, setDriverList] = useState<any[]>([])
  const [vehicleList, setVehicleList] = useState<any[]>([])

  // 1. Fetch data from Backend
  const loadPerformanceData = async () => {
    try {
      // Fetching general stats
      const statsRes = await fetch("http://localhost:5000/api/performance-stats", { credentials: "include" })
      const statsData = await statsRes.json()
      setStats(statsData)

      // Fetching real drivers and vehicles for rankings
      const [dRes, vRes] = await Promise.all([
        fetch("http://localhost:5000/drivers", { credentials: "include" }),
        fetch("http://localhost:5000/vehicles", { credentials: "include" })
      ])
      setDriverList(await dRes.json())
      setVehicleList(await vRes.json())
    } catch (error) {
      console.error("Error loading performance data:", error)
    }
  }

  useEffect(() => {
    loadPerformanceData()
  }, [])

  const kpis = [
    { label: "Fleet Utilization", value: `${stats.fleetUtilization}%`, icon: Truck, trend: "+5.2%", up: true },
    { label: "Avg Fuel Efficiency", value: `${stats.avgFuelEfficiency} km/l`, icon: Fuel, trend: "+2.4%", up: true },
    { label: "On-Time Delivery", value: `${stats.onTimeDelivery}%`, icon: Clock, trend: "-1.1%", up: false },
    { label: "Top Rating", value: `${stats.topRating}/5`, icon: Award, trend: "+0.3", up: true },
  ]

  return (
    <div className="page-transition flex flex-col gap-6">
      <div className="">
        <h2 className="text-xl font-bold text-foreground">Performance</h2>
        <p className="text-sm text-muted-foreground mt-1">Driver and vehicle performance metrics</p>
      </div>

      {/* Real Performance KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {kpis.map((stat, i) => (
          <div key={stat.label} className="bg-card rounded-xl border border-border p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#f0fdf4] flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-[#16a34a]" />
              </div>
              <div className={cn("flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full", stat.up ? "bg-[#dcfce7] text-[#16a34a]" : "bg-red-50 text-red-500")}>
                {stat.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stat.trend}
              </div>
            </div>
            <span className="text-sm text-muted-foreground">{stat.label}</span>
            <div className="text-2xl font-bold text-foreground mt-0.5">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real Driver Ranking */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border font-semibold">Top Drivers</div>
          <div className="divide-y divide-border">
            {driverList.map((driver, i) => (
              <div key={driver.id} className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#dcfce7] flex items-center justify-center font-bold text-[#16a34a]">
                    {driver.name.charAt(0)}
                  </div>
                  <div>
                    <span className="text-sm font-medium">{driver.name}</span>
                    <div className="text-xs text-muted-foreground">{driver.status}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm font-semibold text-amber-500">
                   ★ {driver.safety_score / 20}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real Vehicle Utilization */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border font-semibold">Fleet Status</div>
          <div className="divide-y divide-border">
            {vehicleList.map((v) => (
              <div key={v.id} className="px-6 py-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-mono font-medium">{v.license_plate}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${v.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {v.status}
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div 
                    className="h-1.5 rounded-full bg-[#16a34a]" 
                    style={{ width: v.status === 'On Trip' ? '100%' : '0%' }}
                  />
                </div>
                <div className="mt-2 text-[10px] text-muted-foreground uppercase">{v.model} - {v.capacity}kg Payload</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}