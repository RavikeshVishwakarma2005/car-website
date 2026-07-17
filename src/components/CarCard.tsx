import React from 'react';
import { Heart, Fuel, Settings, Eye, Star } from 'lucide-react';
import { Car } from '../types';

interface CarCardProps {
  key?: string;
  car: Car;
  onViewDetails: (carId: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (carId: string) => void;
  onAddToCompare: (car: Car) => void;
  isInCompare: boolean;
}

export default function CarCard({
  car,
  onViewDetails,
  isWishlisted,
  onToggleWishlist,
  onAddToCompare,
  isInCompare
}: CarCardProps) {
  return (
    <div className="relative group rounded-2xl bg-zinc-950 border border-zinc-900 overflow-hidden hover:border-zinc-800 hover:shadow-2xl hover:shadow-amber-500/5 transition-all duration-300 flex flex-col h-full">
      
      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(car.id);
        }}
        className={`absolute top-4 right-4 z-10 p-2.5 rounded-full backdrop-blur-md border cursor-pointer transition-all duration-300 ${
          isWishlisted
            ? 'bg-amber-400 border-amber-400 text-black shadow-lg shadow-amber-400/20'
            : 'bg-black/40 border-white/10 text-zinc-300 hover:text-white hover:bg-black/70'
        }`}
      >
        <Heart className="h-4.5 w-4.5 stroke-[2]" fill={isWishlisted ? 'currentColor' : 'none'} />
      </button>

      {/* Car Type / Badge */}
      <div className="absolute top-4 left-4 z-10">
        <span className={`inline-block px-3 py-1 rounded-lg text-[10px] uppercase font-bold tracking-wider border ${
          car.type === 'EV'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : car.type === 'Hybrid'
            ? 'bg-teal-500/10 border-teal-500/20 text-teal-400'
            : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
        }`}>
          {car.type}
        </span>
      </div>

      {/* Car Image with Hover Effect */}
      <div className="relative h-56 bg-zinc-900 overflow-hidden cursor-pointer" onClick={() => onViewDetails(car.id)}>
        <img
          src={car.image}
          alt={`${car.brand} ${car.name}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-60" />
      </div>

      {/* Card Content */}
      <div className="p-6 flex flex-col flex-grow">
        
        {/* Brand & Model */}
        <div className="mb-2">
          <span className="text-xs uppercase font-semibold text-amber-400/80 tracking-widest font-display">
            {car.brand}
          </span>
          <h3 className="font-display font-bold text-xl text-white tracking-tight mt-0.5 group-hover:text-amber-400 transition-colors">
            {car.name}
          </h3>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-4 text-xs text-zinc-400">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400 stroke-1" />
          <span className="font-semibold text-zinc-200">{car.rating}</span>
          <span>({car.reviewsCount || 0} reviews)</span>
        </div>

        {/* Quick Specs */}
        <div className="grid grid-cols-2 gap-3 mb-6 p-3 rounded-xl bg-zinc-900/60 border border-zinc-900/80 text-xs text-zinc-400 font-sans">
          <div className="flex items-center gap-2">
            <Fuel className="h-4 w-4 text-zinc-500" />
            <span>{car.specs.range_or_mileage.split(' ')[0]} {car.type === 'EV' ? 'Range' : 'Est'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-zinc-500" />
            <span>{car.transmission}</span>
          </div>
          <div className="col-span-2 flex items-center gap-2 border-t border-zinc-900/80 pt-2 mt-1">
            <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider">Engine:</span>
            <span className="truncate text-zinc-300">{car.specs.engine}</span>
          </div>
        </div>

        {/* Price & Action Block */}
        <div className="mt-auto pt-4 border-t border-zinc-900 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider">MSRP Start</p>
            <p className="font-mono font-bold text-xl text-white">
              ${car.price.toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onAddToCompare(car)}
              className={`p-2 rounded-xl border cursor-pointer transition-all duration-200 ${
                isInCompare
                  ? 'bg-amber-400/10 border-amber-400/30 text-amber-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
              }`}
              title={isInCompare ? 'Remove from compare' : 'Compare Specifications'}
            >
              <span className="text-xs font-semibold px-1">Compare</span>
            </button>
            <button
              onClick={() => onViewDetails(car.id)}
              className="p-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-semibold transition-all duration-200 shadow-md shadow-amber-400/5 cursor-pointer flex items-center gap-1.5"
            >
              <Eye className="h-4 w-4 stroke-[2.5]" />
              <span className="text-xs">Details</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
