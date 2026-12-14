import React, { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * StarRating component supporting half-star increments (0.5 to 5.0)
 * Validated strictly to match backend requirements:
 * rate >= 0.5 && rate <= 5 && rate * 2 === Math.floor(rate * 2)
 */
export const StarRating = ({ value = 0, onChange, readonly = false, size = 'md' }) => {
  const [hoverValue, setHoverValue] = useState(null);

  const displayValue = hoverValue !== null ? hoverValue : value;

  const starSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  const handleMouseMove = (index, e) => {
    if (readonly) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    const rating = isHalf ? index - 0.5 : index;
    setHoverValue(rating);
  };

  const handleClick = (index, e) => {
    e.stopPropagation();
    if (readonly || !onChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    const rating = isHalf ? index - 0.5 : index;
    onChange(rating);
  };

  return (
    <div
      className="flex items-center gap-1.5"
      onMouseLeave={() => setHoverValue(null)}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const filled = displayValue >= starIndex;
          const halfFilled = !filled && displayValue >= starIndex - 0.5;

          return (
            <div
              key={starIndex}
              onMouseMove={(e) => handleMouseMove(starIndex, e)}
              onClick={(e) => handleClick(starIndex, e)}
              className={`relative p-0.5 select-none transition-transform ${
                readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95'
              }`}
            >
              {/* Background empty star */}
              <Star className={`${starSizes[size]} text-slate-700 stroke-[1.5]`} />

              {/* Full star fill */}
              {filled && (
                <div className="absolute inset-0 p-0.5 text-amber-400">
                  <Star className={`${starSizes[size]} fill-amber-400 stroke-amber-400`} />
                </div>
              )}

              {/* Half star fill */}
              {halfFilled && (
                <div
                  className="absolute inset-0 p-0.5 text-amber-400 overflow-hidden"
                  style={{ width: '50%' }}
                >
                  <Star className={`${starSizes[size]} fill-amber-400 stroke-amber-400`} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {displayValue > 0 && (
        <span className="text-xs font-semibold text-amber-400 ml-1">
          {Number(displayValue).toFixed(1)}
        </span>
      )}
    </div>
  );
};
