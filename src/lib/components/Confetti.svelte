<script lang="ts">
    export let active = false;
    export let colors = ['#ffd700', '#ff69b4', '#4169e1', '#32cd32', '#ff4500'];

    // Generate initial particles
    let particles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: 50 + (Math.random() - 0.5) * 25,
        y: 50 + (Math.random() - 0.5) * 25,
        dx: (Math.random() - 0.5) * 4.5,  // Dramatically reduced spread
        dy: -15 - Math.random() * 15,    
        r: Math.random() * 360,
        s: 0.8 + Math.random() * 0.4
    }));

    let frame: number;
    let startTime: number | undefined;

    function animate(timestamp: number) {
        if (!startTime) startTime = timestamp;
        const progress = timestamp - startTime;
        const seconds = progress / 1000;

        particles = particles.map(p => ({
            ...p,
            x: p.x + (p.dx * seconds * 0.5), // Slowed horizontal movement
            y: p.y + (p.dy * seconds + 35 * Math.pow(seconds, 2)),
            r: p.r + progress / 10
        }));

        if (progress < 2000) {
            frame = requestAnimationFrame(animate);
        }
    }

    $: if (active) {
        particles = Array.from({ length: 50 }, (_, i) => ({
            id: i,
            x: 50 + (Math.random() - 0.5) * 25,
            y: 50 + (Math.random() - 0.5) * 25,
            dx: (Math.random() - 0.5) * 4.5,  // Matching reduced spread
            dy: -15 - Math.random() * 15,
            r: Math.random() * 360,
            s: 0.8 + Math.random() * 0.4
        }));
        startTime = undefined;
        frame = requestAnimationFrame(animate);
    }
</script>

{#if active}
    <div class="fixed inset-0 pointer-events-none z-50">
        {#each particles as p}
            <div 
                class="absolute w-2 h-2 opacity-80"
                style="
                    left: {p.x}%;
                    top: {p.y}%;
                    background-color: {colors[p.id % colors.length]};
                    transform: scale({p.s}) rotate({p.r}deg);
                    transition: transform 0.1s linear;
                "
            ></div>
        {/each}
    </div>
{/if}