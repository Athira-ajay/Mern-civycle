import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../Components/Common/Navbar'
import Footer from '../../Components/Common/Footer'
import {
    FaLeaf,
    FaRecycle,
    FaTruck,
    FaLaptop,
    FaUsers,
    FaArrowRight,
    FaHouseUser,
    FaBuilding,
    FaHandshake,
    FaClipboardCheck
} from 'react-icons/fa'


function About() {

    const objectives = [
        {
            number: '01',
            title: 'Improve Waste Collection',
            description: 'Organize household waste pickup requests through a coordinated collection and assignment system.',
            icon: <FaTruck />
        },
        {
            number: '02',
            title: 'Promote Responsible Disposal',
            description: 'Encourage proper waste segregation and safe handling of electronic waste through authorized channels.',
            icon: <FaRecycle />
        },
        {
            number: '03',
            title: 'Strengthen Accountability',
            description: 'Maintain transparent collection records, status updates and recycling handover information.',
            icon: <FaClipboardCheck />
        },
        {
            number: '04',
            title: 'Encourage Community Participation',
            description: 'Motivate households to participate through engagement, awareness and reward-based recognition.',
            icon: <FaUsers />
        }
    ]

    const participants = [
        {
            icon: <FaHouseUser />,
            title: 'Households',
            description: 'Submit pickup requests, segregate waste and participate in responsible disposal.'
        },
        {
            icon: <FaBuilding />,
            title: 'Municipal Admin',
            description: 'Coordinate collection activities, manage users and monitor platform operations.'
        },
        {
            icon: <FaTruck />,
            title: 'Waste Collectors',
            description: 'Handle assigned pickups and update collection progress and recorded waste details.'
        },
        {
            icon: <FaHandshake />,
            title: 'Recycling Partners',
            description: 'Receive authorized waste handovers and record recycling and recovery information.'
        }
    ]

    return (
        <>
            <Navbar />

            <main>

                {/* About Hero */}
                <section className="relative overflow-hidden bg-[#101E32] py-24">

                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#167C78]/20 blur-3xl"></div>
                    <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#72D6C0]/10 blur-3xl"></div>

                    <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-64 px-6 lg:grid-cols-2">

                        <div>
                            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#72D6C0]/30 bg-[#72D6C0]/10 px-4 py-2 text-sm font-medium text-[#72D6C0]">
                                <FaLeaf />
                                Discover Civycle
                            </p>

                            <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                                Rethinking the way communities
                                <span className="block text-[#72D6C0]">
                                    manage waste.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300">
                                Our mission is to make responsible waste
                                management easier by connecting households,
                                municipal teams, waste collectors and authorized
                                recycling partners through one coordinated platform.
                            </p>

                            <div className="mt-9 flex flex-wrap gap-4">

                                <Link to="/guidelines" className="inline-flex items-center gap-3 rounded-xl bg-[#72D6C0] px-6 py-3.5 font-bold text-[#101E32] transition hover:bg-[#D7D58B]">
                                    Explore Guidelines
                                    <FaArrowRight />
                                </Link>

                                <Link to="/recycling-process" className="inline-flex items-center gap-3 rounded-xl border border-white/20 px-6 py-3.5 font-semibold text-white transition hover:border-[#72D6C0] hover:text-[#72D6C0]">
                                    Our Process
                                </Link>

                            </div>
                        </div>

                        {/* Hero Visual */}
                        <img width={'500px'} height={'250px'} src='/Images/about-image.png' alt='about waste segregation'/>

                    </div>
                </section>


                {/* Problem Statement */}
                <section className="bg-[#F5F7F4] py-24">

                    <div className="mx-auto w-full max-w-[1400px] px-6">

                        <div className="grid gap-12 lg:grid-cols-12">

                            <div className="lg:col-span-5">

                                <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#167C78]">
                                    The Challenge
                                </p>

                                <h2 className="text-3xl font-bold leading-tight text-[#101E32] md:text-5xl">
                                    Waste management needs more than collection.
                                </h2>

                                <p className="mt-6 text-base leading-8 text-[#64748B]">
                                    Managing waste responsibly involves
                                    coordination, segregation, proper disposal
                                    and continuous monitoring. Without an
                                    organized approach, important parts of
                                    this process can become difficult to manage.
                                </p>

                            </div>

                            <div className="space-y-5 lg:col-span-7">

                                <div className="flex gap-5 border-b border-[#DCE5DF] pb-6">
                                    <span className="text-3xl font-bold text-[#72BFAE]">01</span>
                                    <div>
                                        <h3 className="font-bold text-[#101E32]">
                                            Unorganized Collection
                                        </h3>
                                        <p className="mt-2 text-sm leading-7 text-[#64748B]">
                                            Coordinating household pickup requests
                                            and collection schedules can be challenging
                                            without a centralized system.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-5 border-b border-[#DCE5DF] pb-6">
                                    <span className="text-3xl font-bold text-[#72BFAE]">02</span>
                                    <div>
                                        <h3 className="font-bold text-[#101E32]">
                                            Improper Waste Segregation
                                        </h3>
                                        <p className="mt-2 text-sm leading-7 text-[#64748B]">
                                            Mixing different waste categories can
                                            complicate collection, treatment and
                                            recycling activities.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-5 border-b border-[#DCE5DF] pb-6">
                                    <span className="text-3xl font-bold text-[#72BFAE]">03</span>
                                    <div>
                                        <h3 className="font-bold text-[#101E32]">
                                            Unsafe E-Waste Disposal
                                        </h3>
                                        <p className="mt-2 text-sm leading-7 text-[#64748B]">
                                            Discarded electronic items require
                                            responsible handling and appropriate
                                            authorized recovery channels.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-5">
                                    <span className="text-3xl font-bold text-[#72BFAE]">04</span>
                                    <div>
                                        <h3 className="font-bold text-[#101E32]">
                                            Limited Process Visibility
                                        </h3>
                                        <p className="mt-2 text-sm leading-7 text-[#64748B]">
                                            Without proper records, monitoring
                                            collection progress and recycling
                                            outcomes becomes difficult.
                                        </p>
                                    </div>
                                </div>

                            </div>

                        </div>

                    </div>

                </section>


                {/* Objectives */}
                <section className="bg-[#EDF5F0] py-24">

                    <div className="mx-auto w-full max-w-[1400px] px-6">

                        {/* Section Heading */}
                        <div className="mx-auto mb-14 max-w-2xl text-center">

                            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#167C78]">
                                What We Aim to Achieve
                            </p>

                            <h2 className="text-3xl font-bold text-[#101E32] md:text-5xl">
                                Turning our purpose into action.
                            </h2>

                            <p className="mt-5 text-base leading-7 text-[#64748B]">
                                Civycle focuses on improving the way waste collection,
                                disposal and recovery activities are coordinated and monitored.
                            </p>

                        </div>

                        {/* Objectives */}
                        <div className="grid gap-5 lg:grid-cols-2">

                            {objectives.map((objective) => (

                                <div key={objective.number} className="flex gap-5 rounded-2xl border border-[#DCE5DF] bg-white p-7 transition">

                                    <span className="pt-1 text-sm font-bold text-[#167C78]">
                                        {objective.number}
                                    </span>

                                    <div className="flex-1">

                                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF2E9] text-lg text-[#167C78]">
                                            {objective.icon}
                                        </div>

                                        <h3 className="text-xl font-bold text-[#101E32]">
                                            {objective.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-7 text-[#64748B]">
                                            {objective.description}
                                        </p>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>

                </section>

            </main>

            <Footer />
        </>
    )
}

export default About
