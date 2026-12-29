import React, { useEffect, useState } from 'react'

import {
    FaUsers,
    FaUserCheck,
    FaUserSlash,
    FaSearch,
    FaEye,
    FaTimes,
    FaPowerOff
} from 'react-icons/fa'

import {
    getAllHouseholdsAPI,
    updateHouseholdStatusAPI
} from '../../Services/allAPI'

import { toast, ToastContainer } from 'react-toastify'


function ManageHouseholds() {

    const [households, setHouseholds] = useState([])
    const [statistics, setStatistics] = useState({
        totalHouseholds: 0,
        activeHouseholds: 0,
        inactiveHouseholds: 0
    })

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')

    const [loading, setLoading] = useState(true)
    const [selectedHousehold, setSelectedHousehold] = useState(null)
    const [updatingId, setUpdatingId] = useState(null)


    // Fetch Households
    const fetchHouseholds = async () => {
        try {

            setLoading(true)

            const result = await getAllHouseholdsAPI()

            if (result.status === 200) {

                setHouseholds(result.data.households || [])

                setStatistics(result.data.statistics || {
                    totalHouseholds: 0,
                    activeHouseholds: 0,
                    inactiveHouseholds: 0
                })

            }

        }
        catch (error) {

            console.log('Household Fetch Error:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch households')

        }
        finally {
            setLoading(false)
        }
    }


    useEffect(() => {
        fetchHouseholds()
    }, [])


    // Activate / Deactivate Household
    const handleStatusChange = async (household) => {

        const newStatus = !household.isActive

        try {

            setUpdatingId(household._id)

            const result = await updateHouseholdStatusAPI(
                household._id,
                { isActive: newStatus }
            )

            if (result.status === 200) {

                toast.success(result.data.message)

                // Refresh household list and statistics
                await fetchHouseholds()

                // Update selected household details if open
                if (selectedHousehold?._id === household._id) {
                    setSelectedHousehold(result.data.household)
                }

            }

        }
        catch (error) {

            console.log('Household Status Error:', error)
            toast.error(error.response?.data?.message || 'Failed to update household status')

        }
        finally {
            setUpdatingId(null)
        }
    }


    // Search and Status Filtering
    const filteredHouseholds = households.filter((household) => {

        const location = [
            household.address?.houseName,
            household.address?.street,
            household.address?.addressLine,
            household.address?.city,
            household.address?.district,
            household.address?.state,
            household.address?.pincode
        ].filter(Boolean).join(' ')

        const matchesSearch =
            household.name?.toLowerCase().includes(search.toLowerCase()) ||
            household.email?.toLowerCase().includes(search.toLowerCase()) ||
            location.toLowerCase().includes(search.toLowerCase())

        const status = household.isActive ? 'Active' : 'Inactive'

        const matchesStatus = statusFilter === 'All' || status === statusFilter

        return matchesSearch && matchesStatus
    })


    // Summary Cards
    const stats = [
        {
            title: 'Total Households',
            value: statistics.totalHouseholds,
            icon: <FaUsers />,
            color: '#4968B5',
            bg: '#EEF1FC'
        },
        {
            title: 'Active Households',
            value: statistics.activeHouseholds,
            icon: <FaUserCheck />,
            color: '#16845B',
            bg: '#E8F7EF'
        },
        {
            title: 'Inactive Households',
            value: statistics.inactiveHouseholds,
            icon: <FaUserSlash />,
            color: '#D97736',
            bg: '#FFF2E8'
        }
    ]


    // Format Registration Date
    const formatDate = (date) => {

        if (!date) return 'N/A'

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }


    // Get Household Location
    const getLocation = (household) => {

        const address = household.address || {}

        return [
            address.city,
            address.district,
            address.state
        ].filter(Boolean).join(', ') || 'Not provided'
    }


    return (

        <div className="space-y-7">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Manage Households
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    View and manage registered households across the municipality.
                </p>
            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                {stats.map((item) => (

                    <div key={item.title} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                        <div>
                            <p className="text-sm text-slate-500">
                                {item.title}
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                {item.value}
                            </h2>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl text-xl"
                            style={{
                                backgroundColor: item.bg,
                                color: item.color
                            }}
                        >
                            {item.icon}
                        </div>

                    </div>

                ))}

            </div>


            {/* Household Directory */}
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

                {/* Heading and Search */}
                <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Registered Households
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Search and review household account details.
                        </p>
                    </div>

                    <div className="relative w-full lg:max-w-xs">

                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search name, email or location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400"
                        />

                    </div>

                </div>


                {/* Status Filter */}
                <div className="flex flex-wrap items-center gap-3 px-5 py-4">

                    <span className="text-sm font-medium text-slate-500">
                        Filter by status:
                    </span>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-indigo-400"
                    >
                        <option value="All">All Households</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>

                </div>


                {/* Household Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[850px] text-left text-sm">

                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                            <tr>
                                <th className="px-5 py-4 font-semibold">Household</th>
                                <th className="px-5 py-4 font-semibold">Location</th>
                                <th className="px-5 py-4 font-semibold">Registered Date</th>
                                <th className="px-5 py-4 font-semibold">Status</th>
                                <th className="px-5 py-4 text-center font-semibold">Actions</th>
                            </tr>

                        </thead>


                        <tbody className="divide-y divide-slate-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="5" className="px-5 py-12 text-center text-slate-500">
                                        Loading households...
                                    </td>
                                </tr>

                            ) : filteredHouseholds.length > 0 ? (

                                filteredHouseholds.map((household) => (

                                    <tr key={household._id} className="transition hover:bg-slate-50">

                                        <td className="px-5 py-4">

                                            <p className="font-semibold text-slate-800">
                                                {household.name}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {household.email}
                                            </p>

                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {getLocation(household)}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {formatDate(household.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">

                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${household.isActive
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-orange-50 text-orange-700'
                                                }`}>
                                                {household.isActive ? 'Active' : 'Inactive'}
                                            </span>

                                        </td>

                                        <td className="px-5 py-4">

                                            <div className="flex justify-center gap-4">

                                                <button
                                                    type="button"
                                                    title="View household"
                                                    onClick={() => setSelectedHousehold(household)}
                                                    className="text-indigo-600 hover:text-indigo-800"
                                                >
                                                    <FaEye />
                                                </button>

                                                <button
                                                    type="button"
                                                    title={household.isActive ? 'Deactivate household' : 'Activate household'}
                                                    disabled={updatingId === household._id}
                                                    onClick={() => handleStatusChange(household)}
                                                    className={`disabled:opacity-50 ${household.isActive
                                                        ? 'text-orange-500 hover:text-orange-700'
                                                        : 'text-green-600 hover:text-green-800'
                                                        }`}
                                                >
                                                    <FaPowerOff />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                                        No households found matching your search.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>


                {/* Table Footer */}
                <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                    Showing {filteredHouseholds.length} of {households.length} households
                </div>

            </div>

            {/* Household Details Modal */}
            {selectedHousehold && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-5 flex items-center justify-between">

                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    Household Details
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Registered account information
                                </p>
                            </div>

                            <button onClick={() => setSelectedHousehold(null)} className="text-slate-400 hover:text-slate-700">
                                <FaTimes size={20} />
                            </button>

                        </div>

                        <div className="space-y-4">

                            <div>
                                <p className="text-xs text-slate-400">Full Name</p>
                                <p className="mt-1 font-semibold text-slate-800">
                                    {selectedHousehold.name}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-400">Email</p>
                                <p className="mt-1 text-sm text-slate-700">
                                    {selectedHousehold.email}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-400">Phone</p>
                                <p className="mt-1 text-sm text-slate-700">
                                    {selectedHousehold.phone}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-400">Address</p>
                                <p className="mt-1 text-sm text-slate-700">
                                    {[
                                        selectedHousehold.address?.houseName,
                                        selectedHousehold.address?.street,
                                        selectedHousehold.address?.addressLine,
                                        selectedHousehold.address?.city,
                                        selectedHousehold.address?.district,
                                        selectedHousehold.address?.state,
                                        selectedHousehold.address?.pincode
                                    ].filter(Boolean).join(', ') || 'Address not provided'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-400">Registration Date</p>
                                <p className="mt-1 text-sm text-slate-700">
                                    {formatDate(selectedHousehold.createdAt)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-400">Account Status</p>

                                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${selectedHousehold.isActive
                                    ? 'bg-green-50 text-green-700'
                                    : 'bg-orange-50 text-orange-700'
                                    }`}>
                                    {selectedHousehold.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                        </div>


                        <div className="mt-7 flex justify-end">

                            <button onClick={() => setSelectedHousehold(null)} className="rounded-lg bg-[#263B73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0e37a5]">
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>
    )
}

export default ManageHouseholds
