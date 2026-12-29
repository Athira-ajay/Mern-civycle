import React, { useEffect, useState } from 'react'

import {
    FaClipboardList,
    FaSearch,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaClock,
    FaUser,
    FaPhone,
    FaRecycle,
    FaLaptop,
    FaCheckCircle
} from 'react-icons/fa'

import { Link } from 'react-router-dom'
import { getAssignedPickupsAPI } from '../../Services/allAPI'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import dashboardThemes from '../../Utils/dashboardThemes'


function AssignedPickups() {

    const theme = dashboardThemes.collector

    const [pickups, setPickups] = useState([])
    const [loading, setLoading] = useState(true)

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')
    const [typeFilter, setTypeFilter] = useState('All')

    // Get API response data
    const getResponseData = (response) => {
        return response?.data?.data || response?.data || response
    }

    // Get error message
    const getErrorMessage = (error) => {
        return error?.response?.data?.message || error?.message || 'Unable to load assigned pickups'
    }

    // Fetch assigned pickups
    const fetchAssignedPickups = async () => {

        try {

            setLoading(true)
            const response = await getAssignedPickupsAPI()
            const result = getResponseData(response)

            if (result?.success) {
                setPickups(result.pickups || [])
            }
            else {
                toast.error(result?.message || 'Unable to fetch pickups')
            }

        }
        catch (error) {

            console.error('Assigned pickups error:', error)
            toast.error(getErrorMessage(error))

        }
        finally {
            setLoading(false)
        }

    }

    useEffect(() => {
        fetchAssignedPickups()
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

    // Format address
    const formatAddress = (address) => {

        if (!address) return 'Not provided'
        return [
            address.addressLine,
            address.city,
            address.district,
            address.state,
            address.pincode
        ]
            .filter(Boolean) //removes empty, null or undefined values.
            .join(', ') || 'Not provided'

    }

    // Status styles
    const getStatusStyle = (status) => {

        if (status === 'assigned') {
            return 'bg-blue-100 text-blue-700'
        }

        if (status === 'in-progress') {
            return 'bg-orange-100 text-orange-700'
        }

        return 'bg-gray-100 text-gray-600'

    }

    // Payment styles
    const getPaymentStyle = (status) => {

        if (status === 'paid') {
            return 'bg-green-100 text-green-700'
        }

        if (status === 'pending') {
            return 'bg-yellow-100 text-yellow-700'
        }

        if (status === 'unpaid') {
            return 'bg-red-100 text-red-700'
        }

        return 'bg-gray-100 text-gray-600'

    }

    // Search and filter pickups
    const filteredPickups = pickups.filter(pickup => {

        const householdName = pickup.household?.name || ''
        const address = formatAddress(pickup.address)

        const matchesSearch = householdName.toLowerCase().includes(search.toLowerCase()) || address.toLowerCase().includes(search.toLowerCase()) || pickup.zone?.toLowerCase().includes(search.toLowerCase()) || pickup.contactPhone?.toLowerCase().includes(search.toLowerCase()) || pickup._id?.toLowerCase().includes(search.toLowerCase())

        const matchesStatus = statusFilter === 'All' || pickup.status === statusFilter
        const matchesType = typeFilter === 'All' || pickup.requestType === typeFilter

        return matchesSearch && matchesStatus && matchesType

    })


    // Summary counts
    const totalPickups = pickups.length

    const assignedCount = pickups.filter(pickup => pickup.status === 'assigned').length

    const inProgressCount = pickups.filter(pickup => pickup.status === 'in-progress').length


    return (

        <div className="space-y-6">

            <ToastContainer position="top-right" autoClose={2500} theme='colored' />

            {/* Page Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>

                    <h1 className="text-2xl font-bold text-gray-800">
                        Assigned Pickups
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        View and manage household pickup requests assigned to you.
                    </p>

                </div>

                <button
                    onClick={fetchAssignedPickups}
                    disabled={loading}
                    className="rounded-lg px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    style={{ backgroundColor: theme.primary }}
                >
                    {loading ? 'Refreshing...' : 'Refresh Pickups'}
                </button>

            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-gray-500">
                                Total Assigned Pickups
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {totalPickups}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                            <FaClipboardList size={21} />
                        </div>

                    </div>

                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-gray-500">
                                Awaiting Collection
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {assignedCount}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-yellow-100 p-3 text-yellow-700">
                            <FaClock size={21} />
                        </div>

                    </div>

                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-gray-500">
                                In Progress
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {inProgressCount}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-orange-100 p-3 text-orange-700">
                            <FaCheckCircle size={21} />
                        </div>

                    </div>

                </div>

            </div>


            {/* Search and Filters */}
            <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:flex-row">

                <div className="relative flex-1">

                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search household, address, zone or request ID..."
                        className="w-full rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#4968B5]"
                    />

                </div>


                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                >
                    <option value="All">All Status</option>
                    <option value="assigned">Assigned</option>
                    <option value="in-progress">In Progress</option>
                </select>


                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                >
                    <option value="All">All Request Types</option>
                    <option value="regular">Regular Waste</option>
                    <option value="ewaste">E-Waste</option>
                </select>

            </div>


            {/* Pickup List */}
            <div className="rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 p-5">

                    <h2 className="font-semibold text-gray-800">
                        My Collection Tasks
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        Pickup requests allocated to your collector account.
                    </p>

                </div>


                {loading ? (

                    <div className="py-16 text-center text-sm text-gray-500">
                        Loading assigned pickups...
                    </div>

                ) : filteredPickups.length > 0 ? (

                    <div className="divide-y divide-gray-100">

                        {filteredPickups.map(pickup => (

                            <div key={pickup._id} className="p-5 transition hover:bg-gray-50">

                                {/* Pickup Heading */}
                                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">

                                    <div>

                                        <div className="flex flex-wrap items-center gap-2">

                                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                                                {pickup.requestType === 'ewaste' ? 'E-Waste' : 'Regular Waste'}
                                            </span>

                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(pickup.status)}`}>
                                                {pickup.status?.replace('-', ' ')}
                                            </span>

                                        </div>

                                        <h3 className="mt-3 text-base font-bold text-gray-800">
                                            {pickup.household?.name || 'Household'}
                                        </h3>

                                        <p className="mt-1 break-all text-xs text-gray-400">
                                            Request ID: {pickup._id}
                                        </p>

                                    </div>


                                    <div className="text-left md:text-right">

                                        <p className="text-xs text-gray-500">
                                            Pickup Date
                                        </p>

                                        <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-800 md:justify-end">
                                            <FaCalendarAlt style={{ color: theme.primary }} />
                                            {formatDate(pickup.pickupDate)}
                                        </p>

                                        <p className="mt-1 flex items-center gap-2 text-xs text-gray-500 md:justify-end">
                                            <FaClock />
                                            {pickup.timeSlot}
                                        </p>

                                    </div>

                                </div>


                                {/* Pickup Information */}
                                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">

                                    <div className="rounded-lg bg-gray-50 p-4">

                                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">

                                            <FaUser style={{ color: theme.primary }} />

                                            Household Details

                                        </div>

                                        <p className="mt-3 text-sm font-medium text-gray-800">
                                            {pickup.household?.name || 'Not available'}
                                        </p>

                                        <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                                            <FaPhone />
                                            {pickup.contactPhone || pickup.household?.phone || 'Not available'}
                                        </p>

                                        <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-gray-600">
                                            <FaMapMarkerAlt className="mt-0.5 shrink-0" />
                                            {formatAddress(pickup.address)}
                                        </p>

                                    </div>


                                    <div className="rounded-lg bg-gray-50 p-4">

                                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">

                                            {pickup.requestType === 'ewaste'
                                                ? <FaLaptop style={{ color: theme.primary }} />
                                                : <FaRecycle style={{ color: theme.primary }} />
                                            }

                                            {pickup.requestType === 'ewaste' ? 'E-Waste Details' : 'Waste Details'}

                                        </div>


                                        {pickup.requestType === 'ewaste' ? (

                                            <div className="mt-3 space-y-2">

                                                <p className="text-xs text-gray-600">
                                                    <span className="font-semibold">Devices:</span>{' '}
                                                    {pickup.deviceCategories?.join(', ') || 'Not provided'}
                                                </p>

                                                <p className="text-xs text-gray-600">
                                                    <span className="font-semibold">Device Count:</span>{' '}
                                                    {pickup.deviceCount ?? 'Not provided'}
                                                </p>

                                                <p className="text-xs text-gray-600">
                                                    <span className="font-semibold">Condition:</span>{' '}
                                                    {pickup.deviceCondition || 'Not provided'}
                                                </p>

                                            </div>

                                        ) : (

                                            <div className="mt-3 space-y-2">

                                                <p className="text-xs text-gray-600">
                                                    <span className="font-semibold">Categories:</span>{' '}
                                                    {pickup.wasteCategories?.join(', ') || 'Not provided'}
                                                </p>

                                                <p className="text-xs text-gray-600">
                                                    <span className="font-semibold">Quantity:</span>{' '}
                                                    {pickup.quantity || 'Not provided'}
                                                </p>

                                                <p className="text-xs text-gray-600">
                                                    <span className="font-semibold">Segregated:</span>{' '}
                                                    {pickup.segregated ? 'Yes' : 'No'}
                                                </p>

                                            </div>

                                        )}

                                    </div>

                                </div>


                                {/* Zone and Payment */}
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                                    <div className="flex items-center gap-2 text-xs text-gray-600">

                                        <FaMapMarkerAlt style={{ color: theme.primary }} />

                                        <span>
                                            Zone: <strong>{pickup.zone || 'Not available'}</strong>
                                        </span>

                                    </div>


                                    <div className="flex items-center gap-2">

                                        <span className="text-xs text-gray-500">
                                            Payment:
                                        </span>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStyle(pickup.paymentStatus)}`}>
                                            {pickup.paymentStatus || 'Unknown'}
                                        </span>

                                    </div>

                                    <div className="mt-5 flex justify-end">
                                        <Link
                                            to={`/collector/pickups/${pickup._id}`}
                                            className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                                            style={{ backgroundColor: theme.primary }}
                                        >
                                            View Details
                                        </Link>
                                    </div>

                                </div>


                                {pickup.notes && (

                                    <div className="mt-4 rounded-lg border border-gray-100 p-3">

                                        <p className="text-xs font-semibold text-gray-700">
                                            Additional Instructions
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-gray-500">
                                            {pickup.notes}
                                        </p>

                                    </div>

                                )}

                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="flex min-h-[300px] flex-col items-center justify-center px-5 py-12 text-center">

                        <div className="flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: theme.background, color: theme.primary }}>
                            <FaClipboardList size={26} />
                        </div>

                        <h3 className="mt-4 text-base font-semibold text-gray-800">
                            {pickups.length === 0 ? 'No Assigned Pickups' : 'No Matching Pickups Found'}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                            {pickups.length === 0 ? 'Pickup requests assigned to your account by the Municipal Admin will appear here.' : 'Try changing your search or filter options.'}
                        </p>

                    </div>

                )}

            </div>

        </div>

    )

}


export default AssignedPickups
