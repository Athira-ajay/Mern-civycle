import React, { useEffect, useState } from 'react'

import {
    FaHistory,
    FaSearch,
    FaFilter,
    FaRecycle,
    FaWeight,
    FaClipboardList,
    FaLaptop,
    FaInfoCircle,
    FaEye,
    FaSync
} from 'react-icons/fa'

import { Link } from 'react-router-dom'
import dashboardThemes from '../../Utils/dashboardThemes'
import { getCollectionHistoryAPI } from '../../Services/allAPI'


function CollectionHistory() {

    const theme = dashboardThemes.collector

    const [pickups, setPickups] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [searchKey, setSearchKey] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('All')
    const [dateFilter, setDateFilter] = useState('')

    // Fetch completed collection history
    const getCollectionHistory = async () => {

        setLoading(true)
        setError('')

        try {

            const result = await getCollectionHistoryAPI()
            if (result.status === 200 && result.data.success) {
                setPickups(result.data.pickups || [])
            }
            else {
                setError('Unable to load collection history')
            }

        }
        catch (error) {

            console.log(error)
            setError(error.response?.data?.message || 'Failed to load collection history')

        }
        finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getCollectionHistory()
    }, [])

    // Format date
    const formatDate = (date) => {

        if (!date) return '—'
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    // Format category names
    const formatCategory = (category) => {

        if (!category) return '—'
        return category.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    }

    // Get waste categories
    const getWasteCategories = (pickup) => {

        const categories = pickup.requestType === 'ewaste' ? pickup.deviceCategories : pickup.wasteCategories

        if (!categories || categories.length === 0) {
            return '—'
        }

        return categories.map(formatCategory).join(', ')
    }

    // Get quantity
    const getQuantity = (pickup) => {

        if (pickup.requestType === 'ewaste') {

            if (pickup.deviceCount) {
                return `${pickup.deviceCount} device(s)`
            }

            return '—'
        }

        return pickup.quantity ? `${pickup.quantity}` : '—'
    }

    // Convert regular waste quantity to number for summary
    const getWeightValue = (pickup) => {

        if (pickup.requestType !== 'regular' || !pickup.quantity) {
            return 0
        }

        const weight = parseFloat(pickup.quantity)
        return Number.isFinite(weight) ? weight : 0
    }

    // Search and filter completed collections
    const filteredPickups = pickups.filter((pickup) => {

        const searchValue = searchKey.toLowerCase()

        const requestId = pickup._id?.toLowerCase() || ''
        const householdName = pickup.household?.name?.toLowerCase() || ''
        const householdPhone = pickup.household?.phone?.toLowerCase() || ''

        const matchesSearch = requestId.includes(searchValue) || householdName.includes(searchValue) || householdPhone.includes(searchValue)

        const matchesCategory = categoryFilter === 'all' || pickup.requestType === categoryFilter

        const pickupDate = pickup.pickupDate ? new Date(pickup.pickupDate).toISOString().slice(0, 10) : ''

        const matchesDate = !dateFilter || pickupDate === dateFilter

        return matchesSearch && matchesCategory && matchesDate
    })

    // Summary values
    const totalCollections = pickups.length

    const regularCollections = pickups.filter((pickup) => pickup.requestType === 'regular').length

    const ewasteCollections = pickups.filter((pickup) => pickup.requestType === 'ewaste').length

    const totalWeight = pickups.reduce((total, pickup) => total + getWeightValue(pickup), 0)

    const summaryCards = [
        {
            title: 'Total Collections',
            value: totalCollections,
            icon: FaClipboardList
        },
        {
            title: 'Regular Waste',
            value: regularCollections,
            icon: FaRecycle
        },
        {
            title: 'E-Waste Collections',
            value: ewasteCollections,
            icon: FaLaptop
        },
        {
            title: 'Total Regular Waste Quantity',
            value: totalWeight.toFixed(2),
            icon: FaWeight,
            unit: 'kg'
        }
    ]

    // Payment status badge
    const getPaymentStyle = (paymentStatus) => {

        switch (paymentStatus) {

            case 'paid':
                return 'bg-green-100 text-green-700'

            case 'pending':
                return 'bg-yellow-100 text-yellow-700'

            case 'failed':
                return 'bg-red-100 text-red-700'

            case 'unpaid':
                return 'bg-slate-100 text-slate-600'

            default:
                return 'bg-slate-100 text-slate-600'
        }
    }

    return (

        <div className="space-y-6">

            {/* Page Heading */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Collection History
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        View and review your previously completed waste collections
                    </p>
                </div>

                <button
                    onClick={getCollectionHistory}
                    disabled={loading}
                    title="Refresh Collection History"
                    aria-label="Refresh Collection History"
                    className="flex h-11 w-11 items-center justify-center rounded-xl transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                    <FaSync
                        size={19}
                        className={loading ? 'animate-spin' : ''}
                    />
                </button>

            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {summaryCards.map((card) => {

                    const Icon = card.icon

                    return (
                        <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm text-slate-500">
                                        {card.title}
                                    </p>

                                    <div className="mt-2 flex items-baseline gap-1">

                                        <span className="text-2xl font-bold text-slate-800">
                                            {card.value}
                                        </span>

                                        {card.unit && (
                                            <span className="text-sm text-slate-500">
                                                {card.unit}
                                            </span>
                                        )}

                                    </div>
                                </div>

                                <div className="flex h-11 w-11 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }} >
                                    <Icon size={19} />
                                </div>

                            </div>

                        </div>
                    )
                })}

            </div>


            {/* Search and Filters */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-5 flex items-center gap-2">

                    <FaFilter className="text-slate-400" />

                    <h2 className="font-semibold text-slate-800">
                        Search and Filter Collections
                    </h2>

                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

                    {/* Search */}
                    <div className="relative xl:col-span-2">

                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            value={searchKey}
                            onChange={(e) => setSearchKey(e.target.value)}
                            placeholder="Search by request ID, household or phone..."
                            className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                        />

                    </div>


                    {/* Waste Category */}
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                    >
                        <option value="all">
                            All Waste Categories
                        </option>

                        <option value="regular">
                            Regular Waste
                        </option>

                        <option value="ewaste">
                            E-Waste
                        </option>

                    </select>


                    {/* Date Filter */}
                    <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        aria-label="Filter collection date"
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                    />

                </div>

            </div>


            {/* Collection History Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Completed Collections
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Review your completed pickup records and payment status
                        </p>
                    </div>

                    <span className="w-fit rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                        {filteredPickups.length} Records
                    </span>

                </div>

                <div className="overflow-x-auto hide-scrollbar">

                    <table className="w-full min-w-[1200px] text-left">

                        <thead className="bg-slate-50">

                            <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">

                                <th className="px-5 py-4">Request ID</th>

                                <th className="px-5 py-4">Household</th>

                                <th className="px-5 py-4">Waste Category</th>

                                <th className="px-5 py-4">Collection Date</th>

                                <th className="px-5 py-4">Quantity</th>

                                <th className="px-5 py-4">Payment Status</th>

                                <th className="px-5 py-4">Status</th>

                                <th className="px-5 py-4">Action</th>

                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16 text-center text-sm text-slate-500">
                                        Loading collection history...
                                    </td>
                                </tr>

                            ) : error ? (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16 text-center text-sm text-red-500">
                                        {error}
                                    </td>
                                </tr>

                            ) : filteredPickups.length > 0 ? (

                                filteredPickups.map((pickup) => (

                                    <tr key={pickup._id} className="border-t border-slate-100 text-sm text-slate-600 hover:bg-slate-50">

                                        <td className="px-5 py-4 font-semibold text-slate-800">
                                            #{pickup._id.slice(-6).toUpperCase()}
                                        </td>

                                        <td className="px-5 py-4">

                                            <p className="font-medium text-slate-800">
                                                {pickup.household?.name || 'Household'}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {pickup.household?.phone || '—'}
                                            </p>

                                        </td>

                                        <td className="max-w-[220px] whitespace-normal px-5 py-4">
                                            <span className="font-medium text-slate-700">
                                                {pickup.requestType === 'ewaste'
                                                    ? 'E-Waste'
                                                    : 'Regular Waste'}
                                            </span>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {getWasteCategories(pickup)}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            {formatDate(pickup.pickupDate)}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-slate-700">
                                            {getQuantity(pickup)}
                                        </td>

                                        <td className="px-5 py-4">

                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPaymentStyle(pickup.paymentStatus)}`} >
                                                {pickup.paymentStatus || 'unpaid'}
                                            </span>

                                        </td>

                                        <td className="px-5 py-4">

                                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                                                {pickup.status}
                                            </span>

                                        </td>

                                        <td className="px-5 py-4">

                                            <Link
                                                to={`/collector/pickups/${pickup._id}`}
                                                title="View pickup details"
                                                className="inline-flex h-6 w-8 items-center justify-center rounded-lg text-white"
                                                style={{
                                                    backgroundColor: theme.primary
                                                }}
                                            >
                                                <FaEye size={15} />
                                            </Link>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16 text-center">

                                        <div className="flex flex-col items-center">

                                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                                                <FaHistory size={25} />
                                            </div>

                                            <h3 className="text-base font-semibold text-slate-700">
                                                {pickups.length > 0 ? 'No Matching Collections' : 'No Collection History'}
                                            </h3>

                                            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                                                {pickups.length > 0 ? 'No completed collections match your search or filters.' : 'Your completed waste collection records will appear here after you finish assigned pickups.'}
                                            </p>

                                            {pickups.length === 0 && (
                                                <Link
                                                    to="/collector/pickups"
                                                    className="mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
                                                    style={{
                                                        backgroundColor: theme.primary
                                                    }}
                                                >
                                                    <FaClipboardList size={14} />
                                                    View Assigned Pickups
                                                </Link>
                                            )}

                                        </div>

                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>


            {/* Collection Record Information */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 md:p-6">

                <div className="flex items-start gap-3">

                    <FaInfoCircle className="mt-0.5 shrink-0 text-amber-600" size={18} />

                    <div>

                        <h2 className="font-semibold text-amber-800">
                            Collection Record Information
                        </h2>

                        <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-800">

                            <li>
                                • Only completed collection activities assigned to you are displayed here.
                            </li>

                            <li>
                                • Waste categories and quantities are taken from the household's pickup request.
                            </li>

                            <li>
                                • Payment status reflects the latest payment status stored for the pickup request.
                            </li>

                            <li>
                                • Use the view button to review the complete pickup details.
                            </li>

                            <li>
                                • Refresh the page to load the latest collection and payment information.
                            </li>

                        </ul>

                    </div>

                </div>

            </div>

        </div>
    )
}

export default CollectionHistory
