import React, { useEffect, useState } from 'react'

import {
    FaRupeeSign,
    FaCheckCircle,
    FaClock,
    FaTimesCircle,
    FaSearch,
    FaEye,
    FaTimes,
    FaCreditCard,
    FaMoneyBillWave
} from 'react-icons/fa'

import { toast } from 'react-toastify'
import { getAdminPaymentsAPI } from '../../Services/allAPI'


// Summary Card
function SummaryCard({ title, value, icon, color }) {

    const colors = {
        blue: 'bg-blue-100 text-blue-700',
        green: 'bg-green-100 text-green-700',
        amber: 'bg-amber-100 text-amber-700',
        red: 'bg-red-100 text-red-700'
    }

    return (
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

                <div>
                    <p className="text-sm text-gray-500">{title}</p>

                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {value}
                    </h2>
                </div>

                <div className={`rounded-lg p-3 ${colors[color]}`}>
                    {icon}
                </div>

            </div>

        </div>
    )
}


// Reusable Detail Row
function DetailRow({ label, value }) {

    return (
        <div className="flex justify-between gap-4 border-b border-gray-100 pb-3">

            <span className="text-sm text-gray-500">
                {label}
            </span>

            <span className="max-w-[60%] break-all text-right text-sm font-semibold text-gray-800">
                {value || '—'}
            </span>

        </div>
    )
}


// Payment Details Helper
const getPaymentDetails = (item) => {

    const household = item.household || {}
    const request = item.pickupRequest || {}

    return {
        id: item._id,
        household: household.name || 'Unknown Household',
        email: household.email || '—',
        phone: household.phone || '—',

        service: request.requestType === 'ewaste'
            ? 'E-Waste Collection'
            : request.requestType === 'regular'
                ? 'Regular Waste Collection'
                : 'Pickup Request',

        amount: Number(item.amount || 0),

        method: item.paymentMethod === 'online'
            ? 'Online'
            : 'Cash on Collection',

        transactionId:
            item.gatewayPaymentId ||
            item.gatewayOrderId ||
            item._id,

        date: item.paidAt || item.createdAt,

        status: item.paymentStatus,

        gateway: item.gateway || '—',

        pickupDate: request.pickupDate || null,

        pickupStatus: request.status || '—'
    }
}


// Payment Status Style
const getStatusStyle = (status) => {

    switch (status) {

        case 'paid':
            return 'bg-green-100 text-green-700'

        case 'pending':
            return 'bg-amber-100 text-amber-700'

        case 'failed':
            return 'bg-red-100 text-red-700'

        case 'refunded':
            return 'bg-gray-100 text-gray-700'

        default:
            return 'bg-gray-100 text-gray-600'
    }
}


// Format Date
const formatDate = (date) => {

    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    })
}


// Payment Details Modal
function PaymentDetails({ item, onClose }) {

    const payment = getPaymentDetails(item)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

                <div className="mb-6 flex items-center justify-between">

                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            Payment Details
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Transaction information
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-red-600"
                    >
                        <FaTimes size={20} />
                    </button>

                </div>


                <div className="mb-5 rounded-xl bg-gray-50 p-5 text-center">

                    <p className="text-sm text-gray-500">
                        Payment Amount
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-gray-800">
                        ₹{payment.amount.toLocaleString('en-IN')}
                    </h3>

                    <span className={`mt-3 inline-block rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(payment.status)}`}>
                        {payment.status}
                    </span>

                </div>


                <div className="space-y-4">

                    <DetailRow label="Payment ID" value={payment.id} />
                    <DetailRow label="Household" value={payment.household} />
                    <DetailRow label="Email" value={payment.email} />
                    <DetailRow label="Phone" value={payment.phone} />
                    <DetailRow label="Service" value={payment.service} />
                    <DetailRow label="Transaction ID" value={payment.transactionId} />
                    <DetailRow label="Payment Method" value={payment.method} />
                    <DetailRow label="Gateway" value={payment.gateway} />
                    <DetailRow label="Transaction Date" value={formatDate(payment.date)} />
                    <DetailRow label="Pickup Date" value={formatDate(payment.pickupDate)} />
                    <DetailRow label="Pickup Status" value={payment.pickupStatus} />

                </div>


                <div className="mt-7 flex justify-end">

                    <button
                        onClick={onClose}
                        className="rounded-lg bg-[#263B73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4968B5]"
                    >
                        Close
                    </button>

                </div>

            </div>

        </div>
    )
}


