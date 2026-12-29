import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    FaRecycle,
    FaLeaf,
    FaArrowLeft,
    FaEye,
    FaEyeSlash,
    FaEnvelope,
    FaLock,
    FaShieldAlt
} from 'react-icons/fa'
import { loginAPI } from '../../Services/allAPI'
import { toast, ToastContainer } from 'react-toastify'



function Login() {

    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [rememberMe, setRememberMe] = useState(false)

    // Store login form values
    const [loginData, setLoginData] = useState({ email: '', password: '' })
    // Loading state
    const [loading, setLoading] = useState(false)

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target
        setLoginData({ ...loginData, [name]: value })
    }


    //handle login
    const handleLogin = async (e) => {

        e.preventDefault()

        if (!loginData.email || !loginData.password) {

            toast.warning("Please enter email and password")
            return

        }

        try {

            setLoading(true)

            const result = await loginAPI(loginData)

            if (result.status === 200) {

                const user = result.data.user
                const token = result.data.token

                // Dashboard paths based on user role
                const dashboardPaths = {
                    admin: '/admin/dashboard',
                    household: '/household/dashboard',
                    collector: '/collector/dashboard',
                    partner: '/partner/dashboard'
                }

                // Identify the user's dashboard
                const destination = dashboardPaths[user?.role]

                // Check whether the account has a valid role
                if (!destination) {

                    toast.error("Unable to identify your account role")
                    return

                }

                // Clear previously stored login details
                sessionStorage.removeItem('token')
                sessionStorage.removeItem('user')

                localStorage.removeItem('token')
                localStorage.removeItem('user')

                // Store login details based on Remember Me
                const storage = rememberMe ? localStorage : sessionStorage

                storage.setItem('token', token)
                storage.setItem('user', JSON.stringify(user))

                toast.success("Login successful!")

                // Navigate to the appropriate dashboard
                setTimeout(() => {

                    navigate(destination)

                }, 1500)

            }

        }
        catch (error) {

            console.log(error)
            toast.error(error.response?.data?.message || error.response?.data || "Login failed. Please try again.")

        }
        finally {

            setLoading(false)

        }

    }


    return (
        <div className="min-h-screen bg-[#F5F7F4] lg:grid lg:grid-cols-2">

            {/* Left Branding Section */}
            <section className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-[#101E32] px-6 py-8 sm:px-12 lg:min-h-screen lg:px-16 lg:py-12">

                {/* Background Decorations */}
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#167C78]/20 blur-3xl"></div>

                <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#72D6C0]/10 blur-3xl"></div>

                {/* Logo */}
                <Link to="/" className="relative inline-flex w-fit items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#167C78] text-xl text-white">
                        <FaRecycle />
                    </div>

                    <span className="text-2xl font-bold text-white">
                        Civycle<span className="text-[#72D6C0]">.</span>
                    </span>

                </Link>

                {/* Illustration Section */}
                <div className="relative my-4 max-w-xl self-center">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#72D6C0]/30 bg-[#72D6C0]/10 px-4 py-2 text-xs font-semibold text-[#72D6C0]">
                        <FaLeaf />
                        Responsible Waste Management
                    </div>

                    {/* Image Frame */}
                    <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-2 shadow-2xl shadow-black/20">

                        <img
                            src="/Images/login-illustration.png"
                            alt="Civycle waste management illustration"
                            className="h-[300px] w-full rounded-2xl object-cover sm:h-[400px] lg:h-[480px]"
                        />

                        {/* Image Overlay */}
                        <div className="absolute bottom-2 left-2 right-2 rounded-b-2xl bg-gradient-to-t from-[#101E32]/95 via-[#101E32]/60 to-transparent px-6 pb-6 pt-16">

                            <p className="text-lg font-bold text-white sm:text-xl">
                                Collect. Recover. Renew.
                            </p>

                            <p className="mt-1 text-xs text-slate-200">
                                Building a cleaner and more sustainable community.
                            </p>

                        </div>

                    </div>

                </div>

                {/* Bottom Text */}
                <div className="relative flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">

                    <span>© 2026 Civycle</span>

                    <span className="flex items-center gap-2 text-[#72D6C0]">
                        <FaLeaf />
                        A greener future
                    </span>

                </div>

            </section>


            {/* Right Login Section */}
            <section className="flex min-h-screen items-center justify-center px-6 py-16 sm:px-12 lg:px-16">

                <div className="w-full max-w-md">

                    {/* Back to Website */}
                    <Link to="/" className="mb-12 inline-flex items-center gap-2 text-sm font-medium text-[#64748B] transition hover:text-[#167C78]">
                        <FaArrowLeft />
                        Back to website
                    </Link>

                    {/* Form Heading */}
                    <div className="mb-9">

                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#167C78]">
                            Welcome Back
                        </p>

                        <h2 className="text-3xl font-bold text-[#101E32] sm:text-4xl">
                            Sign in to Civycle
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-[#64748B]">
                            Access your account and continue making
                            a difference in your community.
                        </p>

                    </div>


                    {/* Login Form */}
                    <form onSubmit={handleLogin} className="space-y-6">

                        {/* Email */}
                        <div>

                            <label className="mb-2 block text-sm font-semibold text-[#172536]">
                                Email Address
                            </label>

                            <div className="relative">

                                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />

                                <input type="email" name="email" value={loginData.email} onChange={handleChange} placeholder="Enter your email address" required className="w-full rounded-xl border border-[#DCE5DF] bg-white py-4 pl-12 pr-4 text-sm text-[#101E32] outline-none transition placeholder:text-[#94A3B8] focus:border-[#167C78] focus:ring-4 focus:ring-[#167C78]/10" />

                            </div>

                        </div>


                        {/* Password */}
                        <div>

                            <div className="mb-2 flex items-center justify-between">

                                <label className="block text-sm font-semibold text-[#172536]">
                                    Password
                                </label>

                                <span className="cursor-pointer text-xs font-semibold text-[#167C78] hover:text-[#101E32]">
                                    Forgot password?
                                </span>

                            </div>

                            <div className="relative">

                                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />

                                <input type={showPassword ? 'text' : 'password'} name="password" value={loginData.password} onChange={handleChange} placeholder="Enter your password" required className="w-full rounded-xl border border-[#DCE5DF] bg-white py-4 pl-12 pr-12 text-sm text-[#101E32] outline-none transition placeholder:text-[#94A3B8] focus:border-[#167C78] focus:ring-4 focus:ring-[#167C78]/10" />

                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] transition hover:text-[#167C78]">
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>

                            </div>

                        </div>


                        {/* Remember Me */}
                        <div className="flex items-center gap-2">

                            <input type="checkbox" id="remember" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 accent-[#167C78]" />

                            <label htmlFor="remember" className="text-sm text-[#64748B]">
                                Remember me
                            </label>

                        </div>


                        {/* Sign In Button */}
                        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#167C78] py-4 font-bold text-white shadow-lg shadow-[#167C78]/15 transition duration-300 hover:-translate-y-1 hover:bg-[#126963]">
                            {loading ? "Signing In.." : "Sign In"}
                        </button>

                    </form>


                    {/* Registration Link */}
                    <div className="mt-5 text-center">

                        <p className="text-sm text-[#64748B]">
                            Don't have an account?{' '}

                            <Link to="/register" className="font-bold text-[#167C78] transition hover:text-[#101E32]">
                                Create an account
                            </Link>
                        </p>

                    </div>


                    {/* Security Note */}
                    <div className="mt-5 flex items-center justify-center gap-2 border-t border-[#E2EAE4] pt-6 text-xs text-[#94A3B8]">

                        <FaShieldAlt className="text-[#167C78]" />

                        Secure access to the Civycle platform

                    </div>

                </div>

            </section>

            {/* toastify */}
            <ToastContainer position="top-right" autoClose={2000} theme="colored" />


        </div>
    )
}

export default Login
