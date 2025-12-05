
import type { LotteryResult, GameHistory } from '../types';

// This is the updated public API endpoint from Caixa.
const API_BASE_URL = 'https://servicebus2.caixa.gov.br/portaldeloterias/api/';

// Mapping internal game IDs to the lowercase names the API expects in the URL path.
const GAME_API_NAMES: { [key: string]: string } = {
    'mega-sena': 'megasena',
    'quina': 'quina',
    'lotofacil': 'lotofacil',
};

// Helper to format currency
const formatPrize = (amount: number): string => {
  return `R$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Transforms the raw data from the API into our app's LotteryResult format.
const transformApiData = (apiData: any, gameId: string): LotteryResult => {
    // The API returns numbers as strings in `listaDezenas`. We need to parse them.
    const drawnNumbers = apiData.listaDezenas.map((n: string) => parseInt(n, 10));

    // Map the prize tiers from the API's `listaRateioPremio`.
    const prizes = apiData.listaRateioPremio.map((p: any) => {
        let tier = p.descricaoFaixa.replace('Faixa ', ''); // Clean up tier description
        
        // For the first prize tier, check if it was accumulated.
        if (p.faixa === 1 && apiData.acumulado) {
            tier = `${tier} (Acumulado!)`;
        }
        
        return {
            tier: tier,
            winners: String(p.numeroDeGanhadores),
            prize: formatPrize(p.valorPremio),
        };
    });

    return {
        gameId: gameId,
        name: apiData.nomeModalidade,
        drawNumber: apiData.numero,
        date: apiData.dataApuracao,
        drawnNumbers: drawnNumbers,
        prizes: prizes,
    };
};

// Fetches the latest result for a single game.
const fetchGameResult = async (gameId: string): Promise<LotteryResult | null> => {
    const apiGameName = GAME_API_NAMES[gameId];
    if (!apiGameName) {
        console.error(`Invalid gameId: ${gameId}`);
        return null;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}${apiGameName}`);
        if (!response.ok) {
            throw new Error(`Failed to fetch data for ${apiGameName}. Status: ${response.status}`);
        }
        // The updated API returns a direct JSON response.
        const apiData = await response.json();
        
        return transformApiData(apiData, gameId);
    } catch (error) {
        console.error(`Error fetching or parsing data for ${gameId}:`, error);
        throw error; // Re-throw to be caught by getLatestResults
    }
};

// Fetches the latest results for all supported games concurrently.
export const getLatestResults = async (): Promise<LotteryResult[]> => {
    const gameIds = ['mega-sena', 'quina', 'lotofacil'];
    
    // Use Promise.all to fetch all results in parallel.
    const results = await Promise.all(
        gameIds.map(id => fetchGameResult(id))
    );
    
    // Filter out any null results from failed fetches.
    return results.filter((result): result is LotteryResult => result !== null);
};

// --- MOCKED DATA FOR ANALYSIS ---
// Building a full historical frequency analysis requires fetching thousands of past results,
// which is not feasible for a live front-end application.
// Therefore, we keep this data mocked for demonstration purposes.
const MOCK_HISTORY: { [key: string]: GameHistory } = {
    'mega-sena': {
        '10': 310, '23': 305, '05': 301, '53': 300, '33': 298, '04': 297, '42': 295, '37': 294, '27': 293, '30': 292, '49': 280, '50': 275, '55': 270, '01': 260, '60': 230
    },
    'quina': {
        '04': 410, '49': 405, '39': 401, '31': 400, '52': 398, '16': 397, '26': 395, '53': 394, '18': 393, '38': 392, '1': 380, '3': 375, '27': 370, '30': 360, '48': 350
    },
    'lotofacil': {
        '20': 1800, '10': 1795, '11': 1790, '25': 1788, '13': 1785, '24': 1784, '14': 1782, '04': 1780, '03': 1779, '02': 1778, '1': 1777, '5': 1776, '8': 1775, '15': 1770, '17': 1765, '19': 1760, '21': 1755, '22': 1750
    }
};

export const getGameHistory = async (gameId: string): Promise<GameHistory> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(MOCK_HISTORY[gameId] || {});
        }, 500);
    });
};
