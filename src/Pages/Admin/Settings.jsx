import React, { useState, useEffect } from 'react'

import {
    FaMoneyBillWave,
    FaCreditCard,
    FaShieldAlt,
    FaTruck,
    FaRecycle,
    FaSave,
    FaUserShield,
    FaEnvelope,
    FaLock
} from 'react-icons/fa'

import { getServiceChargesAPI, updateServiceChargesAPI, getAdminProfileAPI, updateAdminProfileAPI, changeAdminPasswordAPI } from '../../Services/allAPI'

import { toast, ToastContainer } from 'react-toastify'


function Settings() {

    // Service charge information
    const [serviceCharges, setServiceCharges] = useState({
        regularPickupCharge: '',
        ewasteCollectionCharge: ''
    })

    // Loading and saving states
    const [loadingCharges, setLoadingCharges] = useState(true)
    const [savingCharges, setSavingCharges] = useState(false)

    // Admin Profile Information
    const [adminProfile, setAdminProfile] = useState({ name: '', email: '' })

    // Password Information
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

    // Loading and saving states
    const [loadingProfile, setLoadingProfile] = useState(true)
    const [savingProfile, setSavingProfile] = useState(false)
    const [savingPassword, setSavingPassword] = useState(false)

    // Fetch saved service charges
    useEffect(() => {

        const fetchServiceCharges = async () => {

            try {

                const result = await getServiceChargesAPI()
                if (result.status === 200 && result.data.success) {

                    if (result.data.charges) {

                        setServiceCharges({
                            regularPickupCharge: result.data.charges.regularPickupCharge,
                            ewasteCollectionCharge: result.data.charges.ewasteCollectionCharge
                        })

                    }

                }

            }
            catch (error) {

                console.error('Error fetching service charges:', error)
                toast.error(error.response?.data?.message || 'Unable to load service charges.')

            }
            finally {

                setLoadingCharges(false)

            }

        }

        fetchServiceCharges()

    }, [])


    // Fetch Admin Profile
    useEffect(() => {

        const fetchAdminProfile = async () => {

            try {

                const result = await getAdminProfileAPI()
                if (result.status === 200 && result.data.success) {

                    setAdminProfile({
                        name: result.data.admin.name,
                        email: result.data.admin.email
                    })

                }

            }
            catch (error) {

                console.error('Admin Profile Fetch Error:', error)
                toast.error(error.response?.data?.message || 'Unable to load Admin profile.')

            }
            finally {

                setLoadingProfile(false)

            }

        }

        fetchAdminProfile()

    }, [])


    // Update service charge fields
    const handleServiceChargeChange = (e) => {

        setServiceCharges({
            ...serviceCharges,
            [e.target.name]: e.target.value
        })

    }


    // Save service charges
    const handleSaveServiceCharges = async (e) => {

        e.preventDefault()

        if (
            serviceCharges.regularPickupCharge === '' ||
            serviceCharges.ewasteCollectionCharge === ''
        ) {

            toast.warning('Please enter both service charges.')

            return

        }

        if (
            !Number.isFinite(Number(serviceCharges.regularPickupCharge)) ||
            !Number.isFinite(Number(serviceCharges.ewasteCollectionCharge))
        ) {

            toast.error('Please enter valid service charges.')

            return

        }

        if (
            Number(serviceCharges.regularPickupCharge) < 0 ||
            Number(serviceCharges.ewasteCollectionCharge) < 0
        ) {

            toast.error('Service charges cannot be negative.')

            return

        }

        try {

            setSavingCharges(true)

            const result = await updateServiceChargesAPI({

                regularPickupCharge: Number(serviceCharges.regularPickupCharge),
                ewasteCollectionCharge: Number(serviceCharges.ewasteCollectionCharge)

            })

            if (result.status === 200 && result.data.success) {

                setServiceCharges({

                    regularPickupCharge: result.data.charges.regularPickupCharge,
                    ewasteCollectionCharge: result.data.charges.ewasteCollectionCharge

                })

                toast.success('Service charges updated successfully!')

            }
            else {

                toast.error(
                    result.data.message || 'Unable to update service charges.'
                )

            }

        }
        catch (error) {

            console.error('Service Charge Update Error:', error)
            toast.error(error.response?.data?.message || 'Unable to update service charges. Please try again.')

        }
        finally {

            setSavingCharges(false)

        }

    }

    // Handle Admin Profile Changes
    const handleAdminProfileChange = (e) => {

        setAdminProfile({
            ...adminProfile,
            [e.target.name]: e.target.value
        })

    }

    // Update Admin Profile
    const handleUpdateAdminProfile = async (e) => {

        e.preventDefault()

        if (!adminProfile.name.trim() || !adminProfile.email.trim()) {
            toast.warning('Please enter name and email.')
            return
        }

        try {

            setSavingProfile(true)

            const result = await updateAdminProfileAPI({
                name: adminProfile.name,
                email: adminProfile.email
            })

            if (result.status === 200 && result.data.success) {

                setAdminProfile({
                    name: result.data.admin.name,
                    email: result.data.admin.email
                })

                toast.success('Admin profile updated successfully!')

            }
            else {
                toast.error(result.data.message || 'Unable to update profile.')
            }

        }
        catch (error) {

            toast.error(error.response?.data?.message || 'Unable to update Admin profile.')

        }
        finally {

            setSavingProfile(false)

        }

    }

    // Handle Password Changes
    const handlePasswordChange = (e) => {

        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        })

    }

    // Change Admin Password
    const handleChangeAdminPassword = async (e) => {

        e.preventDefault()

        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            toast.warning('Please fill all password fields.')
            return
        }

        if (passwordData.newPassword.length < 6) {
            toast.warning('New password must contain at least 6 characters.')
            return
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New password and confirm password do not match.')
            return
        }

        try {

            setSavingPassword(true)

            const result = await changeAdminPasswordAPI({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            })

            if (result.status === 200 && result.data.success) {

                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                })

                toast.success('Admin password changed successfully!')

            }
            else {
                toast.error(result.data.message || 'Unable to change password.')
            }

        }
        catch (error) {

            toast.error(error.response?.data?.message || 'Unable to change Admin password.')

        }
        finally {

            setSavingPassword(false)

        }

    }


    return (

        <div className="space-y-7">

            {/* Page Heading */}
            <div>

                <h1 className="text-2xl font-bold text-gray-800">
                    Settings
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage Civycle service charges and payment information.
                </p>

            </div>


            {/* Admin Account Settings */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-3">

                    <div className="rounded-lg bg-indigo-100 p-3 text-[#263B73]">
                        <FaUserShield size={20} />
                    </div>

                    <div>
                        <h2 className="font-semibold text-gray-800">
                            Admin Account Settings
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Manage your administrator account information and password.
                        </p>
                    </div>

                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                    {/* Admin Profile */}
                    <form onSubmit={handleUpdateAdminProfile} className="rounded-xl border border-gray-200 p-5">

                        <h3 className="mb-5 flex items-center gap-2 font-semibold text-gray-800">
                            <FaUserShield className="text-[#263B73]" />
                            Profile Information
                        </h3>

                        <div className="mb-4">

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Admin Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={adminProfile.name}
                                onChange={handleAdminProfileChange}
                                disabled={loadingProfile || savingProfile}
                                required
                                placeholder="Enter admin name"
                                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5] disabled:bg-gray-50"
                            />

                        </div>

                        <div className="mb-5">

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Email Address
                            </label>

                            <div className="relative">

                                <FaEnvelope className="absolute left-4 top-4 text-gray-400" />

                                <input
                                    type="email"
                                    name="email"
                                    value={adminProfile.email}
                                    onChange={handleAdminProfileChange}
                                    disabled={loadingProfile || savingProfile}
                                    required
                                    placeholder="Enter admin email"
                                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#4968B5] disabled:bg-gray-50"
                                />

                            </div>

                        </div>

                        <div className="flex justify-end">

                            <button
                                type="submit"
                                disabled={loadingProfile || savingProfile}
                                className="flex items-center gap-2 rounded-lg bg-[#263B73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4968B5] disabled:cursor-not-allowed disabled:opacity-60"
                            >

                                <FaSave />
                                {savingProfile ? 'Saving...' : loadingProfile ? 'Loading...' : 'Update Profile'}

                            </button>

                        </div>

                    </form>


                    {/* Change Password */}
                    <form onSubmit={handleChangeAdminPassword} className="rounded-xl border border-gray-200 p-5">

                        <h3 className="mb-5 flex items-center gap-2 font-semibold text-gray-800">
                            <FaLock className="text-[#263B73]" />
                            Change Password
                        </h3>

                        <div className="mb-4">

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Current Password
                            </label>

                            <input
                                type="password"
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                required
                                placeholder="Enter current password"
                                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                            />

                        </div>

                        <div className="mb-4">

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                New Password
                            </label>

                            <input
                                type="password"
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                required
                                minLength={6}
                                placeholder="Enter new password"
                                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                            />

                        </div>

                        <div className="mb-5">

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                required
                                placeholder="Confirm new password"
                                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5]"
                            />

                        </div>

                        <div className="flex justify-end">

                            <button
                                type="submit"
                                disabled={savingPassword}
                                className="flex items-center gap-2 rounded-lg bg-[#263B73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4968B5] disabled:cursor-not-allowed disabled:opacity-60"
                            >

                                <FaLock />
                                {savingPassword ? 'Updating...' : 'Change Password'}

                            </button>

                        </div>

                    </form>

                </div>

            </div>

            {/* Service Charge Configuration */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

                {/* Section Heading */}
                <div className="mb-6 flex items-center gap-3">

                    <div className="rounded-lg bg-indigo-100 p-3 text-[#263B73]">
                        <FaMoneyBillWave size={20} />
                    </div>

                    <div>

                        <h2 className="font-semibold text-gray-800">
                            Service Charge Configuration
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Configure the service charges applicable to household waste collection.
                        </p>

                    </div>

                </div>


                <form onSubmit={handleSaveServiceCharges}>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                        {/* Regular Waste Pickup */}
                        <div className="rounded-xl border border-gray-200 p-5">

                            <div className="mb-4 flex items-center gap-3">

                                <div className="rounded-lg bg-indigo-50 p-3 text-[#263B73]">
                                    <FaTruck />
                                </div>

                                <div>

                                    <h3 className="font-semibold text-gray-800">
                                        Regular Waste Pickup
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Standard household waste collection.
                                    </p>

                                </div>

                            </div>

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Service Charge (₹)
                            </label>

                            <input
                                type="number"
                                name="regularPickupCharge"
                                min="0"
                                step="0.01"
                                value={serviceCharges.regularPickupCharge}
                                onChange={handleServiceChargeChange}
                                required
                                disabled={loadingCharges || savingCharges}
                                placeholder="Enter regular pickup charge"
                                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5] disabled:bg-gray-50"
                            />

                        </div>


                        {/* E-Waste Collection */}
                        <div className="rounded-xl border border-gray-200 p-5">

                            <div className="mb-4 flex items-center gap-3">

                                <div className="rounded-lg bg-indigo-50 p-3 text-[#263B73]">
                                    <FaRecycle />
                                </div>

                                <div>

                                    <h3 className="font-semibold text-gray-800">
                                        E-Waste Collection
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Special electronic waste collection service.
                                    </p>

                                </div>

                            </div>

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Service Charge (₹)
                            </label>

                            <input
                                type="number"
                                name="ewasteCollectionCharge"
                                min="0"
                                step="0.01"
                                value={serviceCharges.ewasteCollectionCharge}
                                onChange={handleServiceChargeChange}
                                required
                                disabled={loadingCharges || savingCharges}
                                placeholder="Enter e-waste collection charge"
                                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4968B5] disabled:bg-gray-50"
                            />

                        </div>

                    </div>


                    {/* Payment Methods */}
                    <div className="mt-6 rounded-xl border border-gray-200 p-5">

                        <div className="mb-4 flex items-center gap-3">

                            <div className="rounded-lg bg-indigo-50 p-3 text-[#263B73]">
                                <FaCreditCard />
                            </div>

                            <div>

                                <h3 className="font-semibold text-gray-800">
                                    Available Payment Methods
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Payment options supported by the Civycle platform.
                                </p>

                            </div>

                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                            {/* Online Payment */}
                            <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">

                                <FaCreditCard className="text-xl text-[#263B73]" />

                                <div>

                                    <p className="text-sm font-medium text-gray-800">
                                        Online Payment
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Online payment through Stripe.
                                    </p>

                                </div>

                            </div>


                            {/* Cash Payment */}
                            <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">

                                <FaMoneyBillWave className="text-xl text-[#263B73]" />

                                <div>

                                    <p className="text-sm font-medium text-gray-800">
                                        Cash on Collection
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Pay directly during collection.
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>


                    {/* Configuration Notice */}
                    <div className="mt-5 flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4">

                        <FaShieldAlt className="mt-1 shrink-0 text-blue-700" />

                        <p className="text-xs leading-6 text-blue-800">
                            Service charges configured by the Municipal Admin will
                            determine the applicable household collection fees.
                            Collectors cannot modify the configured charges.
                        </p>

                    </div>


                    {/* Save Button */}
                    <div className="mt-6 flex justify-end">

                        <button
                            type="submit"
                            disabled={loadingCharges || savingCharges}
                            className="flex items-center gap-2 rounded-lg bg-[#263B73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4968B5] disabled:cursor-not-allowed disabled:opacity-60"
                        >

                            <FaSave />

                            {savingCharges
                                ? 'Saving...'
                                : loadingCharges
                                    ? 'Loading...'
                                    : 'Save Service Charges'
                            }

                        </button>

                    </div>

                </form>

            </div>


            {/* Information Notice */}
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">

                <p className="text-sm font-medium text-blue-800">
                    Service Charge Settings
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-700">
                    The configured service charges are saved in the database
                    and used when households schedule regular waste and
                    e-waste collection requests. Payment methods are displayed
                    according to the current Civycle payment implementation.
                </p>

            </div>


            {/* Toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>

    )
}

export default Settings
