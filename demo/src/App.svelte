<script lang="ts">
    import { onMount, tick } from 'svelte';
    import type {
        MatchSnapshot,
        RealTimeMatchEvent,
        Tactics,
        TacticalStyle,
    } from '$simulator/RealTimeEngine.ts';
    import {
        ChevronDown, Clapperboard, Football, Goal, Maximize, Minimize, PanelRight, Pause, Play,
        RotateCcw, Shuffle, SlidersHorizontal, X,
    } from '@lucide/svelte';
    import MatchEvent, { isFeatured } from './MatchEvent.svelte';
    import MatchPanel, { formations } from './MatchPanel.svelte';
    import GoalBroadcast from './GoalBroadcast.svelte';
    import { celebrationSeconds, highlightFrame, highlightSeconds, nextGoal, type GoalHighlight } from './highlight';
    import Crest from './Crest.svelte';
    import Stadium from './Stadium.svelte';
    import Pitch from './Pitch.svelte';
    import SquadView from './SquadView.svelte';
    import {
        awayStartingTactics,
        createSimulation,
        eventsUntil,
        formatScoreSheet,
        formatTime,
        homeStartingTactics,
        reportFor,
        squadStats,
        tacticalPresets,
        type ScheduledTacticalChange,
        type Simulation,
    } from './simulation';

    type GameWindow = Window & {
        advanceTime?: (milliseconds: number) => void;
        render_game_to_text?: () => string;
    };

    const tacticalStyles: TacticalStyle[] = [
        'balanced',
        'possession',
        'direct',
        'counter',
        'low_block',
        'high_press',
    ];

    let simulation: Simulation = createSimulation();
    let snapshots = simulation.snapshots;
    let events = simulation.events;
    let index = 0;
    let preciseIndex = 0;
    let playing = false;
    let speed = 45;
    let lastFrameTime = 0;
    let frameHandle = 0;
    let selectedPlayerId = '';
    let tacticalView = false;
    let cinema = false;
    let detailsOpen = false;
    let detailsButton: HTMLButtonElement;
    let matchPanel: HTMLElement;
    let highlight: GoalHighlight | null = null;
    let pitchPanel: HTMLElement;
    let isFullscreen = false;
    let tacticalChanges: ScheduledTacticalChange[] = [];
    let tacticsOpen = false;
    let closeTacticsButton: HTMLButtonElement;
    let tacticsTrigger: HTMLElement | null;
    let draftStyle: TacticalStyle = homeStartingTactics.style;
    let draftFormation = homeStartingTactics.formation;
    let tacticsView: 'plan' | 'squad' = 'plan';

    $: snapshot = snapshots[index] as MatchSnapshot;
    $: clip = highlight ? highlightFrame(highlight, snapshots, simulation.engine.tickSeconds) : null;
    $: elapsedEvents = eventsUntil(events, snapshot);
    $: report = reportFor(events, snapshot, snapshots);
    $: goals = formatScoreSheet(elapsedEvents);
    $: selectedPlayer = snapshot.players.find((player) => player.id === selectedPlayerId)
        || snapshot.players.find((player) => player.id === snapshot.ball.ownerId)
        || snapshot.players[0];
    $: notableEvents = elapsedEvents.filter(isFeatured).reverse();
    $: recentEvents = notableEvents.length ? notableEvents.slice(0, 3) : elapsedEvents.slice(-3).reverse();
    $: momentum = elapsedEvents.filter((event) => event.teamSide).slice(-22);
    $: controlledSquad = squadStats(simulation.homeTeam.players, snapshot, elapsedEvents, 'home');
    $: homeAbbreviation = teamAbbreviation(simulation.homeTeam.name);
    $: awayAbbreviation = teamAbbreviation(simulation.awayTeam.name);
    $: timelineEndTime = snapshots[snapshots.length - 1]?.time || simulation.engine.matchLengthSeconds;
    $: activeTactics = tacticsAt(snapshot.time);
    $: draftPreset = tacticalPresets[draftStyle];
    $: draftTactics = draftStyle === activeTactics.style
        ? activeTactics
        : { formation: draftFormation, ...draftPreset.tactics };
    $: tacticalDraftChanged = draftStyle !== activeTactics.style
        || draftFormation !== activeTactics.formation;
    $: if (highlight && detailsOpen) {
        closeDetails();
    }

    function tacticsAt(time: number): Tactics {
        const changes = tacticalChanges.filter((change) => change.side === 'home' && change.at <= time);
        const latestChange = changes[changes.length - 1];

        return {
            ...homeStartingTactics,
            ...latestChange?.tactics,
        };
    }

    function togglePlay(): void {
        playing = !playing;
        lastFrameTime = 0;
    }

    function newMatch(): void {
        highlight = null;
        simulation = createSimulation();
        snapshots = simulation.snapshots;
        events = simulation.events;
        index = 0;
        preciseIndex = 0;
        playing = false;
        lastFrameTime = 0;
        selectedPlayerId = '';
        tacticalChanges = [];
        tacticsOpen = false;
        draftStyle = homeStartingTactics.style;
        draftFormation = homeStartingTactics.formation;
        tacticsView = 'plan';
    }

    function scrub(event: Event): void {
        highlight = null;
        index = (event.currentTarget as HTMLInputElement).valueAsNumber;
        playing = false;
        preciseIndex = index;
    }

    function replayGoal(goal: RealTimeMatchEvent): void {
        if (highlight) {
            return;
        }

        highlight = { goal, index: snapshotIndexAt(goal.time), elapsed: celebrationSeconds, resume: playing };
        pitchPanel.scrollIntoView({ block: 'nearest' });
        playing = true;
        lastFrameTime = 0;
    }

    function endHighlight(): void {
        if (highlight) {
            playing = playing && highlight.resume;
            highlight = null;
            lastFrameTime = 0;
        }
    }

    function advanceSimulation(deltaSeconds: number): void {
        if (!playing) {
            return;
        }

        if (highlight) {
            highlight.elapsed += deltaSeconds;

            if (highlight.elapsed >= highlightSeconds) {
                endHighlight();
            }
            return;
        }

        preciseIndex += deltaSeconds * speed / simulation.engine.tickSeconds;
        const nextIndex = Math.min(snapshots.length - 1, Math.floor(preciseIndex));

        if (!tacticalView) {
            highlight = nextGoal(snapshots, index, nextIndex);

            if (highlight) {
                index = highlight.index;
                preciseIndex = index;
                return;
            }
        }

        index = nextIndex;

        if (
            index >= snapshots.length - 1
            || snapshots[index].period === 'ended'
        ) {
            playing = false;
        }
    }

    function frame(now: number): void {
        if (!lastFrameTime) {
            lastFrameTime = now;
        }

        const deltaSeconds = (now - lastFrameTime) / 1000;
        lastFrameTime = now;
        advanceSimulation(deltaSeconds);
        frameHandle = requestAnimationFrame(frame);
    }

    function matchStatus(currentSnapshot: MatchSnapshot): string {
        if (currentSnapshot.period === 'ended') {
            return 'Full time';
        }

        if (currentSnapshot.phase === 'half_time') {
            return 'Half time';
        }

        return currentSnapshot.time > 0 ? formatTime(currentSnapshot.time) : '00:00';
    }

    function teamAbbreviation(name: string): string {
        return name.slice(0, 3).toUpperCase();
    }

    function snapshotIndexAt(time: number): number {
        const foundIndex = snapshots.findIndex((candidate) => candidate.time >= time);
        return foundIndex >= 0 ? foundIndex : snapshots.length - 1;
    }

    function jumpToGoal(goalIndex: number): void {
        const goal = goals[goalIndex];

        if (!goal) {
            return;
        }

        highlight = null;
        index = snapshotIndexAt(goal.time);
        preciseIndex = index;
        playing = false;
    }

    function closeDetails(): void {
        if (matchPanel.contains(document.activeElement)) {
            detailsButton.focus({ preventScroll: true });
        }
        detailsOpen = false;
    }

    function openTactics(): void {
        if (snapshot.period === 'ended') {
            return;
        }

        highlight = null;
        playing = false;
        draftStyle = activeTactics.style;
        draftFormation = activeTactics.formation;
        tacticsView = 'plan';
        tacticsTrigger = document.activeElement as HTMLElement;
        tacticsOpen = true;
        void tick().then(() => closeTacticsButton.focus());
    }

    function closeTactics(): void {
        tacticsOpen = false;
        void tick().then(() => tacticsTrigger?.focus());
    }

    function applyTactics(): void {
        if (!tacticalDraftChanged || snapshot.period === 'ended') {
            closeTactics();
            return;
        }

        const decisionTime = snapshot.time;
        const seed = simulation.seed;
        const nextTactics: Tactics = {
            ...draftTactics,
            formation: draftFormation,
        };

        tacticalChanges = [
            ...tacticalChanges.filter((change) => change.side !== 'home' || change.at < decisionTime),
            {
                at: decisionTime,
                side: 'home',
                tactics: nextTactics,
                reason: `manager_${draftStyle}`,
            },
        ];

        simulation = createSimulation(seed, tacticalChanges);
        snapshots = simulation.snapshots;
        events = simulation.events;
        index = snapshotIndexAt(decisionTime + simulation.engine.tickSeconds);
        preciseIndex = index;
        playing = false;
        lastFrameTime = 0;
        closeTactics();
    }

    function selectPlayer(event: CustomEvent<{ id: string }>): void {
        selectedPlayerId = event.detail.id;
    }

    async function toggleFullscreen(): Promise<void> {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
            return;
        }

        await document.documentElement.requestFullscreen();
    }

    function handleKeydown(event: KeyboardEvent): void {
        const target = event.target as HTMLElement | null;

        if (tacticsOpen && (event.key === 'Escape' || event.key.toLowerCase() === 't')) {
            closeTactics();
            return;
        }

        if (event.key === 'Escape' && highlight) {
            endHighlight();
            return;
        }

        if (event.key === 'Escape' && detailsOpen) {
            closeDetails();
            return;
        }

        if (tacticsOpen || target?.matches('button, input, select, textarea')) {
            return;
        }

        if (event.code === 'Space') {
            event.preventDefault();
            togglePlay();
        }

        if (event.key.toLowerCase() === 'n') {
            newMatch();
        }

        if (event.key.toLowerCase() === 'f' && document.fullscreenEnabled) {
            void toggleFullscreen();
        }

        if (event.key.toLowerCase() === 't') {
            openTactics();
        }
    }

    function renderGameToText(): string {
        return JSON.stringify({
            coordinateSystem: 'Pitch origin is top-left; x runs 0-105 left-to-right and y runs 0-68 top-to-bottom.',
            mode: playing ? 'playing' : 'paused',
            highlight: highlight && clip ? {
                phase: clip.phase,
                scorer: highlight.goal.player?.info.name,
                goalTime: highlight.goal.time,
                ball: clip.snapshot.ball,
            } : null,
            time: snapshot.time,
            period: snapshot.period,
            phase: snapshot.phase,
            speed,
            seed: simulation.seed,
            score: snapshot.score,
            controlledTeam: {
                side: 'home',
                name: simulation.homeTeam.name,
                abbreviation: homeAbbreviation,
            },
            tactics: {
                open: tacticsOpen,
                view: tacticsView,
                home: activeTactics,
                changes: tacticalChanges.map((change) => ({
                    at: change.at,
                    style: change.tactics.style,
                    formation: change.tactics.formation,
                })),
            },
            squad: tacticsOpen && tacticsView === 'squad'
                ? controlledSquad.map((player) => ({
                    name: player.name,
                    number: player.number,
                    position: player.position,
                    onPitch: player.onPitch,
                    stamina: player.stamina,
                    passes: [player.passesCompleted, player.passesAttempted],
                    defensiveActions: player.defensiveActions,
                    shots: player.shots,
                    goals: player.goals,
                }))
                : undefined,
            ball: snapshot.ball,
            selectedPlayer: selectedPlayer
                ? {
                    id: selectedPlayer.id,
                    name: selectedPlayer.playerName,
                    number: selectedPlayer.playerNumber,
                    teamSide: selectedPlayer.teamSide,
                    x: selectedPlayer.x,
                    y: selectedPlayer.y,
                    intent: selectedPlayer.currentIntent.type,
                    intentTarget: selectedPlayer.currentIntent.target,
                }
                : null,
            visiblePlayers: snapshot.players.map((player) => ({
                id: player.id,
                teamSide: player.teamSide,
                x: player.x,
                y: player.y,
            })),
            recentEvents: recentEvents.map((event) => ({
                time: event.time,
                type: event.type,
                teamSide: event.teamSide,
                player: event.player?.info.name,
            })),
        });
    }

    onMount(() => {
        const gameWindow = window as GameWindow;
        gameWindow.render_game_to_text = renderGameToText;
        gameWindow.advanceTime = (milliseconds: number) => advanceSimulation(milliseconds / 1000);

        const updateFullscreen = () => {
            isFullscreen = Boolean(document.fullscreenElement);
        };

        window.addEventListener('keydown', handleKeydown);
        document.addEventListener('fullscreenchange', updateFullscreen);
        frameHandle = requestAnimationFrame(frame);

        return () => {
            cancelAnimationFrame(frameHandle);
            window.removeEventListener('keydown', handleKeydown);
            document.removeEventListener('fullscreenchange', updateFullscreen);
            delete gameWindow.render_game_to_text;
            delete gameWindow.advanceTime;
        };
    });
