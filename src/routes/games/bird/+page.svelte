<script lang="ts">
    import { onMount } from 'svelte';
    import { gameManager } from "$lib/stores/gameManager";
    import { goto } from "$app/navigation";
    import { fade } from 'svelte/transition';

    let isComplete = false;
    let isTransitioning = false;
  
    let canvas: HTMLCanvasElement;
    let pipeContainer: HTMLDivElement;
    let birdContainer: HTMLDivElement
    let ctx: CanvasRenderingContext2D;
  
    // Game state
    let birdY = 200;
    let birdVelocity = 0;
    let hands: Hand[] = [];
    let score = 0;
    let gameOver = false;
    let frameCount = 0;
    let gameStarted = false;
    let isExploding = false;
    let explosionParticles: {x: number, y: number, vx: number, vy: number, life: number}[] = [];
    


  
    const GRAVITY = .8;
    const FLAP_VELOCITY = -10;
    const BIRD_SIZE = 15;
    const HAND_WIDTH = 40;
    const HAND_GAP = 140;
    const SPAWN_INTERVAL = 60;
  
    // Define the hand interface
    interface Hand {
      x: number;
      height: number;
      counted: boolean;
    }

    function onComplete(score: number) {
    const BIRD_INDEX = 2;  // index for bird game
    
    gameManager.recordGameResult(BIRD_INDEX, true, score);
    isComplete = true;
    
    // Delay the transition message
    setTimeout(() => {
       isComplete = false;
        isTransitioning = true;
        setTimeout(() => {
            goto('/stickers');
        }, 1300);
    }, 1500);
}
  
    const reset = () => {
        birdY = 200;
        birdVelocity = 0;
        hands = [];
        score = 0;
        gameOver = false;
        frameCount = 0;
        isExploding = false;
        explosionParticles = [];
        gameStarted = false;
    };
  
    const update = () => {
      if (!gameStarted || gameOver) return;
  
      birdVelocity += GRAVITY;
      birdY += birdVelocity;
  
      frameCount++;
      if (frameCount % SPAWN_INTERVAL === 0) {
        const minHeight = 50;  // lowered this to allow more variance
        const maxHeight = canvas.height - HAND_GAP - minHeight;
        const baseHeight = Math.random() * (maxHeight - minHeight) + minHeight;
        const VARIANCE = baseHeight * 0.8;  // 80% variance
        const finalHeight = baseHeight + (Math.random() * 2 - 1) * VARIANCE;

        hands.push({
          x: canvas.width,
          height: Math.max(minHeight, Math.min(maxHeight, finalHeight)), // clamp height
          counted: false,
        });
      }
  
      hands = hands
        .map(hand => ({
          ...hand,
          x: hand.x - 5,
        }))
        .filter(hand => hand.x > -HAND_WIDTH);
  
      if (birdY < 0 || birdY > canvas.height) {
        startExplosion();
        return;
      }
  
      hands.forEach(hand => {
        if (!hand.counted && hand.x + HAND_WIDTH < 100) {
          hand.counted = true;
          score++;
        }
  
        if (100 + BIRD_SIZE > hand.x && 100 - BIRD_SIZE < hand.x + HAND_WIDTH) {
          if (birdY - BIRD_SIZE < hand.height || birdY + BIRD_SIZE > hand.height + HAND_GAP) {
            startExplosion();
          }
        }
      });
    };

    const startExplosion = () => {
  isExploding = true;
  for (let i = 0; i < 20; i++) {
    explosionParticles.push({
      x: 100,
      y: birdY,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      life: 1.0
    });
  }
  setTimeout(() => {
    gameOver = true;
    isExploding = false;
    pipeContainer.innerHTML = '';
  }, 500);
};
  
