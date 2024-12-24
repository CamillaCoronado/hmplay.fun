<script lang="ts">
  // window component as-is
  export let position: string;
  export let shape: string;   
  export let windowId: number;
  export let onClick: (id: number) => void;
  export let disabled = false;
  export let glowing = false;
  export let isGlowing = false;  // new prop
</script>

<div class="absolute {position}">
  <div class="absolute inset-0 bg-black {shape}"></div>
  <div class="absolute inset-0 {shape} bg-amber-400 transition-opacity" 
       class:opacity-0={!isGlowing} 
       class:opacity-100={isGlowing}>
  </div>
  <button 
    class="absolute inset-0 opacity-0"
    aria-label="window"
    disabled={disabled}
    class:glowing={glowing}
    class:disabled={disabled}
    aria-disabled={disabled}
    on:click={() => onClick(windowId)}>
  </button>
</div>