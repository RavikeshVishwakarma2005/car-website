import React from 'react';
import { X, Trash2, Scale } from 'lucide-react';
import { Car } from '../types';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  compareList: Car[];
  onRemoveFromCompare: (carId: string) => void;
  onClearCompare: () => void;
  onViewDetails: (carId: string) => void;
}

export default function CompareModal({
  isOpen,
  onClose,
  compareList,
  onRemoveFromCompare,
  onClearCompare,
  onViewDetails
}: CompareModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300 select-none">
      <div className="relative w-full max-w-6xl rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-900 bg-zinc-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-2xl text-white">Spec-to-Spec Comparison</h2>
              <p className="text-xs text-zinc-400 mt-0.5">Compare dimensions, powertrains, pricing, and performance metrics</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {compareList.length > 0 && (
              <button
                onClick={onClearCompare}
                className="text-xs font-semibold text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-zinc-900 border border-zinc-900 hover:border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-zinc-950/40">
          {compareList.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
                <Scale className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-lg text-zinc-200">No vehicles selected</p>
                <p className="text-sm text-zinc-500 max-w-sm mx-auto">
                  Go to our Showroom and click the "Compare" button on any vehicle card to analyze them side-by-side.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
              
              {/* Specs label column (hidden on small screen, but useful reference) */}
              <div className="hidden md:block space-y-6 pt-52 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <div className="h-[54px] border-b border-zinc-900/60 flex items-center">Price starting</div>
                <div className="h-[48px] border-b border-zinc-900/60 flex items-center">Engine / Motor</div>
                <div className="h-[48px] border-b border-zinc-900/60 flex items-center">Power (HP)</div>
                <div className="h-[48px] border-b border-zinc-900/60 flex items-center">Fuel Type</div>
                <div className="h-[48px] border-b border-zinc-900/60 flex items-center">Transmission</div>
                <div className="h-[48px] border-b border-zinc-900/60 flex items-center">0 - 60 mph</div>
                <div className="h-[48px] border-b border-zinc-900/60 flex items-center">Range / Mileage</div>
                <div className="h-[48px] border-b border-zinc-900/60 flex items-center">Seating Cap.</div>
              </div>

              {/* Compare Columns */}
              {compareList.map((car) => (
                <div key={car.id} className="relative rounded-2xl bg-zinc-900/40 border border-zinc-900 p-5 space-y-6">
                  
                  {/* Remove Button */}
                  <button
                    onClick={() => onRemoveFromCompare(car.id)}
                    className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-black/40 hover:bg-red-500/10 text-zinc-400 hover:text-red-400 border border-white/5 cursor-pointer transition-colors"
                    title="Remove vehicle"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  {/* Vehicle Identity */}
                  <div className="space-y-3">
                    <div className="h-32 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800">
                      <img src={car.image} alt={car.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">{car.brand}</span>
                      <h3 className="font-display font-bold text-lg text-white truncate">{car.name}</h3>
                    </div>
                  </div>

                  {/* Vehicle Spec Grid (displays fully on mobile, aligns with desktop labels) */}
                  <div className="space-y-4 text-sm">
                    {/* Price */}
                    <div className="pb-3 border-b border-zinc-900/80 flex flex-col md:block">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">MSRP</span>
                      <span className="font-mono font-bold text-lg text-amber-400">${car.price.toLocaleString()}</span>
                    </div>

                    {/* Engine */}
                    <div className="h-14 pb-3 border-b border-zinc-900/80 flex flex-col justify-center">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">Engine</span>
                      <span className="text-zinc-300 font-medium truncate" title={car.specs.engine}>{car.specs.engine}</span>
                    </div>

                    {/* HP */}
                    <div className="pb-3 border-b border-zinc-900/80 flex flex-col justify-center">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">Horsepower</span>
                      <span className="text-zinc-100 font-mono font-semibold">{car.specs.horsepower} hp</span>
                    </div>

                    {/* Fuel Type */}
                    <div className="pb-3 border-b border-zinc-900/80 flex flex-col justify-center">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">Fuel</span>
                      <span className="text-zinc-300 font-medium">{car.type}</span>
                    </div>

                    {/* Transmission */}
                    <div className="pb-3 border-b border-zinc-900/80 flex flex-col justify-center">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">Transmission</span>
                      <span className="text-zinc-300 font-medium">{car.transmission}</span>
                    </div>

                    {/* Acceleration */}
                    <div className="pb-3 border-b border-zinc-900/80 flex flex-col justify-center">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">0-60 mph</span>
                      <span className="text-zinc-100 font-mono font-semibold">{car.specs.acceleration}</span>
                    </div>

                    {/* Range */}
                    <div className="pb-3 border-b border-zinc-900/80 flex flex-col justify-center">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">Range/Mileage</span>
                      <span className="text-zinc-300 truncate" title={car.specs.range_or_mileage}>{car.specs.range_or_mileage}</span>
                    </div>

                    {/* Seats */}
                    <div className="pb-3 border-b border-zinc-900/80 flex flex-col justify-center">
                      <span className="md:hidden text-xs text-zinc-500 font-semibold uppercase block mb-1">Seating Capacity</span>
                      <span className="text-zinc-300 font-mono">{car.specs.seats} Persons</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        onViewDetails(car.id);
                        onClose();
                      }}
                      className="w-full py-2.5 rounded-xl bg-zinc-850 hover:bg-amber-400 text-zinc-300 hover:text-black font-semibold text-xs border border-zinc-800 hover:border-amber-400 transition-all cursor-pointer text-center block"
                    >
                      View Full Details
                    </button>
                  </div>

                </div>
              ))}

              {/* Empty placeholder column if list is under 3 */}
              {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                <div key={`empty-${i}`} className="hidden md:flex flex-col items-center justify-center border-2 border-dashed border-zinc-900 rounded-2xl p-8 h-full text-center py-20 text-zinc-600">
                  <div className="w-12 h-12 rounded-xl bg-zinc-950/40 border border-zinc-900 flex items-center justify-center text-zinc-700 mb-3">
                    <Scale className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider">Empty slot</p>
                  <p className="text-[11px] text-zinc-600 mt-1 max-w-[150px]">Add another model to compare side-by-side.</p>
                </div>
              ))}

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
