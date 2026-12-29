import React, { useEffect, useState } from 'react'

import {
    FaRecycle,
    FaTruck,
    FaClipboardList,
    FaCheckCircle,
    FaArrowRight,
    FaLaptop,
    FaLayerGroup,
    FaCalendarAlt,
    FaUser,
    FaSpinner
} from 'react-icons/fa'

import { Link } from 'react-router-dom'
import dashboardThemes from '../../Utils/dashboardThemes'
import { partnerDashboardAPI, getPartnerConsignmentsAPI } from '../../Services/allAPI'
import { BsFillInfoCircleFill } from 'react-icons/bs'


function PartnerDashboard() {

    const theme = dashboardThemes.partner

    // Partner details
    const [partner, setPartner] = useState(null)

    // Existing dashboard statistics
    const [statistics, setStatistics] = useState({
        totalMatchingPickups: 0,
        regularWasteRequests: 0,
        ewasteRequests: 0
    })

    // Incoming consignments
    const [consignments, setConsignments] = useState([])

    // Loading and error states
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')


    // Fetch Partner Dashboard and Consignments
    const fetchDashboard = async () => {

        try {

            setIsLoading(true)
            setErrorMessage('')

            const [dashboardResult, consignmentResult] = await Promise.all([partnerDashboardAPI(), getPartnerConsignmentsAPI()])


            // Partner dashboard response
            if (dashboardResult.status === 200 && dashboardResult.data.success) {

                setPartner(dashboardResult.data.partner)

                setStatistics({
                    totalMatchingPickups:
                        dashboardResult.data.statistics?.totalMatchingPickups || 0,

                    regularWasteRequests:
                        dashboardResult.data.statistics?.regularWasteRequests || 0,

                    ewasteRequests:
                        dashboardResult.data.statistics?.ewasteRequests || 0
                })

            }


            // Incoming consignment response
            if (consignmentResult.status === 200 && consignmentResult.data.success) {

                setConsignments(Array.isArray(consignmentResult.data.consignments) ? consignmentResult.data.consignments : [])

            }

        }
        catch (error) {

            console.error('Partner dashboard fetch error:', error)
            setErrorMessage(error.response?.data?.message || 'Unable to load Partner Dashboard')

        }
        finally {

            setIsLoading(false)

        }

    }


    // Fetch data when dashboard loads
    useEffect(() => {

        fetchDashboard()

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


    // Format receipt status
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

    // Show latest five consignments
    const recentConsignments = consignments.slice(0, 5)

    // Summary Cards
    const summaryCards = [
        {
            title: 'Matching Completed Pickups',
            value: statistics.totalMatchingPickups,
            icon: FaClipboardList
        },
        {
            title: 'Regular Waste',
            value: statistics.regularWasteRequests,
            icon: FaRecycle
        },
        {
            title: 'E-Waste',
            value: statistics.ewasteRequests,
            icon: FaLaptop
        }
    ]


    // Quick Actions
    const quickActions = [
        {
            title: 'Incoming Consignments',
            description: 'View waste handovers assigned to your facility',
            icon: FaTruck,
            path: '/partner/consignments'
        },
        {
            title: 'Processing Records',
            description: 'Record waste processing and recovered materials',
            icon: FaClipboardList,
            path: '/partner/processing'
        },
        {
            title: 'Processing History',
            description: 'Review previous processing activities',
            icon: FaCheckCircle,
            path: '/partner/history'
        }
    ]


    // Waste Processing Stages
    const processingStages = [
        'Waste Handover',
        'Receipt Confirmation',
        'Waste Processing',
        'Material Recovery'
    ]


    return (

        <div className="w-full min-w-0 space-y-6">

            {/* Welcome Banner */}

            <div className="overflow-hidden rounded-2xl p-6 text-white md:p-8" style={{ background: `linear-gradient(120deg, ${theme.primary}, ${theme.secondary})` }}>

                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

                    <div className="max-w-2xl">

                        <span className="text-sm font-medium text-white/80">
                            Recycling Partner Workspace
                        </span>

                        <h1 className="mt-2 text-2xl font-bold md:text-3xl">
                            Welcome, {partner?.name || 'Recycling Partner'}!
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-white/85 md:text-base">
                            Manage incoming waste consignments, confirm received
                            materials and monitor recycling and recovery activities
                            through Civycle.
                        </p>

                        <Link
                            to="/partner/consignments"
                            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold shadow-sm transition hover:bg-slate-100"
                            style={{ color: theme.primary }}
                        >
                            View Incoming Consignments
                            <FaArrowRight size={13} />
                        </Link>

                    </div>


                    <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 md:flex">
                        <FaRecycle size={65} className="text-white" />
                    </div>

                </div>

            </div>

            {/* Error Message */}
            {errorMessage && (

                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {errorMessage}
                </div>

            )}

            {/* Summary Cards */}
            <div>

                <div className="mb-4">

                    <h2 className="text-lg font-semibold text-slate-800">
                        Partner Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Summary of your completed waste collections
                    </p>

                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                    {summaryCards.map((card) => {

                        const Icon = card.icon

                        return (

                            <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" >

                                <div className="flex items-center justify-between">

                                    <div>

                                        <p className="text-sm text-slate-500">
                                            {card.title}
                                        </p>

                                        <span className="mt-2 block text-2xl font-bold text-slate-800">
                                            {isLoading ? '...' : card.value}
                                        </span>

                                    </div>


                                    <div className="flex h-11 w-11 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                                        <Icon size={19} />
                                    </div>

                                </div>

                            </div>

                        )

                    })}

                </div>

            </div>


            {/* Recycling Categories */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                <div className="mb-4 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                        <FaLayerGroup size={19} />
                    </div>

                    <div>

                        <h2 className="font-semibold text-slate-800">
                            Recycling Categories
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Waste categories handled by your organization
                        </p>

                    </div>

                </div>

                {partner?.recyclingCategories?.length > 0 ? (

                    <div className="flex flex-wrap gap-3">

                        {partner.recyclingCategories.map((category, index) => (

                            <span
                                key={index}
                                className="rounded-lg px-4 py-2 text-sm font-medium"
                                style={{
                                    backgroundColor: `${theme.primary}12`,
                                    color: theme.primary
                                }}
                            >
                                {category}
                            </span>

                        ))}

                    </div>

                ) : (

                    <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                        No recycling categories assigned. Please contact Admin.
                    </p>

                )}

            </div>

            {/* Incoming Consignments */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                        <h2 className="font-semibold text-slate-800">
                            Incoming Waste Consignments
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Latest waste handovers assigned to your facility
                        </p>

                    </div>

                    <Link
                        to="/partner/consignments"
                        className="inline-flex w-fit items-center gap-2 text-sm font-semibold hover:underline"
                        style={{ color: theme.primary }}
                    >
                        View All
                        <FaArrowRight size={12} />
                    </Link>

                </div>

                {/* Consignment Loading */}
                {isLoading ? (

                    <div className="px-5 py-12 text-center">

                        <FaSpinner className="mx-auto mb-3 animate-spin text-2xl" style={{ color: theme.primary }} />

                        <p className="text-sm text-slate-500">
                            Loading consignments...
                        </p>

                    </div>

                ) : recentConsignments.length > 0 ? (

                    <div className="w-full overflow-x-auto">

                        <table className="w-full min-w-[850px] text-left">

                            <thead className="bg-[#F0F7FA]">

                                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-600">

                                    <th className="px-5 py-4">
                                        Consignment ID
                                    </th>

                                    <th className="px-5 py-4">
                                        Household
                                    </th>

                                    <th className="px-5 py-4">
                                        Waste Category
                                    </th>

                                    <th className="px-5 py-4">
                                        Quantity
                                    </th>

                                    <th className="px-5 py-4">
                                        Handover Date
                                    </th>

                                </tr>

                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {recentConsignments.map((item) => {

                                    const pickup = item.pickupRequest

                                    if (!pickup) return null

                                    const categories = getWasteCategories(pickup)

                                    return (

                                        <tr key={item._id} className="text-sm transition hover:bg-slate-50">

                                            <td className="px-5 py-4 align-middle">

                                                <p className="font-semibold text-slate-700">
                                                    {item._id?.slice(-8).toUpperCase()}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    Request: {pickup._id?.slice(-8).toUpperCase()}
                                                </p>

                                            </td>

                                            <td className="px-5 py-4 align-middle">

                                                <div className="flex items-center gap-2">
                                                    <FaUser className="shrink-0 text-slate-400" />

                                                    <span className="font-medium text-slate-700">
                                                        {pickup.household?.name || 'Not available'}
                                                    </span>
                                                </div>

                                            </td>

                                            <td className="px-5 py-4 align-middle">

                                                <div className="flex flex-wrap gap-1.5">

                                                    {categories.length > 0 ? (

                                                        categories.map(category => (

                                                            <span
                                                                key={category}
                                                                className="rounded-md px-2.5 py-1 text-xs font-medium"
                                                                style={{
                                                                    backgroundColor: `${theme.primary}12`,
                                                                    color: theme.primary
                                                                }}
                                                            >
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

                                            <td className="px-5 py-4 align-middle whitespace-nowrap text-slate-600">
                                                {getQuantity(pickup)}
                                            </td>

                                            <td className="px-5 py-4 align-middle whitespace-nowrap text-slate-600">

                                                <div className="flex items-center gap-2">
                                                    <FaCalendarAlt className="shrink-0 text-slate-400" />

                                                    {formatDate(item.assignedAt || item.createdAt)}
                                                </div>

                                            </td>

                                        </tr>

                                    )

                                })}

                            </tbody>

                        </table>

                    </div>

                ) : (

                    <div className="px-5 py-12 text-center">

                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: `${theme.primary}12`, color: theme.primary }}>
                            <FaTruck size={25} />
                        </div>

                        <h3 className="font-semibold text-slate-700">
                            No Incoming Consignments
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            Consignments assigned to your recycling facility
                            will appear here for receipt verification.
                        </p>

                    </div>

                )}

            </div>

            {/* Processing Overview */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-6">

                    <h2 className="font-semibold text-slate-800">
                        Waste Processing Workflow
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Main stages involved in handling collected waste
                    </p>

                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    {processingStages.map((stage, index) => (

                        <div key={stage} className="relative rounded-xl border border-slate-200 p-5 text-center">

                            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                                {index + 1}
                            </div>

                            <h3 className="text-sm font-semibold text-slate-700">
                                {stage}
                            </h3>

                        </div>

                    ))}

                </div>

            </div>

            {/* Quick Actions */}
            <div>

                <div className="mb-4">

                    <h2 className="text-lg font-semibold text-slate-800">
                        Quick Access
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Navigate to your partner management sections
                    </p>

                </div>


                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                    {quickActions.map((action) => {

                        const Icon = action.icon

                        return (

                            <Link
                                key={action.title}
                                to={action.path}
                                className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                                    <Icon size={19} />
                                </div>

                                <div className="min-w-0 flex-1">

                                    <h3 className="text-sm font-semibold text-slate-800">
                                        {action.title}
                                    </h3>

                                    <p className="mt-1 text-sm leading-5 text-slate-500">
                                        {action.description}
                                    </p>

                                    <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold" style={{ color: theme.primary }}>
                                        Open Section

                                        <FaArrowRight
                                            size={10}
                                            className="transition group-hover:translate-x-1"
                                        />
                                    </span>

                                </div>

                            </Link>

                        )

                    })}

                </div>

            </div>


            {/* Partner Guidelines */}
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-5 md:p-6">

                <div className="flex items-start gap-3">

                    <BsFillInfoCircleFill className="mt-0.5 shrink-0 text-sky-600" size={19} />

                    <div>

                        <h2 className="font-semibold text-sky-900">
                            Recycling Partner Guidelines
                        </h2>

                        <ul className="mt-3 space-y-2 text-sm leading-6 text-sky-800">
                            <li>• Accept waste only through authorized Civycle handovers.</li>
                            <li>• Verify the waste category and measured quantity before confirming receipt.</li>
                            <li>• Maintain accurate records of waste processing and recovered materials.</li>
                            <li>• Ensure hazardous and electronic waste are handled through appropriate processes.</li>
                            <li>• Maintain proper recycling and processing records.</li>
                        </ul>

                    </div>

                </div>

            </div>

        </div>

    )

}

export default PartnerDashboard
