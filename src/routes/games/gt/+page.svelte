<script lang="ts">
    import { gameManager } from "$lib/stores/gameManager";
    import { goto } from "$app/navigation";
    import { fade } from 'svelte/transition';
    import { onMount } from 'svelte';
    import { get } from "svelte/store";

    
    const TOTAL_SPACE = 100;
    const ICE_SPACE = 20;
    const REMAINING_SPACE = TOTAL_SPACE - ICE_SPACE;
    const GIN_INCREMENT = 5;
    const TONIC_INCREMENT = 10;
    const TARGET_GIN = REMAINING_SPACE / 3;
    const TARGET_TONIC = REMAINING_SPACE * 2 / 3;
  
    let gin = 0;
    let tonic = 0;
    let score: number = 0;
    let isComplete = false;
    let lastAdded: 'gin' | 'tonic' | null = null;
  
    let limeInGlass = false;
    let iceAdded = false;
  
    let liquidType = 'mixed';
    let currentGame: number;
    let isTransitioning = false;

    onMount(() => {
    const savedState = localStorage.getItem('gameState');
    if (savedState) {
        const state = JSON.parse(savedState);
        gin = state.gin || 0;
        tonic = state.tonic || 0;
        score = state.score || 0;
        isComplete = state.isComplete || false;
    }
});

