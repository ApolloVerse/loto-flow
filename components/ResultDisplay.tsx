
import React from 'react';

interface ResultDisplayProps {
  numbers: number[];
  gameId: string;
  highlightedNumbers?: number[];
}

const BALL_COLORS: { [key: string]: string } = {
  'mega-sena': 'bg-green-500',
  'quina': 'bg-indigo-500',
  'lotofacil': 'bg-rose-500',
};

const ResultDisplay: React.FC<ResultDisplayProps> = ({ numbers, gameId, highlightedNumbers = [] }) => {
  const ballColor = BALL_COLORS[gameId] || 'bg-gray-600';

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {numbers.map((number, index) => {
        const isHighlighted = highlightedNumbers.includes(number);
        return (
            <div
                key={index}
                className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full font-bold text-lg text-white shadow-md transition-all duration-300 ${ballColor} ${isHighlighted ? 'ring-4 ring-yellow-400' : ''}`}
            >
                {String(number).padStart(2, '0')}
            </div>
        )
      })}
    </div>
  );
};

export default ResultDisplay;
