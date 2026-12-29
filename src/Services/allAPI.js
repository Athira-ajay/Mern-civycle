import apiServices from "../API/apiService";


// Role based authentication and authorization
// Registration API: called by auth page when register button is clicked
export const registerAPI = async (userData) => {
    return await apiServices('POST', '/register', userData)
}

// login API: called by auth page when login button is clicked
export const loginAPI = async (userData) => {
    return await apiServices('POST', '/login', userData)
}

//Get Logged-in User Profile API
export const profileAPI = async () => {
    return await apiServices('GET', '/profile')
}




// HOUSEHOLD MODULE
// Household Dashboard API: called when the houshold dashboard page opens
export const householdDashboardAPI = async () => {
    return await apiServices('GET', '/household/dashboard')
}

// Schedule Regular Waste Pickup API
export const schedulePickupAPI = async (reqBody) => {
    return await apiServices('POST', '/household/schedule-pickup', reqBody)
}

// Create Pickup Payment
export const createPaymentAPI = (reqBody) => {
    return apiServices('POST', '/household/create-payment', reqBody)
}

// Verify Stripe Payment
export const verifyStripePaymentAPI = (reqBody) => {
    return apiServices('POST', '/household/verify-stripe-payment', reqBody)
}

// Final Pickup Request Submission
export const submitPickupRequestAPI = (requestId) => {
    return apiServices('PATCH', `/household/submit-request/${requestId}`)
}

// E-Waste Collection Request API
export const scheduleEwasteAPI = async (reqBody) => {
    return await apiServices('POST', '/household/ewaste-request', reqBody)
}

// Get Active Zones for Household
export const getActiveZonesAPI = async () => {
    return await apiServices('GET', '/household/zones')
}

// Get My Pickup Requests
export const getMyPickupRequestsAPI = async () => {
    return await apiServices('GET', '/household/my-pickup-requests')
}

// Cancel Pickup Request
export const cancelPickupRequestAPI = async (requestId) => {
    return await apiServices('PATCH', `/household/cancel-pickup/${requestId}`, {})
}

// Get Household Waste Disposal History
export const getWasteDisposalHistoryAPI = async () => {
    return await apiServices('GET', '/household/disposal-history')
}

// Get Household Payment Transactions
export const getPaymentTransactionsAPI = async () => {
    return await apiServices('GET', '/household/payment-transactions')
}

// Get Household Payment Statistics
export const getPaymentStatisticsAPI = async () => {
    return await apiServices('GET', '/household/payment-statistics')
}

// Get Individual Payment Transaction Details
export const getPaymentTransactionDetailsAPI = async (paymentId) => {
    return await apiServices('GET', `/household/payment-transactions/${paymentId}`)
}

// Submit Complaint
export const submitComplaintAPI = async (reqBody) => {
    return await apiServices('POST', '/household/complaints', reqBody)
}

// Submit Feedback
export const submitFeedbackAPI = async (reqBody) => {
    return await apiServices('POST', '/household/feedback', reqBody)
}

// Get My Complaints
export const getMyComplaintsAPI = async () => {
    return await apiServices('GET', '/household/complaints')
}

// Get Complaint Details
export const getComplaintDetailsAPI = async (complaintId) => {
    return await apiServices('GET', `/household/complaints/${complaintId}`)
}

// Get Household Profile
export const getHouseholdProfileAPI = async () => {
    return await apiServices('GET', '/household/profile')
}

// Update Household Profile
export const updateHouseholdProfileAPI = async (reqBody) => {
    return await apiServices('PUT', '/household/profile', reqBody)
}

// Upload Household Profile Image
export const uploadHouseholdProfileImageAPI = async (reqBody) => {
    return await apiServices('POST', '/household/profile-image', reqBody)
}

// Get Household Service Charges
export const getHouseholdServiceChargesAPI = () => {
    return apiServices('GET', '/household/service-charges')
}




// ADMIN MODULE

// Get Service Charges
export const getServiceChargesAPI = async () => {
    return await apiServices('GET', '/admin/service-charges')
}

