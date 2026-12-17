import { Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import ShortcutHelpModal from './components/ShortcutHelpModal';
import CivicBotWidget from './components/CivicBotWidget';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/public/Landing';
import Scorecard from './pages/public/Scorecard';
import TrackTicket from './pages/public/TrackTicket';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import Unauthorized from './pages/public/Unauthorized';
import NotFound from './pages/public/NotFound';
import AdminDashboard from './pages/admin/AdminDashboard';
import AllComplaints from './pages/admin/AllComplaints';
import ManageWards from './pages/admin/ManageWards';
import ManageOfficers from './pages/admin/ManageOfficers';
import EscalatedQueue from './pages/admin/EscalatedQueue';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import NewComplaint from './pages/citizen/NewComplaint';
import MyComplaints from './pages/citizen/MyComplaints';
import ComplaintDetail from './pages/citizen/ComplaintDetail';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import OfficerComplaintDetail from './pages/officer/OfficerComplaintDetail';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Toaster position="top-right" />
      <Navbar />
      <ShortcutHelpModal />
      <CivicBotWidget />
      <main className="flex-1">
        <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/scorecard" element={<Scorecard />} />
            <Route path="/track" element={<TrackTicket />} />
            <Route path="/track/:ticketId" element={<TrackTicket />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Citizen routes */}
            <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
              <Route path="/citizen" element={<CitizenDashboard />} />
              <Route path="/citizen/new" element={<NewComplaint />} />
              <Route path="/citizen/complaints" element={<MyComplaints />} />
              <Route path="/citizen/complaints/:id" element={<ComplaintDetail />} />
            </Route>

            {/* Officer & Admin shared complaint detail */}
            <Route element={<ProtectedRoute allowedRoles={['officer', 'admin']} />}>
              <Route path="/officer/complaints/:id" element={<OfficerComplaintDetail />} />
            </Route>

            {/* Officer routes */}
            <Route element={<ProtectedRoute allowedRoles={['officer']} />}>
              <Route path="/officer" element={<OfficerDashboard />} />
            </Route>

            {/* Admin routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/complaints" element={<AllComplaints />} />
              <Route path="/admin/wards" element={<ManageWards />} />
              <Route path="/admin/officers" element={<ManageOfficers />} />
              <Route path="/admin/escalated" element={<EscalatedQueue />} />
            </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
