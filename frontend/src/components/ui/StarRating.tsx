'use client';

interface StarRatingProps {
  value: number;           // 0–5 (supports .5 for display)
  onChange?: (v: number) => void;  // if provided → interactive
  size?: 'sm' | 'md' | 'lg';
  showCount?: number;      // show "(123)" next to stars
}

const SIZES = { sm: 14, md: 18, lg: 24 };

export default function StarRating({ value, onChange, size = 'md', showCount }: StarRatingProps) {
  const px = SIZES[size];
  const interactive = !!onChange;

  return (
    <div className="flex items-center gap-1" aria-label={`تقييم ${value} من 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled   = value >= star;
        const halfFill = !filled && value >= star - 0.5;

        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(star)}
            className={`relative transition-transform ${
              interactive ? 'hover:scale-125 cursor-pointer' : 'cursor-default'
            }`}
            style={{ width: px, height: px }}
          >
            <svg viewBox="0 0 24 24" width={px} height={px} xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id={`half-${star}`} x1="0" x2="1" y1="0" y2="0">
                  <stop offset="50%" stopColor="#D4A017" />
                  <stop offset="50%" stopColor="#EDD9B5" />
                </linearGradient>
              </defs>
              <polygon
                points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                fill={
                  filled   ? '#D4A017' :
                  halfFill ? `url(#half-${star})` :
                  '#EDD9B5'
                }
                stroke={filled || halfFill ? '#C49010' : '#D4C5A0'}
                strokeWidth="0.5"
              />
            </svg>
          </button>
        );
      })}

      {showCount !== undefined && (
        <span className="text-xs text-beige-500 mr-1">({showCount.toLocaleString()})</span>
      )}
    </div>
  );
}
