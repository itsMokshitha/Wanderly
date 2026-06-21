import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import ItineraryPage from './pages/ItineraryPage';
import BookingsPage from './pages/BookingsPage';
import TripPlannerPage from './pages/TripPlannerPage';
import MyTripsPage from './pages/MyTripsPage';
import BudgetPage from './pages/BudgetPage';
import MemoriesPage from './pages/MemoriesPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/destinations/:key" element={<DestinationDetailPage />} />
            <Route path="/itinerary" element={<ItineraryPage />} />
            <Route path="/bookings/:type" element={<BookingsPage />} />
            <Route path="/plan" element={<TripPlannerPage />} />
            <Route path="/plan/:key" element={<TripPlannerPage />} />
            <Route path="/trips" element={<MyTripsPage />} />
            <Route path="/budget" element={<BudgetPage />} />
            <Route path="/memories" element={<MemoriesPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
