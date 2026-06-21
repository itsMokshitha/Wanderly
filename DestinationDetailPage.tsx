import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plane, Hotel, UtensilsCrossed, Mountain, MapPin, Users, Calendar,
  Trash2, Plus, Sparkles, Luggage, ArrowRight
} from 'lucide-react';
import { getDestination } from '../lib/destinations';
import { getDestinationImage, getDestinationGradient } from '../lib/images';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { ItemType } from '../lib/bookings';

interface TripItem {
  id: string;
  item_type: ItemType;
  title: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  image_index: number;
  item_details: { description?: string; location?: string; tags?: string[] };
}

interface Trip {
  id: string;
  destination_key: string;
  trip_name: string;
  start_date: string | null;
  end_date: string | null;
  travelers: number;
  total_price: number;
  status: string;
  created_at: string;
  trip_items: TripItem[];
}

const itemIcon: Record<ItemType, typeof Plane> = {
  flight: Plane,
  hotel: Hotel,
  restaurant: UtensilsCrossed,
  activity: Mountain,
};

const formatDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

export default function MyTripsPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    supabase
      .from('trips')
      .select('*, trip_items(*)')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setTrips(data as Trip[]);
        setLoading(false);
      });
  }, [user]);

  const handleDelete = async (id: string) => {
    const prev = trips;
    setTrips(t => t.filter(tr => tr.id !== id));
    const { error } = await supabase.from('trips').delete().eq('id', id);
    if (error) setTrips(prev);
  };

  const handleImgError = (k: string) => setImgErrors(prev => new Set(prev).add(k));

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center animate-fade-in">
        <Luggage className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Sign in to view your trips</h1>
        <p className="text-slate-500 mb-6">Save and manage your booked trips in one place.</p>
        <Link to="/auth" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors">
          Sign In <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 text-primary-600 text-sm font-medium mb-1">
            <Sparkles className="w-4 h-4" /> Your adventures
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">My Trips</h1>
          <p className="text-slate-500 mt-1">{trips.length} trip{trips.length !== 1 ? 's' : ''} planned</p>
        </div>
        <Link
          to="/plan"
          className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/25"
        >
          <Plus className="w-4 h-4" /> Plan a trip
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-100 animate-pulse">
              <div className="h-48 bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="h-5 bg-slate-200 rounded w-1/3" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="text-center py-20">
          <Luggage className="w-14 h-14 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-1">No trips yet</h3>
          <p className="text-slate-500 mb-6">Start planning your dream trip in minutes.</p>
          <Link
            to="/plan"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/25"
          >
            <Plus className="w-4 h-4" /> Plan your first trip
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {trips.map(trip => {
            const dest = getDestination(trip.destination_key);
            const destName = dest?.name ?? trip.destination_key;
            const gradient = getDestinationGradient(trip.destination_key);
            const imgSrc = getDestinationImage(trip.destination_key, 0, 800, 400);
            const imgKey = `trip-${trip.id}`;
            const hasImgError = imgErrors.has(imgKey);
            return (
              <div key={trip.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                <div className="relative h-44 overflow-hidden" style={{ background: gradient }}>
                  {!hasImgError && imgSrc ? (
                    <img src={imgSrc} alt={destName} onError={() => handleImgError(imgKey)} className="img-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white/30 text-5xl font-bold">{destName.charAt(0)}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-primary-200 text-xs mb-1">
                        <MapPin className="w-3.5 h-3.5" /> {dest?.country ?? ''}
                      </div>
                      <h3 className="text-xl font-bold text-white">{trip.trip_name}</h3>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-500/90 text-white rounded-full text-xs font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> {trip.status}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDelete(trip.id)}
                    className="absolute top-3 right-3 p-2 bg-white/80 text-slate-600 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors"
                    title="Delete trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-slate-400" /> {trip.travelers}
                    </span>
                  </div>

                  {trip.trip_items.length > 0 && (
                    <div className="space-y-2 mb-4">
                      {trip.trip_items.map(item => {
                        const Icon = itemIcon[item.item_type];
                        return (
                          <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                              <Icon className="w-4 h-4 text-slate-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                              <p className="text-xs text-slate-500">${item.unit_price} × {item.quantity}</p>
                            </div>
                            <span className="text-sm font-semibold text-slate-700">${item.total_price}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="text-sm text-slate-500">Total</span>
                    <span className="text-2xl font-bold text-primary-700">${Number(trip.total_price).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Link
        to="/plan"
        className="sm:hidden fixed bottom-6 right-6 flex items-center justify-center w-14 h-14 bg-primary-600 text-white rounded-full shadow-xl shadow-primary-600/30 hover:bg-primary-700 transition-colors"
      >
        <Plus className="w-6 h-6" />
      </Link>
    </div>
  );
}
