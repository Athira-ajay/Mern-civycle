import React, { useEffect, useState } from 'react'
import {
    FaRecycle,
    FaLaptop,
    FaSearch,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaHistory,
    FaLeaf,
    FaBoxOpen,
    FaExclamationCircle,
    FaTruck,
    FaArrowRight
} from 'react-icons/fa'

import { getWasteDisposalHistoryAPI } from '../../Services/allAPI'
import dashboardThemes from '../../Utils/dashboardThemes'

function WasteDisposalHistory() {

    const theme = dashboardThemes.household

    const [collections, setCollections] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')

    const [searchTerm, setSearchTerm] = useState('')
    const [selectedType, setSelectedType] = useState('all')


    // Fetch completed collection history
    const fetchWasteDisposalHistory = async () => {

        try {

            setIsLoading(true)
            setErrorMessage('')

            const result = await getWasteDisposalHistoryAPI()

            if (result.status === 200) {

                setCollections(result.data.history || [])

            }

        }
        catch (error) {

            console.log(error)
            setErrorMessage(error.response?.data?.message || 'Unable to load waste disposal history.')

        }
        finally {

            setIsLoading(false)

        }

    }


    useEffect(() => {

        fetchWasteDisposalHistory()

    }, [])


    // Format date
    const formatDate = (date) => {

        if (!date) return 'Not available'

        const formattedDate = new Date(date)

        if (isNaN(formattedDate.getTime())) {
            return 'Not available'
        }

        return formattedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })

    }


    // Filter collections
    const filteredCollections = collections.filter((item) => {

        const requestType = item.requestType || 'regular'
        const matchesType = selectedType === 'all' || requestType === selectedType
        const address = item.address || {}

        const categories = [...(item.wasteCategories || []), ...(item.deviceCategories || [])].join(' ')

        const searchableText = [
            requestType,
            categories,
            address.addressLine,
            address.city,
            address.district,
            item.zone,
            item.notes
        ].filter(Boolean).join(' ').toLowerCase()

        const matchesSearch = searchableText.includes(
            searchTerm.toLowerCase()
        )

        return matchesType && matchesSearch

    })


    // Collection statistics
    const totalCollections = collections.length

    const regularCollections = collections.filter(
        (item) => item.requestType === 'regular').length

    const ewasteCollections = collections.filter(
        (item) => item.requestType === 'ewaste').length


    return (

        <div className="space-y-7">


            {/* Page Heading */}
            <div>

                <div className="mb-2 flex items-center gap-2 text-sm font-medium" style={{ color: theme.primary }}>
                    <FaTruck />
                    <span>Household Services</span>
                    <FaArrowRight className="text-xs" />
                    <span>Track Collection</span>
                </div>

                <h1 className="text-2xl font-bold text-slate-800">
                    Waste Disposal History
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    View your previously completed regular waste and
                    e-waste collections.
                </p>

            </div>


            {/* Statistics */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-slate-500">
                                Total Collections
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-slate-800">
                                {isLoading ? '—' : totalCollections}
                            </h2>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                            <FaHistory size={21} />
                        </div>

                    </div>

                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-slate-500">
                                Regular Waste Collections
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-slate-800">
                                {isLoading ? '—' : regularCollections}
                            </h2>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <FaRecycle size={21} />
                        </div>

                    </div>

                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-slate-500">
                                E-Waste Collections
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-slate-800">
                                {isLoading ? '—' : ewasteCollections}
                            </h2>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
                            <FaLaptop size={21} />
                        </div>

                    </div>

                </div>

            </div>

            {/* History Section */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Completed Collections
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Your actual completed waste disposal records.
                        </p>
                    </div>

                    <span className="w-fit rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                        {filteredCollections.length} Records
                    </span>

                </div>

                {/* Search and Filter */}
                <div className="mt-6 flex flex-col gap-3 md:flex-row">

                    <div className="relative flex-1">

                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search by category, address or zone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                        />

                    </div>


                    <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-600"
                    >

                        <option value="all">
                            All Collections
                        </option>

                        <option value="regular">
                            Regular Waste
                        </option>

                        <option value="ewaste">
                            E-Waste
                        </option>

                    </select>

                </div>

                {/* Loading State */}
                {isLoading && (

                    <div className="py-16 text-center">

                        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-teal-100 border-t-teal-700"></div>

                        <p className="mt-4 text-sm text-slate-500">
                            Loading your disposal history...
                        </p>

                    </div>

                )}

                {/* Error State */}
                {!isLoading && errorMessage && (

                    <div className="py-12 text-center">

                        <FaExclamationCircle className="mx-auto text-3xl text-red-500" />

                        <p className="mt-3 text-sm text-red-600">
                            {errorMessage}
                        </p>

                        <button onClick={fetchWasteDisposalHistory} className="mt-5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800">
                            Try Again
                        </button>

                    </div>

                )}

                {/* Empty State */}
                {!isLoading && !errorMessage && filteredCollections.length === 0 && (

                    <div className="py-16 text-center">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700">

                            <FaBoxOpen size={27} />

                        </div>

                        <h3 className="mt-5 text-lg font-semibold text-slate-800">
                            {collections.length === 0
                                ? 'No Disposal History Yet'
                                : 'No Matching Collections'}
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">

                            {collections.length === 0
                                ? 'Your completed waste collections will appear here once your pickup requests are marked as completed.'
                                : 'Try changing your search term or collection type filter.'}

                        </p>

                    </div>

                )}

                {/* Collection Records */}
                {!isLoading && !errorMessage && filteredCollections.length > 0 && (

                    <div className="mt-6 space-y-4">

                        {filteredCollections.map((item) => {

                            const isEwaste = item.requestType === 'ewaste'
                            const address = item.address || {}
                            const categories = isEwaste ? item.deviceCategories || [] : item.wasteCategories || []

                            return (

                                <div key={item._id} className="rounded-2xl border border-slate-100 p-5 transition hover:border-teal-200 hover:shadow-sm">

                                    {/* Record Header */}
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                                        <div className="flex items-start gap-3">

                                            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${isEwaste ? 'bg-lime-50 text-lime-700' : 'bg-teal-50 text-teal-700'}`}>

                                                {isEwaste ? <FaLaptop size={21} /> : <FaRecycle size={21} />}

                                            </div>

                                            <div>

                                                <h3 className="font-bold text-slate-800">
                                                    {isEwaste ? 'E-Waste Collection' : 'Regular Waste Collection'}
                                                </h3>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    Request ID: {item._id}
                                                </p>

                                            </div>

                                        </div>


                                        <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                            Completed
                                        </span>

                                    </div>

                                    {/* Collection Details */}
                                    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">

                                        <div>

                                            <p className="flex items-center gap-2 text-xs text-slate-400">
                                                <FaCalendarAlt />
                                                Pickup Date
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-slate-700">
                                                {formatDate(item.pickupDate)}
                                            </p>

                                        </div>

                                        <div>

                                            <p className="flex items-center gap-2 text-xs text-slate-400">
                                                <FaCalendarAlt />
                                                Last Updated
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-slate-700">
                                                {formatDate(item.updatedAt)}
                                            </p>

                                        </div>

                                        <div>

                                            <p className="flex items-center gap-2 text-xs text-slate-400">
                                                <FaMapMarkerAlt />
                                                Municipal Zone
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-slate-700">
                                                {item.zone || 'Not available'}
                                            </p>

                                        </div>

                                        <div className="sm:col-span-2 lg:col-span-3">

                                            <p className="text-xs text-slate-400">
                                                {isEwaste ? 'Device Categories' : 'Waste Categories'}
                                            </p>

                                            <div className="mt-2 flex flex-wrap gap-2">

                                                {categories.length > 0 ? (

                                                    categories.map((category, index) => (

                                                        <span key={`${item._id}-${index}`} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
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

                                            <p className="flex items-center gap-2 text-xs text-slate-400">
                                                <FaBoxOpen />
                                                {isEwaste ? 'Number of Devices' : 'Waste Quantity'}
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-slate-700">

                                                {isEwaste ? item.deviceCount ?? 'Not available' : item.quantity || 'Not available'}

                                            </p>

                                        </div>

                                        {isEwaste && item.deviceCondition && (

                                            <div>

                                                <p className="text-xs text-slate-400">
                                                    Device Condition
                                                </p>

                                                <p className="mt-2 text-sm font-semibold text-slate-700">
                                                    {item.deviceCondition}
                                                </p>

                                            </div>

                                        )}

                                        <div className="sm:col-span-2 lg:col-span-3">

                                            <p className="flex items-center gap-2 text-xs text-slate-400">
                                                <FaMapMarkerAlt />
                                                Pickup Address
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-slate-700">

                                                {[
                                                    address.addressLine,
                                                    address.city,
                                                    address.district,
                                                    address.state,
                                                    address.pincode
                                                ].filter(Boolean).join(', ') || 'Address not available'}

                                            </p>

                                        </div>

                                        {item.notes && (

                                            <div className="sm:col-span-2 lg:col-span-3">

                                                <p className="flex items-center gap-2 text-xs text-slate-400">
                                                    <FaLeaf />
                                                    Additional Instructions
                                                </p>

                                                <p className="mt-2 text-sm text-slate-600">
                                                    {item.notes}
                                                </p>

                                            </div>

                                        )}

                                    </div>

                                </div>

                            )

                        })}

                    </div>

                )}

            </div>

        </div>

    )

}

export default WasteDisposalHistory
