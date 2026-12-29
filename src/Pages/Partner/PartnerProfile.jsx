import React, { useEffect, useState } from 'react'
import {
    FaBuilding,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaIdCard,
    FaLock,
    FaEdit,
    FaSave,
    FaCamera
} from 'react-icons/fa'
import { BsFillInfoCircleFill } from 'react-icons/bs'
import { toast, ToastContainer } from 'react-toastify'

import dashboardThemes from '../../Utils/dashboardThemes'
import { getPartnerProfileAPI, updatePartnerProfileAPI, changePartnerPasswordAPI } from '../../Services/allAPI'


const PartnerProfile = () => {

    const theme = dashboardThemes.partner

    const inputStyle = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#409FC1] disabled:bg-slate-50 disabled:text-slate-500"

    const labelStyle = "mb-2 block text-sm font-medium text-slate-600"

    const initialProfile = {
        name: '',
        email: '',
        phone: '',
        address: {
            houseName: '',
            street: '',
            addressLine: '',
            city: '',
            district: '',
            state: '',
            pincode: ''
        },
        recyclingCategories: [],
        profileImage: ''
    }

    const [profile, setProfile] = useState(initialProfile)
    const [savedProfile, setSavedProfile] = useState(initialProfile)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [isEditing, setIsEditing] = useState(false)

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    const [changingPassword, setChangingPassword] = useState(false)


    // Get Partner Profile
    const getPartnerProfile = async () => {

        try {

            const response = await getPartnerProfileAPI()

            if (response.status === 200 && response.data.success) {

                const partner = response.data.partner

                const profileDetails = {
                    name: partner.name || '',
                    email: partner.email || '',
                    phone: partner.phone || '',
                    address: {
                        houseName: partner.address?.houseName || '',
                        street: partner.address?.street || '',
                        addressLine: partner.address?.addressLine || '',
                        city: partner.address?.city || '',
                        district: partner.address?.district || '',
                        state: partner.address?.state || '',
                        pincode: partner.address?.pincode || ''
                    },
                    recyclingCategories: partner.recyclingCategories || [],
                    profileImage: partner.profileImage || '',
                    _id: partner._id || ''
                }

                setProfile(profileDetails)
                setSavedProfile(profileDetails)

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Unable to load partner profile')

        }
        finally {
            setLoading(false)
        }

    }


    useEffect(() => {
        getPartnerProfile()
    }, [])


    // Handle Normal Input Changes
    const handleProfileChange = (e) => {

        const { name, value } = e.target
        setProfile({ ...profile, [name]: value })

    }


    // Handle Address Changes
    const handleAddressChange = (e) => {

        const { name, value } = e.target
        setProfile({
            ...profile,
            address: { ...profile.address, [name]: value }
        })

    }


    // Save Partner Profile
    const handleSaveProfile = async () => {

        if (!profile.name.trim() || !profile.email.trim() || !profile.phone.trim()) {
            toast.warning('Please enter organization name, email and phone number')
            return
        }

        try {

            setSaving(true)

            const reqBody = {
                name: profile.name,
                email: profile.email,
                phone: profile.phone,
                address: profile.address,
                recyclingCategories: profile.recyclingCategories
            }

            const response = await updatePartnerProfileAPI(reqBody)

            if (response.status === 200 && response.data.success) {

                const updatedPartner = response.data.partner

                const updatedProfile = {
                    name: updatedPartner.name || '',
                    email: updatedPartner.email || '',
                    phone: updatedPartner.phone || '',
                    address: {
                        houseName: updatedPartner.address?.houseName || '',
                        street: updatedPartner.address?.street || '',
                        addressLine: updatedPartner.address?.addressLine || '',
                        city: updatedPartner.address?.city || '',
                        district: updatedPartner.address?.district || '',
                        state: updatedPartner.address?.state || '',
                        pincode: updatedPartner.address?.pincode || ''
                    },
                    recyclingCategories: updatedPartner.recyclingCategories || [],
                    profileImage: updatedPartner.profileImage || '',
                    _id: updatedPartner._id || ''
                }

                setProfile(updatedProfile)
                setSavedProfile(updatedProfile)
                setIsEditing(false)

                toast.success('Partner profile updated successfully')

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Unable to update partner profile')

        }
        finally {
            setSaving(false)
        }

    }

    // Cancel Editing
    const handleCancel = () => {

        setProfile(savedProfile)
        setIsEditing(false)

    }

    // Handle Password Input
    const handlePasswordChange = (e) => {

        const { name, value } = e.target
        setPasswordData({ ...passwordData, [name]: value })

    }


    // Change Partner Password
    const handleChangePassword = async () => {

        const { currentPassword, newPassword, confirmPassword } = passwordData

        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.warning('Please fill all password fields')
            return
        }

        if (newPassword.length < 6) {
            toast.warning('New password must contain at least 6 characters')
            return
        }

        if (newPassword !== confirmPassword) {
            toast.error('New password and confirm password do not match')
            return
        }

        if (currentPassword === newPassword) {
            toast.warning('New password must be different from current password')
            return
        }

        try {

            setChangingPassword(true)

            const reqBody = { currentPassword, newPassword }

            const response = await changePartnerPasswordAPI(reqBody)

            if (response.status === 200 && response.data.success) {

                toast.success('Password changed successfully')

                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                })

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Unable to change password')

        }
        finally {
            setChangingPassword(false)
        }

    }


    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-sm font-medium text-slate-500">
                    Loading partner profile...
                </p>
            </div>
        )
    }


    return (
        <div className="space-y-7">

            <ToastContainer position="top-right" autoClose={2500} theme='colored' />

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    My Profile
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Manage your organization's details, facility information and account settings.
                </p>
            </div>


            {/* Profile Overview */}
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

                <div className="h-28" style={{ background: `linear-gradient(120deg, ${theme.primary}, ${theme.secondary})` }} />

                <div className="flex flex-col gap-5 px-6 pb-6 md:flex-row md:items-end md:justify-between">

                    <div className="-mt-12 flex flex-col items-center gap-4 sm:flex-row sm:items-end">

                        {/* Organization Logo */}
                        <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-sky-50 text-3xl shdow-sm" style={{ color: theme.primary }} >
                            {profile.profileImage ? (
                                <img
                                    src={profile.profileImage}
                                    alt="Partner profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <FaBuilding />
                            )}

                        </div>

                        <div className="text-center sm:pb-1 sm:text-left">

                            <h2 className="text-xl font-bold text-white">
                                {profile.name || 'Partner Organization'}
                            </h2>

                            <p className="mt-1 text-sm text-black">
                                Authorized Recycling Partner
                            </p>

                            <div className="mt-2 flex items-center justify-center gap-2 text-xs text-slate-800 sm:justify-start">
                                <FaIdCard />
                                Partner ID: {profile._id || '—'}
                            </div>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        disabled={isEditing}
                        className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        style={{ backgroundColor: theme.primary }}
                    >
                        <FaEdit />
                        Edit Profile
                    </button>

                </div>

            </div>


            {/* Organization Information */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-6 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: `${theme.accent}45`, color: theme.primary }}>
                        <FaBuilding />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Organization Information
                        </h2>

                        <p className="text-sm text-slate-500">
                            Basic details about your registered organization.
                        </p>
                    </div>

                </div>


                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <div>
                        <label className={labelStyle}>
                            Organization Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={profile.name}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            placeholder="Enter organization name"
                            className={inputStyle}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            Organization Type
                        </label>

                        <input
                            type="text"
                            value="Recycling Partner"
                            disabled
                            className={inputStyle}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <p className="text-xs text-slate-400">
                            Registration number, establishment year and website are not currently stored in the partner database.
                        </p>
                    </div>

                </div>

            </div>


            {/* Contact Information */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-6 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: `${theme.accent}45`, color: theme.primary }}>
                        <FaUser />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Contact Information
                        </h2>

                        <p className="text-sm text-slate-500">
                            Official contact details of your organization.
                        </p>
                    </div>

                </div>


                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <div>
                        <label className={labelStyle}>
                            Contact Person / Organization Name
                        </label>

                        <div className="relative">
                            <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                            <input
                                type="text"
                                value={profile.name}
                                disabled
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>
                            Official Email
                        </label>

                        <div className="relative">
                            <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleProfileChange}
                                disabled={!isEditing}
                                placeholder="Enter official email"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>
                            Phone Number
                        </label>

                        <div className="relative">
                            <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                            <input
                                type="tel"
                                name="phone"
                                value={profile.phone}
                                onChange={handleProfileChange}
                                disabled={!isEditing}
                                placeholder="Enter phone number"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>
                            Alternate Contact Number
                        </label>

                        <input
                            type="text"
                            value="Not available"
                            disabled
                            className={inputStyle}
                        />
                    </div>

                </div>

            </div>


            {/* Facility Information */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-6 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: `${theme.accent}45`, color: theme.primary }}>
                        <FaMapMarkerAlt />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Facility Information
                        </h2>

                        <p className="text-sm text-slate-500">
                            Registered location of your recycling facility.
                        </p>
                    </div>

                </div>


                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <div>
                        <label className={labelStyle}>
                            House / Building Name
                        </label>

                        <input
                            type="text"
                            name="houseName"
                            value={profile.address.houseName}
                            onChange={handleAddressChange}
                            disabled={!isEditing}
                            placeholder="Enter building name"
                            className={inputStyle}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            Street
                        </label>

                        <input
                            type="text"
                            name="street"
                            value={profile.address.street}
                            onChange={handleAddressChange}
                            disabled={!isEditing}
                            placeholder="Enter street"
                            className={inputStyle}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className={labelStyle}>
                            Address Line
                        </label>

                        <textarea
                            rows="3"
                            name="addressLine"
                            value={profile.address.addressLine}
                            onChange={handleAddressChange}
                            disabled={!isEditing}
                            placeholder="Enter complete facility address"
                            className={`${inputStyle} resize-none`}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            City
                        </label>

                        <input
                            type="text"
                            name="city"
                            value={profile.address.city}
                            onChange={handleAddressChange}
                            disabled={!isEditing}
                            placeholder="Enter city"
                            className={inputStyle}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            District
                        </label>

                        <input
                            type="text"
                            name="district"
                            value={profile.address.district}
                            onChange={handleAddressChange}
                            disabled={!isEditing}
                            placeholder="Enter district"
                            className={inputStyle}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            State
                        </label>

                        <input
                            type="text"
                            name="state"
                            value={profile.address.state}
                            onChange={handleAddressChange}
                            disabled={!isEditing}
                            placeholder="Enter state"
                            className={inputStyle}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            PIN Code
                        </label>

                        <input
                            type="text"
                            name="pincode"
                            value={profile.address.pincode}
                            onChange={handleAddressChange}
                            disabled={!isEditing}
                            placeholder="Enter PIN code"
                            className={inputStyle}
                        />
                    </div>

                </div>

            </div>


            {/* Authorized Waste Categories */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-6 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: `${theme.accent}45`, color: theme.primary }}>
                        <FaIdCard />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Authorized Waste Categories
                        </h2>

                        <p className="text-sm text-slate-500">
                            Waste categories assigned to your recycling partner account.
                        </p>
                    </div>

                </div>


                <div className="flex flex-wrap gap-3">

                    {profile.recyclingCategories.length > 0 ? (

                        profile.recyclingCategories.map((category, index) => (

                            <div key={index} className="rounded-xl border px-4 py-3 text-sm font-medium" style={{ backgroundColor: `${theme.accent}20`, borderColor: `${theme.secondary}50`, color: theme.primary }}>
                                {category}
                            </div>

                        ))

                    ) : (

                        <p className="text-sm text-slate-500">
                            No recycling categories have been assigned to this account. Please contact the administrator.
                        </p>

                    )}

                </div>

            </div>


            {/* Account Security */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

                <div className="mb-6 flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl text-lg" style={{ backgroundColor: `${theme.accent}45`, color: theme.primary }}>
                        <FaLock />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Account Security
                        </h2>

                        <p className="text-sm text-slate-500">
                            Manage your account password and security.
                        </p>
                    </div>

                </div>


                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <div className="md:col-span-2">
                        <label className={labelStyle}>
                            Current Password
                        </label>

                        <input
                            type="password"
                            name="currentPassword"
                            value={passwordData.currentPassword}
                            onChange={handlePasswordChange}
                            placeholder="Enter current password"
                            className={inputStyle}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            New Password
                        </label>

                        <input
                            type="password"
                            name="newPassword"
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            placeholder="Enter new password"
                            className={inputStyle}
                        />
                    </div>

                    <div>
                        <label className={labelStyle}>
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            placeholder="Confirm new password"
                            className={inputStyle}
                        />
                    </div>

                </div>


                <div className="mt-5 flex justify-end">

                    <button
                        type="button"
                        onClick={handleChangePassword}
                        disabled={changingPassword}
                        className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                        style={{ backgroundColor: theme.primary }}
                    >
                        <FaLock />
                        {changingPassword ? 'Changing...' : 'Change Password'}
                    </button>

                </div>

            </div>


            {/* Profile Guidelines */}
            <div className="flex items-start gap-4 rounded-2xl border p-5" style={{ backgroundColor: `${theme.accent}20`, borderColor: `${theme.secondary}45` }}>

                <BsFillInfoCircleFill className="mt-1 shrink-0 text-lg" style={{ color: theme.primary }} />

                <div>
                    <h3 className="text-sm font-semibold" style={{ color: theme.primary }}>
                        Profile Management Guidelines
                    </h3>

                    <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">

                        <li>
                            • Keep your organization and facility information accurate and updated.
                        </li>

                        <li>
                            • Contact the administrator to update your authorized waste categories.
                        </li>

                        <li>
                            • Update official contact information whenever it changes.
                        </li>

                        <li>
                            • Protect your account by using a strong and secure password.
                        </li>

                    </ul>
                </div>

            </div>


            {/* Profile Actions */}
            {isEditing && (

                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={saving}
                        className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                        style={{ backgroundColor: theme.primary }}
                    >
                        <FaSave />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>

                </div>

            )}

        </div>
    )
}

export default PartnerProfile
