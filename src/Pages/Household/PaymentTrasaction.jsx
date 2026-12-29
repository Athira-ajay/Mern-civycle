import React, { useEffect, useState } from 'react'

import {
    FaWallet,
    FaCreditCard,
    FaMoneyBillWave,
    FaReceipt,
    FaSearch,
    FaPrint
} from 'react-icons/fa'

import dashboardThemes from '../../Utils/dashboardThemes'
import { BsFillInfoCircleFill } from 'react-icons/bs'

import { getPaymentTransactionsAPI, getPaymentStatisticsAPI, getPaymentTransactionDetailsAPI } from '../../Services/allAPI'
import { toast, ToastContainer } from 'react-toastify'



function PaymentTransactions() {

    const theme = dashboardThemes.household

    // Store payment transactions
    const [transactions, setTransactions] = useState([])

    // Store payment statistics
    const [statistics, setStatistics] = useState({
        totalPaid: 0,
        pendingPayments: 0,
        totalTransactions: 0,
        totalRefunds: 0
    })

    // Loading and error states
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Search transaction
    const [searchTerm, setSearchTerm] = useState('')
    // Payment method filter
    const [selectedMethod, setSelectedMethod] = useState('')
    // Payment status filter
    const [selectedStatus, setSelectedStatus] = useState('')

    // Store selected payment receipt
    const [selectedReceipt, setSelectedReceipt] = useState(null)
    // Receipt loading state
    const [receiptLoading, setReceiptLoading] = useState(false)

    // Fetch payment data
    useEffect(() => {

        const fetchPaymentData = async () => {

            try {

                setLoading(true)
                setError('')

                const transactionResponse = await getPaymentTransactionsAPI()
                const statisticsResponse = await getPaymentStatisticsAPI()

                setTransactions(transactionResponse.data.transactions || [])
                setStatistics(statisticsResponse.data.statistics)

            }
            catch (error) {

                console.log("Payment Data Error:", error)
                setError(error.response?.data?.message || "Failed to load payment information")

            }
            finally {

                setLoading(false)

            }

        }

        fetchPaymentData()

    }, [])

    const paymentStats = [
        {
            title: 'Total Paid',
            value: `₹${statistics.totalPaid.toFixed(2)}`,
            icon: <FaWallet />,
            color: '#167C78'
        },
        {
            title: 'Pending Payments',
            value: `₹${statistics.pendingPayments.toFixed(2)}`,
            icon: <FaCreditCard />,
            color: '#D69A36'
        },
        {
            title: 'Total Transactions',
            value: statistics.totalTransactions,
            icon: <FaReceipt />,
            color: '#4778A8'
        },
        {
            title: 'Refunds',
            value: `₹${statistics.totalRefunds.toFixed(2)}`,
            icon: <FaMoneyBillWave />,
            color: '#8B70B5'
        }
    ]

    // Format transaction date
    const formatDate = (date) => {

        if (!date) return '--'

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })

    }

    // Format payment method
    const formatPaymentMethod = (method) => {

        return method === 'online' ? 'Online Payment' : 'Cash on Collection'

    }

    // Format request type
    const formatService = (requestType) => {

        return requestType === 'ewaste' ? 'E-Waste Collection' : 'Regular Waste Pickup'

    }


    // Filter transactions
    const filteredTransactions = transactions.filter((transaction) => {

        const searchValue = searchTerm.toLowerCase()

        const matchesSearch =
            transaction._id.toLowerCase().includes(searchValue) ||
            transaction.pickupRequest?._id?.toLowerCase().includes(searchValue)

        const matchesMethod = selectedMethod === '' || transaction.paymentMethod === selectedMethod

        const matchesStatus = selectedStatus === '' || transaction.paymentStatus === selectedStatus

        return matchesSearch && matchesMethod && matchesStatus

    })

    // View Payment Receipt
    const viewPaymentReceipt = async (paymentId) => {

        try {

            setReceiptLoading(true)
            const response = await getPaymentTransactionDetailsAPI(paymentId)
            setSelectedReceipt(response.data.transaction)

        }
        catch (error) {

            console.log("Payment Receipt Error:", error)
            toast.error(error.response?.data?.message || "Failed to load payment receipt")

        }
        finally {

            setReceiptLoading(false)

        }

    }

    // Print Payment Receipt
    const printPaymentReceipt = () => {

        if (!selectedReceipt) {
            toast.error('Receipt details are not available')
            return
        }

        const receipt = selectedReceipt
        const pickup = receipt.pickupRequest || {}
        const address = pickup.address || {}

        // Format address
        const addressParts = [
            address.houseName,
            address.street,
            address.addressLine,
            address.city,
            address.district,
            address.state,
            address.pincode
        ].filter(Boolean)

        const pickupAddress = addressParts.length > 0 ? [...new Set(addressParts)].join(', ') : '--'

        // Format date
        const paymentDate = formatDate(receipt.paidAt || receipt.createdAt)

        // Escape dynamic values before inserting into HTML
        const escapeHTML = (value) => {
            return String(value ?? '--').replace(/[&<>"']/g, (character) => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[character])
        }

        const printWindow = window.open('', '_blank', 'width=800,height=800')

        if (!printWindow) {
            toast.error('Please allow pop-ups to print the receipt')
            return
        }

        printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Civycle Payment Receipt</title>

            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    padding: 40px 20px;
                    background: #f3f6f5;
                    font-family: Arial, Helvetica, sans-serif;
                    color: #263238;
                }

                .receipt {
                    max-width: 650px;
                    margin: 0 auto;
                    padding: 40px;
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 12px;
                }

                .header {
                    text-align: center;
                    padding-bottom: 25px;
                    border-bottom: 2px dashed #d1d5db;
                }

                .logo {
                    font-size: 30px;
                    font-weight: bold;
                    color: #167C78;
                    letter-spacing: 1px;
                }

                .tagline {
                    margin-top: 5px;
                    font-size: 11px;
                    color: #7b858b;
                    letter-spacing: 2px;
                }

                .receipt-title {
                    margin-top: 25px;
                    font-size: 20px;
                    font-weight: bold;
                    color: #263238;
                }

                .success {
                    display: inline-block;
                    margin-top: 12px;
                    padding: 7px 16px;
                    border-radius: 20px;
                    background: #e8f7ef;
                    color: #15803d;
                    font-size: 12px;
                    font-weight: bold;
                }

                .section-title {
                    margin: 25px 0 15px;
                    font-size: 13px;
                    font-weight: bold;
                    color: #167C78;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }

                .details {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 22px;
                }

                .detail {
                    min-width: 0;
                }

                .label {
                    margin-bottom: 6px;
                    font-size: 11px;
                    color: #849096;
                }

                .value {
                    font-size: 13px;
                    font-weight: 600;
                    line-height: 1.6;
                    overflow-wrap: anywhere;
                }

                .address {
                    margin-top: 22px;
                }

                .amount-box {
                    margin-top: 30px;
                    padding: 22px;
                    border: 1px solid #d8eee8;
                    border-radius: 10px;
                    background: #f0f8f5;
                }

                .amount-label {
                    font-size: 13px;
                    color: #64748b;
                }

                .amount {
                    margin-top: 8px;
                    font-size: 27px;
                    font-weight: bold;
                    color: #167C78;
                }

                .footer {
                    margin-top: 30px;
                    padding-top: 20px;
                    border-top: 2px dashed #d1d5db;
                    text-align: center;
                    font-size: 12px;
                    line-height: 1.7;
                    color: #849096;
                }

                @media print {
                    body {
                        padding: 0;
                        background: #ffffff;
                    }

                    .receipt {
                        max-width: 100%;
                        border: 1px solid #ddd;
                        border-radius: 0;
                    }

                    @page {
                        size: A4;
                        margin: 20mm;
                    }
                }
            </style>
        </head>

        <body>

            <div class="receipt">

                <div class="header">

                    <div class="logo">♻ CIVYCLE</div>

                    <div class="tagline">
                        SMART WASTE MANAGEMENT
                    </div>

                    <div class="receipt-title">
                        PAYMENT RECEIPT
                    </div>

                    <div class="success">
                        PAYMENT SUCCESSFUL
                    </div>

                </div>

                <div class="section-title">
                    Transaction Details
                </div>

                <div class="details">

                    <div class="detail">
                        <div class="label">Transaction ID</div>
                        <div class="value">${escapeHTML(receipt._id)}</div>
                    </div>

                    <div class="detail">
                        <div class="label">Pickup Request ID</div>
                        <div class="value">${escapeHTML(pickup._id)}</div>
                    </div>

                    <div class="detail">
                        <div class="label">Service</div>
                        <div class="value">${escapeHTML(formatService(pickup.requestType))}</div>
                    </div>

                    <div class="detail">
                        <div class="label">Payment Method</div>
                        <div class="value">${escapeHTML(formatPaymentMethod(receipt.paymentMethod))}</div>
                    </div>

                    <div class="detail">
                        <div class="label">Payment Date</div>
                        <div class="value">${escapeHTML(paymentDate)}</div>
                    </div>

                    <div class="detail">
                        <div class="label">Payment Status</div>
                        <div class="value" style="color:#15803d">
                            ${escapeHTML(receipt.paymentStatus?.toUpperCase())}
                        </div>
                    </div>

                </div>

                <div class="address">

                    <div class="label">Pickup Address</div>

                    <div class="value">
                        ${escapeHTML(pickupAddress)}
                    </div>

                    <div class="label" style="margin-top:15px">
                        Municipal Zone
                    </div>

                    <div class="value">
                        ${escapeHTML(pickup.zone)}
                    </div>

                </div>

                <div class="amount-box">

                    <div class="amount-label">
                        Total Amount Paid
                    </div>

                    <div class="amount">
                        ₹${Number(receipt.amount || 0).toFixed(2)}
                    </div>

                </div>

                <div class="footer">

                    Thank you for choosing Civycle!<br/>

                    Together, let's build a cleaner and greener community.

                </div>

            </div>

            <script>
                window.onload = function () {
                    window.focus()
                    window.print()
                }

                window.onafterprint = function () {
                    window.close()
                }
            <\/script>

        </body>
        </html>
    `)

        printWindow.document.close()

    }


    return (
        <div className="space-y-6">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold" style={{ color: theme.primary }}>
                    Payment & Transactions
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    View your service payments, transaction history
                    and payment information.
                </p>
            </div>

            {/* Payment Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {paymentStats.map((item, index) => (
                    <div key={index} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm text-gray-500">
                                    {item.title}
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-gray-800">
                                    {item.value}
                                </h2>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl text-xl" style={{ backgroundColor: `${item.color}18`, color: item.color }}>
                                {item.icon}
                            </div>

                        </div>
                    </div>
                ))}

            </div>

            {/* Payment Methods */}
            <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                <div className="mb-5">
                    <h2 className="text-lg font-bold text-gray-800">
                        Available Payment Methods
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Choose a convenient payment method when
                        scheduling an eligible collection.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                    {/* Online Payment */}
                    <div className="rounded-xl border border-gray-200 p-5">

                        <div className="flex items-center gap-3">

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl text-xl" style={{ backgroundColor: '#167C7818', color: theme.primary }}>
                                <FaCreditCard />
                            </div>

                            <div>
                                <h3 className="font-semibold text-gray-800">
                                    Online Payment
                                </h3>

                                <p className="text-sm text-gray-500">
                                    Pay securely online
                                </p>
                            </div>

                        </div>

                        <p className="mt-4 text-sm leading-6 text-gray-600">
                            Complete your service payment using
                            supported online payment options such as
                            UPI, debit card or credit card.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">

                            <span className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                                UPI
                            </span>

                            <span className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                                Debit Card
                            </span>

                            <span className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                                Credit Card
                            </span>

                        </div>

                    </div>

                    {/* Cash Payment */}
                    <div className="rounded-xl border border-gray-200 p-5">

                        <div className="flex items-center gap-3">

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
                                <FaMoneyBillWave />
                            </div>

                            <div>
                                <h3 className="font-semibold text-gray-800">
                                    Cash on Collection
                                </h3>

                                <p className="text-sm text-gray-500">
                                    Pay directly to the collector
                                </p>
                            </div>

                        </div>

                        <p className="mt-4 text-sm leading-6 text-gray-600">
                            Select cash payment while scheduling your
                            pickup and pay the applicable amount when
                            the collector arrives.
                        </p>

                        <div className="mt-4">
                            <span className="rounded-md bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                                Payment confirmation required
                            </span>
                        </div>

                    </div>

                </div>

            </section>

            {/* Transaction History */}
            <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Transaction History
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            View your previous service payments and receipts.
                        </p>
                    </div>

                </div>

                {/* Search and Filters */}
                <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-3">

                    <div className="relative">
                        <FaSearch className="absolute left-3 top-3.5 text-gray-400" />

                        <input
                            type="text"
                            placeholder="Search transaction ID or pickup ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none"
                        />
                    </div>

                    <select
                        value={selectedMethod}
                        onChange={(e) => setSelectedMethod(e.target.value)}
                        className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none"
                    >

                        <option value="">
                            All Payment Methods
                        </option>

                        <option value="online">
                            Online Payment
                        </option>

                        <option value="cash">
                            Cash on Collection
                        </option>

                    </select>

                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none"
                    >

                        <option value="">
                            All Payment Statuses
                        </option>

                        <option value="paid">
                            Paid
                        </option>

                        <option value="pending">
                            Pending
                        </option>

                        <option value="failed">
                            Failed
                        </option>

                        <option value="refunded">
                            Refunded
                        </option>

                    </select>

                </div>

                {/* Transaction Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[850px] text-left">

                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">

                            <tr>
                                <th className="px-5 py-4 font-semibold">
                                    Transaction ID
                                </th>

                                <th className="px-5 py-4 font-semibold">
                                    Pickup ID
                                </th>

                                <th className="px-5 py-4 font-semibold">
                                    Service
                                </th>

                                <th className="px-5 py-4 font-semibold">
                                    Amount
                                </th>

                                <th className="px-5 py-4 font-semibold">
                                    Payment Method
                                </th>

                                <th className="px-5 py-4 font-semibold">
                                    Date
                                </th>

                                <th className="px-5 py-4 font-semibold">
                                    Status
                                </th>

                                <th className="px-5 py-4 font-semibold">
                                    Receipt
                                </th>
                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16 text-center text-gray-500">
                                        Loading transactions...
                                    </td>
                                </tr>

                            ) : error ? (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16 text-center text-red-500">
                                        {error}
                                    </td>
                                </tr>

                            ) : filteredTransactions.length === 0 ? (

                                <tr>
                                    <td colSpan="8" className="px-5 py-16 text-center">

                                        <div className="flex flex-col items-center justify-center">

                                            <FaReceipt className="text-4xl text-gray-300" />

                                            <h3 className="mt-4 font-semibold text-gray-700">
                                                {transactions.length === 0
                                                    ? 'No Transactions Available'
                                                    : 'No Matching Transactions'}
                                            </h3>

                                            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                                                {transactions.length === 0
                                                    ? 'Your payment transactions will appear here once you make a collection payment.'
                                                    : 'No transactions match your search or selected filters.'}
                                            </p>

                                        </div>
                                    </td>
                                </tr>

                            ) : (

                                filteredTransactions.map((transaction) => (

                                    <tr key={transaction._id} className="border-t border-gray-100">

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {transaction._id}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {transaction.pickupRequest?._id || '--'}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {formatService(transaction.pickupRequest?.requestType)}
                                        </td>

                                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                                            ₹{transaction.amount.toFixed(2)}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {formatPaymentMethod(transaction.paymentMethod)}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {formatDate(transaction.createdAt)}
                                        </td>

                                        <td className="px-5 py-4 text-sm">
                                            {transaction.paymentStatus}
                                        </td>

                                        <td className="px-5 py-4 text-sm">

                                            {transaction.paymentStatus === 'paid' ? (

                                                <button
                                                    type="button"
                                                    onClick={() => viewPaymentReceipt(transaction._id)}
                                                    disabled={receiptLoading}
                                                    className="font-medium text-teal-700 hover:text-teal-900 disabled:opacity-50"
                                                >
                                                    {receiptLoading ? 'Loading...' : 'View Receipt'}
                                                </button>

                                            ) : (
                                                <span className="text-gray-400">--</span>
                                            )}

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* Payment Receipt */}
            {selectedReceipt && (

                <div id="payment-receipt" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                    {/* Receipt Header */}
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                Civycle Payment Receipt
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Payment confirmation details
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">

                            <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
                                Payment Successful
                            </span>

                            <button
                                type="button"
                                onClick={printPaymentReceipt}
                                className="flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
                                style={{ backgroundColor: theme.primary }}
                            >
                                <FaPrint />
                                Print Receipt
                            </button>

                        </div>

                    </div>

                    {/* Receipt Details */}
                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

                        <div>
                            <p className="text-xs text-gray-500">Transaction ID</p>
                            <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                                {selectedReceipt._id}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Pickup Request ID</p>
                            <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                                {selectedReceipt.pickupRequest?._id || '--'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Service</p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {formatService(selectedReceipt.pickupRequest?.requestType)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Payment Method</p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {formatPaymentMethod(selectedReceipt.paymentMethod)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Payment Date</p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {formatDate(selectedReceipt.paidAt || selectedReceipt.createdAt)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Payment Status</p>
                            <p className="mt-1 text-sm font-semibold text-green-700">
                                {selectedReceipt.paymentStatus.toUpperCase()}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Pickup Address</p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {selectedReceipt.pickupRequest?.address
                                    ? `${selectedReceipt.pickupRequest.address.addressLine}, ${selectedReceipt.pickupRequest.address.city}, ${selectedReceipt.pickupRequest.address.district}, ${selectedReceipt.pickupRequest.address.state} - ${selectedReceipt.pickupRequest.address.pincode}`
                                    : '--'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Municipal Zone</p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {selectedReceipt.pickupRequest?.zone || '--'}
                            </p>
                        </div>

                    </div>

                    {/* Amount */}
                    <div className="mt-6 rounded-lg bg-gray-50 p-5">

                        <p className="text-sm text-gray-500">
                            Total Amount Paid
                        </p>

                        <h3 className="mt-1 text-2xl font-bold" style={{ color: theme.primary }}>
                            ₹{selectedReceipt.amount.toFixed(2)}
                        </h3>

                    </div>

                </div>

            )}

            {/* Payment Information */}
            <section className="rounded-xl border p-5" style={{ backgroundColor: '#E8F5F1', borderColor: '#C5E6DC' }}>

                <div className="flex items-start gap-3">

                    <BsFillInfoCircleFill className="mt-1 shrink-0 text-lg text-teal-700" />

                    <div>
                        <h3 className="font-semibold text-gray-800">
                            Payment Information
                        </h3>

                        <ul className="mt-2 list-inside list-disc space-y-2 text-sm leading-6 text-gray-600">
                            <li>
                                Applicable service charges will be
                                displayed before confirming a pickup request.
                            </li>

                            <li>
                                Online payments should be verified before
                                being marked as successful.
                            </li>

                            <li>
                                For cash payments, the collector must
                                confirm the amount received.
                            </li>

                            <li>
                                Transaction receipts will be available
                                after successful payment confirmation.
                            </li>
                        </ul>
                    </div>

                </div>

            </section>

            {/* toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>
    )
}

export default PaymentTransactions
