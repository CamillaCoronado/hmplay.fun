<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { Howl } from 'howler';
  import { goto } from '$app/navigation';
  import { gameManager } from '$lib/stores/gameManager';
  import { browser } from '$app/environment';

  let gameState = 'waiting';
  let score = 0;
  let notes: Array<{ id: number; startTime: number }> = [];
  let feedback: string | null = null;
  let animationId: number;
  let lastTime = 0;
  let isComplete = false;
  let isTransitioning = false;
  let hitSound: any;
  let successSound: any;
  let currentNoteIndex = 0;

  const welcomeMessage = 'Press ENTER to start, then use SPACE to hit the notes in time!';
  const restartMessage = 'Game over! Press R to restart.';

  const pianoNotes = [
    'F2',  // F♯
    'B2',  // B
    'E2',  // E
    'C2'   // C♯
];

  // Note sequence for "My Baby Just Cares For Me" intro at ~120bpm
  const noteSequence = [
    1000, 1500, 2000, 2500,  // First measure
    3000, 3500, 4000, 4500,  // Second measure
    5000, 5500, 6000, 6500,  // Third measure
    7000, 7500, 8000, 8500   // Fourth measure
  ];

  const NOTE_SPEED = 300; // pixels per second
  const NOTE_SPAWN_Y = 0;  // spawn at top
  const TARGET_Y = 400;    // hit target near bottom
  const HIT_DISTANCE = 30; // pixels from target for perfect hit
  const GOOD_DISTANCE = 60; // pixels from target for good hit
  const WINNING_SCORE = 800;

  function calculateNoteY(note: { startTime: number }): number {
    const elapsed = (Date.now() - note.startTime) / 1000;  // seconds
    return NOTE_SPAWN_Y + (elapsed * NOTE_SPEED);
  }

  function getHitScore(distance: number): number {
    if (distance <= HIT_DISTANCE) return 100;  // perfect
    if (distance <= GOOD_DISTANCE) return 50;  // good
    return 0;  // miss
  }

  function getHitFeedback(distance: number): string {
    if (distance <= HIT_DISTANCE) return 'PERFECT!';
    if (distance <= GOOD_DISTANCE) return 'Good!';
    return 'Miss!';
  }

  function checkHit() {
    const currentTime = Date.now();
    
    // Find closest note to target
    let closestNote = null;
    let closestDistance = Infinity;
    
    for (const note of notes) {
      const noteY = calculateNoteY(note);
      const distance = Math.abs(noteY - TARGET_Y);
      
      if (distance < closestDistance) {
        closestNote = note;
        closestDistance = distance;
      }
    }

    // If we found a note within hit range
    if (closestNote && closestDistance <= GOOD_DISTANCE) {
      const hitScore = getHitScore(closestDistance);
      score += hitScore;
      notes = notes.filter(n => n.id !== closestNote!.id);
      feedback = getHitFeedback(closestDistance);
      // Update to use the current note and advance to next
      hitSound = new Howl({
        src: [`/piano/${pianoNotes[currentNoteIndex]}.mp3`],
        volume: 0.3
      });
      hitSound.play();
      currentNoteIndex = (currentNoteIndex + 1) % pianoNotes.length;
    } else {
      score = Math.max(0, score - 25);
      feedback = 'Miss!';
    }

    // Clear feedback after delay
    setTimeout(() => feedback = null, 500);
  }

  function spawnNote(timing: number) {
    const note = {
      id: Date.now() + Math.random(),  // ensure unique IDs
      startTime: Date.now() + timing
    };
    notes = [...notes, note];
  }

  function startGame() {
    if (gameState !== 'waiting') return;
    
    gameState = 'playing';
    score = 0;
    notes = [];
    lastTime = Date.now();

    // Schedule all notes
    noteSequence.forEach(timing => {
      setTimeout(() => spawnNote(0), timing);
    });

    // Start animation loop
    function animate() {
      if (gameState !== 'playing') return;

      const currentTime = Date.now();

      // Remove missed notes
      notes = notes.filter(note => {
        const noteY = calculateNoteY(note);
        if (noteY > TARGET_Y + GOOD_DISTANCE) {
          score = Math.max(0, score - 25);
          feedback = 'Miss!';
          setTimeout(() => feedback = null, 500);
          return false;
        }
        return true;
      });

      // Check for game end
      if (currentTime - lastTime > Math.max(...noteSequence) + 2000) {
        gameState = 'ended';
        if (score >= WINNING_SCORE) {
          successSound?.play();
          onComplete(score);
        }
        return;
      }

      animationId = requestAnimationFrame(animate);
    }

    animate();
  }

  function onComplete(finalScore: number) {
    if (!browser) return;
    gameManager.recordGameResult(1, true, finalScore);
    isComplete = true;
    setTimeout(() => {
      isComplete = false;
      isTransitioning = true;
      setTimeout(() => goto('/stickers'), 1300);
    }, 1500);
  }

  function restartGame() {
    gameState = 'waiting';
    score = 0;
    notes = [];
    feedback = null;
    isComplete = false;
    isTransitioning = false;
  }

  onMount(() => {
    hitSound = new Howl({
    src: [`/piano/${pianoNotes[currentNoteIndex]}.mp3`],
    volume: 0.3,
    onend: () => {
        currentNoteIndex = (currentNoteIndex + 1) % pianoNotes.length;
    }
});

    successSound = new Howl({
      src: ['/nina-snippet.mp3'],
      volume: 0.5
    });

    const handleKeyPress = (e: KeyboardEvent) => {
      
      if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'playing') {
          checkHit();
        } else if (gameState === 'waiting') {
          startGame();
        }
      } else if (e.code === 'KeyR' && gameState === 'ended') {
        restartGame();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      if (animationId) cancelAnimationFrame(animationId);
      hitSound?.unload();
      successSound?.unload();
    };
  });
