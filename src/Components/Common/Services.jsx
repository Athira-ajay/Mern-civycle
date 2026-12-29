import React from 'react'
import { Link } from 'react-router-dom'
import {
    FaRecycle,
    FaTrashAlt,
    FaLaptop,
    FaTruck,
    FaArrowRight
} from 'react-icons/fa'



function Services() {


    return (
        <section className="bg-white py-24">

            <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 grid gap-12 lg:grid-cols-12">

                {/* Left Feature Section */}
                <div className="relative overflow-hidden rounded-3xl bg-[#EBF3F5] p-8 text-white sm:p-10 lg:col-span-5">

                    <span className="inline-block rounded-full border border-[#101E32]/30 bg-[#DCEAE9]/20 px-4 py-2 text-xs font-bold tracking-wider text-[#0F766E]">
                        CIVYCLE SERVICES
                    </span>

                    <h2 className="mt-10 text-3xl font-bold leading-tight sm:text-4xl text-[#101E32]">
                        Waste Management,
                        <span className="block text-[#0F766E]">
                            Made More Connected.
                        </span>
                    </h2>

                    <p className="mt-6 max-w-md leading-7 text-[#475569]">
                        From everyday household waste to responsible electronic
                        disposal, Civycle brings essential waste management
                        services together in one platform.
                    </p>

                    <Link to="/guidelines"className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#0F766E] px-5 py-3 font-semibold text-[#FFFFFF] transition">
                        Explore Guidelines
                        <FaArrowRight />
                    </Link>

                    <div className="mt-16 flex items-center justify-between border-t border-[#CBD5E1] pt-6">

                        <div>
                            <p className="text-sm font-semibold text-[#101E32]">
                                One platform
                            </p>
                            <p className="mt-1 text-xs text-[#475569]">
                                Multiple waste solutions
                            </p>
                        </div>

                        <FaRecycle className="text-5xl text-[#13795B]/70" />

                    </div>

                </div>


                {/* Right Services Section */}
                <div className="lg:col-span-7">

                    <div className="mb-8">

                        <p className="text-sm font-bold uppercase tracking-[3px] text-[#167C78]">
                            What We Offer
                        </p>

                        <h3 className="mt-3 text-3xl font-bold text-[#101E32] sm:text-4xl">
                            Everything you need,
                            <span className="text-[#167C78]"> in one place.</span>
                        </h3>

                    </div>


                    {/* Service 1 */}
                    <div className="group flex gap-5 border-b border-slate-200 py-7">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E2F2EC] text-[#167C78] transition group-hover:bg-[#167C78] group-hover:text-white">
                            <FaTrashAlt size={18} />
                        </div>

                        <div>
                            <h4 className="text-xl font-bold text-[#101E32]">
                                Regular Waste Collection
                            </h4>

                            <p className="mt-2 text-sm max-w-lg leading-7 text-slate-600">
                                Schedule household waste pickups by choosing your
                                waste category, preferred date and collection window.
                            </p>

                            <p className="mt-3 text-xs font-semibold tracking-wide text-[#167C78]">
                                HOUSEHOLD COLLECTION
                            </p>
                        </div>

                    </div>


                    {/* Service 2 */}
                    <div className="group flex gap-5 border-b border-slate-200 py-7">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F1F0D9] text-[#167C78] transition group-hover:bg-[#167C78] group-hover:text-white">
                            <FaLaptop size={18} />
                        </div>

                        <div>
                            <h4 className="text-xl font-bold text-[#101E32]">
                                E-Waste Disposal
                            </h4>

                            <p className="mt-2 text-sm max-w-lg leading-7 text-slate-600">
                                Request specialized collection for discarded
                                electronic devices through authorized recycling partners.
                            </p>

                            <p className="mt-3 text-xs font-semibold tracking-wide text-[#167C78]">
                                RESPONSIBLE E-WASTE HANDLING
                            </p>
                        </div>

                    </div>


                    {/* Service 3 */}
                    <div className="group flex gap-5 border-b border-slate-200 py-7">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E5EDF5] text-[#167C78] transition group-hover:bg-[#167C78] group-hover:text-white">
                            <FaTruck size={18} />
                        </div>

                        <div>
                            <h4 className="text-xl font-bold text-[#101E32]">
                                Pickup Tracking
                            </h4>

                            <p className="mt-2 text-sm max-w-lg leading-7 text-slate-600">
                                Follow pickup progress through collection status
                                updates and stay informed about scheduled requests.
                            </p>

                            <p className="mt-3 text-xs font-semibold tracking-wide text-[#167C78]">
                                COLLECTION COORDINATION
                            </p>
                        </div>

                    </div>

                </div>

            </div>

        </section>
    )
}

export default Services
