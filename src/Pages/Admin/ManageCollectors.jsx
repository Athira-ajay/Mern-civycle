
import React, { useEffect, useState } from 'react'
import {
    FaUsers,
    FaUserCheck,
    FaTruck,
    FaUserSlash,
    FaSearch,
    FaEye,
    FaEdit,
    FaTrash,
    FaPlus,
    FaTimes,
    FaSpinner,
    FaPowerOff
} from 'react-icons/fa'

import {
    getAllCollectorsAPI,
    createCollectorAPI,
    updateCollectorAPI,
    updateCollectorStatusAPI,
    deleteCollectorAPI,
    getAllZonesAPI
} from '../../Services/allAPI'


function ManageCollectors() {

    const emptyForm = {
        name: '',
        email: '',
        phone: '',
        password: '',
        zone: '',
        availability: 'Available'
    }

    const [collectors, setCollectors] = useState([])

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')
    const [availabilityFilter, setAvailabilityFilter] = useState('All')

    const [showForm, setShowForm] = useState(false)
    const [selectedCollector, setSelectedCollector] = useState(null)
    const [editingCollector, setEditingCollector] = useState(null)

    const [formData, setFormData] = useState(emptyForm)

    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [actionLoading, setActionLoading] = useState('')

    const [errorMessage, setErrorMessage] = useState('')
    const [successMessage, setSuccessMessage] = useState('')

    const [zones, setZones] = useState([])
    const [loadingZones, setLoadingZones] = useState(false)


    // Get error message from backend
    const getErrorMessage = (error) => {

        const responseData = error?.response?.data

        if (typeof responseData === 'string') {
            return responseData
        }

        return responseData?.message ||
            error?.message ||
            'Something went wrong'

    }

    //get zones
    const fetchZones = async () => {
        try {

            setLoadingZones(true)

            const response = await getAllZonesAPI()
            const result =
                response?.data?.zones ||
                response?.data?.data?.zones ||
                response?.data?.data ||
                response?.data

            const activeZones = Array.isArray(result) ? result.filter(zone => zone.isActive === true) : []
            setZones(activeZones)

        }

        catch (error) {
            console.log('Fetch Zones Error:', error.response?.data || error)
            toast.error('Unable to load zones')
        }

        finally {
            setLoadingZones(false)
        }
    }


    // Fetch all Collector accounts from MongoDB
    const fetchCollectors = async () => {

        try {

            setIsLoading(true)
            setErrorMessage('')

            const response = await getAllCollectorsAPI()

            const responseData = response?.data || response

            setCollectors(responseData?.collectors || [])

        }
        catch (error) {

            setErrorMessage(getErrorMessage(error))

        }
        finally {

            setIsLoading(false)

        }

    }


    // Fetch collectors when page loads
    useEffect(() => {

        fetchCollectors()
        fetchZones()

    }, [])


    // Search and filter collectors
    const filteredCollectors = collectors.filter((collector) => {

        const matchesSearch =
            collector.name?.toLowerCase().includes(search.toLowerCase()) ||
            collector.email?.toLowerCase().includes(search.toLowerCase()) ||
            collector.zone?.toLowerCase().includes(search.toLowerCase())

        const status = collector.isActive ? 'Active' : 'Inactive'

        const matchesStatus = statusFilter === 'All' || status === statusFilter

        const matchesAvailability = availabilityFilter === 'All' || collector.availability === availabilityFilter

        return matchesSearch && matchesStatus && matchesAvailability

    })


    // Summary card values from actual Collector records
    const stats = [

        {
            title: 'Total Collectors',
            value: collectors.length,
            icon: <FaUsers />,
            color: '#4968B5',
            bg: '#EEF1FC'
        },

        {
            title: 'Available',
            value: collectors.filter(
                (c) => c.isActive && c.availability === 'Available'
            ).length,
            icon: <FaUserCheck />,
            color: '#16845B',
            bg: '#E8F7EF'
        },

        {
            title: 'On Collection',
            value: collectors.filter(
                (c) => c.isActive && c.availability === 'On Collection'
            ).length,
            icon: <FaTruck />,
            color: '#276B91',
            bg: '#EAF5FA'
        },

        {
            title: 'Inactive',
            value: collectors.filter(
                (c) => !c.isActive
            ).length,
            icon: <FaUserSlash />,
            color: '#D97736',
            bg: '#FFF2E8'
        }
    ]


    // Open form for adding a Collector
    const handleAdd = () => {

        setEditingCollector(null)
        setFormData(emptyForm)
        setErrorMessage('')
        setSuccessMessage('')
        setShowForm(true)

    }


    // Open form for editing an existing Collector
    const handleEdit = (collector) => {

        setEditingCollector(collector)

        setFormData({
            name: collector.name || '',
            email: collector.email || '',
            phone: collector.phone || '',
            password: '',
            zone: collector.zone || '',
            availability: collector.availability || 'Available'
        })

        setSelectedCollector(null)
        setErrorMessage('')
        setSuccessMessage('')
        setShowForm(true)

    }


    // Close Add/Edit form
    const handleCloseForm = () => {

        setShowForm(false)
        setEditingCollector(null)
        setFormData(emptyForm)
        setErrorMessage('')

    }


    // Handle form input changes
    const handleInputChange = (e) => {

        const { name, value } = e.target
        setFormData({ ...formData, [name]: value })

    }


    // Create or update a Collector account
    const handleSubmit = async (e) => {

        e.preventDefault()

        try {

            setIsSubmitting(true)
            setErrorMessage('')
            setSuccessMessage('')

            let response

            if (editingCollector) {

                const { password, ...updatedData } = formData
                response = await updateCollectorAPI(editingCollector._id, updatedData)

            }
            else {

                response = await createCollectorAPI(formData)

            }

            const responseData = response?.data || response

            if (responseData?.success === false) {

                throw new Error(responseData.message || 'Unable to save Collector details')

            }

            setSuccessMessage(
                responseData?.message ||
                (
                    editingCollector ? 'Collector details updated successfully' : 'Collector account created successfully'
                )
            )

            handleCloseForm()

            // Fetch updated directory from MongoDB
            await fetchCollectors()

        }
        catch (error) {

            setErrorMessage(getErrorMessage(error))

        }
        finally {

            setIsSubmitting(false)

        }

    }


    // Activate or deactivate a Collector account
    const handleToggleStatus = async (collector) => {

        const newStatus = !collector.isActive

        const action = newStatus ? 'activate' : 'deactivate'

        const confirmed = window.confirm(`Are you sure you want to ${action} ${collector.name}'s account?`)

        if (!confirmed) {
            return
        }

        try {

            setActionLoading(collector._id)
            setErrorMessage('')
            setSuccessMessage('')

            const response = await updateCollectorStatusAPI(
                collector._id,
                {
                    isActive: newStatus
                }
            )

            const responseData = response?.data || response

            if (responseData?.success === false) {

                throw new Error(
                    responseData.message ||
                    'Unable to update Collector status'
                )

            }

            setSuccessMessage(
                responseData?.message ||
                `Collector account ${newStatus ? 'activated' : 'deactivated'} successfully`
            )

            await fetchCollectors()

            // Update the details modal if it is showing this Collector
            if (selectedCollector?._id === collector._id) {

                setSelectedCollector(
                    responseData?.collector || {
                        ...collector,
                        isActive: newStatus,
                        availability: newStatus
                            ? collector.availability
                            : 'Off Duty'
                    }
                )

            }

        }
        catch (error) {

            setErrorMessage(getErrorMessage(error))

        }
        finally {

            setActionLoading('')

        }

    }


    // Permanently delete a Collector account
    const handleDelete = async (collector) => {

        const confirmed = window.confirm(`Are you sure you want to permanently delete ${collector.name}'s account? This action cannot be undone.`)

        if (!confirmed) {
            return
        }

        try {

            setActionLoading(collector._id)
            setErrorMessage('')
            setSuccessMessage('')

            const response = await deleteCollectorAPI(collector._id)

            const responseData = response?.data || response

            if (responseData?.success === false) {

                throw new Error(
                    responseData.message ||
                    'Unable to delete Collector account'
                )

            }

            setSuccessMessage(
                responseData?.message ||
                'Collector account deleted successfully'
            )

            // Close details modal if the deleted Collector was selected
            if (selectedCollector?._id === collector._id) {
                setSelectedCollector(null)
            }

            await fetchCollectors()

        }
        catch (error) {

            setErrorMessage(getErrorMessage(error))

        }
        finally {

            setActionLoading('')

        }

    }


    // Open Collector details
    const handleView = (collector) => {

        setSelectedCollector(collector)

    }


    // Display account status from MongoDB isActive field
    const getCollectorStatus = (collector) => {

        return collector.isActive ? 'Active' : 'Inactive'

    }


    // Generate a readable reference from the actual MongoDB ID
    const getCollectorReference = (id) => {

        return id ? `COL-${id.slice(-6).toUpperCase()}` : 'Collector'

    }


    return (

        <div className="space-y-7">

            {/* Page Heading */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>

                    <h1 className="text-2xl font-bold text-slate-800">
                        Manage Collectors
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage collector accounts, applications, zones and work status.
                    </p>

                </div>

                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#263B73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d2e5b]"
                >
                    <FaPlus />
                    Add Collector
                </button>

            </div>


            {/* Success Message */}

            {successMessage && (

                <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">

                    <p>{successMessage}</p>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage('')}
                    >
                        <FaTimes />
                    </button>

                </div>

            )}


            {/* Error Message */}

            {errorMessage && !showForm && (

                <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

                    <p>{errorMessage}</p>

                    <button
                        type="button"
                        onClick={() => setErrorMessage('')}
                    >
                        <FaTimes />
                    </button>

                </div>

            )}


            {/* Summary Cards */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {stats.map((item) => (

                    <div
                        key={item.title}
                        className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                    >

                        <div>

                            <p className="text-sm text-slate-500">
                                {item.title}
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                {item.value}
                            </h2>

                        </div>

                        <div
                            className="flex h-12 w-12 items-center justify-center rounded-xl text-xl"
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


            {/* Collector Directory */}

            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

                {/* Heading and Search */}

                <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">

                    <div>

                        <h2 className="text-lg font-bold text-slate-800">
                            Collector Directory
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Review applications and manage registered collectors.
                        </p>

                    </div>


                    <div className="relative w-full lg:max-w-xs">

                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search name, email or zone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400"
                        />

                    </div>

                </div>


                {/* Filters */}

                <div className="flex flex-wrap items-center gap-3 px-5 py-4">

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none"
                    >

                        <option value="All">All Account Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>

                    </select>


                    <select
                        value={availabilityFilter}
                        onChange={(e) => setAvailabilityFilter(e.target.value)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none"
                    >

                        <option value="All">All Availability</option>
                        <option value="Available">Available</option>
                        <option value="On Collection">On Collection</option>
                        <option value="Off Duty">Off Duty</option>

                    </select>

                </div>


                {/* Collector Table */}

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1050px] text-left text-sm">

                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                            <tr>

                                <th className="px-5 py-4">Collector</th>
                                <th className="px-5 py-4">Contact</th>
                                <th className="px-5 py-4">Assigned Zone</th>
                                <th className="px-5 py-4">Availability</th>
                                <th className="px-5 py-4">Account Status</th>
                                <th className="px-5 py-4 text-center">Actions</th>

                            </tr>

                        </thead>


                        <tbody className="divide-y divide-slate-100">

                            {isLoading ? (

                                <tr>

                                    <td colSpan="6" className="px-5 py-10 text-center text-slate-500">

                                        <FaSpinner className="mx-auto mb-3 animate-spin text-xl text-[#263B73]" />

                                        Loading Collector accounts...

                                    </td>

                                </tr>

                            ) : filteredCollectors.map((collector) => (

                                <tr
                                    key={collector._id}
                                    className="transition hover:bg-slate-50"
                                >

                                    <td className="px-5 py-4">

                                        <p className="font-semibold text-slate-800">
                                            {collector.name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {getCollectorReference(collector._id)}
                                        </p>

                                    </td>


                                    <td className="px-5 py-4">

                                        <p className="text-slate-700">
                                            {collector.email}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {collector.phone}
                                        </p>

                                    </td>


                                    <td className="px-5 py-4 text-slate-600">
                                        {collector.zone || 'Not assigned'}
                                    </td>


                                    <td className="px-5 py-4">

                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                            {collector.availability || 'Off Duty'}
                                        </span>

                                    </td>


                                    <td className="px-5 py-4">

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${collector.isActive
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-orange-50 text-orange-700'
                                                }`}
                                        >
                                            {getCollectorStatus(collector)}
                                        </span>

                                    </td>


                                    {/* Collector Actions */}

                                    <td className="px-5 py-4">

                                        <div className="flex items-center justify-center gap-3">

                                            <button
                                                type="button"
                                                title="View details"
                                                onClick={() => handleView(collector)}
                                                className="text-indigo-600 hover:text-indigo-800"
                                            >
                                                <FaEye />
                                            </button>


                                            <button
                                                type="button"
                                                title="Edit Collector"
                                                onClick={() => handleEdit(collector)}
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                <FaEdit />
                                            </button>


                                            <button
                                                type="button"
                                                title={
                                                    collector.isActive
                                                        ? 'Deactivate Collector'
                                                        : 'Activate Collector'
                                                }
                                                disabled={actionLoading === collector._id}
                                                onClick={() => handleToggleStatus(collector)}
                                                className={`disabled:opacity-40 ${collector.isActive
                                                    ? 'text-orange-500 hover:text-orange-700'
                                                    : 'text-green-600 hover:text-green-800'
                                                    }`}
                                            >

                                                {actionLoading === collector._id ? (
                                                    <FaSpinner className="animate-spin" />
                                                ) : (
                                                    <FaPowerOff />
                                                )}

                                            </button>


                                            <button
                                                type="button"
                                                title="Delete Collector"
                                                disabled={actionLoading === collector._id}
                                                onClick={() => handleDelete(collector)}
                                                className="text-red-500 hover:text-red-700 disabled:opacity-40"
                                            >
                                                <FaTrash />
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}


                            {!isLoading && filteredCollectors.length === 0 && (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="px-5 py-10 text-center text-slate-500"
                                    >
                                        No collectors found.
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>


                {/* Table Footer */}

                <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">

                    Showing {filteredCollectors.length} of {collectors.length} collectors

                </div>

            </div>


            {/* Add / Edit Collector Modal */}
            {showForm && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

                        {/* Modal Heading */}

                        <div className="mb-6 flex items-center justify-between">

                            <div>

                                <h2 className="text-xl font-bold text-slate-800">
                                    {editingCollector
                                        ? 'Edit Collector'
                                        : 'Add New Collector'}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    {editingCollector
                                        ? 'Update the collector account information.'
                                        : "Enter the collector's account information."}
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={handleCloseForm}
                                disabled={isSubmitting}
                                className="text-xl text-slate-400 hover:text-slate-700"
                            >
                                <FaTimes />
                            </button>

                        </div>


                        {/* Add / Edit Collector Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">

                            <div>

                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                                    placeholder="Enter full name"
                                />

                            </div>


                            <div>

                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    required
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                                    placeholder="Enter email address"
                                />

                            </div>


                            <div>

                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    required
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                                    placeholder="Enter phone number"
                                />

                            </div>


                            {/* Password is required only when creating an account */}
                            {!editingCollector && (

                                <div>

                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Password
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        minLength="6"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                                        placeholder="Create login password"
                                    />

                                </div>

                            )}


                            <div>

                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Assigned Zone
                                </label>

                                <select
                                    value={formData.zone}
                                    onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                                    required
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]">

                                    <option value="">
                                        {loadingZones ? 'Loading zones...' : 'Select Zone'}
                                    </option>

                                    {zones.map(zone => (
                                        <option key={zone._id} value={zone.zoneName}>
                                            {zone.zoneName}
                                        </option>
                                    ))}
                                </select>

                            </div>

                            <div>

                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Availability
                                </label>

                                <select
                                    name="availability"
                                    value={formData.availability}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                                >

                                    <option value="Available">Available</option>
                                    <option value="On Collection">On Collection</option>
                                    <option value="Off Duty">Off Duty</option>

                                </select>

                            </div>


                            {/* Form Error */}
                            {errorMessage && (

                                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                                    {errorMessage}
                                </div>

                            )}


                            {/* Form Buttons */}

                            <div className="flex justify-end gap-3 pt-4">

                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={handleCloseForm}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex items-center gap-2 rounded-lg bg-[#263B73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1d2e5b] disabled:cursor-not-allowed disabled:opacity-60"
                                >

                                    {isSubmitting ? (
                                        <>
                                            <FaSpinner className="animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            {editingCollector ? <FaEdit /> : <FaPlus />}
                                            {editingCollector
                                                ? 'Update Collector'
                                                : 'Add Collector'}
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* View Collector Details Modal */}

            {selectedCollector && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-5 flex items-center justify-between">

                            <h2 className="text-xl font-bold text-slate-800">
                                Collector Details
                            </h2>

                            <button
                                type="button"
                                onClick={() => setSelectedCollector(null)}
                                className="text-xl text-slate-400 hover:text-slate-700"
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <div className="space-y-4">

                            <div>

                                <p className="text-xs text-slate-500">
                                    Collector ID
                                </p>

                                <p className="font-medium text-slate-800">
                                    {getCollectorReference(selectedCollector._id)}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Full Name
                                </p>

                                <p className="font-semibold text-slate-800">
                                    {selectedCollector.name}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Email
                                </p>

                                <p className="font-medium text-slate-800">
                                    {selectedCollector.email}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Phone
                                </p>

                                <p className="font-medium text-slate-800">
                                    {selectedCollector.phone}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Assigned Zone
                                </p>

                                <p className="font-medium text-slate-800">
                                    {selectedCollector.zone || 'Not assigned'}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Availability
                                </p>

                                <p className="font-medium text-slate-800">
                                    {selectedCollector.availability || 'Off Duty'}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Account Status
                                </p>

                                <p className="font-medium text-slate-800">
                                    {getCollectorStatus(selectedCollector)}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Completed Pickups
                                </p>

                                <p className="font-medium text-slate-800">
                                    {selectedCollector.completedPickups ?? 0}
                                </p>

                            </div>

                        </div>


                        <button
                            type="button"
                            onClick={() => setSelectedCollector(null)}
                            className="mt-6 w-full rounded-lg bg-[#263B73] py-2.5 text-sm font-semibold text-white hover:bg-[#1d2e5b]"
                        >
                            Close
                        </button>

                    </div>

                </div>

            )}

        </div>

    )

}

export default ManageCollectors
