import React, { useEffect, useState } from 'react'
import {
    FaUsers,
    FaTruck,
    FaClipboardList,
    FaRecycle,
    FaArrowRight,
    FaClock,
    FaCheckCircle,
    FaExclamationCircle
} from 'react-icons/fa'

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell
} from 'recharts'

import { adminDashboardAPI } from '../../Services/allAPI'


function AdminDashboard() {

    const [dashboardData, setDashboardData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')


    // Fetch Admin Dashboard Data
    useEffect(() => {

        const fetchDashboard = async () => {
            try {
                setLoading(true)

                const result = await adminDashboardAPI()

                if (result.status === 200) {
                    setDashboardData(result.data)
                }

            }
            catch (error) {
                console.log('Admin Dashboard Error:', error)
                setError(error.response?.data?.message || 'Failed to load dashboard data')
            }
            finally {
                setLoading(false)
            }
        }

        fetchDashboard()

    }, [])


    // Loading State
    if (loading) {
        return (
            <div className="flex min-h-[350px] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E2F4EF] border-t-[#167C78]"></div>
                    <p className="mt-4 text-sm text-slate-500">
                        Loading dashboard...
                    </p>
                </div>
            </div>
        )
    }


    // Error State
    if (error) {
        return (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
                <FaExclamationCircle className="mx-auto text-3xl text-red-500" />

                <p className="mt-3 font-semibold text-red-700">
                    {error}
                </p>

                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-[#167C78] px-5 py-2 text-sm font-semibold text-white hover:bg-[#11635F]"
                >
                    Try Again
                </button>
            </div>
        )
    }


    const stats = dashboardData?.statistics || {}

    const collectionData = dashboardData?.collectionData || []

    const wasteData = dashboardData?.wasteData || []

    const recentRequests = dashboardData?.recentRequests || []


    // Dashboard Statistics
    const statistics = [
        {
            title: 'Total Households',
            value: stats.totalHouseholds || 0,
            description: 'Registered households',
            icon: <FaUsers />,
            color: '#4968B5',
            bg: '#E9EEFC'
        },
        {
            title: 'Active Collectors',
            value: stats.activeCollectors || 0,
            description: 'Currently active',
            icon: <FaTruck />,
            color: '#167C78',
            bg: '#E2F4EF'
        },
        {
            title: 'Pickup Requests',
            value: stats.totalPickupRequests || 0,
            description: 'Total submitted requests',
            icon: <FaClipboardList />,
            color: '#D58B36',
            bg: '#FFF2DF'
        },
        {
            title: 'Recycling Partners',
            value: stats.totalPartners || 0,
            description: 'Registered partners',
            icon: <FaRecycle />,
            color: '#3586A8',
            bg: '#E5F3F8'
        }
    ]


    // Request Status Styling
    const getStatusStyle = (status) => {

        switch (status) {
            case 'pending':
                return 'bg-amber-50 text-amber-700'

            case 'assigned':
                return 'bg-blue-50 text-blue-700'

            case 'in-progress':
                return 'bg-indigo-50 text-indigo-700'

            case 'completed':
                return 'bg-emerald-50 text-emerald-700'

            case 'cancelled':
                return 'bg-red-50 text-red-700'

            default:
                return 'bg-slate-100 text-slate-600'
        }
    }


    return (
        <div className="space-y-7">

            {/* Welcome Section */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Welcome to Civycle!
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Here's what's happening across your municipality.
                    </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500">
                    <FaClock />
                    <span>Municipal Overview</span>
                </div>

            </div>


            {/* Statistics Section */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {statistics.map((item, index) => (

                    <div
                        key={index}
                        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >

                        <div className="flex items-start justify-between">

                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    {item.title}
                                </p>

                                <h3 className="mt-3 text-3xl font-bold text-slate-800">
                                    {item.value}
                                </h3>
                            </div>

                            <div
                                className="flex h-12 w-12 items-center justify-center rounded-xl text-xl"
                                style={{
                                    color: item.color,
                                    backgroundColor: item.bg
                                }}
                            >
                                {item.icon}
                            </div>

                        </div>

                        <div className="mt-4 text-xs text-slate-400">
                            {item.description}
                        </div>

                    </div>

                ))}

            </div>


            {/* Charts Section */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">


                {/* Collection Trend Chart */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">

                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-slate-800">
                            Pickup Request Overview
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Monthly requests and completed pickups
                        </p>
                    </div>

                    <div className="h-72 w-full">

                        {collectionData.length > 0 ? (

                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={collectionData}>

                                    <defs>
                                        <linearGradient id="collectionColor" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4968B5" stopOpacity={0.25} />
                                            <stop offset="95%" stopColor="#4968B5" stopOpacity={0} />
                                        </linearGradient>

                                        <linearGradient id="recyclingColor" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#167C78" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#167C78" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />

                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748B', fontSize: 12 }}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748B', fontSize: 12 }}
                                    />

                                    <Tooltip />

                                    <Area
                                        type="monotone"
                                        dataKey="requests"
                                        name="Requests"
                                        stroke="#4968B5"
                                        strokeWidth={3}
                                        fill="url(#collectionColor)"
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="completed"
                                        name="Completed"
                                        stroke="#167C78"
                                        strokeWidth={3}
                                        fill="url(#recyclingColor)"
                                    />

                                </AreaChart>
                            </ResponsiveContainer>

                        ) : (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                No monthly request data available yet.
                            </div>
                        )}

                    </div>

                    <div className="mt-4 flex flex-wrap gap-5 text-xs text-slate-500">

                        <span className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#4968B5]"></span>
                            Total Requests
                        </span>

                        <span className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#167C78]"></span>
                            Completed Requests
                        </span>

                    </div>

                </div>


                {/* Waste Category Chart */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div>
                        <h3 className="text-lg font-bold text-slate-800">
                            Waste Categories
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Request distribution
                        </p>
                    </div>

                    <div className="relative mt-3 h-56">

                        {wasteData.some(item => item.value > 0) ? (

                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>

                                        <Pie
                                            data={wasteData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={85}
                                            paddingAngle={4}
                                        >

                                            {wasteData.map((item, index) => (
                                                <Cell key={index} fill={item.color} />
                                            ))}

                                        </Pie>

                                        <Tooltip />

                                    </PieChart>
                                </ResponsiveContainer>

                                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-bold text-slate-800">
                                        {wasteData.reduce(
                                            (total, item) => total + item.value,
                                            0
                                        )}
                                    </span>

                                    <span className="text-xs text-slate-400">
                                        Requests
                                    </span>
                                </div>
                            </>

                        ) : (
                            <div className="flex h-full items-center justify-center text-center text-sm text-slate-400">
                                No request categories available yet.
                            </div>
                        )}

                    </div>

                    <div className="space-y-3">

                        {wasteData.map((item, index) => (

                            <div
                                key={index}
                                className="flex items-center justify-between text-sm"
                            >

                                <div className="flex items-center gap-2">

                                    <span
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                    ></span>

                                    <span className="text-slate-600">
                                        {item.name}
                                    </span>

                                </div>

                                <span className="font-semibold text-slate-700">
                                    {item.value}
                                </span>

                            </div>

                        ))}

                    </div>

                </div>

            </div>


            {/* Recent Pickup Requests */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">
                            Recent Pickup Requests
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Latest household collection requests
                        </p>
                    </div>

                    <span className="flex items-center gap-2 text-sm font-semibold text-[#4968B5]">
                        Latest
                        <FaArrowRight size={12} />
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left">

                        <thead>
                            <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                                <th className="w-[15%] pb-3 font-semibold">Request ID</th>
                                <th className="w-[18%] pb-3 font-semibold">Household</th>
                                <th className="w-[32%] pb-3 font-semibold">Category</th>
                                <th className="w-[17%] pb-3 font-semibold">Date</th>
                                <th className="w-[10%] pb-3 font-semibold">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {recentRequests.length > 0 ? (

                                recentRequests.map((request) => (

                                    <tr
                                        key={request.id}
                                        className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
                                    >
                                        <td className="py-5 text-sm font-semibold text-[#4968B5]">
                                            {request.id}
                                        </td>

                                        <td className="py-5 text-sm text-slate-700">
                                            {request.household}
                                        </td>

                                        <td className="py-5 pr-4 text-sm text-slate-500">
                                            {request.category}
                                        </td>

                                        <td className="py-5 text-sm text-slate-500">
                                            {request.date}
                                        </td>

                                        <td className="py-5">
                                            <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(request.status)}`}>
                                                {request.status}
                                            </span>
                                        </td>
                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td
                                        colSpan="5"
                                        className="py-10 text-center text-sm text-slate-400"
                                    >
                                        No pickup requests available yet.
                                    </td>
                                </tr>

                            )}
                        </tbody>

                    </table>
                </div>
            </div>


            {/* Recent Updates */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                <div className="mb-6">
                    <h3 className="text-lg font-bold text-slate-800">
                        Recent Updates
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Latest pickup request activity
                    </p>
                </div>

                {recentRequests.length > 0 ? (

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                        {recentRequests.slice(0, 4).map((request) => {

                            const isCompleted = request.status === 'completed'
                            const isPending = request.status === 'pending'

                            const activityIcon = isCompleted
                                ? <FaCheckCircle />
                                : isPending
                                    ? <FaClock />
                                    : <FaClipboardList />

                            const activityColor = isCompleted
                                ? '#167C78'
                                : isPending
                                    ? '#D58B36'
                                    : '#4968B5'

                            return (

                                <div
                                    key={request.id}
                                    className="flex gap-4 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50"
                                >

                                    <div
                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg"
                                        style={{
                                            backgroundColor: `${activityColor}18`,
                                            color: activityColor
                                        }}
                                    >
                                        {activityIcon}
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <p className="text-sm font-semibold text-slate-700">
                                            {request.category}
                                        </p>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {request.household} – {request.status}
                                        </p>

                                        <p className="mt-2 text-xs text-slate-400">
                                            {request.date}
                                        </p>

                                    </div>

                                </div>

                            )
                        })}

                    </div>

                ) : (

                    <p className="py-8 text-center text-sm text-slate-400">
                        No recent updates available yet.
                    </p>

                )}

            </div>

        </div>
    )
}

export default AdminDashboard
