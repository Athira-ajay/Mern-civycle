import React, { useEffect, useState } from 'react'

import {
    FaArrowLeft,
    FaClipboardList,
    FaUser,
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaHome,
    FaCity,
    FaCalendarAlt,
    FaClock,
    FaRecycle,
    FaFileAlt,
    FaLayerGroup,
    FaMap,
    FaHashtag,
    FaCreditCard,
    FaMoneyBillWave,
    FaWallet,
    FaShieldAlt,
    FaReceipt
} from 'react-icons/fa'

import { BsFillInfoCircleFill } from 'react-icons/bs'
import { Link, useParams } from 'react-router-dom'
import { toast, ToastContainer } from 'react-toastify'

import dashboardThemes from '../../Utils/dashboardThemes'
import { getPickupDetailsAPI, updateCollectionStatusAPI } from '../../Services/allAPI'


function PickupDetails() {

    const theme = dashboardThemes.collector

    const { requestId } = useParams()

    const [pickup, setPickup] = useState(null)
    const [loading, setLoading] = useState(true)

    const [updatingStatus, setUpdatingStatus] = useState(false)

    const detailCard = "rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6"
    const labelStyle = "text-xs font-medium text-gray-500"
    const valueStyle = "mt-2 break-words text-sm font-semibold text-gray-700"

    // Fetch pickup details
    const fetchPickupDetails = async () => {

        try {

            setLoading(true)
            const response = await getPickupDetailsAPI(requestId)
            const result = response?.data?.data || response?.data || response

            if (result?.success && result?.pickup) {
                setPickup(result.pickup)
            }
            else {
                toast.error(result?.message || 'Unable to fetch pickup details')
            }
        }
        catch (error) {

            console.error('Pickup details error:', error)
            toast.error(error?.response?.data?.message || 'Unable to load pickup details')
        }
        finally {
            setLoading(false)
        }
    }

    // Update collection status
    const handleUpdateStatus = async (newStatus) => {

        try {

            setUpdatingStatus(true)
            const response = await updateCollectionStatusAPI(requestId, { status: newStatus })

            const result = response?.data?.data || response?.data || response

            if (result?.success) {

                setPickup(prev => ({ ...prev, ...(result.pickup || {}), status: result.pickup?.status || newStatus }))
                toast.success(newStatus === 'in-progress' ? 'Collection started successfully' : 'Pickup completed successfully')

            }
            else {
                toast.error(result?.message || 'Unable to update collection status')
            }

        }
        catch (error) {

            console.error('Update collection status error:', error)
            toast.error(error?.response?.data?.message || 'Unable to update collection status')

        }
        finally {
            setUpdatingStatus(false)
        }

    }

    useEffect(() => {
        if (requestId) {
            fetchPickupDetails()
        }
    }, [requestId])


    // Format date
    const formatDate = (date) => {

        if (!date) return '—'
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    // Format address
    const formatAddress = (address) => {

        if (!address) return 'Not provided'
        return [
            address.addressLine,
            address.city,
            address.district,
            address.state,
            address.pincode
        ].filter(Boolean).join(', ') || 'Not provided'
    }

    // Format status
    const formatStatus = (status) => {

        if (!status) return '—'
        return status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    }

    // Display detail item
    const DetailItem = ({ label, value = '—', icon: Icon }) => (
        <div className="min-w-0">
            <div className="flex items-center gap-2">
                {Icon && <Icon className="shrink-0 text-gray-400" size={14} />}
                <p className={labelStyle}>{label}</p>
            </div>

            <p className={valueStyle}>{value}</p>
        </div>
    )

    // Display category badges
    const CategoryBadges = ({ categories }) => (
        <div className="mt-2 flex flex-wrap gap-2">
            {categories?.length > 0 ? (
                categories.map((category, index) => (
                    <span key={index} className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        {category}
                    </span>
                ))
            ) : (
                <span className="text-sm text-gray-500">Not provided</span>
            )}
        </div>
    )


    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <p className="text-sm font-medium text-gray-500">
                    Loading pickup details...
                </p>
                <ToastContainer position="top-right" autoClose={2500} />
            </div>
        )
    }

    if (!pickup) {

        return (

            <div className="space-y-5">

                <Link to="/collector/pickups" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
                    <FaArrowLeft size={13} />
                    Back to Assigned Pickups
                </Link>

                <div className="rounded-xl border border-gray-100 bg-white p-10 text-center">

                    <FaClipboardList className="mx-auto text-4xl text-gray-300" />

                    <h2 className="mt-4 font-bold text-gray-800">
                        Pickup Details Not Available
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        This request may not be assigned to your account.
                    </p>

                </div>

                <ToastContainer position="top-right" autoClose={2500} theme='colored' />

            </div>
        )
    }


    const household = pickup.household || {}
    const address = pickup.address || {}

    const isEwaste = pickup.requestType === 'ewaste'
    const wasteCategories = isEwaste ? pickup.deviceCategories : pickup.wasteCategories

    return (

        <div className="space-y-6">

            <ToastContainer position="top-right" autoClose={2500} theme='colored' />

            {/* Page Heading */}
            <div>
                <Link
                    to="/collector/pickups"
                    className="mb-4 inline-flex items-center gap-2 text-sm font-semibold transition hover:opacity-75"
                    style={{ color: theme.primary }}
                >
                    <FaArrowLeft size={13} />
                    Back to Assigned Pickups
                </Link>

                <h1 className="text-2xl font-bold text-gray-800">
                    Pickup Details
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Review the complete information of your assigned waste collection request.
                </p>
            </div>


            {/* Pickup Request Overview */}
            <div className="overflow-hidden rounded-2xl p-5 text-white shadow-sm md:p-6" style={{ backgroundColor: theme.primary }}>
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                    <div>
                        <div className="flex items-center gap-2 text-white/75">
                            <FaClipboardList size={15} />
                            <span className="text-xs font-semibold uppercase tracking-wider">
                                Pickup Request Overview
                            </span>
                        </div>

                        <h2 className="mt-3 text-xl font-bold">
                            Request Information
                        </h2>

                        <p className="mt-2 text-sm text-white/75">
                            Details of the household collection request.
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-4">
                        <p className="text-xs text-white/70">Request ID</p>

                        <p className="mt-2 text-lg font-bold">
                            {pickup._id?.slice(-8).toUpperCase()}
                        </p>
                    </div>

                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/15 pt-5 sm:grid-cols-2 lg:grid-cols-3">

                    <div>
                        <p className="text-xs text-white/65">Request Type</p>
                        <p className="mt-2 text-sm font-semibold">
                            {isEwaste ? 'E-Waste Collection' : 'Regular Waste Collection'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-white/65">Current Status</p>
                        <p className="mt-2 text-sm font-semibold">
                            {formatStatus(pickup.status)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-white/65">Request Date</p>
                        <p className="mt-2 text-sm font-semibold">
                            {formatDate(pickup.createdAt)}
                        </p>
                    </div>

                </div>
            </div>


            {/* Household Information */}
            <div className={detailCard}>

                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaUser size={18} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Household Information
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Contact details of the household requesting collection
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailItem label="Household Name" value={household.name} icon={FaUser} />
                    <DetailItem label="Contact Number" value={pickup.contactPhone || household.phone} icon={FaPhone} />
                    <DetailItem label="Email Address" value={household.email} icon={FaEnvelope} />
                </div>

            </div>


            {/* Collection Address */}
            <div className={detailCard}>

                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaMapMarkerAlt size={18} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Collection Address
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Location where the waste collection must take place
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailItem label="Address" value={address.addressLine} icon={FaHome} />
                    <DetailItem label="City / Town" value={address.city} icon={FaCity} />
                    <DetailItem label="District" value={address.district} icon={FaMap} />
                    <DetailItem label="State" value={address.state} icon={FaMapMarkerAlt} />
                    <DetailItem label="PIN Code" value={address.pincode} icon={FaHashtag} />
                    <DetailItem label="Municipal Zone" value={pickup.zone} icon={FaLayerGroup} />
                </div>

                <div className="mt-5 rounded-xl bg-gray-50 p-4">
                    <p className="text-xs font-medium text-gray-500">
                        Complete Collection Address
                    </p>
                    <p className="mt-2 text-sm font-semibold text-gray-700">
                        {formatAddress(address)}
                    </p>
                </div>

            </div>


            {/* Pickup Schedule */}
            <div className={detailCard}>

                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaCalendarAlt size={18} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Pickup Schedule
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Preferred collection date and time information
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <DetailItem
                        label="Preferred Collection Date"
                        value={formatDate(pickup.pickupDate)}
                        icon={FaCalendarAlt}
                    />

                    <DetailItem
                        label="Preferred Time Slot"
                        value={pickup.timeSlot}
                        icon={FaClock}
                    />
                </div>

                <div className="mt-6 rounded-xl bg-gray-50 p-4">
                    <p className="text-sm font-semibold text-gray-700">
                        Collection Instructions
                    </p>
                    <p className="mt-2 text-sm leading-6 text-gray-600">
                        {pickup.notes || 'No additional collection instructions provided.'}
                    </p>
                </div>

            </div>


            {/* Waste Information */}
            <div className={detailCard}>

                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaRecycle size={19} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Waste Information
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Details about the waste submitted for collection
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailItem
                        label="Waste Type"
                        value={isEwaste ? 'E-Waste' : 'Regular Waste'}
                        icon={FaFileAlt}
                    />

                    <DetailItem
                        label={isEwaste ? 'Number of Devices' : 'Requested Quantity'}
                        value={isEwaste ? pickup.deviceCount : pickup.quantity}
                        icon={FaLayerGroup}
                    />

                    <DetailItem
                        label={isEwaste ? 'Device Condition' : 'Segregation Status'}
                        value={isEwaste ? pickup.deviceCondition : pickup.segregated === true ? 'Segregated' : pickup.segregated === false ? 'Not Segregated' : '—'}
                        icon={FaRecycle}
                    />
                </div>

                <div className="mt-6">
                    <p className="text-sm font-semibold text-gray-700">
                        {isEwaste ? 'Device Categories' : 'Waste Categories'}
                    </p>

                    <CategoryBadges categories={wasteCategories} />
                </div>

                {isEwaste && (
                    <div className="mt-6">
                        <p className="text-sm font-semibold text-gray-700">
                            Device Details
                        </p>

                        <div className="mt-2 rounded-xl bg-gray-50 p-4">
                            <p className="text-sm text-gray-600">
                                {pickup.deviceDetails || 'No additional device details provided.'}
                            </p>
                        </div>
                    </div>
                )}

                <div className="mt-5 rounded-xl border border-orange-100 bg-orange-50 p-4">
                    <div className="flex items-start gap-3">
                        <BsFillInfoCircleFill className="mt-0.5 shrink-0 text-orange-500" />

                        <div>
                            <h3 className="text-sm font-semibold text-orange-800">
                                Special Handling Instructions
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-orange-700">
                                {isEwaste ? `Safety confirmation: ${pickup.safetyConfirmed ? 'Confirmed' : 'Not confirmed'}. Handle electronic devices carefully and follow the applicable safety guidelines.` : 'Check the waste categories and segregation details before beginning collection. Follow the applicable waste handling guidelines.'}
                            </p>
                        </div>
                    </div>
                </div>

            </div>


            {/* Payment Information */}
            <div className={detailCard}>

                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaCreditCard size={19} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Payment Information
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Review the payment status for this pickup.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    <div className="rounded-xl border border-gray-100 p-4">
                        <div className="flex items-center gap-2 text-gray-400">
                            <FaWallet size={15} />
                            <p className="text-xs font-medium">Service Charge</p>
                        </div>

                        <p className="mt-3 text-lg font-bold text-gray-800">
                            Available in payment records
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4">
                        <div className="flex items-center gap-2 text-gray-400">
                            <FaCreditCard size={15} />
                            <p className="text-xs font-medium">Payment Method</p>
                        </div>

                        <p className="mt-3 text-lg font-bold capitalize text-gray-800">
                            To be verified
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4">
                        <div className="flex items-center gap-2 text-gray-400">
                            <FaReceipt size={15} />
                            <p className="text-xs font-medium">Payment Status</p>
                        </div>

                        <p className="mt-3 text-lg font-bold capitalize text-gray-800">
                            {formatStatus(pickup.paymentStatus)}
                        </p>
                    </div>

                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">

                    <div className="rounded-xl border border-gray-100 p-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: theme.background, color: theme.primary }}>
                                <FaCreditCard size={17} />
                            </div>

                            <h3 className="text-sm font-bold text-gray-800">
                                Online Payment
                            </h3>
                        </div>

                        <p className="mt-5 text-xs leading-5 text-gray-500">
                            If the request is paid online, no cash collection is required.
                            Check the payment status before proceeding.
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: theme.background, color: theme.primary }}>
                                <FaMoneyBillWave size={18} />
                            </div>

                            <h3 className="text-sm font-bold text-gray-800">
                                Cash on Collection
                            </h3>
                        </div>

                        <p className="mt-5 text-xs leading-5 text-gray-500">
                            If cash payment was selected, follow the payment process
                            configured by the Municipal Admin.
                        </p>
                    </div>

                </div>

                <div className="mt-5 rounded-xl border p-4" style={{ backgroundColor: theme.background, borderColor: theme.accent }}>
                    <div className="flex items-start gap-3">
                        <FaShieldAlt className="mt-0.5 shrink-0" style={{ color: theme.primary }} />

                        <div>
                            <h3 className="text-sm font-bold" style={{ color: theme.primary }}>
                                Payment Instructions for Collector
                            </h3>

                            <ul className="mt-2 space-y-2 text-xs leading-5 text-gray-600">
                                <li>• Check the payment status before collecting any cash.</li>
                                <li>• Collect cash only when Cash on Collection is selected.</li>
                                <li>• Confirm cash receipt only after receiving the payment.</li>
                                <li>• Do not modify the service charge configured by the Municipal Admin.</li>
                            </ul>
                        </div>
                    </div>
                </div>

            </div>

            {/* Collection Status Update */}
            <div className={detailCard}>

                <div className="mb-5 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaClipboardList size={18} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Collection Status
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Update the collection progress after performing the task.
                        </p>
                    </div>

                </div>


                <div className="flex flex-col gap-4 rounded-xl bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                        <p className="text-xs text-gray-500">
                            Current Pickup Status
                        </p>

                        <span
                            className={`mt-2 inline-flex rounded-full px-4 py-2 text-sm font-semibold ${pickup.status === 'assigned'
                                ? 'bg-blue-100 text-blue-700'
                                : pickup.status === 'in-progress'
                                    ? 'bg-orange-100 text-orange-700'
                                    : pickup.status === 'completed'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-gray-100 text-gray-600'
                                }`}
                        >
                            {formatStatus(pickup.status)}
                        </span>

                    </div>


                    <div className="flex flex-wrap gap-3">

                        {pickup.status === 'assigned' && (

                            <button
                                onClick={() => handleUpdateStatus('in-progress')}
                                disabled={updatingStatus}
                                className="rounded-lg px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                                style={{ backgroundColor: theme.primary }}
                            >
                                {updatingStatus ? 'Updating...' : 'Start Collection'}
                            </button>

                        )}


                        {pickup.status === 'in-progress' && (

                            <button
                                onClick={() => handleUpdateStatus('completed')}
                                disabled={updatingStatus}
                                className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
                            >
                                {updatingStatus ? 'Updating...' : 'Complete Collection'}
                            </button>

                        )}


                        {pickup.status === 'completed' && (

                            <Link to="/collector/history" className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700">
                                View Collection History
                            </Link>

                        )}

                    </div>

                </div>

                {pickup.status === 'assigned' && (
                    <p className="mt-4 text-xs leading-5 text-gray-500">
                        Click Start Collection when you begin collecting the waste.
                    </p>
                )}

                {pickup.status === 'in-progress' && (
                    <p className="mt-4 text-xs leading-5 text-gray-500">
                        After collecting the waste, click Complete Collection to finish this request.
                    </p>
                )}

                {pickup.status === 'completed' && (
                    <p className="mt-4 text-xs leading-5 text-green-700">
                        This pickup has been completed successfully.
                    </p>
                )}

            </div>

            {/* Information Notice */}
            <div className="flex items-start gap-3 rounded-xl border p-4" style={{ backgroundColor: theme.background, borderColor: theme.accent }} >
                <BsFillInfoCircleFill className="mt-0.5 shrink-0" style={{ color: theme.primary }} />

                <div>
                    <h3 className="text-sm font-semibold" style={{ color: theme.primary }}>
                        Pickup Details Information
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-gray-600">
                        These details are retrieved from the pickup request assigned
                        to your collector account. Contact the Municipal Admin if
                        any request information needs correction.
                    </p>
                </div>
            </div>

        </div>
    )
}

export default PickupDetails
