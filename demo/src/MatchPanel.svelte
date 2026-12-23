<script module lang="ts">
    // Home substitutes inherit the outgoing player's role. Keep empty slots after dismissals.
    const backLine = ['LB', 'LCB', 'RCB', 'RB'];
    const formationRows: Record<string, string[][]> = {
        '4-4-2': [['LF', 'RF'], ['LM', 'LCM', 'RCM', 'RM'], backLine, ['GK']],
        '4-3-3': [['LF', 'RF', 'RM'], ['LM', 'LCM', 'RCM'], backLine, ['GK']],
        '4-2-3-1': [['LF'], ['LM', 'LCM', 'RCM'], ['RF', 'RM'], backLine, ['GK']],
    };
    export const formations = Object.keys(formationRows);
</script>

<script lang="ts">
    import { ChevronRight, Football, SlidersHorizontal } from '@lucide/svelte';
    import type { MatchSnapshot, RealTimeMatchEvent, Tactics } from '$simulator/RealTimeEngine.ts';
    import { tacticalPresets, type SimulationReport } from './simulation';
    import Crest from './Crest.svelte';
    import MatchEvent, { type FeaturedEvent } from './MatchEvent.svelte';

    export let snapshot: MatchSnapshot;
    export let events: FeaturedEvent[];
    export let momentum: RealTimeMatchEvent[];
    export let report: SimulationReport;
    export let tactics: Tactics;
    export let seed: number;
    export let homeName: string;
    export let awayName: string;
    export let selectedPlayerId: string;
    export let replayable: boolean;
    export let replaying: boolean;
    export let replay: (event: RealTimeMatchEvent) => void;
    export let openTactics: () => void;

    const metrics = [
        ['shots', 'Shots'],
        ['shotsOnGoal', 'On target'],
        ['passes', 'Passes'],
        ['completedPasses', 'Completed passes'],
        ['tackles', 'Tackles'],
        ['fouls', 'Fouls'],
        ['offsides', 'Offsides'],
        ['yellowCards', 'Yellow cards'],
        ['redCards', 'Red cards'],
    ] as const;

    let tab = 'Feed';
    let home = true;

    $: total = report.home.possession + report.away.possession;
    $: possession = snapshot.time && total ? Math.round(report.home.possession / total * 100) : 50;
    $: homePlayers = snapshot.players.filter((player) => player.teamSide === 'home');
</script>

<nav class="tabs" aria-label="Match panels">
    {#each ['Feed', 'Stats', 'Players', 'Formation'] as name}
        <button aria-pressed={tab === name} on:click={() => tab = name}>{name}</button>
    {/each}
</nav>

{#if tab === 'Feed'}
    <div class="scroll feed">
        {#each events as event (event)}
            <MatchEvent {event} {replay} {replayable} {replaying} />
        {:else}
            <div class="empty-feed">
                <Football size={30} />
                <strong>{snapshot.time ? 'Match underway' : 'Ready for kickoff'}</strong>
                <span>{snapshot.time ? 'Waiting for the first chance' : 'Press play to start the match'}</span>
            </div>
        {/each}
    </div>
{:else if tab === 'Stats'}
    <div class="scroll stats">
        {#each metrics as [key, label]}
            {@const homeValue = report.home[key]}
            {@const awayValue = report.away[key]}
            <div>
                <div class="numbers"><b>{homeValue}</b>{label}<b>{awayValue}</b></div>
                <span class="split" aria-hidden="true">
                    {#if homeValue + awayValue}
                        <i style:width={`${100 * homeValue / (homeValue + awayValue)}%`}></i><i></i>
                    {/if}
                </span>
            </div>
        {/each}
        <div>
            <div class="numbers">Momentum <small>Last 22 events</small></div>
            <div class="momentum-bars">
                {#each momentum as event}
                    <span class:away={event.teamSide === 'away'} title={event.type.replace(/_/g, ' ')}></span>
                {/each}
            </div>
        </div>
        <div>
            <div class="numbers">Match shape <small>{snapshot.phase.replace(/_/g, ' ')}</small></div>
            <div class="shape-visual">
                {#each ['home', 'away'] as side}
                    <div class="mini-pitch">
                        {#each snapshot.players.filter((player) => player.teamSide === side) as player}
                            <span
                                class:away={side === 'away'}
                                style:left={`${(side === 'home' ? player.x : 105 - player.x) / 105 * 100}%`}
                                style:top={`${player.y / 68 * 100}%`}
                            ></span>
                        {/each}
                    </div>
                {/each}
            </div>
        </div>
        <div class="metadata">Seed {String(seed).padStart(10, '0')}</div>
    </div>
{:else if tab === 'Players'}
    <div class="scroll squad-list">
        <div class="teams">
            <button aria-pressed={home} on:click={() => home = true}>
                <Crest home={true} />{homeName.slice(0, 3).toUpperCase()}
            </button>
            <button aria-pressed={!home} on:click={() => home = false}>
                <Crest home={false} />{awayName.slice(0, 3).toUpperCase()}
            </button>
        </div>
        {#each snapshot.players.filter((player) => player.teamSide === (home ? 'home' : 'away')) as player (player.id)}
            <button aria-pressed={selectedPlayerId === player.id} on:click={() => selectedPlayerId = player.id}>
                <b>{player.playerNumber}</b>{player.playerName}<small>{player.roleName}</small>
            </button>
        {/each}
    </div>
{:else}
    <div class="scroll formation">
        <div><Crest home={true} />{homeName}<b>{tactics.formation}</b></div>
        <div class="mini">
            {#each formationRows[tactics.formation] as line}
                <div>
                    {#each line as role}
                        {@const player = homePlayers.find((candidate) => candidate.roleName === role)}
                        <span>
                            {#if player}
                                <button
                                    class:keeper={role === 'GK'}
                                    aria-pressed={selectedPlayerId === player.id}
                                    aria-label={`${player.playerNumber} ${player.playerName}`}
                                    title={player.playerName}
                                    on:click={() => selectedPlayerId = player.id}
                                >{player.playerNumber}</button>
                            {/if}
                        </span>
                    {/each}
                </div>
            {/each}
        </div>
        <button class="plan" disabled={snapshot.period === 'ended'} on:click={openTactics}>
            <SlidersHorizontal size={17} />{tacticalPresets[tactics.style].label}<ChevronRight size={16} />
        </button>
    </div>
{/if}

{#if tab !== 'Formation'}
    <div class="possession">
        <div><b>{possession}%</b>Possession<b>{100 - possession}%</b></div>
        <span class="split" aria-hidden="true"><i style:width={`${possession}%`}></i><i></i></span>
    </div>
{/if}
