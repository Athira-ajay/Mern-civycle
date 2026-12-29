import React, { useEffect, useState } from 'react'

import {
    FaHistory,
    FaClipboardList,
    FaCheckCircle,
    FaClock,
    FaHourglassHalf,
    FaSearch,
    FaFilter,
    FaRecycle,
    FaArrowRight,
    FaInbox,
    FaSpinner,
    FaEye,
    FaTimes,
    FaWeightHanging,
    FaLeaf
} from 'react-icons/fa'

import { toast, ToastContainer } from 'react-toastify'

import dashboardThemes from '../../Utils/dashboardThemes'

import { getPartnerProcessingRecordsAPI } from '../../Services/allAPI'


const ProcessingHistory = () => {

    const theme = dashboardThemes.partner

    const [processingRecords, setProcessingRecords] = useState([])
    const [loading, setLoading] = useState(true)

    // Search and filters
    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')

    // Selected record for viewing details
    const [selectedRecord, setSelectedRecord] = useState(null)


    // Fetch processing history
    const fetchProcessingHistory = async () => {

        try {

            setLoading(true)

            const response = await getPartnerProcessingRecordsAPI()

            if (response.status === 200) {

                setProcessingRecords(Array.isArray(response.data.processingRecords) ? response.data.processingRecords : [])

            }

        }
        catch (error) {

            console.error('Processing history error:', error)
            toast.error(error.response?.data?.message || 'Failed to load processing history')

        }
        finally {

            setLoading(false)

        }

    }


    useEffect(() => {
        fetchProcessingHistory()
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


    // Format text
    const formatText = (value) => {

        if (!value) return 'Not available'
        return value.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

    }


    // Status badge
    const getStatusStyle = (status) => {

        const styles = {
            pending: 'bg-amber-100 text-amber-700',
            'in-progress': 'bg-blue-100 text-blue-700',
            completed: 'bg-green-100 text-green-700'
        }

        return styles[status] || 'bg-gray-100 text-gray-600'

    }


    // Search and filter records
    const filteredRecords = processingRecords.filter(record => {

        const processingId = record._id?.toLowerCase() || ''

        const consignmentId = record.consignment?._id?.toLowerCase() || ''

        const category = record.wasteCategory || ''

        const searchValue = search.toLowerCase()

        const matchesSearch = processingId.includes(searchValue) || consignmentId.includes(searchValue)

        const matchesCategory = categoryFilter === 'all' || category === categoryFilter

        const matchesStatus = statusFilter === 'all' || record.status === statusFilter

        return matchesSearch && matchesCategory && matchesStatus

    })


    // Get available categories
    const categories = [...new Set(processingRecords.map(record => record.wasteCategory).filter(Boolean))]

    // Summary values
    const totalRecords = processingRecords.length

    const completedRecords = processingRecords.filter(record => record.status === 'completed').length

    const inProgressRecords = processingRecords.filter(record => record.status === 'in-progress').length

    const pendingRecords = processingRecords.filter(record => record.status === 'pending').length


    // Summary cards
    const summaryCards = [
        {
            title: 'Total Activities',
            value: totalRecords,
            icon: <FaHistory />,
            color: '#276B91'
        },
        {
            title: 'Completed',
            value: completedRecords,
            icon: <FaCheckCircle />,
            color: '#279B78'
        },
        {
            title: 'In Progress',
            value: inProgressRecords,
            icon: <FaClock />,
            color: '#D99A36'
        },
        {
            title: 'Pending',
            value: pendingRecords,
            icon: <FaHourglassHalf />,
            color: '#8493A6'
        }
    ]


    return (

        <div className="space-y-7">

            {/* Page Heading */}
            <div>
                <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl text-xl" style={{ backgroundColor: `${theme.accent}55`, color: theme.primary }}>
                        <FaHistory />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">
                            Processing History
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Review and monitor the history of waste processing activities.
                        </p>
                    </div>

                </div>
            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {summaryCards.map((card, index) => (

                    <div key={index} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm" >

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    {card.title}
                                </p>

                                <h2 className="mt-3 text-3xl font-bold text-slate-800">
                                    {loading ? '...' : card.value}
                                </h2>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl text-xl" style={{ backgroundColor: `${card.color}15`, color: card.color }}>
                                {card.icon}
                            </div>

                        </div>

                    </div>

                ))}

            </div>


            {/* History Records */}
            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">

                {/* Section Heading */}
                <div className="border-b border-slate-100 p-5 md:p-6">

                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Processing Activity History
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                View previously recorded processing activities and their status.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 text-sm font-medium" style={{ color: theme.primary }}>
                            <FaHistory />
                            Activity Records
                        </div>

                    </div>

                </div>


                {/* Search and Filters */}
                <div className="flex flex-col gap-4 p-5 md:p-6 lg:flex-row lg:items-center">

                    <div className="relative flex-1">

                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search by Processing ID or Consignment ID"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#409FC1]"
                        />

                    </div>


                    <div className="flex flex-col gap-3 sm:flex-row">

                        <div className="relative">

                            <FaFilter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm text-slate-600 outline-none focus:border-[#409FC1] sm:w-48"
                            >
                                <option value="all">All Categories</option>

                                {categories.map(category => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}

                            </select>

                        </div>


                        <div className="relative">

                            <FaFilter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm text-slate-600 outline-none focus:border-[#409FC1] sm:w-48"
                            >
                                <option value="all">All Statuses</option>
                                <option value="completed">Completed</option>
                                <option value="in-progress">In Progress</option>
                                <option value="pending">Pending</option>
                            </select>

                        </div>

                    </div>

                </div>


                {/* Record Count */}
                <div className="border-y border-slate-100 px-5 py-3">
                    <p className="text-sm text-slate-500">
                        Showing {filteredRecords.length} of {processingRecords.length} processing activities
                    </p>
                </div>


                {/* History Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1150px] text-left">

                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50">

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Processing ID
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Consignment ID
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Waste Category
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Input Weight
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Processing Method
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Processing Date
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Status
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Action
                                </th>

                            </tr>
                        </thead>


                        <tbody className="divide-y divide-slate-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="8" className="py-16 text-center">

                                        <FaSpinner className="mx-auto mb-3 animate-spin text-2xl" style={{ color: theme.primary }} />

                                        <p className="text-sm text-slate-500">
                                            Loading processing history...
                                        </p>

                                    </td>
                                </tr>

                            ) : filteredRecords.length > 0 ? (

                                filteredRecords.map(record => (

                                    <tr key={record._id} className="text-sm transition hover:bg-[#F8FBFC]">

                                        <td className="px-5 py-5 font-semibold text-slate-700">
                                            {record._id?.slice(-8).toUpperCase()}
                                        </td>

                                        <td className="px-5 py-5 font-medium text-slate-600">
                                            {record.consignment?._id?.slice(-8).toUpperCase() || 'Not available'}
                                        </td>

                                        <td className="px-5 py-5 text-slate-600">
                                            {record.wasteCategory}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-5 text-slate-600">
                                            {Number(record.inputWeight || 0).toFixed(2)} kg
                                        </td>

                                        <td className="px-5 py-5 text-slate-600">
                                            {formatText(record.processingMethod)}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-5 text-slate-600">
                                            {formatDate(record.processingDate)}
                                        </td>

                                        <td className="px-5 py-5">

                                            <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(record.status)}`}>
                                                {formatText(record.status)}
                                            </span>

                                        </td>

                                        <td className="px-5 py-5">

                                            <button
                                                type="button"
                                                onClick={() => setSelectedRecord(record)}
                                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                                                style={{ backgroundColor: theme.primary }}
                                            >
                                                <FaEye />
                                            </button>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16">

                                        <div className="flex flex-col items-center justify-center text-center">

                                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full text-2xl" style={{ backgroundColor: `${theme.accent}45`, color: theme.primary }} >
                                                <FaInbox />
                                            </div>

                                            <h3 className="text-base font-semibold text-slate-700">
                                                No Processing History Available
                                            </h3>

                                            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                                                Processing activities will appear here once records are created.
                                            </p>

                                        </div>

                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>


            {/* Processing Timeline */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-6">
                    <h2 className="text-lg font-bold text-slate-800">
                        Processing Activity Timeline
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Understand the different stages involved in waste processing.
                    </p>
                </div>


                <div className="grid grid-cols-1 gap-5 md:grid-cols-4">

                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: `${theme.accent}55`, color: theme.primary }}>
                            <FaClipboardList />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-700">
                                Record Created
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Processing activity is registered with its related consignment.
                            </p>
                        </div>
                    </div>


                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                            <FaHourglassHalf />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-700">
                                Processing Started
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Waste undergoes the selected recycling or treatment method.
                            </p>
                        </div>
                    </div>


                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-lg text-sky-600">
                            <FaRecycle />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-700">
                                Material Recovery
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Reusable and recyclable materials are identified and recovered.
                            </p>
                        </div>
                    </div>


                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
                            <FaCheckCircle />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-700">
                                Processing Completed
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Processing activity is marked as completed after verification.
                            </p>
                        </div>
                    </div>

                </div>

            </div>


            {/* Information Panel */}
            <div className="flex items-start gap-4 rounded-2xl border p-5" style={{ backgroundColor: `${theme.accent}20`, borderColor: `${theme.secondary}45` }}>

                <FaArrowRight className="mt-1 shrink-0 text-lg" style={{ color: theme.primary }} />

                <div>
                    <h3 className="text-sm font-semibold" style={{ color: theme.primary }}>
                        Processing History Guidelines
                    </h3>

                    <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
                        <li>Maintain accurate processing records for every received consignment.</li>
                        <li>Record the correct processing date and waste quantity.</li>
                        <li>Keep processing status updated throughout the recycling process.</li>
                        <li>Ensure processing details correspond to the correct consignment.</li>
                    </ul>
                </div>

            </div>


            {/* View Processing Details Modal */}
            {selectedRecord && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-slate-100 p-5">

                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    Processing Details
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Record ID: {selectedRecord._id?.slice(-8).toUpperCase()}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedRecord(null)}
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <div className="space-y-5 p-5">

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div className="rounded-lg bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Consignment ID</p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {selectedRecord.consignment?._id?.slice(-8).toUpperCase() || 'Not available'}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Waste Category</p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {selectedRecord.wasteCategory}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Input Weight</p>
                                    <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                                        <FaWeightHanging />
                                        {Number(selectedRecord.inputWeight || 0).toFixed(2)} kg
                                    </p>
                                </div>

                                <div className="rounded-lg bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Processing Method</p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {formatText(selectedRecord.processingMethod)}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Processing Date</p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {formatDate(selectedRecord.processingDate)}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Current Status</p>
                                    <span className={`mt-2 inline-flex rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(selectedRecord.status)}`}>
                                        {formatText(selectedRecord.status)}
                                    </span>
                                </div>

                            </div>


                            {/* Recovered Materials */}
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                                    <FaLeaf style={{ color: theme.primary }} />
                                    Recovered Materials
                                </h3>

                                {selectedRecord.recoveredMaterials?.length > 0 ? (

                                    <div className="overflow-x-auto rounded-lg border border-slate-100">

                                        <table className="w-full text-left text-sm">

                                            <thead className="bg-slate-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-slate-500">Material</th>
                                                    <th className="px-4 py-3 text-slate-500">Quantity</th>
                                                    <th className="px-4 py-3 text-slate-500">Unit</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-slate-100">

                                                {selectedRecord.recoveredMaterials.map((material, index) => (

                                                    <tr key={index}>
                                                        <td className="px-4 py-3 text-slate-700">
                                                            {material.materialName}
                                                        </td>

                                                        <td className="px-4 py-3 text-slate-700">
                                                            {material.quantity}
                                                        </td>

                                                        <td className="px-4 py-3 text-slate-700">
                                                            {material.unit}
                                                        </td>
                                                    </tr>

                                                ))}

                                            </tbody>

                                        </table>

                                    </div>

                                ) : (

                                    <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                                        No recovered materials recorded.
                                    </p>

                                )}

                            </div>


                            {/* Processing Notes */}
                            <div>
                                <h3 className="mb-2 font-semibold text-slate-800">
                                    Processing Notes
                                </h3>

                                <p className="rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                                    {selectedRecord.processingNotes || 'No processing notes available.'}
                                </p>
                            </div>

                        </div>


                        <div className="flex justify-end border-t border-slate-100 p-5">

                            <button
                                type="button"
                                onClick={() => setSelectedRecord(null)}
                                className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
                                style={{ backgroundColor: theme.primary }}
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )

}

export default ProcessingHistory
