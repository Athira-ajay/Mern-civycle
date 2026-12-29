import React, { useEffect, useState } from 'react'
import {
    FaTruck,
    FaClipboardList,
    FaLocationDot,
    FaCalendarDays,
    FaClock,
    FaUser,
    FaPhone,
    FaBoxOpen,
    FaCircleInfo,
    FaArrowRight,
    FaRoute,
} from 'react-icons/fa6'

import { getMyPickupRequestsAPI } from '../../Services/allAPI'

import dashboardThemes from '../../Utils/dashboardThemes'


function TrackCollection() {

    const theme = dashboardThemes.household

    // Store household pickup requests
    const [requests, setRequests] = useState([])

    // Loading state
    const [isLoading, setIsLoading] = useState(true)

    // Error state
    const [errorMessage, setErrorMessage] = useState('')

    // Selected request ID
    const [selectedRequestId, setSelectedRequestId] = useState('')

    const collectionStages = [
        'Request Submitted',
        'Collector Assigned',
        'On the Way',
        'Waste Collected'
    ]

    // Fetch household pickup requests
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
            setErrorMessage(error.response?.data?.message || 'Unable to load your pickup requests.')

        }
        finally {

            setIsLoading(false)

        }

    }


    // Fetch requests when component loads
    useEffect(() => {

        fetchRequests()

    }, [])

    // Get the selected request
    const selectedRequest = requests.find((request) => request._id === selectedRequestId)

    // Map backend request status to timeline stage
    const statusStageMap = {
        pending: 0,
        assigned: 1,
        'in-progress': 2,
        completed: 3
    }

    // Get the current timeline stage
    const currentStageIndex = selectedRequest ? statusStageMap[selectedRequest.status] ?? -1 : -1

    // Check whether the request was cancelled
    const isCancelled = selectedRequest?.status === 'cancelled'

    // Assigns the current collector
    const assignedCollector = selectedRequest?.assignedCollector



    return (
        <div className="mx-auto w-full max-w-[1500px] space-y-7">

            {/* Page Heading */}
            <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium" style={{ color: theme.primary }}>
                    <FaTruck />
                    <span>Household Services</span>
                    <FaArrowRight className="text-xs" />
                    <span>Track Collection</span>
                </div>

                <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
                    Track Collection Status
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 md:text-base">
                    Follow your waste collection progress and view pickup and collector
                    information in one place.
                </p>
            </div>


            {/* Request Selection */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

                <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF6F0]" style={{ color: theme.primary }}>
                        <FaClipboardList className="text-lg" />
                    </div>

                    <div>
                        <h2 className="font-semibold text-gray-800">
                            Select a Collection Request
                        </h2>

                        <p className="mt-1 text-sm leading-5 text-gray-500">
                            Choose one of your submitted requests to view its collection progress.
                        </p>
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-end">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Pickup Request
                        </label>

                        <select
                            value={selectedRequestId}
                            onChange={(e) => setSelectedRequestId(e.target.value)}
                            disabled={isLoading || requests.length === 0}
                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                        >
                            <option value="">
                                {isLoading ? 'Loading requests...'
                                    : requests.length === 0 ? 'No pickup requests available'
                                        : 'Select a request to track'}
                            </option>

                            {requests.map((request) => (
                                <option key={request._id} value={request._id}>
                                    {request.requestType === 'regular' ? 'Regular Waste' : 'E-Waste'} - {new Date(request.pickupDate).toLocaleDateString()} - {request.status}
                                </option>
                            ))}
                        </select>

                        {errorMessage && (
                            <p className="mt-2 text-sm text-red-500">
                                {errorMessage}
                            </p>
                        )}

                    </div>

                    <button type="button" className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: theme.primary }}>
                        <FaRoute />
                        Track Request
                    </button>

                </div>

            </div>


            {/* Collection Timeline and Information */}
            <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">


                {/* Collection Timeline */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

                    <div className="flex flex-col gap-2 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h2 className="text-lg font-bold text-gray-800">
                                Collection Progress
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Follow each stage of your collection request.
                            </p>
                        </div>

                        <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${!selectedRequest
                            ? 'bg-gray-100 text-gray-500'
                            : isCancelled
                                ? 'bg-red-50 text-red-600'
                                : 'bg-[#EAF6F0] text-[#167C78]'
                            }`}>
                            {!selectedRequest
                                ? 'Awaiting request selection'
                                : isCancelled
                                    ? 'Request Cancelled'
                                    : selectedRequest.status === 'pending'
                                        ? 'Request Submitted'
                                        : selectedRequest.status === 'assigned'
                                            ? 'Collector Assigned'
                                            : selectedRequest.status === 'in-progress'
                                                ? 'On the Way'
                                                : 'Waste Collected'}
                        </span>

                    </div>


                    {/* Collection Journey */}
                    <div className="flex flex-col items-center justify-center rounded-xl bg-[#F8FAF9] px-5 py-9 text-center">

                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF6F0]" style={{ color: theme.primary }}>
                            <FaTruck className="text-2xl" />
                        </div>

                        <h3 className="mt-4 font-semibold text-gray-800">
                            {!selectedRequest
                                ? 'Your Collection Journey'
                                : isCancelled
                                    ? 'Request Cancelled'
                                    : 'Your Collection is Being Tracked'}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                            {!selectedRequest
                                ? 'Select a pickup request above to view its current status and collection progress.'
                                : isCancelled
                                    ? 'This pickup request has been cancelled. No further collection progress is available.'
                                    : `Your request is currently ${selectedRequest.status}. The timeline below shows its recorded progress.`}
                        </p>

                    </div>


                    {/* Timeline */}
                    <div className="mt-7">

                        <h3 className="mb-6 text-sm font-semibold text-gray-800">
                            Collection Stages
                        </h3>

                        <div className="space-y-0">

                            {collectionStages.map((stage, index) => {

                                const isCompleted = selectedRequest && !isCancelled &&
                                    (
                                        index < currentStageIndex ||
                                        (selectedRequest.status === 'completed' && index === currentStageIndex)
                                    )

                                const isCurrent = selectedRequest && !isCancelled && selectedRequest.status !== 'completed' && index === currentStageIndex

                                const isUpcoming = !selectedRequest || isCancelled ||
                                    (!isCompleted && !isCurrent)

                                return (

                                    <div key={stage} className="relative flex gap-4 pb-7 last:pb-0">

                                        {/* Timeline Connector */}
                                        {index !== collectionStages.length - 1 && (
                                            <div className={`absolute left-[15px] top-8 h-full w-0.5 ${isCompleted ? 'bg-[#167C78]' : 'bg-gray-200'}`} />
                                        )}

                                        {/* Stage Icon */}
                                        <div
                                            className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold ${isCompleted
                                                ? 'border-[#167C78] bg-[#167C78] text-white'
                                                : isCurrent
                                                    ? 'border-[#167C78] bg-[#EAF6F0] text-[#167C78]'
                                                    : 'border-gray-200 bg-white text-gray-400'
                                                }`}
                                        >
                                            {isCompleted ? '✓' : index + 1}
                                        </div>

                                        {/* Stage Details */}
                                        <div className="flex-1 pt-1">

                                            <h4 className={`text-sm font-semibold ${isCompleted || isCurrent ? 'text-gray-800' : 'text-gray-400'}`}>
                                                {stage}
                                            </h4>

                                            <p className="mt-1 text-xs text-gray-400">

                                                {!selectedRequest
                                                    ? 'Awaiting request selection'
                                                    : isCancelled
                                                        ? 'Not reached'
                                                        : isCompleted
                                                            ? 'Stage completed'
                                                            : isCurrent
                                                                ? 'Current request status'
                                                                : 'Upcoming stage'}

                                            </p>

                                        </div>

                                        {/* Stage Status */}
                                        <span className={`hidden rounded-full px-4 py-2 mt-3 text-xs font-bold sm:block ${isCompleted ? 'bg-[#EAF6F0] text-[#167C78]' : isCurrent ? 'bg-[#EAF6F0] text-[#167C78]' : 'bg-gray-100 text-gray-400'
                                            }`}>
                                            {!selectedRequest
                                                ? 'Awaiting'
                                                : isCancelled
                                                    ? 'Cancelled'
                                                    : isCompleted
                                                        ? 'Completed'
                                                        : isCurrent
                                                            ? 'Current'
                                                            : 'Upcoming'}
                                        </span>

                                    </div>

                                )
                            })}

                        </div>
                    </div>

                </div>


                {/* Right Information Panels */}
                <div className="flex h-full flex-col gap-5">

                    {/* Pickup Details */}
                    <div className="flex flex-1 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                        <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF6F0]" style={{ color: theme.primary }}>
                                <FaBoxOpen />
                            </div>

                            <h3 className="font-semibold text-gray-800">
                                Pickup Information
                            </h3>
                        </div>

                        <div className="space-y-5">

                            {/* Request Type */}
                            <div className="flex items-start gap-3">
                                <FaClipboardList className="mt-1 text-gray-400" />

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Request Type
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-700">
                                        {selectedRequest ? selectedRequest.requestType === 'regular' ? 'Regular Waste Collection' : 'E-Waste Collection' : 'Select a request'}
                                    </p>
                                </div>
                            </div>

                            {/* Pickup Address */}
                            <div className="flex items-start gap-3">
                                <FaLocationDot className="mt-1 text-gray-400" />

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Pickup Address
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-700">
                                        {selectedRequest
                                            ? `${selectedRequest.address.addressLine}, ${selectedRequest.address.city}, ${selectedRequest.address.district}, ${selectedRequest.address.state} - ${selectedRequest.address.pincode}`
                                            : 'Select a request'}
                                    </p>
                                </div>
                            </div>

                            {/* Scheduled Date */}
                            <div className="flex items-start gap-3">
                                <FaCalendarDays className="mt-1 text-gray-400" />

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Scheduled Date
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-700">
                                        {selectedRequest
                                            ? new Date(selectedRequest.pickupDate).toLocaleDateString('en-IN')
                                            : 'Select a request'}
                                    </p>
                                </div>
                            </div>

                            {/* Preferred Time */}
                            <div className="flex items-start gap-3">
                                <FaClock className="mt-1 text-gray-400" />

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Preferred Time
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-700">
                                        {selectedRequest
                                            ? selectedRequest.timeSlot
                                            : 'Select a request'}
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>



                    {/* Collector Details */}
                    <div className="flex flex-1 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                        <div className="mb-5 flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF6F0]" style={{ color: theme.primary }}>
                                <FaUser />
                            </div>

                            <h3 className="font-semibold text-gray-800">
                                Assigned Collector
                            </h3>

                        </div>

                        <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-[#F8FAF9] px-4 py-7 text-center">

                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF6F0] text-[#167C78]">
                                <FaUser className="text-xl" />
                            </div>

                            <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                {!selectedRequest
                                    ? 'Collector Details'
                                    : selectedRequest.status === 'pending'
                                        ? 'Awaiting Collector Assignment'
                                        : selectedRequest.status === 'cancelled'
                                            ? 'Request Cancelled'
                                            : assignedCollector?.name || 'Collector Information Unavailable'}
                            </h4>

                            {assignedCollector && typeof assignedCollector === 'object' ? (

                                <div className="mt-2 space-y-2">

                                    <p className="text-xs text-gray-500">
                                        Assigned Municipal Collector
                                    </p>

                                    {assignedCollector.email && (
                                        <p className="text-xs text-gray-500">
                                            {assignedCollector.email}
                                        </p>
                                    )}

                                    {assignedCollector.phone && (
                                        <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-[#167C78]">
                                            <FaPhone />
                                            <a href={`tel:${assignedCollector.phone}`}>
                                                {assignedCollector.phone}
                                            </a>
                                        </div>
                                    )}

                                </div>

                            ) : (

                                <p className="mt-2 max-w-xs text-xs leading-5 text-gray-500">
                                    {!selectedRequest
                                        ? 'Select a pickup request to view its assigned collector information.'
                                        : selectedRequest.status === 'pending'
                                            ? 'Your collector details will become available after a collector is assigned.'
                                            : selectedRequest.status === 'cancelled'
                                                ? 'This request has been cancelled.'
                                                : 'Collector information is not available for this request.'}
                                </p>

                            )}


                        </div>

                    </div>

                </div>

            </div>

            {/* Help Information */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#D9EDE4] bg-[#EAF6F0] p-5">

                <FaCircleInfo className="mt-1 shrink-0 text-lg" style={{ color: theme.primary }} />

                <div>
                    <h3 className="text-sm font-semibold text-gray-800">
                        Need Help With Your Collection?
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-gray-600">
                        If your collection is delayed or you need assistance with an
                        assigned pickup, contact your municipal support team or submit
                        a complaint through the Complaints section.
                    </p>
                </div>

            </div>

        </div>
    )
}

export default TrackCollection
