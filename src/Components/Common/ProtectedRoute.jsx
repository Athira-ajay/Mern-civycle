import React, { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { profileAPI } from '../../Services/allAPI'


function ProtectedRoute({ allowedRoles = [] }) {

    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isChecking, setIsChecking] = useState(true)
    const [userRole, setUserRole] = useState('')


    useEffect(() => {

        const verifyUser = async () => {

            // Check both storage locations
            const token = sessionStorage.getItem('token') || localStorage.getItem('token')

            // If token is missing, do not allow dashboard access
            if (!token) {
                setIsChecking(false)
                return
            }

            try {

                // Verify token through the protected Profile API
                const result = await profileAPI()

                if (result.status === 200 && result.data.user) {

                    const user = result.data.user

                    // Identify which storage contains the token
                    const storage = sessionStorage.getItem('token') ? sessionStorage : localStorage

                    // Update the latest user information
                    storage.setItem('user', JSON.stringify(user))

                    // Get the logged-in user's role
                    setUserRole(user.role)

                    setIsAuthenticated(true)

                }
                else {

                    setIsAuthenticated(false)

                }

            }
            catch (error) {

                console.log("Authentication failed:", error)

                // Clear invalid or expired login details
                sessionStorage.removeItem('token')
                sessionStorage.removeItem('user')

                localStorage.removeItem('token')
                localStorage.removeItem('user')

                setIsAuthenticated(false)

            }
            finally {

                setIsChecking(false)

            }
        }

        verifyUser()

    }, [])


    // Show loading while verifying authentication
    if (isChecking) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F1F8F5]">

                <p className="text-sm font-semibold text-[#167C78]">
                    Verifying your account...
                </p>

            </div>
        )

    }


    // Redirect unauthenticated users to Login
    if (!isAuthenticated) {

        return <Navigate to="/login" replace />

    }


    // Check whether the user has permission to access this dashboard
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {

        const dashboardPaths = {
            admin: '/admin/dashboard',
            household: '/household/dashboard',
            collector: '/collector/dashboard',
            partner: '/partner/dashboard'
        }

        // Redirect the user to their own dashboard
        return <Navigate to={dashboardPaths[userRole] || '/login'} replace />

    }

    // Allow authorized users to access the nested routes
    return <Outlet />

}


export default ProtectedRoute
