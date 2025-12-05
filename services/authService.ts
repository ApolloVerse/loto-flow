
import type { User, SavedGame } from '../types';

// Mock database of users. In a real app, this would be a backend service.
const MOCK_USERS: User[] = [
    { id: 'user-1', email: 'usuario@teste.com', subscription: 'free' },
    { id: 'user-2', email: 'pro@teste.com', subscription: 'pro' },
];

const SESSION_KEY = 'lottoFlowUser';
const GAMES_STORAGE_KEY = 'lottoFlowGames';

// --- User Session Management ---

export const login = (email: string, password?: string): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
            // In a real app, you'd also validate the password. We're skipping that here.
            if (user) {
                // Return a copy to avoid mutation
                resolve({ ...user });
            } else {
                reject(new Error('Usuário ou senha inválidos.'));
            }
        }, 500);
    });
};

export const saveUserSession = (user: User): void => {
    try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } catch (e) {
        console.error("Failed to save user session:", e);
    }
};

export const getUserSession = (): User | null => {
    try {
        const sessionData = localStorage.getItem(SESSION_KEY);
        return sessionData ? JSON.parse(sessionData) : null;
    } catch (e) {
        console.error("Failed to retrieve user session:", e);
        return null;
    }
};

export const clearUserSession = (): void => {
    try {
        localStorage.removeItem(SESSION_KEY);
    } catch (e) {
        console.error("Failed to clear user session:", e);
    }
};


// --- User-Specific Game Data Management ---

const getAllSavedGames = (): { [userId: string]: SavedGame[] } => {
    try {
        const gamesData = localStorage.getItem(GAMES_STORAGE_KEY);
        return gamesData ? JSON.parse(gamesData) : {};
    } catch (e) {
        console.error("Failed to retrieve saved games:", e);
        return {};
    }
};

export const getSavedGamesForUser = (userId: string): SavedGame[] => {
    const allGames = getAllSavedGames();
    return allGames[userId] || [];
};

export const saveGamesForUser = (userId:string, games: SavedGame[]): void => {
    try {
        const allGames = getAllSavedGames();
        allGames[userId] = games;
        localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify(allGames));
    } catch (e) {
        console.error("Failed to save games for user:", e);
    }
};
