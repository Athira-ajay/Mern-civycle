import React, { useEffect, useState } from 'react'

import {
    FaClipboardList,
    FaRecycle,
    FaLaptop,
    FaSearch,
    FaFilter,
    FaEye,
    FaArrowRight,
    FaBoxOpen,
    FaTimes,
    FaCalendarAlt,
    FaClock,
    FaMapMarkerAlt,
    FaPhone,
    FaBan,
    FaSpinner,
    FaRedo
} from 'react-icons/fa'

import dashboardThemes from '../../Utils/dashboardThemes'

import { getMyPickupRequestsAPI, cancelPickupRequestAPI } from '../../Services/allAPI'


function MyPickupRequests() {

    const theme = dashboardThemes.household

    // Store requests
    const [requests, setRequests] = useState([])

    // Loading and error states
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')

    // Filter states
    const [selectedType, setSelectedType] = useState('All Requests')
    const [selectedStatus, setSelectedStatus] = useState('All Statuses')
    const [searchTerm, setSearchTerm] = useState('')

    // Selected request for details modal
    const [selectedRequest, setSelectedRequest] = useState(null)

    // Cancellation loading
    const [cancellingId, setCancellingId] = useState(null)


    // Request types
    const requestTypes = [
        'All Requests',
        'Regular Waste',
        'E-Waste'
    ]

    // Actual statuses supported by the current model
    const requestStatuses = [
        'All Statuses',
        'Pending',
        'Assigned',
        'In Progress',
        'Completed',
        'Cancelled'
    ]


    // Fetch requests from backend
    const fetchRequests = async () => {

        try {

            setIsLoading(true)
            setErrorMessage('')

            const result = await getMyPickupRequestsAPI()

            if (result.status === 200) {

                setRequests(result.data.requests || [])

            }

        }
        catch (error) {

            console.log(error)
            setErrorMessage(error.response?.data?.message || 'Unable to load your pickup requests. Please try again.')

        }
        finally {

            setIsLoading(false)

        }

    }


    // Fetch requests when page loads
    useEffect(() => {

        fetchRequests()

    }, [])


    // Format date
    const formatDate = (date) => {

        if (!date) return 'Not available'

        return new Date(date).toLocaleDateString('en-IN', {

            day: '2-digit',
            month: 'short',
            year: 'numeric'

        })

    }


    // Display request type
    const getRequestType = (request) => {

        return request.requestType === 'ewaste' ? 'E-Waste' : 'Regular Waste'

    }


    // Display status in readable format
    const getStatusLabel = (status) => {

        if (!status) return 'Unknown'
        return status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

    }


    // Status badge styling
    const getStatusStyle = (status) => {

        switch (status) {

            case 'pending':
                return 'bg-yellow-100 text-yellow-700'

            case 'assigned':
                return 'bg-blue-100 text-blue-700'

            case 'in-progress':
                return 'bg-purple-100 text-purple-700'

            case 'completed':
                return 'bg-green-100 text-green-700'

            case 'cancelled':
                return 'bg-red-100 text-red-700'

            default:
                return 'bg-gray-100 text-gray-600'

        }

    }


    // Get categories for regular or e-waste requests
    const getCategories = (request) => {

        if (request.requestType === 'ewaste') {

            return request.deviceCategories || []

        }

        return request.wasteCategories || []

    }


    // Filter requests
    const filteredRequests = requests.filter(request => {

        // Request type filter
        const matchesType =
            selectedType === 'All Requests' ||
            (selectedType === 'Regular Waste' && request.requestType === 'regular') ||
            (selectedType === 'E-Waste' && request.requestType === 'ewaste')

        // Status filter
        const matchesStatus = selectedStatus === 'All Statuses' || getStatusLabel(request.status) === selectedStatus

        // Search filter
        const categories = getCategories(request).join(' ')

        const searchValue = searchTerm.toLowerCase()

        const matchesSearch = request._id?.toLowerCase().includes(searchValue) || categories.toLowerCase().includes(searchValue)

        return matchesType && matchesStatus && matchesSearch

    })


    // Cancel request
    const handleCancelRequest = async (requestId) => {

        const confirmCancel = window.confirm('Are you sure you want to cancel this pickup request?')

        if (!confirmCancel) return

        try {

            setCancellingId(requestId)

            const result = await cancelPickupRequestAPI(requestId)

            if (result.status === 200) {

                // Update request status in frontend
                setRequests(previousRequests => previousRequests.map(request => request._id === requestId ? { ...request, status: 'cancelled' } : request)
                )

                // Update modal if the same request is open
                if (selectedRequest?._id === requestId) {

                    setSelectedRequest(previousRequest => ({ ...previousRequest, status: 'cancelled' }))

                }

                alert('Pickup request cancelled successfully.')

            }

        }
        catch (error) {

            console.log(error)
            alert(error.response?.data?.message || 'Unable to cancel the pickup request.')

        }
        finally {

            setCancellingId(null)

        }

    }

    // Close details modal
    const closeDetails = () => {

        setSelectedRequest(null)

    }


    return (

        <div className="mx-auto w-full max-w-[1500px] space-y-7">

            {/* Page Heading */}
            <div>

                <div className="mb-2 flex items-center gap-2 text-sm font-medium" style={{ color: theme.primary }}>

                    <FaClipboardList />

                    <span>Household Services</span>

                    <FaArrowRight className="text-xs" />

                    <span>My Pickup Requests</span>

                </div>


                <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">

                    My Pickup Requests

                </h1>


                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 md:text-base">

                    View and manage your regular waste and e-waste collection requests
                    in one place.

                </p>

            </div>



            {/* Request Filters */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                <div className="mb-4 flex items-center gap-2">

                    <FaFilter style={{ color: theme.primary }} />

                    <h2 className="font-semibold text-gray-800">

                        Filter Requests

                    </h2>

                </div>


                {/* Request Type Filters */}
                <div className="flex flex-wrap gap-3">

                    {requestTypes.map(type => (

                        <button key={type} type="button" onClick={() => setSelectedType(type)} className={`rounded-xl border px-5 py-2.5 text-sm font-medium transition ${selectedType === type ? 'border-[#167C78] bg-[#167C78] text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-[#167C78] hover:bg-[#F1F8F5]'}`}>

                            {type}

                        </button>

                    ))}

                </div>



                {/* Status and Search */}
                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">

                    <div>

                        <label className="mb-2 block text-sm font-medium text-gray-700">

                            Request Status

                        </label>


                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                        >

                            {requestStatuses.map(status => (

                                <option key={status} value={status}>

                                    {status}

                                </option>

                            ))}

                        </select>

                    </div>



                    <div>

                        <label className="mb-2 block text-sm font-medium text-gray-700">

                            Search Request

                        </label>


                        <div className="relative">

                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />


                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by request ID or device type"
                                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                            />

                        </div>

                    </div>

                </div>

            </div>



            {/* Request History */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">


                {/* Section Heading */}
                <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

                    <div>

                        <h2 className="text-lg font-bold text-gray-800">

                            Request History

                        </h2>

                        <p className="mt-1 text-sm text-gray-500">

                            All your submitted collection requests will appear here.

                        </p>

                    </div>


                    <div className="flex items-center gap-2 text-sm text-gray-500">

                        <FaClipboardList style={{ color: theme.primary }} />

                        <span>{filteredRequests.length} Requests</span>

                    </div>

                </div>



                {/* Loading State */}
                {isLoading && (

                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">

                        <FaSpinner className="mb-4 animate-spin text-3xl" style={{ color: theme.primary }} />

                        <p className="text-sm text-gray-500">

                            Loading your pickup requests...

                        </p>

                    </div>

                )}



                {/* Error State */}
                {!isLoading && errorMessage && (

                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">

                        <p className="font-semibold text-red-600">

                            {errorMessage}

                        </p>


                        <button type="button" onClick={fetchRequests} className="mt-5 flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white" style={{ backgroundColor: theme.primary }}>

                            <FaRedo />

                            Try Again

                        </button>

                    </div>

                )}



                {/* Empty State */}
                {!isLoading && !errorMessage && requests.length === 0 && (

                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center sm:py-20">

                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF6F0]">

                            <FaBoxOpen className="text-3xl" style={{ color: theme.primary }} />

                        </div>


                        <h3 className="text-lg font-bold text-gray-800">

                            No Pickup Requests Yet

                        </h3>


                        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">

                            You haven't submitted any collection requests yet. Once you
                            schedule a regular waste pickup or e-waste collection, your
                            request details and status will appear here.

                        </p>

                    </div>

                )}



                {/* No Matching Filter Results */}
                {!isLoading && !errorMessage && requests.length > 0 && filteredRequests.length === 0 && (

                    <div className="px-5 py-16 text-center">

                        <FaSearch className="mx-auto mb-4 text-3xl text-gray-300" />

                        <h3 className="font-semibold text-gray-700">

                            No Matching Requests

                        </h3>

                        <p className="mt-2 text-sm text-gray-500">

                            Try changing your filters or search term.

                        </p>

                    </div>

                )}



                {/* Request Table */}
                {!isLoading && !errorMessage && filteredRequests.length > 0 && (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[850px] text-left">

                            <thead className="bg-[#F8FAF9]">

                                <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">

                                    <th className="px-5 py-4">Request ID</th>

                                    <th className="px-5 py-4">Request Type</th>

                                    <th className="px-5 py-4">Submitted Date</th>

                                    <th className="px-5 py-4">Pickup Date</th>

                                    <th className="px-5 py-4">Status</th>

                                    <th className="px-5 py-4 text-center">Action</th>

                                </tr>

                            </thead>


                            <tbody className="divide-y divide-gray-100">

                                {filteredRequests.map(request => (

                                    <tr key={request._id} className="text-sm text-gray-600 transition hover:bg-gray-50">

                                        <td className="px-5 py-5 font-medium text-gray-700">

                                            #{request._id.slice(-8)}

                                        </td>


                                        <td className="px-5 py-5">

                                            <div className="flex items-center gap-2">

                                                {request.requestType === 'ewaste'
                                                    ? <FaLaptop className="text-lg text-[#167C78]" />
                                                    : <FaRecycle className="text-lg text-[#167C78]" />
                                                }

                                                {getRequestType(request)}

                                            </div>

                                        </td>


                                        <td className="px-5 py-5">

                                            {formatDate(request.createdAt)}

                                        </td>


                                        <td className="px-5 py-5">

                                            {formatDate(request.pickupDate)}

                                        </td>


                                        <td className="px-5 py-5">

                                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(request.status)}`}>

                                                {getStatusLabel(request.status)}

                                            </span>

                                        </td>


                                        <td className="px-5 py-5">

                                            <div className="flex items-center justify-center gap-3">

                                                <button type="button" onClick={() => setSelectedRequest(request)} title="View Details" className="rounded-lg p-2 text-[#167C78] transition hover:bg-[#EAF6F0]">

                                                    <FaEye />

                                                </button>


                                                {request.status === 'pending' && (

                                                    <button
                                                        type="button"
                                                        onClick={() => handleCancelRequest(request._id)}
                                                        disabled={cancellingId === request._id}
                                                        title="Cancel Request"
                                                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                                                    >

                                                        {cancellingId === request._id
                                                            ? <FaSpinner className="animate-spin" />
                                                            : <FaBan />
                                                        }

                                                    </button>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>



            {/* Information Panel */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#D9EDE4] bg-[#EAF6F0] p-5">

                <FaEye className="mt-1 shrink-0 text-lg" style={{ color: theme.primary }} />

                <div>

                    <h3 className="text-sm font-semibold text-gray-800">

                        Track Your Collection Requests

                    </h3>


                    <p className="mt-1 text-sm leading-6 text-gray-600">

                        View your request status, pickup date, collection information
                        and payment status from this page. You can cancel a request
                        while it is still pending.

                    </p>

                </div>

            </div>



            {/* Request Details Modal */}
            {selectedRequest && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">


                        {/* Modal Header */}
                        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">

                            <div>

                                <h2 className="text-lg font-bold text-gray-800">

                                    Request Details

                                </h2>

                                <p className="mt-1 text-xs text-gray-500">

                                    Request ID: #{selectedRequest._id.slice(-8)}

                                </p>

                            </div>


                            <button type="button" onClick={closeDetails} className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100">

                                <FaTimes />

                            </button>

                        </div>



                        {/* Modal Body */}
                        <div className="space-y-5 p-5">


                            {/* Type and Status */}
                            <div className="flex flex-wrap items-center justify-between gap-3">

                                <span className="flex items-center gap-2 font-semibold text-gray-800">

                                    {selectedRequest.requestType === 'ewaste'
                                        ? <FaLaptop className="text-[#167C78]" />
                                        : <FaRecycle className="text-[#167C78]" />
                                    }

                                    {getRequestType(selectedRequest)}

                                </span>


                                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(selectedRequest.status)}`}>

                                    {getStatusLabel(selectedRequest.status)}

                                </span>

                            </div>



                            {/* Dates */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div className="rounded-xl bg-gray-50 p-4">

                                    <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">

                                        <FaCalendarAlt />

                                        Pickup Date

                                    </div>

                                    <p className="font-semibold text-gray-800">

                                        {formatDate(selectedRequest.pickupDate)}

                                    </p>

                                </div>


                                <div className="rounded-xl bg-gray-50 p-4">

                                    <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">

                                        <FaClock />

                                        Time Slot

                                    </div>

                                    <p className="font-semibold text-gray-800">

                                        {selectedRequest.timeSlot || 'Not available'}

                                    </p>

                                </div>

                            </div>



                            {/* Categories */}
                            <div>

                                <h3 className="mb-2 font-semibold text-gray-800">

                                    {selectedRequest.requestType === 'ewaste'
                                        ? 'Device Categories'
                                        : 'Waste Categories'
                                    }

                                </h3>


                                <div className="flex flex-wrap gap-2">

                                    {getCategories(selectedRequest).length > 0
                                        ? getCategories(selectedRequest).map(category => (

                                            <span
                                                key={category}
                                                className="rounded-lg bg-[#EAF6F0] px-3 py-2 text-xs font-medium text-[#167C78]"
                                            >

                                                {category}

                                            </span>

                                        ))
                                        : <span className="text-sm text-gray-500">No categories available</span>
                                    }

                                </div>

                            </div>



                            {/* Request-specific information */}
                            {selectedRequest.requestType === 'ewaste' ? (

                                <div className="rounded-xl border border-gray-100 p-4">

                                    <h3 className="mb-3 font-semibold text-gray-800">

                                        E-Waste Information

                                    </h3>


                                    <p className="text-sm text-gray-600">

                                        Number of Devices: <strong>{selectedRequest.deviceCount}</strong>

                                    </p>


                                    <p className="mt-2 text-sm text-gray-600">

                                        Device Condition: <strong>{selectedRequest.deviceCondition}</strong>

                                    </p>


                                    {selectedRequest.deviceDetails && (

                                        <p className="mt-2 text-sm text-gray-600">

                                            Additional Details: {selectedRequest.deviceDetails}

                                        </p>

                                    )}

                                </div>

                            ) : (

                                <div className="rounded-xl border border-gray-100 p-4">

                                    <h3 className="mb-3 font-semibold text-gray-800">

                                        Waste Collection Information

                                    </h3>


                                    <p className="text-sm text-gray-600">

                                        Quantity: <strong>{selectedRequest.quantity || 'Not available'}</strong>

                                    </p>


                                    <p className="mt-2 text-sm text-gray-600">

                                        Segregated: <strong>{selectedRequest.segregated ? 'Yes' : 'No'}</strong>

                                    </p>

                                </div>

                            )}



                            {/* Address */}
                            <div className="rounded-xl border border-gray-100 p-4">

                                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">

                                    <FaMapMarkerAlt style={{ color: theme.primary }} />

                                    Pickup Address

                                </h3>


                                <p className="text-sm leading-6 text-gray-600">

                                    {selectedRequest.address?.addressLine},

                                    {' '}{selectedRequest.address?.city},

                                    {' '}{selectedRequest.address?.district},

                                    {' '}{selectedRequest.address?.state},

                                    {' '}{selectedRequest.address?.pincode}

                                </p>


                                {selectedRequest.zone && (

                                    <p className="mt-2 text-sm text-gray-600">

                                        Zone: {selectedRequest.zone}

                                    </p>

                                )}


                                <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">

                                    <FaPhone />

                                    {selectedRequest.contactPhone || 'Not available'}

                                </p>

                            </div>



                            {/* Notes */}
                            {selectedRequest.notes && (

                                <div>

                                    <h3 className="mb-2 font-semibold text-gray-800">

                                        Additional Instructions

                                    </h3>

                                    <p className="rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">

                                        {selectedRequest.notes}

                                    </p>

                                </div>

                            )}



                            {/* Payment Status */}
                            <div className="rounded-xl bg-gray-50 p-4">

                                <h3 className="mb-2 font-semibold text-gray-800">

                                    Payment Status

                                </h3>

                                <p className="text-sm capitalize text-gray-600">

                                    {selectedRequest.paymentStatus || 'Unpaid'}

                                </p>

                                <p className="mt-1 text-xs text-gray-400">

                                    Payment processing will be integrated in the later payment phase.

                                </p>

                            </div>



                            {/* Submitted Date */}
                            <p className="text-xs text-gray-400">

                                Submitted on: {formatDate(selectedRequest.createdAt)}

                            </p>



                            {/* Cancel Button */}
                            {selectedRequest.status === 'pending' && (

                                <button
                                    type="button"
                                    onClick={() => handleCancelRequest(selectedRequest._id)}
                                    disabled={cancellingId === selectedRequest._id}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                >

                                    {cancellingId === selectedRequest._id
                                        ? <FaSpinner className="animate-spin" />
                                        : <FaBan />
                                    }

                                    Cancel This Request

                                </button>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </div>

    )

}


export default MyPickupRequests
