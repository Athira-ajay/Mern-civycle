
import React from 'react'
import { FaRecycle } from 'react-icons/fa'

function InitialLoader() {

    return (

        <div className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center bg-white px-6">

            <div className="flex w-full max-w-sm flex-col items-center text-center">

                {/* Civycle Logo */}
                <div className="relative mb-5 flex h-24 w-24 items-center justify-center rounded-[28px] bg-[#167C78] shadow-[0_8px_30px_rgba(22,124,120,0.18)]">

                    <div className="absolute inset-0 animate-pulse rounded-[28px] border-2 border-[#72D6C0]/60"></div>

                    <FaRecycle className="relative animate-spin text-5xl text-white" style={{ animationDuration: '3s' }}/>

                </div>


                {/* Project Name */}
                <h1 className="text-4xl font-bold tracking-wide text-[#101E32]">
                    Civycle
                </h1>


                {/* Tagline */}
                <p className="mt-3 text-sm font-medium tracking-wide text-[#167C78]">
                    A cleaner tomorrow starts today.
                </p>


                {/* Loading Progress */}
                <div className="mt-7 h-1.5 w-64 overflow-hidden rounded-full bg-[#E2F1ED]">

                    <div className="civycle-loading-progress h-full w-[38%] rounded-full bg-[#167C78]"></div>

                </div>


                {/* Loading Message */}
                <p className="mt-5 text-sm font-medium text-[#64748B]">
                    Preparing your sustainable community...
                </p>

            </div>

        </div>

    )

}

export default InitialLoader
