import React, { useEffect, useState } from 'react'
import {
    FaTruck,
    FaClipboardList,
    FaCheckCircle,
    FaClock,
    FaMapMarkerAlt,
    FaCalendarAlt,
    FaArrowRight,
    FaRecycle,
    FaExclamationCircle,
    FaMapMarkedAlt,
} from 'react-icons/fa'

import { Link } from 'react-router-dom'
import dashboardThemes from '../../Utils/dashboardThemes'
import { collectorDashboardAPI } from '../../Services/allAPI'
import { toast, ToastContainer } from 'react-toastify'


function CollectorDashboard() {

    const theme = dashboardThemes.collector

    const [collector, setCollector] = useState(null)

    const [zoneDetails, setZoneDetails] = useState(null)

    const [statistics, setStatistics] = useState({
        totalAssigned: 0,
        pendingCollections: 0,
        completedCollections: 0
    })

    const [recentPickups, setRecentPickups] = useState([])
    const [upcomingPickups, setUpcomingPickups] = useState([])

    const [loading, setLoading] = useState(true)

    // Get response data
    const getResponseData = (response) => {
        return response?.data?.data || response?.data || response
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

    // Format time slot
    const formatTime = (time) => {
        return time || 'Not specified'
    }

    // Fetch Collector Dashboard
    const fetchDashboard = async () => {

        try {

            setLoading(true)
            const response = await collectorDashboardAPI()
            const result = getResponseData(response)

            console.log('Collector:', result.collector)
            console.log('Zone Details:', result.zoneDetails)
            
            if (result?.success) {

                setCollector(result.collector)
                setZoneDetails(result.zoneDetails || null)
                setStatistics(result.statistics || {
                    totalAssigned: 0,
                    pendingCollections: 0,
                    completedCollections: 0
                })

                setRecentPickups(result.recentPickups || [])
                setUpcomingPickups(result.upcomingPickups || [])

            }
            else {

                toast.error(result?.message || 'Unable to load collector dashboard')

            }

        }
        catch (error) {

            console.error('Collector dashboard error:', error)
            toast.error(error?.response?.data?.message || 'Unable to load collector dashboard')

        }
        finally {
            setLoading(false)
        }

    }

    // Load dashboard when page opens
    useEffect(() => {
        fetchDashboard()
    }, [])

    // Dashboard Statistics
    const stats = [

        {
            title: 'Assigned Pickups',
            value: statistics.totalAssigned,
            icon: FaClipboardList,
            description: 'Collection tasks assigned to you'
        },

        {
            title: 'Pending Collections',
            value: statistics.pendingCollections,
            icon: FaClock,
            description: 'Pickups awaiting collection'
        },

        {
            title: 'Completed Collections',
            value: statistics.completedCollections,
            icon: FaCheckCircle,
            description: 'Successfully completed pickups'
        },

        {
            title: 'Total Waste Collected',
            value: '—',
            icon: FaRecycle,
            description: 'Recorded collected waste weight'
        }

    ]

    // Quick Actions
    const quickActions = [

        {
            title: 'Assigned Pickups',
            description: 'View and manage your assigned collection tasks.',
            icon: FaClipboardList,
            path: '/collector/pickups'
        },

        {
            title: 'Collection History',
            description: 'Review your previously completed collections.',
            icon: FaCheckCircle,
            path: '/collector/history'
        },

        {
            title: 'My Profile',
            description: 'View and manage your collector profile.',
            icon: FaTruck,
            path: '/collector/profile'
        }

    ]


    return (

        <div className="space-y-6">

            <ToastContainer position="top-right" autoClose={2500} />

            {/* Page Heading */}
            <div>

                <h1 className="text-2xl font-bold text-gray-800">
                    Collector Dashboard
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage your assigned pickups and municipal waste collection activities.
                </p>

            </div>


            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl p-6 text-white md:p-8" style={{ backgroundColor: theme.primary }}>

                <div className="relative z-10 max-w-2xl">

                    <span className="text-sm font-medium text-white/75">
                        WASTE COLLECTION OPERATIONS
                    </span>

                    <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                        Welcome, {collector?.name || 'Collector'} !
                    </h2>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
                        Stay organized, manage your assigned pickup tasks and maintain
                        accurate collection records through Civycle.
                    </p>

                    <Link
                        to="/collector/pickups"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold transition hover:bg-gray-100"
                        style={{ color: theme.primary }}
                    >
                        View Assigned Pickups
                        <FaArrowRight size={13} />
                    </Link>

                </div>

                <div className="absolute -right-10 -top-12 h-64 w-64 rounded-full border-[35px] border-white/10" />

                <div className="absolute -bottom-24 right-24 h-52 w-52 rounded-full border-[25px] border-white/10" />

                <FaTruck className="absolute bottom-6 right-8 hidden text-7xl text-white/15 md:block" />

            </div>


            {/* Statistics */}
            <div>

                <div className="mb-4">

                    <h2 className="text-lg font-bold text-gray-800">
                        Collection Overview
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Your pickup and collection statistics
                    </p>

                </div>


                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    {stats.map((item, index) => {

                        const Icon = item.icon

                        return (

                            <div key={index} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                                <div className="flex items-center justify-between">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                                        <Icon size={21} />
                                    </div>

                                    <span className="text-2xl font-bold text-gray-800">
                                        {loading ? '—' : item.value}
                                    </span>

                                </div>

                                <h3 className="mt-4 text-sm font-semibold text-gray-800">
                                    {item.title}
                                </h3>

                                <p className="mt-1 text-xs leading-5 text-gray-500">
                                    {item.description}
                                </p>

                            </div>

                        )

                    })}

                </div>

            </div>


            {/* Main Dashboard Content */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">


                {/* Assigned Pickups */}
                <div className="rounded-2xl bg-white p-6 shadow-sm">

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <div>

                            <h2 className="text-lg font-bold text-gray-800">
                                Assigned Pickups
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Your collection tasks and their current status
                            </p>

                        </div>

                        <Link
                            to="/collector/pickups"
                            className="flex items-center gap-2 text-sm font-semibold"
                            style={{ color: theme.primary }}
                        >
                            View All
                            <FaArrowRight size={12} />
                        </Link>

                    </div>


                    {loading ? (

                        <div className="flex min-h-[250px] items-center justify-center text-sm text-gray-500">
                            Loading pickup requests...
                        </div>

                    ) : recentPickups.length > 0 ? (

                        <div className="mt-5 space-y-4">

                            {recentPickups.map(request => (

                                <div key={request._id} className="rounded-xl border border-gray-100 p-4 transition hover:bg-gray-50">

                                    <div className="flex flex-wrap items-start justify-between gap-3">

                                        <div>

                                            <h3 className="font-semibold text-gray-800">
                                                {request.requestType === 'ewaste' ? 'E-Waste Collection' : 'Regular Waste Collection'}
                                            </h3>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {request.household?.name || 'Household'}
                                            </p>

                                        </div>


                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${request.status === 'completed' ? 'bg-green-100 text-green-700' : request.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                                            {request.status}
                                        </span>

                                    </div>


                                    <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-gray-500 sm:grid-cols-2">

                                        <p className="flex items-center gap-2">
                                            <FaCalendarAlt style={{ color: theme.primary }} />
                                            {formatDate(request.pickupDate)}
                                        </p>

                                        <p className="flex items-center gap-2">
                                            <FaClock style={{ color: theme.primary }} />
                                            {formatTime(request.timeSlot)}
                                        </p>

                                        <p className="flex items-center gap-2 sm:col-span-2">
                                            <FaMapMarkerAlt style={{ color: theme.primary }} />
                                            {request.address?.addressLine || 'Address not available'},
                                            {' '}{request.address?.city || ''}
                                        </p>

                                    </div>

                                </div>

                            ))}

                        </div>

                    ) : (

                        <div className="flex min-h-[250px] flex-col items-center justify-center py-8 text-center">

                            <div className="flex h-20 w-20 items-center justify-center rounded-full" style={{ backgroundColor: theme.background }}>
                                <FaClipboardList className="text-3xl" style={{ color: theme.primary }} />
                            </div>

                            <h3 className="mt-5 text-base font-semibold text-gray-800">
                                No Pickup Tasks to Display
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                                Assigned collection requests will appear here once they are
                                allocated by the Municipal Admin.
                            </p>

                        </div>

                    )}

                </div>


                {/* Collection Schedule */}
                <div className="rounded-2xl bg-white p-6 shadow-sm">

                    <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                            <FaCalendarAlt size={19} />
                        </div>

                        <div>

                            <h2 className="text-lg font-bold text-gray-800">
                                Collection Schedule
                            </h2>

                            <p className="text-xs text-gray-500">
                                Your upcoming collection tasks
                            </p>

                        </div>

                    </div>


                    {loading ? (

                        <div className="mt-6 flex min-h-[180px] items-center justify-center text-sm text-gray-500">
                            Loading schedule...
                        </div>

                    ) : upcomingPickups.length > 0 ? (

                        <div className="mt-5 space-y-3">

                            {upcomingPickups.map(request => (

                                <div key={request._id} className="rounded-xl border border-gray-100 p-4">

                                    <h3 className="text-sm font-semibold text-gray-800">
                                        {request.requestType === 'ewaste' ? 'E-Waste Pickup' : 'Regular Pickup'}
                                    </h3>

                                    <p className="mt-2 text-xs text-gray-500">
                                        {formatDate(request.pickupDate)}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {formatTime(request.timeSlot)}
                                    </p>

                                    <p className="mt-2 text-xs text-gray-500">
                                        {request.address?.city || 'Location not available'}
                                    </p>

                                </div>

                            ))}

                        </div>

                    ) : (

                        <div className="mt-6 flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 px-4 py-6 text-center">

                            <FaClock className="text-3xl text-gray-300" />

                            <h3 className="mt-3 text-sm font-semibold text-gray-700">
                                Schedule Not Available
                            </h3>

                            <p className="mt-2 max-w-xs text-xs leading-5 text-gray-500">
                                Your collection schedule will be displayed here after pickup
                                assignments are made.
                            </p>

                        </div>

                    )}


                    <div className="mt-5 flex items-start gap-3 rounded-xl p-4" style={{ backgroundColor: theme.background }}>

                        <FaMapMarkerAlt className="mt-0.5 shrink-0" style={{ color: theme.primary }} />

                        <p className="text-xs leading-5 text-gray-600">
                            Check the assigned household address and collection time before
                            starting each pickup.
                        </p>

                    </div>

                </div>

            </div>


            {/* Zone & Route Overview */}
            <div className="rounded-2xl bg-white p-5 shadow-sm md:p-6">

                <div className="flex flex-wrap items-center justify-between gap-3">

                    <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                            <FaMapMarkedAlt size={21} />
                        </div>

                        <div>

                            <h2 className="text-lg font-bold text-gray-800">
                                Zone & Route Overview
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                View your allocated collection zone and route information.
                            </p>

                        </div>

                    </div>


                    <span className="rounded-full px-4 py-2 text-xs font-semibold" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        Collection Area
                    </span>

                </div>


                <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.5fr)]">

                    {/* Assigned Zone */}
                    <div className="rounded-xl border border-gray-100 p-5">

                        <div className="flex items-center gap-2">

                            <FaMapMarkerAlt className="text-lg" style={{ color: theme.primary }} />

                            <h3 className="text-sm font-bold text-gray-800">
                                Assigned Collection Zone
                            </h3>

                        </div>

                        <div className="mt-5 flex min-h-[180px] flex-col items-center justify-center rounded-xl bg-gray-50 px-4 py-6 text-center">

                            <div className="flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: theme.background, color: theme.primary }} >
                                <FaMapMarkerAlt size={24} />
                            </div>

                            <h4 className="mt-4 text-base font-semibold text-gray-800">
                                {collector?.zone || 'Zone Not Assigned'}
                            </h4>

                            <p className="mt-2 max-w-xs text-xs leading-5 text-gray-500">
                                Your allocated municipal collection zone.
                            </p>

                        </div>

                        <div className="mt-4 flex items-start gap-2 rounded-lg p-3" style={{ backgroundColor: theme.background }}>

                            <FaTruck className="mt-0.5 shrink-0" style={{ color: theme.primary }} />

                            <p className="text-xs leading-5 text-gray-600">
                                Availability: {collector?.availability || 'Not available'}
                            </p>

                        </div>

                    </div>


                    {/* Route Coverage Area */}
                    <div className="rounded-xl border border-gray-100 p-5">

                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <div className="flex items-center gap-2">

                                <FaMapMarkerAlt className="text-lg" style={{ color: theme.primary }} />

                                <h3 className="text-sm font-bold text-gray-800">
                                    Route Coverage Area
                                </h3>

                            </div>

                            <span className="rounded-full px-3 py-1.5 text-xs font-semibold" style={{ backgroundColor: theme.background, color: theme.primary }}>
                                Assigned Territory
                            </span>

                        </div>

                        {zoneDetails ? (

                            <div className="mt-4 space-y-4">

                                {/* Covered Area */}
                                <div className="rounded-xl p-5" style={{ backgroundColor: theme.background }}>

                                    <div className="flex items-center gap-2">

                                        <FaMapMarkedAlt style={{ color: theme.primary }} />

                                        <h4 className="text-sm font-bold text-gray-800">
                                            Areas Covered
                                        </h4>

                                    </div>

                                    <p className="mt-3 text-base font-semibold text-gray-800">
                                        {zoneDetails.area || 'Area details not available'}
                                    </p>

                                    <p className="mt-2 text-xs leading-5 text-gray-500">
                                        These are the localities included in your assigned
                                        municipal collection territory.
                                    </p>

                                </div>

                                {/* Collection Days */}
                                <div className="rounded-xl border border-gray-100 p-5">

                                    <div className="flex items-center gap-2">

                                        <FaCalendarAlt style={{ color: theme.primary }} />

                                        <h4 className="text-sm font-bold text-gray-800">
                                            Scheduled Collection Days
                                        </h4>

                                    </div>

                                    <p className="mt-3 text-sm font-semibold text-gray-700">
                                        {zoneDetails.collectionDays || 'Not specified'}
                                    </p>

                                </div>

                                {/* Zone Status */}
                                <div className="flex items-center justify-between rounded-xl border border-gray-100 p-4">

                                    <div className="flex items-center gap-2">

                                        <FaCheckCircle style={{ color: zoneDetails.isActive ? '#16A34A' : '#DC2626' }} />

                                        <span className="text-sm font-medium text-gray-700">
                                            Zone Status
                                        </span>

                                    </div>

                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${zoneDetails.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {zoneDetails.isActive ? 'Active' : 'Inactive'}
                                    </span>

                                </div>

                            </div>

                        ) : (

                            <div className="mt-4 flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 px-5 text-center">

                                <div className="flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: theme.background, color: theme.primary }}>
                                    <FaMapMarkedAlt size={25} />
                                </div>

                                <h4 className="mt-4 text-sm font-bold text-gray-800">
                                    Coverage Details Not Available
                                </h4>

                                <p className="mt-2 max-w-sm text-xs leading-5 text-gray-500">
                                    Your assigned zone coverage information will appear
                                    here once it is configured by the Municipal Admin.
                                </p>

                            </div>

                        )}

                    </div>

                </div>


                <div className="mt-5 flex items-start gap-3 rounded-xl border p-4" style={{ backgroundColor: theme.background, borderColor: theme.accent }}>

                    <FaExclamationCircle className="mt-0.5 shrink-0" style={{ color: theme.primary }} />

                    <p className="text-xs leading-5 text-gray-600">
                        Your assigned zone and collection route will be provided
                        by the Municipal Admin. Location sharing will be used
                        during active collection activities with the required
                        location permission.
                    </p>

                </div>

            </div>


            {/* Quick Actions */}
            <div>

                <div className="mb-4">

                    <h2 className="text-lg font-bold text-gray-800">
                        Quick Access
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Navigate to your frequently used collector services
                    </p>

                </div>


                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                    {quickActions.map((item, index) => {

                        const Icon = item.icon

                        return (

                            <Link
                                to={item.path}
                                key={index}
                                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >

                                <div className="flex items-center justify-between">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                                        <Icon size={21} />
                                    </div>

                                    <FaArrowRight
                                        className="text-gray-300 transition group-hover:translate-x-1"
                                        style={{ color: theme.primary }}
                                        size={14}
                                    />

                                </div>

                                <h3 className="mt-4 text-sm font-bold text-gray-800">
                                    {item.title}
                                </h3>

                                <p className="mt-2 text-xs leading-5 text-gray-500">
                                    {item.description}
                                </p>

                            </Link>

                        )

                    })}

                </div>

            </div>


            {/* Collection Guidelines */}
            <div className="rounded-2xl border p-5 md:p-6" style={{ backgroundColor: theme.background, borderColor: theme.accent }}>

                <div className="flex items-start gap-3">

                    <FaExclamationCircle className="mt-1 shrink-0 text-lg" style={{ color: theme.primary }} />

                    <div>

                        <h2 className="text-base font-bold" style={{ color: theme.primary }}>
                            Collection Guidelines
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-gray-600">
                            Verify the assigned pickup details, handle different waste
                            categories responsibly, record the actual collected weight and
                            maintain accurate segregation information for every collection.
                        </p>

                    </div>

                </div>

            </div>

        </div>

    )

}

export default CollectorDashboard
