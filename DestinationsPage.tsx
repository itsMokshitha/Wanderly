import { useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Plane, Hotel, UtensilsCrossed, Mountain, Search, Star, MapPin, Check, ArrowRight } from 'lucide-react';
import { getDestination } from '../lib/destinations';
import { getBookingImage } from '../lib/images';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

type BookingType = 'flights' | 'hotels' | 'restaurants' | 'activities';

const bookingConfig: Record<BookingType, { icon: typeof Plane; title: string; subtitle: string; color: string; gradient: string }> = {
  flights: { icon: Plane, title: 'Flights', subtitle: 'Find the best flights to your destination', color: 'bg-sky-100 text-sky-600', gradient: 'linear-gradient(135deg, #0ea5e9 0%, #38bdf8 50%, #7dd3fc 100%)' },
  hotels: { icon: Hotel, title: 'Hotels & Resorts', subtitle: 'Discover perfect stays for your trip', color: 'bg-emerald-100 text-emerald-600', gradient: 'linear-gradient(135deg, #059669 0%, #34d399 50%, #6ee7b7 100%)' },
  restaurants: { icon: UtensilsCrossed, title: 'Restaurants', subtitle: 'Taste the local cuisine', color: 'bg-orange-100 text-orange-600', gradient: 'linear-gradient(135deg, #ea580c 0%, #fb923c 50%, #fdba74 100%)' },
  activities: { icon: Mountain, title: 'Activities & Experiences', subtitle: 'Book unforgettable adventures', color: 'bg-violet-100 text-violet-600', gradient: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 50%, #c4b5fd 100%)' },
};

interface Listing {
  id: string;
  name: string;
  description: string;
  rating: number;
  reviews: number;
  price: number;
  priceUnit: string;
  imageIndex: number;
  tags: string[];
  location: string;
}

function generateListings(type: BookingType, destKey: string): Listing[] {
  const dest = getDestination(destKey);
  const city = dest?.name ?? 'City';
  const country = dest?.country ?? 'Country';

  const templates: Record<BookingType, Listing[]> = {
    flights: [
      { id: 'f1', name: `${country} Airways Direct`, description: `Non-stop flight to ${city} with premium economy`, rating: 4.5, reviews: 2840, price: 450, priceUnit: 'round trip', imageIndex: 0, tags: ['Direct', 'Wi-Fi', 'Meals included'], location: city },
      { id: 'f2', name: 'SkyConnect Economy', description: '1-stop flight with short layover', rating: 4.2, reviews: 1560, price: 320, priceUnit: 'round trip', imageIndex: 1, tags: ['1 Stop', 'Economy', '20kg baggage'], location: city },
      { id: 'f3', name: 'GlobalWings Business', description: `Premium business class to ${city}`, rating: 4.8, reviews: 980, price: 1200, priceUnit: 'round trip', imageIndex: 2, tags: ['Business', 'Lounge access', 'Flat bed'], location: city },
      { id: 'f4', name: 'BudgetJet Express', description: 'Affordable flight with basic amenities', rating: 3.8, reviews: 3200, price: 220, priceUnit: 'round trip', imageIndex: 3, tags: ['Budget', 'Carry-on only', 'No frills'], location: city },
    ],
    hotels: [
      { id: 'h1', name: `The Grand ${city} Hotel`, description: `5-star luxury hotel in the heart of ${city}`, rating: 4.9, reviews: 1200, price: 280, priceUnit: '/night', imageIndex: 0, tags: ['5-Star', 'Pool', 'Spa', 'City view'], location: 'City Center' },
      { id: 'h2', name: `${city} Boutique Inn`, description: 'Charming boutique hotel with local character', rating: 4.6, reviews: 850, price: 140, priceUnit: '/night', imageIndex: 1, tags: ['Boutique', 'Breakfast', 'Rooftop'], location: 'Historic District' },
      { id: 'h3', name: `${city} Beachfront Resort`, description: 'Stunning resort with ocean views', rating: 4.7, reviews: 620, price: 220, priceUnit: '/night', imageIndex: 2, tags: ['Beachfront', 'All-inclusive', 'Water sports'], location: 'Coastal Area' },
      { id: 'h4', name: `Smart Stay ${city}`, description: 'Modern budget hotel with great amenities', rating: 4.3, reviews: 2100, price: 65, priceUnit: '/night', imageIndex: 3, tags: ['Budget', 'Wi-Fi', 'Central'], location: 'Downtown' },
      { id: 'h5', name: `${city} Heritage Villa`, description: 'Restored heritage villa with garden', rating: 4.8, reviews: 340, price: 350, priceUnit: '/night', imageIndex: 4, tags: ['Heritage', 'Garden', 'Private pool'], location: 'Old Town' },
    ],
    restaurants: [
      { id: 'r1', name: `Chef's Table ${city}`, description: 'Michelin-star fine dining experience', rating: 4.9, reviews: 450, price: 95, priceUnit: '/person', imageIndex: 0, tags: ['Michelin', 'Tasting menu', 'Wine pairing'], location: 'Gastronomy District' },
      { id: 'r2', name: `${city} Street Food Market`, description: 'Authentic local street food experience', rating: 4.5, reviews: 2800, price: 15, priceUnit: '/person', imageIndex: 1, tags: ['Street food', 'Local', 'Casual'], location: 'Market Square' },
      { id: 'r3', name: `Seaside Grill ${city}`, description: 'Fresh seafood with ocean views', rating: 4.6, reviews: 680, price: 55, priceUnit: '/person', imageIndex: 2, tags: ['Seafood', 'Ocean view', 'Sunset'], location: 'Waterfront' },
      { id: 'r4', name: `${city} Garden Bistro`, description: 'Farm-to-table dining in a garden setting', rating: 4.4, reviews: 920, price: 40, priceUnit: '/person', imageIndex: 3, tags: ['Organic', 'Garden', 'Vegetarian options'], location: 'Green Quarter' },
    ],
    activities: [
      { id: 'a1', name: `${city} City Walking Tour`, description: 'Guided tour through historic highlights', rating: 4.7, reviews: 1500, price: 35, priceUnit: '/person', imageIndex: 0, tags: ['Walking', 'History', 'Guide included'], location: 'City Center' },
      { id: 'a2', name: `${city} Sunset Cruise`, description: 'Scenic cruise with drinks and music', rating: 4.8, reviews: 890, price: 75, priceUnit: '/person', imageIndex: 1, tags: ['Cruise', 'Sunset', 'Drinks'], location: 'Harbor' },
      { id: 'a3', name: `${city} Cooking Class`, description: 'Learn to cook authentic local dishes', rating: 4.6, reviews: 670, price: 60, priceUnit: '/person', imageIndex: 2, tags: ['Cooking', 'Hands-on', 'Meal included'], location: 'Culinary School' },
      { id: 'a4', name: `${city} Adventure Day`, description: 'Thrilling outdoor adventure package', rating: 4.5, reviews: 430, price: 120, priceUnit: '/person', imageIndex: 3, tags: ['Adventure', 'Outdoor', 'Equipment provided'], location: 'Adventure Zone' },
      { id: 'a5', name: `${city} Art & Museum Pass`, description: 'Access to top museums and galleries', rating: 4.4, reviews: 1100, price: 45, priceUnit: '/person', imageIndex: 4, tags: ['Culture', 'Museums', 'Skip the line'], location: 'Museum Quarter' },
    ],
  };

  return templates[type];
}

export default function BookingsPage() {
  const { type } = useParams<{ type: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const bookingType = (type ?? 'flights') as BookingType;
  const destKey = params.get('destination') ?? '';
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'price-low' | 'price-high'>('rating');
  const [booked, setBooked] = useState<Set<string>>(new Set());
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());

  const config = bookingConfig[bookingType];
  const listings = generateListings(bookingType, destKey)
    .filter(l => !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.description.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price-low') return a.price - b.price;
      return b.price - a.price;
    });

  const handleBook = async (listing: Listing) => {
    if (!user) { navigate('/auth'); return; }
    setBookingLoading(listing.id);
    await supabase.from('bookings').insert({
      user_id: user.id,
      booking_type: bookingType === 'flights' ? 'flight' : bookingType === 'hotels' ? 'hotel' : bookingType === 'restaurants' ? 'restaurant' : 'activity',
      destination_key: destKey || 'general',
      title: listing.name,
      details: { description: listing.description, location: listing.location, tags: listing.tags },
      total_price: listing.price,
      status: 'confirmed',
    });
    setBooked(prev => new Set(prev).add(listing.id));
    setBookingLoading(null);
  };

  const handleImgError = (id: string) => {
    setImgErrors(prev => new Set(prev).add(id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className={`w-12 h-12 ${config.color} rounded-2xl flex items-center justify-center`}>
          <config.icon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{config.title}</h1>
          <p className="text-slate-500">{config.subtitle}</p>
        </div>
      </div>

      {/* Type Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
        {(Object.keys(bookingConfig) as BookingType[]).map(t => (
          <button
            key={t}
            onClick={() => navigate(`/bookings/${t}${destKey ? `?destination=${destKey}` : ''}`)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              bookingType === t ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {(() => { const Icon = bookingConfig[t].icon; return <Icon className="w-4 h-4" />; })()}
            {bookingConfig[t].title}
          </button>
        ))}
      </div>

      {/* Search & Sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${config.title.toLowerCase()}...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div className="flex gap-2">
          {(['rating', 'price-low', 'price-high'] as const).map(s => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                sortBy === s ? 'bg-primary-50 text-primary-700 border border-primary-200' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s === 'rating' ? 'Top Rated' : s === 'price-low' ? 'Price: Low' : 'Price: High'}
            </button>
          ))}
        </div>
      </div>

      {/* Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {listings.map(listing => {
          const imgSrc = getBookingImage(bookingType, destKey, listing.imageIndex);
          const hasError = imgErrors.has(listing.id);
          return (
            <div key={listing.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-all">
              <div className="relative h-48 overflow-hidden" style={{ background: config.gradient }}>
                {!hasError && imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={listing.name}
                    onError={() => handleImgError(listing.id)}
                    className="img-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white/30 text-5xl font-bold">{listing.name.charAt(0)}</span>
                  </div>
                )}
                <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 glass-dark rounded-full text-sm">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-white font-medium">{listing.rating}</span>
                  <span className="text-white/60 text-xs">({listing.reviews})</span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-bold text-slate-900 mb-1">{listing.name}</h3>
                <p className="text-sm text-slate-500 mb-3">{listing.description}</p>

                <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                  <MapPin className="w-4 h-4" /> {listing.location}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {listing.tags.map(t => (
                    <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs">{t}</span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-slate-900">${listing.price}</span>
                    <span className="text-sm text-slate-500"> {listing.priceUnit}</span>
                  </div>

                  {booked.has(listing.id) ? (
                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-medium text-sm">
                      <Check className="w-4 h-4" /> Booked
                    </div>
                  ) : (
                    <button
                      onClick={() => handleBook(listing)}
                      disabled={bookingLoading === listing.id}
                      className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 text-sm"
                    >
                      {bookingLoading === listing.id ? 'Booking...' : <>Book Now <ArrowRight className="w-4 h-4" /></>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {listings.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <p>No results found. Try adjusting your search.</p>
        </div>
      )}
    </div>
  );
}
