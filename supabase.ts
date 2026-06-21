import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Edit3, Save, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ full_name: '', bio: '', home_city: '', preferred_currency: 'USD', travel_style: 'balanced' });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
      if (data) setProfile({ full_name: data.full_name ?? '', bio: data.bio ?? '', home_city: data.home_city ?? '', preferred_currency: data.preferred_currency ?? 'USD', travel_style: data.travel_style ?? 'balanced' });
    });
  }, [user]);

  if (!user) {
    navigate('/auth');
    return null;
  }

  const handleSave = async () => {
    setLoading(true);
    await supabase.from('profiles').upsert({ id: user.id, ...profile });
    setEditing(false);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="gradient-hero px-6 py-8 relative">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center border-2 border-white/30">
              {profile.full_name ? (
                <span className="text-2xl font-bold text-white">{profile.full_name.charAt(0).toUpperCase()}</span>
              ) : (
                <User className="w-8 h-8 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{profile.full_name || 'Traveler'}</h1>
              <div className="flex items-center gap-2 text-primary-200 text-sm">
                <Mail className="w-4 h-4" /> {user.email}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Profile Settings</h2>
            {editing ? (
              <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50">
                <Save className="w-4 h-4" /> {loading ? 'Saving...' : 'Save'}
              </button>
            ) : (
              <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors">
                <Edit3 className="w-4 h-4" /> Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={profile.full_name}
                onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))}
                disabled={!editing}
                className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Home City</label>
              <input
                type="text"
                value={profile.home_city}
                onChange={e => setProfile(p => ({ ...p, home_city: e.target.value }))}
                disabled={!editing}
                className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50 disabled:text-slate-500"
                placeholder="e.g., New York"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Currency</label>
              <select
                value={profile.preferred_currency}
                onChange={e => setProfile(p => ({ ...p, preferred_currency: e.target.value }))}
                disabled={!editing}
                className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="JPY">JPY</option>
                <option value="AUD">AUD</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Travel Style</label>
              <select
                value={profile.travel_style}
                onChange={e => setProfile(p => ({ ...p, travel_style: e.target.value }))}
                disabled={!editing}
                className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50"
              >
                <option value="budget">Budget</option>
                <option value="balanced">Balanced</option>
                <option value="luxury">Luxury</option>
                <option value="adventure">Adventure</option>
                <option value="cultural">Cultural</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
            <textarea
              value={profile.bio}
              onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
              disabled={!editing}
              rows={3}
              className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50 resize-none"
              placeholder="Tell us about your travel style..."
            />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={async () => { await signOut(); navigate('/'); }}
              className="flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
