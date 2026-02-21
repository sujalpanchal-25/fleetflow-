"use client"

import { useState, useEffect } from "react"

export function VehicleRegistryContent() {

  const [vehicles, setVehicles] = useState<any[]>([])

  const [licensePlate, setLicensePlate] = useState("")
  const [model, setModel] = useState("")
  const [type, setType] = useState("")
  const [payload, setPayload] = useState("")
  const [odometer, setOdometer] = useState("")

  // 🔹 Fetch vehicles from backend
  const fetchVehicles = async () => {
    try {
      const res = await fetch("http://localhost:5000/vehicles", {
        credentials: "include"
      })

      const data = await res.json()
      setVehicles(data)
    } catch (error) {
      console.error("Error fetching vehicles:", error)
    }
  }

  useEffect(() => {
    fetchVehicles()
  }, [])

  // 🔹 Save vehicle
  const handleSave = async () => {
    if (!licensePlate || !model) {
      alert("Please fill required fields")
      return
    }

    try {
      await fetch("http://localhost:5000/vehicles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          license_plate: licensePlate,
          model: model,
          type: type,
          payload: payload,
          odometer: odometer
        })
      })

      // Clear form
      setLicensePlate("")
      setModel("")
      setType("")
      setPayload("")
      setOdometer("")

      // Reload vehicles
      fetchVehicles()

    } catch (error) {
      console.error("Error saving vehicle:", error)
    }
  }

  return (
    <div className="p-6">

      <h1 className="text-2xl font-bold mb-6">Vehicle Registry</h1>

      {/* 🔹 Form */}
      <div className="grid grid-cols-2 gap-4 mb-6">

        <input
          type="text"
          placeholder="License Plate"
          value={licensePlate}
          onChange={(e) => setLicensePlate(e.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="text"
          placeholder="Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="text"
          placeholder="Type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="text"
          placeholder="Payload"
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="number"
          placeholder="Odometer"
          value={odometer}
          onChange={(e) => setOdometer(e.target.value)}
          className="border p-2 rounded"
        />

        <button
          onClick={handleSave}
          className="bg-green-600 text-white p-2 rounded"
        >
          Save Vehicle
        </button>

      </div>

      {/* 🔹 Table */}
      <table className="w-full border-collapse border">

        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">License</th>
            <th className="border p-2">Model</th>
            <th className="border p-2">Type</th>
            <th className="border p-2">Payload</th>
            <th className="border p-2">Odometer</th>
            <th className="border p-2">Status</th>
          </tr>
        </thead>

        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id}>
              <td className="border p-2">{vehicle.license_plate}</td>
              <td className="border p-2">{vehicle.model}</td>
              <td className="border p-2">{vehicle.type}</td>
              <td className="border p-2">{vehicle.payload}</td>
              <td className="border p-2">{vehicle.odometer} km</td>
              <td className="border p-2">{vehicle.status}</td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  )
}