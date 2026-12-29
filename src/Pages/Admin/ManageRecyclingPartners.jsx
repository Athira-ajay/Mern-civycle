import React, { useEffect, useState } from 'react'

import {
    FaBuilding,
    FaCheckCircle,
    FaBan,
    FaSearch,
    FaPlus,
    FaEye,
    FaEdit,
    FaTimes,
    FaPowerOff
} from 'react-icons/fa'

import {
    createPartnerAPI,
    getAllPartnersAPI,
    updatePartnerAPI,
    updatePartnerStatusAPI
} from '../../Services/allAPI'


function ManageRecyclingPartners() {

    const [partners, setPartners] = useState([])
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')

    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    const [showForm, setShowForm] = useState(false)
    const [editingPartner, setEditingPartner] = useState(null)
    const [selectedPartner, setSelectedPartner] = useState(null)

    // Available recycling categories
    const recyclingCategoryOptions = [
        'Plastic',
        'Paper',
        'Glass',
        'Metal',
        'E-Waste',
        'Textile',
        'Organic Waste',
        'Batteries',
        'Cables'
    ]

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        recyclingCategories: []
    })


    // Extract API response data
    const getResponseData = (response) => {
        return response?.data?.data || response?.data || response
    }


    // Get error message
    const getErrorMessage = (error) => {
        return error?.response?.data?.message ||
            error?.message ||
            'Something went wrong. Please try again.'
    }


    // Convert address object into readable text
    const formatAddress = (address) => {

        if (!address) return 'Not provided'

        if (typeof address === 'string') {
            return address
        }

        if (typeof address === 'object') {
            return [
                address.houseName,
                address.street,
                address.city,
                address.state,
                address.pincode
            ]
                .filter(Boolean)
                .join(', ') || 'Not provided'
        }

        return 'Not provided'
    }


    // Fetch partners from MongoDB
    const fetchPartners = async () => {
        try {
            setLoading(true)

            const response = await getAllPartnersAPI()
            const result = getResponseData(response)

            if (result?.success) {
                setPartners(result.partners || [])
            }
            else {
                alert(result?.message || 'Unable to fetch partners')
            }

        }
        catch (error) {
            console.error('Fetch partners error:', error)
            alert(getErrorMessage(error))

        }
        finally {
            setLoading(false)
        }
    }


    useEffect(() => {
        fetchPartners()
    }, [])


    // Summary counts
    const totalPartners = partners.length

    const activePartners = partners.filter(partner => partner.isActive).length

    const inactivePartners = partners.filter(partner => !partner.isActive).length


    // Search and filter
    const filteredPartners = partners.filter(partner => {

        const matchesSearch =
            partner.name?.toLowerCase().includes(search.toLowerCase()) ||
            partner.email?.toLowerCase().includes(search.toLowerCase()) ||
            partner.phone?.toLowerCase().includes(search.toLowerCase()) ||
            formatAddress(partner.address).toLowerCase().includes(search.toLowerCase())

        const matchesStatus =
            statusFilter === 'All' ||
            (statusFilter === 'Active' && partner.isActive) ||
            (statusFilter === 'Inactive' && !partner.isActive)

        return matchesSearch && matchesStatus
    })


    // Open add form
    const handleAdd = () => {
        setEditingPartner(null)

        setFormData({
            name: '',
            email: '',
            password: '',
            phone: '',
            address: '',
            recyclingCategories: []
        })

        setShowForm(true)
    }


    // Open edit form
    const handleEdit = (partner) => {
        setEditingPartner(partner)

        setFormData({
            name: partner.name || '',
            email: partner.email || '',
            password: '',
            phone: partner.phone || '',
            address: formatAddress(partner.address) === 'Not provided' ? '' : formatAddress(partner.address),
            recyclingCategories: partner.recyclingCategories || []
        })

        setShowForm(true)
    }


    // Handle form input
    const handleInputChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({ ...prev, [name]: value }))
    }


    // Handle recycling category selection
    const handleCategoryChange = (category) => {

        setFormData(prev => {

            const alreadySelected = prev.recyclingCategories.includes(category)

            return {
                ...prev,
                recyclingCategories: alreadySelected
                    ? prev.recyclingCategories.filter(item => item !== category)
                    : [...prev.recyclingCategories, category]
            }

        })
    }


    // Add or update partner
    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            setSubmitting(true)

            const requestData = {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone.trim(),
                address: formData.address.trim(),
                recyclingCategories: formData.recyclingCategories
            }

            let response

            if (editingPartner) {

                response = await updatePartnerAPI(
                    editingPartner._id,
                    requestData
                )

            }
            else {

                response = await createPartnerAPI({ ...requestData, password: formData.password })

            }

            const result = getResponseData(response)

            if (result?.success) {

                alert(result.message || (editingPartner ? 'Partner updated successfully' : 'Partner account created successfully'))

                setShowForm(false)
                setEditingPartner(null)

                await fetchPartners()

            }
            else {
                alert(result?.message || 'Operation failed')
            }

        }
        catch (error) {
            console.error('Partner form error:', error)
            alert(getErrorMessage(error))

        }
        finally {
            setSubmitting(false)
        }
    }


    // Activate or deactivate partner
    const handleToggleStatus = async (partner) => {

        const newStatus = !partner.isActive

        const confirmChange = window.confirm(
            `Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} ${partner.name}?`
        )

        if (!confirmChange) return

        try {

            const response = await updatePartnerStatusAPI(
                partner._id,
                { isActive: newStatus }
            )

            const result = getResponseData(response)

            if (result?.success) {

                alert(result.message || 'Partner status updated')

                setPartners(prev =>
                    prev.map(item =>
                        item._id === partner._id
                            ? { ...item, isActive: newStatus }
                            : item
                    )
                )

                setSelectedPartner(prev =>
                    prev?._id === partner._id
                        ? { ...prev, isActive: newStatus }
                        : prev
                )

            }
            else {
                alert(result?.message || 'Unable to update status')
            }

        }
        catch (error) {
            console.error('Partner status error:', error)
            alert(getErrorMessage(error))
        }
    }


    // Status badge styles
    const getStatusStyle = (isActive) => {
        return isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
    }


    return (
        <div className="space-y-7">

            {/* Page Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Manage Recycling Partners
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Create and manage recycling partner accounts and access.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#263B73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4968B5]"
                >
                    <FaPlus />
                    Add Partner
                </button>

            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Partners</p>
                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {totalPartners}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                            <FaBuilding size={21} />
                        </div>
                    </div>
                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Active Partners</p>
                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {activePartners}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-green-100 p-3 text-green-700">
                            <FaCheckCircle size={21} />
                        </div>
                    </div>
                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Inactive Partners</p>
                            <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                {inactivePartners}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-red-100 p-3 text-red-700">
                            <FaBan size={21} />
                        </div>
                    </div>
                </div>

            </div>


            {/* Search and Filter */}
            <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row">

                <div className="relative flex-1">

                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                    <input
                        type="text"
                        placeholder="Search name, email, phone or address..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#4968B5]"
                    />

                </div>


                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>

            </div>


            {/* Partners Table */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 p-5">
                    <h2 className="font-semibold text-gray-800">
                        Recycling Partner List
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        Manage partner accounts registered in Civycle.
                    </p>
                </div>


                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1000px] text-left text-sm">

                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                            <tr>
                                <th className="px-5 py-4">Partner Name</th>
                                <th className="px-5 py-4">Contact Details</th>
                                <th className="px-5 py-4">Address</th>
                                <th className="px-5 py-4">Account Status</th>
                                <th className="px-5 py-4">Recycling Categories</th>
                                <th className="px-5 py-4">Actions</th>
                            </tr>
                        </thead>


                        <tbody className="divide-y divide-gray-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="6" className="px-5 py-12 text-center text-gray-500">
                                        Loading recycling partners...
                                    </td>
                                </tr>

                            ) : filteredPartners.length > 0 ? (

                                filteredPartners.map(partner => (

                                    <tr key={partner._id} className="transition hover:bg-gray-50">

                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-gray-800">
                                                {partner.name}
                                            </p>
                                        </td>


                                        <td className="px-5 py-4">
                                            <p className="text-gray-700">
                                                {partner.email}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {partner.phone}
                                            </p>
                                        </td>


                                        <td className="px-5 py-4 text-gray-600">
                                            {formatAddress(partner.address)}
                                        </td>


                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(partner.isActive)}`}>
                                                {partner.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>


                                        {/* Recycling Categories */}
                                        <td className="px-5 py-4">

                                            <div className="flex flex-wrap gap-2">

                                                {partner.recyclingCategories?.length > 0 ? (

                                                    partner.recyclingCategories.map((category, index) => (

                                                        <span
                                                            key={index}
                                                            className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                                                        >
                                                            {category}
                                                        </span>

                                                    ))

                                                ) : (
                                                    <span className="text-xs text-gray-400">
                                                        Not specified
                                                    </span>
                                                )}

                                            </div>

                                        </td>


                                        {/* Actions */}
                                        <td className="px-5 py-4">

                                            <div className="flex items-center gap-4">

                                                <button
                                                    onClick={() => setSelectedPartner(partner)}
                                                    title="View Details"
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <FaEye size={16} />
                                                </button>


                                                <button
                                                    onClick={() => handleEdit(partner)}
                                                    title="Edit Partner"
                                                    className="text-amber-600 hover:text-amber-800"
                                                >
                                                    <FaEdit size={16} />
                                                </button>


                                                <button
                                                    onClick={() => handleToggleStatus(partner)}
                                                    title={partner.isActive ? 'Deactivate Partner' : 'Activate Partner'}
                                                    className="text-gray-600 hover:text-gray-900"
                                                >
                                                    <FaPowerOff size={16} />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="6" className="px-5 py-12 text-center text-gray-500">
                                        {partners.length === 0
                                            ? 'No recycling partners have been added yet.'
                                            : 'No recycling partners found.'}
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>


            {/* Add / Edit Partner Modal */}
            {showForm && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

                        <div className="mb-6 flex items-center justify-between">

                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    {editingPartner ? 'Edit Recycling Partner' : 'Add Recycling Partner'}
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    {editingPartner
                                        ? 'Update partner account information.'
                                        : 'Create an account to give the partner access to Civycle.'}
                                </p>
                            </div>


                            <button
                                onClick={() => setShowForm(false)}
                                className="text-gray-500 hover:text-red-600"
                            >
                                <FaTimes size={20} />
                            </button>

                        </div>


                        <form onSubmit={handleSubmit} className="space-y-4">

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Partner / Company Name
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                                        placeholder="Enter partner name"
                                    />
                                </div>


                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                                        placeholder="Enter email"
                                    />
                                </div>


                                {!editingPartner && (

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Login Password
                                        </label>

                                        <input
                                            type="password"
                                            name="password"
                                            required
                                            minLength="6"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                                            placeholder="Create login password"
                                        />
                                    </div>

                                )}


                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Phone Number
                                    </label>

                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                                        placeholder="Enter phone number"
                                    />
                                </div>


                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Address
                                    </label>

                                    <textarea
                                        name="address"
                                        rows="3"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                                        placeholder="Enter partner address"
                                    />
                                </div>


                                {/* Recycling Categories Selection */}
                                <div className="sm:col-span-2">

                                    <label className="mb-3 block text-sm font-medium text-gray-700">
                                        Recycling Categories
                                    </label>

                                    <p className="mb-3 text-xs text-gray-500">
                                        Select the types of waste this partner accepts.
                                    </p>

                                    <div className="grid grid-cols-2 gap-3 rounded-lg border border-gray-200 p-4 sm:grid-cols-3">

                                        {recyclingCategoryOptions.map(category => (

                                            <label
                                                key={category}
                                                className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={formData.recyclingCategories.includes(category)}
                                                    onChange={() => handleCategoryChange(category)}
                                                    className="h-4 w-4 accent-[#263B73]"
                                                />

                                                {category}

                                            </label>

                                        ))}

                                    </div>

                                </div>

                            </div>


                            {!editingPartner && (
                                <p className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
                                    The email and password entered here will be used by the recycling partner to log in to Civycle.
                                </p>
                            )}


                            <div className="flex justify-end gap-3 pt-4">

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    disabled={submitting}
                                    className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-lg bg-[#263B73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4968B5] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting
                                        ? 'Please wait...'
                                        : editingPartner
                                            ? 'Update Partner'
                                            : 'Create Partner Account'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* Partner Details Modal */}
            {selectedPartner && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

                        <div className="mb-5 flex items-center justify-between">

                            <h2 className="text-xl font-bold text-gray-800">
                                Partner Details
                            </h2>

                            <button
                                onClick={() => setSelectedPartner(null)}
                                className="text-gray-500 hover:text-red-600"
                            >
                                <FaTimes size={20} />
                            </button>

                        </div>


                        <div className="mb-5 flex items-center gap-3 rounded-lg bg-blue-50 p-4">

                            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                                <FaBuilding size={24} />
                            </div>

                            <div>
                                <h3 className="font-bold text-gray-800">
                                    {selectedPartner.name}
                                </h3>

                                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedPartner.isActive)}`}>
                                    {selectedPartner.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                        </div>


                        <div className="space-y-4 text-sm">

                            <div>
                                <p className="text-gray-500">Email Address</p>
                                <p className="mt-1 font-medium text-gray-800">
                                    {selectedPartner.email}
                                </p>
                            </div>


                            <div>
                                <p className="text-gray-500">Phone Number</p>
                                <p className="mt-1 font-medium text-gray-800">
                                    {selectedPartner.phone}
                                </p>
                            </div>


                            <div>
                                <p className="text-gray-500">Address</p>
                                <p className="mt-1 font-medium text-gray-800">
                                    {formatAddress(selectedPartner.address)}
                                </p>
                            </div>


                            {/* Recycling Categories in Details */}
                            <div>
                                <p className="text-gray-500">Recycling Categories</p>

                                <div className="mt-2 flex flex-wrap gap-2">

                                    {selectedPartner.recyclingCategories?.length > 0 ? (

                                        selectedPartner.recyclingCategories.map((category, index) => (

                                            <span
                                                key={index}
                                                className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                                            >
                                                {category}
                                            </span>

                                        ))

                                    ) : (
                                        <span className="text-gray-400">
                                            Not specified
                                        </span>
                                    )}

                                </div>
                            </div>


                            <div>
                                <p className="text-gray-500">Account Role</p>
                                <p className="mt-1 font-medium capitalize text-gray-800">
                                    {selectedPartner.role}
                                </p>
                            </div>


                            <div>
                                <p className="text-gray-500">Account ID</p>
                                <p className="mt-1 break-all font-medium text-gray-800">
                                    {selectedPartner._id}
                                </p>
                            </div>

                        </div>


                        <button
                            onClick={() => setSelectedPartner(null)}
                            className="mt-6 w-full rounded-lg bg-[#263B73] py-3 text-sm font-semibold text-white hover:bg-[#4968B5]"
                        >
                            Close
                        </button>

                    </div>

                </div>

            )}

        </div>
    )
}

export default ManageRecyclingPartners