export function onComplete(score: number) {
    const params = new URLSearchParams(window.location.search);
    const GAME_INDEX = 1;  // index for the game you're working with, in this case "7"
    
    gameManager.recordGameResult(GAME_INDEX, true, score);  // record result with gameManager
    
    isComplete = true;

    // Delay the transition message
    setTimeout(() => {
        isTransitioning = true;
        setTimeout(() => {
            goto('/stickers');  // Transition to the next page
        }, 1300);  // Transition after 1.3 seconds
    }, 1500);  // Show score for 1.5 seconds before transition
}
  
    $: {
      if (gin === 0 && tonic > 0) {
        liquidType = 'tonic';
      } else if (tonic === 0 && gin > 0) {
        liquidType = 'gin';
      } else if (gin > 0 && tonic > 0) {
        liquidType = 'mixed';
      }
    }
  
    $: remainingUnits = REMAINING_SPACE - gin - tonic;
    $: fillPercentage = ((gin + tonic + ICE_SPACE) / TOTAL_SPACE) * 100;
    $: liquidHeight = fillPercentage * 0.9; // Scale to fit in glass
    $: ratio = (gin + tonic) > 0 
  ? `${(gin / (gin + tonic) * 100).toFixed(1)}% gin : ${(tonic / (gin + tonic) * 100).toFixed(1)}% tonic` 
  : ''; 

    
    $: {
      if (gin + tonic === REMAINING_SPACE) {
        let baseScore = 100;
        const ginRatio = gin / (gin + tonic);
        const targetRatio = TARGET_GIN / (TARGET_GIN + TARGET_TONIC);
  
        // adjust score based on ratio match
        baseScore -= Math.abs(ginRatio - targetRatio) * 100;
  
        // deduct points for missing lime or ice
        if (!limeInGlass) baseScore -= 20;
        if (!iceAdded) baseScore -= 20;
  
        score = Math.max(0, Math.round(baseScore)); // prevent negative score
        isComplete = true;
        onComplete(score);
      }
    }
  
    function addGin() {
      if (gin + tonic + GIN_INCREMENT <= REMAINING_SPACE) {
        gin += GIN_INCREMENT;
        lastAdded = 'gin';
        setTimeout(() => (lastAdded = null), 300);
      }
    }
  
    function addTonic() {
      if (gin + tonic + TONIC_INCREMENT <= REMAINING_SPACE) {
        tonic += TONIC_INCREMENT;
        lastAdded = 'tonic';
        setTimeout(() => (lastAdded = null), 300);
      }
    }
  
    function moveLime() {
      limeInGlass = true;
    }
  
    function addIce() {
      iceAdded = true;
    }
  
    function reset() {
      gin = 0;
      tonic = 0;
      score = 0;
      isComplete = false;
      lastAdded = null;
      limeInGlass = false;
      iceAdded = false;
      liquidType = 'mixed';
    }
  
    // Pre-generate sparkle data to keep consistent between renders
    const sparkles = Array(10).fill(null).map((_, i) => ({
      id: i,
      x: 40 + Math.random() * 40,
      y: () => 100 - liquidHeight + Math.random() * 20,
      size: Math.random() * 2,
      delay: Math.random() * 1000 // unique delay for each sparkle
    }));


  </script>
{#if isComplete}
    <div class="fixed inset-0 z-[1000] flex items-center justify-center bg-black bg-opacity-50">
        <div class="bg-white p-8 rounded-lg shadow-xl">
        <div class="text-4xl font-bold text-green-500">
            Score: {score}
        </div>
        </div>
    </div>
{/if}
  <div class=" min-w-[100vw] text-center w-full max-w-4xl mx-auto p-8 bg-gradient-to-r from-red-950 via-red-800 to-red-950 absolute top-0 bottom-0 left-0 right-0">
    
    <div class="relative p-2 mb-8">
        <span class="text-7xl font-bold tracking-widest 
        marquee-text
        [animation:_neonPulse_2s_ease-in-out_infinite]
        [text-shadow:_0_0_7px_#faf0bc,_0_0_10px_#fff,_0_0_21px_#ffd700,_0_0_42px_#ffd700]
        [filter:_drop-shadow(0_0_10px_rgba(255,215,0,0.5))]">
        BAR•X
        </span>
    </div>
  
    <div class="inline-block text-center align-bottom">
      <div class="relative w-full h-96 max-w-[300px] max-h-[300px] mx-auto">
        <svg viewBox="0 0 120 120" class="w-full h-full relative z-[100]">
            <image href="/ice-cubes.png" 
                 x={iceAdded ? "20" : "20"} 
                 y={iceAdded ? "40" : "-140"} 
                 width="80" 
                 height="80" 
                 class="transition-all duration-300 cursor-pointer"
                 on:click={addIce} />
          <defs>
            <linearGradient id="tonicGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#E6F2FF" stop-opacity="0.9" />
              <stop offset="100%" stop-color="#B0E0E6" stop-opacity="0.9" />
            </linearGradient>
            <linearGradient id="ginGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#B0E0E6" stop-opacity="0.9" />
              <stop offset="100%" stop-color="#87CEEB" stop-opacity="0.9" />
            </linearGradient>
          </defs>
  
          <line x1="20" y1="85" x2="100" y2="85" 
                stroke="#e5e7eb" 
                stroke-width="1" 
                stroke-dasharray="2,2"/>
                
          {#if gin + tonic + ICE_SPACE > 0}
            <path d="M21 {100 - liquidHeight} 
                    L99 {100 - liquidHeight} 
                    L100 100 
                    C100 110, 20 110, 20 100 Z" 
                  fill={liquidType === 'gin' ? 'url(#ginGradient)' : 
                        (liquidType === 'tonic' || liquidType === 'mixed' ? 'url(#tonicGradient)' : 'url(#ginGradient)')}
                  class="transition-all duration-300"
                  class:gin-added={lastAdded === 'gin'}
                  class:tonic-added={lastAdded === 'tonic'} />
          {/if}
  
          {#if liquidType === 'tonic' || liquidType === 'mixed'}
            {#each sparkles as sparkle (sparkle.id)}
              <circle 
                cx={sparkle.x} 
                cy={sparkle.y()} 
                r={sparkle.size} 
                fill="white" 
                class="sparkle"
                style="animation-delay: {sparkle.delay}ms;"
              />
            {/each}
          {/if}
  
          <image href="/lime.png" 
                 x={limeInGlass ? "0" : "5"} 
                 y={limeInGlass ? "0" : "-140"} 
                 width="50" 
                 height="50" 
                 class="transition-all duration-300 cursor-pointer"
                 on:click={moveLime} />
        </svg>
        <img 
        src="/glass-gt.png" 
        alt="Glass" 
        class="absolute w-full h-full top-0"
      />
      </div>
    </div>
  
    <div class="inline-block w-1/4 text-right align-top font-architects-daughter text-4xl tracking-widest">
      <div class="space-y-4">
        <button
          on:click={addIce}
          class="w-full px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={gin + tonic + TONIC_INCREMENT > REMAINING_SPACE}
        >
          ice
        </button>
        <button
          on:click={moveLime}
          class="w-full px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={gin + tonic + TONIC_INCREMENT > REMAINING_SPACE}
        >
          lime
        </button>
        <button
          on:click={addGin}
          class="w-full px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={gin + tonic + GIN_INCREMENT > REMAINING_SPACE}
        >
          gin
        </button>
        <button
          on:click={addTonic}
          class="w-full px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={gin + tonic + TONIC_INCREMENT > REMAINING_SPACE}
        >
          tonic
        </button>
      </div>
    </div>
  
    {#if ratio}
      <div class="font-architects-daughter text-center tracking-widest mt-2 text-lime-300 bg-black/30 rounded-lg px-4 py-2 text-lg">
        {ratio}
      </div>
    {/if}
  </div>
  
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
  
  <style>
    /* Add optional subtle animation for added liquids */
    .gin-added {
      animation: gin-highlight 0.3s ease-out;
    }
    .tonic-added {
      animation: tonic-highlight 0.3s ease-out;
    }
    .sparkle {
      animation: sparkle 1s infinite alternate;
      opacity: 0;
    }

    .marquee-text {
    background-size: 10px 10px;
    background-image: radial-gradient(
      circle at center,
      #fff6c4 25%, 
      #ffd700 50%
    );
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  @keyframes neonPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.8; }
  }

    @keyframes gin-highlight {
      0% { fill-opacity: 0.7; }
      100% { fill-opacity: 1; }
    }
    @keyframes tonic-highlight {
      0% { fill-opacity: 0.7; }
      100% { fill-opacity: 1; }
    }
    @keyframes sparkle {
      0% { opacity: 0; }
      50% { opacity: 1; }
      100% { opacity: 0; }
    }

    @keyframes neonPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.8; }
    }

    @keyframes bulbFlicker {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  </style>