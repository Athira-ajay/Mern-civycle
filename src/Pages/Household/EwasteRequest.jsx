import React, { useEffect, useState } from 'react'
import {
    FaLaptop,
    FaMobileScreenButton,
    FaTv,
    FaBatteryFull,
    FaPlug,
    FaBlender,
    FaCalendarDays,
    FaClock,
    FaLocationDot,
    FaPhone,
    FaShieldHalved,
    FaRecycle,
    FaArrowRight,
    FaBoxOpen,
    FaCreditCard,
    FaMoneyBillWave,
    FaWallet,
} from 'react-icons/fa6'

import { BsFillInfoCircleFill } from "react-icons/bs";

import dashboardThemes from '../../Utils/dashboardThemes'
import {
    profileAPI,
    scheduleEwasteAPI,
    createPaymentAPI,
    verifyStripePaymentAPI,
    submitPickupRequestAPI,
    getHouseholdServiceChargesAPI
} from '../../Services/allAPI'

import { toast, ToastContainer } from 'react-toastify'
import { FaCheckCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';


function EwasteRequest() {

    const theme = dashboardThemes.household

    // Form data
    const [formData, setFormData] = useState({

        deviceCategories: [],
        deviceCount: '',
        deviceCondition: '',
        deviceDetails: '',

        houseName: '',
        street: '',
        city: '',
        zone: '',
        contactPhone: '',

        pickupDate: '',
        timeSlot: '',
        notes: '',

        safetyConfirmed: false

    })

    // Other states
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [successRequest, setSuccessRequest] = useState(null)

    // Payment states
    const [requestId, setRequestId] = useState('')
    const [paymentMethod, setPaymentMethod] = useState('')
    const [paymentStatus, setPaymentStatus] = useState('unpaid')
    const [paymentLoading, setPaymentLoading] = useState(false)
    const [paymentCompleted, setPaymentCompleted] = useState(false)

    // Service charge states
    const [ewasteCollectionCharge, setEwasteCollectionCharge] = useState(null)
    const [chargeLoading, setChargeLoading] = useState(true)
    const [chargeError, setChargeError] = useState('')

    const navigate = useNavigate()

    // Get today's date in local YYYY-MM-DD format
    const today = new Date()
    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-')


    // Fetch household profile and prefill address/contact details
    useEffect(() => {

        const fetchHouseholdProfile = async () => {

            try {

                const result = await profileAPI()

                if (result.status === 200) {

                    const household = result.data.user

                    setFormData(prev => ({
                        ...prev,

                        houseName: household.address?.houseName || '',
                        street: household.address?.street || '',
                        city: household.address?.city || '',
                        contactPhone: household.phone || ''

                    }))

                }

            }
            catch (error) {

                console.log("Household Profile Error:", error)
                setErrorMessage("Unable to load your household profile. Please try refreshing the page.")

            }

        }

        fetchHouseholdProfile()

    }, [])


    // Fetch E-Waste Collection Service Charge
    useEffect(() => {

        const fetchServiceCharges = async () => {

            try {

                setChargeLoading(true)
                setChargeError('')

                const result = await getHouseholdServiceChargesAPI()

                if (result.status === 200 && result.data.success) {

                    if (result.data.charges) {

                        setEwasteCollectionCharge(
                            Number(result.data.charges.ewasteCollectionCharge)
                        )

                    }
                    else {

                        setEwasteCollectionCharge(null)
                        setChargeError('Service charges have not been configured by Admin yet.')

                    }

                }

            }
            catch (error) {

                console.log('E-Waste Service Charge Fetch Error:', error)
                setChargeError(
                    error.response?.data?.message ||
                    'Unable to load e-waste collection charges.'
                )

            }
            finally {

                setChargeLoading(false)

            }

        }

        fetchServiceCharges()

    }, [])


    // Handle normal input changes
    const handleChange = (event) => {

        const { name, value } = event.target
        setFormData(prev => ({ ...prev, [name]: value }))

    }

    // Handle device category checkbox selection
    const handleCategoryChange = (event) => {

        const { value, checked } = event.target
        setFormData(prev => {

            let updatedCategories = [...prev.deviceCategories]
            if (checked) {

                updatedCategories.push(value)

            }
            else {

                updatedCategories = updatedCategories.filter(category => category !== value)

            }

            return {
                ...prev, deviceCategories: updatedCategories
            }

        })

    }


    // Handle safety confirmation checkbox
    const handleSafetyChange = (event) => {

        setFormData(prev => ({ ...prev, safetyConfirmed: event.target.checked })
        )

    }

    // Clear form while retaining household profile details
    const handleClear = () => {

        setFormData(prev => ({
            ...prev,

            deviceCategories: [],
            deviceCount: '',
            deviceCondition: '',
            deviceDetails: '',

            zone: '',

            pickupDate: '',
            timeSlot: '',
            notes: '',

            safetyConfirmed: false

        }))

        setRequestId('')
        setPaymentMethod('')
        setPaymentStatus('unpaid')
        setPaymentCompleted(false)
        setSuccessRequest(null)
        setErrorMessage('')
        sessionStorage.removeItem('civycleEwasteDraft')

    }


    // Restore E-Waste Draft and Verify Stripe Payment
    useEffect(() => {

        const handleStripeReturn = async () => {

            const params = new URLSearchParams(window.location.search)
            const sessionId = params.get('session_id')
            const paymentCancelled = params.get('payment_cancelled')

            // Restore saved e-waste form details after Stripe redirect
            const savedDraft = sessionStorage.getItem('civycleEwasteDraft')
            let draftData = null

            if (savedDraft) {
                try {
                    draftData = JSON.parse(savedDraft)
                    setFormData(prev => ({ ...prev, ...draftData.formData }))
                    setRequestId(draftData.requestId || '')
                }
                catch (error) {
                    console.log('Unable to restore e-waste draft:', error)
                    sessionStorage.removeItem('civycleEwasteDraft')
                }
            }

            // Handle cancelled Stripe checkout
            if (paymentCancelled === 'true') {

                setPaymentMethod('')
                setPaymentStatus('unpaid')
                setPaymentCompleted(false)
                toast.info('Online payment was cancelled. Your e-waste details are saved. Select a payment method to try again.')

                window.history.replaceState({}, document.title, window.location.pathname)
                return
            }

            // No Stripe session returned
            if (!sessionId) return

            try {

                setPaymentLoading(true)
                setErrorMessage('')

                const result = await verifyStripePaymentAPI({ sessionId })

                if (
                    result.status === 200 &&
                    result.data.success &&
                    result.data.paymentStatus === 'paid'
                ) {

                    setRequestId(result.data.requestId)
                    setPaymentMethod('online')
                    setPaymentStatus('paid')
                    setPaymentCompleted(true)

                    toast.success('E-waste collection payment completed successfully!')

                    window.history.replaceState({}, document.title, window.location.pathname)
                    window.scrollTo({ top: 0, behavior: 'smooth' })

                }
                else {
                    setErrorMessage(
                        result.data.message ||
                        'Payment could not be verified. Please try again.'
                    )
                }

            }
            catch (error) {

                console.log('E-Waste Stripe Verification Error:', error)
                setErrorMessage(
                    error.response?.data?.message ||
                    'Unable to verify your payment. Please try again.'
                )

            }
            finally {
                setPaymentLoading(false)
            }

        }

        handleStripeReturn()

    }, [])

    // Clear form fields after successful submission
    // Retain household profile details and submitted request information
    const handleSuccessfulSubmission = (requestData) => {

        setSuccessRequest(requestData)

        setFormData(prev => ({
            ...prev,
            deviceCategories: [],
            deviceCount: '',
            deviceCondition: '',
            deviceDetails: '',
            zone: '',
            pickupDate: '',
            timeSlot: '',
            notes: '',
            safetyConfirmed: false
        }))

        setErrorMessage('')

        sessionStorage.removeItem('civycleEwasteDraft')

        setTimeout(() => {
            navigate('/household/requests')
        }, 1500)
    }

    // Validate details, create draft request and process selected payment
    const handleSubmit = async (event) => {

        event.preventDefault()
        setErrorMessage('')
        setSuccessRequest(null)

        // Device category validation
        if (formData.deviceCategories.length === 0) {
            setErrorMessage('Please select at least one electronic device category.')
            return
        }

        // Device count validation
        if (
            !formData.deviceCount ||
            !Number.isInteger(Number(formData.deviceCount)) ||
            Number(formData.deviceCount) < 1
        ) {
            setErrorMessage('Please enter a valid number of devices.')
            return
        }

        // Device condition validation
        if (!formData.deviceCondition) {
            setErrorMessage('Please select the overall device condition.')
            return
        }

        // Address validation
        if (
            !formData.houseName.trim() ||
            !formData.street.trim() ||
            !formData.city.trim()
        ) {
            setErrorMessage('Please update your complete household address in your profile.')
            return
        }

        // Zone validation
        if (!formData.zone.trim()) {
            setErrorMessage('Please enter your municipal zone.')
            return
        }

        // Contact number validation
        if (!formData.contactPhone.trim()) {
            setErrorMessage('Please enter your contact number.')
            return
        }

        // Pickup date validation
        if (!formData.pickupDate) {
            setErrorMessage('Please select your preferred pickup date.')
            return
        }

        if (formData.pickupDate < minimumDate) {
            setErrorMessage('Pickup date cannot be in the past.')
            return
        }

        // Time slot validation
        if (!formData.timeSlot) {
            setErrorMessage('Please select your preferred pickup time.')
            return
        }

        // Safety confirmation validation
        if (!formData.safetyConfirmed) {
            setErrorMessage('Please confirm that you have read and understood the e-waste safety guidelines.')
            return
        }

        // Payment method validation
        if (!paymentMethod) {
            setErrorMessage('Please select a payment method to continue.')
            return
        }

        if (chargeLoading) {
            setErrorMessage('Please wait while the e-waste collection charge is loading.')
            return
        }

        if (ewasteCollectionCharge === null || !Number.isFinite(ewasteCollectionCharge) || ewasteCollectionCharge < 0) {
            setErrorMessage('E-waste collection charge is not available. Please contact Admin.')
            return
        }

        // Prepare the exact e-waste request body expected by the backend
        const requestBody = {
            deviceCategories: formData.deviceCategories,
            deviceCount: Number(formData.deviceCount),
            deviceCondition: formData.deviceCondition,
            deviceDetails: formData.deviceDetails,
            pickupDate: formData.pickupDate,
            timeSlot: formData.timeSlot,
            contactPhone: formData.contactPhone,
            zone: formData.zone,
            notes: formData.notes,
            safetyConfirmed: formData.safetyConfirmed
        }

        try {

            setIsSubmitting(true)

            // Step 1: Reuse the existing draft or create a new e-waste request
            let currentRequestId = requestId

            if (!currentRequestId) {

                const requestResult = await scheduleEwasteAPI(requestBody)

                if (requestResult.status !== 201 || !requestResult.data.ewasteRequest?._id) {
                    throw new Error('Unable to create the e-waste request.')
                }

                currentRequestId = requestResult.data.ewasteRequest._id
                setRequestId(currentRequestId)

            }

            // Step 2: Create or retrieve the payment record
            const paymentResult = await createPaymentAPI({
                requestId: currentRequestId,
                paymentMethod
            })

            if (paymentResult.status !== 200 && paymentResult.status !== 201) {
                throw new Error(paymentResult.data?.message || 'Unable to create payment.')
            }

            // Online payment: save the form draft and redirect to Stripe
            if (paymentMethod === 'online') {

                const checkoutUrl = paymentResult.data.checkoutUrl

                if (!checkoutUrl) {
                    throw new Error('Stripe checkout URL was not received.')
                }

                sessionStorage.setItem('civycleEwasteDraft', JSON.stringify({
                    requestId: currentRequestId,
                    formData
                })
                )

                window.location.assign(checkoutUrl)
                return

            }

            // Cash payment: submit the request immediately; payment remains pending
            if (paymentMethod === 'cash') {

                const submitResult = await submitPickupRequestAPI(currentRequestId)

                if (submitResult.status !== 200) {
                    throw new Error(submitResult.data?.message || 'Unable to submit the e-waste request.')
                }

                setPaymentStatus('pending')
                setPaymentCompleted(true)

                handleSuccessfulSubmission(
                    submitResult.data.ewasteRequest ||
                    submitResult.data.request ||
                    { _id: currentRequestId }
                )

                toast.success(
                    'Your e-waste collection request has been submitted. Cash payment is pending on collection.'
                )

            }

        }
        catch (error) {

            console.log('E-Waste Payment Error:', error)
            setErrorMessage(
                error.response?.data?.message ||
                error.message ||
                'Failed to process your e-waste request. Please try again.'
            )

        }
        finally {
            setIsSubmitting(false)
        }

    }

    // Final submission after successful Stripe payment
    const handleFinalSubmit = async () => {

        if (!requestId) {
            setErrorMessage('E-waste request was not found. Please try again.')
            return
        }

        if (!paymentCompleted || paymentStatus !== 'paid') {
            setErrorMessage('Please complete the online payment before submitting the request.')
            return
        }

        try {

            setIsSubmitting(true)
            setErrorMessage('')

            const result = await submitPickupRequestAPI(requestId)

            if (result.status === 200) {

                handleSuccessfulSubmission(
                    result.data.ewasteRequest ||
                    result.data.request ||
                    { _id: requestId }
                )

                toast.success('Payment has successfully done!!!')

            }

        }
        catch (error) {

            console.log('Final E-Waste Submission Error:', error)
            setErrorMessage(
                error.response?.data?.message ||
                'Failed to submit e-waste request. Please try again.'
            )

        }
        finally {
            setIsSubmitting(false)
        }

    }



    return (
        <div className="mx-auto w-full max-w-[1500px] space-y-7">

            {/* Page Heading */}
            <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium"
                    style={{ color: theme.primary }}>
                    <FaRecycle />
                    <span>Household Services</span>
                    <FaArrowRight className="text-xs" />
                    <span>E-Waste Collection</span>
                </div>

                <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
                    Request E-Waste Collection
                </h1>

            </div>

            {/* Information Banner */}
            <div className="flex flex-col gap-4 rounded-2xl border border-[#CDE9DF] bg-[#EAF6F0] p-5 sm:flex-row sm:items-center sm:p-6">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl"
                    style={{ color: theme.primary }}>
                    <FaRecycle />
                </div>

                <div>
                    <h2 className="font-semibold text-gray-800">
                        Give your electronics a responsible second life
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-gray-600">
                        Electronic waste requires specialized handling. Provide accurate
                        device details so the collection and recycling process can be
                        arranged safely.
                    </p>
                </div>
            </div>

            {/* Success Message */}
            {successRequest && (

                <div className="rounded-2xl border border-green-200 bg-green-50 p-5">

                    <div className="flex items-start gap-3">

                        <FaRecycle className="mt-1 text-xl text-green-700" />

                        <div>

                            <h3 className="font-semibold text-green-800">
                                E-Waste Request Submitted Successfully!
                            </h3>

                            <p className="mt-1 text-sm text-green-700">
                                Your e-waste collection request has been recorded.
                                You can track its progress from My Pickup Requests.
                            </p>

                            <div className="mt-3 rounded-lg bg-white p-3">

                                <p className="text-xs font-medium text-gray-500">
                                    YOUR REQUEST ID
                                </p>

                                <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                                    {successRequest._id}
                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* Error Message */}
            {errorMessage && (

                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {errorMessage}
                </div>

            )}

            {/* Main Layout */}
            <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-[minmax(0,2.5fr)_minmax(280px,1fr)]">

                {/* E-Waste Form */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

                    <div className="mb-7 border-b border-gray-100 pb-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF6F0] text-xl"
                                style={{ color: theme.primary }}>
                                <FaBoxOpen />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    E-Waste Request Details
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Enter the details of the electronic items for collection.
                                </p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-7" noValidate>

                        {/* Device Information */}
                        <section>
                            <h3 className="mb-4 text-sm font-semibold text-gray-800">
                                01. Device Information
                            </h3>

                            <div className="space-y-5">

                                {/* Device Category */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Electronic Device Category
                                    </label>

                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                                        {[
                                            { label: 'Mobile Phones', icon: <FaMobileScreenButton /> },
                                            { label: 'Laptops & Computers', icon: <FaLaptop /> },
                                            { label: 'TVs & Monitors', icon: <FaTv /> },
                                            { label: 'Batteries', icon: <FaBatteryFull /> },
                                            { label: 'Cables & Accessories', icon: <FaPlug /> },
                                            { label: 'Home Appliances', icon: <FaBlender /> }
                                        ].map((item) => (
                                            <label
                                                key={item.label}
                                                className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 p-3 text-sm text-gray-600 transition hover:border-[#39A99B] hover:bg-[#F1F8F5] has-[:checked]:border-[#167C78] has-[:checked]:bg-[#EAF6F0]">
                                                <input
                                                    type="checkbox"
                                                    name="deviceCategory"
                                                    value={item.label}
                                                    checked={formData.deviceCategories.includes(item.label)}
                                                    onChange={handleCategoryChange}
                                                    className="h-4 w-4 accent-[#167C78]"
                                                />

                                                <span className="text-lg" style={{ color: theme.primary }}>
                                                    {item.icon}
                                                </span>

                                                <span>{item.label}</span>
                                            </label>
                                        ))}

                                    </div>
                                </div>

                                {/* Quantity and Condition */}
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Number of Devices
                                        </label>
                                        <input
                                            type="number"
                                            name="deviceCount"
                                            min="1"
                                            step="1"
                                            value={formData.deviceCount}
                                            onChange={handleChange}
                                            placeholder="Enter device quantity"
                                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#167C78] focus:ring-2  focus:ring-[#167C78]/10"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Overall Device Condition
                                        </label>
                                        <select
                                            name="deviceCondition"
                                            value={formData.deviceCondition}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-gray-200  bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#167C78] focus:ring-2  focus:ring-[#167C78]/10"
                                        >
                                            <option value="" disabled>Select device condition</option>
                                            <option>Working</option>
                                            <option>Partially Damaged</option>
                                            <option>Non-functional</option>
                                            <option>Mixed Conditions</option>
                                        </select>
                                    </div>

                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Additional Device Details
                                        <span className="font-normal text-gray-400"> (Optional)</span>
                                    </label>
                                    <textarea
                                        name="deviceDetails"
                                        rows="3"
                                        value={formData.deviceDetails}
                                        onChange={handleChange}
                                        placeholder="Mention device names, models, or other relevant details..."
                                        className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                    />
                                </div>

                            </div>
                        </section>

                        {/* Pickup Address */}
                        <section className="border-t border-gray-100 pt-6">
                            <h3 className="mb-4 text-sm font-semibold text-gray-800">
                                02. Pickup Address
                            </h3>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        House / Building Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.houseName}
                                        readOnly
                                        placeholder="Enter house or building name"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Street / Locality
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.street}
                                        readOnly
                                        placeholder="Enter street or locality"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        readOnly
                                        placeholder="Enter city"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Municipal Zone
                                    </label>
                                    <input
                                        type="text"
                                        name="zone"
                                        value={formData.zone}
                                        onChange={handleChange}
                                        placeholder="Enter municipal zone"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                    />
                                </div>

                            </div>

                            <div className="mt-5">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Contact Number
                                </label>
                                <div className="relative">
                                    <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="tel"
                                        name="contactPhone"
                                        value={formData.contactPhone}
                                        onChange={handleChange}
                                        placeholder="Enter contact number"
                                        className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Pickup Schedule */}
                        <section className="border-t border-gray-100 pt-6">
                            <h3 className="mb-4 text-sm font-semibold text-gray-800">
                                03. Preferred Collection Schedule
                            </h3>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Preferred Pickup Date
                                    </label>
                                    <div className="relative">
                                        <FaCalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="date"
                                            name="pickupDate"
                                            min={minimumDate}
                                            value={formData.pickupDate}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-600 outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Preferred Time Slot
                                    </label>
                                    <div className="relative">
                                        <FaClock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <select
                                            defaultValue=""
                                            name="timeSlot"
                                            value={formData.timeSlot}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-600 outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                        >
                                            <option value="" disabled>Select preferred time</option>
                                            <option>Morning</option>
                                            <option>Afternoon</option>
                                            <option>Evening</option>
                                        </select>
                                    </div>
                                </div>

                            </div>

                            <div className="mt-5">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Special Instructions
                                    <span className="font-normal text-gray-400"> (Optional)</span>
                                </label>
                                <textarea
                                    name="notes"
                                    rows="3"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    placeholder="Add any pickup instructions or accessibility details..."
                                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                />
                            </div>
                        </section>

                        {/* Safety Confirmation */}
                        <section className="rounded-xl border border-[#D9EDE4] bg-[#F1F8F5] p-4 sm:p-5">

                            <div className="flex items-start gap-3">
                                <FaShieldHalved className="mt-1 shrink-0 text-lg"
                                    style={{ color: theme.primary }} />

                                <div>
                                    <h3 className="text-sm font-semibold text-gray-800">
                                        E-Waste Safety Confirmation
                                    </h3>

                                    <p className="mt-1 text-sm leading-6 text-gray-600">
                                        Please ensure that personal data is backed up and removed
                                        from phones, computers, and other data-storage devices
                                        wherever possible. Keep batteries and damaged electronics
                                        safely stored. Do not dismantle batteries or electronic
                                        components.
                                    </p>

                                    <label className="mt-4 flex cursor-pointer items-start gap-3">
                                        <input
                                            type="checkbox"
                                            checked={formData.safetyConfirmed}
                                            onChange={handleSafetyChange}
                                            className="mt-1 h-4 w-4 accent-[#167C78]" />
                                        <span className="text-sm leading-5 text-gray-700">
                                            I have read and understood the e-waste safety guidelines.
                                        </span>
                                    </label>
                                </div>
                            </div>
                        </section>

                        {/* Payment Section */}
                        <section className="border-t border-gray-100 pt-6">

                            <div className="mb-4">
                                <h3 className="text-sm font-semibold text-gray-800">
                                    04. Collection Charge & Payment
                                </h3>
                                <p className="mt-1 text-xs leading-5 text-gray-500">
                                    Review the e-waste collection charge and choose how you would like to pay.
                                </p>
                            </div>

                            {/* Collection Charge Summary */}
                            <div className="mb-5 rounded-xl border border-[#D9EDE4] bg-[#F1F8F5] p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">
                                            E-WASTE COLLECTION CHARGE
                                        </p>
                                        <p className="mt-1 text-sm text-gray-700">
                                            One-time collection service fee
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        {chargeLoading ? (
                                            <p className="text-sm font-semibold text-gray-500">Loading...</p>
                                        ) : ewasteCollectionCharge !== null ? (
                                            <p className="text-2xl font-bold" style={{ color: theme.primary }}>
                                                {ewasteCollectionCharge.toLocaleString('en-IN', {
                                                    style: 'currency',
                                                    currency: 'INR',
                                                    maximumFractionDigits: 2
                                                })}
                                            </p>
                                        ) : (
                                            <p className="text-xs font-semibold text-red-600">Unavailable</p>
                                        )}
                                    </div>
                                </div>

                                {chargeError && (
                                    <p className="mt-3 text-xs text-red-600">{chargeError}</p>
                                )}

                                <div className="mt-4 flex items-center justify-between border-t border-[#D9EDE4] pt-3">
                                    <span className="text-sm font-semibold text-gray-700">Total Amount</span>
                                    <span className="text-lg font-bold text-gray-800">
                                        {ewasteCollectionCharge !== null
                                            ? ewasteCollectionCharge.toLocaleString('en-IN', {
                                                style: 'currency',
                                                currency: 'INR',
                                                maximumFractionDigits: 2
                                            })
                                            : '--'}
                                    </span>
                                </div>
                            </div>

                            {/* Payment Method Cards */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                {/* Online Payment */}
                                <button
                                    type="button"
                                    disabled={paymentLoading || isSubmitting || paymentCompleted}
                                    onClick={() => {
                                        setPaymentMethod('online')
                                        setPaymentStatus('unpaid')
                                        setPaymentCompleted(false)
                                        setErrorMessage('')
                                    }}
                                    className={`rounded-xl border p-4 text-left transition ${paymentMethod === 'online'
                                        ? 'border-[#167C78] bg-[#F1F8F5] ring-2 ring-[#167C78]/10'
                                        : 'border-gray-200 bg-white hover:border-[#39A99B] hover:bg-[#F8FCFA]'
                                        } disabled:cursor-not-allowed disabled:opacity-70`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF6F0] text-lg" style={{ color: theme.primary }}>
                                            <FaCreditCard />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <h4 className="text-sm font-semibold text-gray-800">Online Payment</h4>
                                                {paymentMethod === 'online' && (
                                                    <FaCheckCircle className="text-[#167C78]" />
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                                Pay securely through Stripe Checkout.
                                            </p>
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <span className="rounded-md bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-600">UPI</span>
                                                <span className="rounded-md bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-600">Debit / Credit Card</span>
                                            </div>
                                            {paymentCompleted && paymentMethod === 'online' && paymentStatus === 'paid' && (
                                                <p className="mt-3 text-xs font-semibold text-green-700">
                                                    <FaCheckCircle className="mr-1 inline" /> Payment successful
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </button>

                                {/* Cash on Collection */}
                                <button
                                    type="button"
                                    disabled={paymentLoading || isSubmitting || paymentCompleted}
                                    onClick={() => {
                                        setPaymentMethod('cash')
                                        setPaymentStatus('unpaid')
                                        setPaymentCompleted(false)
                                        setErrorMessage('')
                                    }}
                                    className={`rounded-xl border p-4 text-left transition ${paymentMethod === 'cash'
                                        ? 'border-[#167C78] bg-[#F1F8F5] ring-2 ring-[#167C78]/10'
                                        : 'border-gray-200 bg-white hover:border-[#39A99B] hover:bg-[#F8FCFA]'
                                        } disabled:cursor-not-allowed disabled:opacity-70`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF6F0] text-lg" style={{ color: theme.primary }}>
                                            <FaMoneyBillWave />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <h4 className="text-sm font-semibold text-gray-800">Cash on Collection</h4>
                                                {paymentMethod === 'cash' && (
                                                    <FaCheckCircle className="text-[#167C78]" />
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                                Pay the collection charge directly to the collector when your e-waste is picked up.
                                            </p>
                                            {paymentCompleted && paymentMethod === 'cash' && (
                                                <p className="mt-3 text-xs font-semibold text-amber-700">
                                                    <FaCheckCircle className="mr-1 inline" /> Cash payment pending on collection
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </button>

                            </div>

                            {/* Payment Information */}
                            <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#D9EDE4] bg-[#F3FAF6] p-4">
                                <FaShieldHalved className="mt-1 shrink-0" style={{ color: theme.primary }} />
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-800">Payment Information</h4>
                                    <p className="mt-1 text-xs leading-5 text-gray-500">
                                        Online payments are processed securely through Stripe. If you choose cash, the payment remains pending until you pay the collector during collection.
                                    </p>
                                </div>
                            </div>

                            {paymentLoading && (
                                <p className="mt-3 text-sm font-medium" style={{ color: theme.primary }}>
                                    Verifying your Stripe payment. Please wait...
                                </p>
                            )}

                            {paymentCompleted && paymentMethod === 'online' && paymentStatus === 'paid' && (
                                <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
                                    <p className="text-sm font-semibold text-green-800">
                                        <FaCheckCircle className="mr-2 inline" /> Online payment completed successfully.
                                    </p>
                                    <p className="mt-1 text-xs text-green-700">
                                        Click the button below to submit your e-waste collection request.
                                    </p>
                                </div>
                            )}

                        </section>

                        {/* Form Actions */}
                        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-6 sm:flex-row">

                            <button
                                onClick={handleClear}
                                disabled={isSubmitting || paymentLoading}
                                type="button"
                                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Clear Form
                            </button>

                            {paymentCompleted && paymentMethod === 'online' && paymentStatus === 'paid' ? (
                                <button
                                    disabled={isSubmitting}
                                    onClick={handleFinalSubmit}
                                    type="button"
                                    className="flex items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                    style={{ backgroundColor: theme.primary }}
                                >
                                    <FaRecycle />
                                    {isSubmitting ? 'Submitting Request...' : 'Schedule E-Waste Collection'}
                                </button>
                            ) : (
                                <button
                                    disabled={isSubmitting || paymentLoading || chargeLoading || ewasteCollectionCharge === null}
                                    type="submit"
                                    className="flex items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                    style={{ backgroundColor: theme.primary }}
                                >
                                    {paymentMethod === 'online' ? <FaCreditCard /> : paymentMethod === 'cash' ? <FaWallet /> : <FaRecycle />}
                                    {isSubmitting
                                        ? (paymentMethod === 'online' ? 'Redirecting to Payment...' : 'Scheduling Collection...')
                                        : paymentMethod === 'online'
                                            ? 'Continue to Payment'
                                            : paymentMethod === 'cash'
                                                ? 'Schedule E-Waste Collection'
                                                : 'Select Payment Method'}
                                </button>
                            )}

                        </div>

                    </form>
                </div>

                {/* Right Information Panel */}
                <div className="flex h-full flex-col gap-5">

                    {/* Collection Process */}
                    <div className="flex flex-1 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                        <div className="mb-4 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF6F0]" style={{ color: theme.primary }}>
                                <FaRecycle />
                            </div>
                            <h3 className="font-semibold text-gray-800">
                                Collection Process
                            </h3>
                        </div>

                        <div className="space-y-4">

                            {[
                                'Submit your e-waste collection details',
                                'Request review and collection scheduling',
                                'Safe pickup by an assigned collector',
                                'Handover to an authorized recycling partner'
                            ].map((step, index) => (
                                <div key={step} className="flex items-start gap-3">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF6F0] text-xs font-bold" style={{ color: theme.primary }}>
                                        {index + 1}
                                    </span>

                                    <p className="pt-1 text-sm leading-5 text-gray-600">
                                        {step}
                                    </p>
                                </div>
                            ))}

                        </div>
                    </div>

                    {/* Important Guidelines */}
                    <div className="flex flex-1 flex-col rounded-2xl border border-[#D9EDE4] bg-[#EAF6F0] p-5">

                        <div className="mb-3 flex items-center gap-3">
                            <BsFillInfoCircleFill className="text-lg"
                                style={{ color: theme.primary }} />
                            <h3 className="font-semibold text-gray-800">
                                Important Guidelines
                            </h3>
                        </div>

                        <ul className="space-y-3 text-sm leading-6 text-gray-600">
                            <li>• Keep devices together and ready for collection.</li>
                            <li>• Remove personal SIM cards and memory cards.</li>
                            <li>• Do not place e-waste with regular household waste.</li>
                            <li>• Inform the collector about damaged or swollen batteries.</li>
                        </ul>
                    </div>

                    {/* Help Panel */}
                    <div className="flex flex-1 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                        <div className="mb-3 flex items-center gap-3">
                            <FaLocationDot className="text-lg"
                                style={{ color: theme.primary }} />
                            <h3 className="font-semibold text-gray-800">
                                Need Assistance?
                            </h3>
                        </div>

                        <p className="text-sm leading-6 text-gray-600">
                            If you have questions about e-waste collection or safe device
                            handling, contact your municipal support team.
                        </p>

                        <div className="mt-4 rounded-xl bg-gray-50 p-3">
                            <p className="text-xs font-medium text-gray-500">
                                COLLECTION SUPPORT
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-700">
                                Contact your municipal office
                            </p>
                        </div>

                    </div>

                </div>
            </div>

            <ToastContainer position="top-right" autoClose={3000} theme='colored' />
        </div>
    )
}

export default EwasteRequest
