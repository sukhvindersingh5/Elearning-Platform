import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageCourses from "./pages/admin/ManageCourses";
import CourseEditor from "./pages/admin/CourseEditor";
import StudentDashboard from "./pages/student/StudentDashboard";
import BrowseCourses from "./pages/student/BrowseCourses";
import CoursePlayer from "./pages/student/CoursePlayer";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

function HomeRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/student"} replace />;
  return (<><Navbar /><Home /></>);
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/courses" element={<ProtectedRoute allowedRoles={["admin"]}><ManageCourses /></ProtectedRoute>} />
      <Route path="/admin/courses/:courseId" element={<ProtectedRoute allowedRoles={["admin"]}><CourseEditor /></ProtectedRoute>} />
      <Route path="/student" element={<ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/courses" element={<ProtectedRoute allowedRoles={["student"]}><BrowseCourses /></ProtectedRoute>} />
      <Route path="/student/learn/:courseId" element={<ProtectedRoute allowedRoles={["student"]}><CoursePlayer /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
