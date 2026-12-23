<script module lang="ts">
    import {
        ArrowDownUp, CirclePlay, Crosshair, Flag, Football, Hand, RectangleVertical,
        Shield, SlidersHorizontal, Target, Whistle,
    } from '@lucide/svelte';
    import type { RealTimeMatchEvent } from '$simulator/RealTimeEngine.ts';
    import { formatTime } from './simulation';

    const labels = {
        goal: ['Goal', Football],
        shot: ['Shot', Target],
        save: ['Save', Hand],
        miss: ['Shot wide', Crosshair],
        blocked_shot: ['Shot blocked', Shield],
        offside: ['Offside', Flag],
        yellow_card: ['Yellow card', RectangleVertical],
        red_card: ['Red card', RectangleVertical],
        substitution: ['Substitution', ArrowDownUp],
        foul: ['Foul', Whistle],
        tactical_change: ['Tactical change', SlidersHorizontal],
    } as const;

    export type FeaturedEvent = RealTimeMatchEvent & { type: keyof typeof labels };

    export function isFeatured(event: RealTimeMatchEvent): event is FeaturedEvent {
        return event.type in labels;
    }
</script>

<script lang="ts">
    export let event: FeaturedEvent;
    export let replay: (event: RealTimeMatchEvent) => void;
    export let replayable: boolean;
    export let replaying: boolean;
    export let ticker = false;

    $: [title, icon] = labels[event.type];
    $: goal = event.type === 'goal';
    $: interactive = goal && replayable;
    $: detail = event.type === 'substitution'
        ? `${event.secondaryPlayer?.info.name} → ${event.player?.info.name}`
        : event.player?.info.name ?? event.outcome?.replace('manager_', '').replace(/_/g, ' ');
</script>

<div
    class="event"
    class:goal
    class:ticker
    class:coral={event.teamSide === 'away'}
    title={event.chanceQuality === undefined ? detail : `${detail} · ${Math.round(event.chanceQuality * 100)}% chance`}
>
    <time>{Math.ceil(event.time / 60)}′</time>
    <span class="eventicon"><svelte:component this={icon} /></span>
    <span class="copy">
        <strong>{title}</strong>
        <small>{detail}</small>
    </span>
    {#if interactive}
        <button
            aria-disabled={replaying}
            aria-label={`Replay goal by ${detail} at ${formatTime(event.time)}`}
            on:click={() => replay(event)}
        ><CirclePlay size={17} /></button>
    {/if}
</div>
