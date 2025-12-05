import { GoogleGenAI, Type } from "@google/genai";
import type { GameInsights } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const GAME_CONFIG: { [key: string]: { count: number; max: number } } = {
    'mega-sena': { count: 6, max: 60 },
    'quina': { count: 5, max: 80 },
    'lotofacil': { count: 15, max: 25 },
};

export const getGameInsights = async (gameId: string): Promise<GameInsights> => {
    const config = GAME_CONFIG[gameId];
    if (!config) {
        throw new Error('Invalid game type for insights.');
    }

    const prompt = `Analise o jogo da ${gameId.replace('-', ' ')}. Forneça uma análise estratégica concisa para um jogador. Retorne 5 "números quentes" (mais frequentes recentemente), 5 "números frios" (menos frequentes recentemente) e uma "dica estratégica" curta (ex: sobre equilíbrio de pares/ímpares ou distribuição de dezenas).`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        hotNumbers: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                        coldNumbers: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                        strategicTip: { type: Type.STRING }
                    },
                    required: ['hotNumbers', 'coldNumbers', 'strategicTip'],
                }
            }
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        
        if (result && result.hotNumbers && result.coldNumbers && result.strategicTip) {
            return result;
        } else {
            throw new Error('Invalid insights format from AI.');
        }

    } catch (error) {
        console.error("Error fetching insights with Gemini:", error);
        throw new Error('Falha ao buscar insights da IA.');
    }
};


export const generateLottoNumbers = async (gameId: string): Promise<number[]> => {
    const config = GAME_CONFIG[gameId];
    if (!config) {
        throw new Error('Invalid game type selected.');
    }

    const prompt = `Você é um especialista em análise de loterias. Gere um jogo para a ${gameId.replace('-', ' ')} contendo ${config.count} números únicos entre 1 e ${config.max}. Baseie sua escolha em uma análise estatística profunda, considerando números "quentes" (frequentes), "frios" (atrasados) e garantindo uma combinação bem distribuída (ex: equilíbrio de pares/ímpares, dezenas altas/baixas) para maximizar a probabilidade estatística.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        numbers: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.INTEGER
                            }
                        }
                    },
                    required: ['numbers'],
                }
            }
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        
        if (result && Array.isArray(result.numbers)) {
            return result.numbers.sort((a: number, b: number) => a - b);
        } else {
            throw new Error('Invalid response format from AI.');
        }

    } catch (error) {
        console.error("Error generating numbers with Gemini:", error);
        // Fallback to simple random generation on API error
        const numbers = new Set<number>();
        while(numbers.size < config.count) {
            numbers.add(Math.floor(Math.random() * config.max) + 1);
        }
        return Array.from(numbers).sort((a,b) => a - b);
    }
};
