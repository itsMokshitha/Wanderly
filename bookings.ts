import { useState, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Plane, Hotel, UtensilsCrossed, Mountain, Star, MapPin, Users, Calendar,
  Check, ArrowRight, ArrowLeft, ShoppingCart, Trash2, Plus, Minus,
  Sparkles, Luggage
} from 'lucide-react';
import { destinations, getDestination } from '../lib/destinations';
import { getDestinationImage, getDestinationGradient, getBookingImage } from '../lib/images';
import {
  generateListings, bookingConfig, nightsBetween,
  type BookingType, type Listing, type ItemType
} from '../lib/bookings';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

interface SelectedItem {
  key: string;
  type: ItemType;
  listing: Listing;
}

const typeIcon: Record<ItemType, typeof Plane> = {
  flight: Plane,
  hotel: Hotel,
  restaurant: UtensilsCrossed,
  activity: Mountain,
};

const typeAccent: Record<BookingType, string> = {
  flights: 'from-sky-500 to-cyan-500',
  hotels: 'from-emerald-500 to-teal-500',
  restaurants: 'from-orange-500 to-amber-500',
  activities: 'from-rose-500 to-pink-500',
};

export default function TripPlannerPage() {
  const { key } = useParams<{ key: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialDestKey = key ?? params.get('destination') ?? destinations[0].key;
  const [destKey, setDestKey] = useState(initialDestKey);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [selected, setSelected] = useState<Record<string, SelectedItem>>({});
  const [activeTab, setActiveTab] = useState<BookingType>('flights');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());

  const dest = getDestination(destKey) ?? destinations[0];
  const nights = nightsBetween(startDate, endDate);

  const listings = useMemo(() => {
    return generateListings(activeTab, dest.key, dest.name, dest.country);
  }, [activeTab, dest]);

  const totalPrice = useMemo(() => {
    return Object.values(selected).reduce((sum, item) => {
      const qty = item.type === 'hotel' ? Math.max(1, nights) : travelers;
      return sum + item.listing.price * qty;
    }, 0);
  }, [selected, travelers, nights]);

  const toggleSelect = (type: ItemType, listing: Listing) => {
    const compoundKey = `${type}-${listing.id}`;
    setSelected(prev => {
      const next = { ...prev };
      if (next[compoundKey]) {
        delete next[compoundKey];
      } else {
        // For flights, allow only one. For hotels, allow only one. Others can stack.
        if (type === 'flight' || type === 'hotel') {
          Object.keys(next).forEach(k => {
            if (k.startsWith(`${type}-`)) delete next[k];
          });
        }
        next[compoundKey] = { key: compoundKey, type, listing };
      }
      return next;
    });
  };

  const handleConfirm = async () => {
    setError(null);
    if (!user) { navigate('/auth'); return; }
    if (Object.keys(selected).length === 0) {
      setError('Add at least one flight, hotel, or activity to your trip.');
      return;
    }
    if (!startDate || !endDate) {
      setError('Please select your travel dates.');
      return;
    }
    setSubmitting(true);

    const tripName = `${dest.name} Trip`;
    const { data: trip, error: tripErr } = await supabase
      .from('trips')
      .insert({
        destination_key: dest.key,
        trip_name: tripName,
        start_date: startDate,
        end_date: endDate,
        travelers,
        total_price: totalPrice,
        currency: 'USD',
        status: 'confirmed',
      })
      .select('id')
      .single();

    if (tripErr || !trip) {
      setError(tripErr?.message ?? 'Could not save your trip. Please try again.');
      setSubmitting(false);
      return;
    }

    const items = Object.values(selected).map(item => {
      const qty = item.type === 'hotel' ? Math.max(1, nights) : travelers;
      return {
        trip_id: trip.id,
        item_type: item.type,
        title: item.listing.name,
        item_details: {
          description: item.listing.description,
          location: item.listing.location,
          tags: item.listing.tags,
          rating: item.listing.rating,
        },
        unit_price: item.listing.price,
        quantity: qty,
        total_price: item.listing.price * qty,
        image_index: item.listing.imageIndex,
      };
    });

    const { error: itemsErr } = await supabase.from('trip_items').insert(items);
    if (itemsErr) {
      setError(itemsErr.message);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    navigate('/trips');
  };

  const handleImgError = (k: string) => {
    setImgErrors(prev => new Set(prev).add(k));
  };

  const heroImage = getDestinationImage(dest.key, 0, 1200, 500);
  const gradient = getDestinationGradient(dest.key);

  return (
    <div className="animate-fade-in pb-32">
      {/* Hero with destination image */}
      <div className="relative h-72 sm:h-80 overflow-hidden" style={{ background: gradient }}>
        <img
          src={heroImage}
          alt={dest.name}
          className="img-cover"
          onError={() => handleImgError('hero')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="max-w-7xl mx-auto">
            <Link to="/destinations" className="inline-flex items-center gap-1 text-white/80 hover:text-white mb-3 text-sm">
              <ArrowLeft className="w-4 h-4" /> Back to destinations
            </Link>
            <div className="flex items-center gap-2 mb-2 text-primary-200 text-sm">
              <Sparkles className="w-4 h-4" /> Plan your trip
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Book your trip to {dest.name}</h1>
            <p className="text-slate-300 text-sm sm:text-base mt-1">{dest.tagline}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: config + listings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Trip config */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Destination</label>
                  <select
                    value={destKey}
                    onChange={e => { setDestKey(e.target.value); setSelected({}); }}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-slate-900"
                  >
                    {destinations.map(d => (
                      <option key={d.key} value={d.key}>{d.name}, {d.country}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Travelers</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2">
                    <button onClick={() => setTravelers(Math.max(1, travelers - 1))} className="p-1 rounded-lg hover:bg-slate-100">
                      <Minus className="w-4 h-4 text-slate-500" />
                    </button>
                    <span className="flex-1 text-center font-semibold text-slate-900 flex items-center justify-center gap-1.5">
                      <Users className="w-4 h-4 text-slate-400" /> {travelers}
                    </span>
                    <button onClick={() => setTravelers(travelers + 1)} className="p-1 rounded-lg hover:bg-slate-100">
                      <Plus className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Departure</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Return</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-slate-900"
                  />
                </div>
              </div>
              {nights > 0 && (
                <div className="mt-3 flex items-center gap-1.5 text-sm text-primary-700">
                  <Calendar className="w-4 h-4" /> {nights} night{nights !== 1 ? 's' : ''}
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {(Object.keys(bookingConfig) as BookingType[]).map(t => {
                const Icon = typeIcon[bookingConfig[t].itemType];
                const count = Object.values(selected).filter(i => i.type === bookingConfig[t].itemType).length;
                return (
                  <button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                      activeTab === t ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {bookingConfig[t].title}
                    {count > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === t ? 'bg-white/20 text-white' : 'bg-primary-100 text-primary-700'}`}>{count}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Listings */}
            <div className="space-y-4">
              {listings.map(listing => {
                const compoundKey = `${bookingConfig[activeTab].itemType}-${listing.id}`;
                const isSelected = !!selected[compoundKey];
                const imgSrc = getBookingImage(activeTab, dest.key, listing.imageIndex);
                const hasError = imgErrors.has(compoundKey);
                const Icon = typeIcon[bookingConfig[activeTab].itemType];
                return (
                  <div
                    key={listing.id}
                    className={`bg-white rounded-2xl overflow-hidden border transition-all ${
                      isSelected ? 'border-primary-500 ring-2 ring-primary-200 shadow-md' : 'border-slate-100 shadow-sm hover:shadow-md'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row">
                      <div className="relative sm:w-48 h-40 sm:h-auto flex-shrink-0" style={{ background: gradient }}>
                        {!hasError && imgSrc ? (
                          <img src={imgSrc} alt={listing.name} onError={() => handleImgError(compoundKey)} className="img-cover" loading="lazy" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-white/30 text-4xl font-bold">{listing.name.charAt(0)}</span>
                          </div>
                        )}
                        <div className={`absolute top-3 left-3 w-8 h-8 bg-gradient-to-br ${typeAccent[activeTab]} rounded-lg flex items-center justify-center shadow-lg`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="text-lg font-bold text-slate-900">{listing.name}</h3>
                            <p className="text-sm text-slate-500 mt-0.5">{listing.description}</p>
                          </div>
                          <div className="flex items-center gap-1 text-amber-500 flex-shrink-0">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span className="font-semibold text-slate-700 text-sm">{listing.rating}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                          <MapPin className="w-3.5 h-3.5" /> {listing.location}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {listing.tags.map(t => (
                            <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs">{t}</span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div>
                            <span className="text-xl font-bold text-slate-900">${listing.price}</span>
                            <span className="text-xs text-slate-500"> {listing.priceUnit}</span>
                          </div>
                          <button
                            onClick={() => toggleSelect(bookingConfig[activeTab].itemType, listing)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                              isSelected
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-primary-600 text-white hover:bg-primary-700'
                            }`}
                          >
                            {isSelected ? (<><Check className="w-4 h-4" /> Added</>) : (<>Add <Plus className="w-4 h-4" /></>)}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: trip summary */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-20 space-y-4">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <div className="flex items-center gap-2 mb-1">
                    <ShoppingCart className="w-5 h-5 text-primary-600" />
                    <h3 className="font-bold text-slate-900">Your Trip</h3>
                  </div>
                  <p className="text-sm text-slate-500">{dest.name}</p>
                </div>

                {Object.keys(selected).length === 0 ? (
                  <div className="p-8 text-center">
                    <Luggage className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">Pick a flight, hotel, or activity to start building your trip.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {Object.values(selected).map(item => {
                      const qty = item.type === 'hotel' ? Math.max(1, nights) : travelers;
                      const lineTotal = item.listing.price * qty;
                      const Icon = typeIcon[item.type];
                      return (
                        <div key={item.key} className="p-4 flex items-start gap-3">
                          <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Icon className="w-4 h-4 text-slate-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 text-sm truncate">{item.listing.name}</p>
                            <p className="text-xs text-slate-500">${item.listing.price} × {qty}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-semibold text-slate-900 text-sm">${lineTotal}</p>
                            <button
                              onClick={() => toggleSelect(item.type, item.listing)}
                              className="text-xs text-slate-400 hover:text-red-500 inline-flex items-center gap-0.5 mt-0.5"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {Object.keys(selected).length > 0 && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-500">Travelers</span>
                      <span className="text-sm font-medium text-slate-900">{travelers}</span>
                    </div>
                    {nights > 0 && (
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-slate-500">Nights</span>
                        <span className="text-sm font-medium text-slate-900">{nights}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200">
                      <span className="font-bold text-slate-900">Total</span>
                      <span className="text-2xl font-bold text-primary-700">${totalPrice.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">{error}</div>
              )}

              <button
                onClick={handleConfirm}
                disabled={submitting || Object.keys(selected).length === 0}
                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-primary-600 text-white font-semibold rounded-2xl hover:bg-primary-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-primary-600/25"
              >
                {submitting ? 'Confirming...' : (<>Confirm Booking <ArrowRight className="w-5 h-5" /></>)}
              </button>
              <p className="text-xs text-center text-slate-400">No payment required — your trip is saved to your account.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
