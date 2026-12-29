import React, { useState, useEffect } from 'react'
import {
    FaComments,
    FaClock,
    FaCheckCircle,
    FaExclamationCircle,
    FaSearch,
    FaEye,
    FaTimes,
    FaUser
} from 'react-icons/fa'

import {
    getAllComplaintsAPI,
    updateComplaintStatusAPI
} from '../../Services/allAPI'

import { toast, ToastContainer } from 'react-toastify'



function Complaints() {

    const [complaints, setComplaints] = useState([])

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')
    const [categoryFilter, setCategoryFilter] = useState('All')

    const [selectedComplaint, setSelectedComplaint] = useState(null)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        status: '',
        adminResponse: ''
    })


    // Fetch all complaints
    const fetchComplaints = async () => {

        setLoading(true)

        try {

            const response = await getAllComplaintsAPI()

            if (response.status === 200) {

                setComplaints(response.data.complaints || [])

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Failed to fetch complaints')

        }
        finally {

            setLoading(false)

        }

    }


    useEffect(() => {

        fetchComplaints()

    }, [])


    // Summary calculations
    const totalComplaints = complaints.length
    const pendingComplaints = complaints.filter(item => item.status === 'pending').length
    const inProgressComplaints = complaints.filter(item => item.status === 'under-review').length
    const resolvedComplaints = complaints.filter(item => item.status === 'resolved').length

    // Get complaint categories
    const categories = [...new Set(complaints.map(item => item.category).filter(Boolean))]

    // Search and filter complaints
    const filteredComplaints = complaints.filter(item => {

        const searchText = search.toLowerCase()

        const complaintId = String(item._id || '').toLowerCase()

        const householdName = item.household?.name || ''

        const subject = item.subject || ''

        const category = item.category || ''

        const collectorName = item.relatedPickupRequest?.assignedCollector?.name || ''

        const matchesSearch =
            complaintId.includes(searchText) ||
            householdName.toLowerCase().includes(searchText) ||
            subject.toLowerCase().includes(searchText) ||
            category.toLowerCase().includes(searchText) ||
            collectorName.toLowerCase().includes(searchText)

        const matchesStatus = statusFilter === 'All' || item.status === statusFilter
        const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter

        return matchesSearch && matchesStatus && matchesCategory

    })


    // Open complaint details
    const handleViewComplaint = (complaint) => {

        setSelectedComplaint(complaint)

        setFormData({
            status: complaint.status || 'pending',
            adminResponse: complaint.adminResponse || ''
        })

    }


    // Save complaint updates
    const handleSaveUpdates = async (e) => {

        e.preventDefault()

        if ((formData.status === 'resolved' || formData.status === 'rejected') && !formData.adminResponse.trim()) {

            toast.warning('Please enter an admin response before closing this complaint.')

            return

        }

        setSaving(true)

        try {

            const response = await updateComplaintStatusAPI(
                selectedComplaint._id,
                {
                    status: formData.status,
                    adminResponse: formData.adminResponse
                }
            )

            if (response.status === 200) {

                toast.success('Complaint updated successfully')

                setSelectedComplaint(null)

                fetchComplaints()

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Failed to update complaint')

        }
        finally {

            setSaving(false)

        }

    }


    // Status badge styles
    const getStatusStyle = (status) => {

        switch (status) {

            case 'resolved':
                return 'bg-green-100 text-green-700'

            case 'pending':
                return 'bg-amber-100 text-amber-700'

            case 'under-review':
                return 'bg-blue-100 text-blue-700'

            case 'rejected':
                return 'bg-red-100 text-red-700'

            default:
                return 'bg-gray-100 text-gray-600'

        }

    }


    // Display status in readable format
    const getStatusLabel = (status) => {

        switch (status) {

            case 'under-review':
                return 'Under Review'

            case 'pending':
                return 'Pending'

            case 'resolved':
                return 'Resolved'

            case 'rejected':
                return 'Rejected'

            default:
                return status

        }

    }


    // Format date
    const formatDate = (date) => {

        if (!date) return 'N/A'

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })

    }


    return (

        <div className="space-y-7">

            {/* Page Heading */}
            <div>

                <h1 className="text-2xl font-bold text-gray-800">
                    Complaints
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Review household complaints and manage their resolutions.
                </p>

            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {/* Total Complaints */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Total Complaints
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {totalComplaints}
                            </h2>

                        </div>

                        <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                            <FaComments size={21} />
                        </div>

                    </div>

                </div>


                {/* Pending */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Pending
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {pendingComplaints}
                            </h2>

                        </div>

                        <div className="rounded-lg bg-amber-100 p-3 text-amber-700">
                            <FaClock size={21} />
                        </div>

                    </div>

                </div>


                {/* Under Review */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Under Review
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {inProgressComplaints}
                            </h2>

                        </div>

                        <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
                            <FaExclamationCircle size={21} />
                        </div>

                    </div>

                </div>


                {/* Resolved */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-gray-500">
                                Resolved
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {resolvedComplaints}
                            </h2>

                        </div>

                        <div className="rounded-lg bg-green-100 p-3 text-green-700">
                            <FaCheckCircle size={21} />
                        </div>

                    </div>

                </div>

            </div>


            {/* Complaints Table */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                {/* Table Heading */}
                <div className="border-b border-gray-100 p-5">

                    <h2 className="font-semibold text-gray-800">
                        Household Complaints
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        Review reported issues, assigned collectors and resolutions.
                    </p>

                </div>


                {/* Search and Filters */}
                <div className="flex flex-col gap-4 p-5 lg:flex-row">

                    <div className="relative flex-1">

                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                            type="text"
                            placeholder="Search complaint, household or collector..."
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
                        <option value="pending">Pending</option>
                        <option value="under-review">Under Review</option>
                        <option value="resolved">Resolved</option>
                        <option value="rejected">Rejected</option>

                    </select>


                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                    >

                        <option value="All">All Categories</option>

                        {categories.map(category => (

                            <option key={category} value={category}>
                                {category}
                            </option>

                        ))}

                    </select>

                </div>


                {/* Complaints Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1100px] text-left text-sm">

                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">

                            <tr>

                                <th className="px-5 py-4">Complaint ID</th>
                                <th className="px-5 py-4">Household</th>
                                <th className="px-5 py-4">Subject / Category</th>
                                <th className="px-5 py-4">Date</th>
                                <th className="px-5 py-4">Collector</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Action</th>

                            </tr>

                        </thead>


                        <tbody className="divide-y divide-gray-100">

                            {loading ? (

                                <tr>

                                    <td colSpan="7" className="px-5 py-10 text-center text-gray-500">
                                        Loading complaints...
                                    </td>

                                </tr>

                            ) : filteredComplaints.length > 0 ? (

                                filteredComplaints.map(item => (

                                    <tr key={item._id}>

                                        <td className="px-5 py-4 font-semibold text-[#263B73]">
                                            #{String(item._id).slice(-6).toUpperCase()}
                                        </td>


                                        <td className="px-5 py-4">

                                            <p className="font-medium text-gray-800">
                                                {item.household?.name || 'N/A'}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {item.household?.email || 'N/A'}
                                            </p>

                                        </td>


                                        <td className="px-5 py-4">

                                            <p className="font-medium text-gray-800">
                                                {item.subject}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {item.category}
                                            </p>

                                        </td>


                                        <td className="px-5 py-4 text-gray-600">
                                            {formatDate(item.createdAt)}
                                        </td>


                                        {/* Assigned Collector */}
                                        <td className="px-5 py-4">

                                            <p className="font-medium text-gray-800">
                                                {item.relatedPickupRequest?.assignedCollector?.name || 'Not Assigned'}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {item.relatedPickupRequest?.assignedCollector?.phone || ''}
                                            </p>

                                        </td>


                                        <td className="px-5 py-4">

                                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(item.status)}`}>
                                                {getStatusLabel(item.status)}
                                            </span>

                                        </td>


                                        <td className="px-5 py-4">

                                            <button
                                                onClick={() => handleViewComplaint(item)}
                                                title="View and manage complaint"
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                <FaEye size={17} />
                                            </button>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>

                                    <td colSpan="7" className="px-5 py-10 text-center text-gray-500">
                                        No complaints found.
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>


                {/* Table Footer */}
                <div className="border-t border-gray-100 bg-gray-50 px-5 py-3">

                    <p className="text-xs text-gray-500">
                        Showing {filteredComplaints.length} of {complaints.length} complaints.
                    </p>

                </div>

            </div>


            {/* View / Update Complaint Modal */}
            {selectedComplaint && (

                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5">

                    <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6">

                        {/* Modal Heading */}
                        <div className="mb-5 flex items-center justify-between">

                            <div>

                                <h2 className="text-xl font-bold text-gray-800">
                                    Complaint Details
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    #{String(selectedComplaint._id).slice(-6).toUpperCase()}
                                </p>

                            </div>


                            <button
                                onClick={() => setSelectedComplaint(null)}
                                className="text-gray-500 hover:text-red-600"
                            >
                                <FaTimes size={20} />
                            </button>

                        </div>


                        {/* Complaint Information */}
                        <div className="mb-5 space-y-3 rounded-lg bg-gray-50 p-4">

                            <div>

                                <p className="text-xs text-gray-500">
                                    Household
                                </p>

                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {selectedComplaint.household?.name || 'N/A'}
                                </p>

                                <p className="text-xs text-gray-500">
                                    {selectedComplaint.household?.email || 'N/A'}
                                </p>

                                <p className="text-xs text-gray-500">
                                    {selectedComplaint.household?.phone || ''}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-gray-500">
                                    Subject
                                </p>

                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {selectedComplaint.subject}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-gray-500">
                                    Description
                                </p>

                                <p className="mt-1 text-sm leading-6 text-gray-700">
                                    {selectedComplaint.description}
                                </p>

                            </div>


                            <div className="grid grid-cols-2 gap-3">

                                <div>

                                    <p className="text-xs text-gray-500">
                                        Category
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {selectedComplaint.category}
                                    </p>

                                </div>


                                <div>

                                    <p className="text-xs text-gray-500">
                                        Submitted Date
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {formatDate(selectedComplaint.createdAt)}
                                    </p>

                                </div>


                                <div>

                                    <p className="text-xs text-gray-500">
                                        Related Pickup Request
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {selectedComplaint.relatedPickupRequest?._id
                                            ? String(selectedComplaint.relatedPickupRequest._id).slice(-6).toUpperCase()
                                            : 'Not Linked'}
                                    </p>

                                </div>


                                <div>

                                    <p className="text-xs text-gray-500">
                                        Current Status
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {getStatusLabel(selectedComplaint.status)}
                                    </p>

                                </div>

                            </div>


                            {/* Collector Information */}
                            <div className="border-t border-gray-200 pt-3">

                                <p className="text-xs text-gray-500">
                                    Assigned Collector
                                </p>

                                <div className="mt-2 flex items-center gap-3">

                                    <div className="rounded-full bg-blue-100 p-3 text-blue-700">
                                        <FaUser size={16} />
                                    </div>

                                    <div>

                                        <p className="text-sm font-semibold text-gray-800">
                                            {selectedComplaint.relatedPickupRequest?.assignedCollector?.name || 'Not Assigned'}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {selectedComplaint.relatedPickupRequest?.assignedCollector?.email || ''}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {selectedComplaint.relatedPickupRequest?.assignedCollector?.phone || ''}
                                        </p>

                                    </div>

                                </div>

                            </div>

                        </div>


                        {/* Update Complaint Form */}
                        <form onSubmit={handleSaveUpdates} className="space-y-4">

                            <h3 className="font-semibold text-gray-800">
                                Manage Complaint
                            </h3>


                            {/* Status */}
                            <div>

                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Complaint Status
                                </label>

                                <select
                                    required
                                    value={formData.status}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        status: e.target.value
                                    })}
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                                >

                                    <option value="pending">Pending</option>
                                    <option value="under-review">Under Review</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="rejected">Rejected</option>

                                </select>

                            </div>


                            {/* Admin Response */}
                            <div>

                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Admin Response / Resolution Notes
                                </label>

                                <textarea
                                    rows="3"
                                    value={formData.adminResponse}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        adminResponse: e.target.value
                                    })}
                                    placeholder="Enter investigation updates or resolution details..."
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                                />

                                <p className="mt-1 text-xs text-gray-500">
                                    A response is required when resolving or rejecting a complaint.
                                </p>

                            </div>


                            {/* Form Actions */}
                            <div className="flex justify-end gap-3 pt-2">

                                <button
                                    type="button"
                                    onClick={() => setSelectedComplaint(null)}
                                    className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-[#263B73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4968B5] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? 'Saving...' : 'Save Updates'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* Toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )

}

export default Complaints
