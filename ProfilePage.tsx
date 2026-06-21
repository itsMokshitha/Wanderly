import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, MapPin, TrendingUp, ArrowRight, Globe, Shield, Zap } from 'lucide-react';
import { destinations, regions } from '../lib/destinations';
import DestinationCard from '../components/DestinationCard';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');

  const filtered = destinations.filter(d => {
    const matchesSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase());
    const matchesRegion = selectedRegion === 'All' || d.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const featured = destinations.slice(0, 4);
  const topRated = [...destinations].sort((a, b) => b.rating - a.rating).slice(0, 6);

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-sky-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-primary-200 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Travel Intelligence
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              Discover Your Next<br />
              <span className="bg-gradient-to-r from-sky-400 via-primary-400 to-primary-300 bg-clip-text text-transparent">
                Great Adventure
              </span>
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-8">
              Explore 1000+ destinations, generate smart itineraries, book flights & hotels, track budgets, and create lasting travel memories — all in one platform.
            </p>

            {/* Search */}
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search destinations, cities, or countries..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white/15 transition-all text-lg"
              />
            </div>
          </div>

          {/* Region Pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {regions.map(r => (
              <button
                key={r}
                onClick={() => setSelectedRegion(r)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedRegion === r
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search Results */}
      {search && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">
            Results for "{search}" ({filtered.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map(d => <DestinationCard key={d.key} destination={d} />)}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-500">No destinations found. Try a different search.</div>
          )}
        </section>
      )}

      {/* Featured Destinations */}
      {!search && (
        <>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Featured Destinations</h2>
                <p className="text-slate-500 mt-1">Handpicked by our AI for unforgettable experiences</p>
              </div>
              <Link to="/destinations" className="flex items-center gap-1 text-primary-600 font-medium hover:text-primary-700 transition-colors">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <DestinationCard destination={featured[0]} variant="hero" />
              <DestinationCard destination={featured[1]} variant="hero" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map(d => <DestinationCard key={d.key} destination={d} />)}
            </div>
          </section>

          {/* Top Rated */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Top Rated</h2>
                  <p className="text-slate-500">Highest rated destinations worldwide</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {topRated.map(d => <DestinationCard key={d.key} destination={d} />)}
            </div>
          </section>

          {/* Features */}
          <section className="bg-white border-y border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-slate-900 mb-3">Everything you need to travel smarter</h2>
                <p className="text-slate-500 max-w-2xl mx-auto">One platform for planning, booking, budgeting, and reliving your adventures</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { icon: Globe, title: 'Smart Discovery', desc: 'AI-curated destinations with personalized recommendations based on your travel style and preferences.', color: 'bg-primary-100 text-primary-600' },
                  { icon: MapPin, title: 'AI Itineraries', desc: 'Generate detailed day-by-day itineraries tailored to your interests, budget, and travel dates.', color: 'bg-emerald-100 text-emerald-600' },
                  { icon: Shield, title: 'Secure Booking', desc: 'Book flights, hotels, restaurants, and activities all in one place with secure authentication.', color: 'bg-amber-100 text-amber-600' },
                ].map(f => (
                  <div key={f.title} className="text-center p-6 rounded-2xl hover:bg-slate-50 transition-colors">
                    <div className={`w-14 h-14 ${f.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                      <f.icon className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                    <p className="text-slate-500">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="gradient-hero">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
              <Zap className="w-10 h-10 text-amber-400 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-3">Ready to explore?</h2>
              <p className="text-slate-300 mb-8 max-w-xl mx-auto">Start planning your dream trip with AI-powered recommendations and smart budgeting tools.</p>
              <Link
                to="/destinations"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-700 font-bold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
              >
                Start Exploring <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
