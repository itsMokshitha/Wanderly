import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Sparkles, MapPin, Users, DollarSign, ChevronDown, ChevronUp, Trash2, Save } from 'lucide-react';
import { destinations, getDestination } from '../lib/destinations';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { Destination } from '../lib/destinations';

interface ItineraryDay {
  day: number;
  title: string;
  activities: { time: string; activity: string; location: string; duration: string; cost: number }[];
}

const itineraryTemplates: Record<string, (dest: Destination) => ItineraryDay[]> = {
  '3-day': (dest) => [
    {
      day: 1, title: 'Arrival & First Impressions',
      activities: [
        { time: '10:00', activity: 'Arrive and check into hotel', location: 'City Center', duration: '2h', cost: 0 },
        { time: '13:00', activity: `Lunch at local ${dest.categories.includes('food') ? 'culinary gem' : 'restaurant'}`, location: dest.highlights[1] ?? 'Downtown', duration: '1.5h', cost: 35 },
        { time: '15:00', activity: `Explore ${dest.highlights[0]}`, location: dest.highlights[0], duration: '3h', cost: 20 },
        { time: '19:00', activity: 'Sunset walk and dinner', location: 'Scenic Point', duration: '2h', cost: 50 },
      ],
    },
    {
      day: 2, title: 'Deep Dive into Culture',
      activities: [
        { time: '09:00', activity: `Visit ${dest.highlights[1]}`, location: dest.highlights[1], duration: '2.5h', cost: 25 },
        { time: '12:00', activity: 'Local market & street food', location: 'Central Market', duration: '1.5h', cost: 20 },
        { time: '14:00', activity: `Discover ${dest.highlights[2] ?? 'Old Town'}`, location: dest.highlights[2] ?? 'Historic District', duration: '3h', cost: 15 },
        { time: '18:00', activity: 'Cooking class or food tour', location: 'Local Kitchen', duration: '2h', cost: 60 },
      ],
    },
    {
      day: 3, title: 'Hidden Gems & Departure',
      activities: [
        { time: '08:00', activity: `Morning at ${dest.highlights[3] ?? 'Local Park'}`, location: dest.highlights[3] ?? 'Green Space', duration: '2h', cost: 10 },
        { time: '10:30', activity: `Final stop: ${dest.highlights[4] ?? 'Shopping District'}`, location: dest.highlights[4] ?? 'Market Street', duration: '2h', cost: 30 },
        { time: '13:00', activity: 'Farewell lunch', location: 'Top-rated local spot', duration: '1.5h', cost: 40 },
        { time: '15:00', activity: 'Head to airport', location: 'Airport', duration: '1h', cost: 25 },
      ],
    },
  ],
  '5-day': (dest) => [
    {
      day: 1, title: 'Welcome & Orientation',
      activities: [
        { time: '10:00', activity: 'Hotel check-in & freshen up', location: 'City Center', duration: '1.5h', cost: 0 },
        { time: '12:00', activity: `Orientation walk around ${dest.highlights[0]}`, location: dest.highlights[0], duration: '2h', cost: 0 },
        { time: '14:30', activity: 'Local lunch experience', location: 'Traditional District', duration: '1.5h', cost: 30 },
        { time: '17:00', activity: 'Scenic viewpoint visit', location: 'Panorama Point', duration: '1.5h', cost: 10 },
        { time: '19:30', activity: 'Welcome dinner', location: 'Top Restaurant', duration: '2h', cost: 55 },
      ],
    },
    {
      day: 2, title: 'Cultural Immersion',
      activities: [
        { time: '09:00', activity: `Guided tour of ${dest.highlights[0]}`, location: dest.highlights[0], duration: '3h', cost: 35 },
        { time: '12:30', activity: 'Lunch at museum cafe', location: 'Museum Quarter', duration: '1h', cost: 25 },
        { time: '14:00', activity: `Visit ${dest.highlights[1]}`, location: dest.highlights[1], duration: '2.5h', cost: 20 },
        { time: '17:00', activity: 'Artisan workshop or local craft', location: 'Craft District', duration: '2h', cost: 45 },
        { time: '19:30', activity: 'Dinner with local music', location: 'Cultural Center', duration: '2h', cost: 40 },
      ],
    },
    {
      day: 3, title: 'Nature & Adventure',
      activities: [
        { time: '07:00', activity: 'Sunrise hike or morning jog', location: 'Nature Trail', duration: '1.5h', cost: 0 },
        { time: '09:00', activity: 'Adventure activity', location: dest.highlights[3] ?? 'Adventure Zone', duration: '3h', cost: 80 },
        { time: '13:00', activity: 'Picnic lunch', location: 'Scenic Park', duration: '1h', cost: 20 },
        { time: '15:00', activity: `Explore ${dest.highlights[2] ?? 'Natural Wonder'}`, location: dest.highlights[2] ?? 'Nature Area', duration: '2.5h', cost: 15 },
        { time: '18:30', activity: 'Sunset experience', location: 'Best Viewpoint', duration: '1.5h', cost: 10 },
      ],
    },
    {
      day: 4, title: 'Hidden Gems & Local Life',
      activities: [
        { time: '09:30', activity: 'Local market exploration', location: 'Central Market', duration: '2h', cost: 25 },
        { time: '12:00', activity: 'Street food tour', location: 'Food Street', duration: '2h', cost: 35 },
        { time: '14:30', activity: 'Neighborhood walking tour', location: 'Off-the-beaten-path', duration: '2h', cost: 15 },
        { time: '17:00', activity: 'Spa or relaxation', location: 'Wellness Center', duration: '2h', cost: 60 },
        { time: '19:30', activity: 'Night food crawl', location: 'Night Market', duration: '2h', cost: 30 },
      ],
    },
    {
      day: 5, title: 'Final Moments',
      activities: [
        { time: '08:00', activity: 'Last sunrise experience', location: 'Rooftop / viewpoint', duration: '1h', cost: 0 },
        { time: '09:30', activity: 'Souvenir shopping', location: dest.highlights[4] ?? 'Shopping Street', duration: '1.5h', cost: 50 },
        { time: '11:30', activity: 'Farewell brunch', location: 'Cafe District', duration: '1.5h', cost: 35 },
        { time: '13:30', activity: `Final photo stop at ${dest.highlights[0]}`, location: dest.highlights[0], duration: '1h', cost: 0 },
        { time: '15:00', activity: 'Depart for airport', location: 'Airport', duration: '1h', cost: 30 },
      ],
    },
  ],
  '7-day': (dest) => [
    ...itineraryTemplates['5-day'](dest),
    {
      day: 6, title: 'Day Trip & Excursion',
      activities: [
        { time: '07:00', activity: 'Early departure for day trip', location: 'Nearby Town', duration: '1.5h', cost: 40 },
        { time: '09:00', activity: 'Explore nearby attraction', location: 'Regional Highlight', duration: '3h', cost: 25 },
        { time: '13:00', activity: 'Countryside lunch', location: 'Village Restaurant', duration: '1.5h', cost: 30 },
        { time: '15:00', activity: 'Cultural site visit', location: 'Heritage Site', duration: '2h', cost: 15 },
        { time: '18:00', activity: 'Return and relax', location: 'Hotel', duration: '1h', cost: 0 },
        { time: '19:30', activity: 'Dinner at hotel', location: 'Hotel Restaurant', duration: '1.5h', cost: 45 },
      ],
    },
    {
      day: 7, title: 'Leisure & Farewell',
      activities: [
        { time: '09:00', activity: 'Sleep in and leisurely breakfast', location: 'Hotel', duration: '1.5h', cost: 20 },
        { time: '11:00', activity: 'Last-minute exploration', location: 'Unvisited District', duration: '2h', cost: 10 },
        { time: '13:30', activity: 'Grand farewell lunch', location: 'Best Restaurant', duration: '2h', cost: 65 },
        { time: '16:00', activity: 'Pack and check out', location: 'Hotel', duration: '1h', cost: 0 },
        { time: '17:30', activity: 'Airport transfer', location: 'Airport', duration: '1h', cost: 30 },
      ],
    },
  ],
};

