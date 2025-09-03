import React from 'react';
import { Routes, Route } from 'react-router-dom';

import HomePage from './HomePage';
import HODLoginPage from './HODLoginPage';
import HODDashboard from './HODDashboard';
import AdminLoginPage from './AdminLoginPage';
import AdminDashboard from './AdminDashboard';
import AdminRegisterPage from './AdminRegisterPage';
import HODStep2Approval from './AFHODStep2Approval';

import AboveFiveLakhsManagement from './components/AboveFiveLakhsManagement';
import NewPurchaseForm from './components/AFNewPurchaseForm';
import PurchaseDetails from './components/AFPurchaseDetails';
import AfMinutesMeeting from './components/AfMinutesMeeting';
import AfConvenerApproval from './components/AfConvenerApproval';
import AfEnquiryForm from './components/AfEnquiryForm';
import AfComparativeStatementForm from './components/AfComparativeStatementForm';
import AfMeetingIntimationForm from './components/AfMeetingIntimationForm'; // NEW IMPORT

function App() {
  return (
    <div className="bg-gray-900 text-white min-h-screen p-8">

      <Routes>
        {/* User's provided routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/hod-login" element={<HODLoginPage />} />
        <Route path="/hod-dashboard" element={<HODDashboard />} />
        <Route path="/admin-login" element={<AdminLoginPage />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-register" element={<AdminRegisterPage />} />

        {/* Our purchase workflow routes */}
        <Route path="/above-5-lakhs-management" element={<AboveFiveLakhsManagement />} />
        <Route path="/above-5-lakhs-management/new-purchase" element={<NewPurchaseForm />} />
        <Route path="/above-5-lakhs-management/purchasedetails" element={<PurchaseDetails/>} />
        <Route path="/above-5-lakhs-management/step1/:purchaseId" element={<AfMinutesMeeting />} />
        <Route path="/above-5-lakhs-management/step2/:purchaseId" element={<AfConvenerApproval />} />
        <Route path="/above-5-lakhs-management/step3/:purchaseId" element={<AfEnquiryForm />} />
        <Route path="/above-5-lakhs-management/step4/:purchaseId" element={<AfComparativeStatementForm />} />
        <Route path="/above-5-lakhs-management/step5/:purchaseId" element={<AfMeetingIntimationForm />} /> {/* NEW ROUTE */}
        {/* The HOD route seems generic, so leaving it as is. */}
        <Route path="/hod/step2-approval" element={<HODStep2Approval />} />
      </Routes>
    </div>
  );
}

export default App;