import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast, ToastContainer } from 'react-toastify'
import {
    FaRecycle,
    FaLeaf,
    FaArrowLeft,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaLock
} from 'react-icons/fa'
import { registerAPI } from '../../Services/allAPI'



function Register() {

    const navigate = useNavigate()
    //create form state
    const [formData, setFormData] = useState({

        name: '',
        email: '',
        phone: '',

        houseName: '',
        street: '',
        city: '',
        district: '',
        state: '',
        pincode: '',

        password: '',
        cPassword: '',
        agreeTerms: false

    })

    const [loading, setLoading] = useState(false)

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    //Create the input change handler
    const handleChange = (e) => {

        const { name, value, type, checked } = e.target

        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value })

    }

    //handle register
    const handleRegister = async (e) => {
        e.preventDefault()

        // Check required fields
        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.phone.trim() ||
            !formData.houseName.trim() ||
            !formData.street.trim() ||
            !formData.city.trim() ||
            !formData.district.trim() ||
            !formData.state.trim() ||
            !formData.pincode.trim() ||
            !formData.password ||
            !formData.cPassword
        ) {

            toast.warning("Please fill all the fields")
            return

        }

        // Check password matching
        if (formData.password !== formData.cPassword) {

            toast.warning("Passwords do not match")
            return

        }

        // Check terms and conditions
        if (!formData.agreeTerms) {

            toast.warning("Please accept the terms and conditions")
            return

        }

        try {

            setLoading(true)
            // Prepare registration data
            const reqBody = {

                name: formData.name,
                email: formData.email,
                phone: formData.phone,

                address: {

                    houseName: formData.houseName,
                    street: formData.street,

                    // Keep addressLine for compatibility with existing address usage
                    addressLine: `${formData.houseName}, ${formData.street}`,

                    city: formData.city,
                    district: formData.district,
                    state: formData.state,
                    pincode: formData.pincode

                },

                password: formData.password

            }


            // Call Household Registration API
            const result = await registerAPI(reqBody)

            // Registration successful
            if (result.status === 201) {

                toast.success("Registration successful!")
                setTimeout(() => {

                    navigate('/login')

                }, 1500)

            }

        }
        catch (error) {

            console.log(error)
            if (error.response) {

                toast.error(error.response.data?.message || error.response.data || "Registration failed")

            }
            else {

                toast.error("Unable to connect to the server")

            }

        }
        finally {

            setLoading(false)

        }

    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">

            {/* LEFT SIDE */}
            <div className="relative flex min-h-[400px] flex-col justify-start overflow-hidden bg-[#101E32] px-8 py-8 sm:px-12 lg:min-h-screen lg:px-16">

                {/* Decorative Background */}
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#167C78]/20 blur-3xl"></div>
                <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#72D6C0]/10 blur-3xl"></div>

                {/* Logo */}
                <Link to="/" className="relative z-10 flex w-fit items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#167C78] text-2xl text-white">
                        <FaRecycle />
                    </span>
                    <span className="text-2xl font-bold text-white">
                        Civycle<span className="text-[#72D6C0]">.</span>
                    </span>
                </Link>

                {/* Registration Illustration */}
                <div className="relative mt-25 mb-0 max-w-xl self-center">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#72D6C0]/30 bg-[#72D6C0]/10 px-4 py-2 text-xs font-semibold text-[#72D6C0]">
                        <FaLeaf />
                        Join a Greener Community
                    </div>

                    <div className="relative w-full max-w-[620px] overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-2 shadow-2xl">

                        <img
                            src="/Images/register-illustration.jpg"
                            alt="Family participating in responsible waste management"
                            className="aspect-[4/3] w-full rounded-[22px] object-cover"
                        />

                        {/* Image Caption */}
                        <div className="absolute inset-x-2 bottom-2 rounded-b-[22px] bg-gradient-to-t from-[#101E32] via-[#101E32]/70 to-transparent px-6 pb-6 pt-16">

                            <h3 className="text-xl font-bold text-white">
                                Be Part of the Change.
                            </h3>

                            <p className="mt-2 text-sm text-slate-200">
                                A cleaner community starts with you.
                            </p>

                        </div>

                    </div>

                </div>

                {/* Footer */}
                <div className="relative z-10 mt-110 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-slate-400">

                    <span>© 2026 Civycle</span>

                    <span className="flex items-center gap-2 text-[#72D6C0]">
                        <FaLeaf />
                        A greener future
                    </span>
                </div>

            </div>


            {/* RIGHT SIDE */}
            <div className="flex min-h-screen items-center justify-center bg-[#F5F7F4] px-6 py-12 sm:px-10 lg:px-16">

                <div className="w-full max-w-[600px]">

                    {/* Back to Website */}
                    <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#167C78]">
                        <FaArrowLeft />
                        Back to website
                    </Link>

                    {/* Heading */}
                    <div className="mb-8">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#167C78]">
                            Join the Community
                        </p>

                        <h1 className="text-3xl font-bold text-[#101E32] sm:text-4xl">
                            Create your Civycle account
                        </h1>

                        <p className="mt-3 text-sm leading-7 text-slate-500">
                            Register your household and become part of a cleaner,
                            more responsible community.
                        </p>
                    </div>


                    {/* Registration Form */}
                    <form className="space-y-5" onSubmit={handleRegister}>

                        {/* Full Name */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                Full Name
                            </label>

                            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#167C78]">
                                <FaUser className="text-slate-400" />

                                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your full name" className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-slate-400" />
                            </div>
                        </div>


                        {/* Email and Phone */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                    Email Address
                                </label>

                                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#167C78]">
                                    <FaEnvelope className="text-slate-400" />

                                    <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email address" className="w-full min-w-0 bg-transparent py-4 text-sm outline-none placeholder:text-slate-400" />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                    Phone Number
                                </label>

                                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#167C78]">
                                    <FaPhone className="text-slate-400" />

                                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone number" className="w-full min-w-0 bg-transparent py-4 text-sm outline-none placeholder:text-slate-400" />
                                </div>
                            </div>

                        </div>


                        {/* Household Address */}
                        <div className="space-y-5">

                            {/* House Name and Street */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                {/* House / Building Name */}
                                <div>

                                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                        House / Building Name
                                    </label>

                                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#167C78]">

                                        <FaMapMarkerAlt className="text-slate-400" />

                                        <input
                                            type="text"
                                            name="houseName"
                                            value={formData.houseName}
                                            onChange={handleChange}
                                            placeholder="Enter house or building name"
                                            className="w-full min-w-0 bg-transparent py-4 text-sm outline-none placeholder:text-slate-400"
                                        />

                                    </div>

                                </div>

                                {/* Street / Locality */}
                                <div>

                                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                        Street / Locality
                                    </label>

                                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#167C78]">

                                        <FaMapMarkerAlt className="text-slate-400" />

                                        <input
                                            type="text"
                                            name="street"
                                            value={formData.street}
                                            onChange={handleChange}
                                            placeholder="Enter street or locality"
                                            className="w-full min-w-0 bg-transparent py-4 text-sm outline-none placeholder:text-slate-400"
                                        />

                                    </div>

                                </div>

                            </div>

                            {/* City and District */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div>

                                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                        City
                                    </label>

                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        placeholder="Enter city"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm outline-none focus:border-[#167C78]"
                                    />

                                </div>

                                <div>

                                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                        District
                                    </label>

                                    <input
                                        type="text"
                                        name="district"
                                        value={formData.district}
                                        onChange={handleChange}
                                        placeholder="Enter district"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm outline-none focus:border-[#167C78]"
                                    />

                                </div>

                            </div>

                            {/* State and Pincode */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div>

                                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                        State
                                    </label>

                                    <input
                                        type="text"
                                        name="state"
                                        value={formData.state}
                                        onChange={handleChange}
                                        placeholder="Enter state"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm outline-none focus:border-[#167C78]"
                                    />

                                </div>

                                <div>

                                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                        Pincode
                                    </label>

                                    <input
                                        type="text"
                                        name="pincode"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                        placeholder="Enter pincode"
                                        maxLength="6"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm outline-none focus:border-[#167C78]"
                                    />

                                </div>

                            </div>

                        </div>

                        {/* Password and Confirm Password */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                    Password
                                </label>

                                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#167C78]">
                                    <FaLock className="text-slate-400" />

                                    <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Create password" className="w-full min-w-0 bg-transparent py-4 text-sm outline-none placeholder:text-slate-400" />

                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-xs font-semibold text-[#167C78]">
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                    Confirm Password
                                </label>

                                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-[#167C78]">
                                    <FaLock className="text-slate-400" />

                                    <input type={showConfirmPassword ? 'text' : 'password'} name="cPassword" value={formData.cPassword} onChange={handleChange} placeholder="Confirm password" className="w-full min-w-0 bg-transparent py-4 text-sm outline-none placeholder:text-slate-400" />

                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="text-xs font-semibold text-[#167C78]">
                                        {showConfirmPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>

                        </div>


                        {/* Terms */}
                        <div className="flex items-start gap-3">

                            <input type="checkbox" id="terms" name="agreeTerms" checked={formData.agreeTerms} onChange={handleChange} className="mt-1 accent-[#167C78]" />

                            <label htmlFor="terms" className="text-sm leading-6 text-slate-500">
                                I agree to the Civycle terms and privacy policy.
                            </label>
                        </div>


                        {/* Create Account */}
                        <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#167C78] py-4 font-bold text-white shadow-lg shadow-[#167C78]/15 transition duration-300 hover:-translate-y-1 hover:bg-[#126963]">
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>

                    </form>


                    {/* Login Link */}
                    <p className="mt-7 text-center text-sm text-slate-500">
                        Already have an account?{' '}
                        <Link to="/login" className="font-bold text-[#167C78] hover:underline">
                            Sign in
                        </Link>
                    </p>


                    {/* Security Note */}
                    <div className="mt-9 border-t border-slate-200 pt-6 text-center text-sm text-slate-400">
                        <span className="flex items-center justify-center gap-2">
                            <FaLock className="text-[#167C78]" />
                            Secure access to the Civycle platform
                        </span>
                    </div>

                </div>

            </div>

            {/* toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />

        </div>
    )
}

export default Register