// Update Service Charges
export const updateServiceChargesAPI = async (reqBody) => {
    return await apiServices('PUT', '/admin/service-charges', reqBody)
}

// Create Collector Account
export const createCollectorAPI = async (reqBody) => {
    return await apiServices('POST', '/admin/create-collector', reqBody)
}

// Create Recycling Partner Account
export const createPartnerAPI = async (reqBody) => {
    return await apiServices('POST', '/admin/create-partner', reqBody)
}

// Get All Collector Accounts
export const getAllCollectorsAPI = async () => {
    return await apiServices('GET', '/admin/collectors')
}

// Update Collector Account
export const updateCollectorAPI = async (collectorId, reqBody) => {
    return await apiServices('PUT', `/admin/collectors/${collectorId}`, reqBody)
}

// Activate or Deactivate Collector Account
export const updateCollectorStatusAPI = async (collectorId, reqBody) => {
    return await apiServices('PATCH', `/admin/collectors/${collectorId}/status`, reqBody)
}

// Delete Collector Account
export const deleteCollectorAPI = async (collectorId) => {
    return await apiServices('DELETE', `/admin/collectors/${collectorId}`)
}

// Get all recycling partners
export const getAllPartnersAPI = async () => {
    return await apiServices('GET', '/admin/partners')
}

// Update recycling partner
export const updatePartnerAPI = async (partnerId, reqBody) => {
    return await apiServices('PUT', `/admin/partners/${partnerId}`, reqBody)
}

// Activate / Deactivate recycling partner
export const updatePartnerStatusAPI = async (partnerId, reqBody) => {
    return await apiServices('PATCH', `/admin/partners/${partnerId}/status`, reqBody)
}


// Admin Dashboard API
export const adminDashboardAPI = async () => {
    return await apiServices('GET', '/admin/dashboard')
}

// Get All Households
export const getAllHouseholdsAPI = async () => {
    return await apiServices('GET', '/admin/households')
}

// Activate or Deactivate Household
export const updateHouseholdStatusAPI = async (householdId, reqBody) => {
    return await apiServices('PATCH', `/admin/households/${householdId}/status`, reqBody)
}

// Manage Zones
// Create Zone
export const createZoneAPI = async (reqBody) => {
    return await apiServices('POST', '/admin/zones', reqBody)
}

// Get All Zones
export const getAllZonesAPI = async () => {
    return await apiServices('GET', '/admin/getzones')
}

// Update Zone
export const updateZoneAPI = async (zoneId, reqBody) => {
    return await apiServices('PUT', `/admin/zones/${zoneId}`, reqBody)
}

// Activate or Deactivate Zone
export const updateZoneStatusAPI = async (zoneId, reqBody) => {
    return await apiServices('PATCH', `/admin/zones/${zoneId}/status`, reqBody)
}

// Get all pickup requests
export const getAllPickupRequestsAPI = async () => {
    return await apiServices('GET', '/admin/pickup-requests')
}

// Assign collector to pickup request
export const assignCollectorAPI = async (requestId, reqBody) => {
    return await apiServices('PATCH', `/admin/pickup-requests/${requestId}/assign`, reqBody)
}

// Update pickup request status
export const updatePickupRequestStatusAPI = async (requestId, reqBody) => {
    return await apiServices('PATCH', `/admin/pickup-requests/${requestId}/status`, reqBody)
}

// Get All Payments for Admin
export const getAdminPaymentsAPI = async () => {
    return await apiServices('GET', '/admin/payments')
}

// Get All Complaints
export const getAllComplaintsAPI = async () => {
    return await apiServices('GET', '/admin/complaints')
}

// Update Complaint Status
export const updateComplaintStatusAPI = async (complaintId, reqBody) => {
    return await apiServices('PATCH', `/admin/complaints/${complaintId}/status`, reqBody)
}

// Get Admin Profile
export const getAdminProfileAPI = async () => {
    return await apiServices('GET', '/admin/profile')
}

