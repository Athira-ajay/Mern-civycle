import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import Sidebar from './Sidebar'
import Topbar from './Topbar'
import dashboardThemes from '../../Utils/dashboardThemes'



function DashboardLayout({ role }) {

    const location = useLocation()

    const pageTitles = {
        '/admin/dashboard': 'Dashboard',
        '/admin/households': 'Manage Households',
        '/admin/collectors': 'Manage Collectors',
        '/admin/partners': 'Manage Recycling Partners',
        '/admin/zones': 'Manage Zones',
        '/admin/requests': 'Pickup Requests',
        '/admin/rewards': 'Manage Rewards',
        '/admin/payments': 'Manage Payments',
        '/admin/complaints': 'Complaints',
        '/admin/reports': 'Reports & Analytics',
        '/admin/settings': 'Settings',

        '/household/dashboard': 'Dashboard',
        '/household/schedule': 'Schedule Regular Waste Pickup',
        '/household/ewaste': 'Request E-Waste Collection',
        '/household/requests': 'My Pickup Requests',
        '/household/track': 'Track Collection Status',
        '/household/history': 'Waste Disposal History',
        '/household/complaints': 'Complaints & Feedback',
        '/household/profile': 'My Profile',
        '/household/payments': 'Payment & Transactions',

        '/collector/dashboard': 'Collector Dashboard',
        '/collector/pickups': 'Assigned Pickups',
        '/collector/pickup-details': 'Pickup Details',
        '/collector/update-status': 'Update Collection Status',
        '/collector/record-waste': 'Record Waste Details',
        '/collector/record-segregation': 'Record Segregation Quality',
        '/collector/history': 'Collection History',
        '/collector/profile': 'My Profile',

        '/partner/dashboard': 'Partner Dashboard',
        '/partner/consignments': 'Incoming Waste Consignments',
        '/partner/confirm-receipt': 'Confirm Waste Receipt',
        '/partner/processing': 'Processing Records',
        '/partner/materials': 'Recovered Materials',
        '/partner/certificates': 'Recycling Certificates',
        '/partner/history': 'Processing History',
        '/partner/profile': 'My Profile',
    }

    const title = pageTitles[location.pathname] || 'Dashboard'

    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Get logged-in user details from browser storage
    const [user] = useState(() => {

        const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user')

        if (storedUser) {
            try {
                return JSON.parse(storedUser)
            }
            catch (error) {
                console.log("Failed to read user details:", error)
                return null
            }

        }

        return null

    })

    const theme = dashboardThemes[role]

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen)
    }

    const closeSidebar = () => {
        setIsSidebarOpen(false)
    }

    if (!theme) return null

    return (

        <div className="flex h-screen overflow-hidden" style={{ backgroundColor: theme.background }}>

            {/* Sidebar */}
            <Sidebar role={role} isOpen={isSidebarOpen} closeSidebar={closeSidebar} />

            {/* Main Dashboard Area */}
            <div className="flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden">

                {/* Topbar */}
                <Topbar title={title} user={user} role={role} toggleSidebar={toggleSidebar} />

                {/* Page Content */}
                <main className="min-h-0 flex-1 overflow-y-auto hide-scrollbar p-5 md:p-8">
                    {/* Displays the currently matched nested route. Outlet is the connection between App.jsx and DashboardLayout.jsx. */}
                    <Outlet />
                </main>

            </div>

        </div>
    )
}

export default DashboardLayout
