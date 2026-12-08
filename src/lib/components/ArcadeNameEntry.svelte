<script lang="ts">
    import { createEventDispatcher, onMount } from 'svelte';

    export let score: number;
    export let saving = false;

    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const LAST_NAME_KEY = 'arcadeLastName';

    const dispatch = createEventDispatcher<{ submit: string }>();

    let letters: string[] = ['A', 'A', 'A'];
    let active = 0;
    let root: HTMLDivElement;

    onMount(() => {
        const last = localStorage.getItem(LAST_NAME_KEY);
        if (last && /^[A-Z0-9]{3}$/.test(last)) letters = last.split('');
        root?.focus();
    });

    function cycle(slot: number, dir: 1 | -1) {
        const i = CHARS.indexOf(letters[slot]);
        letters[slot] = CHARS[(i + dir + CHARS.length) % CHARS.length];
        active = slot;
    }

    function move(dir: 1 | -1) {
        active = Math.max(0, Math.min(2, active + dir));
    }

    function submit() {
        if (saving) return;
        const name = letters.join('');
        localStorage.setItem(LAST_NAME_KEY, name);
        dispatch('submit', name);
    }

    function handleKey(e: KeyboardEvent) {
        // keep keys away from the modal's own handlers
        e.stopPropagation();
        const k = e.key;
        if (k === 'ArrowUp') cycle(active, 1);
        else if (k === 'ArrowDown') cycle(active, -1);
        else if (k === 'ArrowLeft') move(-1);
        else if (k === 'ArrowRight') move(1);
        else if (k === 'Backspace') move(-1);
        else if (k === 'Enter') submit();
        else if (/^[a-z0-9]$/i.test(k)) {
            letters[active] = k.toUpperCase();
            if (active < 2) active++;
        } else return;
        e.preventDefault();
    }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
    bind:this={root}
    tabindex="0"
    role="group"
    aria-label="Enter your initials"
    on:keydown={handleKey}
    class="arcade rounded-lg bg-black p-4 text-center outline-none"
>
    <p class="blink text-xs tracking-widest text-pink-400">NEW HIGH SCORE</p>
    <p class="mb-3 text-2xl text-yellow-300">{score}</p>
    <p class="mb-2 text-xs tracking-widest text-cyan-300">ENTER YOUR INITIALS</p>

    <div class="flex justify-center gap-3">
        {#each letters as letter, i}
            <div class="flex flex-col items-center">
                <button type="button" tabindex="-1" class="arrow" aria-label="next letter"
                    on:click|stopPropagation={() => cycle(i, 1)}>▲</button>
                <button type="button" tabindex="-1"
                    class="slot {i === active ? 'active' : ''}"
                    aria-label="letter {i + 1}: {letter}"
                    on:click|stopPropagation={() => (active = i)}>{letter}</button>
                <button type="button" tabindex="-1" class="arrow" aria-label="previous letter"
                    on:click|stopPropagation={() => cycle(i, -1)}>▼</button>
            </div>
        {/each}
    </div>

    <button type="button" tabindex="-1"
        on:click|stopPropagation={submit}
        disabled={saving}
        class="mt-4 w-full rounded bg-yellow-300 p-2 font-bold tracking-widest text-black disabled:opacity-50">
        {saving ? 'SAVING…' : 'ENTER'}
    </button>
    <p class="mt-2 text-[10px] text-gray-400">▲▼ or type to pick · ◀▶ to move · enter to save</p>
</div>

<style>
    .arcade {
        font-family: ui-monospace, 'Courier New', monospace;
    }
    .slot {
        width: 3rem;
        height: 3.5rem;
        font-size: 2.25rem;
        line-height: 1;
        color: white;
        border-bottom: 4px solid #555;
    }
    .slot.active {
        color: #fde047;
        border-bottom-color: #fde047;
        animation: dim 0.8s steps(2, start) infinite;
    }
    .arrow {
        color: #67e8f9;
        font-size: 1.25rem;
        padding: 0.25rem 0.75rem;
        user-select: none;
    }
    .arrow:active {
        color: white;
    }
    .blink {
        animation: blink 1s steps(2, start) infinite;
    }
    @keyframes dim {
        to {
            opacity: 0.35;
        }
    }
    @keyframes blink {
        to {
            visibility: hidden;
        }
    }
</style>