// Update Admin Profile
export const updateAdminProfileAPI = async (reqBody) => {
    return await apiServices('PUT', '/admin/profile', reqBody)
}

// Change Admin Password
export const changeAdminPasswordAPI = async (reqBody) => {
    return await apiServices('PATCH', '/admin/profile/password', reqBody)
}




// COLLECTOR MODULE

// Collector Dashboard API
export const collectorDashboardAPI = async () => {
    return await apiServices('GET', '/collector/dashboard')
}

// Get Assigned Pickups for Collector
export const getAssignedPickupsAPI = async () => {
    return await apiServices('GET', '/collector/assigned-pickups')
}

// Get Pickup Details
export const getPickupDetailsAPI = async (requestId) => {
    return await apiServices('GET', `/collector/assigned-pickups/${requestId}`)
}

// Update Status
export const updateCollectionStatusAPI = async (requestId, reqBody) => {
    return await apiServices('PATCH', `/collector/update-status/${requestId}`, reqBody)
}

// Get History
export const getCollectionHistoryAPI = async () => {
    return await apiServices('GET', '/collector/collection-history')
}

// Get Collector Profile
export const getCollectorProfileAPI = async () => {
    return await apiServices('GET', '/collector/profile')
}


// Update Collector Profile
export const updateCollectorProfileAPI = async (reqBody) => {
    return await apiServices('PUT', '/collector/profile', reqBody)
}





// PARTNER MODULE

// Partner Dashboard
export const partnerDashboardAPI = async () => {
    return await apiServices('GET', '/partner/dashboard')
}

// Get Partners for Consignment Assignment - Admin
export const getPartnersForConsignmentAPI = async () => {
    return await apiServices('GET', '/admin/partners')
}

// Assign Consignment to Partner - Admin
export const assignConsignmentAPI = async (reqBody) => {
    return await apiServices('POST', '/admin/consignments/assign', reqBody)
}

// Get All Consignments - Admin
export const getAllConsignmentsAPI = async () => {
    return await apiServices('GET', '/admin/consignments')
}

// Get Incoming Consignments - Partner
export const getPartnerConsignmentsAPI = async () => {
    return await apiServices('GET', '/partner/consignments')
}

// Update Partner Consignment Receipt Status
export const updatePartnerConsignmentStatusAPI = async (consignmentId, reqBody) => {
    return await apiServices('PATCH', `/partner/consignments/${consignmentId}/status`, reqBody)
}

// Get received consignments available for processing
export const getAvailableConsignmentsAPI = async () => {
    return await apiServices('GET', '/partner/processing/available-consignments', '')
}

// Create Processing Record
export const createProcessingRecordAPI = async (reqBody) => {
    return await apiServices('POST', '/partner/processing-records', reqBody)
}

// Get Partner Processing Records
export const getPartnerProcessingRecordsAPI = async () => {
    return await apiServices('GET', '/partner/processing-records', '')
}

// Update Processing Record Status
export const updateProcessingRecordStatusAPI = async (recordId, reqBody) => {
    return await apiServices('PATCH', `/partner/processing-records/${recordId}/status`, reqBody)
}

// Get Partner Profile
export const getPartnerProfileAPI = async () => {
    return await apiServices('GET', '/partner/profile', '')
}

// Update Partner Profile
export const updatePartnerProfileAPI = async (reqBody) => {
    return await apiServices('PUT', '/partner/profile', reqBody)
}

// Change Partner Password
export const changePartnerPasswordAPI = async (reqBody) => {
    return await apiServices('PATCH', '/partner/profile/password', reqBody)
}



// Shared Notification APIs - All Roles

// Get Logged-in User Notifications
export const getNotificationsAPI = async () => {
    return await apiServices('GET', '/notifications')
}

// Mark One Notification as Read
export const markOneNotificationReadAPI = async (notificationId) => {
    return await apiServices('PATCH', `/notifications/${notificationId}/read`)
}

// Mark All Notifications as Read
export const markAllNotificationsReadAPI = async () => {
    return await apiServices('PATCH', '/notifications/mark-all-read')
}