</script>

<svelte:head>
    <title>Live match · Football simulator</title>
    <meta
        name="description"
        content="A live, seeded football match simulation with player intent, match shape and event analysis."
    >
</svelte:head>

<main class="game-shell">
    <div class="game-board" class:cinema inert={tacticsOpen}>
        <header class="scoreline" class:hidden={cinema && highlight !== null}>
            <div class="club home-club">
                <Crest home={true} />
                <div>
                    <h2>{simulation.homeTeam.name}</h2><b>{homeAbbreviation}</b>
                    <small>Your team · {activeTactics.formation}</small>
                </div>
            </div>
            <div class="result">
                {#key snapshot.score.home + snapshot.score.away}
                    <div class:scored={clip?.phase === 'celebration'}>
                        {snapshot.score.home} <span>–</span> {snapshot.score.away}
                    </div>
                {/key}
                <time title={snapshot.phase.replace(/_/g, ' ')}>
                    <i></i>{matchStatus(snapshot)}
                    {#if snapshot.period !== 'ended' && snapshot.phase !== 'half_time'}
                        <span>{snapshot.period}H</span>
                    {/if}
                </time>
            </div>
            <div class="club away-club">
                <Crest home={false} />
                <div>
                    <h2>{simulation.awayTeam.name}</h2><b>{awayAbbreviation}</b>
                    <small>Away · {awayStartingTactics.formation}</small>
                </div>
            </div>
        </header>

        <section class="pitch-panel" aria-label="Live match pitch" bind:this={pitchPanel}>
            {#if tacticalView}
                <Pitch {snapshot} {selectedPlayerId} on:selectPlayer={selectPlayer} />
                <div class="pitch-team-label" aria-label={`You control ${simulation.homeTeam.name}`}>
                    <i></i><span>Your team · {homeAbbreviation}</span>
                </div>
            {:else}
                {#key clip?.phase}
                    <Stadium
                        snapshot={clip?.snapshot ?? snapshot}
                        previous={clip ? clip.previous : snapshots[index - 1]}
                        selectedPlayerId={highlight?.goal.playerId ?? selectedPlayerId}
                        {playing}
                        speed={clip?.speed ?? speed}
                        tickSeconds={simulation.engine.tickSeconds}
                        replay={Boolean(clip)}
                        celebrating={clip?.phase === 'celebration' ? highlight?.goal.teamSide : undefined}
                        freeze={clip?.final}
                        on:selectPlayer={selectPlayer}
                    >
                        {#if highlight && clip}
                            <GoalBroadcast
                                goal={highlight.goal}
                                replay={clip.phase === 'replay'}
                                progress={clip.progress}
                                {playing}
                                {homeAbbreviation}
                                {awayAbbreviation}
                                on:skip={endHighlight}
                            />
                        {/if}
                    </Stadium>
                {/key}
            {/if}
            {#if !clip && selectedPlayer?.id === selectedPlayerId}
                <button class="player-info" title="Clear selection" on:click={() => selectedPlayerId = ''}>
                    <Crest home={selectedPlayer.teamSide === 'home'} />
                    {selectedPlayer.playerNumber} · {selectedPlayer.playerName}
                    <span>{selectedPlayer.currentIntent.type.replace(/_/g, ' ')}</span>
                    <X size={15} />
                </button>
            {/if}
        </section>

        <footer class="playback" aria-label="Match controls">
            <div class="timeline">
                <span>0′</span>
                <div class="rail">
                    <div class="timeline-progress" style:width={`${snapshot.time / timelineEndTime * 100}%`}></div>
                    <span class="half"></span>
                    <input
                        class="timeline-input"
                        type="range"
                        min="0"
                        max={snapshots.length - 1}
                        value={index}
                        on:input={scrub}
                        aria-label="Match timeline"
                        aria-valuetext={formatTime(snapshot.time)}
                    >
                    {#each goals as goal, goalIndex}
                        <button
                            class="goal-marker"
                            class:coral={goal.teamSide === 'away'}
                            style:left={`${goal.time / timelineEndTime * 100}%`}
                            aria-label={`Jump to goal at ${formatTime(goal.time)}`}
                            title={`${formatTime(goal.time)} · ${goal.player?.info.name}`}
                            on:click={() => jumpToGoal(goalIndex)}
                        ><Football /></button>
                    {/each}
                </div>
                <span>FT</span>
            </div>
            <div class="buttons">
                <button id="play-button" class="primary" aria-label={playing ? 'Pause' : 'Play'} on:click={togglePlay}>
                    {#if playing}<Pause fill="currentColor" />{:else}<Play fill="currentColor" />{/if}
                </button>
                <label class="speed">
                    {speed}× <ChevronDown size={14} />
                    <select bind:value={speed} aria-label="Match speed">
                        {#each [1, 5, 15, 45, 90, 180] as rate}
                            <option value={rate}>{rate}×</option>
                        {/each}
                    </select>
                </label>
                <span class="divider"></span>
                {#if goals.length && !tacticalView}
                    <button
                        class="replay-goal"
                        title="Replay goal"
                        aria-label="Replay goal"
                        aria-disabled={Boolean(highlight)}
                        on:click={() => replayGoal(goals[goals.length - 1])}
                    ><RotateCcw /><span>Replay</span></button>
                {/if}
                <button id="new-match" aria-label="New match" title="New match (N)" on:click={newMatch}>
                    <Shuffle /><span>New match</span>
                </button>
                <span class="space"></span>
                <button
                    class="view-toggle"
                    aria-label="Tactical view"
                    title="Tactical view"
                    aria-pressed={tacticalView}
                    on:click={() => {
                        endHighlight();
                        tacticalView = !tacticalView;
                    }}
                ><Goal /><span>Board view</span></button>
                <button
                    aria-pressed={cinema}
                    title={cinema ? 'Back to Matchday' : 'Cinema mode'}
                    aria-label="Cinema mode"
                    on:click={() => {
                        cinema = !cinema;
                        detailsOpen = false;
                    }}
                ><Clapperboard /><span>Cinema</span></button>
                {#if cinema}
                    <button
                        bind:this={detailsButton}
                        aria-label="Match details"
                        title="Match details"
                        aria-expanded={detailsOpen}
                        aria-disabled={Boolean(highlight)}
                        on:click={() => {
                            if (!highlight) {
                                detailsOpen = !detailsOpen;
                            }
                        }}
                    ><PanelRight /></button>
                {/if}
                {#if document.fullscreenEnabled}
                    <button
                        class="fullscreen-control"
                        aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                        title="Toggle fullscreen (F)"
                        on:click={() => void toggleFullscreen()}
                    >{#if isFullscreen}<Minimize />{:else}<Maximize />{/if}</button>
                {/if}
                <button
                    id="tactics-button"
                    class="tune"
                    title="Tactics (T)"
                    aria-label="Tactics"
                    disabled={snapshot.period === 'ended'}
                    on:click={openTactics}
                ><SlidersHorizontal /><span>Tactics</span></button>
            </div>
        </footer>

        {#if cinema}
            {#if notableEvents.length}
                <MatchEvent
                    ticker
                    event={notableEvents[0]}
                    replayable={!tacticalView}
                    replaying={Boolean(highlight)}
                    replay={replayGoal}
                />
            {:else}
                <div class="ticker"><Football size={18} />{snapshot.time ? 'Match underway' : 'Ready for kickoff'}</div>
            {/if}
        {/if}

        <aside
            bind:this={matchPanel}
            class="match-panel"
            class:hidden={cinema && !detailsOpen}
            aria-label="Match details"
        >
            <MatchPanel
                {snapshot}
                {report}
                {momentum}
                seed={simulation.seed}
                events={notableEvents}
                tactics={activeTactics}
                homeName={simulation.homeTeam.name}
                awayName={simulation.awayTeam.name}
                bind:selectedPlayerId
                replayable={!tacticalView}
                replaying={Boolean(highlight)}
                replay={replayGoal}
                {openTactics}
            />
        </aside>
    </div>

    {#if tacticsOpen}
        <div class="tactics-backdrop">
            <div
                class="tactics-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="tactics-title"
            >
                <header class="tactics-header">
                    <div>
                        <span>Your team · {homeAbbreviation} · {formatTime(snapshot.time)}</span>
                        <h2 id="tactics-title">{tacticsView === 'plan' ? 'Tactical board' : 'Match squad'}</h2>
                    </div>
                    <div class="tactics-header-actions">
                        <div class="tactics-tabs" role="tablist" aria-label="Tactical board view">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={tacticsView === 'plan'}
                                class:active={tacticsView === 'plan'}
                                on:click={() => tacticsView = 'plan'}
                            >Plan</button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={tacticsView === 'squad'}
                                class:active={tacticsView === 'squad'}
                                on:click={() => tacticsView = 'squad'}
                            >Squad · 22</button>
                        </div>
                        <button type="button" class="close-tactics" bind:this={closeTacticsButton} aria-label="Close tactics" on:click={closeTactics}>×</button>
                    </div>
                </header>

                {#if tacticsView === 'plan'}
                    <div class="tactics-layout">
                    <div class="tactics-styles" role="group" aria-label="Tactical style">
                        {#each tacticalStyles as style, styleIndex}
                            <button
                                type="button"
                                class:active={draftStyle === style}
                                aria-pressed={draftStyle === style}
                                on:click={() => draftStyle = style}
                            >
                                <small>0{styleIndex + 1}</small>
                                <strong>{tacticalPresets[style].label}</strong>
                                <span>{tacticalPresets[style].note}</span>
                            </button>
                        {/each}
                    </div>

                    <aside class="tactics-preview" aria-label="Tactical preview">
                        <div class="formation-selector" role="group" aria-label="Formation">
                            {#each formations as formation}
                                <button
                                    type="button"
                                    class:active={draftFormation === formation}
                                    aria-pressed={draftFormation === formation}
                                    on:click={() => draftFormation = formation}
                                >{formation}</button>
                            {/each}
                        </div>

                        <strong class="formation-display">{draftFormation}</strong>

                        <div class="tactical-metrics">
                            <div>
                                <span>Press <b>{draftTactics.press}</b></span>
                                <i><span style:width={`${draftTactics.press}%`}></span></i>
                            </div>
                            <div>
                                <span>Tempo <b>{draftTactics.tempo}</b></span>
                                <i><span style:width={`${draftTactics.tempo}%`}></span></i>
                            </div>
                            <div>
                                <span>Line <b>{draftTactics.defensiveLine}</b></span>
                                <i><span style:width={`${draftTactics.defensiveLine}%`}></span></i>
                            </div>
                        </div>

                        <button
                            type="button"
                            class="apply-tactics"
                            disabled={!tacticalDraftChanged}
                            on:click={applyTactics}
                        >
                            {tacticalDraftChanged ? `Apply at ${formatTime(snapshot.time)}` : 'Current setup'}
                        </button>
                    </aside>
                    </div>
                {:else}
                    <SquadView players={controlledSquad} />
                {/if}
            </div>
        </div>
    {/if}
</main>
