import { Star } from 'lucide-react';

export default function StarRating({ value = 0, size = 16, interactive = false, onChange }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (interactive) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              className="p-0.5 transition-transform hover:scale-110 focus:outline-none"
              aria-label={`${star} ulduz`}
            >
              <Star
                size={size}
                className={
                  star <= value
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-stone-300 hover:text-amber-400'
                }
              />
            </button>
          );
        }

        return (
          <Star
            key={star}
            size={size}
            className={filled ? 'fill-amber-500 text-amber-500' : 'text-stone-300'}
          />
        );
      })}
    </div>
  );
}
