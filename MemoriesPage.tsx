import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MapPin, Plane, Hotel, Wallet, BookOpen, Star, ArrowRight, UtensilsCrossed, Mountain } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { getDestination } from '../lib/destinations';
import DestinationCard from '../components/DestinationCard';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [savedDests, setSavedDests] = useState<string[]>([]);
  const [bookingCount, setBookingCount] = useState({ flight: 0, hotel: 0, restaurant: 0, activity: 0 });
  const [budgetCount, setBudgetCount] = useState(0);
  const [memoryCount, setMemoryCount] = useState(0);
  const [itineraryCount, setItineraryCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase.from('saved_destinations').select('destination_key').eq('user_id', user.id).then(({ data }) => {
      if (data) setSavedDests(data.map(d => d.destination_key));
    });
    supabase.from('bookings').select('booking_type').eq('user_id', user.id).then(({ data }) => {
      if (data) {
        const counts = { flight: 0, hotel: 0, restaurant: 0, activity: 0 };
        data.forEach(b => { if (b.booking_type in counts) counts[b.booking_type as keyof typeof counts]++; });
        setBookingCount(counts);
      }
    });
    supabase.from('budgets').select('id', { count: 'exact', head: true }).eq('user_id', user.id).then(({ count }) => setBudgetCount(count ?? 0));
    supabase.from('memories').select('id', { count: 'exact', head: true }).eq('user_id', user.id).then(({ count }) => setMemoryCount(count ?? 0));
    supabase.from('itineraries').select('id', { count: 'exact', head: true }).eq('user_id', user.id).then(({ count }) => setItineraryCount(count ?? 0));
  }, [user]);

  if (!user) {
    navigate('/auth');
    return null;
  }

  const savedDestinations = savedDests.map(k => getDestination(k)).filter(Boolean);

  const stats = [
    { label: 'Flights', count: bookingCount.flight, icon: Plane, color: 'bg-sky-100 text-sky-600', link: '/bookings/flights' },
    { label: 'Hotels', count: bookingCount.hotel, icon: Hotel, color: 'bg-emerald-100 text-emerald-600', link: '/bookings/hotels' },
    { label: 'Restaurants', count: bookingCount.restaurant, icon: UtensilsCrossed, color: 'bg-orange-100 text-orange-600', link: '/bookings/restaurants' },
    { label: 'Activities', count: bookingCount.activity, icon: Mountain, color: 'bg-violet-100 text-violet-600', link: '/bookings/activities' },
    { label: 'Budgets', count: budgetCount, icon: Wallet, color: 'bg-emerald-100 text-emerald-600', link: '/budget' },
    { label: 'Itineraries', count: itineraryCount, icon: MapPin, color: 'bg-primary-100 text-primary-600', link: '/itinerary' },
    { label: 'Memories', count: memoryCount, icon: BookOpen, color: 'bg-amber-100 text-amber-600', link: '/memories' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center">
          <LayoutDashboard className="w-6 h-6 text-primary-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Welcome back! Here's your travel overview.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
        {stats.map(s => (
          <Link key={s.label} to={s.link} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-all text-center group">
            <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{s.count}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </Link>
        ))}
      </div>

      {/* Saved Destinations */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900">Saved Destinations</h2>
          <Link to="/destinations" className="flex items-center gap-1 text-primary-600 text-sm font-medium hover:text-primary-700">
            Explore more <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {savedDestinations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedDestinations.map(d => d && <DestinationCard key={d.key} destination={d} />)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-100">
            <Star className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 mb-1">No saved destinations yet</h3>
            <p className="text-sm text-slate-500 mb-4">Start saving your favorite places to plan future trips.</p>
            <Link to="/destinations" className="px-5 py-2 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors">
              Browse Destinations
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { icon: MapPin, title: 'Generate Itinerary', desc: 'Create a personalized travel plan', link: '/itinerary', color: 'bg-primary-600' },
          { icon: Wallet, title: 'Track Budget', desc: 'Manage expenses for your trip', link: '/budget', color: 'bg-emerald-600' },
          { icon: BookOpen, title: 'Add Memory', desc: 'Capture a travel moment', link: '/memories', color: 'bg-amber-600' },
        ].map(a => (
          <Link key={a.title} to={a.link} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
            <div className={`w-10 h-10 ${a.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <a.icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">{a.title}</h3>
            <p className="text-sm text-slate-500">{a.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
