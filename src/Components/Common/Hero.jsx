
import React from 'react'
import { Link } from 'react-router-dom'
import { FaRecycle, FaArrowRight, FaLeaf, FaTruck, FaUsers } from 'react-icons/fa'


function Hero() {

    return (
        <section className="overflow-hidden bg-[#101E32]">

            <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-19">

                {/* Left Content */}
                <div>

                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#72D6C0]/30 bg-[#167C78]/20 px-4 py-2 text-sm font-medium text-[#72D6C0]">
                        <FaLeaf />
                        Smart Waste Management Platform
                    </div>

                    <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                        A Cleaner Community
                        <span className="block text-[#72D6C0]">
                            Starts With You.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
                        Manage waste responsibly, schedule collections easily and
                        contribute to a sustainable future with Civycle.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">

                        <Link to="/register" className="flex items-center gap-3 rounded-xl bg-[#167C78] px-6 py-4 font-semibold text-white transition hover:bg-[#72D6C0] hover:text-[#101E32]">
                            Get Started
                            <FaArrowRight />
                        </Link>

                        <Link to="/guidelines" className="rounded-xl border border-slate-500 px-6 py-4 font-semibold text-white transition hover:border-[#72D6C0] hover:text-[#72D6C0]">
                            Explore Services
                        </Link>

                    </div>

                    {/* Small Highlights */}
                    <div className="mt-12 flex flex-wrap gap-8">

                        <div className="flex items-center gap-3">
                            <FaUsers className="text-2xl text-[#72D6C0]" />
                            <div>
                                <h3 className="font-semibold text-white">Community</h3>
                                <p className="text-xs text-slate-400">Driven platform</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <FaTruck className="text-2xl text-[#72D6C0]" />
                            <div>
                                <h3 className="font-semibold text-white">Easy Pickup</h3>
                                <p className="text-xs text-slate-400">Simple scheduling</p>
                            </div>
                        </div>

                    </div>

                </div>


                {/* Right Visual */}
                <div className="relative mx-auto w-full max-w-[560px] md:ml-auto">

                    <div className="absolute -right-8 -top-8 h-56 w-56 rounded-full bg-[#167C78]/30 blur-3xl"></div>

                    <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-[#167C78] to-[#101E32] p-6 shadow-2xl sm:p-7">

                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#D0F5EA]">
                                    A smarter way forward
                                </p>
                                <h2 className="mt-2 text-2xl font-bold text-white">
                                    Collect. Recover. Renew.
                                </h2>
                            </div>

                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#72D6C0] text-[#101E32]">
                                <FaRecycle size={30} />
                            </div>
                        </div>

                        <div className="my-10 flex items-center justify-center">

                            <div className="flex h-48 w-48 items-center justify-center rounded-full border-2 border-dashed border-[#72D6C0]/60 bg-white/5">

                                <div className="flex h-36 w-36 items-center justify-center rounded-full bg-[#72D6C0]/20">
                                    <FaRecycle className="text-7xl text-[#72D6C0]" />
                                </div>

                            </div>

                        </div>

                        <div className="grid grid-cols-3 gap-3">

                            <div className="rounded-xl bg-white/10 p-3 text-center">
                                <p className="text-lg font-bold text-white">01</p>
                                <p className="mt-1 text-xs text-[#D0F5EA]">Collect</p>
                            </div>

                            <div className="rounded-xl bg-white/10 p-3 text-center">
                                <p className="text-lg font-bold text-white">02</p>
                                <p className="mt-1 text-xs text-[#D0F5EA]">Recycle</p>
                            </div>

                            <div className="rounded-xl bg-white/10 p-3 text-center">
                                <p className="text-lg font-bold text-white">03</p>
                                <p className="mt-1 text-xs text-[#D0F5EA]">Renew</p>
                            </div>

                        </div>

                        <p className="mt-6 text-center text-sm text-[#D0F5EA]">
                            Connecting communities for a cleaner tomorrow.
                        </p>

                    </div>

                </div>

            </div>

        </section>
    )
}

export default Hero
