import React, { useEffect, useState } from 'react'

import {
    FaBoxOpen,
    FaCheckCircle,
    FaTimesCircle,
    FaCalendarAlt,
    FaUser,
    FaTruck,
    FaMapMarkerAlt,
    FaSpinner,
    FaClipboardCheck
} from 'react-icons/fa'

import { toast, ToastContainer } from 'react-toastify'

import dashboardThemes from '../../Utils/dashboardThemes'

import { getPartnerConsignmentsAPI, updatePartnerConsignmentStatusAPI } from '../../Services/allAPI'


function ConfirmWasteReceipt() {

    const theme = dashboardThemes.partner

    const [consignments, setConsignments] = useState([])

    const [loading, setLoading] = useState(true)
    // processing a particular receipt action.
    const [actionLoading, setActionLoading] = useState('')

    // Fetch consignments
    const fetchConsignments = async () => {

        try {

            setLoading(true)

            const response = await getPartnerConsignmentsAPI()

            if (response.status === 200 && response.data.success) {

                setConsignments(response.data.consignments || [])

            }

        }
        catch (error) {

            console.error('Consignment fetch error:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch consignments')

        }
        finally {

            setLoading(false)

        }

    }


    useEffect(() => {

        fetchConsignments()

    }, [])


    // Get consignments awaiting receipt
    const pendingConsignments = consignments.filter(item => item.status === 'awaiting-receipt')

    // Get waste categories
    const getWasteCategories = (pickup) => {

        if (!pickup) return []
        if (pickup.requestType === 'ewaste') {
            return ['E-Waste']
        }

        return pickup.wasteCategories || []

    }

    // Format date
    const formatDate = (date) => {

        if (!date) return 'Not available'
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })

    }

    // Format quantity
    const getQuantity = (pickup) => {

        if (!pickup) return 'Not recorded'
        if (pickup.requestType === 'ewaste') {

            return pickup.deviceCount ? `${pickup.deviceCount} devices` : 'Not recorded'

        }

        return pickup.quantity || 'Not recorded'

    }

    // Confirm or Reject Receipt
    const handleReceiptUpdate = async (consignmentId, status) => {

        const actionText = status === 'received' ? 'confirm receipt of this consignment' : 'reject this consignment'

        const confirmation = window.confirm(`Are you sure you want to ${actionText}?`)

        if (!confirmation) return

        try {

            setActionLoading(consignmentId)

            const response = await updatePartnerConsignmentStatusAPI(consignmentId, { status })

            if (response.status === 200 && response.data.success) {

                const updatedConsignment = response.data.consignment

                // Update only the selected consignment with the latest backend data
                setConsignments(previous => previous.map(item => item._id === consignmentId ? updatedConsignment : item))

                toast.success(response.data.message || 'Receipt status updated successfully')

            }

        }
        catch (error) {

            console.error('Receipt update error:', error)
            toast.error(error.response?.data?.message || 'Failed to update receipt status')

        }
        finally {

            setActionLoading('')

        }

    }



    return (

        <div className="space-y-6">

            {/* Page Heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>

                    <h1 className="text-2xl font-bold text-slate-800">
                        Confirm Waste Receipt
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Review incoming consignments and confirm or reject waste handovers.
                    </p>

                </div>

                <button
                    onClick={fetchConsignments}
                    disabled={loading}
                    className="flex w-fit items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                    style={{ backgroundColor: theme.primary }}
                >

                    <FaTruck className={loading ? 'animate-pulse' : ''} />
                    Refresh

                </button>

            </div>


            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-slate-500">
                                Awaiting Receipt
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-amber-600">
                                {loading ? '...' : pendingConsignments.length}
                            </h2>

                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <FaBoxOpen size={21} />
                        </div>

                    </div>

                </div>

                <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-slate-500">
                                Total Consignments
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                {loading ? '...' : consignments.length}
                            </h2>

                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                            <FaClipboardCheck size={21} />
                        </div>

                    </div>

                </div>

            </div>


            {/* Consignments */}
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">

                <div className="border-b border-slate-100 p-5">

                    <h2 className="text-lg font-bold text-slate-800">
                        Pending Waste Handovers
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Check the consignment details before confirming receipt.
                    </p>

                </div>

                {loading ? (

                    <div className="py-16 text-center">

                        <FaSpinner className="mx-auto mb-3 animate-spin text-2xl" style={{ color: theme.primary }} />

                        <p className="text-sm text-slate-500">
                            Loading consignments...
                        </p>

                    </div>

                ) : pendingConsignments.length > 0 ? (

                    <div className="divide-y divide-slate-100">

                        {pendingConsignments.map(item => {

                            const pickup = item.pickupRequest

                            const categories = getWasteCategories(pickup)

                            const quantity = getQuantity(pickup)

                            const isProcessing = actionLoading === item._id

                            return (

                                <div key={item._id} className="p-5 transition hover:bg-slate-50">

                                    {/* Consignment Header */}
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                                        <div>

                                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                                Consignment ID
                                            </p>

                                            <h3 className="mt-1 font-bold text-slate-800">
                                                {item._id.slice(-8).toUpperCase()}
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-400">
                                                Request: {pickup?._id?.slice(-8).toUpperCase() || 'Not available'}
                                            </p>

                                        </div>

                                        <span className="w-fit rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                            Awaiting Receipt
                                        </span>

                                    </div>

                                    {/* Consignment Details */}
                                    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                                        <div>

                                            <p className="text-xs text-slate-400">
                                                Waste Category
                                            </p>

                                            <div className="mt-2 flex flex-wrap gap-2">

                                                {categories.length > 0 ? (

                                                    categories.map(category => (

                                                        <span
                                                            key={category}
                                                            className="rounded-lg px-3 py-1.5 text-xs font-medium"
                                                            style={{
                                                                backgroundColor: `${theme.primary}12`,
                                                                color: theme.primary
                                                            }}
                                                        >
                                                            {category}
                                                        </span>

                                                    ))

                                                ) : (

                                                    <span className="text-sm text-slate-500">
                                                        Not available
                                                    </span>

                                                )}

                                            </div>

                                        </div>


                                        <div>

                                            <p className="text-xs text-slate-400">
                                                Recorded Quantity
                                            </p>

                                            <p className="mt-2 font-semibold text-slate-700">
                                                {quantity}
                                            </p>

                                        </div>


                                        <div>

                                            <p className="text-xs text-slate-400">
                                                Handover Date
                                            </p>

                                            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">

                                                <FaCalendarAlt className="text-slate-400" />

                                                {formatDate(item.assignedAt || item.createdAt)}

                                            </p>

                                        </div>


                                        <div>

                                            <p className="text-xs text-slate-400">
                                                Household
                                            </p>

                                            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">

                                                <FaUser className="text-slate-400" />

                                                {pickup?.household?.name || 'Not available'}

                                            </p>

                                        </div>

                                        <div>

                                            <p className="text-xs text-slate-400">
                                                Collector
                                            </p>

                                            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">

                                                <FaTruck className="text-slate-400" />

                                                {pickup?.assignedCollector?.name || 'Not available'}

                                            </p>

                                        </div>

                                        <div>

                                            <p className="text-xs text-slate-400">
                                                Collection Zone
                                            </p>

                                            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">

                                                <FaMapMarkerAlt className="text-slate-400" />

                                                {pickup?.zone || 'Not specified'}

                                            </p>

                                        </div>

                                    </div>


                                    {/* Actions */}
                                    <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">

                                        <button
                                            onClick={() => handleReceiptUpdate(item._id, 'rejected')}
                                            disabled={isProcessing || actionLoading !== ''}
                                            className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                        >

                                            {isProcessing ? (
                                                <FaSpinner className="animate-spin" />
                                            ) : (
                                                <FaTimesCircle />
                                            )}

                                            Reject Consignment

                                        </button>


                                        <button
                                            onClick={() => handleReceiptUpdate(item._id, 'received')}
                                            disabled={isProcessing || actionLoading !== ''}
                                            className="flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                                            style={{ backgroundColor: theme.primary }}
                                        >

                                            {isProcessing ? (
                                                <FaSpinner className="animate-spin" />
                                            ) : (
                                                <FaCheckCircle />
                                            )}

                                            Confirm Receipt

                                        </button>

                                    </div>

                                </div>

                            )

                        })}

                    </div>

                ) : (

                    <div className="px-5 py-16 text-center">

                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: `${theme.primary}12`, color: theme.primary }}>

                            <FaCheckCircle size={27} />

                        </div>

                        <h3 className="font-semibold text-slate-700">
                            No Pending Receipts
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            You have no consignments waiting for receipt confirmation.
                            Newly assigned consignments will appear here.
                        </p>

                    </div>

                )}

            </div>


            {/* Guidelines */}
            <div className="rounded-xl border border-[#D6EAF3] bg-[#EAF4F9] p-5">

                <div className="flex items-start gap-3">

                    <FaClipboardCheck className="mt-1 shrink-0 text-lg text-[#276B91]" />

                    <div>

                        <h3 className="font-semibold text-[#245D7D]">
                            Receipt Confirmation Guidelines
                        </h3>

                        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">

                            <li>
                                • Verify the waste category and recorded quantity before accepting.
                            </li>

                            <li>
                                • Check the received materials and their condition.
                            </li>

                            <li>
                                • Confirm receipt only after the physical handover is verified.
                            </li>

                            <li>
                                • Reject the consignment if the received waste does not match the handover details.
                            </li>

                        </ul>

                    </div>

                </div>

            </div>

            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )

}

export default ConfirmWasteReceipt
