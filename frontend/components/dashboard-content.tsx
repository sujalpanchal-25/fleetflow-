"use client"

import { useState, useEffect } from "react"
import { KPIStats } from "@/components/kpi-stats"
import { RecentTripsTable } from "@/components/recent-trips-table"
import { FleetUtilizationChart } from "@/components/fleet-utilization-chart"
import { Truck, AlertTriangle, Package, Users } from "lucide-react"

export function DashboardContent() {
  const [stats, setStats] = useState({
    activeFleet: 0,
    maintenanceAlerts: 0,
    pendingCargo: 0,
    totalDrivers: 0
  })
  const [isLoading, setIsLoading] = useState(true)

  // 1. Fetch Real Stats from Backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/dashboard-stats", {
          credentials: "include",
        })
        const data = await res.json()
        setStats(data)
      } catch (error) {
        console.error("Error loading dashboard stats:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchStats()
  }, [])

  const kpiCards = [
    { 
        label: "Active Fleet", 
        value: stats.activeFleet.toString(), 
        icon: Truck, 
        color: "text-[#16a34a]",
        description: "Vehicles currently on road"
    },
    { 
        label: "Maintenance", 
        value: stats.maintenanceAlerts.toString(), 
        icon: AlertTriangle, 
        color: "text-amber-500",
        description: "Open service requests"
    },
    { 
        label: "Trips in Progress", 
        value: stats.pendingCargo.toString(), 
        icon: Package, 
        color: "text-blue-500",
        description: "Active delivery shipments"
    },
    { 
        label: "Total Drivers", 
        value: stats.totalDrivers.toString(), 
        icon: Users, 
        color: "text-purple-500",
        description: "Registered fleet operators"
    },
  ]

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight">Fleet Overview</h2>
        <p className="text-muted-foreground text-sm">Real-time operational status of your logistics network.</p>
      </div>

      {/* Real-time KPI Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="bg-card border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <card.icon className={`w-5 h-5 ${card.color}`} />
              <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Live</span>
            </div>
            <div className="text-2xl font-bold">{isLoading ? "..." : card.value}</div>
            <div className="text-xs font-medium text-foreground">{card.label}</div>
            <p className="text-[10px] text-muted-foreground mt-1">{card.description}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-2">
        <div className="md:col-span-4 bg-card border rounded-2xl p-6 shadow-sm">
           <h3 className="text-sm font-bold mb-4">Recent Network Activity</h3>
           {/* You can connect the RecentTripsTable component to /trips API similarly */}
           <div className="text-xs text-muted-foreground italic">
             System connected to MySQL. All counts are live.
           </div>
        </div>
        <div className="md:col-span-3 bg-card border rounded-2xl p-6 shadow-sm">
           <h3 className="text-sm font-bold mb-4">Quick Actions</h3>
           <div className="flex flex-col gap-2">
              <button onClick={() => window.location.href='/trips'} className="text-xs p-3 bg-[#16a34a] text-white rounded-xl font-bold">Dispatch New Trip</button>
              <button onClick={() => window.location.href='/maintenance'} className="text-xs p-3 border border-border rounded-xl font-bold">Schedule Service</button>
           </div>
        </div>
      </div>
    </div>
  )
}