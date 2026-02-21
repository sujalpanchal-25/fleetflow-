"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Wrench, Plus, X } from "lucide-react"

export function MaintenanceContent() {
  const [showForm, setShowForm] = useState(false)
  const [logs, setLogs] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    vehicleId: "",
    issue: "",
    date: new Date().toISOString().split('T')[0],
    cost: ""
  })

  const loadMaintenanceData = async () => {
    try {
      const [logRes, vehRes] = await Promise.all([
        fetch("http://localhost:5000/maintenance", { credentials: "include" }),
        fetch("http://localhost:5000/vehicles", { credentials: "include" })
      ])
      setLogs(await logRes.json())
      setVehicles(await vehRes.json())
    } catch (err) { console.error(err) }
  }

  useEffect(() => { loadMaintenanceData() }, [])

  const handleSaveService = async () => {
    if (!formData.vehicleId || !formData.issue) {
      alert("Please select a vehicle and describe the issue");
      return;
    }

    setIsLoading(true)
    try {
      const res = await fetch("http://localhost:5000/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        alert("Success: Vehicle moved to 'In Shop'");
        setShowForm(false);
        loadMaintenanceData();
      }
    } catch (err) { alert("Failed to save service entry") }
    finally { setIsLoading(false) }
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Maintenance & Service Logs</h2>
        <button onClick={() => setShowForm(!showForm)} className="bg-[#16a34a] text-white px-4 py-2 rounded-xl">
          {showForm ? "Cancel" : "New Service Entry"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card border p-6 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 shadow-sm animate-in fade-in zoom-in duration-300">
          <div className="flex flex-col gap-2">
            <Label>Vehicle</Label>
            <select 
              className="h-10 border rounded-xl px-2 bg-background"
              value={formData.vehicleId}
              onChange={(e) => setFormData({...formData, vehicleId: e.target.value})}
            >
              <option value="">Select Vehicle</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.license_plate} ({v.status})</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Issue Description</Label>
            <Input placeholder="e.g. Oil change" value={formData.issue} onChange={(e)=>setFormData({...formData, issue: e.target.value})} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Service Date</Label>
            <Input type="date" value={formData.date} onChange={(e)=>setFormData({...formData, date: e.target.value})} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Cost (Rs)</Label>
            <Input type="number" value={formData.cost} onChange={(e)=>setFormData({...formData, cost: e.target.value})} />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <button onClick={handleSaveService} disabled={isLoading} className="bg-[#16a34a] text-white px-8 py-2 rounded-xl font-bold">
              {isLoading ? "Saving..." : "Save Entry"}
            </button>
          </div>
        </div>
      )}

      <div className="border rounded-2xl overflow-hidden bg-card shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="p-4 uppercase text-[10px] font-bold">Vehicle</th>
              <th className="p-4 uppercase text-[10px] font-bold">Issue</th>
              <th className="p-4 uppercase text-[10px] font-bold">Date</th>
              <th className="p-4 uppercase text-[10px] font-bold">Cost</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t border-border hover:bg-muted/30">
                <td className="p-4 font-mono">{log.license_plate}</td>
                <td className="p-4">{log.issue}</td>
                <td className="p-4">{log.service_date}</td>
                <td className="p-4 font-bold text-foreground">Rs {log.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}