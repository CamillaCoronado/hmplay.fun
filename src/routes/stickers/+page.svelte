<script lang="ts">
    import { gameManager } from '$lib/stores/gameManager';
    import { goto } from '$app/navigation';
    import { browser } from '$app/environment';
    import { get } from 'svelte/store';
    import LeaderBoard from '$lib/components/LeaderBoard.svelte';

    let winCount = 0;
    let gameResults: ('win' | 'lose' | 'pending')[] = [];
    let leaderboardComponent: any; // ref to leaderboard
    let isOpen = false;
    let isTransitioning = false;
    let hasShownLeaderboard: boolean;


    const games = [
        { label: 'church', id: '1' },
        { label: 'gt', id: '2' },
        { label: 'bird', id: '3' },
        // { label: 'nina', id: '4'},
        { label: 'bridge', id: '4' },
        { label: 'cake', id: '5' }
    ];


    $: cakeIsLocked = winCount < games.length - 1;  

    $: if (browser) {
    const currentState = get(gameManager);
    gameResults = currentState.gameResults;
    winCount = gameResults.filter(result => result === 'win').length;
    hasShownLeaderboard = currentState.hasShownLeaderboard;

    if (winCount === games.length && !currentState.hasShownLeaderboard) {
        gameManager.setLeaderboardShown();
        isOpen = true;
        setTimeout(() => {
            leaderboardComponent?.setNewScore(currentState.totalScore);
        }, 0);
    }
}

    function handleGameSelect(game: typeof games[0]) {
        const gameIndex = games.findIndex(g => g.id === game.id);
        if (gameIndex === -1) return;

        if (game.label === 'cake' && winCount < games.length - 1) {
            return;
        }

        const isReplay = gameResults[gameIndex] === 'win';
        goto(`/games/${game.label}${isReplay ? '?replay=true' : ''}`);
    }
    
    async function handleReset() {
    isTransitioning = true;
    await new Promise(resolve => setTimeout(resolve, 1000));
    localStorage.clear();
    gameManager.reset();
    goto('/');
}

</script>
<div class="min-h-screen bg-amber-50 p-4 md:p-4">
    <button on:click={() => goto("/secret")} class="block mb-[30px]">
        <img 
            src="/logo.png" 
            alt="Harvey's Corner" 
            class="rounded-lg absolute md-relative text-center inline-block h-[100px] object-contain"
        />
    </button>
    <div class="max-w-3xl mx-auto">
{#if hasShownLeaderboard}
    <div class="text-right">
        <button 
        on:click={() => isOpen = true}
        class="transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 mb-4 px-4 py-2 bg-amber-300 text-black rounded-lg shadow-lg"
        >
        View Leaderboard
        </button>
        <button 
            on:click={handleReset}
            class="transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 mb-4 px-4 py-2 bg-amber-300 text-black rounded-lg shadow-lg"
        >
            Reset
        </button>
    </div>
    {/if}
    <LeaderBoard 
    bind:this={leaderboardComponent}
    bind:isOpen={isOpen} />
    </div>
    
    <div class="max-w-3xl mx-auto bg-white rounded-xl shadow-xl p-6 md:p-8">
        <!-- Progress Bar -->
        <div class="h-6 mb-8 rounded-full overflow-hidden bg-amber-100">
            <div
                class="h-full bg-amber-300 transition-all duration-300 ease-out rounded-full"
                style="width: {(winCount / games.length) * 100}%"
            ></div>
        </div>

        <!-- Game Grid -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {#each games as game, index}
                {@const isWon = gameResults[index] === 'win'}
                
                
                <button 
                    on:click={() => handleGameSelect(game)}
                    class="aspect-square relative cursor-pointer transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 {game.label === 'cake' && cakeIsLocked ? 'opacity-50' : ''}"
                    disabled={game.label === 'cake' && cakeIsLocked}
                    aria-label={isWon ? `Replay ${game.label} game` : `Play ${game.label} game`}
                >
                {#if browser}
                    <img
                        src="/stickers/{game.label}-{isWon ? 'sticker' : 'outline'}.png"
                        alt={isWon ? `${game.label} sticker` : 'Empty sticker slot'}
                        class="w-full h-full object-contain rounded-lg"
                    />
                {/if}
                </button>
            {/each}
        </div>
    </div>
</div>

{#if isTransitioning}
    <div 
        class="absolute inset-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center"
    >
        <div class="text-white text-2xl">One second...</div>
    </div>
{/if}
