<script lang="ts">
    import { fade } from 'svelte/transition';
    import { goto } from '$app/navigation';
    import { onMount } from 'svelte';
    
    let isTransitioning = false;
    let canvas: HTMLCanvasElement;
    let ctx: CanvasRenderingContext2D;
    let particles: Particle[] = [];
    
    function startGame(): void {
        isTransitioning = true;
        setTimeout(() => {
            goto('/games/church');
        }, 500);
    }

    class Particle {
        x: number;
        y: number;
        size: number;
        speedX: number;
        speedY: number;
        opacity: number;

        constructor() {
            this.x = Math.random() * window.innerWidth;
            this.y = Math.random() * window.innerHeight;
            this.size = Math.random() * 100 + 50;
            this.speedX = Math.random() * 8 - 4;
            this.speedY = Math.random() * 4 - 2;
            this.opacity = Math.random() * 0.3 + 0.02;
        }

        update(): void {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x < -this.size) this.x = window.innerWidth + this.size;
            if (this.x > window.innerWidth + this.size) this.x = -this.size;
            if (this.y < -this.size) this.y = window.innerHeight + this.size;
            if (this.y > window.innerHeight + this.size) this.y = -this.size;
        }

        draw(): void {
            if (!ctx) return;
            ctx.filter = 'blur(30px)';
            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.filter = 'none';
        }
    }

    onMount(() => {
        if (!canvas) return;
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        ctx = canvas.getContext('2d')!;
        if (!ctx) return;

        // Create fog particles
        for (let i = 0; i < 50; i++) {
            particles.push(new Particle());
        }

        function animate(): void {
            if (!ctx || !canvas) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });

            requestAnimationFrame(animate);
        }
        animate();

        return () => {
            // Cleanup animation on component unmount
            particles = [];
        };
    });
</script>

<div class="relative min-h-screen overflow-hidden">
    <!-- Background with church -->
    <div class="absolute inset-0 bg-cover bg-center bg-[url('/north-norfolk-ai.jpeg')]"></div>
    
    <!-- Fog canvas -->
    <canvas
        bind:this={canvas}
        class="absolute inset-0 pointer-events-none"
    ></canvas>

    <!-- Play button -->
    <div class="relative min-h-screen flex items-center justify-center">
        <button 
            on:click={startGame}
            class="px-10 py-4 text-xl text-gray-800 bg-amber-300 rounded-lg shadow-lg hover:scale-105 transition-transform animate-bounce"
            style="animation-duration: 2s;"
        >
            Play
        </button>
    </div>
</div>

{#if isTransitioning}
    <div 
        class="fixed inset-0 bg-white"
        transition:fade={{ duration:300 }}
    ></div>
{/if}