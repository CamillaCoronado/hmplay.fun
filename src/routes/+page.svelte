<script>
    import { fade } from 'svelte/transition';
    import { goto } from '$app/navigation';
    let isTransitioning = false;

    function startGame() {
        isTransitioning = true;
        setTimeout(() => {
            goto('/games/church');
        }, 1500);
    }
</script>

<div class="min-h-screen flex items-center justify-center bg-cover bg-center bg-[url('/north-norfolk-ai.jpeg')]">
    <button 
        on:click={startGame}
        class="px-10 py-4 text-xl text-gray-800 bg-white rounded-lg shadow-lg hover:scale-105 transition-transform animate-bounce"
        style="animation-duration: 2s;"
    >
        Play
    </button>
</div>

{#if isTransitioning}
    <div 
        class="fixed inset-0 bg-white"
        transition:fade={{ duration: 500 }}
    ></div>
{/if}