</script>

<div class="flex flex-col items-center justify-center h-full w-full max-w-2xl mx-auto bg-gray-900 rounded-lg p-8" 
     class:opacity-0={isTransitioning} 
     class:transition-opacity={isTransitioning} 
     class:duration-[1300ms]={isTransitioning}>
  
  <div class="relative w-full h-96 bg-gray-800 rounded-lg overflow-hidden">
    <!-- Target Line -->
    <div class="absolute w-full h-1 bg-white opacity-50" style="top: 300px">
      <div class="absolute -left-2 w-4 h-4 bg-white rounded-full -translate-y-1/2"></div>
      <div class="absolute -right-2 w-4 h-4 bg-white rounded-full -translate-y-1/2"></div>
    </div>
    
    {#if gameState === 'waiting'}
      <div class="flex items-center justify-center h-full text-white text-lg font-bold">
        {welcomeMessage}
      </div>
    {/if}
    
    {#if gameState === 'playing'}
      <div class="absolute inset-0">
        {#each notes as note (note.id)}
          {@const noteY = calculateNoteY(note)}
          <div class="absolute left-1/2 transform -translate-x-1/2"
               style="top: {noteY}px">
            <div class="w-8 h-8 bg-blue-500 rounded-full"></div>
          </div>
        {/each}
      </div>
    {/if}
    
    {#if gameState === 'ended'}
      <div class="flex items-center justify-center h-full text-white text-lg font-bold">
        {restartMessage}
      </div>
    {/if}
  </div>
  
  <div class="mt-4 text-white text-lg font-bold">
    {#if feedback}
      <div class:text-green-400={feedback === 'PERFECT!'} 
           class:text-yellow-400={feedback === 'Good!'} 
           class:text-red-400={feedback === 'Miss!'}>
        {feedback}
      </div>
    {/if}
    <div>Score: {score}</div>
  </div>
</div>