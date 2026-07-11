'use client';

interface Props {
  breakdown: Record<number, number>;
  total: number;
  average: number;
}

export default function RatingBreakdown({ breakdown, total, average }: Props) {
  return (
    <div className="flex gap-8 items-center">
      {/* Big average */}
      <div className="text-center flex-shrink-0">
        <p className="font-display text-5xl text-dark-800">{average.toFixed(1)}</p>
        <div className="flex justify-center mt-1">
          {[1,2,3,4,5].map((s) => (
            <svg key={s} viewBox="0 0 24 24" width={14} height={14}>
              <polygon
                points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                fill={average >= s ? '#D4A017' : '#EDD9B5'}
                stroke={average >= s ? '#C49010' : '#D4C5A0'}
                strokeWidth="0.5"
              />
            </svg>
          ))}
        </div>
        <p className="text-xs text-beige-400 mt-1">{total.toLocaleString()} تقييم</p>
      </div>

      {/* Bars */}
      <div className="flex-1 space-y-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = breakdown[star] || 0;
          const pct   = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={star} className="flex items-center gap-2">
              <span className="text-xs text-beige-500 w-3 flex-shrink-0">{star}</span>
              <svg viewBox="0 0 12 12" width={10} height={10} className="flex-shrink-0">
                <polygon
                  points="6,1 7.55,4.13 11,4.64 8.5,7.07 9.09,10.51 6,8.89 2.91,10.51 3.5,7.07 1,4.64 4.45,4.13"
                  fill="#D4A017" stroke="#C49010" strokeWidth="0.5"
                />
              </svg>
              <div className="flex-1 h-2 bg-cream-200 overflow-hidden">
                <div
                  className="h-full bg-gold-400 transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-beige-400 w-8 text-left flex-shrink-0">
                {count > 0 ? count : '—'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
