<script lang="ts">
    export let number: number;
    export let keeper: boolean;
    export let home: boolean;
    export let facingLeft: boolean;
    export let running: boolean;
    export let cheering = false;

    const skin = ['#ffcc99', '#a85b32', '#e39962', '#ffb57d', '#75402f'];
    const hair = ['#3b2521', '#221d29', '#713c20', '#e8b44d'];

    $: variant = number + (home ? 0 : 7);
</script>

<svg
    viewBox="0 0 32 42"
    aria-hidden="true"
    class:home
    class:keeper
    class:running
    class:cheering
    class:facingLeft
    style:--skin={skin[variant % skin.length]}
    style:--hair={hair[variant % hair.length]}
    style:animation-delay={`-${variant * 37}ms`}
    stroke="#18212b"
    stroke-width="1.5"
    stroke-linejoin="round"
>
    {#each [0, 1] as side}
        <g class="leg" class:near={side === 1}>
            <path fill="var(--skin)" d="M12 27h6v10h-6z"/>
            <path fill="var(--shirt)" d="M12 32h6v6h-6z"/>
            <path fill="#202738" d="M12 37h6l3 2v1h-9z"/>
            <path fill="#fff" stroke="none" d="M17 38h2v1h-2z"/>
        </g>
    {/each}
    <g class="body">
        {#if cheering}
            <path fill="var(--skin)" d="M20 18l6-3 1-6 4 1-1 8-7 5z"/>
        {:else}
            <path fill="var(--skin)" d="M21 19l3 5 4-1 1 4-6 2-5-7z"/>
        {/if}
        <path fill="var(--shorts)" d="M9 25h14l1 6h-7l-1-2-1 2H8z"/>
        <path fill="var(--shirt)" d="M13 16l-6 3 3 5v3h13v-4l3-1-3-5-4-1z"/>
        <path fill="var(--trim)" stroke="none" d="M11 18l3-2 5 4 3-3 1 4-4 3z"/>
        <path fill="#132336" opacity=".22" stroke="none" d="M10 19l6 7h-6z"/>
        <g class="arm">
            <path fill="var(--skin)" d="M7 21l5 2-2 6-4 1-2-3z"/>
            <path fill="var(--shirt)" d="M12 17q-5 0-7 6l6 2 3-5"/>
            <path d="M6 22l6 2" stroke="var(--trim)" stroke-width="2"/>
            {#if keeper}
                <circle cx="7" cy="28" r="3" fill="white"/>
            {/if}
        </g>
        <rect x="8" y="4" width="17" height="14" rx="6" fill="var(--skin)"/>
        <path stroke="none" fill="#56231e" opacity=".28" d="M9 10h5q0 7 9 6-14 5-14-6"/>
        <path d="M18 11v3m5-3v3" stroke-width="1.9"/>
        <g fill="var(--hair)">
            {#if variant % 3 === 0}
                <path d="M8 13Q2 8 7 5q0-5 6-3 4-3 8 0 7-1 5 6l-12 1-1 4z"/>
            {:else if variant % 3 === 1}
                <path d="M8 12Q4 1 16 2q9 0 9 6L14 7l-2 5z"/>
            {:else}
                <path d="M8 13L5 6l4 1-1-5 5 2 6-3 8 3-3 5-10-2-2 6z"/>
            {/if}
        </g>
        <path d="M10 6l5-2" stroke="#fff" opacity=".35"/>
        <path d="M12 12q-5-3-3 2l3 1" fill="var(--skin)"/>
    </g>
</svg>

<style>
    svg {
        --shirt: #ff4949;
        --trim: #fff3da;
        --shorts: #263248;
        width: 100%;
        height: 100%;
        overflow: visible;
    }

    .home {
        --shirt: #fff8df;
        --trim: #009268;
        --shorts: #05604e;
    }

    .keeper {
        --shirt: #70dcff;
        --trim: #244cb1;
        --shorts: #234083;
    }

    .home.keeper {
        --shirt: #ffdf37;
        --trim: #ff8529;
        --shorts: #413058;
    }

    .facingLeft {
        transform: scaleX(-1);
    }

    .leg {
        transform: translateX(4px);
        transform-origin: 16px 27px;
    }

    .near {
        transform: translateX(-3px);
    }

    .arm {
        transform-origin: 12px 19px;
    }

    .cheering .arm {
        transform: rotate(94deg);
    }

    @media (prefers-reduced-motion: no-preference) {
        .cheering {
            animation: jump 550ms ease-out infinite alternate;
        }

        .running .leg,
        .running .arm {
            animation: stride 310ms ease-in-out infinite alternate;
            animation-delay: inherit;
        }

        .running .near {
            animation-direction: alternate-reverse;
            translate: -1px -1px;
        }

        .running .body {
            animation: bounce 310ms ease-in-out infinite;
            animation-delay: inherit;
        }
    }

    @keyframes jump {
        from { translate: 0 0; }
        to { translate: 0 -24%; }
    }

    @keyframes stride {
        from { transform: rotate(-38deg); }
        to { transform: rotate(38deg); }
    }

    @keyframes bounce {
        50% { transform: translateY(-2px); }
    }
</style>
