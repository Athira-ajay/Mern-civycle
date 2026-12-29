import React, { useEffect, useState } from 'react'

import {
    FaRecycle,
    FaClipboardList,
    FaWeightHanging,
    FaCheckCircle,
    FaClock,
    FaSearch,
    FaFilter,
    FaPlusCircle,
    FaIndustry,
    FaCalendarAlt,
    FaSpinner,
    FaTrash,
    FaLeaf,
    FaInfoCircle
} from 'react-icons/fa'


import { toast, ToastContainer } from 'react-toastify'

import dashboardThemes from '../../Utils/dashboardThemes'

import { getAvailableConsignmentsAPI, createProcessingRecordAPI, getPartnerProcessingRecordsAPI, updateProcessingRecordStatusAPI } from '../../Services/allAPI'

function ProcessingRecords() {

    const theme = dashboardThemes.partner

    // Store available consignments and processing records
    const [availableConsignments, setAvailableConsignments] = useState([])
    const [processingRecords, setProcessingRecords] = useState([])

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    // Search and filters
    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')

    // Processing form
    const [formData, setFormData] = useState({
        consignmentId: '',
        wasteCategory: '',
        inputWeight: '',
        processingMethod: '',
        processingDate: new Date().toISOString().split('T')[0],
        status: 'pending',
        processingNotes: ''
    })

    // Recovered materials
    const [recoveredMaterials, setRecoveredMaterials] = useState([
        {
            materialName: '',
            quantity: '',
            unit: 'kg'
        }
    ])


    // Fetch available consignments and processing records
    const fetchProcessingData = async () => {

        try {

            setLoading(true)

            const [consignmentResponse, recordResponse] = await Promise.all([getAvailableConsignmentsAPI(), getPartnerProcessingRecordsAPI()])

            if (consignmentResponse.status === 200) {

                setAvailableConsignments(Array.isArray(consignmentResponse.data.consignments) ? consignmentResponse.data.consignments : [])

            }

            if (recordResponse.status === 200) {

                setProcessingRecords(Array.isArray(recordResponse.data.processingRecords) ? recordResponse.data.processingRecords : [])

            }

        }
        catch (error) {

            console.error('Processing data error:', error)
            toast.error(error.response?.data?.message || 'Failed to load processing records')

        }
        finally {

            setLoading(false)

        }

    }


    useEffect(() => {
        fetchProcessingData()
    }, [])


    // Get selected consignment
    const selectedConsignment = availableConsignments.find(item => item._id === formData.consignmentId)

    // Get actual categories from selected pickup request
    const getAvailableCategories = (consignment) => {

        const pickup = consignment?.pickupRequest

        if (!pickup) return []

        return [...(pickup.wasteCategories || []), ...(pickup.deviceCategories || [])]

    }

    const selectedCategories = getAvailableCategories(selectedConsignment)


    // Handle form input changes
    const handleInputChange = (e) => {

        const { name, value } = e.target
        setFormData({ ...formData, [name]: value })

    }


    // Handle consignment selection
    const handleConsignmentChange = (e) => {

        const consignmentId = e.target.value
        const consignment = availableConsignments.find(item => item._id === consignmentId)

        const categories = getAvailableCategories(consignment)

        setFormData({ ...formData, consignmentId, wasteCategory: categories.length === 1 ? categories[0] : '' })

    }

    // Add recovered material input
    const addRecoveredMaterial = () => {

        setRecoveredMaterials([...recoveredMaterials,
        {
            materialName: '',
            quantity: '',
            unit: 'kg'
        }
        ])

    }

    // Update recovered material input
    const handleRecoveredMaterialChange = (index, field, value) => {

        const updatedMaterials = [...recoveredMaterials]

        updatedMaterials[index][field] = value

        setRecoveredMaterials(updatedMaterials)

    }

    // Remove recovered material input
    const removeRecoveredMaterial = (index) => {

        if (recoveredMaterials.length === 1) {
            setRecoveredMaterials([
                {
                    materialName: '',
                    quantity: '',
                    unit: 'kg'
                }
            ])
            return
        }

        setRecoveredMaterials(recoveredMaterials.filter((item, i) => i !== index))

    }

    // Clear form
    const clearForm = () => {

        setFormData({
            consignmentId: '',
            wasteCategory: '',
            inputWeight: '',
            processingMethod: '',
            processingDate: new Date().toISOString().split('T')[0],
            status: 'pending',
            processingNotes: ''
        })

        setRecoveredMaterials([
            {
                materialName: '',
                quantity: '',
                unit: 'kg'
            }
        ])

    }

    // Create Processing Record
    const handleSubmit = async (e) => {

        e.preventDefault()

        if (
            !formData.consignmentId ||
            !formData.wasteCategory ||
            !formData.inputWeight ||
            Number(formData.inputWeight) <= 0 ||
            !formData.processingMethod ||
            !formData.processingDate
        ) {

            toast.warning('Please fill all required processing details')
            return

        }

        // Remove empty recovered-material rows
        const validMaterials = recoveredMaterials.filter(item => item.materialName.trim() && item.quantity).map(item => ({
            materialName: item.materialName.trim(),
            quantity: Number(item.quantity),
            unit: item.unit
        }))


        // Validate recovered material quantities
        const invalidMaterial = validMaterials.some(item => item.quantity <= 0)

        if (invalidMaterial) {
            toast.warning('Recovered material quantity must be greater than zero')
            return
        }

        try {

            setSaving(true)

            const requestBody = {
                ...formData,
                inputWeight: Number(formData.inputWeight),
                recoveredMaterials: validMaterials
            }

            const response = await createProcessingRecordAPI(requestBody)

            if (response.status === 201) {

                toast.success('Processing record created successfully')
                clearForm()

                // Refresh records and available consignments
                await fetchProcessingData()

            }

        }
        catch (error) {

            console.error('Create processing record error:', error)
            toast.error(error.response?.data?.message || 'Failed to create processing record')

        }
        finally {

            setSaving(false)

        }

    }

    // Update Processing Status
    const handleStatusChange = async (recordId, status) => {

        try {

            const response = await updateProcessingRecordStatusAPI(recordId, { status })

            if (response.status === 200) {

                toast.success('Processing status updated')
                await fetchProcessingData()

            }

        }
        catch (error) {

            console.error('Status update error:', error)
            toast.error(error.response?.data?.message || 'Failed to update processing status')

        }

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


    // Search and filters
    const filteredRecords = processingRecords.filter((record) => {

        const processingId = record._id?.toLowerCase() || ''

        const consignmentId = record.consignment?._id?.toLowerCase() || ''

        const category = record.wasteCategory || ''

        const searchValue = search.toLowerCase()

        const matchesSearch = processingId.includes(searchValue) || consignmentId.includes(searchValue)

        const matchesCategory = categoryFilter === 'all' || category.toLowerCase() === categoryFilter.toLowerCase()

        const matchesStatus = statusFilter === 'all' || record.status === statusFilter

        return matchesSearch && matchesCategory && matchesStatus

    })


    // Dynamic category filter options
    const categories = [...new Set(processingRecords.map(record => record.wasteCategory).filter(Boolean))]


    // Summary values
    const totalRecords = processingRecords.length

    const totalInputWeight = processingRecords.reduce((total, record) => total + Number(record.inputWeight || 0), 0)

    const completedRecords = processingRecords.filter(record => record.status === 'completed').length

    const inProgressRecords = processingRecords.filter(record => record.status === 'in-progress').length


    // Summary Cards
    const summaryCards = [
        {
            title: 'Total Processing Records',
            value: totalRecords,
            icon: <FaClipboardList />,
            color: '#276B91'
        },
        {
            title: 'Waste Received for Processing',
            value: `${totalInputWeight.toFixed(2)} kg`,
            icon: <FaWeightHanging />,
            color: '#8B70C5'
        },
        {
            title: 'Processing Completed',
            value: completedRecords,
            icon: <FaCheckCircle />,
            color: '#279B79'
        },
        {
            title: 'Processing in Progress',
            value: inProgressRecords,
            icon: <FaClock />,
            color: '#D69A38'
        }
    ]


    return (

        <div className="space-y-7">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Processing Records
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Record and monitor the processing activities of received waste consignments.
                </p>
            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {summaryCards.map((card, index) => (

                    <div key={index} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    {card.title}
                                </p>

                                <h2 className="mt-3 text-2xl font-bold text-slate-800">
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


            {/* Processing Records List */}
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">

                {/* Section Heading */}
                <div className="border-b border-slate-100 p-5">

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Processing Records List
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                View and monitor waste processing activities.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 text-sm font-medium" style={{ color: theme.primary }}>
                            <FaIndustry />
                            Facility Operations
                        </div>

                    </div>

                </div>

                {/* Search and Filters */}
                <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row">

                    <div className="relative flex-1">

                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search by processing ID or consignment ID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#409FC1]"
                        />

                    </div>

                    <div className="relative">

                        <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm text-slate-600 outline-none focus:border-[#409FC1] sm:w-48"
                        >
                            <option value="all">All Categories</option>

                            {categories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}

                        </select>

                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#409FC1] sm:w-48"
                    >
                        <option value="all">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>

                </div>

                <div className="border-b border-slate-100 px-5 py-3">
                    <p className="text-sm text-slate-500">
                        Showing {filteredRecords.length} of {processingRecords.length} processing records
                    </p>
                </div>


                {/* Processing Records Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1100px] text-left">

                        <thead className="bg-[#F3F8FB]">

                            <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">

                                <th className="px-5 py-4">Processing ID</th>
                                <th className="px-5 py-4">Consignment ID</th>
                                <th className="px-5 py-4">Waste Category</th>
                                <th className="px-5 py-4">Input Weight</th>
                                <th className="px-5 py-4">Processing Method</th>
                                <th className="px-5 py-4">Processing Date</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Action</th>

                            </tr>

                        </thead>


                        <tbody className="divide-y divide-slate-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="8" className="py-16 text-center">

                                        <FaSpinner className="mx-auto mb-3 animate-spin text-2xl" style={{ color: theme.primary }} />

                                        <p className="text-sm text-slate-500">
                                            Loading processing records...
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

                                        <td className="px-5 py-5 whitespace-nowrap text-slate-600">
                                            {Number(record.inputWeight).toFixed(2)} kg
                                        </td>

                                        <td className="px-5 py-5 text-slate-600">
                                            {formatText(record.processingMethod)}
                                        </td>

                                        <td className="px-5 py-5 whitespace-nowrap text-slate-600">
                                            {formatDate(record.processingDate)}
                                        </td>

                                        <td className="px-5 py-5">
                                            <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(record.status)}`}>
                                                {formatText(record.status)}
                                            </span>
                                        </td>

                                        <td className="px-5 py-5">

                                            <select
                                                value={record.status}
                                                onChange={(e) => handleStatusChange(record._id, e.target.value)}
                                                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#409FC1]"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="in-progress">In Progress</option>
                                                <option value="completed">Completed</option>
                                            </select>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16 text-center">

                                        <div className="mx-auto flex max-w-md flex-col items-center">

                                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF4F9] text-3xl text-[#409FC1]">
                                                <FaRecycle />
                                            </div>

                                            <h3 className="text-base font-semibold text-slate-700">
                                                No Processing Records
                                            </h3>

                                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                                Create a processing record using a confirmed waste consignment. Saved records will appear here.
                                            </p>

                                        </div>

                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>


            {/* Record Waste Processing Form */}
            <form onSubmit={handleSubmit} className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF4F9] text-lg text-[#276B91]">
                        <FaPlusCircle />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Record Waste Processing
                        </h2>

                        <p className="text-sm text-slate-500">
                            Enter the details of a waste processing activity.
                        </p>
                    </div>

                </div>


                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Consignment */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Consignment *
                        </label>

                        <select
                            name="consignmentId"
                            value={formData.consignmentId}
                            onChange={handleConsignmentChange}
                            required
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#409FC1]"
                        >
                            <option value="">Select received consignment</option>

                            {availableConsignments.map(item => (
                                <option key={item._id} value={item._id}>
                                    {item._id.slice(-8).toUpperCase()} - {item.pickupRequest?.household?.name || 'Household'}
                                </option>
                            ))}

                        </select>

                        {availableConsignments.length === 0 && (
                            <p className="mt-2 text-xs text-amber-600">
                                No unprocessed received consignments are available.
                            </p>
                        )}

                    </div>


                    {/* Processing Date */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Processing Date *
                        </label>

                        <div className="relative">
                            <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                            <input
                                type="date"
                                name="processingDate"
                                value={formData.processingDate}
                                onChange={handleInputChange}
                                required
                                className="w-full rounded-lg border border-slate-200 py-3 pl-11 pr-4 text-sm text-slate-600 outline-none focus:border-[#409FC1]"
                            />
                        </div>
                    </div>


                    {/* Waste Category */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Waste Category *
                        </label>

                        <select
                            name="wasteCategory"
                            value={formData.wasteCategory}
                            onChange={handleInputChange}
                            required
                            disabled={!formData.consignmentId}
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#409FC1] disabled:bg-slate-50"
                        >
                            <option value="">Select waste category</option>

                            {selectedCategories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}

                        </select>
                    </div>

                    {/* Input Weight */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Input Weight (kg) *
                        </label>

                        <div className="relative">
                            <FaWeightHanging className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                            <input
                                type="number"
                                name="inputWeight"
                                min="0.01"
                                step="0.01"
                                value={formData.inputWeight}
                                onChange={handleInputChange}
                                placeholder="Enter weight processed"
                                required
                                className="w-full rounded-lg border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#409FC1]"
                            />
                        </div>
                    </div>


                    {/* Processing Method */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Processing Method *
                        </label>

                        <select
                            name="processingMethod"
                            value={formData.processingMethod}
                            onChange={handleInputChange}
                            required
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#409FC1]"
                        >
                            <option value="">Select processing method</option>
                            <option value="sorting">Sorting and Segregation</option>
                            <option value="shredding">Shredding</option>
                            <option value="compacting">Compacting</option>
                            <option value="material-recovery">Material Recovery</option>
                            <option value="dismantling">Dismantling</option>
                            <option value="authorized-transfer">Authorized Facility Transfer</option>
                        </select>
                    </div>

                    {/* Processing Status */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Processing Status
                        </label>

                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#409FC1]"
                        >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                </div>

                {/* Recovered Materials */}
                <div className="mt-7 rounded-xl border border-slate-100 bg-slate-50 p-5">

                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h3 className="flex items-center gap-2 font-semibold text-slate-800">
                                <FaLeaf style={{ color: theme.primary }} />
                                Recovered Materials
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                Add the materials recovered during this processing activity.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={addRecoveredMaterial}
                            className="flex w-fit items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold"
                            style={{
                                borderColor: theme.primary,
                                color: theme.primary
                            }}
                        >
                            <FaPlusCircle />
                            Add Material
                        </button>

                    </div>


                    <div className="space-y-4">

                        {recoveredMaterials.map((material, index) => (

                            <div key={index} className="grid grid-cols-1 items-end gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_1fr_130px_auto]">

                                <div>
                                    <label className="mb-2 block text-xs font-medium text-slate-600">
                                        Material Name
                                    </label>

                                    <input
                                        type="text"
                                        value={material.materialName}
                                        onChange={(e) => handleRecoveredMaterialChange(index, 'materialName', e.target.value)}
                                        placeholder="e.g. Recovered plastic"
                                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#409FC1]"
                                    />
                                </div>


                                <div>
                                    <label className="mb-2 block text-xs font-medium text-slate-600">
                                        Recovered Quantity
                                    </label>

                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={material.quantity}
                                        onChange={(e) => handleRecoveredMaterialChange(index, 'quantity', e.target.value)}
                                        placeholder="Enter quantity"
                                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#409FC1]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-medium text-slate-600">
                                        Unit
                                    </label>

                                    <select
                                        value={material.unit}
                                        onChange={(e) => handleRecoveredMaterialChange(index, 'unit', e.target.value)}
                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#409FC1]"
                                    >
                                        <option value="kg">Kg</option>
                                        <option value="pieces">Pieces</option>
                                    </select>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeRecoveredMaterial(index)}
                                    title="Remove material"
                                    className="flex h-10 w-10 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50"
                                >
                                    <FaTrash />
                                </button>

                            </div>

                        ))}

                    </div>

                </div>

                {/* Processing Notes */}
                <div className="mt-5">

                    <label className="mb-2 block text-sm font-medium text-slate-700">
                        Processing Notes
                    </label>

                    <textarea
                        name="processingNotes"
                        rows="4"
                        value={formData.processingNotes}
                        onChange={handleInputChange}
                        placeholder="Describe the processing activity, observations, or issues..."
                        className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#409FC1]"
                    />

                </div>

                {/* Form Buttons */}
                <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

                    <button
                        type="button"
                        onClick={clearForm}
                        className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        Clear
                    </button>

                    <button
                        type="submit"
                        disabled={saving || availableConsignments.length === 0}
                        className="rounded-lg px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        style={{ backgroundColor: theme.primary }}
                    >
                        {saving ? 'Saving...' : 'Save Processing Record'}
                    </button>

                </div>

            </form>

            {/* Processing Guidelines */}
            <div className="rounded-xl border border-[#D6EAF3] bg-[#EAF4F9] p-5">

                <div className="flex items-start gap-3">

                    <FaInfoCircle className="mt-1 shrink-0 text-lg text-[#276B91]" />

                    <div>
                        <h3 className="font-semibold text-[#245D7D]">
                            Processing Record Guidelines
                        </h3>

                        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                            <li>• Create processing records only for waste consignments whose receipt has been confirmed.</li>
                            <li>• Record the actual weight of waste entering the processing stage.</li>
                            <li>• Select the processing method that accurately describes the activity performed.</li>
                            <li>• Update the processing status according to the actual progress.</li>
                            <li>• Add recovered materials and their actual quantities when available.</li>
                        </ul>
                    </div>

                </div>

            </div>

            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )

}

export default ProcessingRecords
