import React from 'react'
import {
    FaClipboardList,
    FaTruck,
    FaRecycle,
    FaArrowRight,
} from 'react-icons/fa'



function HowItWorks() {


    return (
        <section className="bg-[#F5F7F4] py-24">

            <div className="mx-auto w-full max-w-[1400px] px-6">

                {/* Section Heading */}
                <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">

                    <div>
                        <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#167C78]">
                            Simple Process · Meaningful Change
                        </p>

                        <h2 className="max-w-2xl text-3xl font-bold leading-tight text-[#101E32] sm:text-4xl lg:text-5xl">
                            A Better Waste Management Journey,
                            <span className="text-[#167C78]"> Made Simple.</span>
                        </h2>
                    </div>

                </div>

                {/* Process Flow */}
                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">

                    {/* Step 1 */}
                    <div className="rounded-2xl bg-[#E2F2EC] p-6 text-center">

                        <FaClipboardList className="mx-auto text-3xl text-[#167C78]" />

                        <p className="mt-4 text-sm font-bold tracking-wider text-[#167C78]">
                            STEP 01
                        </p>

                        <h3 className="mt-2 text-xl font-bold text-[#101E32]">
                            Request
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            Schedule your pickup
                        </p>

                    </div>


                    {/* Arrow 1 */}
                    <FaArrowRight className="hidden text-xl text-[#167C78] md:block" />


                    {/* Step 2 */}
                    <div className="rounded-2xl bg-[#E5E9F0] p-6 text-center">

                        <FaTruck className="mx-auto text-3xl text-[#167C78]" />

                        <p className="mt-4 text-sm font-bold tracking-wider text-[#167C78]">
                            STEP 02
                        </p>

                        <h3 className="mt-2 text-xl font-bold text-[#101E32]">
                            Collect
                        </h3>

                        <p className="mt-2 text-sm text-[#4B5563]">
                            Waste pickup
                        </p>

                    </div>


                    {/* Arrow 2 */}
                    <FaArrowRight className="hidden text-xl text-[#167C78] md:block" />


                    {/* Step 3 */}
                    <div className="rounded-2xl bg-[#F1F0D9] p-6 text-center">

                        <FaRecycle className="mx-auto text-3xl text-[#167C78]" />

                        <p className="mt-4 text-sm font-bold tracking-wider text-[#167C78]">
                            STEP 03
                        </p>

                        <h3 className="mt-2 text-xl font-bold text-[#101E32]">
                            Recover
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            Recycle and reuse
                        </p>

                    </div>

                </div>

            </div>

        </section>
    )
}

export default HowItWorks
