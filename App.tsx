
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ResultsDashboard from './components/ResultsDashboard';
import PricingPage from './components/PricingPage';
import AIGameGenerator from './components/AIGameGenerator';
import GameAnalysis from './components/GameAnalysis';
import LoginPage from './components/LoginPage';
import { Page, LotteryResult, SavedGame, User } from './types';
import { getLatestResults } from './services/lottoApi';
import * as authService from './services/authService';


const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [isUpgradePending, setIsUpgradePending] = useState(false);

  // State for lottery results
  const [results, setResults] = useState<LotteryResult[]>([]);
  const [loadingResults, setLoadingResults] = useState(true);
  const [resultsError, setResultsError] = useState<string | null>(null);

  // State for user-specific saved games
  const [savedGames, setSavedGames] = useState<SavedGame[]>([]);

  // On initial load, check for an active session and fetch lottery results
  useEffect(() => {
    const sessionUser = authService.getUserSession();
    if (sessionUser) {
      setUser(sessionUser);
      setSavedGames(authService.getSavedGamesForUser(sessionUser.id));
    }

    const fetchResults = async () => {
      setLoadingResults(true);
      setResultsError(null);
      try {
        const data = await getLatestResults();
        if (data.length === 0) {
          throw new Error("Não foi possível carregar os dados dos jogos.");
        }
        setResults(data);
      } catch (err) {
        setResultsError("Erro ao buscar os resultados. A API pode estar indisponível. Tente novamente mais tarde.");
        console.error(err);
      } finally {
        setLoadingResults(false);
      }
    };
    fetchResults();
  }, []);
  
  const handleLoginSuccess = useCallback((loggedInUser: User) => {
    let finalUser = loggedInUser;
    const wasUpgrade = isUpgradePending;

    // If login was triggered by an upgrade attempt, promote the user to 'pro'
    if (wasUpgrade && finalUser.subscription !== 'pro') {
      finalUser = { ...loggedInUser, subscription: 'pro' };
    }
    
    setIsUpgradePending(false); // Reset the flag
    setUser(finalUser);
    setSavedGames(authService.getSavedGamesForUser(finalUser.id));
    authService.saveUserSession(finalUser);

    // Redirect to a pro feature if upgrading, otherwise to the dashboard
    if (wasUpgrade) {
      setCurrentPage('generator');
    } else {
      setCurrentPage('dashboard');
    }
  }, [isUpgradePending]);

  const handleLogout = useCallback(() => {
    authService.clearUserSession();
    setUser(null);
    setSavedGames([]);
    setCurrentPage('dashboard'); // Redirect to public page
  }, []);

  const handleInitiateUpgrade = useCallback(() => {
    setIsUpgradePending(true);
    setCurrentPage('login');
  }, []);

  const navigateTo = useCallback((page: Page) => {
    const subscription = user ? user.subscription : 'free';
    if ((page === 'generator' || page === 'analysis') && subscription === 'free') {
      setCurrentPage('pricing');
    } else {
      setCurrentPage(page);
    }
  }, [user]);

  const handleSaveGame = useCallback((game: Omit<SavedGame, 'id'>) => {
    if (user) {
        const newGame = { ...game, id: Date.now().toString() };
        const updatedGames = [...savedGames, newGame];
        setSavedGames(updatedGames);
        authService.saveGamesForUser(user.id, updatedGames);
    }
  }, [user, savedGames]);

  const handleDeleteGame = useCallback((id: string) => {
    if (user) {
        const updatedGames = savedGames.filter(game => game.id !== id);
        setSavedGames(updatedGames);
        authService.saveGamesForUser(user.id, updatedGames);
    }
  }, [user, savedGames]);

  const renderPage = () => {
    const subscription = user?.subscription ?? 'free';
    switch (currentPage) {
      case 'login':
        return <LoginPage onLoginSuccess={handleLoginSuccess} />;
      case 'dashboard':
        return <ResultsDashboard results={results} loading={loadingResults} error={resultsError} />;
      case 'generator':
        return <AIGameGenerator 
                  savedGames={savedGames} 
                  latestResults={results}
                  onSaveGame={handleSaveGame} 
                  onDeleteGame={handleDeleteGame} 
                />;
      case 'analysis':
        return <GameAnalysis savedGames={savedGames} />;
      case 'pricing':
        return <PricingPage onUpgrade={handleInitiateUpgrade} isPro={subscription === 'pro'} />;
      default:
        return <ResultsDashboard results={results} loading={loadingResults} error={resultsError} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <Header 
        currentPage={currentPage} 
        navigateTo={navigateTo} 
        user={user}
        onLogout={handleLogout}
      />
      <main className="flex-grow container mx-auto px-4 py-8">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
};

export default App;
