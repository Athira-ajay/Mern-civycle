import React, { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { FaRecycle, FaArrowRight } from 'react-icons/fa'
import { FiMenu, FiX } from 'react-icons/fi'

function Navbar() {

    const [menuOpen, setMenuOpen] = useState(false)



    return (
        <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white">

            <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#167C78] text-white">
                        <FaRecycle size={23} />
                    </div>

                    <h1 className="text-2xl font-bold text-[#101E32]">
                        Civy<span className="text-[#167C78]">cle</span>
                    </h1>

                </Link>


                {/* Desktop Navigation */}
                <div className="hidden items-center gap-10 lg:flex">

                    {/* NavLink does the same but also provides an isActive property to identify the currently active page. */}
                    <NavLink to="/" className={({ isActive }) => isActive ? 'font-semibold text-[#167C78]' : 'text-slate-600 hover:text-[#167C78]'}>
                        Home
                    </NavLink>

                    <NavLink to="/about" className={({ isActive }) => isActive ? 'font-semibold text-[#167C78]' : 'text-slate-600 hover:text-[#167C78]'}>
                        About
                    </NavLink>

                    <NavLink to="/guidelines" className={({ isActive }) => isActive ? 'font-semibold text-[#167C78]' : 'text-slate-600 hover:text-[#167C78]'}>
                        Guidelines
                    </NavLink>

                    <NavLink to="/recycling-process" className={({ isActive }) => isActive ? 'font-semibold text-[#167C78]' : 'text-slate-600 hover:text-[#167C78]'}>
                        Recycling Process
                    </NavLink>

                    <NavLink to="/faq" className={({ isActive }) => isActive ? 'font-semibold text-[#167C78]' : 'text-slate-600 hover:text-[#167C78]'}>
                        FAQ
                    </NavLink>

                </div>


                {/* Login and Get Started */}
                <div className="hidden items-center gap-5 lg:flex">

                    <Link to="/login" className="rounded-xl border border-slate-500 px-5 py-3 font-semibold text-[#101E32] transition hover:border-[#72D6C0] hover:text-white hover:bg-[#167C78]">
                        Login
                    </Link>

                    <Link to="/register" className="flex items-center gap-2 rounded-xl bg-[#167C78] px-5 py-3 font-semibold text-white transition">
                        Track Pickup
                        <FaArrowRight size={14} />
                    </Link>

                </div>


                {/* Mobile Menu Button */}
                <button onClick={() => setMenuOpen(!menuOpen)} className="text-2xl text-[#101E32] lg:hidden" aria-label="Toggle navigation" aria-expanded={menuOpen}>
                    {menuOpen ? <FiX /> : <FiMenu />}
                </button>

            </div>


            {/* Mobile Navigation */}
            {menuOpen && (

                <div className="border-t border-slate-200 bg-white px-6 py-5 lg:hidden">

                    <div className="flex flex-col gap-5">

                        <NavLink to="/" onClick={() => setMenuOpen(false)}>Home</NavLink>

                        <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>

                        <NavLink to="/guidelines" onClick={() => setMenuOpen(false)}>Guidelines</NavLink>

                        <NavLink to="/recycling-process" onClick={() => setMenuOpen(false)}>Recycling Process</NavLink>

                        <NavLink to="/faq" onClick={() => setMenuOpen(false)}>FAQ</NavLink>

                        <NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact Us</NavLink>

                        <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>

                        <Link to="/register" onClick={() => setMenuOpen(false)} className="rounded-xl bg-[#167C78] px-5 py-3 text-center font-semibold text-white">
                            Track Pickup
                        </Link>

                    </div>

                </div>
            )}

        </nav>
    )
}

export default Navbar