// Main Manage Payments Component
function ManagePayments() {

    const [payments, setPayments] = useState([])
    const [statistics, setStatistics] = useState({})
    const [loading, setLoading] = useState(true)

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')
    const [methodFilter, setMethodFilter] = useState('All')

    const [selectedPayment, setSelectedPayment] = useState(null)


    // Fetch Payment Records
    const fetchPayments = async () => {

        try {

            setLoading(true)

            const response = await getAdminPaymentsAPI()

            if (response.data.success) {
                setPayments(response.data.payments || [])
                setStatistics(response.data.statistics || {})
            }

        } catch (error) {

            console.log('Payment fetch error:', error.response?.data || error)

            toast.error(
                error.response?.data?.message || 'Unable to fetch payments'
            )

        } finally {
            setLoading(false)
        }
    }


    useEffect(() => {
        fetchPayments()
    }, [])


    // Search and Filter Payments
    const filteredPayments = payments.filter(item => {

        const payment = getPaymentDetails(item)

        const searchText = search.toLowerCase()

        const matchesSearch =
            payment.id.toLowerCase().includes(searchText) ||
            payment.household.toLowerCase().includes(searchText) ||
            payment.email.toLowerCase().includes(searchText) ||
            payment.service.toLowerCase().includes(searchText) ||
            String(payment.transactionId).toLowerCase().includes(searchText)

        const matchesStatus =
            statusFilter === 'All' ||
            payment.status === statusFilter

        const matchesMethod =
            methodFilter === 'All' ||
            item.paymentMethod === methodFilter

        return matchesSearch && matchesStatus && matchesMethod
    })


    return (

        <div className="space-y-7">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Manage Payments
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Monitor household payments and transaction records.
                </p>
            </div>


            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <SummaryCard
                    title="Total Collected"
                    value={`₹${(statistics.totalCollected || 0).toLocaleString('en-IN')}`}
                    icon={<FaRupeeSign />}
                    color="blue"
                />

                <SummaryCard
                    title="Successful Payments"
                    value={statistics.paid || 0}
                    icon={<FaCheckCircle />}
                    color="green"
                />

                <SummaryCard
                    title="Pending Payments"
                    value={statistics.pending || 0}
                    icon={<FaClock />}
                    color="amber"
                />

                <SummaryCard
                    title="Failed Payments"
                    value={statistics.failed || 0}
                    icon={<FaTimesCircle />}
                    color="red"
                />

            </div>


            {/* Payment Method Overview */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <h3 className="font-semibold text-gray-800">
                                Online Payments
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Digital transactions
                            </p>
                        </div>

                        <FaCreditCard className="text-2xl text-blue-600" />

                    </div>

                    <p className="mt-5 text-2xl font-bold text-gray-800">
                        {statistics.online || 0}
                    </p>

                    <p className="text-xs text-gray-500">
                        Online payment records
                    </p>

                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <h3 className="font-semibold text-gray-800">
                                Cash on Collection
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Cash payment records
                            </p>
                        </div>

                        <FaMoneyBillWave className="text-2xl text-green-600" />

                    </div>

                    <p className="mt-5 text-2xl font-bold text-gray-800">
                        {statistics.cash || 0}
                    </p>

                    <p className="text-xs text-gray-500">
                        Cash payment records
                    </p>

                </div>

            </div>


            {/* Payment Transactions */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 p-5">

                    <h2 className="font-semibold text-gray-800">
                        Payment Transactions
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        View and search household payment records.
                    </p>

                </div>


                {/* Search and Filters */}
                <div className="flex flex-col gap-4 p-5 sm:flex-row">

                    <div className="relative flex-1">

                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                            type="text"
                            placeholder="Search household, email or transaction..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#167C78]"
                        />

                    </div>


                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none"
                    >
                        <option value="All">All Status</option>
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                    </select>


                    <select
                        value={methodFilter}
                        onChange={(e) => setMethodFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none"
                    >
                        <option value="All">All Methods</option>
                        <option value="online">Online</option>
                        <option value="cash">Cash</option>
                    </select>

                </div>


                {/* Payment Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[950px] text-left text-sm">

                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">

                            <tr>
                                <th className="px-5 py-4">Payment ID</th>
                                <th className="px-5 py-4">Household</th>
                                <th className="px-5 py-4">Service</th>
                                <th className="px-5 py-4">Amount</th>
                                <th className="px-5 py-4">Method</th>
                                <th className="px-5 py-4">Date</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Action</th>
                            </tr>

                        </thead>


                        <tbody className="divide-y divide-gray-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="8" className="px-5 py-10 text-center text-gray-500">
                                        Loading payment records...
                                    </td>
                                </tr>

                            ) : filteredPayments.length > 0 ? (

                                filteredPayments.map(item => {

                                    const payment = getPaymentDetails(item)

                                    return (

                                        <tr key={payment.id}>

                                            <td className="px-5 py-4 font-semibold text-[#263B73]">
                                                {payment.id.slice(-8).toUpperCase()}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium text-gray-800">
                                                    {payment.household}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {payment.email}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {payment.service}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-gray-800">
                                                ₹{payment.amount.toLocaleString('en-IN')}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {payment.method}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {formatDate(payment.date)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(payment.status)}`}>
                                                    {payment.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">

                                                <button
                                                    onClick={() => setSelectedPayment(item)}
                                                    title="View payment details"
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <FaEye size={17} />
                                                </button>

                                            </td>

                                        </tr>

                                    )
                                })

                            ) : (

                                <tr>
                                    <td colSpan="8" className="px-5 py-10 text-center text-gray-500">
                                        No payment transactions found.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>


                {/* Table Footer */}
                <div className="border-t border-gray-100 bg-gray-50 px-5 py-3">

                    <p className="text-xs text-gray-500">
                        Showing {filteredPayments.length} of {payments.length} payment records.
                    </p>

                </div>

            </div>


            {/* Payment Details */}
            {selectedPayment && (
                <PaymentDetails
                    item={selectedPayment}
                    onClose={() => setSelectedPayment(null)}
                />
            )}

        </div>
    )
}


export default ManagePayments
