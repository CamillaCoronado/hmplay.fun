import { writable } from 'svelte/store';

const GAME_IDS = ['church', 'gt', 'bird', 'bridge', 'cake'] as const;

interface GameState {
    totalScore: number;
    gameScores: number[];
    gameResults: ('win' | 'lose' | 'pending')[];
    isGameSeriesComplete: boolean;
    strikes: number;
    hasShownLeaderboard: boolean;
}

const RANK_THRESHOLDS = {
    MASTER: 5000,
    EXPERT: 3000,
    ADVANCED: 1500
} as const;

function createGameManager() {
    function getInitialState(): GameState {
        const defaultState = {
            totalScore: 0,
            gameScores: Array(5).fill(0),
            gameResults: Array(5).fill('pending'),
            isGameSeriesComplete: false,
            strikes: 0,
            hasShownLeaderboard: false
        };
        
        if (typeof window === 'undefined') {
            return defaultState;
        }

        try {
            const stored = localStorage.getItem('gameState');
            if (!stored) throw new Error('No stored state');

            const parsed = JSON.parse(stored);
            
            // Ensure arrays are the correct length
            const gameScores = Array.isArray(parsed.gameScores) ? 
                [...parsed.gameScores].slice(0, 5) : Array(5).fill(0);
            if (gameScores.length < 5) {
                gameScores.push(...Array(5 - gameScores.length).fill(0));
            }
            
            const gameResults = Array.isArray(parsed.gameResults) ?
                [...parsed.gameResults].slice(0, 5) : Array(5).fill('pending');
            if (gameResults.length < 5) {
                gameResults.push(...Array(5 - gameResults.length).fill('pending'));
            }
            
            return {
                totalScore: parsed.totalScore ?? 0,
                gameScores,
                gameResults,
                isGameSeriesComplete: parsed.isGameSeriesComplete ?? false,
                strikes: parsed.strikes ?? 0,
                hasShownLeaderboard: parsed.hasShownLeaderboard ?? false 
            };
        } catch {
            return defaultState;
        }
    }

    const { subscribe, update } = writable<GameState>(getInitialState());

    if (typeof window !== 'undefined') {
        subscribe(state => {
            console.log('Saving state to localStorage:', state);
            localStorage.setItem('gameState', JSON.stringify(state));
        });
    }

    function calculateTotalScore(scores: number[]): number {
        return scores.reduce((sum, score) => sum + score, 0);
    }

    return {
        subscribe,
        
        recordGameResult(gameIndex: number, success: boolean, score = 0) {
            return update(state => {
                if (state.isGameSeriesComplete) return state;
                
                if (gameIndex < 0 || gameIndex >= GAME_IDS.length) return state;
                
                const newGameScores = [...state.gameScores];
                const newGameResults = [...state.gameResults];
                
                if (success) {
                    newGameScores[gameIndex] = score;
                    newGameResults[gameIndex] = 'win';
                } else {
                    newGameResults[gameIndex] = 'lose';
                }

                const winCount = newGameResults.filter(r => r === 'win').length;
                const isComplete = winCount === GAME_IDS.length;

                return {
                    ...state,
                    strikes: success ? state.strikes : state.strikes + 1,
                    totalScore: calculateTotalScore(newGameScores),
                    gameScores: newGameScores,
                    gameResults: newGameResults,
                    isGameSeriesComplete: isComplete
                };
            });
        },

        replayGame(gameIndex: number, score: number) {
            return update(state => {
                if (gameIndex < 0 || gameIndex >= GAME_IDS.length) return state;
                
                const currentScore = state.gameScores[gameIndex] || 0;
                if (score <= currentScore) return state;
                
                const newGameScores = [...state.gameScores];
                newGameScores[gameIndex] = score;
                
                return {
                    ...state,
                    gameScores: newGameScores,
                    totalScore: calculateTotalScore(newGameScores)
                };
            });
        },

        calculateFinalRank(state: GameState): string {
            const winCount = state.gameResults.filter(r => r === 'win').length;
            if (winCount < GAME_IDS.length) return 'Novice';
            
            if (state.totalScore > RANK_THRESHOLDS.MASTER) return 'Master';
            if (state.totalScore > RANK_THRESHOLDS.EXPERT) return 'Expert';
            if (state.totalScore > RANK_THRESHOLDS.ADVANCED) return 'Advanced';
            if (state.strikes === 0) return 'Perfect Rookie';
            return 'Novice';
        },

        reset() {
            update(() => ({
                totalScore: 0,
                gameScores: Array(5).fill(0),
                gameResults: Array(5).fill('pending'),
                isGameSeriesComplete: false,
                strikes: 0,
                hasShownLeaderboard: false
            }));
        },

        setLeaderboardShown() {
            update(state => ({
                ...state,
                hasShownLeaderboard: true
            }));
        }
    };
}

export const gameManager = createGameManager();