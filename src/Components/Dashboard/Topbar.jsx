import React, { useState, useEffect, useRef } from 'react'
import {
    FaBars,
    FaBell,
    FaUserCircle,
    FaChevronDown,
    FaUser,
    FaSignOutAlt,
    FaCheckDouble,
    FaTimes
} from 'react-icons/fa'
import { Link, useNavigate } from 'react-router-dom'
import { getNotificationsAPI, markOneNotificationReadAPI, markAllNotificationsReadAPI } from '../../Services/allAPI'


function Topbar({ title, user, role, toggleSidebar }) {

    const roleNames = {
        admin: 'Municipal Admin',
        household: 'Household',
        collector: 'Waste Collector',
        partner: 'Recycling Partners',
    }

    const [topbarUser, setTopbarUser] = useState(user)
    const userName = topbarUser?.name || 'User'
    const userInitial = userName.charAt(0).toUpperCase()

    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isNotificationOpen, setIsNotificationOpen] = useState(false)

    const [notificationList, setNotificationList] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [notificationLoading, setNotificationLoading] = useState(false)

    const dropdownRef = useRef(null)
    const notificationRef = useRef(null)

    const navigate = useNavigate()


    // Sync User Details
    useEffect(() => {
        setTopbarUser(user)
    }, [user])


    // Listen for Profile Updates
    useEffect(() => {
        const handleProfileUpdate = (event) => {
            setTopbarUser(event.detail)
        }

        window.addEventListener('civycle-profile-updated', handleProfileUpdate)

        return () => {
            window.removeEventListener('civycle-profile-updated', handleProfileUpdate)
        }
    }, [])


    // Get Notifications
    const fetchNotifications = async () => {

        try {

            const token = sessionStorage.getItem('token') || localStorage.getItem('token')

            if (!token) return

            setNotificationLoading(true)

            const response = await getNotificationsAPI()

            if (response.status === 200) {
                setNotificationList(response.data.notifications || [])
                setUnreadCount(response.data.unreadCount || 0)
            }
        }
        catch (error) {
            console.log('Notification Fetch Error:', error.message)
        }
        finally {
            setNotificationLoading(false)
        }
    }


    // Fetch notifications and refresh periodically
    useEffect(() => {
        fetchNotifications()

        const interval = setInterval(() => {
            fetchNotifications()
        }, 30000)

        return () => clearInterval(interval)
    }, [role])


    // Close dropdowns when clicking outside
    useEffect(() => {

        const handleOutsideClick = (event) => {

            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false)
            }

            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationOpen(false)
            }
        }

        document.addEventListener('mousedown', handleOutsideClick)

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
        }
    }, [])


    // Open or Close Notifications
    const handleNotificationClick = () => {
        setIsNotificationOpen(!isNotificationOpen)
        setIsDropdownOpen(false)
        fetchNotifications()
    }


    // Mark One Notification as Read
    const handleMarkAsRead = async (notification) => {

        try {

            if (!notification.isRead) {

                const response = await markOneNotificationReadAPI(notification._id)

                if (response.status === 200) {
                    setNotificationList(previous => previous.map(item => item._id === notification._id ? { ...item, isRead: true } : item
                    )
                    )

                    setUnreadCount(previous => Math.max(0, previous - 1))
                }
            }

            setIsNotificationOpen(false)

            if (notification.link) {
                navigate(notification.link)
            }
        }
        catch (error) {
            console.log('Mark Notification Error:', error.message)
        }
    }


    // Mark All Notifications as Read
    const handleMarkAllAsRead = async () => {

        try {

            const response = await markAllNotificationsReadAPI()

            if (response.status === 200) {
                setNotificationList(previous => previous.map(item => ({ ...item, isRead: true }))
                )

                setUnreadCount(0)
            }
        }
        catch (error) {
            console.log('Mark All Notifications Error:', error.message)
        }
    }


    // Logout user
    const handleLogout = () => {

        sessionStorage.removeItem('token')
        localStorage.removeItem('token')

        sessionStorage.removeItem('user')
        localStorage.removeItem('user')

        setIsDropdownOpen(false)

        alert("Confirm that you want to Logout??")

        navigate('/login', { replace: true })
    }


    return (

        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">

            {/* Left Section */}
            <div className="flex items-center gap-4">

                <button onClick={toggleSidebar} className="text-xl text-slate-600 hover:text-slate-900 lg:hidden">
                    <FaBars />
                </button>

                <div>
                    <h1 className="text-lg font-bold text-slate-800 md:text-xl">
                        Together for a Cleaner, Greener Tomorrow 🌿
                    </h1>

                    <p className="hidden text-xs text-slate-500 sm:block">
                        Making every collection count.
                    </p>
                </div>

            </div>


            {/* Right Section */}
            <div className="flex items-center gap-4 md:gap-6">

                {/* Notifications */}
                <div ref={notificationRef} className="relative">

                    <button
                        type="button"
                        onClick={handleNotificationClick}
                        className="relative text-xl text-slate-600 transition hover:text-slate-900"
                        aria-label="Open notifications"
                    >
                        <FaBell />

                        {unreadCount > 0 && (
                            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </button>


                    {/* Notification Dropdown */}
                    {isNotificationOpen && (

                        <div className="absolute right-0 top-full z-50 mt-4 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">

                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">

                                <div>
                                    <h3 className="font-semibold text-slate-800">
                                        Notifications
                                    </h3>

                                    <p className="text-xs text-slate-500">
                                        {unreadCount} unread notifications
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">

                                    {unreadCount > 0 && (
                                        <button type="button" onClick={handleMarkAllAsRead} className="flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900">
                                            <FaCheckDouble />
                                            Mark all read
                                        </button>
                                    )}

                                    <button type="button" onClick={() => setIsNotificationOpen(false)} className="text-slate-400 hover:text-slate-700">
                                        <FaTimes />
                                    </button>

                                </div>

                            </div>


                            {/* Notification List */}
                            <div className="max-h-96 overflow-y-auto">

                                {notificationLoading && notificationList.length === 0 ? (

                                    <p className="p-6 text-center text-sm text-slate-500">
                                        Loading notifications...
                                    </p>

                                ) : notificationList.length === 0 ? (

                                    <div className="px-4 py-10 text-center">
                                        <FaBell className="mx-auto mb-3 text-3xl text-slate-300" />

                                        <p className="text-sm font-medium text-slate-600">
                                            No notifications yet
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            Your updates will appear here.
                                        </p>
                                    </div>

                                ) : (

                                    notificationList.map(notification => (

                                        <button
                                            key={notification._id}
                                            type="button"
                                            onClick={() => handleMarkAsRead(notification)}
                                            className={`flex w-full gap-3 border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 ${!notification.isRead ? 'bg-teal-50/50' : 'bg-white'
                                                }`}
                                        >

                                            <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                                                <FaBell />
                                            </div>

                                            <div className="min-w-0 flex-1">

                                                <div className="flex items-start justify-between gap-2">

                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {notification.title}
                                                    </p>

                                                    {!notification.isRead && (
                                                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-teal-600"></span>
                                                    )}

                                                </div>

                                                <p className="mt-1 text-xs leading-5 text-slate-600">
                                                    {notification.message}
                                                </p>

                                                <p className="mt-2 text-[11px] text-slate-400">
                                                    {new Date(notification.createdAt).toLocaleString()}
                                                </p>

                                            </div>

                                        </button>

                                    ))

                                )}

                            </div>

                        </div>

                    )}

                </div>


                {/* User Profile Dropdown */}
                <div ref={dropdownRef} className="relative flex items-center gap-2">

                    {/* User Avatar */}
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xl text-slate-600">

                        {topbarUser?.profileImage ? (

                            <img src={`http://localhost:3000${topbarUser.profileImage}`} alt="Profile" className="h-full w-full object-cover" />

                        ) : topbarUser?.name ? (

                            <span className="text-sm font-semibold">
                                {userInitial}
                            </span>

                        ) : (

                            <FaUserCircle />

                        )}

                    </div>


                    {/* User Details */}
                    <div className="hidden sm:block">

                        <p className="text-sm font-semibold text-slate-800">
                            {userName}
                        </p>

                        <p className="text-xs text-slate-500">
                            {roleNames[role] || 'User'}
                        </p>

                    </div>


                    {/* Dropdown Arrow */}
                    <button
                        type="button"
                        onClick={() => {
                            setIsDropdownOpen(!isDropdownOpen)
                            setIsNotificationOpen(false)
                        }}
                        className="hidden rounded-full p-2 text-xs text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 sm:block"
                        aria-label="Open profile menu"
                        aria-expanded={isDropdownOpen}
                    >
                        <FaChevronDown />
                    </button>


                    {/* Dropdown Menu */}
                    {isDropdownOpen && (

                        <div className="absolute right-0 top-full z-50 mt-3 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-lg">

                            <Link to={role === 'household' ? '/household/profile' : role === 'collector' ? '/collector/profile' : role === 'partner' ? '/partner/profile' : '/admin/settings'}
                                onClick={() => setIsDropdownOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                            >
                                <FaUser className="text-slate-400" />
                                My Profile
                            </Link>

                            <div className="border-t border-gray-100" />

                            <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50">
                                <FaSignOutAlt />
                                Logout
                            </button>

                        </div>

                    )}

                </div>

            </div>

        </header>
    )
}

export default Topbar