export default function ItineraryPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedDest, setSelectedDest] = useState(params.get('destination') ?? '');
  const [duration, setDuration] = useState<'3-day' | '5-day' | '7-day'>('5-day');
  const [travelStyle, setTravelStyle] = useState('balanced');
  const [itinerary, setItinerary] = useState<ItineraryDay[]>([]);
  const [generating, setGenerating] = useState(false);
  const [expandedDay, setExpandedDay] = useState<number | null>(1);
  const [saving, setSaving] = useState(false);

  const dest = getDestination(selectedDest);

  const generateItinerary = () => {
    if (!dest) return;
    setGenerating(true);
    setTimeout(() => {
      const template = itineraryTemplates[duration](dest);
      setItinerary(template);
      setExpandedDay(1);
      setGenerating(false);
    }, 1500);
  };

  useEffect(() => {
    if (dest) generateItinerary();
  }, []);

  const totalCost = itinerary.reduce((sum, day) => sum + day.activities.reduce((s, a) => s + a.cost, 0), 0);

  const handleSave = async () => {
    if (!user || !dest) { navigate('/auth'); return; }
    setSaving(true);
    await supabase.from('itineraries').insert({
      user_id: user.id,
      destination_key: dest.key,
      title: `${dest.name} ${duration} Itinerary`,
      days: itinerary,
    });
    setSaving(false);
  };

  const removeActivity = (dayIdx: number, actIdx: number) => {
    setItinerary(prev => prev.map((d, i) => i === dayIdx ? { ...d, activities: d.activities.filter((_, j) => j !== actIdx) } : d));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-primary-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">AI Itinerary Generator</h1>
          <p className="text-slate-500">Create personalized travel plans in seconds</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-900 mb-4">Trip Settings</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Destination</label>
                <select
                  value={selectedDest}
                  onChange={e => setSelectedDest(e.target.value)}
                  className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select destination</option>
                  {destinations.map(d => <option key={d.key} value={d.key}>{d.name}, {d.country}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Duration</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['3-day', '5-day', '7-day'] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => setDuration(d)}
                      className={`py-2 rounded-xl text-sm font-medium transition-all ${duration === d ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {d.replace('-day', ' Days')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Travel Style</label>
                <div className="space-y-1.5">
                  {[
                    { key: 'budget', label: 'Budget', icon: DollarSign },
                    { key: 'balanced', label: 'Balanced', icon: Users },
                    { key: 'luxury', label: 'Luxury', icon: Sparkles },
                  ].map(s => (
                    <button
                      key={s.key}
                      onClick={() => setTravelStyle(s.key)}
                      className={`w-full flex items-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                        travelStyle === s.key ? 'bg-primary-50 text-primary-700 border border-primary-200' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <s.icon className="w-4 h-4" /> {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={generateItinerary}
                disabled={!selectedDest || generating}
                className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {generating ? 'Generating...' : 'Generate Itinerary'}
              </button>
            </div>
          </div>

          {itinerary.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-3">Trip Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Duration</span><span className="font-medium">{itinerary.length} days</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Activities</span><span className="font-medium">{itinerary.reduce((s, d) => s + d.activities.length, 0)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Est. Cost</span><span className="font-bold text-primary-600">${totalCost}</span></div>
              </div>
              <button
                onClick={handleSave}
                disabled={saving || !user}
                className="w-full mt-4 py-2.5 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Itinerary'}
              </button>
            </div>
          )}
        </div>

        {/* Itinerary Timeline */}
        <div className="lg:col-span-3 space-y-4">
          {generating && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4" />
              <p className="text-slate-500">Crafting your perfect itinerary...</p>
            </div>
          )}

          {!generating && itinerary.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
              <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 mb-2">Select a destination to start</h3>
              <p className="text-slate-500">Choose your destination and preferences to generate a personalized AI itinerary.</p>
            </div>
          )}

          {itinerary.map((day, dayIdx) => (
            <div key={day.day} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <button
                onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
                className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center font-bold text-primary-700">
                    {day.day}
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-slate-900">Day {day.day}: {day.title}</h3>
                    <p className="text-sm text-slate-500">{day.activities.length} activities &middot; ${day.activities.reduce((s, a) => s + a.cost, 0)}</p>
                  </div>
                </div>
                {expandedDay === day.day ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
              </button>

              {expandedDay === day.day && (
                <div className="px-5 pb-5 space-y-3 animate-fade-in">
                  {day.activities.map((act, actIdx) => (
                    <div key={actIdx} className="flex items-start gap-4 p-3 rounded-xl bg-slate-50 group">
                      <div className="flex-shrink-0 w-16 text-center">
                        <div className="text-sm font-bold text-primary-600">{act.time}</div>
                        <div className="text-xs text-slate-400">{act.duration}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-900">{act.activity}</div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <MapPin className="w-3 h-3" /> {act.location}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-700">${act.cost}</span>
                        <button onClick={() => removeActivity(dayIdx, actIdx)} className="p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
