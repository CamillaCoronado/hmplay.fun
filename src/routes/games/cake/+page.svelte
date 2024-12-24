<script lang="ts">
    import { onMount, onDestroy } from 'svelte';
    import { goto } from '$app/navigation';
    import { fade } from 'svelte/transition';
    import { gameManager } from '$lib/stores/gameManager';

    // State
    let candles = Array(26).fill(false);
    let gameState: 'lighting' | 'warmup' | 'blowing' | 'complete' = 'lighting';
    let warmupTimer = 3;
    let blowTimer = 2;
    let windPower = 0;
    let isTransitioning = false;

    // Refs
    let clickStartTime: number | null = null;
    let lastKeyDown: number | null = null;
    let clickCount = 0;
    let warmupInterval: ReturnType<typeof setInterval> | null = null;
    let blowInterval: ReturnType<typeof setInterval> | null = null;
    let powerUpdateInterval: ReturnType<typeof setInterval> | null = null;

    // Computed
    $: cps = clickStartTime && gameState === 'blowing' 
        ? (clickCount / ((Date.now() - clickStartTime) / 1000)).toFixed(1)
        : '0.0';

    function onComplete(candlesBlown: number) {
        const CAKE_INDEX = 4; // Cake is the last game
        gameManager.recordGameResult(CAKE_INDEX, true, candlesBlown);
        
        setTimeout(() => {
            isTransitioning = true;
            setTimeout(() => {
                goto('/stickers');
            }, 1300);
        }, 1500);
    }

    function handleCandleClick(index: number) {
        if (gameState !== 'lighting') return;
        
        candles[index] = true;
        candles = candles; // Trigger reactivity
        
        if (candles.every(c => c)) {
            gameState = 'warmup';
            startWarmupTimer();
        }
    }

    function startWarmupTimer() {
        warmupInterval = setInterval(() => {
            warmupTimer -= 1;
            if (warmupTimer <= 0) {
                clearInterval(warmupInterval!);
                gameState = 'blowing';
                clickStartTime = Date.now();
                clickCount = 0;
                startBlowTimer();
                startPowerUpdates();
            }
        }, 1000);
    }

    function startBlowTimer() {
        blowInterval = setInterval(() => {
            blowTimer -= 0.1;
            blowTimer = +blowTimer.toFixed(1);
            
            if (blowTimer <= 0) {
                clearInterval(blowInterval!);
                finishBlow();
            }
        }, 100);
    }

    function startPowerUpdates() {
        powerUpdateInterval = setInterval(() => {
            if (!clickStartTime) return;
            const duration = (Date.now() - clickStartTime) / 1000;
            if (duration > 0) {
                const currentCps = clickCount / duration;
                windPower = Math.min(100, (currentCps/7) * 100);
            }
        }, 50);
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.code !== 'Space' || gameState !== 'blowing') return;
        if (lastKeyDown && Date.now() - lastKeyDown < 50) return;
        
        lastKeyDown = Date.now();
        clickCount++;
    }

    function handleKeyup(e: KeyboardEvent) {
        if (e.code === 'Space') {
            lastKeyDown = null;
        }
    }

    function finishBlow() {
        if (!clickStartTime) return;
        
        const duration = (Date.now() - clickStartTime) / 1000;
        const cps = clickCount / duration;
        
        // Calculate how many candles to blow out
        let candlesToBlow = Math.max(3, Math.floor(cps * 3.7));
        candlesToBlow = Math.min(candlesToBlow, 26)
        
        let litIndices = candles.reduce((acc: number[], c, i) => c ? [...acc, i] : acc, []);
        
        // Randomly select and blow out candles
        for (let i = 0; i < candlesToBlow; i++) {
            if (litIndices.length === 0) break;
            const randomIndex = Math.floor(Math.random() * litIndices.length);
            const candleIndex = litIndices[randomIndex];
            candles[candleIndex] = false;
            litIndices.splice(randomIndex, 1);
        }
        
        candles = candles; // Trigger reactivity
        windPower = 0;
        gameState = 'complete';
        
        onComplete(candlesToBlow);
    }

    onMount(() => {
        window.addEventListener('keydown', handleKeydown);
        window.addEventListener('keyup', handleKeyup);
    });

    onDestroy(() => {
        window.removeEventListener('keydown', handleKeydown);
        window.removeEventListener('keyup', handleKeyup);
        if (warmupInterval) clearInterval(warmupInterval);
        if (blowInterval) clearInterval(blowInterval);
        if (powerUpdateInterval) clearInterval(powerUpdateInterval);
    });
