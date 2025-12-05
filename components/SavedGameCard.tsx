
import React, { useMemo } from 'react';
import type { SavedGame, LotteryResult } from '../types';
import ResultDisplay from './ResultDisplay';

interface SavedGameCardProps {
  game: SavedGame;
  latestResult?: LotteryResult;
  onDelete: (id: string) => void;
}

const GAME_NAMES: { [key: string]: string } = {
  'mega-sena': 'Mega-Sena',
  'quina': 'Quina',
  'lotofacil': 'Lotofácil',
};

const SavedGameCard: React.FC<SavedGameCardProps> = ({ game, latestResult, onDelete }) => {
  const matchedNumbers = useMemo(() => {
    if (!latestResult) return [];
    return game.numbers.filter(num => latestResult.drawnNumbers.includes(num));
  }, [game.numbers, latestResult]);

  return (
    <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg border border-gray-700 text-left transition-colors hover:border-indigo-500/50">
      <div className="flex justify-between items-start mb-4">
        <div>
            <h3 className="text-xl font-bold text-white">{GAME_NAMES[game.gameId] || 'Jogo Salvo'}</h3>
            <p className="text-sm text-gray-400">Analisado contra o concurso {latestResult?.drawNumber || 'mais recente'}</p>
        </div>
        <button
          onClick={() => onDelete(game.id)}
          className="text-gray-500 hover:text-red-400 transition-colors"
          aria-label="Deletar jogo"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      <div className="mb-4">
        <ResultDisplay 
            numbers={game.numbers} 
            gameId={game.gameId} 
            highlightedNumbers={matchedNumbers}
        />
      </div>

      <div className="bg-gray-900/50 p-3 rounded-lg text-center">
        <p className="text-lg font-bold text-white">
            <span className="text-yellow-400">{matchedNumbers.length}</span> acertos
        </p>
      </div>
    </div>
  );
};

export default SavedGameCard;
