<!-- +page.svelte -->
<script lang="ts">
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { gameManager } from '$lib/stores/gameManager';
  
    let isComplete = false;
    let isTransitioning = false;
    let canvasWidth: number;
    let canvasHeight: number;
    let fogClearedPercentage = 0;
    let canvas: HTMLCanvasElement;
    let ctx: CanvasRenderingContext2D;
    let fogCanvas: HTMLCanvasElement;
    let fogCtx: CanvasRenderingContext2D;
    let img: HTMLImageElement;
    let isImageLoaded = false;
    let timeRemaining = 10;
    let timer: number;
  
    function onComplete(score: number) { 
      const BRIDGE_INDEX = 3;
      isComplete = true;
      gameManager.recordGameResult(BRIDGE_INDEX, true, score);
      setTimeout(() => { 
        isTransitioning = true; 
        setTimeout(() => { 
          goto('/stickers'); 
        }, 1300); 
      }, 1500); 
    }
    
    onMount(() => {
      // Setup main canvas
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return;
      ctx = context;
      
      // Create fog canvas
      fogCanvas = document.createElement('canvas');
      const fogContext = fogCanvas.getContext('2d', { willReadFrequently: true });
      if (!fogContext) return;
      fogCtx = fogContext;
      
      // Set canvas sizes
      const container = canvas.parentElement;
      if (container) {
        canvasWidth = container.clientWidth;
        canvasHeight = Math.floor(canvasWidth * 0.5625);
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        fogCanvas.width = canvasWidth;
        fogCanvas.height = canvasHeight;
      }

      // Load image
      img = new Image();
      img.src = '/bridge.jpeg';
      
      img.onload = () => {
        isImageLoaded = true;
        initializeScene();
      };

      // Add event listeners
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('touchmove', handleTouchMove, { passive: false });

      timer = setInterval(() => {
        if (timeRemaining > 0) {
            timeRemaining--;
        } else {
            onComplete(Math.round(fogClearedPercentage));
        }
    }, 1000);

    return () => {
        clearInterval(timer);
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('touchmove', handleTouchMove);
    };
    });

    function initializeScene() {
      if (!ctx || !fogCtx || !isImageLoaded) return;
      
      // Draw image on main canvas
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
      
      // Initialize fog layer
      fogCtx.fillStyle = 'rgba(255, 255, 255, 0.98)';
      fogCtx.fillRect(0, 0, canvasWidth, canvasHeight);
      
      // Add hint gradient to fog
      const gradient = fogCtx.createRadialGradient(
        canvasWidth/2, canvasHeight/2, 0,
        canvasWidth/2, canvasHeight/2, canvasWidth/3
      );
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      fogCtx.fillStyle = gradient;
      fogCtx.fillRect(0, 0, canvasWidth, canvasHeight);
      
      // Draw fog onto main canvas
      ctx.drawImage(fogCanvas, 0, 0);
    }

    function calculateClearedPercentage() {
      if (!fogCtx) return 0;
      const imageData = fogCtx.getImageData(0, 0, canvasWidth, canvasHeight);
      const pixels = imageData.data;
      let cleared = 0;
      
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] < 128) cleared++;
      }
      
      return (cleared / (pixels.length / 4)) * 100;
    }

    function handlePointerMove(x: number, y: number) {
      if (isComplete || !ctx || !fogCtx || !isImageLoaded) return;
      
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvasWidth / rect.width;
      const scaleY = canvasHeight / rect.height;
      
      const canvasX = (x - rect.left) * scaleX;
      const canvasY = (y - rect.top) * scaleY;
      
      // Clear fog with soft edges
      const radius = canvasWidth * 0.05;
      const gradient = fogCtx.createRadialGradient(canvasX, canvasY, 0, canvasX, canvasY, radius);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      fogCtx.globalCompositeOperation = 'destination-out';
      fogCtx.fillStyle = gradient;
      fogCtx.beginPath();
      fogCtx.arc(canvasX, canvasY, radius, 0, Math.PI * 2);
      fogCtx.fill();
      fogCtx.globalCompositeOperation = 'source-over';
      
      // Draw base image and fog layer
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(fogCanvas, 0, 0);
      
      // Update progress
      fogClearedPercentage = calculateClearedPercentage();
    }

    function handleMouseMove(event: MouseEvent) {
      handlePointerMove(event.clientX, event.clientY);
    }

    function handleTouchMove(event: TouchEvent) {
      event.preventDefault();
      const touch = event.touches[0];
      if (touch) {
        handlePointerMove(touch.clientX, touch.clientY);
      }
    }
</script>
  
<div class="flex flex-col items-center justify-start min-h-screen bg-white p-4">
    <div class="w-full max-w-3xl space-y-4">
        <h2 class="text-2xl font-bold text-center">Clear the Fog</h2>
        <div class="text-center text-gray-600">
            Time: {timeRemaining}s
        </div>
        <p class="text-center text-gray-600">Move your mouse to reveal the bridge</p>
        
        <div class="relative rounded-lg shadow-lg overflow-hidden">
            <canvas
                bind:this={canvas}
                class="w-full h-[350px] touch-none"
            />
            
            {#if isTransitioning}
                <div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center transition-opacity duration-300">
                    <div class="text-white text-2xl">{Math.round(fogClearedPercentage)}%</div>
                </div>
            {/if}
        </div>

        <div class="text-center text-gray-600">
            Progress: {Math.round(fogClearedPercentage)}%
        </div>
    </div>
</div>