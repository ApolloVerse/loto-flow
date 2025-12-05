
import React from 'react';
import type { LotteryResult } from '../types';
import LotteryCard from './LotteryCard';

interface ResultsDashboardProps {
  results: LotteryResult[];
  loading: boolean;
  error: string | null;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ results, loading, error }) => {
  const renderContent = () => {
    if (loading) {
      return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-gray-800 rounded-xl overflow-hidden h-96 animate-pulse">
                <div className="h-24 bg-gray-700"></div>
                <div className="p-6 space-y-4">
                    <div className="h-8 bg-gray-700 rounded w-3/4"></div>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {[...Array(6)].map((_, j) => <div key={j} className="w-12 h-12 bg-gray-700 rounded-full"></div>)}
                    </div>
                    <div className="pt-4 mt-6 border-t border-gray-700 space-y-2">
                        <div className="h-4 bg-gray-700 rounded w-full"></div>
                        <div className="h-4 bg-gray-700 rounded w-5/6"></div>
                        <div className="h-4 bg-gray-700 rounded w-full"></div>
                    </div>
                </div>
            </div>
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center bg-red-900/20 border border-red-500/30 text-red-300 p-6 rounded-lg max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-2">Oops! Algo deu errado.</h2>
            <p>{error}</p>
        </div>
      );
    }
    
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map((result) => (
          <LotteryCard key={result.gameId} result={result} />
        ))}
      </div>
    );
  };
  
  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl md:text-4xl font-extrabold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
        Últimos Resultados
      </h1>
      <p className="text-center text-gray-400 mb-8">Confira os números sorteados nos principais jogos.</p>
      
      {renderContent()}
    </div>
  );
};

export default ResultsDashboard;
