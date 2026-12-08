<script lang="ts">
    import { onMount } from 'svelte';
    import { addDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
    import { db } from '$lib/firebase';
    import ArcadeNameEntry from './ArcadeNameEntry.svelte';

    const PENDING_KEY = 'pendingScore';

    interface LeaderboardEntry {
        name: string;
        score: number;
        date: Date;
        rank: string;
    }
    
    let leaderboard: LeaderboardEntry[] = [];
    let newScore: number | null = null;
    let saving = false;
    

    export let isOpen: boolean = true; // controls whether the modal is visible

    function closeModal() {
        // don't let a stray click or Escape throw away an unsaved score
        if (newScore !== null) return;
        isOpen = false;
    }

    function skipEntry() {
        newScore = null;
        localStorage.removeItem(PENDING_KEY);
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

    async function addScore(playerName: string) {
    if (!playerName || newScore === null || saving) return;
    saving = true;

    const newEntry = {
        name: playerName,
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
        localStorage.removeItem(PENDING_KEY);
    } catch (error) {
        console.error('Error saving score:', error);
        alert('could not save your score, try again');
    } finally {
        saving = false;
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

        // a score that was never saved (page closed / reloaded) gets another chance
        const pending = localStorage.getItem(PENDING_KEY);
        if (pending !== null && newScore === null) {
            newScore = Number(pending);
            isOpen = true;
        }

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
        localStorage.setItem(PENDING_KEY, String(score));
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
            {#if newScore === null}
                <button class="close-button" on:click={closeModal}>&times;</button>
            {/if}
            <h1 class="text-3xl font-bold mb-6 text-center">LEADERBOARD</h1>

            {#if newScore !== null}
                <div class="mb-4">
                    <ArcadeNameEntry score={newScore} {saving} on:submit={(e) => addScore(e.detail)} />
                    <button
                        type="button"
                        on:click|stopPropagation={skipEntry}
                        class="mt-2 w-full text-xs text-gray-400 underline"
                    >
                        skip, don't save my score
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
