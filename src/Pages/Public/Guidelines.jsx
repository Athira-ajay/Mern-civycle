import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../Components/Common/Navbar'
import Footer from '../../Components/Common/Footer'
import {
    FaLeaf,
    FaRecycle,
    FaBox,
    FaShieldAlt,
    FaLaptop,
    FaBatteryFull,
    FaCheckCircle,
    FaTimesCircle,
    FaArrowRight,
    FaLightbulb,
    FaExclamationTriangle
} from 'react-icons/fa'


function Guidelines() {

    const wasteCategories = [
        {
            number: '01',
            title: 'Wet Waste',
            subtitle: 'Biodegradable waste',
            description: 'Organic waste that can decompose naturally and may be processed through composting or bio-methanation.',
            examples: ['Fruit and vegetable peels', 'Leftover food', 'Eggshells', 'Flowers and garden waste'],
            icon: <FaLeaf />,
            color: 'bg-[#DDF2E9]',
            iconColor: 'text-[#167C78]'
        },
        {
            number: '02',
            title: 'Dry Waste',
            subtitle: 'Recyclable and non-biodegradable waste',
            description: 'Materials that should be kept clean and dry so they can be sorted for reuse, recycling or appropriate disposal.',
            examples: ['Paper and cardboard', 'Plastic containers', 'Glass bottles', 'Metal cans'],
            icon: <FaRecycle />,
            color: 'bg-[#E3EDF5]',
            iconColor: 'text-[#39769A]'
        },
        {
            number: '03',
            title: 'Sanitary Waste',
            subtitle: 'Personal hygiene waste',
            description: 'Used hygiene products that require careful wrapping and separate handling before collection.',
            examples: ['Used sanitary pads', 'Diapers', 'Tampons', 'Other used hygiene products'],
            icon: <FaShieldAlt />,
            color: 'bg-[#F5EBDD]',
            iconColor: 'text-[#B77B36]'
        },
        {
            number: '04',
            title: 'Special Care Waste',
            subtitle: 'Household hazardous waste',
            description: 'Items that may contain hazardous substances and must be kept separate from ordinary household waste.',
            examples: ['Used batteries', 'Expired medicines', 'Paint containers', 'Fluorescent and CFL bulbs'],
            icon: <FaBatteryFull />,
            color: 'bg-[#F0E8F4]',
            iconColor: 'text-[#86549A]'
        }
    ]

    const segregationSteps = [
        {
            number: '01',
            title: 'Identify the waste',
            description: 'Check whether the item is wet, dry, sanitary or special care waste.'
        },
        {
            number: '02',
            title: 'Separate at source',
            description: 'Keep different waste categories in separate, suitable containers.'
        },
        {
            number: '03',
            title: 'Prepare for collection',
            description: 'Keep dry recyclables clean, wrap sanitary waste securely and store special care waste separately.'
        },
        {
            number: '04',
            title: 'Hand over responsibly',
            description: 'Follow your local body’s collection schedule and use the designated collection channel for each category.'
        }
    ]

    const doList = [
        'Separate waste as soon as it is generated.',
        'Keep recyclable materials clean and dry.',
        'Wrap sanitary waste securely before handover.',
        'Store batteries and hazardous items separately.',
        'Follow your local collection schedule.'
    ]

    const dontList = [
        'Do not mix wet and dry waste.',
        'Do not put batteries or bulbs in ordinary waste.',
        'Do not burn plastic or other household waste.',
        'Do not pour chemicals or oils into drains.',
        'Do not leave e-waste in regular collection bins.'
    ]

    return (
        <>
            <Navbar />

            <main>

                {/* Guidelines Hero */}
                <section className="relative overflow-hidden bg-[#101E32] py-15 sm:py-30">

                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#167C78]/20 blur-3xl"></div>
                    <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#72D6C0]/10 blur-3xl"></div>

                    <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-60 px-6 lg:grid-cols-2">

                        <div>

                            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#72D6C0]/30 bg-[#72D6C0]/10 px-4 py-2 text-sm font-medium text-[#72D6C0]">
                                <FaLeaf />
                                Responsible Disposal Starts Here
                            </p>

                            <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                                Know your waste.
                                <span className="block text-[#72D6C0]">
                                    Sort it right.
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300">
                                Small segregation habits make waste collection
                                safer and recycling more effective. Learn how
                                to separate everyday waste and prepare it for
                                responsible handover.
                            </p>

                            <Link to="/recycling-process" className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#72D6C0] px-6 py-3.5 font-bold text-[#101E32] transition hover:bg-[#D7D58B]">
                                Understand the Process
                                <FaArrowRight />
                            </Link>

                        </div>

                        {/* Hero Visual */}
                        <img width={'450px'} height={'100px'} src='/Images/guidelines-image.png' alt='waste segregation'/>

                    </div>

                </section>

                {/* Waste Categories */}
                <section className="bg-[#F5F7F4] py-24">

                    <div className="mx-auto w-full max-w-[1400px] px-6">

                        <div className="mx-auto mb-14 max-w-3xl text-center">

                            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#167C78]">
                                Understand the Categories
                            </p>

                            <h2 className="text-3xl font-bold leading-tight text-[#101E32] md:text-5xl">
                                Every type of waste needs the right handling.
                            </h2>

                            <p className="mt-5 text-base leading-7 text-[#64748B]">
                                Start by identifying the waste you generate.
                                Keeping these categories separate helps ensure
                                safer collection and better recovery.
                            </p>

                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">

                            {wasteCategories.map((category) => (

                                <div key={category.number} className="rounded-2xl border border-[#E1E9E3] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg">

                                    <div className="flex items-start justify-between">

                                        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} ${category.iconColor} text-2xl`}>
                                            {category.icon}
                                        </div>

                                        <span className="text-sm font-bold text-[#72BFAE]">
                                            {category.number}
                                        </span>

                                    </div>

                                    <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[#167C78]">
                                        {category.subtitle}
                                    </p>

                                    <h3 className="mt-2 text-2xl font-bold text-[#101E32]">
                                        {category.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-[#64748B]">
                                        {category.description}
                                    </p>

                                    <div className="mt-6 border-t border-[#E8EEE9] pt-5">

                                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#101E32]">
                                            Common examples
                                        </p>

                                        <div className="flex flex-wrap gap-2">

                                            {category.examples.map((example) => (
                                                <span
                                                    key={example}
                                                    className="rounded-full bg-[#F1F5F2] px-3 py-2 text-xs font-medium text-[#526B66]"
                                                >
                                                    {example}
                                                </span>
                                            ))}

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                        <p className="mt-6 text-xs leading-6 text-[#64748B]">
                            Note: These are general household waste examples.
                            Follow the specific instructions and collection
                            arrangements issued by your local municipality.
                        </p>

                    </div>
                </section>


                {/* Segregation Guide */}
                <section className="bg-white py-24">

                    <div className="mx-auto grid w-full max-w-[1400px] gap-14 px-6 lg:grid-cols-12">

                        <div className="lg:col-span-5">

                            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#167C78]">
                                A Simple Household Routine
                            </p>

                            <h2 className="text-3xl font-bold leading-tight text-[#101E32] md:text-5xl">
                                Segregation made simple.
                            </h2>

                            <p className="mt-6 text-base leading-8 text-[#64748B]">
                                You don't need a complicated system to begin.
                                A few consistent steps at home can make a
                                meaningful difference to the way waste is
                                collected and processed.
                            </p>

                            <div className="mt-8 rounded-2xl bg-[#DDF2E9] p-6">

                                <div className="flex items-center gap-3 text-[#167C78]">
                                    <FaLightbulb className="text-xl" />
                                    <h3 className="font-bold">
                                        Remember this
                                    </h3>
                                </div>

                                <p className="mt-3 text-sm leading-7 text-[#526B66]">
                                    Keep different waste streams separate
                                    from the moment they are generated.
                                    Avoid mixing them later.
                                </p>

                            </div>

                        </div>

                        <div className="lg:col-span-7">

                            <div className="space-y-0">

                                {segregationSteps.map((step, index) => (

                                    <div key={step.number} className="relative flex gap-6 border-b border-[#E2EAE5] py-7 first:pt-0 last:border-b-0">

                                        <div className="flex shrink-0 flex-col items-center">

                                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DDF2E9] text-sm font-bold text-[#167C78]">
                                                {step.number}
                                            </div>

                                            {index !== segregationSteps.length - 1 && (
                                                <div className="mt-2 h-full w-px bg-[#DCE5DF]"></div>
                                            )}

                                        </div>

                                        <div className="pt-2">

                                            <h3 className="text-lg font-bold text-[#101E32]">
                                                {step.title}
                                            </h3>

                                            <p className="mt-2 text-sm leading-7 text-[#64748B]">
                                                {step.description}
                                            </p>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        </div>

                    </div>
                </section>

                {/* Guidelines CTA */}
                <section className="bg-[#EDF5F0] py-20">

                    <div className="mx-auto flex w-full max-w-[1400px] flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center">

                        <div className="max-w-2xl">

                            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#167C78]">
                                Take the Next Step
                            </p>

                            <h2 className="text-3xl font-bold text-[#101E32] md:text-4xl">
                                Segregate responsibly. Make every pickup count.
                            </h2>

                            <p className="mt-4 text-sm leading-7 text-[#64748B]">
                                Put these simple practices into action and
                                become part of a cleaner community.
                            </p>

                        </div>

                        <Link to="/login" className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-[#101E32] px-7 py-4 font-bold text-white transition hover:-translate-y-1 hover:bg-[#167C78]">
                            Get Started
                            <FaArrowRight />
                        </Link>

                    </div>

                </section>

            </main>

            <Footer />
        </>
    )
}

export default Guidelines
