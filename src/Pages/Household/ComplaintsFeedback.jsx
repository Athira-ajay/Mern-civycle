import React, { useState, useEffect } from 'react'

import {
    FaCommentDots,
    FaExclamationCircle,
    FaClipboardList,
    FaInfoCircle,
    FaArrowRight,
    FaHeadset,
    FaLightbulb,
    FaStar,
    FaClock
} from 'react-icons/fa'

import { toast, ToastContainer } from 'react-toastify'

import dashboardThemes from '../../Utils/dashboardThemes'

import { submitComplaintAPI, submitFeedbackAPI, getMyComplaintsAPI } from '../../Services/allAPI'


function ComplaintsFeedback() {

    const theme = dashboardThemes.household

    // Complaint History State
    const [myComplaints, setMyComplaints] = useState([])
    const [isLoadingComplaints, setIsLoadingComplaints] = useState(true)
    const [complaintHistoryError, setComplaintHistoryError] = useState('')

    // Complaint Form State
    const [complaintData, setComplaintData] = useState({
        category: '',
        relatedPickupRequest: '',
        subject: '',
        description: ''
    })

    // Complaint Submission Loading
    const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false)

    // Handle Complaint Input Changes
    const handleComplaintChange = (e) => {

        const { name, value } = e.target
        setComplaintData({ ...complaintData, [name]: value })

    }

    // Submit Complaint
    const handleComplaintSubmit = async (e) => {

        e.preventDefault()

        const { category, relatedPickupRequest, subject, description } = complaintData

        if (!category || !subject.trim() || !description.trim()) {
            toast.warning('Please fill in all required complaint fields')
            return
        }

        try {

            setIsSubmittingComplaint(true)

            const reqBody = {
                category,
                relatedPickupRequest: relatedPickupRequest.trim(),
                subject: subject.trim(),
                description: description.trim()
            }

            const result = await submitComplaintAPI(reqBody)

            if (result.status === 201) {

                toast.success('Complaint submitted successfully!')

                setComplaintData({
                    category: '',
                    relatedPickupRequest: '',
                    subject: '',
                    description: ''
                })

                await fetchMyComplaints()

            }

        }
        catch (error) {

            toast.error(error.response?.data?.message || 'Unable to submit complaint')

        }
        finally {

            setIsSubmittingComplaint(false)

        }

    }

    // Feedback Form State
    const [feedbackData, setFeedbackData] = useState({
        category: '',
        rating: '',
        subject: '',
        description: ''
    })

    // Feedback Submission Loading
    const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false)

    // Handle Feedback Input Changes
    const handleFeedbackChange = (e) => {

        const { name, value } = e.target
        setFeedbackData({ ...feedbackData, [name]: value })

    }

    // Submit Feedback
    const handleFeedbackSubmit = async (e) => {

        e.preventDefault()

        const { category, rating, subject, description } = feedbackData
        if (!category || !rating || !subject.trim() || !description.trim()) {
            toast.warning('Please fill in all required feedback fields')
            return
        }

        try {

            setIsSubmittingFeedback(true)

            const reqBody = {
                category,
                rating: Number(rating),
                subject: subject.trim(),
                description: description.trim()
            }

            const result = await submitFeedbackAPI(reqBody)

            if (result.status === 201) {

                toast.success('Feedback submitted successfully!')

                setFeedbackData({
                    category: '',
                    rating: '',
                    subject: '',
                    description: ''
                })

            }

        }
        catch (error) {

            toast.error(error.response?.data?.message || 'Unable to submit feedback')

        }
        finally {

            setIsSubmittingFeedback(false)

        }

    }

    // Get My Complaints
    const fetchMyComplaints = async () => {

        try {

            setIsLoadingComplaints(true)
            setComplaintHistoryError('')

            const result = await getMyComplaintsAPI()

            if (result.status === 200) {

                setMyComplaints(result.data.complaints || [])

            }

        }
        catch (error) {

            setComplaintHistoryError(error.response?.data?.message || 'Unable to load complaint history')

        }
        finally {

            setIsLoadingComplaints(false)

        }

    }

    useEffect(() => {

        fetchMyComplaints()

    }, [])



    return (
        <div className="mx-auto w-full max-w-[1500px] space-y-7">

            {/* Page Heading */}
            <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium"
                    style={{ color: theme.primary }}>
                    <FaCommentDots />
                    <span>Household Services</span>
                    <FaArrowRight className="text-xs" />
                    <span>Complaints & Feedback</span>
                </div>

                <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
                    Complaints & Feedback
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 md:text-base">
                    Report collection-related issues, share your experience, and help
                    improve municipal waste management services.
                </p>
            </div>

            {/* Intro Banner */}
            <div className="flex flex-col gap-4 rounded-2xl border border-[#CDE9DF] bg-[#EAF6F0] p-5 sm:flex-row sm:items-center sm:p-6">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl" style={{ color: theme.primary }}>
                    <FaHeadset />
                </div>

                <div>
                    <h2 className="font-semibold text-gray-800">
                        We're here to help
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-gray-600">
                        Your concerns and suggestions help us improve collection
                        schedules, service quality, and the overall recycling experience.
                    </p>
                </div>
            </div>

            {/* Main Forms */}
            <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-2">

                {/* Complaint Form */}
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

                    <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF3E8] text-lg text-[#C47B35]">
                            <FaExclamationCircle />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-800">
                                Submit a Complaint
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Tell us about a service-related issue.
                            </p>
                        </div>

                    </div>

                    <form className="space-y-5" onSubmit={handleComplaintSubmit}>

                        {/* Complaint Category */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Complaint Category
                            </label>

                            <select
                                name="category"
                                value={complaintData.category}
                                onChange={handleComplaintChange}
                                required
                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                            >
                                <option value="" disabled>
                                    Select complaint category
                                </option>

                                <option value="Missed Pickup">Missed Pickup</option>

                                <option value="Delayed Collection">Delayed Collection</option>

                                <option value="Collector-related Issue">Collector-related Issue</option>

                                <option value="Improper Waste Handling">Improper Waste Handling</option>

                                <option value="Incorrect Collection Status">Incorrect Collection Status</option>

                                <option value="Other Service Issue">Other Service Issue</option>

                            </select>
                        </div>

                        {/* Related Request */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Related Pickup Request ID
                                <span className="font-normal text-gray-400"> (Optional)</span>
                            </label>

                            <div className="relative">
                                <FaClipboardList className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                                <input
                                    type="text"
                                    name="relatedPickupRequest"
                                    value={complaintData.relatedPickupRequest}
                                    onChange={handleComplaintChange}
                                    placeholder="Enter your pickup request ID"
                                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                                />
                            </div>
                        </div>

                        {/* Complaint Subject */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Complaint Subject
                            </label>

                            <input
                                type="text"
                                name="subject"
                                value={complaintData.subject}
                                onChange={handleComplaintChange}
                                placeholder="Enter a short subject"
                                required
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Describe Your Issue
                            </label>

                            <textarea
                                name="description"
                                value={complaintData.description}
                                onChange={handleComplaintChange}
                                rows="5"
                                placeholder="Explain the issue and provide any relevant details..."
                                required
                                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                            />
                        </div>


                        {/* Complaint Submit */}
                        <div className="border-t border-gray-100 pt-5">
                            <button
                                type="submit"
                                disabled={isSubmittingComplaint}
                                className="flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                style={{ backgroundColor: theme.primary }}
                            >
                                <FaExclamationCircle />

                                {isSubmittingComplaint ? 'Submitting...' : 'Submit Complaint'}
                            </button>
                        </div>

                    </form>
                </section>

                {/* Feedback Form */}
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

                    <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF6F0] text-lg" style={{ color: theme.primary }}>
                            <FaLightbulb />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-800">
                                Share Your Feedback
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Help us make Civycle better.
                            </p>
                        </div>

                    </div>

                    <form className="space-y-5" onSubmit={handleFeedbackSubmit}>

                        {/* Feedback Category */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Feedback Category
                            </label>

                            <select
                                name="category"
                                value={feedbackData.category}
                                onChange={handleFeedbackChange}
                                required
                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                            >
                                <option value="" disabled>
                                    Select feedback category
                                </option>

                                <option value="Collection Service">Collection Service</option>

                                <option value="Website Experience">Website Experience</option>

                                <option value="Collector Service">Collector Service</option>

                                <option value="Recycling Process">Recycling Process</option>

                                <option value="Rewards Programme">Rewards Programme</option>

                                <option value="General Suggestion">General Suggestion</option>
                            </select>
                        </div>

                        {/* Rating */}
                        <div>
                            <label className="mb-3 block text-sm font-medium text-gray-700">
                                Rate Your Experience
                            </label>

                            <div className="flex flex-wrap gap-2">
                                {[1, 2, 3, 4, 5].map((rating) => (
                                    <label
                                        key={rating}
                                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:border-[#167C78] hover:bg-[#F1F8F5]"
                                    >
                                        <input
                                            type="radio"
                                            name="rating"
                                            value={rating}
                                            checked={feedbackData.rating === String(rating)}
                                            onChange={handleFeedbackChange}
                                            required
                                            className="accent-[#167C78]"
                                        />
                                        <FaStar className="text-amber-400" />
                                        {rating}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Feedback Subject */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Subject
                            </label>

                            <input
                                type="text"
                                name="subject"
                                value={feedbackData.subject}
                                onChange={handleFeedbackChange}
                                placeholder="Enter feedback subject"
                                required
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                            />
                        </div>

                        {/* Feedback Description */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Your Feedback
                            </label>

                            <textarea
                                name="description"
                                value={feedbackData.description}
                                onChange={handleFeedbackChange}
                                rows="5"
                                placeholder="Share your experience, suggestions, or ideas..."
                                required
                                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                            />
                        </div>

                        {/* Feedback Submit */}
                        <div className="border-t border-gray-100 pt-5">
                            <button
                                type="submit"
                                disabled={isSubmittingFeedback}
                                className="flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                style={{ backgroundColor: theme.primary }}
                            >
                                <FaCommentDots />

                                {isSubmittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                            </button>
                        </div>

                    </form>
                </section>

            </div>

            {/* Complaint History */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

                    <div>
                        <div className="flex items-center gap-2">
                            <FaClock style={{ color: theme.primary }} />
                            <h2 className="text-lg font-bold text-gray-800">
                                My Complaints
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                            View your submitted complaints and their resolution status.
                        </p>
                    </div>

                    <span className="w-fit rounded-full bg-[#EAF6F0] px-3 py-1.5 text-xs font-medium text-[#167C78]">
                        Complaint History
                    </span>

                </div>

                {/* Complaint History Content */}
                <div className="p-5 sm:p-6">

                    {/* Loading */}
                    {isLoadingComplaints && (

                        <div className="py-12 text-center text-sm text-gray-500">
                            Loading complaint history...
                        </div>

                    )}

                    {/* Error */}
                    {!isLoadingComplaints && complaintHistoryError && (

                        <div className="rounded-xl bg-red-50 p-5 text-center text-sm text-red-600">
                            {complaintHistoryError}
                        </div>

                    )}

                    {/* Empty State */}
                    {!isLoadingComplaints &&
                        !complaintHistoryError &&
                        myComplaints.length === 0 && (

                            <div className="flex flex-col items-center justify-center py-14 text-center sm:py-16">

                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                                    <FaClipboardList className="text-2xl" />
                                </div>

                                <h3 className="mt-4 text-base font-semibold text-gray-800">
                                    No Complaints Submitted
                                </h3>

                                <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
                                    Your submitted complaints will appear here. You will be able to
                                    review their status and resolution details from this section.
                                </p>

                            </div>

                        )}

                    {/* Complaint List */}
                    {!isLoadingComplaints &&
                        !complaintHistoryError &&
                        myComplaints.length > 0 && (

                            <div className="space-y-4">

                                {myComplaints.map((complaint) => (

                                    <div
                                        key={complaint._id}
                                        className="rounded-xl border border-gray-100 p-4 sm:p-5"
                                    >

                                        {/* Complaint Header */}
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                                            <div>

                                                <p
                                                    className="text-xs font-semibold uppercase tracking-wide"
                                                    style={{ color: theme.primary }}
                                                >
                                                    {complaint.category}
                                                </p>

                                                <h3 className="mt-2 font-semibold text-gray-800">
                                                    {complaint.subject}
                                                </h3>

                                                <p className="mt-1 text-xs text-gray-400">
                                                    Submitted on{' '}
                                                    {new Date(complaint.createdAt).toLocaleDateString('en-IN')}
                                                </p>

                                            </div>

                                            {/* Complaint Status */}
                                            <span
                                                className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${complaint.status === 'resolved'
                                                    ? 'bg-green-100 text-green-700'
                                                    : complaint.status === 'rejected'
                                                        ? 'bg-red-100 text-red-700'
                                                        : complaint.status === 'under-review'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : 'bg-amber-100 text-amber-700'
                                                    }`}
                                            >
                                                {complaint.status.replace('-', ' ')}
                                            </span>

                                        </div>

                                        {/* Complaint Description */}
                                        <p className="mt-4 text-sm leading-6 text-gray-600">
                                            {complaint.description}
                                        </p>

                                        {/* Related Pickup Request */}
                                        {complaint.relatedPickupRequest && (

                                            <p className="mt-3 text-xs text-gray-500">
                                                Related Pickup Request:{' '}
                                                <span className="font-medium text-gray-700">
                                                    {complaint.relatedPickupRequest._id}
                                                </span>
                                            </p>

                                        )}

                                        {/* Admin Response */}
                                        {complaint.adminResponse && (

                                            <div className="mt-4 rounded-lg border border-[#D9EDE4] bg-[#EAF6F0] p-4">

                                                <p className="text-sm font-semibold text-gray-800">
                                                    Admin Response
                                                </p>

                                                <p className="mt-1 text-sm leading-6 text-gray-600">
                                                    {complaint.adminResponse}
                                                </p>

                                            </div>

                                        )}

                                    </div>

                                ))}

                            </div>

                        )}

                </div>

            </section>

            {/* Support Information */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#D9EDE4] bg-[#EAF6F0] p-5">

                <FaInfoCircle className="mt-1 shrink-0 text-lg" style={{ color: theme.primary }} />

                <div>
                    <h3 className="text-sm font-semibold text-gray-800">
                        Before Submitting a Complaint
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-gray-600">
                        Select the most relevant category, describe the issue clearly,
                        and include your pickup request ID if the complaint relates to
                        a specific collection. Avoid including passwords or other
                        sensitive personal information in attachments.
                    </p>
                </div>

            </div>

            {/* toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>
    )
}

export default ComplaintsFeedback
