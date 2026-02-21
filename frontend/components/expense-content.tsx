"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, X, Receipt } from "lucide-react"

export function ExpenseContent() {
  const [showForm, setShowForm] = useState(false)
  const [expenses, setExpenses] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Form State matching image_6d651c.png
  const [formData, setFormData] = useState({
    vehicleId: "",
    type: "Fuel",
    amount: "",
    distance: "",
    date: new Date().toISOString().split('T')[0]
  })

  const loadExpenseData = async () => {
    try {
      const [expRes, vehRes] = await Promise.all([
        fetch("http://localhost:5000/expenses", { credentials: "include" }),
        fetch("http://localhost:5000/vehicles", { credentials: "include" })
      ])
      setExpenses(await expRes.json())
      setVehicles(await vehRes.json())
    } catch (err) { console.error("Error loading expenses:", err) }
  }

  useEffect(() => { loadExpenseData() }, [])

  const handleSaveExpense = async () => {
    if (!formData.vehicleId || !formData.amount) {
      alert("Please select a vehicle and enter an amount");
      return;
    }

    setIsLoading(true)
    try {
      const res = await fetch("http://localhost:5000/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        alert("Expense Logged Successfully");
        setShowForm(false);
        loadExpenseData();
      }
    } catch (err) { alert("Failed to log expense") }
    finally { setIsLoading(false) }
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Trip & Expense Logging</h2>
          <p className="text-sm text-muted-foreground mt-1">Track fuel costs, tolls, and trip expenses</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-[#16a34a] text-white px-4 py-2 rounded-xl flex items-center gap-2">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Expense Entry"}
        </button>
      </div>

      {/* New Expense Entry Form */}
      {showForm && (
        <div className="bg-card border p-6 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 shadow-sm animate-in slide-in-from-top duration-300">
          <div className="flex flex-col gap-2">
            <Label>Vehicle</Label>
            <select 
              className="h-10 border rounded-xl px-2 bg-background"
              value={formData.vehicleId}
              onChange={(e) => setFormData({...formData, vehicleId: e.target.value})}
            >
              <option value="">Select vehicle</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.license_plate}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Expense Type</Label>
            <Input placeholder="Fuel / Toll / Other" value={formData.type} onChange={(e)=>setFormData({...formData, type: e.target.value})} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Amount (Rs)</Label>
            <Input type="number" placeholder="0" value={formData.amount} onChange={(e)=>setFormData({...formData, amount: e.target.value})} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Distance (km)</Label>
            <Input type="number" placeholder="0" value={formData.distance} onChange={(e)=>setFormData({...formData, distance: e.target.value})} />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <button onClick={handleSaveExpense} disabled={isLoading} className="bg-[#16a34a] text-white px-8 py-2 rounded-xl font-bold">
              {isLoading ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </div>
      )}

      {/* Recent Expenses Table */}
      <div className="border rounded-2xl overflow-hidden bg-card shadow-sm">
        <div className="p-4 border-b bg-muted/30 font-semibold text-sm">Recent Expenses</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="p-4 text-[10px] uppercase">Vehicle</th>
              <th className="p-4 text-[10px] uppercase">Type</th>
              <th className="p-4 text-[10px] uppercase">Amount</th>
              <th className="p-4 text-[10px] uppercase">Distance</th>
              <th className="p-4 text-[10px] uppercase">Date</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr key={exp.id} className="border-t border-border hover:bg-muted/30">
                <td className="p-4 font-mono font-medium">{exp.license_plate}</td>
                <td className="p-4">
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase">{exp.expense_type}</span>
                </td>
                <td className="p-4 font-bold text-foreground">Rs {exp.amount}</td>
                <td className="p-4 text-muted-foreground">{exp.distance} km</td>
                <td className="p-4 text-muted-foreground">{exp.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}