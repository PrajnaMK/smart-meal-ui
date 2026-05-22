import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Setup from './pages/Setup'
import Dashboard from './pages/Dashboard'
import LogMeal from './pages/LogMeal'
import RecipeBuilder from './pages/RecipeBuilder'
import RestaurantGuide from './pages/RestaurantGuide'
import WeeklySummary from './pages/WeeklySummary'
import WeightTracker from './pages/WeightTracker'

function ProtectedRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { token, user } = useAuth()

  return (
    <>
      {token && <Navbar />}
      <Routes>
        <Route path="/login" element={!token ? <Login /> : <Navigate to="/" replace />} />
        <Route path="/register" element={!token ? <Register /> : <Navigate to="/" replace />} />
        <Route path="/setup" element={<ProtectedRoute><Setup /></ProtectedRoute>} />
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/log" element={<ProtectedRoute><LogMeal /></ProtectedRoute>} />
        <Route path="/recipes" element={<ProtectedRoute><RecipeBuilder /></ProtectedRoute>} />
        <Route path="/restaurant" element={<ProtectedRoute><RestaurantGuide /></ProtectedRoute>} />
        <Route path="/weekly" element={<ProtectedRoute><WeeklySummary /></ProtectedRoute>} />
        <Route path="/weight" element={<ProtectedRoute><WeightTracker /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
