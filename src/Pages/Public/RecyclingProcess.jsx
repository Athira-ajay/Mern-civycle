import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../Components/Common/Navbar'
import Footer from '../../Components/Common/Footer'
import {
    FaHome,
    FaClipboardList,
    FaTruck,
    FaSearch,
    FaRecycle,
    FaArrowRight,
    FaBuilding,
    FaChartLine
} from 'react-icons/fa'



function RecyclingProcess() {

    const processSteps = [
        {
            number: '01',
            title: 'Household Segregation',
            description: 'Residents separate wet, dry, sanitary and special care waste at the source and prepare it for the appropriate collection channel.',
            icon: <FaHome />,
            tag: 'At home'
        },
        {
            number: '02',
            title: 'Pickup Scheduling',
            description: 'A household submits a pickup request through Civycle. The municipal team reviews the request and assigns an available collector.',
            icon: <FaClipboardList />,
            tag: 'Civycle platform'
        },
        {
            number: '03',
            title: 'Collection & Verification',
            description: 'The collector picks up the waste, records its category and weight, and updates the collection status.',
            icon: <FaTruck />,
            tag: 'Collection team'
        },
        {
            number: '04',
            title: 'Sorting & Handover',
            description: 'Collected materials are directed to suitable processing facilities or authorized partners according to their waste category.',
            icon: <FaSearch />,
            tag: 'Sorting and transfer'
        },
        {
            number: '05',
            title: 'Recovery & Reporting',
            description: 'Recyclable materials are processed where suitable. Handover and recovery records help the municipality monitor outcomes.',
            icon: <FaRecycle />,
            tag: 'Processing partners'
        }
    ]

    const partnerResponsibilities = [
        'Receive materials through the designated handover process.',
        'Verify the waste category and recorded quantity.',
        'Record accepted materials and any rejected items.',
        'Document processing and recovered material information.',
        'Share relevant records with the municipal administration.'
    ]

    return (
        <>
            <Navbar />

            <main>

                {/* Hero Section */}
                <section className="relative overflow-hidden bg-[#101E32] py-28 sm:py-29">

                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#167C78]/20 blur-3xl"></div>
                    <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#72D6C0]/10 blur-3xl"></div>

                    <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-52 px-6 lg:grid-cols-2">

                        <div>

                            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#72D6C0]/30 bg-[#72D6C0]/10 px-4 py-2 text-sm font-medium text-[#72D6C0]">
                                <FaRecycle />
                                From Collection to Recovery
                            </p>

                            <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                                Every step
                                <span className="block text-[#72D6C0]">
                                    moves us forward.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300">
                                Responsible waste management doesn't end at
                                collection. Discover how Civycle connects
                                households, municipal teams, collectors and
                                authorized recycling partners to coordinate
                                waste recovery.
                            </p>

                            <Link to="/guidelines" className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#72D6C0] px-6 py-3.5 font-bold text-[#101E32] transition hover:bg-[#D7D58B]">
                                Review Waste Guidelines
                                <FaArrowRight />
                            </Link>

                        </div>

                        {/* Hero Visual */}
                        <img
                            width={'800px'}
                            src="/Images/recycling-image.png"
                            alt="Civycle waste recycle illustration"
                        />

                    </div>
                </section>


                {/* Process Journey */}
                <section className="bg-[#F5F7F4] py-24">

                    <div className="mx-auto w-full max-w-[1400px] px-6">

                        <div className="mx-auto mb-16 max-w-3xl text-center">

                            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#167C78]">
                                The Journey of Waste
                            </p>

                            <h2 className="text-3xl font-bold leading-tight text-[#101E32] md:text-5xl">
                                From your doorstep to responsible recovery.
                            </h2>

                            <p className="mt-5 text-base leading-7 text-[#64748B]">
                                Each stage has a role to play. Civycle helps
                                coordinate the journey and maintain records
                                from pickup through handover and processing.
                            </p>

                        </div>

                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">

                            {processSteps.map((step, index) => (

                                <div key={step.number} className="relative rounded-2xl border border-[#E1E9E3] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg">

                                    <div className="mb-7 flex items-center justify-between">

                                        <span className="text-sm font-bold text-[#72BFAE]">
                                            {step.number}
                                        </span>

                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DDF2E9] text-xl text-[#167C78]">
                                            {step.icon}
                                        </div>

                                    </div>

                                    <h3 className="text-lg font-bold text-[#101E32]">
                                        {step.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-[#64748B]">
                                        {step.description}
                                    </p>

                                    <div className="mt-6 border-t border-[#E8EEE9] pt-4">
                                        <span className="rounded-full bg-[#EDF5F0] px-3 py-2 text-xs font-semibold text-[#167C78]">
                                            {step.tag}
                                        </span>
                                    </div>

                                    {index !== processSteps.length - 1 && (
                                        <div className="absolute -right-4 top-10 z-10 hidden h-8 w-8 items-center justify-center rounded-full border border-[#DCE5DF] bg-white text-sm text-[#167C78] xl:flex">
                                            <FaArrowRight />
                                        </div>
                                    )}

                                </div>

                            ))}

                        </div>

                    </div>
                </section>


                {/* Recycling Partner Section */}
                <section className="bg-[#EAF5F0] py-24">

                    <div className="mx-auto grid w-full max-w-[1400px] items-center gap-14 px-6 lg:grid-cols-2">

                        <div>

                            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#167C78]/20 bg-white px-4 py-2 text-sm font-medium text-[#167C78]">
                                <FaBuilding />
                                Working Together
                            </p>

                            <h2 className="text-3xl font-bold leading-tight text-[#101E32] md:text-5xl">
                                Recovery needs
                                <span className="block text-[#167C78]">
                                    the right partners.
                                </span>
                            </h2>

                            <p className="mt-6 text-base leading-8 text-[#64748B]">
                                Authorized recycling partners play an important role
                                in receiving eligible materials and recording what
                                happens after collection. Their records help Civycle
                                maintain a clearer picture of waste recovery.
                            </p>

                            <div className="mt-9 flex items-center gap-4">

                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#167C78] text-2xl text-white">
                                    <FaChartLine />
                                </div>

                                <div>
                                    <h3 className="font-bold text-[#101E32]">
                                        Traceable recovery records
                                    </h3>

                                    <p className="mt-1 text-sm leading-6 text-[#64748B]">
                                        Record handovers, accepted quantities
                                        and processing information.
                                    </p>
                                </div>

                            </div>

                        </div>

                        <div className="rounded-3xl border border-[#DCEAE2] bg-white p-7 shadow-sm sm:p-10">

                            <p className="mb-8 text-sm font-bold uppercase tracking-widest text-[#167C78]">
                                Partner Responsibilities
                            </p>

                            <div className="space-y-6">

                                {partnerResponsibilities.map((item, index) => (

                                    <div key={item} className="flex gap-4">

                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DDF2E9] text-xs font-bold text-[#167C78]">
                                            {index + 1}
                                        </span>

                                        <p className="pt-1 text-sm leading-6 text-[#475569]">
                                            {item}
                                        </p>

                                    </div>

                                ))}

                            </div>

                        </div>

                    </div>

                </section>


                

            </main>

            <Footer />
        </>
    )
}

export default RecyclingProcess
