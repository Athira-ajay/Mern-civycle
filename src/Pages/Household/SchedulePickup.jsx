import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import {
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaRecycle,
    FaPhone,
    FaInfoCircle,
    FaCheckCircle,
    FaArrowLeft,
    FaTrashAlt,
    FaCreditCard,
    FaMoneyBillWave,
    FaWallet,
    FaShieldAlt,
} from 'react-icons/fa'

import dashboardThemes from '../../Utils/dashboardThemes'

import {
    profileAPI,
    schedulePickupAPI,
    createPaymentAPI,
    verifyStripePaymentAPI,
    submitPickupRequestAPI,
    getHouseholdServiceChargesAPI,
    getActiveZonesAPI
} from '../../Services/allAPI'

import { toast, ToastContainer } from 'react-toastify'


function SchedulePickup() {

    const theme = dashboardThemes.household

    const [profileLoading, setProfileLoading] = useState(true)

    const [zones, setZones] = useState([])
    const [zoneLoading, setZoneLoading] = useState(true)
    const [zoneError, setZoneError] = useState('')

    // Registered household address
    const [registeredAddress, setRegisteredAddress] = useState({
        houseName: '',
        street: '',
        addressLine: '',
        city: '',
        district: '',
        state: '',
        pincode: '',
        phone: ''
    })


    // Form data
    const [formData, setFormData] = useState({
        houseName: '',
        street: '',
        addressLine: '',
        city: '',
        district: '',
        state: '',
        pincode: '',
        zone: '',
        phone: '',
        wasteCategories: [],
        quantity: '',
        pickupDate: '',
        timeSlot: '',
        instructions: '',
        segregated: false
    })


    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [submittedDetails, setSubmittedDetails] = useState(null)
    const [submissionError, setSubmissionError] = useState('')
    const [requestId, setRequestId] = useState('')


    // Payment states
    const [paymentMethod, setPaymentMethod] = useState('')
    const [paymentStatus, setPaymentStatus] = useState('unpaid')
    const [paymentLoading, setPaymentLoading] = useState(false)
    const [paymentCompleted, setPaymentCompleted] = useState(false)


    // Service charge states
    const [regularPickupCharge, setRegularPickupCharge] = useState(null)
    const [chargeLoading, setChargeLoading] = useState(true)
    const [chargeError, setChargeError] = useState('')


    // Fetch active municipal zones created by Admin
    useEffect(() => {

        const fetchActiveZones = async () => {

            try {

                setZoneLoading(true)
                setZoneError('')

                const result = await getActiveZonesAPI()

                if (result.status === 200 && result.data.success) {

                    setZones(Array.isArray(result.data.zones) ? result.data.zones : [])

                }
                else {

                    setZones([])
                    setZoneError(result.data?.message || 'Unable to load municipal zones.')

                }

            }
            catch (error) {

                console.log('Active Zone Fetch Error:', error)
                setZones([])
                setZoneError(error.response?.data?.message || 'Unable to load municipal zones. Please try again.')

            }
            finally {

                setZoneLoading(false)

            }

        }

        fetchActiveZones()

    }, [])



    // Fetch logged-in household profile and populate registered address
    useEffect(() => {

        const fetchHouseholdProfile = async () => {

            try {

                const result = await profileAPI()

                // Check whether the profile API returned successfully
                console.log('Household Profile API Response:', result.data)

                if (result.status === 200 && result.data.user) {

                    const household = result.data.user
                    const address = household.address || {}

                    console.log('Registered Household Address:', address)

                    const addressDetails = {

                        houseName: address.houseName || '',

                        street: address.street || '',

                        addressLine: address.addressLine || '',

                        city: address.city || '',

                        district: address.district || '',

                        state: address.state || '',

                        pincode: address.pincode || '',

                        phone: household.phone || ''

                    }

                    setRegisteredAddress(addressDetails)
                    setFormData((prevData) => ({ ...prevData, ...addressDetails }))

                }
                else {

                    console.log('Household profile data not found.')

                }

            }
            catch (error) {

                console.log('Failed to load household profile:', error.response?.data || error)

            }
            finally {

                setProfileLoading(false)

            }

        }

        fetchHouseholdProfile()

    }, [])


    // Get today's date in local time
    const today = new Date()

    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-')


    // Fetch Regular Pickup Service Charge
    useEffect(() => {

        const fetchServiceCharges = async () => {

            try {

                setChargeLoading(true)
                setChargeError('')

                const result = await getHouseholdServiceChargesAPI()

                if (result.status === 200 && result.data.success) {

                    if (result.data.charges) {

                        setRegularPickupCharge(Number(
                            result.data.charges.regularPickupCharge
                        )
                        )

                    }
                    else {

                        setRegularPickupCharge(null)
                        setChargeError('Service charges have not been configured by Admin yet.')

                    }

                }

            }
            catch (error) {

                console.log('Service Charge Fetch Error:', error)
                setChargeError(error.response?.data?.message || 'Unable to load service charges.')

            }
            finally {

                setChargeLoading(false)

            }

        }

        fetchServiceCharges()

    }, [])



    // Available waste categories
    const wasteOptions = [
        'Organic Waste',
        'Plastic',
        'Paper',
        'Glass',
        'Metal'
    ]


    // Handle normal input changes
    const handleChange = (e) => {

        const { name, value } = e.target
        setFormData((prevData) => ({ ...prevData, [name]: value }))

    }

    // Handle waste category selection
    const handleCategoryChange = (category) => {

        const updatedCategories = formData.wasteCategories.includes(category) ? formData.wasteCategories.filter((item) => item !== category) : [...formData.wasteCategories, category]

        setFormData((prevData) => ({ ...prevData, wasteCategories: updatedCategories }))

    }

    // Handle segregation checkbox
    const handleSegregationChange = (e) => {

        setFormData((prevData) => ({ ...prevData, segregated: e.target.checked }))

    }

    // Reset the form while retaining registered address
    const handleReset = () => {

        setFormData({
            ...registeredAddress,

            zone: '',

            wasteCategories: [],

            quantity: '',

            pickupDate: '',

            timeSlot: '',

            instructions: '',

            segregated: false

        })

        setPaymentMethod('')

        setPaymentStatus('unpaid')

        setPaymentCompleted(false)

        setRequestId('')

        setSubmissionError('')

    }

    // Restore Pickup Draft and Verify Stripe Payment
    useEffect(() => {

        const handleStripeReturn = async () => {

            const params = new URLSearchParams(window.location.search)

            const sessionId = params.get('session_id')

            const paymentCancelled = params.get('payment_cancelled')

            // Handle cancelled Stripe checkout
            if (paymentCancelled === 'true') {

                const savedDraft = sessionStorage.getItem('civycleRegularPickupDraft')

                if (savedDraft) {

                    const draftData = JSON.parse(savedDraft)

                    setFormData((prevData) => ({ ...prevData, ...draftData.formData }))

                    setRequestId(draftData.requestId)

                }

                setPaymentMethod('')
                setPaymentStatus('unpaid')
                setPaymentCompleted(false)

                toast.info('Online payment was cancelled. You can select a payment method and try again.')

                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                )

                return

            }

            // No Stripe session returned
            if (!sessionId) {
                return
            }

            try {

                setPaymentLoading(true)
                setSubmissionError('')

                // Restore saved pickup details
                const savedDraft = sessionStorage.getItem('civycleRegularPickupDraft')

                if (savedDraft) {

                    const draftData = JSON.parse(savedDraft)

                    setFormData((prevData) => ({ ...prevData, ...draftData.formData }))

                    setRequestId(draftData.requestId)

                }

                // Verify payment with backend
                const result = await verifyStripePaymentAPI({

                    sessionId: sessionId

                })


                if (result.status === 200 && result.data.success && result.data.paymentStatus === 'paid') {

                    setRequestId(result.data.requestId)
                    setPaymentMethod('online')
                    setPaymentStatus('paid')
                    setPaymentCompleted(true)

                    toast.success('Online payment completed successfully!')

                    window.history.replaceState(
                        {},
                        document.title,
                        window.location.pathname
                    )

                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    })

                }
                else {

                    setSubmissionError(result.data.message || 'Payment could not be verified. Please try again.')

                }

            }
            catch (error) {

                console.log('Stripe Return Verification Error:', error)
                setSubmissionError(error.response?.data?.message || 'Unable to verify your payment. Please try again.')

            }
            finally {

                setPaymentLoading(false)

            }

        }

        handleStripeReturn()

    }, [])

    // Complete pickup submission
    const completePickupSubmission = () => {

        setSubmittedDetails({

            requestId: requestId,

            pickupDate: formData.pickupDate,

            timeSlot: formData.timeSlot,

            wasteCategories: [...formData.wasteCategories]

        })

        handleReset()

        setSubmitted(true)

        sessionStorage.removeItem('civycleRegularPickupDraft')

        window.scrollTo({

            top: 0,
            behavior: 'smooth'

        })

    }

    // Create Draft and Process Payment
    const handleSubmit = async (e) => {

        e.preventDefault()

        setSubmissionError('')

        if (!formData.zone) {

            setSubmissionError('Please select an active municipal zone.')
            return

        }

        if (formData.wasteCategories.length === 0) {

            setSubmissionError('Please select at least one waste category.')
            return

        }

        if (!formData.segregated) {

            setSubmissionError('Please confirm that the waste has been segregated.')
            return

        }

        if (!paymentMethod) {

            setSubmissionError('Please select a payment method.')
            return

        }

        if (chargeLoading) {

            setSubmissionError('Please wait while the service charge is loading.')
            return

        }

        if (regularPickupCharge === null || regularPickupCharge < 0) {

            setSubmissionError('Regular pickup service charge is not available. Please contact Admin.')
            return

        }

        try {

            setIsSubmitting(true)

            // Pickup request payload
            const reqBody = {

                pickupDate: formData.pickupDate,

                timeSlot: formData.timeSlot,

                wasteCategories: formData.wasteCategories,

                notes: formData.instructions,

                contactPhone: formData.phone,

                zone: formData.zone,

                quantity: formData.quantity,

                segregated: formData.segregated,

                // Registered household address
                address: {

                    addressLine: formData.addressLine,

                    city: formData.city,

                    district: formData.district,

                    state: formData.state,

                    pincode: formData.pincode

                }

            }

            // Step 1: Reuse existing draft or create new pickup request
            let currentRequestId = requestId

            if (!currentRequestId) {

                const result = await schedulePickupAPI(reqBody)

                if (result.status !== 201) {

                    throw new Error('Unable to create pickup request.')

                }

                currentRequestId = result.data.pickupRequest._id
                setRequestId(currentRequestId)

            }

            // Step 2: Create or retrieve payment record
            const paymentResult = await createPaymentAPI({

                requestId: currentRequestId,
                paymentMethod: paymentMethod

            })

            if (paymentResult.status !== 200 && paymentResult.status !== 201) {

                throw new Error('Unable to create payment.')

            }

            // Step 3: Online Payment
            if (paymentMethod === 'online') {

                const checkoutUrl = paymentResult.data.checkoutUrl

                if (!checkoutUrl) {

                    throw new Error('Stripe checkout URL was not received.')

                }

                // Preserve pickup details during Stripe redirect
                sessionStorage.setItem('civycleRegularPickupDraft', JSON.stringify({
                    requestId: currentRequestId,
                    formData: formData
                })

                )

                window.location.assign(checkoutUrl)
                return

            }

            // Step 4: Cash on Collection
            if (paymentMethod === 'cash') {

                const result = await submitPickupRequestAPI(currentRequestId)

                if (result.status !== 200) {

                    throw new Error(result.data?.message || 'Unable to submit pickup request.')

                }

                setPaymentStatus('pending')
                completePickupSubmission()
                toast.success(
                    'Your pickup request has been submitted successfully. Pay the collection charge when the collector arrives.'
                )

            }

        }
        catch (error) {

            console.log('Pickup Payment Error:', error)
            setSubmissionError(
                error.response?.data?.message ||
                error.message ||
                'Failed to process your pickup request. Please try again.'
            )

        }
        finally {

            setIsSubmitting(false)

        }

    }

    // Final submission after online payment
    const handleFinalSubmit = async () => {

        if (!requestId) {

            setSubmissionError('Pickup request was not found. Please try again.')
            return

        }

        if (!paymentCompleted) {

            setSubmissionError('Please complete the payment step first.')
            return

        }

        try {

            setIsSubmitting(true)
            setSubmissionError('')
            const result = await submitPickupRequestAPI(requestId)
            if (result.status === 200) {

                completePickupSubmission()

                toast.success('Your pickup request has been submitted successfully!')

            }

        }
        catch (error) {

            console.log('Final Pickup Submission Error:', error)

            setSubmissionError(error.response?.data?.message || 'Failed to submit pickup request. Please try again.')

        }
        finally {

            setIsSubmitting(false)

        }

    }

    // Create Another Request
    const handleNewRequest = () => {

        handleReset()
        setSubmittedDetails(null)
        setSubmitted(false)
        setIsSubmitting(false)
        window.scrollTo({

            top: 0,
            behavior: 'smooth'

        })

    }

    // Reusable input styling
    const inputStyle = 'mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10'

    const labelStyle = 'text-sm font-semibold text-gray-700'


    return (

        <div className="space-y-6">

            {/* Page Heading */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div>

                    <div className="flex items-center gap-2 text-sm text-gray-500">

                        <Link
                            to="/household/dashboard"
                            className="hover:text-[#167C78]"
                        >
                            Dashboard
                        </Link>

                        <span>/</span>

                        <span className="font-medium text-[#167C78]">
                            Schedule Pickup
                        </span>

                    </div>

                    <h1 className="mt-3 text-2xl font-bold text-gray-800 md:text-3xl">
                        Schedule Regular Waste Pickup
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Provide your collection details and choose a convenient pickup slot.
                    </p>

                </div>


                <Link
                    to="/household/dashboard"
                    className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                    <FaArrowLeft size={12} />
                    Back to Dashboard
                </Link>

            </div>



            {/* Success Message */}
            {submitted ? (

                <div className="rounded-2xl border border-green-200 bg-white p-6 shadow-sm md:p-10">

                    <div className="mx-auto max-w-xl text-center">

                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
                            <FaCheckCircle />
                        </div>

                        <h2 className="mt-5 text-2xl font-bold text-gray-800">
                            Pickup Request Submitted!
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-gray-500">
                            Your regular waste collection request has been submitted
                            successfully. You can check its progress from My Pickup Requests.
                        </p>


                        <div className="mt-6 rounded-xl bg-green-50 p-5 text-left">

                            <p className="text-xs font-medium uppercase tracking-wide text-green-700">
                                Your Request Reference
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-green-800">
                                {submittedDetails?.requestId}
                            </h3>


                            <div className="mt-4 space-y-2 text-sm text-gray-600">

                                <p>
                                    <strong>Pickup Date:</strong>{' '}
                                    {submittedDetails?.pickupDate}
                                </p>

                                <p>
                                    <strong>Time Slot:</strong>{' '}
                                    {submittedDetails?.timeSlot}
                                </p>

                                <p>
                                    <strong>Waste Categories:</strong>{' '}
                                    {submittedDetails?.wasteCategories.join(', ')}
                                </p>

                            </div>

                        </div>


                        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">

                            <Link
                                to="/household/requests"
                                className="rounded-lg px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                                style={{ backgroundColor: theme.primary }}
                            >
                                View My Requests
                            </Link>


                            <button
                                onClick={handleNewRequest}
                                className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                            >
                                Create Another Request
                            </button>

                        </div>

                    </div>

                </div>

            ) : (

                <div className="flex flex-col gap-6">


                    {/* Main Form */}
                    <form
                        id="pickup-form"
                        onSubmit={handleSubmit}
                        className="w-full space-y-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7"
                    >


                        {/* Section A: Address */}
                        <div>

                            <div className="mb-5 flex items-center gap-3">

                                <div
                                    className="flex h-11 w-11 items-center justify-center rounded-xl text-lg"
                                    style={{
                                        backgroundColor: theme.accent,
                                        color: theme.primary
                                    }}
                                >
                                    <FaMapMarkerAlt />
                                </div>


                                <div>

                                    <h2 className="font-bold text-gray-800">
                                        Pickup Address
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Where should the collection vehicle arrive?
                                    </p>

                                </div>

                            </div>



                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">


                                <div>

                                    <label className={labelStyle}>
                                        House / Building Name <span style={{ color: 'red' }}>*</span>
                                    </label>

                                    <input
                                        type="text"
                                        name="houseName"
                                        value={formData.houseName}
                                        onChange={handleChange}
                                        placeholder="Enter house or building name"
                                        readOnly
                                        className={inputStyle}
                                        required
                                    />

                                </div>



                                <div>

                                    <label className={labelStyle}>
                                        Street / Locality <span style={{ color: 'red' }}>*</span>
                                    </label>

                                    <input
                                        type="text"
                                        name="street"
                                        value={formData.street}
                                        onChange={handleChange}
                                        placeholder="Enter street or locality"
                                        readOnly
                                        className={inputStyle}
                                        required
                                    />

                                </div>



                                <div>

                                    <label className={labelStyle}>
                                        City <span style={{ color: 'red' }}>*</span>
                                    </label>

                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        placeholder="Enter your city"
                                        readOnly
                                        className={inputStyle}
                                        required
                                    />

                                </div>



                                <div>

                                    <label className={labelStyle}>
                                        Municipal Zone <span style={{ color: 'red' }}>*</span>
                                    </label>

                                    <select
                                        name="zone"
                                        value={formData.zone}
                                        onChange={handleChange}
                                        className={inputStyle}
                                        required
                                        disabled={
                                            zoneLoading ||
                                            zones.length === 0
                                        }
                                    >

                                        <option value="">
                                            {zoneLoading
                                                ? 'Loading municipal zones...'
                                                : zones.length === 0
                                                    ? 'No active zones available'
                                                    : 'Select your zone'}
                                        </option>


                                        {zones.map((zone) => (

                                            <option
                                                key={zone._id}
                                                value={zone.zoneName}
                                            >
                                                {zone.zoneName}
                                            </option>

                                        ))}

                                    </select>


                                    {zoneError && (

                                        <p className="mt-2 text-xs text-red-600">
                                            {zoneError}
                                        </p>

                                    )}

                                </div>



                                <div className="md:col-span-2">

                                    <label className={labelStyle}>
                                        Contact Number <span style={{ color: 'red' }}>*</span>
                                    </label>

                                    <div className="relative">

                                        <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="Enter 10-digit mobile number"
                                            pattern="[6-9][0-9]{9}"
                                            title="Enter a valid 10-digit Indian mobile number"
                                            readOnly
                                            className={`${inputStyle} pl-11`}
                                            required
                                        />

                                    </div>

                                </div>


                            </div>

                        </div>



                        <div className="border-t border-gray-100" />



                        {/* Section B: Waste Details */}
                        <div>

                            <div className="mb-5 flex items-center gap-3">

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E3F4EF] text-lg text-[#167C78]">
                                    <FaRecycle />
                                </div>

                                <div>

                                    <h2 className="font-bold text-gray-800">
                                        Waste Details
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Select the categories you want to hand over.
                                    </p>

                                </div>

                            </div>



                            <label className={labelStyle}>
                                Waste Categories <span style={{ color: 'red' }}>*</span>
                            </label>

                            <p className="mt-1 text-xs text-gray-400">
                                You can select more than one category.
                            </p>



                            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                {wasteOptions.map((category) => (

                                    <label
                                        key={category}
                                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition ${formData.wasteCategories.includes(category)
                                            ? 'border-[#167C78] bg-[#EAF6F2]'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >

                                        <input
                                            type="checkbox"
                                            checked={formData.wasteCategories.includes(category)}
                                            onChange={() => handleCategoryChange(category)}
                                            className="h-4 w-4 accent-[#167C78]"
                                        />

                                        <span className="font-medium text-gray-700">
                                            {category}
                                        </span>

                                    </label>

                                ))}

                            </div>



                            <div className="mt-5">

                                <label className={labelStyle}>
                                    Approximate Waste Quantity <span style={{ color: 'red' }}>*</span>
                                </label>

                                <select
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    className={inputStyle}
                                    required
                                >

                                    <option value="">
                                        Select approximate quantity
                                    </option>

                                    <option value="Below 5 kg">
                                        Below 5 kg
                                    </option>

                                    <option value="5 - 10 kg">
                                        5 - 10 kg
                                    </option>

                                    <option value="10 - 20 kg">
                                        10 - 20 kg
                                    </option>

                                    <option value="20 - 30 kg">
                                        20 - 30 kg
                                    </option>

                                    <option value="Above 30 kg">
                                        Above 30 kg
                                    </option>

                                </select>

                            </div>



                            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg bg-[#F1F8F5] p-4">

                                <input
                                    type="checkbox"
                                    checked={formData.segregated}
                                    onChange={handleSegregationChange}
                                    className="mt-1 h-4 w-4 accent-[#167C78]"
                                    required
                                />

                                <span className="text-sm leading-5 text-gray-600">
                                    I confirm that the selected waste categories have been
                                    properly segregated and are ready for collection.
                                </span>

                            </label>

                        </div>



                        <div className="border-t border-gray-100" />



                        {/* Section C: Schedule */}
                        <div>

                            <div className="mb-5 flex items-center gap-3">

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9EFFB] text-lg text-[#4968B5]">
                                    <FaCalendarAlt />
                                </div>

                                <div>

                                    <h2 className="font-bold text-gray-800">
                                        Pickup Schedule
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Select your preferred collection date and time.
                                    </p>

                                </div>

                            </div>



                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">


                                <div>

                                    <label className={labelStyle}>
                                        Preferred Pickup Date <span style={{ color: 'red' }}>*</span>
                                    </label>

                                    <input
                                        type="date"
                                        name="pickupDate"
                                        value={formData.pickupDate}
                                        onChange={handleChange}
                                        min={localToday}
                                        className={inputStyle}
                                        required
                                    />

                                </div>



                                <div>

                                    <label className={labelStyle}>
                                        Preferred Time Slot <span style={{ color: 'red' }}>*</span>
                                    </label>

                                    <select
                                        name="timeSlot"
                                        value={formData.timeSlot}
                                        onChange={handleChange}
                                        className={inputStyle}
                                        required
                                    >

                                        <option value="">
                                            Select time slot
                                        </option>

                                        <option value="8:00 AM - 11:00 AM">
                                            8:00 AM - 11:00 AM
                                        </option>

                                        <option value="11:00 AM - 2:00 PM">
                                            11:00 AM - 2:00 PM
                                        </option>

                                        <option value="2:00 PM - 5:00 PM">
                                            2:00 PM - 5:00 PM
                                        </option>

                                    </select>

                                </div>

                            </div>



                            <div className="mt-4 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-700">

                                <FaInfoCircle className="mt-0.5 shrink-0" />

                                Your preferred time slot is a request. The final collection
                                schedule will depend on municipal availability and approval.

                            </div>

                        </div>



                        <div className="border-t border-gray-100" />



                        {/* Section D: Additional Instructions */}
                        <div>

                            <h2 className="font-bold text-gray-800">
                                Additional Instructions
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Provide any useful information for the collection team.
                            </p>

                            <textarea
                                name="instructions"
                                value={formData.instructions}
                                onChange={handleChange}
                                rows="4"
                                maxLength="300"
                                placeholder="Example: Please collect the waste from the front gate..."
                                className={inputStyle}
                            />

                            <p className="mt-1 text-right text-xs text-gray-400">
                                {formData.instructions.length}/300 characters
                            </p>

                        </div>



                        {submissionError && (

                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                                {submissionError}
                            </div>

                        )}


                    </form>



                    {/* Right Information Panel */}
                    <div className="space-y-5">


                        {/* Payment Summary & Payment Method */}
                        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">


                            {/* Payment Heading */}
                            <div className="border-b border-gray-100 p-5">

                                <div className="flex items-center gap-3">

                                    <div
                                        className="flex h-11 w-11 items-center justify-center rounded-xl"
                                        style={{
                                            backgroundColor: theme.accent,
                                            color: theme.primary
                                        }}
                                    >
                                        <FaWallet className="text-lg" />
                                    </div>

                                    <div>

                                        <h2 className="font-bold text-gray-800">
                                            Payment Summary
                                        </h2>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Review your collection charges.
                                        </p>

                                    </div>

                                </div>

                            </div>



                            {/* Fee Breakdown */}
                            <div className="space-y-4 p-5">


                                <div className="flex items-center justify-between gap-3 text-sm">

                                    <span className="text-gray-600">
                                        Regular Waste Collection
                                    </span>

                                    <span className="font-semibold text-gray-700">

                                        {chargeLoading
                                            ? 'Loading...'
                                            : regularPickupCharge !== null
                                                ? `₹${regularPickupCharge.toLocaleString('en-IN', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })}`
                                                : 'Not configured'
                                        }

                                    </span>

                                </div>



                                <div className="flex items-center justify-between gap-3 text-sm">

                                    <span className="text-gray-600">
                                        Additional Charges
                                    </span>

                                    <span className="font-medium text-gray-700">
                                        ₹0.00
                                    </span>

                                </div>



                                <div className="border-t border-dashed border-gray-200 pt-4">

                                    <div className="flex items-center justify-between gap-3">

                                        <span className="font-bold text-gray-800">
                                            Total Amount
                                        </span>

                                        <span
                                            className="text-lg font-bold"
                                            style={{ color: theme.primary }}
                                        >

                                            {chargeLoading
                                                ? 'Loading...'
                                                : regularPickupCharge !== null
                                                    ? `₹${regularPickupCharge.toLocaleString('en-IN', {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2
                                                    })}`
                                                    : 'Not available'
                                            }

                                        </span>

                                    </div>



                                    <p className="mt-2 text-xs leading-5 text-gray-400">
                                        The amount is based on the regular pickup service charge configured by municipal administration.
                                    </p>



                                    {chargeError && (

                                        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                                            {chargeError}
                                        </p>

                                    )}

                                </div>

                            </div>



                            {/* Payment Method */}
                            <div className="border-t border-gray-100 p-5">

                                <h3 className="font-bold text-gray-800">
                                    Choose Payment Method
                                </h3>

                                <p className="mt-1 text-xs leading-5 text-gray-500">
                                    Select how you would prefer to pay for your collection.
                                </p>



                                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">


                                    {/* Online Payment */}
                                    <button
                                        type="button"
                                        onClick={() => {

                                            setPaymentMethod('online')

                                            setSubmissionError('')

                                        }}
                                        disabled={
                                            paymentCompleted ||
                                            isSubmitting
                                        }
                                        className={`w-full rounded-xl border p-4 text-left transition ${paymentMethod === 'online'
                                            ? 'border-[#167C78] bg-[#EAF6F2]'
                                            : 'border-gray-200 hover:border-[#167C78]'
                                            }`}
                                    >

                                        <div className="flex items-start gap-3">

                                            <div
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF6F0]"
                                                style={{ color: theme.primary }}
                                            >
                                                <FaCreditCard className="text-lg" />
                                            </div>



                                            <div className="min-w-0 flex-1">

                                                <div className="flex items-center justify-between gap-2">

                                                    <h4 className="text-sm font-semibold text-gray-800">
                                                        Online Payment
                                                    </h4>

                                                    {paymentMethod === 'online' && (
                                                        <FaCheckCircle className="text-[#167C78]" />
                                                    )}

                                                </div>



                                                <p className="mt-1 text-xs leading-5 text-gray-500">
                                                    Pay securely through Stripe Checkout.
                                                </p>



                                                <div className="mt-3 flex flex-wrap gap-2">

                                                    <span className="rounded-md bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-600">
                                                        UPI (if supported)
                                                    </span>

                                                    <span className="rounded-md bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-600">
                                                        Debit / Credit Card
                                                    </span>

                                                </div>



                                                {paymentCompleted && paymentMethod === 'online' && (

                                                    <p className="mt-3 text-xs font-semibold text-green-700">
                                                        <FaCheckCircle className="mr-1 inline" />
                                                        Payment completed
                                                    </p>

                                                )}

                                            </div>

                                        </div>

                                    </button>



                                    {/* Cash on Collection */}
                                    <button
                                        type="button"
                                        onClick={() => {

                                            setPaymentMethod('cash')

                                            setSubmissionError('')

                                        }}
                                        disabled={
                                            paymentCompleted ||
                                            isSubmitting
                                        }
                                        className={`w-full rounded-xl border p-4 text-left transition ${paymentMethod === 'cash'
                                            ? 'border-[#167C78] bg-[#EAF6F2]'
                                            : 'border-gray-200 hover:border-[#167C78]'
                                            }`}
                                    >

                                        <div className="flex items-start gap-3">

                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF5E8] text-[#B86B27]">
                                                <FaMoneyBillWave className="text-lg" />
                                            </div>



                                            <div className="min-w-0 flex-1">

                                                <div className="flex items-center justify-between gap-2">

                                                    <h4 className="text-sm font-semibold text-gray-800">
                                                        Cash on Collection
                                                    </h4>

                                                    {paymentMethod === 'cash' && (
                                                        <FaCheckCircle className="text-[#167C78]" />
                                                    )}

                                                </div>



                                                <p className="mt-1 text-xs leading-5 text-gray-500">
                                                    Pay the confirmed collection charge directly when the collector arrives.
                                                </p>



                                                {paymentCompleted && paymentMethod === 'cash' && (

                                                    <p className="mt-3 text-xs font-semibold text-amber-700">
                                                        <FaCheckCircle className="mr-1 inline" />
                                                        Cash payment selected — payment pending
                                                    </p>

                                                )}

                                            </div>

                                        </div>

                                    </button>


                                </div>

                            </div>



                            {/* Payment Information */}
                            <div className="mx-5 mb-5 flex items-start gap-3 rounded-xl border border-[#D9EDE4] bg-[#F3FAF6] p-4">

                                <FaShieldAlt
                                    className="mt-1 shrink-0"
                                    style={{ color: theme.primary }}
                                />

                                <div>

                                    <h4 className="text-xs font-semibold text-gray-800">
                                        Payment Information
                                    </h4>

                                    <p className="mt-1 text-xs leading-5 text-gray-500">
                                        Select a payment method to continue. Online payments are processed
                                        securely through Stripe. Cash payments can be made when the
                                        collector arrives.
                                    </p>

                                </div>

                            </div>


                        </div>



                        {/* Form Actions */}
                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">


                            <button
                                type="button"
                                onClick={handleReset}
                                disabled={isSubmitting}
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
                            >
                                <FaTrashAlt size={12} />
                                Clear Form
                            </button>



                            {/* Main Payment / Pickup Button */}
                            {!paymentCompleted && (

                                <button
                                    type="submit"
                                    form="pickup-form"
                                    disabled={
                                        isSubmitting ||
                                        profileLoading ||
                                        zoneLoading ||
                                        zones.length === 0 ||
                                        chargeLoading ||
                                        regularPickupCharge === null
                                    }
                                    className="rounded-lg px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                    style={{ backgroundColor: theme.primary }}
                                >

                                    {isSubmitting
                                        ? 'Processing...'
                                        : paymentMethod === 'cash'
                                            ? 'Schedule Pickup'
                                            : paymentMethod === 'online'
                                                ? 'Make Payment'
                                                : 'Continue to Payment'
                                    }

                                </button>

                            )}



                            {/* Final submission after successful online payment */}
                            {paymentCompleted && paymentMethod === 'online' && (

                                <button
                                    type="button"
                                    onClick={handleFinalSubmit}
                                    disabled={isSubmitting}
                                    className="rounded-lg px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
                                    style={{ backgroundColor: theme.primary }}
                                >

                                    {isSubmitting
                                        ? 'Submitting...'
                                        : 'Schedule Pickup'
                                    }

                                </button>

                            )}


                        </div>


                    </div>

                </div>

            )}

            {/* Toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )

}

export default SchedulePickup
