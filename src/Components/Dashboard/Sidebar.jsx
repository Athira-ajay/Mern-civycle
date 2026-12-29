import React from 'react'
import { NavLink } from 'react-router-dom'
import {
    FaRecycle,
    FaTachometerAlt,
    FaUsers,
    FaMapMarkedAlt,
    FaClipboardList,
    FaTruck,
    FaHandshake,
    FaCreditCard,
    FaComments,
    FaCalendarAlt,
    FaHistory,
    FaUser,
    FaBoxOpen,
    FaCog,
    FaTimes
} from 'react-icons/fa'
import dashboardThemes from '../../Utils/dashboardThemes'



function Sidebar({ role, isOpen, closeSidebar }) {

    const theme = dashboardThemes[role]

    const menus = {

        admin: [
            { name: 'Dashboard', path: '/admin/dashboard', icon: <FaTachometerAlt /> },
            { name: 'Manage Households', path: '/admin/households', icon: <FaUsers /> },
            { name: 'Manage Zones', path: '/admin/zones', icon: <FaMapMarkedAlt /> },
            { name: 'Pickup Requests', path: '/admin/requests', icon: <FaClipboardList /> },
            { name: 'Manage Collectors', path: '/admin/collectors', icon: <FaTruck /> },
            { name: 'Manage Recycling Partners', path: '/admin/partners', icon: <FaHandshake /> },
            { name: 'Manage Payments', path: '/admin/payments', icon: <FaCreditCard /> },
            { name: 'Complaints', path: '/admin/complaints', icon: <FaComments /> },
            { name: 'Settings', path: '/admin/settings', icon: <FaCog /> },
        ],

        household: [
            { name: 'Dashboard', path: '/household/dashboard', icon: <FaTachometerAlt /> },
            { name: 'Schedule Pickup', path: '/household/schedule', icon: <FaCalendarAlt /> },
            { name: 'E-Waste Request', path: '/household/ewaste', icon: <FaRecycle /> },
            { name: 'My Pickup Requests', path: '/household/requests', icon: <FaClipboardList /> },
            { name: 'Track Collection Status', path: '/household/track', icon: <FaTruck /> },
            { name: 'Waste Disposal History', path: '/household/history', icon: <FaHistory /> },
            { name: 'Payment & Transactions', path: '/household/payments', icon: <FaCreditCard /> },
            { name: 'Complaints & Feedback', path: '/household/complaints', icon: <FaComments /> },
            { name: 'My Profile Management', path: '/household/profile', icon: <FaUser /> },
        ],

        collector: [
            { name: 'Dashboard', path: '/collector/dashboard', icon: <FaTachometerAlt /> },
            { name: 'Assigned Pickups', path: '/collector/pickups', icon: <FaClipboardList /> },
            { name: 'Collection History', path: '/collector/history', icon: <FaHistory /> },
            { name: 'My Profile', path: '/collector/profile', icon: <FaUser /> },
        ],

        partner: [
            { name: 'Dashboard', path: '/partner/dashboard', icon: <FaTachometerAlt /> },
            { name: 'Incoming Consignments', path: '/partner/consignments', icon: <FaBoxOpen /> },
            { name: 'Processing Records', path: '/partner/processing', icon: <FaRecycle /> },
            { name: 'Processing History', path: '/partner/history', icon: <FaHistory /> },
            { name: 'My Profile', path: '/partner/profile', icon: <FaUser /> },
        ],
    }

    const currentMenu = menus[role] || []

    if (!theme) return null

    return (
        <>
            {isOpen && (
                <div onClick={closeSidebar} className="fixed inset-0 z-40 bg-black/40 lg:hidden" />
            )}

            <aside style={{ backgroundColor: theme.sidebar }} className={`fixed top-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col text-white transition-transform duration-300 lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>

                {/* Logo and Role Name */}
                <div className="flex items-center justify-between border-b border-white/15 px-6 py-6">

                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl"
                            style={{ color: theme.primary }}>
                            <FaRecycle />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold tracking-wide">Civycle</h2>
                            <p className="text-xs text-white/65">{theme.name}</p>
                        </div>
                    </div>

                    <button onClick={closeSidebar} className="text-white/80 hover:text-white lg:hidden">
                        <FaTimes size={18} />
                    </button>

                </div>

                {/* Navigation Menu */}
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 hide-scrollbar">

                    <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-white/50">
                        Main Menu
                    </p>

                    <nav className="space-y-2">

                        {currentMenu.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.name === 'Dashboard'}
                                onClick={closeSidebar}
                                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive ? 'bg-white text-slate-800 shadow-md' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
                            >
                                <span className="text-lg">{item.icon}</span>
                                <span>{item.name}</span>
                            </NavLink>
                        ))}

                    </nav>

                </div>

                {/* Sidebar Footer */}
                <div className="border-t border-white/15 px-6 py-5">
                    <p className="text-xs text-white/50">
                        Civycle Waste Management
                    </p>
                    <p className="mt-1 text-xs text-white/40">
                        Making Communities Cleaner
                    </p>
                </div>

            </aside>
        </>
    )
}

export default Sidebar
