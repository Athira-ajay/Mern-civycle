import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../Components/Common/Navbar'
import {
    FaSearch,
    FaTruck,
    FaLaptop,
    FaBuilding,
    FaUsers,
    FaPlus,
    FaArrowRight,
    FaQuestionCircle,
    FaHeadset
} from 'react-icons/fa'


function FAQ() {

    const faqCategories = [
        {
            title: 'General Questions',
            icon: <FaQuestionCircle />,
            questions: [
                {
                    question: 'What is Civycle?',
                    answer: 'Civycle is an integrated municipal waste management platform that connects households, waste collectors, municipal administrators and authorized recycling partners. It helps organize waste collection, e-waste recovery, recycling activities and reward management.'
                },
                {
                    question: 'Who can use the Civycle platform?',
                    answer: 'Civycle supports four types of users: households who request waste collection, municipal administrators who manage collection operations, waste collectors who handle assigned pickups, and authorized recycling partners who receive and process collected waste.'
                },
                {
                    question: 'What types of waste does Civycle support?',
                    answer: 'The platform supports regular household waste categories such as biodegradable, dry recyclable, non-recyclable, sanitary and domestic hazardous waste, along with a separate e-waste collection request process.'
                },
                {
                    question: 'Do I need an account to use Civycle?',
                    answer: 'Households need to register and log in to schedule pickups, submit e-waste requests, track collections and access their rewards. Other platform roles use their respective authorized accounts.'
                }
            ]
        },
        {
            title: 'Household & Waste Collection',
            icon: <FaUsers />,
            questions: [
                {
                    question: 'How can I schedule a regular waste pickup?',
                    answer: 'Register or log in to your household account, open the Schedule Pickup section, provide the required waste and collection details, and submit your request. The municipal administration reviews and assigns the collection request.'
                },
                {
                    question: 'Can I choose my preferred collection date and time?',
                    answer: 'You can provide your preferred collection date and available time window while submitting a request. The final collection schedule depends on administrative review and collector availability.'
                },
                {
                    question: 'How can I track my collection request?',
                    answer: 'Open the Track Collection section in your household dashboard to view the progress of your collection request and its recorded status updates.'
                },
                {
                    question: 'What happens if my collection request is not assigned?',
                    answer: 'Your request can be reviewed through the My Requests section. Collection assignment is managed by the municipal administration based on operational requirements and collector availability.'
                }
            ]
        },
        {
            title: 'E-Waste Collection',
            icon: <FaLaptop />,
            questions: [
                {
                    question: 'What is considered e-waste?',
                    answer: 'E-waste refers to discarded electrical and electronic equipment such as mobile phones, computers, laptops, chargers, cables, small appliances and other electronic devices.'
                },
                {
                    question: 'How can I request e-waste collection?',
                    answer: 'Log in to your household account and open the E-Waste Request section. Provide the device category, quantity, condition, collection address and preferred schedule details.'
                },
                {
                    question: 'Why should e-waste be collected separately?',
                    answer: 'Electronic devices may contain materials that require specialized handling and recovery. Separate collection helps ensure that e-waste is directed to appropriate authorized recycling facilities instead of being mixed with ordinary household waste.'
                },
                {
                    question: 'Can I track my e-waste collection?',
                    answer: 'Yes. You can review your submitted e-waste request and follow its collection progress through the relevant sections of your household dashboard.'
                }
            ]
        },
        {
            title: 'Waste Collectors',
            icon: <FaTruck />,
            questions: [
                {
                    question: 'How are pickup requests assigned to collectors?',
                    answer: 'Municipal administrators review household requests and assign them to collectors based on operational requirements, collection zones and scheduling considerations.'
                },
                {
                    question: 'What information must a collector record?',
                    answer: 'Collectors record relevant collection details, including collection status, waste category, collected weight and segregation quality, as applicable to the assigned request.'
                },
                {
                    question: 'Can collectors view their previous collections?',
                    answer: 'Yes. The Collection History section is designed to help collectors review their previously recorded collection activities.'
                }
            ]
        },
        {
            title: 'Recycling Partners',
            icon: <FaBuilding />,
            questions: [
                {
                    question: 'Who can register as a recycling partner?',
                    answer: 'Organizations and facilities involved in authorized waste recycling, treatment or material recovery can be considered as recycling partners, subject to the platform authorization and verification process.'
                },
                {
                    question: 'How does a recycling partner receive collected waste?',
                    answer: 'After waste is handed over, the recycling partner can review the incoming consignment details, inspect the received waste and record the receipt decision.'
                },
                {
                    question: 'Can recycling partners record recovered materials?',
                    answer: 'Yes. Recycling partners can maintain processing records and record the materials recovered from their processing activities, including relevant quantities and recovery details.'
                },
                {
                    question: 'What is the purpose of recycling certificates?',
                    answer: 'Recycling certificates are intended to document relevant recycling or material recovery activities and provide supporting records for completed processing operations.'
                }
            ]
        }
    ]


    return (

        <div className="bg-[#F5F7F4]">

            <Navbar />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-[#101E32] px-6 py-20 md:py-24">

                <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#167C78]/20 blur-3xl" />

                <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#72D6C0]/10 blur-3xl" />

                <div className="relative mx-auto max-w-[1400px] text-center">

                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#167C78] text-2xl text-white">
                        <FaQuestionCircle />
                    </div>

                    <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#72D6C0]">
                        Help & Support
                    </p>

                    <h1 className="text-3xl font-bold leading-tight text-white md:text-5xl">
                        Frequently Asked <span className="text-[#72D6C0]">Questions</span>
                    </h1>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                        Everything you need to know about Civycle, waste collection,
                        e-waste recovery, rewards and recycling operations.
                    </p>

                    {/* Search Design */}
                    <div className="mx-auto mt-9 max-w-xl">

                        <div className="flex items-center gap-3 rounded-xl bg-white p-2 shadow-lg">

                            <FaSearch className="ml-3 text-slate-400" />

                            <input
                                type="text"
                                placeholder="Search for a question..."
                                className="min-w-0 flex-1 border-none bg-transparent py-3 text-sm text-slate-700 outline-none"
                            />

                            <button type="button" className="rounded-lg bg-[#167C78] px-5 py-3 text-sm font-semibold text-white">
                                Search
                            </button>

                        </div>

                    </div>

                </div>

            </section>


            {/* FAQ Content */}
            <section className="px-6 py-16 md:py-20">

                <div className="mx-auto max-w-[1100px]">

                    {/* Section Heading */}
                    <div className="mb-10 text-center">

                        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#167C78]">
                            Find Your Answers
                        </p>

                        <h2 className="text-2xl font-bold text-[#101E32] md:text-3xl">
                            How Can We Help You?
                        </h2>

                        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">
                            Explore the questions below to understand how each part
                            of the Civycle platform works.
                        </p>

                    </div>


                    {/* Category Navigation */}
                    <div className="mb-12 flex flex-wrap justify-center gap-3">

                        {faqCategories.map((category, index) => (

                            <a key={index} href={`#faq-${index}`} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:border-[#167C78] hover:bg-[#EAF5F1] hover:text-[#167C78]">
                                <span className="text-[#167C78]">
                                    {category.icon}
                                </span>

                                {category.title}

                            </a>

                        ))}

                    </div>


                    {/* FAQ Categories */}
                    <div className="space-y-10">

                        {faqCategories.map((category, categoryIndex) => (

                            <div key={categoryIndex} id={`faq-${categoryIndex}`} className="scroll-mt-28">

                                {/* Category Heading */}
                                <div className="mb-5 flex items-center gap-3">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E3F3EF] text-lg text-[#167C78]">
                                        {category.icon}
                                    </div>

                                    <h3 className="text-lg font-bold text-[#101E32] md:text-xl">
                                        {category.title}
                                    </h3>

                                </div>


                                {/* Questions */}
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                                    {category.questions.map((item, questionIndex) => (

                                        <div key={questionIndex} className="border-b border-slate-100 px-5 py-5 last:border-b-0 md:px-7">

                                            <div className="flex items-start justify-between gap-4">

                                                <h4 className="text-sm font-semibold leading-6 text-slate-800 md:text-base">
                                                    {item.question}
                                                </h4>

                                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF5F1] text-sm text-[#167C78]">
                                                    <FaPlus />
                                                </div>

                                            </div>

                                            <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-500">
                                                {item.answer}
                                            </p>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </section>


            {/* Contact Support Section */}
            <section className="px-6 pb-20">

                <div className="mx-auto max-w-[1100px]">

                    <div className="relative overflow-hidden rounded-3xl bg-[#101E32] px-6 py-12 md:px-12">

                        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#167C78]/25 blur-3xl" />

                        <div className="relative flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">

                            <div className="max-w-xl">

                                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#167C78] text-xl text-white">
                                    <FaHeadset />
                                </div>

                                <h2 className="text-2xl font-bold text-white md:text-3xl">
                                    Still Have Questions?
                                </h2>

                                <p className="mt-3 text-sm leading-7 text-slate-300">
                                    Couldn't find the answer you were looking for?
                                    Get in touch with our team and we'll be happy to help.
                                </p>

                            </div>


                            <Link to="/contact" className="flex shrink-0 items-center gap-3 rounded-xl bg-[#72D6C0] px-6 py-4 font-semibold text-[#101E32] transition hover:bg-white">
                                Contact Us
                                <FaArrowRight />
                            </Link>

                        </div>

                    </div>

                </div>

            </section>

        </div>
    )
}

export default FAQ
