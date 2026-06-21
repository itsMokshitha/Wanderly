import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { destinations, regions, categoryFilters } from '../lib/destinations';
import DestinationCard from '../components/DestinationCard';

export default function DestinationsPage() {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<'rating' | 'cost'>('rating');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = destinations
    .filter(d => {
      const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase()) || d.highlights.some(h => h.toLowerCase().includes(search.toLowerCase()));
      const matchRegion = region === 'All' || d.region === region;
      const matchCat = category === 'All' || d.categories.includes(category);
      return matchSearch && matchRegion && matchCat;
    })
    .sort((a, b) => sort === 'rating' ? b.rating - a.rating : a.avgCostPerDay - b.avgCostPerDay);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Destinations</h1>
          <p className="text-slate-500 mt-1">Discover {destinations.length}+ incredible places worldwide</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            showFilters ? 'bg-primary-50 text-primary-700' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 mb-6 shadow-sm border border-slate-100">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, country, or attraction..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
          />
        </div>

        {showFilters && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Region</label>
              <div className="flex flex-wrap gap-2">
                {regions.map(r => (
                  <button
                    key={r}
                    onClick={() => setRegion(r)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      region === r ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {categoryFilters.map(c => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize transition-all ${
                      category === c ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sort by</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setSort('rating')}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    sort === 'rating' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Top Rated
                </button>
                <button
                  onClick={() => setSort('cost')}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    sort === 'cost' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Budget Friendly
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mb-4 text-sm text-slate-500">{filtered.length} destination{filtered.length !== 1 ? 's' : ''} found</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map(d => <DestinationCard key={d.key} destination={d} />)}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-slate-400 text-lg">No destinations match your filters.</p>
          <button onClick={() => { setSearch(''); setRegion('All'); setCategory('All'); }} className="mt-4 text-primary-600 font-medium hover:text-primary-700">
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
