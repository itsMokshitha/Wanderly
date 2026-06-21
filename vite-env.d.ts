import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Heart, ArrowRight } from 'lucide-react';
import type { Destination } from '../lib/destinations';
import { getDestinationImage, getDestinationGradient } from '../lib/images';

interface Props {
  destination: Destination;
  variant?: 'grid' | 'hero' | 'compact';
}

export default function DestinationCard({ destination: dest, variant = 'grid' }: Props) {
  const [imgError, setImgError] = useState(false);
  const [saved, setSaved] = useState(false);
  const imgSrc = getDestinationImage(dest.key, 0);
  const gradient = getDestinationGradient(dest.key);

  if (variant === 'hero') {
    return (
      <Link
        to={`/destinations/${dest.key}`}
        className="group relative block rounded-2xl overflow-hidden h-80 sm:h-96 animate-fade-in"
      >
        <div className="absolute inset-0" style={{ background: gradient }}>
          {!imgError && imgSrc && (
            <img
              src={imgSrc}
              alt={dest.name}
              onError={() => setImgError(true)}
              className="img-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
          )}
          {imgError || !imgSrc ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white/30 text-6xl font-bold">{dest.name.charAt(0)}</span>
            </div>
          ) : null}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-primary-300" />
                <span className="text-primary-200 text-sm font-medium">{dest.country}</span>
                <span className="text-primary-300/60">|</span>
                <span className="text-primary-200 text-sm">{dest.region}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-1">{dest.name}</h2>
              <p className="text-slate-300 text-sm sm:text-base max-w-xl">{dest.tagline}</p>
            </div>
            <div className="flex items-center gap-2 text-amber-400">
              <Star className="w-5 h-5 fill-amber-400" />
              <span className="font-bold text-lg">{dest.rating}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link
        to={`/destinations/${dest.key}`}
        className="group flex items-center gap-4 p-3 rounded-xl hover:bg-white/80 transition-all"
      >
        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0" style={{ background: gradient }}>
          {!imgError && imgSrc ? (
            <img src={getDestinationImage(dest.key, 0, 160, 160)} alt={dest.name} onError={() => setImgError(true)} className="img-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-white/40 text-xl font-bold">{dest.name.charAt(0)}</span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-slate-900 truncate">{dest.name}</h4>
          <p className="text-sm text-slate-500">{dest.country}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary-600 transition-colors" />
      </Link>
    );
  }

  return (
    <Link
      to={`/destinations/${dest.key}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 animate-slide-up"
    >
      <div className="relative h-52 overflow-hidden" style={{ background: gradient }}>
        {!imgError && imgSrc ? (
          <img
            src={imgSrc}
            alt={dest.name}
            onError={() => setImgError(true)}
            className="img-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/30 text-5xl font-bold">{dest.name.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <button
          onClick={e => { e.preventDefault(); setSaved(!saved); }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all ${
            saved ? 'bg-red-500 text-white' : 'bg-white/80 text-slate-600 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-white' : ''}`} />
        </button>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <div className="px-2 py-1 glass-dark rounded-full text-xs font-medium text-white flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {dest.rating}
          </div>
          <div className="px-2 py-1 glass-dark rounded-full text-xs text-white">
            ~${dest.avgCostPerDay}/day
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{dest.name}</h3>
          <span className="text-xs text-slate-400">{dest.bestSeason}</span>
        </div>
        <p className="text-sm text-slate-500 mb-3">{dest.country} &middot; {dest.tagline}</p>
        <div className="flex flex-wrap gap-1.5">
          {dest.categories.slice(0, 3).map(c => (
            <span key={c} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs capitalize">
              {c}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
