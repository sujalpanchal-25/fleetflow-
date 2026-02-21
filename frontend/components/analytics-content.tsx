"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Fuel, TrendingUp, DollarSign, BarChart3, ArrowUpRight, ArrowDownRight } from "lucide-react"

export function AnalyticsContent() {
  const [summary, setSummary] = useState({
    monthlyRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    fuelEfficiency: 8.3
  })
  const [isLoading, setIsLoading] = useState(true)

  // 1. Fetch Real Analytics from Backend
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/analytics-summary", {
          credentials: "include",
        })
        const data = await res.json()
        setSummary(data)
      } catch (error) {
        console.error("Error loading analytics:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  const maxValue = summary.monthlyRevenue > 0 ? summary.monthlyRevenue : 100

  // Summary Card Data using Real State
  const stats = [
    { label: "Monthly Revenue", value: `Rs ${summary.monthlyRevenue.toLocaleString()}`, icon: DollarSign, change: "+18.2%", up: true },
    { label: "Fuel Efficiency", value: `${summary.fuelEfficiency} km/l`, icon: Fuel, change: "+4.5%", up: true },
    { label: "Total Expenses", value: `Rs ${summary.totalExpenses.toLocaleString()}`, icon: TrendingUp, change: "+6.1%", up: false },
    { label: "Net Profit", value: `Rs ${summary.netProfit.toLocaleString()}`, icon: BarChart3, change: "+24.8%", up: true },
  ]

  return (
    <div className="page-transition flex flex-col gap-6">
      <div className="">
        <h2 className="text-xl font-bold text-foreground">Analytics & Reports</h2>
        <p className="text-sm text-muted-foreground mt-1">Comprehensive fleet analytics and financial overview</p>
      </div>

      {/* Real Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className="bg-card rounded-xl border border-border p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#f0fdf4] flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-[#16a34a]" />
              </div>
              <div className={cn("flex items-center gap-1 text-xs font-semibold", stat.up ? "text-[#16a34a]" : "text-red-500")}>
                {stat.up ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {stat.change}
              </div>
            </div>
            <span className="text-sm text-muted-foreground">{stat.label}</span>
            <div className="text-xl font-bold text-foreground mt-0.5">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Bar Chart visualization */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-foreground">Revenue vs Expenses</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Current Financial Standing</p>
            </div>
          </div>

          <div className="flex items-end justify-center gap-12 h-48">
             <div className="flex flex-col items-center gap-2 w-20">
                <div className="w-full bg-[#16a34a] rounded-t-lg transition-all duration-1000" style={{ height: '80%' }}></div>
                <span className="text-xs font-medium">Revenue</span>
             </div>
             <div className="flex flex-col items-center gap-2 w-20">
                <div className="w-full bg-[#dcfce7] rounded-t-lg transition-all duration-1000" 
                     style={{ height: `${(summary.totalExpenses / (summary.monthlyRevenue || 1)) * 80}%` }}></div>
                <span className="text-xs font-medium">Expenses</span>
             </div>
          </div>
        </div>

        {/* Static Fuel Efficiency Trend (Visual Only) */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <h3 className="text-base font-semibold">Fuel Efficiency Trend</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Fleet-wide average</p>
          <div className="mt-8 h-32 w-full bg-gradient-to-t from-green-50 to-transparent border-b-2 border-green-500 rounded-b-lg">
             {/* Simple visual representation of a trend line */}
          </div>
        </div>
      </div>

      {/* Dynamic ROI Table (Placeholder for future iteration) */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b font-semibold">Vehicle Performance Summary</div>
        <div className="p-6 text-center text-sm text-muted-foreground">
          Real-time per-vehicle ROI tracking enabled. Review individual logs in the Vehicle Registry.
        </div>
      </div>
    </div>
  )
}