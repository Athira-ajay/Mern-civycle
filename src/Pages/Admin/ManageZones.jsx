import React, { useState, useEffect } from 'react'
import {
  FaMapMarkedAlt,
  FaMapMarkerAlt,
  FaUsers,
  FaTruck,
  FaCheckCircle,
  FaSearch,
  FaPlus,
  FaEye,
  FaEdit,
  FaPowerOff,
  FaTimes,
  FaCalendarAlt,
} from 'react-icons/fa'

import { toast, ToastContainer } from 'react-toastify'

import {
  createZoneAPI,
  getAllZonesAPI,
  updateZoneAPI,
  updateZoneStatusAPI
} from '../../Services/allAPI'



function ManageZones() {

  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingZone, setEditingZone] = useState(null)
  const [selectedZone, setSelectedZone] = useState(null)

  const [formData, setFormData] = useState({
    zoneName: '',
    area: '',
    collectionDays: '',
    status: 'Active'
  })



  const fetchZones = async () => {
    try {
      const response = await getAllZonesAPI()

      console.log('Get All Zones Response:', response)

      const result =
        response?.data?.zones ||
        response?.data?.data?.zones ||
        response?.data?.data ||
        response?.data

      const formattedZones = Array.isArray(result)
        ? result.map(zone => ({
          ...zone,
          id: zone._id,
          status: zone.isActive ? 'Active' : 'Inactive'
        }))
        : []

      setZones(formattedZones)
    }
    catch (error) {
      console.log('Fetch Zones Error:', error.response?.data || error)
    }
    finally {
      setLoading(false)
    }
  }



  useEffect(() => {
    fetchZones()
  }, [])


  // Summary calculations
  const totalZones = zones.length

  const activeZones = zones.filter(
    zone => zone.isActive
  ).length

  const totalHouseholds = zones.reduce(
    (total, zone) => total + (zone.households || 0), 0
  )

  const totalCollectors = zones.reduce(
    (total, zone) => total + (zone.collectors || 0), 0
  )

  // Search and filter
  const filteredZones = zones.filter(zone => {

    const matchesSearch =
      zone.zoneName.toLowerCase().includes(search.toLowerCase()) ||
      zone.area.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = statusFilter === 'All' || zone.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Open Add Zone form
  const handleAdd = () => {

    setEditingZone(null)

    setFormData({
      zoneName: '',
      area: '',
      collectionDays: '',
      status: 'Active'
    })

    setShowForm(true)
  }

  // Open Edit Zone form
  const handleEdit = (zone) => {

    setEditingZone(zone)

    setFormData({
      zoneName: zone.zoneName,
      area: zone.area,
      collectionDays: zone.collectionDays,
      status: zone.status
    })

    setShowForm(true)
  }

  // Add or Update Zone
  const handleSaveZone = async (e) => {
    e.preventDefault()

    try {
      const zoneData = {
        zoneName: formData.zoneName,
        area: formData.area,
        collectionDays: formData.collectionDays,
        isActive: formData.status === 'Active'
      }
      let response

      if (editingZone) {
        response = await updateZoneAPI(editingZone._id, zoneData)
      } else {
        response = await createZoneAPI(zoneData)
      }

      console.log('Save Zone Response:', response)

      await fetchZones()

      setShowForm(false)
      setEditingZone(null)

      toast.success(editingZone ? 'Zone updated successfully' : 'Zone added successfully')
    }
    catch (error) {
      console.log('Save Zone Error:', error.response?.data || error)

      toast.error(error.response?.data?.message || 'Unable to save zone'
      )
    }
  }


  // Activate or Deactivate Zone
  const handleToggleStatus = async (zone) => {
    try {
      await updateZoneStatusAPI(zone._id, {
        isActive: !zone.isActive
      })

      await fetchZones()
    }
    catch (error) {
      console.log('Update Zone Status Error:', error)

      toast.error(
        error.response?.data?.message ||
        'Unable to update zone status'
      )
    }
  }

  // Status badge styles
  const getStatusStyle = (status) => {

    switch (status) {

      case 'Active':
        return 'bg-green-100 text-green-700'

      case 'Inactive':
        return 'bg-gray-100 text-gray-600'

      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  return (

    <div className="space-y-7">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Manage Zones
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create and manage municipal waste collection zones.
          </p>
        </div>

        <button onClick={handleAdd} className="flex items-center justify-center gap-2 rounded-lg bg-[#263B73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4968B5]">
          <FaPlus />
          Add Zone
        </button>

      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Zones</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {totalZones}
              </h2>
            </div>
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
              <FaMapMarkedAlt size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Zones</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {activeZones}
              </h2>
            </div>
            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <FaCheckCircle size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Households Covered</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {totalHouseholds.toLocaleString()}
              </h2>
            </div>
            <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
              <FaUsers size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Assigned Collectors</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {totalCollectors}
              </h2>
            </div>
            <div className="rounded-lg bg-amber-100 p-3 text-amber-700">
              <FaTruck size={21} />
            </div>
          </div>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row">

        <div className="relative flex-1">

          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            placeholder="Search zone name or covered area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#4968B5]"
          />

        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

      </div>

      {/* Zones Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b border-gray-100 p-5">

          <h2 className="font-semibold text-gray-800">
            Municipal Collection Zones
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            View and manage the service areas covered by Civycle.
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1050px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase text-gray-500">

              <tr>
                <th className="px-5 py-4">Zone</th>
                <th className="px-5 py-4">Covered Areas</th>
                <th className="px-5 py-4">Households</th>
                <th className="px-5 py-4">Collectors</th>
                <th className="px-5 py-4">Collection Schedule</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-gray-100">

              {loading ? (

                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-gray-500">
                    Loading zones...
                  </td>
                </tr>

              ) : filteredZones.length > 0 ? (

                filteredZones.map(zone => (

                  <tr key={zone.id} className="transition hover:bg-gray-50">

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
                          <FaMapMarkerAlt size={17} />
                        </div>

                        <span className="font-semibold text-gray-800">
                          {zone.zoneName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {zone.area}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-700">
                      {zone.households || 0}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-700">
                      {zone.collectors || 0}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {zone.collectionDays}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(zone.status)}`}>
                        {zone.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <button
                          onClick={() => setSelectedZone(zone)}
                          title="View Zone"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <FaEye size={16} />
                        </button>

                        <button
                          onClick={() => handleEdit(zone)}
                          title="Edit Zone"
                          className="text-amber-600 hover:text-amber-800"
                        >
                          <FaEdit size={16} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(zone)}
                          title={zone.status === 'Active' ? 'Deactivate Zone' : 'Activate Zone'}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <FaPowerOff size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-gray-500">
                    No zones found.
                  </td>
                </tr>

              )}

            </tbody>


          </table>

        </div>

      </div>

      {/* Add / Edit Zone Modal */}
      {showForm && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-bold text-gray-800">
                {editingZone ? 'Edit Zone' : 'Add New Zone'}
              </h2>

              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-red-600">
                <FaTimes size={20} />
              </button>

            </div>

            <form onSubmit={handleSaveZone} className="space-y-4">

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Zone Name
                </label>

                <input
                  type="text"
                  required
                  value={formData.zoneName}
                  onChange={(e) => setFormData({ ...formData, zoneName: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                  placeholder="Enter zone name"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Covered Areas / Wards
                </label>

                <textarea
                  required
                  rows="3"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                  placeholder="Enter covered areas"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Collection Schedule
                </label>

                <input
                  type="text"
                  required
                  value={formData.collectionDays}
                  onChange={(e) => setFormData({ ...formData, collectionDays: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                  placeholder="Example: Monday, Wednesday, Friday"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Zone Status
                </label>

                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>

              </div>

              <div className="flex justify-end gap-3 pt-4">

                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
                  Cancel
                </button>

                <button type="submit" className="rounded-lg bg-[#263B73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4968B5]">
                  {editingZone ? 'Update Zone' : 'Save Zone'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Zone Details Modal */}
      {selectedZone && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-xl font-bold text-gray-800">
                Zone Details
              </h2>

              <button onClick={() => setSelectedZone(null)} className="text-gray-500 hover:text-red-600">
                <FaTimes size={20} />
              </button>

            </div>

            <div className="mb-5 flex items-center gap-3 rounded-lg bg-blue-50 p-4">

              <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                <FaMapMarkedAlt size={24} />
              </div>

              <div>
                <h3 className="font-bold text-gray-800">
                  {selectedZone.zoneName}
                </h3>

                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedZone.status)}`}>
                  {selectedZone.status}
                </span>
              </div>

            </div>

            <div className="space-y-4 text-sm">

              <div>
                <p className="text-gray-500">Covered Areas</p>
                <p className="mt-1 font-medium text-gray-800">
                  {selectedZone.area}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Collection Schedule</p>
                <p className="mt-1 flex items-center gap-2 font-medium text-gray-800">
                  <FaCalendarAlt className="text-blue-600" />
                  {selectedZone.collectionDays}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">

                <div className="rounded-lg bg-gray-50 p-4">
                  <FaUsers className="mb-2 text-blue-600" size={19} />
                  <p className="text-xs text-gray-500">Households</p>
                  <p className="mt-1 text-xl font-bold text-gray-800">
                    {selectedZone.households}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <FaTruck className="mb-2 text-green-600" size={19} />
                  <p className="text-xs text-gray-500">Collectors</p>
                  <p className="mt-1 text-xl font-bold text-gray-800">
                    {selectedZone.collectors}
                  </p>
                </div>

              </div>

            </div>

            <button onClick={() => setSelectedZone(null)} className="mt-6 w-full rounded-lg bg-[#263B73] py-3 text-sm font-semibold text-white hover:bg-[#4968B5]">
              Close
            </button>

          </div>

        </div>

      )}

      {/* Toastify */}
      <ToastContainer position="top-right" autoClose={2000} theme="colored" />

    </div>
  )
}

export default ManageZones
