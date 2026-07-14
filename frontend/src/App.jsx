import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UploadReview from "./pages/UploadReview";
import MyReviews from "./pages/MyReviews";
import AdminReviews from "./pages/AdminReviews";
import Leaderboard from "./pages/Leaderboard";
import StaffManagement from "./pages/StaffManagement";
import BranchManagement from "./pages/BranchManagement";
import AuditLogs from "./pages/AuditLogs";
import ReviewGallery from "./pages/ReviewGallery";
import HallOfFame from "./pages/HallOfFame";
import ChangePassword from "./pages/ChangePassword";
import AdminRoute from "./components/AdminRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute> <Dashboard /> </ProtectedRoute>} />
        <Route path="/upload-review" element={<ProtectedRoute> <UploadReview /> </ProtectedRoute>} />
        <Route path="/my-reviews" element={<ProtectedRoute> <MyReviews /> </ProtectedRoute>} />
        <Route path="/admin/reviews" element={<AdminRoute> <AdminReviews /> </AdminRoute>}/>
        <Route path="/leaderboard" element={<ProtectedRoute> <Leaderboard /> </ProtectedRoute>} />
        <Route path="/staff-management" element={<AdminRoute> <StaffManagement /> </AdminRoute>} />
        <Route path="/branch-management" element={<AdminRoute> <BranchManagement /> </AdminRoute>} />
        <Route path="/review-gallery" element={<AdminRoute> <ReviewGallery /> </AdminRoute>} />
        <Route path="/hall-of-fame" element={<AdminRoute> <HallOfFame /> </AdminRoute>} />
        <Route path="/audit-logs" element={<AdminRoute> <AuditLogs /> </AdminRoute>} />
        <Route path="/change-password" element={<ProtectedRoute> <ChangePassword /> </ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;