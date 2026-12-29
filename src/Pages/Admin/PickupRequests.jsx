import React, { useEffect, useState } from 'react'

import {
    FaSearch,
    FaEye,
    FaTruck,
    FaCheckCircle,
    FaClock,
    FaMapMarkerAlt,
    FaTimes,
    FaSyncAlt,
    FaLeaf,
    FaRecycle,
    FaUser,
    FaSpinner
} from 'react-icons/fa'

import { toast, ToastContainer } from 'react-toastify'

import {
    getAllPickupRequestsAPI,
    assignCollectorAPI,
    updatePickupRequestStatusAPI,
    getAllCollectorsAPI,
    getPartnersForConsignmentAPI,
    assignConsignmentAPI,
    getAllConsignmentsAPI
} from '../../Services/allAPI'


function PickupRequests() {

    const [requests, setRequests] = useState([])
    const [collectors, setCollectors] = useState([])

    // Recycling partner states
    const [partners, setPartners] = useState([])
    const [consignments, setConsignments] = useState([])

    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState(false)

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [typeFilter, setTypeFilter] = useState('all')

    const [selectedRequest, setSelectedRequest] = useState(null)
    const [assignmentRequest, setAssignmentRequest] = useState(null)
    const [selectedCollector, setSelectedCollector] = useState('')

    // Partner assignment modal
    const [consignmentRequest, setConsignmentRequest] = useState(null)
    const [selectedPartner, setSelectedPartner] = useState('')


    // Fetch requests and collectors
    const fetchData = async () => {

        try {

            setLoading(true)

            // Keep the existing pickup and collector fetching independent
            // from the new consignment APIs.
            const [requestResponse, collectorResponse] = await Promise.all([
                getAllPickupRequestsAPI(),
                getAllCollectorsAPI()
            ])

            const requestData = requestResponse?.data?.requests
            const collectorData = collectorResponse?.data?.collectors

            setRequests(Array.isArray(requestData) ? requestData : [])
            setCollectors(Array.isArray(collectorData) ? collectorData : [])


            // Fetch partners and consignments separately.
            // A failure here should not break the existing Pickup Requests page.
            try {

                const [partnerResponse, consignmentResponse] = await Promise.all([
                    getPartnersForConsignmentAPI(),
                    getAllConsignmentsAPI()
                ])

                const partnerData = partnerResponse?.data?.partners
                const consignmentData = consignmentResponse?.data?.consignments

                setPartners(Array.isArray(partnerData) ? partnerData : [])
                setConsignments(Array.isArray(consignmentData) ? consignmentData : [])

            }
            catch (error) {

                console.error('Partner/Consignment fetch error:', error)

                setPartners([])
                setConsignments([])

                toast.error(error.response?.data?.message || 'Could not load recycling partner information')

            }

        }
        catch (error) {

            console.error('Pickup request fetch error:', error)

            toast.error(error.response?.data?.message || 'Failed to fetch pickup requests')

        }
        finally {

            setLoading(false)

        }
    }


    useEffect(() => {
        fetchData()
    }, [])


    // Format address
    const formatAddress = (address) => {

        if (!address) return 'Address not available'

        if (typeof address === 'string') return address

        return [
            address.houseName,
            address.street,
            address.city,
            address.district,
            address.pincode
        ].filter(Boolean).join(', ') || 'Address not available'
    }


    // Get request date
    const getRequestDate = (request) => {

        const date =
            request.pickupDate ||
            request.preferredDate ||
            request.createdAt

        if (!date) return 'Not specified'

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }


    // Search and filter requests
    const filteredRequests = requests.filter((request) => {

        const householdName =
            request.household?.name?.toLowerCase() || ''

        const requestId =
            request._id?.toLowerCase() || ''

        const zone =
            request.zone?.toLowerCase() || ''

        const searchValue = search.toLowerCase()

        const matchesSearch =
            householdName.includes(searchValue) ||
            requestId.includes(searchValue) ||
            zone.includes(searchValue)

        const matchesStatus =
            statusFilter === 'all' ||
            request.status === statusFilter

        const matchesType =
            typeFilter === 'all' ||
            request.requestType === typeFilter

        return matchesSearch && matchesStatus && matchesType

    })


    // Summary counts
    const totalRequests = requests.length

    const pendingRequests = requests.filter(
        request => request.status === 'pending'
    ).length

    const assignedRequests = requests.filter(
        request => request.status === 'assigned'
    ).length

    const completedRequests = requests.filter(
        request => request.status === 'completed'
    ).length


    // Get available collectors for selected request
    const availableCollectors = assignmentRequest
        ? collectors.filter(collector => {

            const collectorZone = collector.zone?.trim().toLowerCase()
            const requestZone = assignmentRequest.zone?.trim().toLowerCase()

            const availability = collector.availability?.trim().toLowerCase()

            return (
                collector.role === 'collector' &&
                collector.isActive === true &&
                availability === 'available' &&
                collectorZone === requestZone
            )
        })
        : []


    // Get categories from selected pickup request
    const getRequestCategories = (request) => {

        if (!request) return []

        // E-waste requests are matched with the E-Waste partner category.
        if (request.requestType === 'ewaste') {
            return ['E-Waste']
        }

        return request.wasteCategories || []

    }


    // Check whether a consignment already exists for a pickup
    const isPartnerAssigned = (requestId) => {

        return consignments.some(item => {

            const pickupId =
                item.pickupRequest?._id ||
                item.pickupRequest

            return pickupId?.toString() === requestId?.toString()

        })

    }


    // Get active partners matching the pickup categories
    const availablePartners = consignmentRequest
        ? partners.filter(partner => {

            if (
                partner.role !== 'partner' ||
                partner.isActive !== true
            ) {
                return false
            }

            const requestCategories = getRequestCategories(consignmentRequest)

            const partnerCategories = partner.recyclingCategories || []

            return requestCategories.some(requestCategory =>

                partnerCategories.some(partnerCategory =>

                    partnerCategory.trim().toLowerCase() ===
                    requestCategory.trim().toLowerCase()

                )

            )

        })
        : []


    // Assign collector
    const handleAssignCollector = async () => {

        if (!selectedCollector) {
            toast.error('Please select a collector')
            return
        }

        try {

            setActionLoading(true)

            const response = await assignCollectorAPI(
                assignmentRequest._id,
                {
                    collectorId: selectedCollector
                }
            )

            if (response.status === 200 || response.data?.success) {

                toast.success(
                    response.data?.message ||
                    'Collector assigned successfully'
                )

                setAssignmentRequest(null)
                setSelectedCollector('')

                await fetchData()

            }

        }
        catch (error) {

            console.log('Assignment error:', error.response?.data)

            toast.error(
                error.response?.data?.message ||
                'Failed to assign collector'
            )

        }
        finally {

            setActionLoading(false)

        }
    }


    // Assign completed pickup to recycling partner
    const handleAssignPartner = async () => {

        if (!selectedPartner) {
            toast.error('Please select a recycling partner')
            return
        }

        if (!consignmentRequest) {
            toast.error('Pickup request not found')
            return
        }

        try {

            setActionLoading(true)

            const response = await assignConsignmentAPI({
                pickupRequestId: consignmentRequest._id,
                partnerId: selectedPartner
            })

            if (response.status === 201 || response.status === 200 || response.data?.success) {

                toast.success(
                    response.data?.message ||
                    'Consignment assigned successfully'
                )

                setConsignmentRequest(null)
                setSelectedPartner('')

                await fetchData()

            }

        }
        catch (error) {

            console.error('Consignment assignment error:', error)

            toast.error(
                error.response?.data?.message ||
                'Failed to assign recycling partner'
            )

        }
        finally {

            setActionLoading(false)

        }

    }


    // Update request status
    const handleStatusUpdate = async (requestId, status) => {

        const confirmation = window.confirm(
            `Are you sure you want to change the request status to ${status.replace('-', ' ')}?`
        )

        if (!confirmation) return

        try {

            setActionLoading(true)

            const response = await updatePickupRequestStatusAPI(
                requestId,
                { status }
            )

            if (response.status === 200 || response.data?.success) {

                toast.success(
                    response.data?.message ||
                    'Request status updated successfully'
                )

                setSelectedRequest(null)

                await fetchData()

            }

        }
        catch (error) {

            console.error('Status update error:', error)

            toast.error(
                error.response?.data?.message ||
                'Failed to update request status'
            )

        }
        finally {

            setActionLoading(false)

        }
    }


    // Status badge
    const getStatusStyle = (status) => {

        const styles = {
            pending: 'bg-yellow-100 text-yellow-700',
            assigned: 'bg-blue-100 text-blue-700',
            'in-progress': 'bg-purple-100 text-purple-700',
            completed: 'bg-green-100 text-green-700',
            cancelled: 'bg-red-100 text-red-700'
        }

        return styles[status] || 'bg-gray-100 text-gray-600'
    }


    // Status text
    const formatStatus = (status) => {

        if (!status) return 'Unknown'

        return status
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
    }


    // Status action buttons
    const renderStatusActions = (request) => {

        if (request.status === 'assigned') {

            return (
                <>
                    <button
                        onClick={() => handleStatusUpdate(request._id, 'in-progress')}
                        disabled={actionLoading}
                        className="px-3 py-2 bg-purple-600 text-white rounded-lg text-xs hover:bg-purple-700 disabled:opacity-50"
                    >
                        Start Collection
                    </button>

                    <button
                        onClick={() => handleStatusUpdate(request._id, 'cancelled')}
                        disabled={actionLoading}
                        className="px-3 py-2 bg-red-100 text-red-600 rounded-lg text-xs hover:bg-red-200 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </>
            )
        }

        if (request.status === 'in-progress') {

            return (
                <button
                    onClick={() => handleStatusUpdate(request._id, 'completed')}
                    disabled={actionLoading}
                    className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700 disabled:opacity-50"
                >
                    Mark Completed
                </button>
            )
        }

        if (request.status === 'pending') {

            return (
                <button
                    onClick={() => handleStatusUpdate(request._id, 'cancelled')}
                    disabled={actionLoading}
                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg text-xs hover:bg-red-200 disabled:opacity-50"
                >
                    Cancel Request
                </button>
            )
        }

        return (
            <span className="text-xs text-gray-400">
                No actions available
            </span>
        )
    }


    return (

        <div className="min-h-screen space-y-6">

            {/* Page Heading */}

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Pickup Requests
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage waste collection requests and assign collectors.
                    </p>
                </div>

                <button
                    onClick={fetchData}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#263B73] text-white rounded-lg  transition disabled:opacity-50"
                >
                    <FaSyncAlt className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>

            </div>


            {/* Summary Cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">Total Requests</p>
                            <h2 className="text-2xl font-bold text-gray-800 mt-2">
                                {totalRequests}
                            </h2>
                        </div>

                        <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
                            <FaTruck size={22} />
                        </div>
                    </div>
                </div>


                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">Pending Requests</p>
                            <h2 className="text-2xl font-bold text-yellow-600 mt-2">
                                {pendingRequests}
                            </h2>
                        </div>

                        <div className="p-3 rounded-lg bg-yellow-50 text-yellow-600">
                            <FaClock size={22} />
                        </div>
                    </div>
                </div>


                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">Assigned Requests</p>
                            <h2 className="text-2xl font-bold text-blue-600 mt-2">
                                {assignedRequests}
                            </h2>
                        </div>

                        <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
                            <FaUser size={22} />
                        </div>
                    </div>
                </div>


                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">Completed Requests</p>
                            <h2 className="text-2xl font-bold text-green-600 mt-2">
                                {completedRequests}
                            </h2>
                        </div>

                        <div className="p-3 rounded-lg bg-green-50 text-green-600">
                            <FaCheckCircle size={22} />
                        </div>
                    </div>
                </div>

            </div>


            {/* Search and Filters */}

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">

                    <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                            type="text"
                            placeholder="Search household, request ID or zone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-[#263B73]"
                        />
                    </div>


                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-[#263B73]"
                    >
                        <option value="all">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="assigned">Assigned</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>


                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-[#263B73]"
                    >
                        <option value="all">All Request Types</option>
                        <option value="regular">Regular Waste</option>
                        <option value="ewaste">E-Waste</option>
                    </select>

                </div>

                <p className="text-sm text-gray-500 mt-3">
                    Showing {filteredRequests.length} of {totalRequests} requests
                </p>

            </div>


            {/* Requests Table */}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                <div className="p-5 border-b border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-800">
                        All Pickup Requests
                    </h2>
                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm text-left">

                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-5 py-4">Household</th>
                                <th className="px-5 py-4">Request Type</th>
                                <th className="px-5 py-4">Zone</th>
                                <th className="px-5 py-4">Pickup Date</th>
                                <th className="px-5 py-4">Collector</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Actions</th>
                            </tr>
                        </thead>


                        <tbody className="divide-y divide-gray-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="7" className="text-center py-12">
                                        <FaSpinner className="animate-spin text-[#167C78] text-2xl mx-auto mb-3" />
                                        <p className="text-gray-500">
                                            Loading pickup requests...
                                        </p>
                                    </td>
                                </tr>

                            ) : filteredRequests.length > 0 ? (

                                filteredRequests.map((request) => (

                                    <tr
                                        key={request._id}
                                        className="hover:bg-gray-50 transition"
                                    >

                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-gray-800">
                                                {request.household?.name || 'Unknown Household'}
                                            </p>

                                            <p className="text-xs text-gray-400 mt-1">
                                                {request._id}
                                            </p>
                                        </td>


                                        <td className="px-5 py-4">

                                            <div className="flex items-center gap-2">

                                                {request.requestType === 'ewaste' ? (
                                                    <FaRecycle className="text-purple-600" />
                                                ) : (
                                                    <FaLeaf className="text-green-600" />
                                                )}

                                                <span>
                                                    {request.requestType === 'ewaste'
                                                        ? 'E-Waste'
                                                        : 'Regular Waste'}
                                                </span>

                                            </div>

                                        </td>


                                        <td className="px-5 py-4">
                                            <span className="flex items-center gap-2 text-gray-600">
                                                <FaMapMarkerAlt className="text-[#167C78]" />
                                                {request.zone || 'Not specified'}
                                            </span>
                                        </td>


                                        <td className="px-5 py-4 text-gray-600">
                                            {getRequestDate(request)}
                                        </td>


                                        <td className="px-5 py-4">

                                            {request.assignedCollector?.name ? (
                                                <span className="font-medium text-gray-700">
                                                    {request.assignedCollector.name}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">
                                                    Not assigned
                                                </span>
                                            )}

                                        </td>


                                        <td className="px-5 py-4">

                                            <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}>
                                                {formatStatus(request.status)}
                                            </span>

                                        </td>


                                        <td className="px-5 py-4">

                                            <div className="flex items-center gap-2">

                                                <button
                                                    onClick={() => setSelectedRequest(request)}
                                                    title="View Details"
                                                    className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
                                                >
                                                    <FaEye />
                                                </button>


                                                {request.status === 'pending' && (
                                                    <button
                                                        onClick={() => {
                                                            setAssignmentRequest(request)
                                                            setSelectedCollector('')
                                                        }}
                                                        title="Assign Collector"
                                                        className="p-2 text-[#167C78] bg-teal-50 rounded-lg hover:bg-teal-100"
                                                    >
                                                        <FaTruck />
                                                    </button>
                                                )}


                                                {/* Assign Recycling Partner to Completed Pickup */}

                                                {request.status === 'completed' && (

                                                    isPartnerAssigned(request._id) ? (

                                                        <span
                                                            title="Recycling partner already assigned"
                                                            className="rounded-lg bg-green-50 px-2 py-2 text-xs font-medium text-green-700"
                                                        >
                                                            Partner Assigned
                                                        </span>

                                                    ) : (

                                                        <button
                                                            onClick={() => {
                                                                setConsignmentRequest(request)
                                                                setSelectedPartner('')
                                                            }}
                                                            title="Assign Recycling Partner"
                                                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                                                        >
                                                            <FaRecycle />
                                                        </button>

                                                    )

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="7" className="text-center py-12">
                                        <FaTruck className="text-3xl text-gray-300 mx-auto mb-3" />

                                        <p className="font-medium text-gray-600">
                                            No pickup requests found
                                        </p>

                                        <p className="text-sm text-gray-400 mt-1">
                                            Try changing your search or filters.
                                        </p>
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>


            {/* Request Details Modal */}

            {selectedRequest && (

                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center p-5 border-b">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    Request Details
                                </h2>

                                <p className="text-xs text-gray-400 mt-1">
                                    {selectedRequest._id}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                            >
                                <FaTimes />
                            </button>
                        </div>


                        <div className="p-6 space-y-5">

                            <div className="flex justify-between items-center">
                                <h3 className="font-semibold text-gray-800">
                                    Pickup Information
                                </h3>

                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(selectedRequest.status)}`}>
                                    {formatStatus(selectedRequest.status)}
                                </span>
                            </div>


                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                <div>
                                    <p className="text-xs text-gray-400 mb-1">
                                        Household
                                    </p>

                                    <p className="font-medium text-gray-800">
                                        {selectedRequest.household?.name || 'Not available'}
                                    </p>
                                </div>


                                <div>
                                    <p className="text-xs text-gray-400 mb-1">
                                        Request Type
                                    </p>

                                    <p className="font-medium text-gray-800">
                                        {selectedRequest.requestType === 'ewaste'
                                            ? 'E-Waste Collection'
                                            : 'Regular Waste Collection'}
                                    </p>
                                </div>


                                <div>
                                    <p className="text-xs text-gray-400 mb-1">
                                        Zone
                                    </p>

                                    <p className="font-medium text-gray-800">
                                        {selectedRequest.zone || 'Not specified'}
                                    </p>
                                </div>


                                <div>
                                    <p className="text-xs text-gray-400 mb-1">
                                        Pickup Date
                                    </p>

                                    <p className="font-medium text-gray-800">
                                        {getRequestDate(selectedRequest)}
                                    </p>
                                </div>


                                <div>
                                    <p className="text-xs text-gray-400 mb-1">
                                        Phone Number
                                    </p>

                                    <p className="font-medium text-gray-800">
                                        {selectedRequest.household?.phone || 'Not available'}
                                    </p>
                                </div>


                                <div>
                                    <p className="text-xs text-gray-400 mb-1">
                                        Email
                                    </p>

                                    <p className="font-medium text-gray-800 break-all">
                                        {selectedRequest.household?.email || 'Not available'}
                                    </p>
                                </div>

                            </div>


                            <div className="bg-gray-50 rounded-xl p-4">
                                <p className="text-xs text-gray-400 mb-2">
                                    Pickup Address
                                </p>

                                <p className="text-sm text-gray-700">
                                    {formatAddress(selectedRequest.address)}
                                </p>
                            </div>


                            <div className="bg-gray-50 rounded-xl p-4">

                                <p className="text-xs text-gray-400 mb-2">
                                    Assigned Collector
                                </p>

                                {selectedRequest.assignedCollector ? (

                                    <div>
                                        <p className="font-semibold text-gray-800">
                                            {selectedRequest.assignedCollector.name}
                                        </p>

                                        <p className="text-sm text-gray-500 mt-1">
                                            {selectedRequest.assignedCollector.phone}
                                        </p>
                                    </div>

                                ) : (

                                    <p className="text-sm text-gray-500">
                                        No collector assigned yet.
                                    </p>

                                )}

                            </div>


                            {/* Status Actions */}

                            <div className="border-t pt-5">

                                <h3 className="font-semibold text-gray-800 mb-3">
                                    Manage Request Status
                                </h3>

                                <div className="flex flex-wrap gap-2">
                                    {renderStatusActions(selectedRequest)}
                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* Assign Collector Modal */}

            {assignmentRequest && (

                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white w-full max-w-md rounded-2xl shadow-xl">

                        <div className="flex justify-between items-center p-5 border-b">

                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    Assign Collector
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    Select an available collector.
                                </p>
                            </div>

                            <button
                                onClick={() => setAssignmentRequest(null)}
                                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <div className="p-5 space-y-4">

                            <div className="bg-indigo-50 rounded-lg p-4">

                                <p className="text-sm text-gray-600">
                                    Pickup Zone
                                </p>

                                <p className="font-semibold text-[#000080] mt-1">
                                    {assignmentRequest.zone}
                                </p>

                            </div>


                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Available Collectors
                                </label>

                                <select
                                    value={selectedCollector}
                                    onChange={(e) => setSelectedCollector(e.target.value)}
                                    className="w-full text-sm px-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#167C78]"
                                >

                                    <option value="">
                                        Select a collector
                                    </option>

                                    {availableCollectors.map(collector => (

                                        <option
                                            key={collector._id}
                                            value={collector._id}
                                        >
                                            {collector.name} - {collector.zone}
                                        </option>

                                    ))}

                                </select>


                                {availableCollectors.length === 0 && (

                                    <p className="text-sm text-red-500 mt-2">
                                        No active and available collectors found in this zone.
                                    </p>

                                )}

                            </div>


                            <div className="flex justify-end gap-3 pt-3">

                                <button
                                    onClick={() => setAssignmentRequest(null)}
                                    className="px-4 text-sm py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={handleAssignCollector}
                                    disabled={!selectedCollector || actionLoading}
                                    className="px-4 text-sm py-2 rounded-lg bg-[#263B73] text-white disabled:opacity-50 flex items-center gap-2"
                                >
                                    {actionLoading && (
                                        <FaSpinner className="animate-spin" />
                                    )}

                                    Assign Collector
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* Assign Recycling Partner Modal */}

            {consignmentRequest && (

                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white w-full max-w-md rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center p-5 border-b">

                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    Assign Recycling Partner
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    Select a partner to receive this completed pickup.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setConsignmentRequest(null)
                                    setSelectedPartner('')
                                }}
                                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <div className="p-5 space-y-4">

                            <div className="bg-blue-50 rounded-lg p-4">

                                <p className="text-xs text-gray-500">
                                    Pickup Request ID
                                </p>

                                <p className="font-semibold text-sm text-gray-800 mt-1 break-all">
                                    {consignmentRequest._id}
                                </p>

                                <p className="text-xs text-gray-500 mt-3">
                                    Household
                                </p>

                                <p className="font-semibold text-gray-800 mt-1">
                                    {consignmentRequest.household?.name || 'Not available'}
                                </p>

                                <p className="text-xs text-gray-500 mt-3">
                                    Waste Categories
                                </p>

                                <div className="flex flex-wrap gap-2 mt-2">

                                    {getRequestCategories(consignmentRequest).map(category => (

                                        <span
                                            key={category}
                                            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blue-700"
                                        >
                                            {category}
                                        </span>

                                    ))}

                                </div>

                            </div>


                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Recycling Partner
                                </label>

                                <select
                                    value={selectedPartner}
                                    onChange={(e) => setSelectedPartner(e.target.value)}
                                    className="w-full text-sm px-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#167C78]"
                                >

                                    <option value="">
                                        Select a recycling partner
                                    </option>

                                    {availablePartners.map(partner => (

                                        <option
                                            key={partner._id}
                                            value={partner._id}
                                        >
                                            {partner.name}
                                        </option>

                                    ))}

                                </select>


                                {availablePartners.length === 0 && (

                                    <p className="text-sm text-red-500 mt-2">
                                        No active recycling partners found for these waste categories.
                                    </p>

                                )}

                            </div>


                            <div className="flex justify-end gap-3 pt-3">

                                <button
                                    onClick={() => {
                                        setConsignmentRequest(null)
                                        setSelectedPartner('')
                                    }}
                                    className="px-4 text-sm py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={handleAssignPartner}
                                    disabled={!selectedPartner || actionLoading}
                                    className="px-4 text-sm py-2 rounded-lg bg-[#263B73] text-white disabled:opacity-50 flex items-center gap-2"
                                >

                                    {actionLoading && (
                                        <FaSpinner className="animate-spin" />
                                    )}

                                    Assign Partner

                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* Toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )

}

export default PickupRequests
