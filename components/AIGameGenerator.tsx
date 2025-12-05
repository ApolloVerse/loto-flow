import React, { useState, useCallback, useEffect } from 'react';
import { generateLottoNumbers, getGameInsights } from '../services/geminiService';
import ResultDisplay from './ResultDisplay';
import SavedGameCard from './SavedGameCard';
import type { SavedGame, LotteryResult, GameInsights } from '../types';

// FIX: Added AIGameGeneratorProps interface to define the component's props.
interface AIGameGeneratorProps {
  savedGames: SavedGame[];
  latestResults: LotteryResult[];
  onSaveGame: (game: Omit<SavedGame, 'id'>) => void;
  onDeleteGame: (id: string) => void;
}

const gameOptions = [
  { id: 'mega-sena', label: 'Mega-Sena' },
  { id: 'quina', label: 'Quina' },
  { id: 'lotofacil', label: 'Lotofácil' },
];

const InsightNumber: React.FC<{ number: number; type: 'hot' | 'cold' }> = ({ number, type }) => {
    const color = type === 'hot' ? 'bg-red-500/20 text-red-300 border-red-500/30' : 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    return <div className={`w-9 h-9 flex items-center justify-center rounded-full font-semibold text-sm border ${color}`}>{String(number).padStart(2, '0')}</div>
};

const AIGameGenerator: React.FC<AIGameGeneratorProps> = ({ savedGames, latestResults, onSaveGame, onDeleteGame }) => {
  const [selectedGame, setSelectedGame] = useState<string>(gameOptions[0].id);
  const [currentGame, setCurrentGame] = useState<{ gameId: string; numbers: number[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [insights, setInsights] = useState<GameInsights | null>(null);
  const [isInsightsLoading, setIsInsightsLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
        setIsInsightsLoading(true);
        setInsights(null);
        try {
            const data = await getGameInsights(selectedGame);
            setInsights(data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsInsightsLoading(false);
        }
    };
    fetchInsights();
  }, [selectedGame]);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setCurrentGame(null);
    try {
      const numbers = await generateLottoNumbers(selectedGame);
      setCurrentGame({ gameId: selectedGame, numbers });
    } catch (err) {
      setError('Falha ao gerar números. Tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedGame]);

  const handleSave = useCallback(() => {
    if (currentGame) {
      onSaveGame(currentGame);
      setCurrentGame(null);
    }
  }, [currentGame, onSaveGame]);

  return (
    <div className="animate-fade-in max-w-4xl mx-auto text-center">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
        Gerador de Jogos com IA
      </h1>
      <p className="text-gray-400 mb-8">Deixe nossa inteligência artificial criar jogos otimizados para você.</p>
      
      <div className="bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-700 mb-12">
        <div className="mb-6">
          <label htmlFor="game-select" className="block text-sm font-medium text-gray-300 mb-2">
            Escolha o jogo
          </label>
          <select
            id="game-select"
            value={selectedGame}
            onChange={(e) => {
                setSelectedGame(e.target.value);
                setCurrentGame(null); 
            }}
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-3 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {gameOptions.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* AI Insights Section */}
        <div className="bg-gray-900/50 p-4 rounded-lg mb-6 text-left">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-indigo-400" viewBox="0 0 20 20" fill="currentColor"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 001.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" /><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" /></svg>
                Análise da IA
            </h3>
            {isInsightsLoading ? (
                 <div className="space-y-3 animate-pulse">
                    <div className="h-4 bg-gray-700 rounded w-1/3"></div>
                    <div className="flex space-x-2">{[...Array(5)].map((_,i)=><div key={i} className="w-9 h-9 rounded-full bg-gray-700"></div>)}</div>
                    <div className="h-4 bg-gray-700 rounded w-1/3"></div>
                    <div className="flex space-x-2">{[...Array(5)].map((_,i)=><div key={i} className="w-9 h-9 rounded-full bg-gray-700"></div>)}</div>
                 </div>
            ) : insights ? (
                <div className="space-y-3">
                    <div>
                        <h4 className="text-sm font-semibold text-gray-300 mb-1">Números Quentes</h4>
                        <div className="flex flex-wrap gap-2">{insights.hotNumbers.map(n => <InsightNumber key={n} number={n} type="hot" />)}</div>
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-gray-300 mb-1">Números Frios</h4>
                        <div className="flex flex-wrap gap-2">{insights.coldNumbers.map(n => <InsightNumber key={n} number={n} type="cold" />)}</div>
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-gray-300 mb-1">Dica Estratégica</h4>
                        <p className="text-sm text-gray-400">{insights.strategicTip}</p>
                    </div>
                </div>
            ) : <p className="text-sm text-gray-500">Não foi possível carregar a análise.</p>}
        </div>
        
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 duration-300 disabled:bg-indigo-800 disabled:cursor-not-allowed disabled:scale-100"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Gerando...
            </div>
          ) : 'Gerar Jogo Inteligente'}
        </button>

        {error && <p className="text-red-400 mt-4">{error}</p>}
        
        {currentGame && (
          <div className="mt-8 border-t border-gray-700 pt-6">
            <h3 className="text-lg font-semibold text-gray-300 mb-4">Seu Jogo Gerado:</h3>
            <ResultDisplay numbers={currentGame.numbers} gameId={currentGame.gameId} />
            <button
                onClick={handleSave}
                className="mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105 duration-300"
            >
                Salvar Jogo
            </button>
          </div>
        )}
      </div>

      {savedGames.length > 0 && (
        <div className="space-y-8">
            <h2 className="text-2xl md:text-3xl font-extrabold">Meus Jogos Salvos</h2>
            <div className="space-y-6">
                {savedGames.map(game => {
                    const latestResult = latestResults.find(r => r.gameId === game.gameId);
                    return <SavedGameCard 
                                key={game.id} 
                                game={game} 
                                latestResult={latestResult} 
                                onDelete={onDeleteGame} 
                            />
                })}
            </div>
        </div>
      )}
    </div>
  );
};

export default AIGameGenerator;