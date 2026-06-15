import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Splash from './pages/Splash'
import Register from './pages/Register'
import Home from './pages/Home'
import Calendar from './pages/Calendar'
import Appeals from './pages/Appeals'
import Societies from './pages/Societies'
import Venues from './pages/Venues'
import Profile from './pages/Profile'
import CalendarDetail from './pages/CalendarDetail'
import CalendarEdit from './pages/CalendarEdit'
import SocietyDetail from './pages/SocietyDetail'
import SocietyEdit from './pages/SocietyEdit'
import VenueDetail from './pages/VenueDetail'
import VenueEdit from './pages/VenueEdit'
import AppealDetail from './pages/AppealDetail'
import AppealEdit from './pages/AppealEdit'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<Splash />} />
        <Route path="/register"  element={<Register />} />

        <Route path="/home"      element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/profile"   element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/calendar"  element={<ProtectedRoute><Calendar /></ProtectedRoute>} />
        <Route path="/appeals"   element={<ProtectedRoute><Appeals /></ProtectedRoute>} />
        <Route path="/societies" element={<ProtectedRoute><Societies /></ProtectedRoute>} />
        <Route path="/venues"    element={<ProtectedRoute><Venues /></ProtectedRoute>} />
        <Route path="/calendar/add"  element={<ProtectedRoute><CalendarEdit /></ProtectedRoute>} />
        <Route path="/calendar/:id"  element={<ProtectedRoute><CalendarDetail /></ProtectedRoute>} />
        <Route path="/calendar/:id/edit" element={<ProtectedRoute><CalendarEdit /></ProtectedRoute>} />
        <Route path="/societies/:id"      element={<ProtectedRoute><SocietyDetail /></ProtectedRoute>} />
        <Route path="/societies/:id/edit" element={<ProtectedRoute><SocietyEdit /></ProtectedRoute>} />
        <Route path="/societies/add" element={<ProtectedRoute><SocietyEdit /></ProtectedRoute>} />
        <Route path="/venues/add"        element={<ProtectedRoute><VenueEdit /></ProtectedRoute>} />
        <Route path="/venues/:id"        element={<ProtectedRoute><VenueDetail /></ProtectedRoute>} />
        <Route path="/venues/:id/edit"   element={<ProtectedRoute><VenueEdit /></ProtectedRoute>} />
        <Route path="/appeals/add"       element={<ProtectedRoute><AppealEdit /></ProtectedRoute>} />
        <Route path="/appeals/:id"       element={<ProtectedRoute><AppealDetail /></ProtectedRoute>} />
        <Route path="/appeals/:id/edit"  element={<ProtectedRoute><AppealEdit /></ProtectedRoute>} />

        <Route path="*"          element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}