import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
    FaBoxOpen,
    FaClipboardList,
    FaCheckCircle,
    FaClock,
    FaSearch,
    FaFilter,
    FaTruck,
    FaInfoCircle,
    FaMapMarkerAlt,
    FaUser,
    FaCalendarAlt,
    FaSpinner
} from 'react-icons/fa'

import { toast, ToastContainer } from 'react-toastify'

import dashboardThemes from '../../Utils/dashboardThemes'

import { getPartnerConsignmentsAPI } from '../../Services/allAPI'


function IncomingConsignments() {

    const theme = dashboardThemes.partner
    const navigate = useNavigate()

    const [consignments, setConsignments] = useState([])

    const [statistics, setStatistics] = useState({
        totalConsignments: 0,
        awaitingReceipt: 0,
        received: 0,
        rejected: 0
    })

    const [loading, setLoading] = useState(true)

    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')


    // Fetch Incoming Consignments
    const fetchConsignments = async () => {

        try {

            setLoading(true)

            const response = await getPartnerConsignmentsAPI()

            if (response.status === 200 && response.data.success) {

                setConsignments(Array.isArray(response.data.consignments) ? response.data.consignments : [])

                setStatistics(response.data.statistics || {
                    totalConsignments: 0,
                    awaitingReceipt: 0,
                    received: 0,
                    rejected: 0
                })

            }

        }
        catch (error) {

            console.error('Consignment fetch error:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch incoming consignments')

        }
        finally {

            setLoading(false)

        }

    }

    useEffect(() => {
        fetchConsignments()
    }, [])

    // Get waste categories
    const getWasteCategories = (pickup) => {

        if (!pickup) return []
        if (pickup.requestType === 'ewaste') {
            return ['E-Waste']
        }

        return pickup.wasteCategories || []

    }

    // Get quantity
    const getQuantity = (pickup) => {

        if (!pickup) return 'Not recorded'
        if (pickup.requestType === 'ewaste') {

            return pickup.deviceCount ? `${pickup.deviceCount} devices` : 'Not recorded'

        }

        return pickup.quantity || 'Not recorded'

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

    // Format status
    const formatStatus = (status) => {

        if (!status) return 'Unknown'
        return status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

    }

    // Status badge style
    const getStatusStyle = (status) => {

        const styles = {
            'awaiting-receipt': 'bg-amber-100 text-amber-700',
            received: 'bg-green-100 text-green-700',
            rejected: 'bg-red-100 text-red-700'
        }

        return styles[status] || 'bg-gray-100 text-gray-600'

    }


    // Search and filter
    const filteredConsignments = consignments.filter((item) => {

        const pickup = item.pickupRequest

        if (!pickup) return false

        const consignmentId = item._id?.toLowerCase() || ''
        const requestId = pickup._id?.toLowerCase() || ''

        const householdName = pickup.household?.name?.toLowerCase() || ''

        const collectorName = pickup.assignedCollector?.name?.toLowerCase() || ''

        const searchValue = search.toLowerCase()

        const categories = getWasteCategories(pickup)

        const matchesSearch =
            consignmentId.includes(searchValue) ||
            requestId.includes(searchValue) ||
            householdName.includes(searchValue) ||
            collectorName.includes(searchValue)

        const matchesCategory = categoryFilter === 'all' || categories.some(category => category.toLowerCase() === categoryFilter.toLowerCase())

        const matchesStatus = statusFilter === 'all' || item.status === statusFilter

        return matchesSearch && matchesCategory && matchesStatus

    })

    // Summary cards
    const summaryCards = [
        {
            title: 'Total Consignments',
            value: statistics.totalConsignments,
            icon: FaBoxOpen,
            color: '#276B91'
        },
        {
            title: 'Awaiting Receipt',
            value: statistics.awaitingReceipt,
            icon: FaClock,
            color: '#D69A38'
        },
        {
            title: 'Received',
            value: statistics.received,
            icon: FaCheckCircle,
            color: '#279B79'
        },
        {
            title: 'Rejected',
            value: statistics.rejected,
            icon: FaClipboardList,
            color: '#8B70C5'
        }
    ]


    return (

        <div className="w-full min-w-0 space-y-7">

            {/* Page Heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Incoming Waste Consignments
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        View and review waste consignments assigned to your recycling facility.
                    </p>
                </div>


                <button
                    onClick={fetchConsignments}
                    disabled={loading}
                    className="flex w-fit items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                    style={{ backgroundColor: theme.primary }}
                >
                    <FaTruck className={loading ? 'animate-pulse' : ''} />
                    {loading ? 'Refreshing...' : 'Refresh'}
                </button>

            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {summaryCards.map((card) => {

                    const Icon = card.icon

                    return (

                        <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {card.title}
                                    </p>

                                    <h2 className="mt-3 text-2xl font-bold text-slate-800">
                                        {loading ? '...' : card.value}
                                    </h2>
                                </div>

                                <div className="flex h-12 w-12 items-center justify-center rounded-xl text-xl" style={{ backgroundColor: `${card.color}15`, color: card.color }}>
                                    <Icon />
                                </div>

                            </div>

                        </div>

                    )

                })}

            </div>


            {/* Consignment List */}
            <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                {/* Section Heading */}
                <div className="border-b border-slate-100 p-5">

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Consignment List
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Review incoming waste handovers from collection teams.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 text-sm font-medium" style={{ color: theme.primary }}>
                            <FaTruck />
                            Incoming Transfers
                        </div>

                    </div>

                </div>


                {/* Search and Filters */}
                <div className="grid grid-cols-1 gap-4 border-b border-slate-100 p-5 lg:grid-cols-[minmax(0,1fr)_auto_auto]">

                    <div className="relative min-w-0">

                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search by consignment ID, request ID or household..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#409FC1] focus:ring-2 focus:ring-[#409FC1]/10"
                        />

                    </div>

                    <div className="relative">

                        <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-3 pl-9 pr-9 text-sm text-slate-600 outline-none focus:border-[#409FC1] sm:w-48"
                        >
                            <option value="all">All Categories</option>
                            <option value="Plastic">Plastic</option>
                            <option value="Paper">Paper</option>
                            <option value="Glass">Glass</option>
                            <option value="Metal">Metal</option>
                            <option value="E-Waste">E-Waste</option>
                            <option value="Textile">Textile</option>
                            <option value="Organic Waste">Organic Waste</option>
                            <option value="Batteries">Batteries</option>
                            <option value="Cables">Cables</option>
                        </select>

                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#409FC1] sm:w-48"
                    >
                        <option value="all">All Receipt Statuses</option>
                        <option value="awaiting-receipt">Awaiting Receipt</option>
                        <option value="received">Received</option>
                        <option value="rejected">Rejected</option>
                    </select>

                </div>

                <div className="border-b border-slate-100 px-5 py-3">

                    <p className="text-sm text-slate-500">
                        Showing {filteredConsignments.length} of {consignments.length} consignments
                    </p>

                </div>

                {/* Consignment Table */}
                <div className="w-full overflow-x-auto hide-scrollbar">

                    <table className="w-full min-w-[1150px] table-auto text-left">

                        <thead className="bg-[#F0F7FA]">

                            <tr className="text-xs font-semibold uppercase tracking-wide text-slate-600">

                                <th className="w-[180px] px-5 py-4">
                                    Consignment ID
                                </th>

                                <th className="w-[150px] px-5 py-4">
                                    Handover Date
                                </th>

                                <th className="min-w-[220px] px-5 py-4">
                                    Waste Category
                                </th>

                                <th className="w-[130px] px-5 py-4">
                                    Quantity
                                </th>

                                <th className="min-w-[150px] px-5 py-4">
                                    Household
                                </th>

                                <th className="min-w-[150px] px-5 py-4">
                                    Collector
                                </th>

                                <th className="min-w-[130px] px-5 py-4">
                                    Zone
                                </th>

                                <th className="w-[165px] px-5 py-4 text-center">
                                    Receipt Status
                                </th>

                                <th className="w-[160px] px-5 py-4 text-center">
                                    Actions
                                </th>

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="9" className="py-16 text-center">

                                        <FaSpinner className="mx-auto mb-3 animate-spin text-2xl" style={{ color: theme.primary }} />

                                        <p className="text-sm text-slate-500">
                                            Loading incoming consignments...
                                        </p>

                                    </td>
                                </tr>

                            ) : filteredConsignments.length > 0 ? (

                                filteredConsignments.map((item) => {

                                    const pickup = item.pickupRequest

                                    const categories = getWasteCategories(pickup)

                                    return (

                                        <tr key={item._id} className="text-sm transition hover:bg-[#F8FBFC]">

                                            <td className="px-5 py-5 align-middle">

                                                <p className="font-semibold text-slate-700">
                                                    {item._id?.slice(-8).toUpperCase()}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    Request: {pickup._id?.slice(-8).toUpperCase()}
                                                </p>

                                            </td>


                                            <td className="px-5 py-5 align-middle text-slate-600">

                                                <div className="flex items-center gap-2">
                                                    <FaCalendarAlt className="shrink-0 text-slate-400" />

                                                    <span>
                                                        {formatDate(item.assignedAt || item.createdAt)}
                                                    </span>
                                                </div>

                                            </td>

                                            <td className="px-5 py-5 align-middle">

                                                <div className="flex flex-wrap gap-2">

                                                    {categories.length > 0 ? (

                                                        categories.map(category => (

                                                            <span key={category} className="rounded-lg px-3 py-1.5 text-xs font-medium" style={{ backgroundColor: `${theme.primary}12`, color: theme.primary }}>
                                                                {category}
                                                            </span>

                                                        ))

                                                    ) : (

                                                        <span className="text-slate-400">
                                                            Not available
                                                        </span>

                                                    )}

                                                </div>

                                            </td>

                                            <td className="px-5 py-5 align-middle whitespace-nowrap text-slate-600">
                                                {getQuantity(pickup)}
                                            </td>

                                            <td className="px-5 py-5 align-middle">

                                                <div className="flex items-center gap-2">
                                                    <FaUser className="shrink-0 text-slate-400" />

                                                    <span className="font-medium text-slate-700">
                                                        {pickup.household?.name || 'Not available'}
                                                    </span>
                                                </div>

                                            </td>

                                            <td className="px-5 py-5 align-middle text-slate-600">
                                                {pickup.assignedCollector?.name || 'Not available'}
                                            </td>

                                            <td className="px-5 py-5 align-middle">

                                                <div className="flex items-center gap-2 text-slate-600">
                                                    <FaMapMarkerAlt className="shrink-0 text-slate-400" />

                                                    <span>
                                                        {pickup.zone || 'Not specified'}
                                                    </span>
                                                </div>

                                            </td>

                                            {/* Fixed Receipt Status Alignment */}
                                            <td className="px-5 py-5 text-center align-middle">

                                                <span className={`inline-flex min-w-[125px] items-center justify-center whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(item.status)}`} >
                                                    {formatStatus(item.status)}
                                                </span>

                                            </td>

                                            <td className="px-5 py-5 text-center align-middle">

                                                {item.status === 'awaiting-receipt' ? (

                                                    <button
                                                        onClick={() => navigate(`/partner/confirm-receipt/${item._id}`)}
                                                        className="whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                                                        style={{ backgroundColor: theme.primary }}
                                                    >
                                                        Confirm Receipt
                                                    </button>

                                                ) : (

                                                    <span className="text-xs text-slate-400">
                                                        No action required
                                                    </span>

                                                )}

                                            </td>

                                        </tr>

                                    )

                                })

                            ) : (

                                <tr>
                                    <td colSpan="9" className="px-5 py-16 text-center">

                                        <div className="mx-auto flex max-w-md flex-col items-center">

                                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: `${theme.primary}12`, color: theme.primary }}>
                                                <FaBoxOpen className="text-3xl" />
                                            </div>

                                            <h3 className="text-base font-semibold text-slate-700">
                                                {consignments.length === 0 ? 'No Incoming Consignments' : 'No Matching Consignments'}
                                            </h3>

                                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                                {consignments.length === 0 ? 'Consignments assigned to your recycling facility will appear here.' : 'Try changing your search or filters to find consignments.'}
                                            </p>

                                        </div>

                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>


            {/* Information Panel */}
            <div className="rounded-xl border border-[#D6EAF3] bg-[#EAF4F9] p-5">

                <div className="flex items-start gap-3">

                    <FaInfoCircle className="mt-1 shrink-0 text-lg text-[#276B91]" />

                    <div>

                        <h3 className="font-semibold text-[#245D7D]">
                            Consignment Receipt Guidelines
                        </h3>

                        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                            <li>• Accept waste only through consignments assigned by Civycle Admin.</li>
                            <li>• Verify the waste category and recorded quantity before accepting a consignment.</li>
                            <li>• Inspect the condition and segregation quality of the received waste.</li>
                            <li>• Report any mismatch before confirming the waste receipt.</li>
                            <li>• Maintain accurate records of received waste for processing.</li>
                        </ul>

                    </div>

                </div>

            </div>

            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )

}

export default IncomingConsignments
