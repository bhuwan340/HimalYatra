import { Routes, Route, Navigate } from 'react-router-dom';
import UserLayout from '../layouts/UserLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';
import { RequireAuth, RequireAdmin, RedirectIfAuthed } from './guards.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import NotFound from '../pages/NotFound.jsx';

// Auth
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import ForgotPassword from '../pages/auth/ForgotPassword.jsx';

// User pages
import Home from '../pages/user/Home.jsx';
import Hotels from '../pages/user/Hotels.jsx';
import HotelDetail from '../pages/user/HotelDetail.jsx';
import Places from '../pages/user/Places.jsx';
import PlaceDetail from '../pages/user/PlaceDetail.jsx';
import BusStops from '../pages/user/BusStops.jsx';
import SearchPage from '../pages/user/Search.jsx';
import MapPage from '../pages/user/MapPage.jsx';
import Plans from '../pages/user/Plans.jsx';
import PlanBuilder from '../pages/user/PlanBuilder.jsx';
import TripDetail from '../pages/user/TripDetail.jsx';
import TripAddItems from '../pages/user/TripAddItems.jsx';
import Profile from '../pages/user/Profile.jsx';

// Admin pages
// import AdminDashboard from '../pages/admin/AdminDashboard.jsx';
import AdminHotels from '../pages/admin/AdminHotels.jsx';
import AdminPlaces from '../pages/admin/AdminPlaces.jsx';
import AdminBusStops from '../pages/admin/AdminBusStops.jsx';
import AdminUsers from '../pages/admin/AdminUsers.jsx';
import AdminReviews from '../pages/admin/AdminReviews.jsx';
import AdminSettings from '../pages/admin/AdminSettings.jsx';

export default function AppRoutes() {
  return (
    <ErrorBoundary>
      <Routes>
        {/* ── Auth (redirect away if logged in) ─────────────────────── */}
        <Route element={<RedirectIfAuthed />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>
        </Route>

        {/* ── Public user site ──────────────────────────────────────── */}
        <Route element={<UserLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/hotels/:hotel_id" element={<HotelDetail />} />
          <Route path="/places" element={<Places />} />
          <Route path="/places/:place_id" element={<PlaceDetail />} />
          <Route path="/bus-stops" element={<BusStops />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/search" element={<SearchPage />} />

          {/* User-only */}
          <Route element={<RequireAuth />}>
            <Route path="/plans" element={<Plans />} />
            <Route path="/plans/new" element={<PlanBuilder />} />
            <Route path="/plans/:trip_id" element={<TripDetail />} />
            <Route path="/plans/:trip_id/add" element={<TripAddItems />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* ── Admin console (admin role only) ───────────────────────── */}
        <Route element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminHotels />} />
            <Route path="/admin/hotels" element={<AdminHotels />} />
            <Route path="/admin/places" element={<AdminPlaces />} />
            <Route path="/admin/bus-stops" element={<AdminBusStops />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>
        </Route>

        {/* ── Fallbacks ─────────────────────────────────────────────── */}
        <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}