</script>

<div 
    class="relative flex flex-col items-center justify-center h-96 w-full" 
    class:opacity-0={isTransitioning}
    in:fade
>
    {#if gameState === 'blowing'}
        <div class="absolute top-4 left-4 w-32">
            <div class="text-sm mb-1">wind power</div>
            <div class="h-4 bg-gray-200 rounded overflow-hidden">
                <div 
                    class="h-full bg-blue-500 transition-all duration-100"
                    style="width: {windPower}%"
                ></div>
            </div>
            <div class="mt-2 text-sm flex justify-between">
                <span>clicks/sec: {cps}</span>
            </div>
            <div class="mt-1 text-sm flex justify-between">
                <span>time: {blowTimer.toFixed(1)}s</span>
            </div>
        </div>
    {/if}

    <div class="absolute top-8 left-[50%] -translate-x-[50%] text-center text-lg text-gray-600">
        {#if gameState === 'lighting'}
            <div>light all the candles!</div>
            <div class="text-sm mt-2 text-gray-500">
                (then get ready to mash SPACEBAR as fast as you can...)
            </div>
        {:else if gameState === 'warmup'}
            <div>get ready in {warmupTimer}...</div>
            <div class="text-sm mt-2 text-gray-500">
                you'll have 2 seconds to mash SPACEBAR!
            </div>
        {:else if gameState === 'blowing'}
            <div>SMASH SPACEBAR TO BLOW!</div>
        {:else if gameState === 'complete'}
            <div>blew out {26 - candles.filter(c => c).length} candles!</div>
        {/if}
    </div>

    <div class="relative bg-white mt-[300px] rounded-lg shadow-lg p-8">
        <img 
            src="/cake.png" 
            alt="Birthday cake" 
            class="rounded-lg absolute inset-0 w-full h-full object-contain"
        />
        <div class="relative" style="width: 400px; height: 350px">
            {#each candles as isLit, i}
                {@const angle = (i * (360 / 26)) * (Math.PI / 180)}
                {@const radiusX = 175}
                {@const radiusY = 85}
                {@const x = 185 + radiusX * Math.cos(angle)}
                {@const y = 30 + radiusY * Math.sin(angle)}
                <button 
                    type="button"
                    class="absolute scale-75 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                    on:click={() => handleCandleClick(i)}
                    on:keydown={(e) => e.key === 'Enter' && handleCandleClick(i)}
                    aria-label={isLit ? "Lit candle" : "Unlit candle"}
                    style="left: {x}px; top: {y}px; transform: scale(0.75)"
                >
                    <img 
                        src="/candle.png" 
                        alt="Candle" 
                        class="mx-auto w-5 h-10"
                    />
                    {#if isLit}
                        <div class="absolute -top-4 left-1/2 transform -translate-x-1/2 animate-flame">
                            <div 
                                class="w-3 h-5 bg-yellow-400 rounded-full blur-sm"
                                class:animate-flicker={windPower > 0 && gameState === 'blowing'}
                                style="transform: translateX({windPower > 0 && gameState === 'blowing' ? Math.sin(Date.now() / 50) * 3 : 0}px)"
                            ></div>
                        </div>
                    {/if}
                </button>
            {/each}
        </div>
    </div>

    {#if gameState === 'complete' && !isTransitioning}
    <div class="fixed inset-0 z-[1000] flex items-center justify-center bg-black bg-opacity-50">
        <div class="bg-white p-8 rounded-lg shadow-xl">
            <div class="text-4xl font-bold text-green-500">
                Candles Blown: {26 - candles.filter(c => c).length}
            </div>
        </div>
    </div>
{/if}

{#if isTransitioning}
    <div 
        class="fixed inset-0 bg-white z-[2000]"
        transition:fade={{ duration: 500 }}
    >
        <div class="absolute inset-0 flex items-center justify-center">
            <div class="text-3xl text-black">One second...</div>
        </div>
    </div>
{/if}
</div>

<style>
    .opacity-0 {
        opacity: 0;
        transition: opacity 1s ease-out;
    }

    @keyframes flame {
        0%, 100% { transform: translate(-50%, 0) scale(1); }
        50% { transform: translate(-50%, 0) scale(1.2); }
    }

    @keyframes flicker {
        0%, 100% { transform: translate(-50%, 0) translateX(-3px); }
        50% { transform: translate(-50%, 0) translateX(3px); }
    }

    :global(.animate-flame) {
        animation: flame 0.8s infinite;
    }

    :global(.animate-flicker) {
        animation: flicker 0.1s infinite;
    }
</style>