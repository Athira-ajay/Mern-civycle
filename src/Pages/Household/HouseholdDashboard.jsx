import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
    FaCalendarAlt,
    FaClipboardList,
    FaCheckCircle,
    FaCalendarPlus,
    FaRecycle,
    FaTruck,
    FaLeaf,
    FaArrowRight,
    FaClock,
    FaMapMarkerAlt,
    FaHistory,
    FaBoxOpen
} from 'react-icons/fa'

import dashboardThemes from '../../Utils/dashboardThemes'
import { householdDashboardAPI } from '../../Services/allAPI'

function HouseholdDashboard() {

    const theme = dashboardThemes.household

    const [dashboardData, setDashboardData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Fetch dashboard data
    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                const result = await householdDashboardAPI()

                if (result.data.success) {
                    setDashboardData(result.data)
                }
                else {
                    setError('Failed to load dashboard data')
                }

            }
            catch (error) {

                console.log('Dashboard Error:', error)

                const errorMessage = error.response?.data?.message || error.response?.data

                setError(
                    typeof errorMessage === 'string' ? errorMessage : 'Failed to load dashboard data'
                )

            }
            finally {
                setLoading(false)
            }

        }

        fetchDashboardData()

    }, [])


    // Household address
    const householdAddress = dashboardData?.household?.address
    const locationText = householdAddress?.city ? [householdAddress.city, householdAddress.state].filter(Boolean).join(', ') : 'Address not added'

    // Dashboard statistics
    const statistics = dashboardData?.statistics || {}

    const currentPickup = dashboardData?.currentPickup
    const nextPickup = dashboardData?.nextPickup

    const currentStatus = currentPickup?.status?.toLowerCase()

    const isAssigned = ['assigned', 'in-progress'].includes(currentStatus)

    const stats = [
        {
            title: 'Upcoming Pickups',
            value: statistics.upcomingPickups ?? 0,
            icon: <FaCalendarAlt />,
            color: '#167C78',
            bg: '#E3F4EF',
            description: 'Scheduled collections'
        },
        {
            title: 'Active Requests',
            value: statistics.activeRequests ?? 0,
            icon: <FaClipboardList />,
            color: '#4968B5',
            bg: '#E9EFFB',
            description: 'Requests awaiting completion'
        },
        {
            title: 'Completed Pickups',
            value: statistics.completedPickups ?? 0,
            icon: <FaCheckCircle />,
            color: '#43864B',
            bg: '#E8F4E7',
            description: 'Successfully collected'
        },
        {
            title: 'Total Requests',
            value: statistics.totalRequests ?? 0,
            icon: <FaRecycle />,
            color: '#B86B27',
            bg: '#FFF1DB',
            description: 'Submitted collection requests'
        }
    ]


    // Quick actions
    const quickActions = [
        {
            title: 'Schedule Regular Pickup',
            description: 'Request household waste collection',
            icon: <FaCalendarPlus />,
            path: '/household/schedule',
            color: '#167C78',
            bg: '#E3F4EF'
        },
        {
            title: 'Request E-Waste Collection',
            description: 'Dispose of electronic waste safely',
            icon: <FaRecycle />,
            path: '/household/ewaste',
            color: '#4968B5',
            bg: '#E9EFFB'
        }
    ]


    // Loading
    if (loading) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <p className="text-lg font-semibold text-[#167C78]">
                    Loading your dashboard...
                </p>
            </div>
        )

    }


    // Error
    if (error) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <p className="text-lg font-semibold text-red-600">
                    {error}
                </p>
            </div>
        )

    }



    return (

        <div className="space-y-7" style={{ '--household-primary': theme.primary }}>

            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl p-6 text-white shadow-sm md:p-8" style={{ background: `linear-gradient(120deg, ${theme.primary}, ${theme.secondary})` }}>

                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">

                    <div>

                        <p className="mb-2 text-sm font-medium text-white/75">
                            HOUSEHOLD DASHBOARD
                        </p>

                        <h1 className="text-2xl font-bold md:text-3xl">
                            Welcome back, {dashboardData?.household?.name || 'there'}!
                        </h1>

                        <p className="mt-2 max-w-lg text-sm leading-6 text-white/80">
                            Every responsible waste collection makes a difference.
                            Let's continue building a cleaner and greener community together.
                        </p>

                        <div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm">
                            <FaMapMarkerAlt />
                            {locationText}
                        </div>

                    </div>

                    <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 md:flex">
                        <FaRecycle className="text-6xl text-white" />
                    </div>

                </div>


                {/* Next Pickup */}
                <div className="relative z-10 mt-7 flex flex-col gap-3 rounded-xl border border-white/20 bg-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex items-center gap-3">

                        <div className="rounded-lg bg-white/20 p-3">
                            <FaCalendarAlt size={20} />
                        </div>

                        <div>

                            <p className="text-xs text-white/70">
                                YOUR NEXT SCHEDULED PICKUP
                            </p>

                            {nextPickup ? (

                                <>
                                    <p className="mt-1 text-sm font-semibold">
                                        {nextPickup.date}
                                    </p>

                                    <p className="mt-1 text-xs text-white/75">
                                        {nextPickup.time}
                                    </p>
                                </>

                            ) : (

                                <p className="mt-1 text-sm font-semibold">
                                    No upcoming pickup scheduled
                                </p>

                            )}

                        </div>

                    </div>

                    <Link
                        to="/household/track"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-100"
                        style={{ color: theme.primary }}
                    >
                        Track Pickup
                        <FaArrowRight size={12} />
                    </Link>

                </div>


                {/* Decorative circles */}
                <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border-[30px] border-white/5" />
                <div className="absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-white/5" />

            </div>


            {/* Statistics */}
            <div>

                <div className="mb-4">
                    <h2 className="text-lg font-bold text-gray-800">
                        Your Activity Overview
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        An overview of your household collection requests.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    {stats.map((item) => (

                        <div key={item.title} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">

                            <div className="flex items-start justify-between">

                                <div>

                                    <p className="text-sm text-gray-500">
                                        {item.title}
                                    </p>

                                    <h3 className="mt-3 text-3xl font-bold text-gray-800">
                                        {item.value}
                                    </h3>

                                </div>

                                <div className="flex h-12 w-12 items-center justify-center rounded-xl text-xl" style={{ backgroundColor: item.bg, color: item.color }}>
                                    {item.icon}
                                </div>

                            </div>

                            <p className="mt-3 text-xs text-gray-400">
                                {item.description}
                            </p>

                        </div>

                    ))}

                </div>

            </div>


            {/* Quick Actions */}
            <div>

                <div className="mb-4">
                    <h2 className="text-lg font-bold text-gray-800">
                        Quick Actions
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        What would you like to do today?
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                    {quickActions.map((action) => (

                        <Link
                            key={action.title}
                            to={action.path}
                            className="group flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                        >

                            <div className="flex items-center gap-4">

                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ backgroundColor: action.bg, color: action.color }}>
                                    {action.icon}
                                </div>

                                <div>

                                    <h3 className="font-semibold text-gray-800 transition group-hover:text-[#167C78]">
                                        {action.title}
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-gray-500">
                                        {action.description}
                                    </p>

                                </div>

                            </div>

                            <FaArrowRight className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#167C78]" />

                        </Link>

                    ))}

                </div>

            </div>


            {/* Pickup Status and Collection Summary */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                {/* Current Pickup Status */}
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">

                    <div className="flex items-center justify-between gap-3">

                        <div>

                            <h2 className="font-bold text-gray-800">
                                Current Pickup Status
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Follow the progress of your latest collection.
                            </p>

                        </div>

                        <FaTruck className="text-xl" style={{ color: theme.primary }} />

                    </div>


                    {currentPickup ? (

                        <div className="mt-6 rounded-xl bg-gray-50 p-4">

                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                <div>

                                    <p className="text-sm font-semibold capitalize text-gray-800">
                                        {currentPickup.requestType === 'ewaste' ? 'E-Waste Collection' : 'Regular Waste Pickup'}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Request ID: {currentPickup.requestId}
                                    </p>

                                </div>

                                <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold capitalize text-amber-700">
                                    {currentPickup.status}
                                </span>

                            </div>


                            {/* Pickup Progress */}
                            <div className="mt-7 flex items-center">

                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#167C78] text-white">
                                    <FaCheckCircle size={14} />
                                </div>

                                <div className={`h-1 flex-1 ${isAssigned ? 'bg-[#167C78]' : 'bg-gray-200'}`} />

                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${isAssigned ? 'bg-[#167C78] text-white' : 'bg-gray-200 text-gray-400'}`}>
                                    <FaTruck size={14} />
                                </div>

                                <div className="h-1 flex-1 bg-gray-200" />

                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-400">
                                    <FaBoxOpen size={14} />
                                </div>

                            </div>


                            <div className="mt-3 grid grid-cols-3 text-center">

                                <p className="text-xs font-semibold text-[#167C78]">
                                    Requested
                                </p>

                                <p className={`text-xs font-semibold ${isAssigned ? 'text-[#167C78]' : 'text-gray-400'}`}>
                                    Assigned
                                </p>

                                <p className="text-xs text-gray-400">
                                    Collected
                                </p>

                            </div>


                            <div className="mt-5 flex flex-col gap-2 border-t border-gray-200 pt-4 text-xs text-gray-500 sm:flex-row sm:justify-between">

                                <span className="flex items-center gap-2">
                                    <FaCalendarAlt />
                                    {currentPickup.date}
                                </span>

                                <span className="flex items-center gap-2">
                                    <FaClock />
                                    {currentPickup.time}
                                </span>

                            </div>

                        </div>

                    ) : (

                        <div className="mt-6 rounded-xl bg-gray-50 p-8 text-center">

                            <FaTruck className="mx-auto text-3xl text-gray-300" />

                            <p className="mt-3 text-sm font-semibold text-gray-700">
                                No active pickup requests
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                Your current collection status will appear here once a pickup request is active.
                            </p>

                        </div>

                    )}


                    <Link to="/household/track" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#167C78] hover:underline">
                        View Collection Status
                        <FaArrowRight size={12} />
                    </Link>

                </div>


                {/* Collection Summary */}
                <div className="rounded-xl border border-[#D9EDE4] bg-[#F0F8F4] p-8">

                    <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl text-[#167C78]">
                            <FaLeaf />
                        </div>

                        <div>
                            <h2 className="font-bold text-gray-800">
                                Collection Summary
                            </h2>

                            <p className="text-xs text-gray-500">
                                Your request breakdown
                            </p>
                        </div>

                    </div>


                    <div className="mt-6 space-y-4">

                        <div className="flex items-center justify-between rounded-lg bg-white p-4">

                            <div className="flex items-center gap-3">

                                <FaRecycle className="text-lg text-[#167C78]" />

                                <span className="text-sm text-gray-600">
                                    Regular Requests
                                </span>

                            </div>

                            <span className="text-lg font-bold text-gray-800">
                                {statistics.regularRequests ?? 0}
                            </span>

                        </div>


                        <div className="flex items-center justify-between rounded-lg bg-white p-4">

                            <div className="flex items-center gap-3">

                                <FaBoxOpen className="text-lg text-[#4968B5]" />

                                <span className="text-sm text-gray-600">
                                    E-Waste Requests
                                </span>

                            </div>

                            <span className="text-lg font-bold text-gray-800">
                                {statistics.ewasteRequests ?? 0}
                            </span>

                        </div>

                    </div>


                    <Link to="/household/requests" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#167C78] hover:underline">
                        View All Requests
                        <FaArrowRight size={12} />
                    </Link>

                </div>

            </div>


            {/* Recent Activity */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                <div className="mb-5 flex items-center justify-between">

                    <div>

                        <h2 className="font-bold text-gray-800">
                            Recent Pickup Activity
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Your latest collection updates.
                        </p>

                    </div>

                    <Link
                        to="/household/requests"
                        className="text-xs font-semibold text-[#167C78] hover:underline"
                    >
                        View All
                    </Link>

                </div>


                <div className="divide-y divide-gray-100">

                    {dashboardData?.recentActivities?.length > 0 ? (

                        dashboardData.recentActivities.map((activity) => (

                            <div key={activity._id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">

                                <div className="flex items-center gap-3">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3F4EF] text-lg text-[#167C78]">
                                        <FaRecycle />
                                    </div>

                                    <div>

                                        <p className="text-sm font-semibold text-gray-800">
                                            {activity.title}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {activity.category}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            {activity.date}
                                        </p>

                                    </div>

                                </div>

                                <span className="w-fit rounded-full bg-[#E3F4EF] px-3 py-1 text-xs font-semibold capitalize text-[#167C78]">
                                    {activity.status}
                                </span>

                            </div>

                        ))

                    ) : (

                        <div className="py-8 text-center">

                            <FaHistory className="mx-auto text-3xl text-gray-300" />

                            <p className="mt-3 text-sm font-semibold text-gray-700">
                                No pickup activity yet
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                Your recent collection updates will appear here.
                            </p>

                        </div>

                    )}

                </div>

            </div>


            {/* Bottom Information */}
            <div className="rounded-xl border border-[#D9EDE4] bg-[#F0F8F4] p-5">

                <div className="flex items-start gap-3">

                    <FaLeaf className="mt-1 shrink-0 text-xl text-[#167C78]" />

                    <div>

                        <h3 className="font-semibold text-gray-800">
                            Small actions create a greener future.
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-gray-600">
                            Segregate your waste, schedule collections on time and
                            contribute to a cleaner community. Your participation
                            helps make waste recovery more effective.
                        </p>

                    </div>

                </div>

            </div>

        </div>

    )

}

export default HouseholdDashboard
