import React from 'react'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaLeaf } from 'react-icons/fa'

function CallToAction() {

    return (

        <section className="relative overflow-hidden bg-[#EDF5F0] py-24">

            {/* Decorative Background Elements */}
            <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#167C78]/10 blur-3xl"></div>
            <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#72D6C0]/20 blur-3xl"></div>

            <div className="relative mx-auto w-full max-w-[1400px] px-6">

                <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">

                    {/* CTA Content */}
                    <div className="max-w-3xl">

                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#167C78]/20 bg-[#167C78]/10 px-4 py-2 text-sm font-medium text-[#167C78]">
                            <FaLeaf />
                            Be Part of the Change
                        </div>

                        <h2 className="text-3xl font-bold leading-tight text-[#101E32] sm:text-4xl md:text-5xl">
                            Make your next pickup count.
                            <span className="block text-[#167C78]">
                                Every responsible action matters.
                            </span>
                        </h2>

                        <p className="mt-6 max-w-2xl text-base leading-7 text-[#64748B] sm:text-lg">
                            Join Civycle and make responsible waste management
                            part of your everyday routine. Together, we can
                            create cleaner and more sustainable communities.
                        </p>

                    </div>

                    {/* CTA Action */}
                    <div className="flex shrink-0 flex-col items-start gap-4">

                        <Link to="/register" className="group inline-flex items-center gap-4 rounded-xl bg-[#101E32] px-7 py-4 font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#167C78]">
                            Get Started
                            <FaArrowRight className="transition duration-300 group-hover:translate-x-1" />
                        </Link>

                        <p className="text-sm text-[#64748B]">
                            Small steps. Lasting impact.
                        </p>

                    </div>

                </div>

                {/* Bottom Decorative Line */}
                <div className="mt-16 h-px w-full bg-gradient-to-r from-transparent via-[#167C78]/30 to-transparent"></div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs font-medium uppercase tracking-widest text-[#64748B]">
                    <span>Choose responsible waste management</span>
                    <span className="text-[#167C78]">Together for a greener future</span>
                </div>

            </div>

        </section>
    )
}

export default CallToAction
