<script lang="ts">
    import { onMount } from 'svelte';
    import { addDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
    import { db } from '$lib/firebase';

    interface LeaderboardEntry {
        name: string;
        score: number;
        date: Date;
        rank: string;
    }
    
    let leaderboard: LeaderboardEntry[] = [];
    let playerName = '';
    let newScore: number | null = null;
    

    export let isOpen: boolean = true; // controls whether the modal is visible

    function closeModal() {
        isOpen = false;
    }

    function saveToLocalStorage() {
        localStorage.setItem('gameLeaderboard', JSON.stringify(leaderboard));
    }

    function loadFromLocalStorage() {
        const stored = localStorage.getItem('gameLeaderboard');
        if (stored) {
            leaderboard = JSON.parse(stored).map((entry: LeaderboardEntry) => ({
                ...entry,
                date: new Date(entry.date),
            }));
        }
    }

    async function addScore() {
    if (!playerName || newScore === null) return;

    const newEntry = {
        name: playerName.toUpperCase(),
        score: newScore,
        date: new Date(),
        rank: calculateRank(newScore)
    };

    try {
        await addDoc(collection(db, 'scores'), newEntry);
        
        // Fetch updated leaderboard
        const q = query(collection(db, 'scores'), orderBy('score', 'desc'), limit(10));
        const snapshot = await getDocs(q);
        leaderboard = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                name: data.name,
                score: data.score,
                date: new Date(data.date.toDate()),
                rank: data.rank
            } as LeaderboardEntry;
        });

        newScore = null;
        playerName = '';
    } catch (error) {
        console.error('Error saving score:', error);
    }
}

    function calculateRank(score: number): string {
        if (score > 750 ) return 'LEGEND';
        if (score > 500) return 'MASTER';
        if (score > 250) return 'EXPERT';
        return 'ROOKIE';
    }

    async function loadLeaderboard() {
        try {
            const q = query(collection(db, 'scores'), orderBy('score', 'desc'), limit(10));
            const snapshot = await getDocs(q);
            leaderboard = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    name: data.name,
                    score: data.score,
                    date: new Date(data.date.toDate()),
                    rank: data.rank
                } as LeaderboardEntry;
            });
        } catch (error) {
            console.error('Error loading leaderboard:', error);
        }
    }

    onMount(() => {
        loadLeaderboard();

        const handleKeydown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeModal();
            }
        };

        window.addEventListener('keydown', handleKeydown);
        return () => {
            window.removeEventListener('keydown', handleKeydown);
        };
    });

    export function setNewScore(score: number) {
        newScore = score;
    }
</script>

<style>
    .modal-backdrop {
        position: fixed;
        inset: 0;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 50;
    }

    .modal-content {
        background-color: white;
        padding: 2rem;
        border-radius: 0.5rem;
        max-width: 400px;
        width: 100%;
        position: relative;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .close-button {
        position: absolute;
        top: 0.5rem;
        right: 0.5rem;
        background: transparent;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        color: #555;
    }

    .close-button:hover {
        color: #000;
    }

    .leaderboard-highlight {
        color: gold;
        font-weight: bold;
    }
</style>

{#if isOpen}
    <div role="button"
    tabindex="0"
    on:keydown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        const target = e.target as HTMLElement;
        target?.click();
      }}
    aria-label="modal-close" class="modal-backdrop" on:click={closeModal}>
        <div role="button"
        tabindex="0"
        on:keydown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            const target = e.target as HTMLElement;
            target?.click();
          }}
        aria-label="modal-stop" class="modal-content" on:click|stopPropagation>
            <button class="close-button" on:click={closeModal}>&times;</button>
            <h1 class="text-3xl font-bold mb-6 text-center">LEADERBOARD</h1>

            {#if newScore !== null}
                <div class="mb-4">
                    <input 
                        bind:value={playerName}
                        maxlength="3"
                        placeholder="YOUR NAME (3 LETTERS)"
                        class="w-full p-2 border uppercase text-center"
                    />
                    <button 
                        on:click={addScore}
                        disabled={!playerName}
                        class="w-full mt-2 p-2 bg-amber-300 text-black disabled:bg-gray-300"
                    >
                        SAVE SCORE
                    </button>
                </div>
            {/if}

            <table class="w-full">
                <thead>
                    <tr class="border-b">
                        <th class="text-left">RANK</th>
                        <th class="text-left">NAME</th>
                        <th class="text-right">SCORE</th>
                        <th class="text-right">TITLE</th>
                    </tr>
                </thead>
                <tbody>
                    {#each leaderboard as entry, index}
                        <tr class={index === 0 ? 'leaderboard-highlight' : ''}>
                            <td>{index + 1}</td>
                            <td>{entry.name}</td>
                            <td class="text-right">{entry.score}</td>
                            <td class="text-right">{entry.rank}</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    </div>
{/if}
