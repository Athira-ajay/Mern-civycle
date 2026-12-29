import './App.css'
import { Routes, Route } from 'react-router-dom'
import { useEffect, useState } from 'react'

//loader
import InitialLoader from './Components/Common/InitialLoader'

// Public Pages
import Home from './Pages/Public/Home'
import About from './Pages/Public/About'
import Guidelines from './Pages/Public/Guidelines'
import RecyclingProcess from './Pages/Public/RecyclingProcess'
import FAQ from './Pages/Public/FAQ'

// Authentication Pages
import Login from './Pages/Auth/Login'
import Register from './Pages/Auth/Register'

// Dashboard Layout
import DashboardLayout from './Components/Dashboard/DashboardLayout'

// Protected Dashboard Access
import ProtectedRoute from './Components/Common/ProtectedRoute'

// Admin Pages
import AdminDashboard from './Pages/Admin/AdminDashboard'
import ManageHouseholds from './Pages/Admin/ManageHouseholds'
import ManageCollectors from './Pages/Admin/ManageCollectors'
import ManageRecyclingPartners from './Pages/Admin/ManageRecyclingPartners'
import ManageZones from './Pages/Admin/ManageZones'
import PickupRequests from './Pages/Admin/PickupRequests'
import ManagePayments from './Pages/Admin/ManagePayments'
import Complaints from './Pages/Admin/Complaints'
import Settings from './Pages/Admin/Settings'

//Household Pages
import HouseholdDashboard from './Pages/Household/HouseholdDashboard'
import SchedulePickup from './Pages/Household/SchedulePickup'
import EwasteRequest from './Pages/Household/EwasteRequest'
import MyPickupRequests from './Pages/Household/PickupRequests'
import TrackCollection from './Pages/Household/TrackCollection'
import WasteDisposalHistory from './Pages/Household/WasteDisposalHistory'
import ComplaintsFeedback from './Pages/Household/ComplaintsFeedback'
import Profile from './Pages//Household/Profile'
import PaymentTrasaction from './Pages/Household/PaymentTrasaction'

//Waste Collector Pages
import CollectorDashboard from './Pages/Collector/CollectorDashboard'
import AssignedPickups from './Pages/Collector/AssignedPickups'
import PickupDetails from './Pages/Collector/PickupDetails'
import CollectionHistory from './Pages/Collector/CollectionHistory'
import CollectorProfile from './Pages/Collector/CollectorProfile'

//Recycling Partner Pages
import PartnerDashboard from './Pages/Partner/PartnerDashboard'
import IncomingConsignments from './Pages/Partner/IncomingConsignments'
import ConfirmWasteReceipt from './Pages/Partner/ConfirmWasteReceipt'
import ProcessingRecords from './Pages/Partner/ProcessingRecords'
import ProcessingHistory from './Pages/Partner/ProcessingHistory'
import PartnerProfile from './Pages/Partner/PartnerProfile'




function App() {

  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {

    const loadingTimer = setTimeout(() => {
      setIsLoading(false)
    }, 3000)

    return () => clearTimeout(loadingTimer)

  }, [])

  return (
    <>
      {isLoading ?

        <InitialLoader />

        :

        <Routes>

          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/guidelines" element={<Guidelines />} />
          <Route path="/recycling-process" element={<RecyclingProcess />} />
          <Route path="/faq" element={<FAQ />} />

          {/* Authentication Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Municipal Admin Pages */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<DashboardLayout role="admin" />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="households" element={<ManageHouseholds />} />
              <Route path="collectors" element={<ManageCollectors />} />
              <Route path="partners" element={<ManageRecyclingPartners />} />
              <Route path="zones" element={<ManageZones />} />
              <Route path="requests" element={<PickupRequests />} />
              <Route path="payments" element={<ManagePayments />} />
              <Route path="complaints" element={<Complaints />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>

          {/* Houhehold Pages */}
          <Route element={<ProtectedRoute allowedRoles={['household']} />}>
            <Route path="/household" element={<DashboardLayout role="household" />}>
              <Route path="dashboard" element={<HouseholdDashboard />} />
              <Route path="schedule" element={<SchedulePickup />} />
              <Route path="ewaste" element={<EwasteRequest />} />
              <Route path="requests" element={<MyPickupRequests />} />
              <Route path="track" element={<TrackCollection />} />
              <Route path="history" element={<WasteDisposalHistory />} />
              <Route path="complaints" element={<ComplaintsFeedback />} />
              <Route path="profile" element={<Profile />} />
              <Route path="payments" element={<PaymentTrasaction />} />
            </Route>
          </Route>

          {/* Collector Pages */}
          <Route element={<ProtectedRoute allowedRoles={['collector']} />}>
            <Route path="/collector" element={<DashboardLayout role="collector" />}>
              <Route path="dashboard" element={<CollectorDashboard />} />
              <Route path="pickups" element={<AssignedPickups />} />
              <Route path="pickups/:requestId" element={<PickupDetails />} />
              <Route path="history" element={<CollectionHistory />} />
              <Route path="profile" element={<CollectorProfile />} />
            </Route>
          </Route>

          {/* Recycling Partner Pages */}
          <Route element={<ProtectedRoute allowedRoles={['partner']} />}>
            <Route path='/partner' element={<DashboardLayout role="partner" />} >
              <Route path="dashboard" element={<PartnerDashboard />} />
              <Route path="consignments" element={<IncomingConsignments />} />
              <Route path="confirm-receipt/:consignmentId" element={<ConfirmWasteReceipt />} />
              <Route path="processing" element={<ProcessingRecords />} />
              <Route path="history" element={<ProcessingHistory />} />
              <Route path="profile" element={<PartnerProfile />} />
            </Route>
          </Route>

        </Routes>}
    </>
  )
}

export default App
