<script lang="ts">
    import { fade } from 'svelte/transition';
    import { onMount, onDestroy, tick } from 'svelte';
    import Window from '$lib/components/Window.svelte';
    import { gameManager } from '$lib/stores/gameManager';
    import { goto } from '$app/navigation';
    
    let sequence: number[] = [];
    let playerSequence: number[] = [];
    let sequencesCompleted = 0;
    let glowingWindows: Set<number> = new Set();
    let isShowingSequence = false;
    let isTransitioning = false;
    let countdown = 0;
    let mounted = false;
    let instruction = "Watch all windows light up...";
    let gameState: 'watching' | 'playing' | 'complete' = 'watching';
    let gameStartTime = 0;
    let isFirstSequence = true;
    let isComplete = false;
    
    function calculateGameScore() {
        const timeScore = Math.max(0, 1000 - (Date.now() - gameStartTime));
        const accuracyBonus = sequence.length * 100;
        return Math.floor(timeScore / 10) + accuracyBonus;
    }
    
    let sequenceTimer: ReturnType<typeof setTimeout>;
    let feedbackTimer: ReturnType<typeof setTimeout>;
    
    async function showSequence() {
        isShowingSequence = true;
        for (const id of sequence) {
            glowingWindows = new Set([id]);
            await new Promise(r => {
                sequenceTimer = setTimeout(r, 500);
            });
            glowingWindows = new Set();
            await new Promise(r => {
                sequenceTimer = setTimeout(r, 100);
            });
        }
        isShowingSequence = false;
    }
    
    async function startGame() {
        sequence = [];
        playerSequence = [];
        glowingWindows = new Set([1,2,3,4,5,6,7]);
        
        await new Promise(r => {
            sequenceTimer = setTimeout(r, 1000);
        });
        glowingWindows = new Set();
    
        if (isFirstSequence) {
            instruction = `Get ready...`;
            for (let i = 3; i > 0; i--) {
                countdown = i;
                await new Promise(r => {
                    sequenceTimer = setTimeout(r, 600);
                });
            }
            countdown = 0;
            isFirstSequence = false;
        }
    
        const numWindows = 7;
        const sequenceLength = Math.floor(Math.random() * 3) + 2; 
        sequence = Array.from(
            { length: sequenceLength },
            () => Math.floor(Math.random() * numWindows) + 1
        );
    
        gameStartTime = Date.now();
    
        instruction = "Remember this sequence!";
        await showSequence();
        await tick();
    
        instruction = "Now click the windows in the same order!";
        gameState = 'playing';
    }
    
    function handleWindowClick(id: number) {
        if (isShowingSequence || gameState !== 'playing') return;
    
        playerSequence = [...playerSequence, id];
    
        glowingWindows = new Set([id]);
        feedbackTimer = setTimeout(() => {
            glowingWindows = new Set();
        }, 200);
    
        const isCorrectSoFar = playerSequence.every(
            (value, index) => value === sequence[index]
        );
    
        if (!isCorrectSoFar) {
            instruction = "Wrong sequence!";
            const CHURCH_INDEX = 0;
            const score = calculateGameScore();
            gameManager.recordGameResult(CHURCH_INDEX, false, score);
            isComplete = true;
            
            setTimeout(() => {
                isTransitioning = true;
                setTimeout(() => {
                    goto('/stickers');
                }, 800);
            }, 1000);
            return;
        }
    
        if (playerSequence.length === sequence.length) {
            sequencesCompleted++;
            if (sequencesCompleted >= 3) {
                const gameScore = calculateGameScore();
                onComplete(gameScore);
            } else {
                instruction = "Correct! Next sequence...";
                playerSequence = [];
                startGame();
            }
        }
    }

    function onComplete(score: number) {
        const CHURCH_INDEX = 0;
        gameManager.recordGameResult(CHURCH_INDEX, true, score);
        isComplete = true;
        
        setTimeout(() => {
            isTransitioning = true;
            setTimeout(() => {
                goto('/stickers');
            }, 800);
        }, 1000);
    }
    
    onDestroy(() => {
        clearTimeout(sequenceTimer);
        clearTimeout(feedbackTimer);
    });
    
    onMount(() => {
        mounted = true;
        startGame();
    });
</script>

{#if mounted}
    <div 
    class="min-h-screen h-full bg-cover bg-center bg-[url('/mist-shrouded.jpeg')]"
    transition:fade={{ duration: 1000 }}
    >
        <div class="absolute inset-0 w-full h-full flex flex-col items-center justify-center">
            <div class="text-black bg-amber-300 p-5 text-2xl mb-4 block">
                {instruction}
                {#if countdown > 0}
                    <span class="ml-2">{countdown}</span>
                {/if}
            </div>
            <div class="mx-4 relative w-full max-w-xl aspect-[4/3]">
                <figure class="absolute inset-0 bg-no-repeat bg-contain bg-center bg-[url('/church.png')] w-full h-full"></figure>
                <Window 
                    position="left-[8%] top-[54%] w-[23%] h-[39%]"
                    shape="rounded-t-full"
                    windowId={1}
                    onClick={handleWindowClick}
                    disabled={isShowingSequence || gameState !== 'playing'}
                    isGlowing={glowingWindows.has(1)}
                />
                <Window 
                    position="left-[45%] top-[38%] w-[13.5%] h-[26%]"
                    shape=""
                    windowId={2}
                    onClick={handleWindowClick}
                    disabled={isShowingSequence || gameState !== 'playing'}
                    isGlowing={glowingWindows.has(2)}
                />
                <Window 
                    position="left-[61%] top-[38%] w-[13.5%] h-[26%]"
                    shape=""
                    windowId={3}
                    onClick={handleWindowClick}
                    disabled={isShowingSequence || gameState !== 'playing'}
                    isGlowing={glowingWindows.has(3)}
                />
                <Window 
                    position="left-[45%] top-[68%] w-[13.5%] h-[26%]"
                    shape=""
                    windowId={4}
                    onClick={handleWindowClick}
                    disabled={isShowingSequence || gameState !== 'playing'}
                    isGlowing={glowingWindows.has(4)}
                />
                <Window 
                    position="left-[61%] top-[68%] w-[13.5%] h-[26%]"
                    shape=""
                    windowId={5}
                    onClick={handleWindowClick}
                    disabled={isShowingSequence || gameState !== 'playing'}
                    isGlowing={glowingWindows.has(5)}
                />
                <Window 
                    position="right-[2%] top-[18.5%] w-[17%] aspect-square"
                    shape="rounded-full"
                    windowId={6}
                    onClick={handleWindowClick}
                    disabled={isShowingSequence || gameState !== 'playing'}
                    isGlowing={glowingWindows.has(6)}
                />
                <Window 
                    position="right-[4%] top-[43%] w-[12.7%] h-[50%]"
                    shape=""
                    windowId={7}
                    onClick={handleWindowClick}
                    disabled={isShowingSequence || gameState !== 'playing'}
                    isGlowing={glowingWindows.has(7)}
                />
            </div>
        </div>
    </div>
{/if}

{#if isTransitioning}
    <div 
        class="absolute inset-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center"
    >
        <div class="text-white text-2xl">One second...</div>
    </div>
{/if}