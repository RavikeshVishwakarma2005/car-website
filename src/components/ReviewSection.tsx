import React, { useState, useEffect } from 'react';
import { Star, MessageSquarePlus, User, AlertCircle } from 'lucide-react';
import { Review } from '../types';

interface ReviewSectionProps {
  carId: string;
  token: string | null;
  onRefreshCar: () => void;
}

export default function ReviewSection({ carId, token, onRefreshCar }: ReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/reviews/${carId}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error('Failed to load reviews', err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [carId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ carId, rating, comment })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess('Review submitted successfully! Thank you.');
        setComment('');
        setRating(5);
        fetchReviews();
        onRefreshCar();
      } else {
        throw new Error(data.error || 'Failed to submit review');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* List of Reviews */}
      <div className="space-y-6">
        <h3 className="font-display font-bold text-lg text-white">Owner Reviews & Experiences</h3>
        
        {reviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-zinc-900/30 border border-zinc-900 text-center text-zinc-500 text-sm">
            Be the first owner to write an experience report for this vehicle.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-900 space-y-3">
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300">
                      <User className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-xs text-white">{rev.userName}</h4>
                      <span className="text-[10px] text-zinc-500 font-mono">{rev.date}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-zinc-300 text-xs leading-relaxed font-sans">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Submission Form */}
      <div className="p-6 rounded-2xl bg-zinc-900/20 border border-zinc-900/60 space-y-4">
        <div className="flex items-center gap-2.5">
          <MessageSquarePlus className="h-5 w-5 text-amber-400" />
          <h4 className="font-display font-semibold text-sm text-white">Share Your Review</h4>
        </div>

        {token ? (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2">
                <AlertCircle className="h-4.5 w-4.5" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                {success}
              </div>
            )}

            {/* Rating Stars Select */}
            <div className="space-y-2">
              <label className="text-zinc-400 font-medium">Your Rating</label>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => {
                  const currentStar = i + 1;
                  return (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setRating(currentStar)}
                      className="p-1 rounded text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          currentStar <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-700'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comment Textarea */}
            <div className="space-y-2">
              <label className="text-zinc-400 font-medium">Your Feedback</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share detail about acceleration, handling, cargo, or custom trims..."
                rows={4}
                required
                className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl p-3.5 text-white placeholder-zinc-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !comment.trim()}
              className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-semibold cursor-pointer disabled:opacity-50 transition-all flex items-center gap-2 shadow-md shadow-amber-400/5"
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </button>

          </form>
        ) : (
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-900 text-center text-zinc-400 text-xs">
            Please log in or sign up to share your ownership experience and rate this vehicle.
          </div>
        )}
      </div>

    </div>
  );
}
