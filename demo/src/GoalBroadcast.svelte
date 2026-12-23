<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    import type { RealTimeMatchEvent } from '$simulator/RealTimeEngine.ts';
    import { formatTime } from './simulation';
    import Crest from './Crest.svelte';
    import Footballer from './Footballer.svelte';

    export let goal: RealTimeMatchEvent;
    export let replay: boolean;
    export let progress: number;
    export let playing: boolean;
    export let homeAbbreviation: string;
    export let awayAbbreviation: string;

    const dispatch = createEventDispatcher<{ skip: void }>();
    $: home = goal.teamSide === 'home';
</script>

<div class="broadcast" class:home class:replay class:paused={!playing}>
    <div class="scorebug">
        <time>{formatTime(goal.time)}</time>
        <span>{homeAbbreviation}</span>
        <strong>{goal.score.home} – {goal.score.away}</strong>
        <span>{awayAbbreviation}</span>
    </div>
    <button class="skip-highlight" type="button" on:click={() => dispatch('skip')}>
        Skip
        <svg width="12" height="10" viewBox="0 0 12 10" fill="currentColor" aria-hidden="true">
            <path d="M0 0v10l6-5zm6 0v10l6-5z"/>
        </svg>
    </button>

    {#if replay}
        <div class="replay-label"><i></i> Replay</div>
        <div class="progress"><div style:transform={`scaleX(${progress})`}></div></div>
    {:else}
        <div class="confetti" aria-hidden="true">
            {#each Array(54) as _, i}
                <i
                    style:left={`${i * 37 % 100}%`}
                    style:animation-delay={`-${i * 0.13}s`}
                    style:animation-duration={`${1.4 + (i % 7) * 0.25}s`}
                ></i>
            {/each}
        </div>
    {/if}

    <div class="banner" class:right={goal.position.x < 52.5} role="status">
        {#if !replay && goal.player}
            <div class="portrait">
                <Footballer
                    number={goal.player.info.number}
                    {home}
                    facingLeft={false}
                    keeper={false}
                    running={false}
                    cheering
                />
            </div>
        {/if}
        <div class="caption">
            {#if !replay}
                <div class="goal">Goal!</div>
            {/if}
            <strong>{goal.player?.info.name}</strong>
            <div class="club">
                <Crest {home} />
                {goal.team?.name}
                <span>#{goal.player?.info.number}</span>
            </div>
        </div>
    </div>
</div>

<style>
    .broadcast {
        --accent: #ff6869;
        --dark: #101927;
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        color: var(--paper);
        font: 800 clamp(10px, 1.5cqw, 21px) var(--mono);
        text-transform: uppercase;
        background: linear-gradient(transparent 45%, #0316237a);
    }

    .home {
        --accent: var(--mint);
    }

    .scorebug,
    .skip-highlight,
    .replay-label {
        position: absolute;
        top: 4%;
        z-index: 1;
        display: flex;
        align-items: center;
        height: 2.2em;
        background: var(--dark);
        border-radius: 0.4em;
        box-shadow: 0 0.2em 0.6em #09152140;
    }

    .scorebug {
        left: 3%;
        overflow: hidden;
    }

    .scorebug > * {
        padding: 0 0.65em;
        line-height: 2.2;
    }

    time {
        background: #243543;
    }

    .scorebug span {
        color: var(--mint);
    }

    .scorebug span:last-child {
        color: #ff7676;
    }

    .scorebug strong {
        color: var(--dark);
        background: var(--paper);
    }

    .skip-highlight {
        right: 3%;
        gap: 0.5em;
        height: max(2.2em, 30px);
        padding: 0 0.8em;
        border: 1px solid #fff6;
        pointer-events: auto;
        color: inherit;
        text-transform: inherit;
    }

    .skip-highlight:hover {
        color: var(--dark);
        background: var(--paper);
    }

    .banner {
        position: absolute;
        left: 4%;
        bottom: 8%;
        display: flex;
        align-items: flex-end;
        max-width: 90%;
        filter: drop-shadow(0 0.35em 0.6em #09152155);
    }

    .right {
        right: 4%;
        left: auto;
    }

    .portrait {
        width: 7em;
        height: 8em;
        background: repeating-linear-gradient(120deg, #fff3 0 6%, transparent 6% 12%), var(--accent);
        border-radius: 0.5em 0 0 0.5em;
        padding: 0.8em 0 0;
    }

    .caption {
        display: grid;
        min-width: 0;
        background: var(--dark);
        border-radius: 0 0.5em 0.5em 0;
    }

    .goal {
        position: absolute;
        bottom: 100%;
        padding: 0.08em 0.32em;
        color: var(--dark);
        background: var(--accent);
        border-radius: 0.12em 0.12em 0 0;
        font: italic 1000 3.5em/1 var(--sans);
        letter-spacing: -0.07em;
    }

    .caption strong {
        overflow: hidden;
        padding: 0 0.65em;
        font: 900 2em/2.1 var(--sans);
        letter-spacing: -0.035em;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .club {
        display: flex;
        gap: 0.7em;
        height: 3.8em;
        align-items: center;
        padding: 0 1.3em;
        border-radius: 0 0 0.5em;
        color: var(--dark);
        background: var(--accent);
        white-space: nowrap;
    }

    .club :global(svg) {
        width: 1.7em;
        height: auto;
    }

    .club span {
        margin-left: auto;
    }

    .replay .caption {
        font-size: 0.75em;
        border-left: 0.5em solid var(--accent);
    }

    .replay .club {
        display: none;
    }

    .replay-label {
        top: calc(4% + 2.6em);
        left: 3%;
        gap: 0.6em;
        padding: 0 0.85em;
        letter-spacing: 0.09em;
    }

    .replay-label i {
        width: 0.7em;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--coral);
    }

    .progress {
        position: absolute;
        bottom: 3%;
        left: 4%;
        width: 92%;
        height: 0.3em;
        background: #fff5;
    }

    .progress div {
        height: 100%;
        background: var(--accent);
        transform-origin: left;
    }

    @media (prefers-reduced-motion: no-preference) {
        .banner {
            animation: reveal 370ms var(--ease-out);
        }

        .confetti i {
            position: absolute;
            width: 0.4em;
            height: 0.9em;
            background: var(--accent);
            animation: fall linear infinite;
        }

        .confetti i:nth-child(3n) {
            background: #ffd258;
        }

        .confetti i:nth-child(3n + 1) {
            background: var(--paper);
        }

        .paused .confetti i,
        .paused .portrait :global(svg) {
            animation-play-state: paused;
        }
    }

    @keyframes reveal {
        from { opacity: 0; transform: translateY(3em); }
    }

    @keyframes fall {
        from { top: -10%; transform: rotate(0deg); }
        to { top: 110%; transform: translateX(6em) rotate(600deg); }
    }

    @container (max-width: 560px) {
        .banner {
            font-size: 0.78em;
        }
    }
</style>
