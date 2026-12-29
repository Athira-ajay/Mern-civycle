import React, { useEffect, useState } from 'react'

import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaCalendarAlt,
    FaIdBadge,
    FaBriefcase,
    FaShieldAlt,
    FaInfoCircle,
    FaSave,
    FaBuilding,
    FaEdit,
    FaTimes
} from 'react-icons/fa'

import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import dashboardThemes from '../../Utils/dashboardThemes'

import { getCollectorProfileAPI, updateCollectorProfileAPI } from '../../Services/allAPI'


function CollectorProfile() {

    const theme = dashboardThemes.collector

    const [collector, setCollector] = useState(null)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [editing, setEditing] = useState(false)

    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [dob, setDob] = useState('')

    const [houseName, setHouseName] = useState('')
    const [street, setStreet] = useState('')
    const [city, setCity] = useState('')
    const [district, setDistrict] = useState('')
    const [state, setState] = useState('')
    const [pincode, setPincode] = useState('')


    // Load Collector Profile
    const getCollectorProfile = async () => {

        setLoading(true)

        try {

            const result = await getCollectorProfileAPI()

            if (result.status === 200 && result.data.success) {

                const data = result.data.collector

                setCollector(data)

                setName(data.name || '')
                setPhone(data.phone || '')
                setDob(data.dob ? new Date(data.dob).toISOString().slice(0, 10) : '')

                setHouseName(data.address?.houseName || '')
                setStreet(data.address?.street || data.address?.addressLine || '')
                setCity(data.address?.city || '')
                setDistrict(data.address?.district || '')
                setState(data.address?.state || '')
                setPincode(data.address?.pincode || '')

            }
            else {

                toast.error('Unable to load collector profile')

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Failed to load collector profile')

        }
        finally {

            setLoading(false)

        }
    }


    useEffect(() => {
        getCollectorProfile()
    }, [])


    // Reset form with saved details
    const handleCancel = () => {

        setName(collector?.name || '')
        setPhone(collector?.phone || '')

        setDob(collector?.dob ? new Date(collector.dob).toISOString().slice(0, 10) : '')

        setHouseName(collector?.address?.houseName || '')
        setStreet(collector?.address?.street || collector?.address?.addressLine || '')
        setCity(collector?.address?.city || '')
        setDistrict(collector?.address?.district || '')
        setState(collector?.address?.state || '')
        setPincode(collector?.address?.pincode || '')

        setEditing(false)
    }


    // Update Collector Profile
    const handleSaveChanges = async (e) => {

        e.preventDefault()

        if (!name.trim() || !phone.trim()) {
            toast.warning('Please enter your name and phone number')
            return
        }

        if (phone.trim().length < 10) {
            toast.warning('Please enter a valid phone number')
            return
        }

        if (pincode && !/^\d{6}$/.test(pincode)) {
            toast.warning('Please enter a valid 6-digit PIN code')
            return
        }

        setSaving(true)

        try {

            const reqBody = {

                name: name.trim(),
                phone: phone.trim(),
                dob,
                address: {
                    houseName,
                    street,
                    addressLine: street,
                    city,
                    district,
                    state,
                    pincode
                }

            }

            const result = await updateCollectorProfileAPI(reqBody)

            if (result.status === 200 && result.data.success) {

                const data = result.data.collector

                setCollector(data)

                setName(data.name || '')
                setPhone(data.phone || '')

                toast.success('Profile updated successfully')

                setEditing(false)

            }
            else {

                toast.error(result.data.message || 'Profile update failed')

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Failed to update profile')

        }
        finally {

            setSaving(false)

        }
    }


    // Format Joining Date
    const formatDate = (date) => {

        if (!date) return 'Not available'
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    if (loading) {

        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div
                    className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-transparent"
                    style={{ borderTopColor: theme.primary }}
                />
            </div>
        )
    }

    if (!collector) {

        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">

                <FaUser className="mx-auto mb-3 text-3xl text-slate-400" />

                <h2 className="font-semibold text-slate-800">
                    Profile Not Available
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    Unable to retrieve your collector profile.
                </p>

                <button
                    onClick={getCollectorProfile}
                    className="mt-5 rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
                    style={{ backgroundColor: theme.primary }}
                >
                    Try Again
                </button>

            </div>
        )
    }


    return (

        <div className="space-y-6">

            <ToastContainer position="top-right" autoClose={2500} theme='colored' />

            {/* Page Heading */}
            <div>

                <h1 className="text-2xl font-bold text-slate-800">
                    My Profile
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    View and manage your personal and professional information
                </p>

            </div>


            {/* Profile Overview */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="h-28" style={{ background: `linear-gradient(120deg, ${theme.primary}, ${theme.secondary})` }} />

                <div className="px-5 pb-6 md:px-7">

                    <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">

                            {/* Profile Image */}
                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-amber-50 text-amber-700 shadow-sm">

                                {collector.profileImage ? (

                                    <img
                                        src={collector.profileImage}
                                        alt="Collector profile"
                                        className="h-full w-full object-cover"
                                    />

                                ) : (

                                    <FaUser size={35} />

                                )}

                            </div>

                            <div className="mt-4 sm:pb-1">

                                <h2 className="text-xl font-bold text-white">
                                    {collector.name}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Waste Collection Personnel
                                </p>

                                <span
                                    className="mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                                    style={{
                                        backgroundColor: `${theme.primary}15`,
                                        color: theme.primary
                                    }}
                                >
                                    Collector Account
                                </span>

                            </div>

                        </div>


                        <button
                            type="button"
                            onClick={() => setEditing(true)}
                            disabled={editing}
                            className="inline-flex w-fit items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                            style={{ backgroundColor: theme.primary }}
                        >
                            <FaEdit size={14} />
                            Edit Profile
                        </button>

                    </div>

                </div>

            </div>

            <form onSubmit={handleSaveChanges}>

                {/* Personal Information */}
                <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                    <div className="mb-6 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }} >
                            <FaUser size={17} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Personal Information
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Your basic personal details
                            </p>
                        </div>

                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Full Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                disabled={!editing}
                                required
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Date of Birth
                            </label>

                            <input
                                type="date"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                                disabled={!editing}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                    </div>

                </div>

                {/* Contact Information */}
                <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                    <div className="mb-6 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                            <FaPhone size={17} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Contact Information
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Your registered communication details
                            </p>
                        </div>

                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Email Address
                            </label>

                            <div className="relative">

                                <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="email"
                                    value={collector.email || ''}
                                    readOnly
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-500 outline-none"
                                />

                            </div>
                        </div>


                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Phone Number
                            </label>

                            <div className="relative">

                                <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    disabled={!editing}
                                    required
                                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 disabled:bg-slate-50 disabled:text-slate-500"
                                />

                            </div>
                        </div>

                    </div>

                </div>


                {/* Address Information */}
                <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                    <div className="mb-6 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                            <FaMapMarkerAlt size={17} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Address Information
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Your residential and contact address
                            </p>
                        </div>

                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                House Name / Number
                            </label>

                            <input
                                type="text"
                                value={houseName}
                                onChange={(e) => setHouseName(e.target.value)}
                                disabled={!editing}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Street / Locality
                            </label>

                            <input
                                type="text"
                                value={street}
                                onChange={(e) => setStreet(e.target.value)}
                                disabled={!editing}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                City / Municipality
                            </label>

                            <input
                                type="text"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                disabled={!editing}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                District
                            </label>

                            <input
                                type="text"
                                value={district}
                                onChange={(e) => setDistrict(e.target.value)}
                                disabled={!editing}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                State
                            </label>

                            <input
                                type="text"
                                value={state}
                                onChange={(e) => setState(e.target.value)}
                                disabled={!editing}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                PIN Code
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength="6"
                                value={pincode}
                                onChange={(e) => setPincode(e.target.value)}
                                disabled={!editing}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                    </div>

                </div>

                {/* Professional Information */}
                <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                    <div className="mb-6 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                            <FaBriefcase size={17} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Professional Information
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Your collector account and municipal assignment details
                            </p>
                        </div>

                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Collector ID
                            </label>

                            <div className="relative">

                                <FaIdBadge className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="text"
                                    value={collector._id || ''}
                                    readOnly
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-500 outline-none"
                                />

                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Assigned Municipal Zone
                            </label>

                            <div className="relative">

                                <FaBuilding className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="text"
                                    value={collector.zone || 'Not assigned'}
                                    readOnly
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-500 outline-none"
                                />

                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Joining Date
                            </label>

                            <div className="relative">

                                <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="text"
                                    value={formatDate(collector.createdAt)}
                                    readOnly
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-500 outline-none"
                                />

                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Account Role
                            </label>

                            <input
                                type="text"
                                value="Waste Collector"
                                readOnly
                                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 outline-none"
                            />
                        </div>

                    </div>

                </div>

                {/* Account Security */}
                <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                    <div className="mb-5 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
                            <FaShieldAlt size={17} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Account Security
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage the security of your collector account
                            </p>
                        </div>

                    </div>

                    <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">

                        <FaInfoCircle className="mt-1 shrink-0 text-slate-500" />

                        <p className="text-sm leading-6 text-slate-500">
                            Your password is private and securely stored. Never share
                            your password with other users or personnel.
                        </p>

                    </div>

                </div>


                {/* Bottom Action Buttons */}
                {editing && (

                    <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">

                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                            <FaTimes size={14} />
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            style={{ backgroundColor: theme.primary }}
                        >
                            <FaSave size={14} />
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>

                    </div>

                )}

            </form>

        </div>
    )
}

export default CollectorProfile
