import React, { useEffect, useState, useRef } from 'react'
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaHome,
    FaCity,
    FaMap,
    FaGlobe,
    FaIdCard,
    FaCamera,
    FaEdit,
    FaSave,
    FaInfoCircle,

} from 'react-icons/fa'

import dashboardThemes from '../../Utils/dashboardThemes'
import { getHouseholdProfileAPI, updateHouseholdProfileAPI, uploadHouseholdProfileImageAPI } from '../../Services/allAPI'
import { toast, ToastContainer } from 'react-toastify'



function HouseholdProfile() {

    const theme = dashboardThemes.household

    const inputStyle = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-teal-500"

    const labelStyle = "mb-2 block text-sm font-semibold text-gray-700"

    const [isEditing, setIsEditing] = useState(false)
    const [originalProfileData, setOriginalProfileData] = useState(null)
    const [isSaving, setIsSaving] = useState(false)

    const imageInputRef = useRef(null)
    const [isUploadingImage, setIsUploadingImage] = useState(false)

    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        dob: '',
        houseName: '',
        street: '',
        city: '',
        district: '',
        state: '',
        pincode: '',
        profileImage: '',
        isActive: true
    })

    const [isLoading, setIsLoading] = useState(true)
    const [profileError, setProfileError] = useState('')


    const getHouseholdProfile = async () => {

        try {

            setIsLoading(true)
            const result = await getHouseholdProfileAPI()
            if (result.status === 200) {

                const household = result.data.household
                setProfileData({

                    name: household.name || '',
                    email: household.email || '',
                    phone: household.phone || '',
                    dob: household.dob ? household.dob.substring(0, 10) : '',
                    houseName: household.address?.houseName || household.address?.addressLine || '',
                    street: household.address?.street || '',
                    city: household.address?.city || '',
                    district: household.address?.district || '',
                    state: household.address?.state || '',
                    pincode: household.address?.pincode || '',
                    profileImage: household.profileImage || '',
                    isActive: household.isActive

                })

            }

        }
        catch (error) {

            console.log(error)
            setProfileError(error.response?.data?.message || 'Unable to load household profile')

        }
        finally {

            setIsLoading(false)

        }

    }

    useEffect(() => {

        getHouseholdProfile()

    }, [])

    // Enable Profile Editing
    const handleEditProfile = () => {

        setOriginalProfileData({ ...profileData })
        setIsEditing(true)

    }

    // Handle Input Changes
    const handleProfileChange = (e) => {

        const { name, value } = e.target
        setProfileData({ ...profileData, [name]: value })

    }

    // Cancel Profile Editing
    const handleCancelEdit = () => {

        setProfileData(originalProfileData)
        setIsEditing(false)
        setOriginalProfileData(null)

    }

    // Save Household Profile
    const handleSaveProfile = async () => {

        try {

            setIsSaving(true)

            const reqBody = {

                name: profileData.name,
                email: profileData.email,
                phone: profileData.phone,
                dob: profileData.dob || null,

                address: {

                    houseName: profileData.houseName,
                    street: profileData.street,
                    city: profileData.city,
                    district: profileData.district,
                    state: profileData.state,
                    pincode: profileData.pincode

                }

            }

            const result = await updateHouseholdProfileAPI(reqBody)

            if (result.status === 200) {

                setIsEditing(false)
                setOriginalProfileData(null)
                await getHouseholdProfile()
                toast.success('Profile updated successfully!')

            }

        }
        catch (error) {

            console.log(error)
            alert(error.response?.data?.message || 'Unable to update profile')

        }
        finally {

            setIsSaving(false)

        }

    }


    // Upload Household Profile Image
    const handleProfileImageUpload = async (e) => {

        const file = e.target.files[0]

        if (!file) {
            return
        }

        // Validate Image Type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

        if (!allowedTypes.includes(file.type)) {

            alert('Only JPG, PNG and WEBP images are allowed')
            e.target.value = ''

            return

        }

        // Validate Image Size
        if (file.size > 5 * 1024 * 1024) {

            alert('Image size should not exceed 5 MB')
            e.target.value = ''

            return

        }

        try {

            setIsUploadingImage(true)

            const formData = new FormData()

            formData.append('profileImage', file)

            const result = await uploadHouseholdProfileImageAPI(formData)

            if (result.status === 200) {

                const updatedImage = result.data.profileImage

                // Update Profile Page
                setProfileData(prev => ({ ...prev, profileImage: updatedImage }))

                // Get Logged-in User Details
                const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user')

                if (storedUser) {

                    const updatedUser = { ...JSON.parse(storedUser), profileImage: updatedImage }

                    // Update Existing Storage
                    if (sessionStorage.getItem('user')) {

                        sessionStorage.setItem('user', JSON.stringify(updatedUser))

                    }
                    else {

                        localStorage.setItem('user', JSON.stringify(updatedUser))

                    }

                    // Notify Topbar
                    window.dispatchEvent(new CustomEvent('civycle-profile-updated', { detail: updatedUser }))

                }

                toast.success('Profile image uploaded successfully!')

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || 'Unable to upload profile image')

        }
        finally {

            setIsUploadingImage(false)
            e.target.value = ''

        }

    }


    return (
        <div className="space-y-6">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    My Profile
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Manage your personal information and household address
                </p>
            </div>

            {/* Profile Overview */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">

                <div className="flex flex-col items-center gap-5 sm:flex-row">

                    {/* Profile Image Placeholder */}
                    <div className="relative">
                        <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4" style={{ backgroundColor: theme.background, borderColor: theme.accent }}>
                            {profileData.profileImage ? (

                                <img
                                    src={`http://localhost:3000${profileData.profileImage}`}
                                    alt="Household Profile"
                                    className="h-full w-full object-cover"
                                />

                            ) : (

                                <FaUser className="text-4xl" style={{ color: theme.primary }} />

                            )}
                        </div>

                        <input
                            type="file"
                            ref={imageInputRef}
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={handleProfileImageUpload}
                        />

                        <button
                            type="button"
                            onClick={() => imageInputRef.current.click()}
                            disabled={isUploadingImage}
                            className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-white shadow disabled:cursor-not-allowed disabled:opacity-60"
                            style={{ backgroundColor: theme.primary }}
                            title="Upload Profile Image"
                        >
                            {isUploadingImage ? (
                                <span className="text-xs">...</span>
                            ) : (
                                <FaCamera size={14} />
                            )}
                        </button>
                    </div>

                    {/* Profile Details Placeholder */}
                    <div className="flex-1 text-center sm:text-left">
                        <h2 className="text-xl font-bold text-gray-800">
                            {profileData.name || 'Your Profile'}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {profileData.email || 'Your personal details will appear here'}
                        </p>

                        <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                            <span className="rounded-full px-4 py-1.5 text-xs font-semibold" style={{ backgroundColor: theme.background, color: theme.primary }}>
                                Household Account
                            </span>

                        </div>
                    </div>

                    {/* Edit Button */}
                    <button
                        type="button"
                        onClick={handleEditProfile}
                        disabled={isEditing}
                        className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                        style={{ backgroundColor: theme.primary }}
                    >
                        <FaEdit />
                        Edit Profile
                    </button>

                </div>
            </div>

            {/* Personal Information */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaUser size={18} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Personal Information
                        </h2>
                        <p className="text-xs text-gray-500">
                            Your basic contact and personal details
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <div>
                        <label className={labelStyle}>Full Name</label>
                        <div className="relative">
                            <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={profileData.name}
                                name="name"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter your full name"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>Email Address</label>
                        <div className="relative">
                            <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="email"
                                value={profileData.email}
                                name="email"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter your email address"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>Contact Number</label>
                        <div className="relative">
                            <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="tel"
                                value={profileData.phone}
                                name="phone"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter your contact number"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>Date of Birth</label>
                        <div className="relative">
                            <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="date"
                                value={profileData.dob}
                                name="dob"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                </div>
            </div>

            {/* Address Information */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaMapMarkerAlt size={18} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Household Address
                        </h2>
                        <p className="text-xs text-gray-500">
                            Address used for waste collection services
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <div>
                        <label className={labelStyle}>House / Building Name</label>
                        <div className="relative">
                            <FaHome className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={profileData.houseName}
                                name="houseName"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter house or building name"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>Street / Locality</label>
                        <div className="relative">
                            <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={profileData.street}
                                name="street"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter street or locality"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>City / Town</label>
                        <div className="relative">
                            <FaCity className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={profileData.city}
                                name="city"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter city or town"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>District</label>
                        <div className="relative">
                            <FaMap className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={profileData.district}
                                name="district"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter district"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>State</label>
                        <div className="relative">
                            <FaGlobe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={profileData.state}
                                name="state"
                                onChange={handleProfileChange}
                                readOnly={!isEditing}
                                placeholder="Enter state"
                                className={`${inputStyle} pl-11`}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelStyle}>PIN Code</label>
                        <input
                            type="text"
                            value={profileData.pincode}
                            name="pincode"
                            onChange={handleProfileChange}
                            readOnly={!isEditing}
                            maxLength="6"
                            placeholder="Enter PIN code"
                            className={inputStyle}
                        />
                    </div>

                </div>
            </div>

            {/* Account Information */}
            <div className="rounded-2xl bg-white p-6 shadow-sm">

                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: theme.background, color: theme.primary }}>
                        <FaIdCard size={18} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Account Information
                        </h2>
                        <p className="text-xs text-gray-500">
                            General details about your Civycle account
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-xs font-medium text-gray-500">
                            Account Type
                        </p>
                        <p className="mt-2 text-sm font-semibold text-gray-800">
                            Household
                        </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-xs font-medium text-gray-500">
                            Account Status
                        </p>
                        <p className="mt-2 text-sm font-semibold text-gray-500">
                            {profileData.isActive ? 'Active' : 'Inactive'}
                        </p>
                    </div>

                </div>
            </div>

            {/* Information Notice */}
            <div className="flex items-start gap-3 rounded-xl border p-4" style={{ backgroundColor: theme.background, borderColor: theme.accent }}>
                <FaInfoCircle className="mt-0.5 shrink-0" style={{ color: theme.primary }} />

                <div>
                    <h3 className="text-sm font-semibold" style={{ color: theme.primary }}>
                        Keep Your Profile Updated
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                        Make sure your contact information and household address are
                        accurate so that collection services can be coordinated properly.
                    </p>
                </div>
            </div>

            {/* Profile Actions */}
            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={!isEditing || isSaving}
                    className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    onClick={handleSaveProfile}
                    disabled={!isEditing || isSaving}
                    className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: theme.primary }}
                >
                    <FaSave />
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </button>

            </div>

            {/* toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />


        </div>
    )
}

export default HouseholdProfile
