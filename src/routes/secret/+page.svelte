<script lang="ts">
    let password: string = "";
    let showPopup: boolean = false;
    let showNewPopup: boolean = false;

    const validPasswords: string[] = ["BIRD", "EGG", "BIRD", "PET", "CREATURE", "FAKE"];

    const checkPassword = (): void => {
    // trim both spaces and empty input boxes
    const enteredPassword = password.replace(/\s+/g, '').toUpperCase();
    console.log("entered password: " + enteredPassword);
    if (validPasswords.includes(enteredPassword)) {
        showPopup = true;
    }
};

    const onPasswordInput = (e: Event, i: number) => {
    // cast event to KeyboardEvent
    const keyEvent = e as KeyboardEvent;

    if (!e.currentTarget) return; // guard against null value

    const inputElement = e.currentTarget as HTMLInputElement;

    password = password.substring(0, i) + inputElement.value + password.substring(i + 1);

    const inputs = document.querySelectorAll('.password-line input');

    if (keyEvent.key === 'Enter') {
        keyEvent.preventDefault(); // stop form submission
        checkPassword(); // password check logic
        return;
    }

    // handle focus navigation
    if (inputElement.value && i < 7 && (!keyEvent.key || !keyEvent.key.includes('Arrow'))) {
        (inputs[i + 1] as HTMLInputElement).focus();
    } else if (keyEvent.key === 'Backspace' && i && !inputElement.value) {
        (inputs[i - 1] as HTMLInputElement).focus();
    } else if (keyEvent.key === 'ArrowLeft' && i) {
        (inputs[i - 1] as HTMLInputElement).focus();
    } else if (keyEvent.key === 'ArrowRight' && i < 7) {
        (inputs[i + 1] as HTMLInputElement).focus();
    }
};
</script>

<main class="bg-[#57bde4] flex flex-col justify-center items-center h-screen m-0">
    <h1 class="text-8xl font-bold text-white text-center mb-5 tracking-widest">PASSW<span class="relative inline-block w-auto">O
            <svg class="absolute inset-0 w-full h-full" viewBox="0 0 24 24">
                <circle cx="8" cy="9" r="1.5" fill="white"/>
                <circle cx="14" cy="9" r="1.5" fill="white"/>
                <path d="M6 14 C 10 16, 14 16, 16 12" stroke="white" stroke-width="1.5" fill="none"/>
            </svg>
        </span>RD</h1>
    <div class="flex gap-3 mt-10 items-center">
    {#each Array(8) as _, i}
        <div class="w-12 h-0.5 bg-white relative password-line">
            <input
                value={password[i] || ''}
                on:input={(event) => onPasswordInput(event, i)}
                on:keydown={(event) => onPasswordInput(event, i)}
                maxlength="1"
                class="absolute -bottom-1 left-0 w-12 h-10 bg-transparent border-none outline-none text-white text-5xl text-center uppercase"
            />
        </div>
    {/each}
    </div>
    <span class="text-white relative block mt-4 text-2xl">(Hint: nickname)</span>

    {#if showPopup}
        <div class="bg-[#57bde4] flex flex-col justify-center items-center h-screen m-0 fixed top-0 left-0 right-0 bottom-0">
            <h1 class="text-8xl font-bold text-white text-center mb-5 tracking-widest">ARE Y<span class="relative inline-block w-auto">O
                <svg class="absolute inset-0 w-full h-full" viewBox="0 0 24 24">
                    <circle cx="8" cy="9" r="1.5" fill="white"/>
                    <circle cx="14" cy="9" r="1.5" fill="white"/>
                    <path d="M6 14 C 10 16, 14 16, 16 12" stroke="white" stroke-width="1.5" fill="none"/>
                </svg>
            </span>U SURE?</h1>
            <button 
                on:click={() => (showPopup = false, showNewPopup = false)}
                class="mt-3 px-5 py-3 border-none rounded-lg text-white text-4xl cursor-pointer transition-all transform hover:scale-105 active:scale-95"
            >
                no
            </button>
            <button 
                on:click={() => (showNewPopup = true)}
                class="mt-3 px-5 py-3 border-none rounded-lg text-white text-4xl cursor-pointer transition-all transform hover:scale-105 active:scale-95"
            >
                yes
            </button>
        </div>
    {/if}
    {#if showNewPopup}
    <div class="bg-[#57bde4] flex flex-col justify-center items-center h-screen m-0 fixed top-0 left-0 right-0 bottom-0">
        <a id="link" href="https://shorturl.at/kKQW1" class="text-white text-3xl">
            https://shorturl.at/kKQW1
        </a>
    </div>
    {/if}
</main>
