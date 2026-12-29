import React from 'react'
import { Link } from 'react-router-dom'
import { FaRecycle, FaLeaf, FaArrowRight } from 'react-icons/fa'

function Footer() {

    const currentYear = new Date().getFullYear()

    return (
        <footer className="relative overflow-hidden bg-[#101E32] text-white">

            {/* Decorative Background */}
            <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#167C78]/15 blur-3xl"></div>
            <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-[#72D6C0]/10 blur-3xl"></div>

            <div className="relative mx-auto w-full max-w-[1400px] px-6">

                {/* Main Footer Content */}
                <div className="grid gap-12 border-b border-white/10 py-16 md:grid-cols-2 lg:grid-cols-4">

                    {/* Brand Information */}
                    <div className="lg:col-span-1">

                        <Link to="/" className="mb-5 inline-flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#167C78] text-xl text-white">
                                <FaRecycle />
                            </div>

                            <span className="text-2xl font-bold tracking-tight">
                                Civycle<span className="text-[#72D6C0]">.</span>
                            </span>
                        </Link>

                        <p className="max-w-xs text-sm leading-7 text-slate-400">
                            An integrated platform for responsible waste
                            collection, e-waste recovery and sustainable
                            community management.
                        </p>

                        <div className="mt-6 flex items-center gap-2 text-sm font-medium text-[#72D6C0]">
                            <FaLeaf />
                            Together for a greener future
                        </div>

                    </div>

                    {/* Explore Links */}
                    <div>
                        <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">
                            Explore
                        </h3>

                        <ul className="space-y-4 text-sm text-slate-400">

                            <li><Link to="/" className="transition hover:text-[#72D6C0]">Home</Link></li>

                            <li><Link to="/about" className="transition hover:text-[#72D6C0]">About Civycle</Link></li>

                            <li><Link to="/guidelines" className="transition hover:text-[#72D6C0]">Waste Guidelines</Link></li>

                            <li><Link to="/recycling-process" className="transition hover:text-[#72D6C0]">Recycling Process</Link></li>

                        </ul>
                    </div>

                    {/* Our Services */}
                    <div>
                        <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">
                            Our Services
                        </h3>

                        <ul className="space-y-4 text-sm text-slate-400">

                            <li>Regular Waste Collection</li>
                            <li>E-Waste Disposal</li>
                            <li>Pickup Tracking</li>
                            <li>Rewards & Recognition</li>

                        </ul>
                    </div>

                    {/* Get Involved */}
                    <div>
                        <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">
                            Get Involved
                        </h3>

                        <p className="mb-6 text-sm leading-6 text-slate-400">
                            Be part of a cleaner community. Start managing
                            your waste responsibly with Civycle.
                        </p>

                        <Link to="/register" className="group inline-flex items-center gap-3 rounded-lg bg-[#72D6C0] px-5 py-3 text-sm font-bold text-[#101E32] transition duration-300 hover:bg-[#D7D58B]">
                            Join Civycle
                            <FaArrowRight className="transition duration-300 group-hover:translate-x-1" />
                        </Link>

                    </div>

                </div>

                {/* Footer Bottom */}
                <div className="flex flex-col items-center justify-between gap-4 py-6 text-center sm:flex-row sm:text-left">

                    <p className="text-xs text-slate-400">
                        © {currentYear} Civycle. All rights reserved.
                    </p>

                    <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <FaLeaf className="text-[#72D6C0]" />
                        Collect. Recover. Renew.
                    </p>

                </div>

            </div>

        </footer>
    )
}

export default Footer
