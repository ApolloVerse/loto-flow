import React, { useState, useEffect, useMemo } from 'react';
import { getGameHistory } from '../services/lottoApi';
import type { GameHistory, SavedGame } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const gameOptions = [
  { id: 'mega-sena', label: 'Mega-Sena' },
  { id: 'quina', label: 'Quina' },
  { id: 'lotofacil', label: 'Lotofácil' },
];

interface GameAnalysisProps {
    savedGames: SavedGame[];
}

const GameAnalysis: React.FC<GameAnalysisProps> = ({ savedGames }) => {
  const [selectedGame, setSelectedGame] = useState<string>(gameOptions[0].id);
  const [history, setHistory] = useState<GameHistory>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      const data = await getGameHistory(selectedGame);
      setHistory(data);
      setIsLoading(false);
    };
    fetchHistory();
  }, [selectedGame]);

  const userGamesFrequency = useMemo(() => {
    const frequencyMap: { [key: string]: number } = {};
    savedGames
        .filter(game => game.gameId === selectedGame)
        .flatMap(game => game.numbers)
        .forEach(num => {
            frequencyMap[String(num)] = (frequencyMap[String(num)] || 0) + 1;
        });
    return frequencyMap;
  }, [savedGames, selectedGame]);

  const combinedChartData = useMemo(() => {
    const topHistorical = Object.entries(history)
      .map(([number, frequency]) => ({ number, historical: Number(frequency) }))
      .sort((a, b) => b.historical - a.historical)
      .slice(0, 15);

    return topHistorical.map(item => ({
        ...item,
        user: userGamesFrequency[item.number] || 0,
    })).sort((a,b) => b.historical - a.historical);
  }, [history, userGamesFrequency]);
  
  const analysisSummary = useMemo(() => {
    const topHistorical = Object.entries(history)
        // FIX: Explicitly type sort parameters to allow arithmetic operation.
        .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
        .slice(0, 3).map(item => item[0]);
    
    const topUser = Object.entries(userGamesFrequency)
        // FIX: Explicitly type sort parameters to allow arithmetic operation.
        .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
        .slice(0, 3).map(item => item[0]);
        
    const alignment = topHistorical.filter(num => topUser.includes(num)).length;
    let insight = "Seus jogos exploram uma variedade de números, incluindo alguns que não estão no top histórico.";
    if (alignment > 0) {
        insight = `Ótima estratégia! Seus jogos focam em ${alignment} dos 3 números mais frequentes historicamente.`;
    }
    if(topUser.length === 0){
        insight = "Você ainda não salvou jogos para este tipo de loteria. Gere alguns jogos para ver a análise!";
    }

    return { topHistorical, topUser, insight };
  }, [history, userGamesFrequency]);


  return (
    <div className="animate-fade-in max-w-4xl mx-auto text-center">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
        Análise de Frequência
      </h1>
      <p className="text-gray-400 mb-8">Compare seus jogos com os números mais sorteados e aprimore sua estratégia.</p>
      
      <div className="bg-gray-800 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-700">
        <div className="mb-6 flex justify-center">
            <div className="bg-gray-700 p-1 rounded-lg flex space-x-1">
                {gameOptions.map(opt => (
                    <button 
                        key={opt.id}
                        onClick={() => setSelectedGame(opt.id)}
                        className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${selectedGame === opt.id ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>

        {isLoading ? (
            <div className="h-80 flex items-center justify-center">
                <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            </div>
        ) : (
            <div className="h-80 w-full">
                <h3 className="text-xl font-bold mb-4 text-white">Top 15 - Frequência Histórica vs Seus Jogos</h3>
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={combinedChartData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                        <XAxis dataKey="number" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#1f2937',
                                border: '1px solid #4b5563',
                                borderRadius: '0.5rem',
                            }}
                            labelStyle={{ color: '#d1d5db' }}
                        />
                        <Legend verticalAlign="top" wrapperStyle={{paddingBottom: '10px'}}/>
                        <Bar dataKey="historical" name="Frequência Histórica" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="user" name="Nos Seus Jogos" fill="#facc15" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        )}
      </div>

      <div className="mt-8 text-left bg-gray-800/50 p-6 rounded-xl border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-4">Análise Estratégica Rápida</h3>
          <div className="grid md:grid-cols-2 gap-6">
              <div>
                  <h4 className="font-semibold text-gray-300 mb-2">Top 3 Números Históricos</h4>
                  <div className="flex space-x-2">
                      {analysisSummary.topHistorical.map(num => <div key={num} className="w-10 h-10 flex items-center justify-center bg-indigo-500/80 rounded-full font-bold">{num}</div>)}
                  </div>
              </div>
              <div>
                  <h4 className="font-semibold text-gray-300 mb-2">Top 3 em Seus Jogos</h4>
                   <div className="flex space-x-2">
                      {analysisSummary.topUser.length > 0 ? analysisSummary.topUser.map(num => <div key={num} className="w-10 h-10 flex items-center justify-center bg-yellow-500/80 rounded-full font-bold">{num}</div>) : <p className="text-sm text-gray-400">Nenhum jogo salvo.</p>}
                  </div>
              </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-700">
              <h4 className="font-semibold text-gray-300 mb-1">Insight da IA</h4>
              <p className="text-gray-400">{analysisSummary.insight}</p>
          </div>
      </div>
    </div>
  );
};

export default GameAnalysis;