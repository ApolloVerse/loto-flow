
import React from 'react';
import type { LotteryResult } from '../types';
import ResultDisplay from './ResultDisplay';

interface LotteryCardProps {
  result: LotteryResult;
}

const GAME_COLORS: { [key: string]: string } = {
  'mega-sena': 'from-green-500 to-teal-500',
  'quina': 'from-purple-500 to-indigo-500',
  'lotofacil': 'from-pink-500 to-rose-500',
};

const LotteryCard: React.FC<LotteryCardProps> = ({ result }) => {
  const gradient = GAME_COLORS[result.gameId] || 'from-gray-700 to-gray-800';

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-indigo-500/30 transition-shadow duration-300 transform hover:-translate-y-1 border border-gray-700">
      <div className={`p-4 bg-gradient-to-r ${gradient}`}>
        <h2 className="text-2xl font-bold text-white">{result.name}</h2>
        <p className="text-sm text-white/80">
          Concurso: {result.drawNumber} | Data: {result.date}
        </p>
      </div>
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-300">Números Sorteados</h3>
        <ResultDisplay numbers={result.drawnNumbers} gameId={result.gameId} />
        
        <div className="mt-6 border-t border-gray-700 pt-4">
            <h3 className="text-lg font-semibold mb-2 text-gray-300">Premiação</h3>
            <ul className="space-y-1 text-sm">
                {result.prizes.map((prize, index) => {
                    const isAccumulated = prize.tier.includes('Acumulado');
                    return (
                        <li key={index} className="flex justify-between text-gray-400">
                            <span className={isAccumulated ? 'font-bold text-yellow-300' : ''}>{prize.tier}</span>
                            <span className="font-mono text-gray-200">{prize.prize}</span>
                        </li>
                    )
                })}
            </ul>
        </div>
      </div>
    </div>
  );
};

export default LotteryCard;