const draw = () => {
  if (!ctx || !pipeContainer) return;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Clear existing pipes
  pipeContainer.innerHTML = '';

  if (!gameStarted) {
    ctx.fillStyle = '#333';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
ctx.fillText('press SPACE to start', canvas.width / 2, canvas.height / 2 - 20);
ctx.fillText('FLAP TO FLY [Space] or [Click]', canvas.width / 2, canvas.height / 2 + 20);
    return;
  }

  

  // Draw hands FIRST
  hands.forEach(hand => {
    const topPipe = document.createElement('img');
    topPipe.src = '/alien.svg';
    topPipe.style.position = 'absolute';
    topPipe.style.left = `${hand.x}px`;
    topPipe.style.bottom = `${canvas.height - hand.height}px`;
    topPipe.style.width = `${HAND_WIDTH}px`;
    topPipe.style.transform = 'rotate(180deg)';
    pipeContainer.appendChild(topPipe);

    const bottomPipe = document.createElement('img');
    bottomPipe.src = '/alien.svg';
    bottomPipe.style.position = 'absolute';
    bottomPipe.style.left = `${hand.x}px`;
    bottomPipe.style.top = `${hand.height + HAND_GAP}px`;
    bottomPipe.style.width = `${HAND_WIDTH}px`;
    pipeContainer.appendChild(bottomPipe);
  });

  if (isExploding) {
    ctx.fillStyle = '#333';
    explosionParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      if (p.life > 0) {
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1.0;
  } else if (!gameOver) {
    // Draw bird
    const bird = new Image();
    bird.src = '/bird.png';
    ctx.drawImage(bird, 100 - BIRD_SIZE, birdY - BIRD_SIZE, BIRD_SIZE * 2.5, BIRD_SIZE * 2.5);
  }

  // Draw all text LAST so it's on top
  ctx.fillStyle = '#333';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'left'; 
  ctx.fillText(`Score: ${score}`, 10, 30);

  if (gameOver) {
    ctx.fillStyle = '#333';
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('poo-tee-weet?', canvas.width / 2, canvas.height / 2 - 30);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 20);
}
};
  
    const gameLoop = () => {
      if (!canvas) return; 
      update();
      draw();
      requestAnimationFrame(gameLoop);
    };
  
    const handleInput = (e: KeyboardEvent | MouseEvent) => {
  // only start on space if not started
  if (!gameStarted) {
    if ((e as KeyboardEvent).code === 'Space' || e.type === 'click') {
      gameStarted = true;
    }
    return;
  }

  if (gameOver) {
    if ((e as KeyboardEvent).code === 'Space') {
        reset();
    }
  } else {
    birdVelocity = FLAP_VELOCITY;
  }
};
  
    onMount(() => {
        const context = canvas.getContext('2d');
        if (context) {
            ctx = context;
            gameLoop();
    
            canvas.addEventListener('click', handleInput);
            window.addEventListener('keydown', handleInput);
    
            return () => {
                canvas.removeEventListener('click', handleInput);
                window.removeEventListener('keydown', handleInput);
            };
        }
    });
</script>
<div class="flex items-center flex-col">
    <img 
        src="/slaughterhouse.png" 
        alt="poison" 
        class="h-[100px] w-[100px] z-[100] block mt-5"
      />
      {#if gameOver}
      <button 
        on:click={() => onComplete(score)}
        class="z-[50] absolute top-5 right-5 transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 mb-4 px-4 py-2 bg-amber-300 text-black rounded-lg shadow-l">
        Complete Game
    </button>
    {/if}
    <div class="relative mt-5 z-40">
        <canvas 
            bind:this={canvas} 
            width={400} 
            height={400} 
            class="w-[400px] h-[400px] border border-gray-300 bg-white cursor-pointer flex justify-center"
        ></canvas>
        <div 
            id="pipe-container" 
            bind:this={pipeContainer} 
            class="absolute inset-0 pointer-events-none overflow-hidden w-[400px] h-[400px]"
        ></div>
    </div>
</div>

<div class="bg-[#f30f45] absolute top-0 bottom-0 left-0 right-0 h-full z-1"></div>
{#if isComplete && !isTransitioning}
    <div class="fixed inset-0 z-[1000] flex items-center justify-center bg-black bg-opacity-50">
        <div class="bg-white p-8 rounded-lg shadow-xl">
            <div class="text-4xl font-bold text-green-500">
                Score: {score}
            </div>
        </div>
    </div>
{/if}
{#if isTransitioning}
    <div 
        class="fixed inset-0 z-[1000] flex items-center justify-center bg-black bg-opacity-50"
        transition:fade={{ duration: 500 }}
    >
        <div class="absolute inset-0 flex items-center justify-center">
            <div class="text-3xl text-white">One second...</div>
        </div>
    </div>
{/if}