"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Plus, X } from "lucide-react"

export function TripDispatcherContent() {
  const [showForm, setShowForm] = useState(false)
  const [trips, setTrips] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [drivers, setDrivers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const [formData, setFormData] = useState({
    vehicleId: "",
    driverId: "",
    cargoWeight: "",
    origin: "",
    destination: "",
    estimatedFuelCost: ""
  })

  const loadData = async () => {
    try {
      const [tripsRes, vehRes, driRes] = await Promise.all([
        fetch("http://localhost:5000/trips", { credentials: "include" }),
        fetch("http://localhost:5000/vehicles", { credentials: "include" }),
        fetch("http://localhost:5000/drivers", { credentials: "include" })
      ])
      setTrips(await tripsRes.json())
      setVehicles(await vehRes.json())
      setDrivers(await driRes.json())
    } catch (error) { console.error("Load error:", error) }
  }

  useEffect(() => { loadData() }, [])

  const handleDispatch = async () => {
    console.log("Sending Data:", formData); // DEBUG: Check IDs here

    if (!formData.vehicleId || !formData.driverId) {
      alert("Please select both a vehicle and a driver");
      return;
    }

    setIsLoading(true)
    try {
      const res = await fetch("http://localhost:5000/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (res.ok) {
        alert("Success: Trip Dispatched!");
        setShowForm(false);
        setFormData({ vehicleId: "", driverId: "", cargoWeight: "", origin: "", destination: "", estimatedFuelCost: "" });
        loadData();
      } else {
        alert(data.message); // This shows the Capacity or ID errors
      }
    } catch (err) { alert("Server connection failed") }
    finally { setIsLoading(false) }
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Trip Dispatcher</h2>
        <button onClick={() => setShowForm(!showForm)} className="bg-[#16a34a] text-white px-4 py-2 rounded-xl">
          {showForm ? "Cancel" : "Create Trip"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card border p-6 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm">
          <div className="flex flex-col gap-2">
            <Label>Select Vehicle</Label>
            <select 
              className="h-10 border rounded-xl px-2 bg-background"
              value={formData.vehicleId}
              onChange={(e) => setFormData({...formData, vehicleId: e.target.value})}
            >
              <option value="">Choose Truck</option>
              {vehicles.filter(v => v.status === 'Available').map(v => (
                <option key={v.id} value={v.id}>{v.license_plate} ({v.payload}kg)</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Select Driver</Label>
            <select 
              className="h-10 border rounded-xl px-2 bg-background"
              value={formData.driverId}
              onChange={(e) => setFormData({...formData, driverId: e.target.value})}
            >
              <option value="">Choose Driver</option>
              {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-2"><Label>Cargo Weight (kg)</Label>
            <Input type="number" value={formData.cargoWeight} onChange={(e)=>setFormData({...formData, cargoWeight: e.target.value})} />
          </div>
          <div className="flex flex-col gap-2"><Label>Origin</Label>
            <Input value={formData.origin} onChange={(e)=>setFormData({...formData, origin: e.target.value})} />
          </div>
          <div className="flex flex-col gap-2"><Label>Destination</Label>
            <Input value={formData.destination} onChange={(e)=>setFormData({...formData, destination: e.target.value})} />
          </div>
          <div className="flex flex-col gap-2"><Label>Fuel Cost</Label>
            <Input type="number" value={formData.estimatedFuelCost} onChange={(e)=>setFormData({...formData, estimatedFuelCost: e.target.value})} />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button onClick={handleDispatch} disabled={isLoading} className="bg-[#16a34a] text-white px-8 py-2 rounded-xl font-bold">
              {isLoading ? "Dispatching..." : "Dispatch Trip"}
            </button>
          </div>
        </div>
      )}

      <div className="border rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted">
            <tr><th className="p-4">Trip ID</th><th className="p-4">Route</th><th className="p-4">Cargo</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody>
            {trips.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="p-4 text-[#16a34a] font-mono">TRP-{t.id}</td>
                <td className="p-4">{t.origin} → {t.destination}</td>
                <td className="p-4">{t.cargo_weight} kg</td>
                <td className="p-4"><Badge className="bg-green-100 text-green-700 uppercase text-[10px]">{t.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}