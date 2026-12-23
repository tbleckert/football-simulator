<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    import { Position } from '$simulator/enums/Position.ts';
    import type { MatchSnapshot, MatchSnapshotPlayer, TeamSide } from '$simulator/RealTimeEngine.ts';
    import Footballer from './Footballer.svelte';
    import { pitchXPercent as x, pitchYPercent as y } from './pitchGeometry';

    export let snapshot: MatchSnapshot;
    export let previous: MatchSnapshot | undefined;
    export let selectedPlayerId: string;
    export let playing: boolean;
    export let speed: number;
    export let tickSeconds: number;
    export let replay = false;
    export let celebrating: TeamSide | undefined;
    export let freeze = false;

    const dispatch = createEventDispatcher<{ selectPlayer: { id: string } }>();

    function movement(player: MatchSnapshotPlayer, last: MatchSnapshotPlayer | undefined, period: MatchSnapshot['period']) {
        const dx = last ? player.x - last.x : 0;
        const dy = last ? player.y - last.y : 0;
        const attacksLeft = player.teamSide === (period === 2 ? 'home' : 'away');

        return {
            facingLeft: Math.abs(dx) > 0.1 ? dx < 0 : attacksLeft,
            moving: Math.hypot(dx, dy) > 0.08,
        };
    }

    function camera({ ball, phase }: MatchSnapshot, speed: number, replay: boolean): string {
        if (!replay && (phase !== 'open_play' || speed > 45)) {
            return 'none';
        }

        // Anchor the zoom at the ball. Fast playback needs a wider, steadier frame.
        const danger = Math.max(0, Math.abs(ball.x / 105 - 0.5) * 4 - 1);
        const zoom = replay ? 0.65 : (0.12 + 0.22 * danger) * Math.min(1, 5 / speed);
        const panX = (50 - x(ball.x)) * zoom;
        const panY = (50 - y(ball.y)) * zoom;

        return `translate(${panX}%, ${panY}%) scale(${1 + zoom})`;
    }
</script>

<div class="pitch stadium" style:--travel={playing ? `${Math.max(32, tickSeconds * 1000 / speed)}ms` : '0ms'}>
    <div class="stage" class:playing inert={replay} style:transform={camera(snapshot, speed, replay)}>
        {#each [8, 24, 31, 53, 71, 83, 94] as position}
            <span
                class="scarf"
                class:away={position > 60}
                style:left={`${position}%`}
                style:animation-delay={`-${position / 10}s`}
            ></span>
        {/each}

        {#each snapshot.players as player (player.id)}
            {@const last = previous?.players.find((candidate) => candidate.id === player.id)}
            {@const motion = movement(player, last, snapshot.period)}
            <button
                type="button"
                class="footballer"
                class:carrier={player.id === snapshot.ball.ownerId}
                class:picked={player.id === selectedPlayerId}
                style:left={`${x(player.x)}%`}
                style:top={`${y(player.y)}%`}
                style:z-index={Math.round(player.y * 10) + 1}
                title={`${player.playerName} · ${Position[player.role]} · ${player.currentIntent.type.replace(/_/g, ' ')}`}
                aria-label={`Select ${player.playerName}, ${Position[player.role]}`}
                on:click={() => dispatch('selectPlayer', { id: player.id })}
            >
                <Footballer
                    number={player.playerNumber}
                    home={player.teamSide === 'home'}
                    keeper={player.role === Position.GK}
                    facingLeft={motion.facingLeft}
                    running={playing && !freeze && motion.moving}
                    cheering={celebrating === player.teamSide}
                />
            </button>
        {/each}

        <div
            class="football"
            style:left={`${x(snapshot.ball.x)}%`}
            style:top={`${y(snapshot.ball.y)}%`}
            aria-hidden="true"
        ></div>
    </div>
    <slot />
</div>

<style>
    .stadium {
        overflow: clip;
        background: #102430;
        container-type: inline-size;
    }

    /* The stands extend 5% past the stage at both touchlines. */
    .stage {
        position: absolute;
        inset: calc(5% / 1.1) 0;
        isolation: isolate;
        transition: transform 320ms ease-out;
    }

    .stage::before {
        position: absolute;
        inset: -5% 0;
        background: url('./stadium.svg') center / 100% 100% no-repeat;
        content: "";
    }

    .stage::after {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 15%;
        aspect-ratio: 1;
        border: max(1px, 0.16cqw) solid #fffde7db;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        content: "";
    }

    .stage:has(:focus-visible) {
        transform: none !important;
    }

    .stage:not(.playing) :global(.cheering) {
        animation-play-state: paused;
    }

    .scarf {
        position: absolute;
        top: -3.4%;
        width: 2.5%;
        height: 1.1%;
        background: repeating-linear-gradient(90deg, #008764 0 20%, #fff8df 20% 40%);
        box-shadow: 0 2px 3px #081026;
        transform: rotate(-9deg);
    }

    .scarf.away {
        background: repeating-linear-gradient(90deg, #ff5559 0 20%, #263248 20% 40%);
    }

    @media (prefers-reduced-motion: no-preference) {
        .playing .scarf {
            animation: cheer 1.4s ease-in-out infinite alternate;
        }
    }

    @keyframes cheer {
        to { transform: translateY(80%) rotate(9deg); }
    }

    .footballer,
    .football {
        position: absolute;
        transition: left var(--travel) linear, top var(--travel) linear;
    }

    .footballer {
        width: clamp(16px, 3cqw, 42px);
        aspect-ratio: 32 / 42;
        padding: 0;
        border: 0;
        background: none;
        transform: translate(-50%, -86%);
    }

    .footballer::before {
        position: absolute;
        bottom: -3%;
        left: 7%;
        width: 86%;
        height: 23%;
        border-radius: 50%;
        background: #071d28a3;
        box-shadow: -0.3em 0.1em 0.2em #002c3380;
        content: "";
    }

    .footballer :global(svg) {
        position: relative;
        display: block;
    }

    .carrier::before {
        box-shadow: 0 0 0 2px #fff3a7;
    }

    .carrier::after {
        position: absolute;
        bottom: 106%;
        left: 30%;
        width: 40%;
        aspect-ratio: 1.4;
        background: #ffdf51;
        clip-path: polygon(0 0, 100% 0, 50% 100%);
        content: "";
    }

    .picked::before,
    .footballer:hover::before {
        box-shadow: 0 0 0 2px white, 0 0 0 4px #0e3c46;
    }

    .football {
        z-index: 700;
        width: clamp(7px, 1.26cqw, 18px);
        aspect-ratio: 1;
        border: 1px solid #142132;
        border-radius: 50%;
        background:
            radial-gradient(circle at 45% 45%, #111825 20%, transparent 23%),
            radial-gradient(circle at 85% 85%, #111825 13%, transparent 16%),
            radial-gradient(circle at 90% 10%, #111825 12%, transparent 15%),
            radial-gradient(circle at 5% 80%, #111825 10%, transparent 13%),
            linear-gradient(150deg, white 50%, #b8c2cd);
        box-shadow: 0 2px 3px #002227a6;
        transform: translate(-50%, -50%);
        pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
        .stage {
            transform: none !important;
        }
    }
</style>
