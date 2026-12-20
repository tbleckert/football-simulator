import Player, { type PlayerAttributes } from '$simulator/Player.ts';
import RealTimeEngine, {
    type MatchSnapshot,
    type RealTimeMatchEvent,
    type Tactics,
    type TacticalStyle,
    type TeamSide,
} from '$simulator/RealTimeEngine.ts';
import Team from '$simulator/Team.ts';
import { Position } from '$simulator/enums/Position.ts';

export interface TeamStats {
    possession: number;
    passes: number;
    completedPasses: number;
    passCompletion: number;
    shots: number;
    shotsOnGoal: number;
    tackles: number;
    fouls: number;
    offsides: number;
    yellowCards: number;
    redCards: number;
}

export interface RestartStats {
    awards: number;
    executions: number;
}

export interface RouteCompletion {
    attempted: number;
    completed: number;
}

export interface MatchStats {
    averagePossessionPasses: number;
    longestPossession: number;
    looseBallShare: number;
    ballOwnedShare: number;
    restarts: Record<string, RestartStats>;
    passRoutes: Record<string, number>;
    shotRoutes: Record<string, number>;
    averageChanceQuality: number;
    finalThirdEntries: number;
    wideEntries: number;
    boxEntries: number;
    crosses: RouteCompletion;
    cutbacks: RouteCompletion;
    throughBalls: RouteCompletion;
    switches: RouteCompletion;
}

export interface SimulationReport {
    home: TeamStats;
    away: TeamStats;
    match: MatchStats;
}

export interface Simulation {
    engine: RealTimeEngine;
    homeTeam: Team;
    awayTeam: Team;
    snapshots: MatchSnapshot[];
    events: RealTimeMatchEvent[];
    seed: number;
}

export interface SquadPlayerStats {
    name: string;
    number: number;
    position: string;
    onPitch: boolean;
    appeared: boolean;
    stamina: number | null;
    passesAttempted: number;
    passesCompleted: number;
    defensiveActions: number;
    shots: number;
    goals: number;
    yellowCards: number;
    redCard: boolean;
    injurySeverity: 'none' | 'knock' | 'minor' | 'forced';
}

export interface ScheduledTacticalChange {
    at: number;
    side: TeamSide;
    tactics: Partial<Tactics>;
    reason: string;
}

export interface TacticalPreset {
    label: string;
    note: string;
    tactics: Omit<Tactics, 'formation'>;
}

export const homeStartingTactics: Tactics = {
    formation: '4-4-2',
    style: 'high_press',
    press: 62,
    width: 58,
    tempo: 66,
    mentality: 'attacking',
    defensiveLine: 70,
    compactness: 48,
    focus: 'wide',
};

export const awayStartingTactics: Tactics = {
    formation: '4-3-3',
    style: 'possession',
    press: 48,
    width: 52,
    tempo: 42,
    mentality: 'balanced',
    defensiveLine: 56,
    compactness: 58,
    focus: 'central',
};

export const tacticalPresets: Record<TacticalStyle, TacticalPreset> = {
    balanced: {
        label: 'Balanced',
        note: 'Hold the structure',
        tactics: {
            style: 'balanced',
            press: 50,
            width: 55,
            tempo: 50,
            mentality: 'balanced',
            defensiveLine: 50,
            compactness: 50,
            focus: 'balanced',
        },
    },
    possession: {
        label: 'Keep ball',
        note: 'Patient and central',
        tactics: {
            style: 'possession',
            press: 56,
            width: 54,
            tempo: 42,
            mentality: 'balanced',
            defensiveLine: 56,
            compactness: 58,
            focus: 'central',
        },
    },
    direct: {
        label: 'Go direct',
        note: 'Early, vertical play',
        tactics: {
            style: 'direct',
            press: 46,
            width: 52,
            tempo: 72,
            mentality: 'balanced',
            defensiveLine: 48,
            compactness: 46,
            focus: 'balanced',
        },
    },
    counter: {
        label: 'Counter',
        note: 'Sit, then break',
        tactics: {
            style: 'counter',
            press: 38,
            width: 48,
            tempo: 62,
            mentality: 'defensive',
            defensiveLine: 38,
            compactness: 60,
            focus: 'central',
        },
    },
    low_block: {
        label: 'Protect lead',
        note: 'Compact and deep',
        tactics: {
            style: 'low_block',
            press: 28,
            width: 42,
            tempo: 36,
            mentality: 'defensive',
            defensiveLine: 28,
            compactness: 76,
            focus: 'central',
        },
    },
    high_press: {
        label: 'Press high',
        note: 'Win it near goal',
        tactics: {
            style: 'high_press',
            press: 82,
            width: 58,
            tempo: 68,
            mentality: 'attacking',
            defensiveLine: 72,
            compactness: 46,
            focus: 'balanced',
        },
    },
};

interface DemoPlayerDefinition {
    name: string;
    number: number;
    position: Position;
    attributes: Partial<PlayerAttributes>;
}

const homePlayers: DemoPlayerDefinition[] = [
    // Starting XI
    { name: 'Nickson Pettigrew', number: 1, position: Position.GK, attributes: { rushingOut: 19, oneOnOnes: 19, handling: 15 } },
    { name: 'Lasse Quizoz', number: 17, position: Position.LB, attributes: { aggression: 15, pace: 16, crossing: 16 } },
    { name: 'Marvellous Pak', number: 75, position: Position.LCB, attributes: { aggression: 18, tackling: 19, positioning: 14 } },
    { name: 'Rob Kaskel', number: 7, position: Position.RCB, attributes: { aggression: 7, anticipation: 18, positioning: 19 } },
    { name: 'Jomuel Dugelman', number: 84, position: Position.RB, attributes: { aggression: 9, passing: 15, vision: 14 } },
    { name: 'Mohamad Ashwoon', number: 76, position: Position.LM, attributes: { vision: 13, pace: 17, crossing: 18 } },
    { name: 'Koddi Pak', number: 61, position: Position.LCM, attributes: { vision: 20, passing: 19, technique: 18 } },
    { name: 'Morgyn Fletcher', number: 26, position: Position.RCM, attributes: { vision: 9, aggression: 16, tackling: 16 } },
    { name: 'Flint Stahl', number: 42, position: Position.RM, attributes: { vision: 15, dribbling: 17, corners: 17 } },
    { name: 'Munir Johnsen', number: 14, position: Position.LF, attributes: { offTheBall: 8, firstTouch: 18, passing: 16 } },
    { name: 'Rhyse Olson', number: 5, position: Position.RF, attributes: { offTheBall: 20, acceleration: 18, finishing: 19 } },
    // Named substitutes
    { name: 'Elian Sorensen', number: 31, position: Position.GK, attributes: { rushingOut: 10, handling: 18, reflexes: 15 } },
    { name: 'Dario Monti', number: 3, position: Position.LB, attributes: { aggression: 10, tackling: 15, pace: 15 } },
    { name: 'Timo Rinaldi', number: 4, position: Position.LCB, attributes: { aggression: 13, strength: 18, heading: 16 } },
    { name: 'Mateo Varga', number: 33, position: Position.RCB, attributes: { aggression: 8, anticipation: 16, passing: 15 } },
    { name: 'Luca Fenwick', number: 2, position: Position.RB, attributes: { aggression: 16, acceleration: 15, crossing: 14 } },
    { name: 'Sami Corbett', number: 11, position: Position.LM, attributes: { vision: 14, crossing: 16, passing: 15 } },
    { name: 'Niko Bellini', number: 8, position: Position.LCM, attributes: { vision: 18, technique: 16, freeKickTaking: 17 } },
    { name: 'Tomi Kovac', number: 6, position: Position.RCM, attributes: { vision: 11, positioning: 17, tackling: 15 } },
    { name: 'Enzo Marr', number: 20, position: Position.RM, attributes: { vision: 12, acceleration: 17, dribbling: 15 } },
    { name: 'Ilyas Conti', number: 9, position: Position.LF, attributes: { offTheBall: 17, strength: 16, heading: 18 } },
    { name: 'Jamie Rossetti', number: 10, position: Position.RF, attributes: { offTheBall: 12, vision: 16, passing: 15 } },
];

const awayPlayers: DemoPlayerDefinition[] = [
    // Starting XI
    { name: 'Conal Keller', number: 1, position: Position.GK, attributes: { rushingOut: 6, reflexes: 20, handling: 19 } },
    { name: 'Hadyn Kalleg', number: 37, position: Position.LB, attributes: { aggression: 8, positioning: 18, passing: 14 } },
    { name: 'Adenn Orwig', number: 10, position: Position.LCB, attributes: { aggression: 9, strength: 18, heading: 17 } },
    { name: 'Rhyley Ingram', number: 59, position: Position.RCB, attributes: { aggression: 17, acceleration: 15, tackling: 18 } },
    { name: 'Muhammed Soulis', number: 63, position: Position.RB, attributes: { aggression: 16, crossing: 17, pace: 15 } },
    { name: 'Rees Baxster', number: 58, position: Position.LCM, attributes: { vision: 19, passing: 18, freeKickTaking: 18 } },
    { name: 'Peter Ventotla', number: 97, position: Position.CM, attributes: { vision: 10, anticipation: 17, tackling: 18 } },
    { name: 'Jarell Van Zandt', number: 84, position: Position.RCM, attributes: { vision: 15, longShots: 18, technique: 16 } },
    { name: 'Ziyaan Myers', number: 100, position: Position.LW, attributes: { offTheBall: 10, dribbling: 18, crossing: 17 } },
    { name: 'Aaran Deitz', number: 64, position: Position.CF, attributes: { offTheBall: 19, heading: 19, strength: 17 } },
    { name: 'Khalan Thompson', number: 45, position: Position.RW, attributes: { offTheBall: 17, pace: 19, finishing: 15 } },
    // Named substitutes
    { name: 'Oskar Lind', number: 30, position: Position.GK, attributes: { rushingOut: 16, oneOnOnes: 18, handling: 14 } },
    { name: 'Leandro Costa', number: 22, position: Position.LB, attributes: { aggression: 14, pace: 17, crossing: 13 } },
    { name: 'Bruno Sarti', number: 4, position: Position.LCB, attributes: { aggression: 15, heading: 16, tackling: 16 } },
    { name: 'Mads Keller', number: 15, position: Position.RCB, attributes: { aggression: 10, positioning: 18, anticipation: 15 } },
    { name: 'Isak Moretti', number: 2, position: Position.RB, attributes: { aggression: 11, passing: 16, vision: 15 } },
    { name: 'Elias Novak', number: 8, position: Position.LCM, attributes: { vision: 17, passing: 16, corners: 16 } },
    { name: 'Renzo Palmieri', number: 6, position: Position.CM, attributes: { vision: 12, aggression: 15, strength: 16 } },
    { name: 'Filip Marin', number: 18, position: Position.RCM, attributes: { vision: 18, decisions: 18, technique: 15 } },
    { name: 'Noah Greco', number: 17, position: Position.LW, attributes: { offTheBall: 15, crossing: 18, pace: 17 } },
    { name: 'Samir Bell', number: 9, position: Position.CF, attributes: { offTheBall: 11, firstTouch: 17, finishing: 19 } },
    { name: 'Leo Caruso', number: 7, position: Position.RW, attributes: { offTheBall: 18, acceleration: 16, dribbling: 16 } },
];

const baseAttributes: PlayerAttributes = {
    aggression: 12,
    anticipation: 12,
    bravery: 12,
    composure: 12,
    concentration: 12,
    decisions: 12,
    determination: 12,
    flair: 12,
    leadership: 12,
    offTheBall: 12,
    positioning: 12,
    teamwork: 12,
    vision: 12,
    workRate: 12,
    acceleration: 12,
    agility: 12,
    balance: 12,
    jumpingReach: 12,
    naturalFitness: 12,
    pace: 12,
    stamina: 12,
    strength: 12,
    corners: 12,
    crossing: 12,
    dribbling: 12,
    finishing: 12,
    firstTouch: 12,
    freeKickTaking: 12,
    heading: 12,
    longShots: 12,
    longThrows: 12,
    marking: 12,
    passing: 12,
    penaltyTaking: 12,
    tackling: 12,
    technique: 12,
    aerialReach: 12,
    commandOfArea: 12,
    communication: 12,
    eccentricity: 12,
    handling: 12,
    oneOnOnes: 12,
    reflexes: 12,
    rushingOut: 12,
    tendencyToPunch: 12,
    throwing: 12,
};

const restartTypes = ['throw_in', 'corner', 'goal_kick', 'free_kick', 'penalty'];
const restartAwardOutcomes = new Set(['touchline', 'goal_line', 'foul', 'penalty_foul', 'offside']);
const possessionEventTypes = new Set([
    'kickoff',
    'throw_in',
    'corner',
    'goal_kick',
    'free_kick',
    'penalty',
    'pass',
    'receive',
    'interception',
    'tackle',
    'recovery',
    'save',
    'goalkeeper_claim',
]);

export function createSimulation(
    seed = randomSeed(),
    tacticalChanges: ScheduledTacticalChange[] = [],
): Simulation {
    const homeTeam = createTeam(true, 'Asteria FC', homePlayers);
    const awayTeam = createTeam(false, 'Rookhaven Athletic', awayPlayers);
    const engine = new RealTimeEngine(homeTeam, awayTeam, {
        random: seededRandom(seed),
        homeTactics: homeStartingTactics,
        awayTactics: awayStartingTactics,
    });

    const changes = [...tacticalChanges].sort((first, second) => first.at - second.at);
    let nextChangeIndex = 0;

    engine.start();

    while (engine.state.period !== 'ended') {
        while (changes[nextChangeIndex]?.at <= engine.state.time) {
            const change = changes[nextChangeIndex];
            engine.applyTacticalChange(change.side, change.tactics, change.reason);
            nextChangeIndex += 1;
        }

        engine.tick();
    }

    const snapshots = engine.snapshots;

    return {
        engine,
        homeTeam,
        awayTeam,
        snapshots,
        events: engine.events,
        seed,
    };
}

export function reportFor(events: RealTimeMatchEvent[], snapshot: MatchSnapshot, snapshots: MatchSnapshot[] = []): SimulationReport {
    const elapsedEvents = events.filter((event) => event.time <= snapshot.time);
    const elapsedSnapshots = snapshots.filter((candidate) => candidate.time <= snapshot.time);
    const report = {
        home: emptyStats(),
        away: emptyStats(),
    };

    elapsedEvents.forEach((event) => {
        if (!event.teamSide) {
            return;
        }

        registerEvent(report[event.teamSide], event);
    });

    applySnapshotPossession(report, elapsedSnapshots);
    finalizeTeamStats(report.home);
    finalizeTeamStats(report.away);

    return {
        home: report.home,
        away: report.away,
        match: matchStats(elapsedEvents, elapsedSnapshots),
    };
}

export function eventsUntil(events: RealTimeMatchEvent[], snapshot: MatchSnapshot): RealTimeMatchEvent[] {
    return events.filter((event) => event.time <= snapshot.time);
}

export function squadStats(
    players: Player[],
    snapshot: MatchSnapshot,
    events: RealTimeMatchEvent[],
    side: TeamSide = 'home',
): SquadPlayerStats[] {
    return players.map((player) => {
        const currentPlayer = snapshot.players.find((candidate) => (
            candidate.teamSide === side
            && candidate.playerNumber === player.info.number
            && candidate.playerName === player.info.name
        ));
        const primaryEvents = events.filter((event) => samePlayer(event.player, player));
        const appeared = Boolean(currentPlayer)
            || primaryEvents.length > 0
            || events.some((event) => samePlayer(event.secondaryPlayer, player));
        const yellowCards = primaryEvents.filter((event) => event.type === 'yellow_card').length;
        const injuryEvent = [...primaryEvents].reverse().find((event) => event.type === 'injury');
        const injurySeverity = currentPlayer?.injurySeverity
            || injurySeverityFromEvent(injuryEvent);

        return {
            name: player.info.name,
            number: player.info.number,
            position: currentPlayer?.roleName || Position[player.position],
            onPitch: Boolean(currentPlayer),
            appeared,
            stamina: currentPlayer ? Math.round(currentPlayer.stamina) : null,
            passesAttempted: primaryEvents.filter((event) => event.type === 'pass').length,
            passesCompleted: events.filter((event) => (
                event.type === 'receive' && samePlayer(event.secondaryPlayer, player)
            )).length,
            defensiveActions: primaryEvents.filter((event) => (
                ['tackle', 'interception', 'save', 'goalkeeper_claim', 'blocked_shot'].includes(event.type)
            )).length,
            shots: primaryEvents.filter((event) => event.type === 'shot').length,
            goals: primaryEvents.filter((event) => event.type === 'goal').length,
            yellowCards: currentPlayer?.yellowCards ?? yellowCards,
            redCard: currentPlayer?.redCard
                || primaryEvents.some((event) => event.type === 'red_card'),
            injurySeverity,
        };
    });
}

export function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60);

    return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

function samePlayer(eventPlayer: Player | undefined, player: Player): boolean {
    return eventPlayer?.info.number === player.info.number
        && eventPlayer.info.name === player.info.name;
}

function injurySeverityFromEvent(event?: RealTimeMatchEvent): SquadPlayerStats['injurySeverity'] {
    if (event?.outcome && ['knock', 'minor', 'forced'].includes(event.outcome)) {
        return event.outcome as SquadPlayerStats['injurySeverity'];
    }

    return 'none';
}

export function formatScoreSheet(events: RealTimeMatchEvent[]): RealTimeMatchEvent[] {
    return events.filter((event) => event.type === 'goal');
}

function createTeam(
    home: boolean,
    name: string,
    playerDefinitions: DemoPlayerDefinition[],
): Team {
    const players = playerDefinitions.map((player, index) => new Player(
        {
            name: player.name,
            number: player.number,
        },
        {
            height: 178 + (index % 5) * 3,
            weight: 72 + (index % 4) * 4,
        },
        { ...attributesForPosition(player.position), ...player.attributes },
        player.position,
    ));

    return new Team(home, name, players);
}

function attributesForPosition(position: Position): PlayerAttributes {
    const attributes = { ...baseAttributes };

    if ([Position.LF, Position.CF, Position.RF, Position.ST, Position.LW, Position.RW].includes(position)) {
        attributes.finishing = 18;
        attributes.composure = 17;
        attributes.offTheBall = 16;
        attributes.pace = 15;
    }

    if ([Position.LCM, Position.CM, Position.RCM, Position.LM, Position.RM].includes(position)) {
        attributes.passing = 17;
        attributes.vision = 16;
        attributes.decisions = 16;
        attributes.stamina = 16;
    }

    if ([Position.LB, Position.LCB, Position.CB, Position.RCB, Position.RB].includes(position)) {
        attributes.tackling = 17;
        attributes.marking = 16;
        attributes.positioning = 16;
        attributes.strength = 15;
    }

    if (position === Position.GK) {
        attributes.handling = 17;
        attributes.reflexes = 17;
        attributes.oneOnOnes = 17;
        attributes.positioning = 16;
    }

    return attributes;
}

function registerEvent(stats: TeamStats, event: RealTimeMatchEvent): void {
    if (event.type === 'pass') {
        stats.passes += 1;
    }

    if (event.type === 'receive') {
        stats.completedPasses += 1;
    }

    if (event.type === 'shot') {
        stats.shots += 1;
    }

    if (event.type === 'goal' || event.type === 'save') {
        stats.shotsOnGoal += 1;
    }

    if (event.type === 'tackle') {
        stats.tackles += 1;
    }

    if (event.type === 'foul') {
        stats.fouls += 1;
    }

    if (event.type === 'offside') {
        stats.offsides += 1;
    }

    if (event.type === 'yellow_card') {
        stats.yellowCards += 1;
    }

    if (event.type === 'red_card') {
        stats.redCards += 1;
    }
}

function emptyStats(): TeamStats {
    return {
        possession: 0,
        passes: 0,
        completedPasses: 0,
        passCompletion: 0,
        shots: 0,
        shotsOnGoal: 0,
        tackles: 0,
        fouls: 0,
        offsides: 0,
        yellowCards: 0,
        redCards: 0,
    };
}

function applySnapshotPossession(report: { home: TeamStats, away: TeamStats }, snapshots: MatchSnapshot[]): void {
    let homeOwned = 0;
    let awayOwned = 0;

    snapshots.forEach((snapshot) => {
        const owner = snapshot.players.find((player) => player.id === snapshot.ball.ownerId);

        if (owner?.teamSide === 'home') {
            homeOwned += 1;
        }

        if (owner?.teamSide === 'away') {
            awayOwned += 1;
        }
    });

    const totalOwned = homeOwned + awayOwned;

    report.home.possession = totalOwned ? homeOwned / totalOwned : 0;
    report.away.possession = totalOwned ? awayOwned / totalOwned : 0;
}

function finalizeTeamStats(stats: TeamStats): void {
    stats.passCompletion = stats.passes ? stats.completedPasses / stats.passes : 0;
}

function matchStats(events: RealTimeMatchEvent[], snapshots: MatchSnapshot[]): MatchStats {
    const possessions = possessionsFromEvents(events);
    const looseSnapshots = snapshots.filter((snapshot) => !snapshot.ball.ownerId);

    return {
        averagePossessionPasses: average(possessions.map((possession) => possession.passes)),
        longestPossession: Math.max(0, ...possessions.map((possession) => possession.passes)),
        looseBallShare: ratio(looseSnapshots.length, snapshots.length),
        ballOwnedShare: ratio(snapshots.length - looseSnapshots.length, snapshots.length),
        restarts: restartStats(events),
        passRoutes: countBy(events.filter((event) => event.type === 'pass'), (event) => event.outcome || 'open play'),
        shotRoutes: countBy(events.filter((event) => event.type === 'shot'), (event) => event.outcome || 'open play'),
        averageChanceQuality: average(events
            .filter((event) => event.type === 'shot')
            .map((event) => event.chanceQuality || 0)
            .filter((quality) => quality > 0)),
        finalThirdEntries: possessionEntryTotal(events, 'finalThirdEntries'),
        wideEntries: possessionEntryTotal(events, 'wideEntries'),
        boxEntries: possessionEntryTotal(events, 'boxEntries'),
        crosses: routeCompletion(events, 'cross'),
        cutbacks: routeCompletion(events, 'cutback'),
        throughBalls: routeCompletion(events, 'through_ball'),
        switches: routeCompletion(events, 'switch_of_play'),
    };
}

function countBy(events: RealTimeMatchEvent[], keyForEvent: (event: RealTimeMatchEvent) => string): Record<string, number> {
    return events.reduce<Record<string, number>>((counts, event) => {
        const key = keyForEvent(event);

        counts[key] = (counts[key] || 0) + 1;

        return counts;
    }, {});
}

function possessionEntryTotal(
    events: RealTimeMatchEvent[],
    key: 'finalThirdEntries' | 'wideEntries' | 'boxEntries',
): number {
    const possessions = new Map<number, number>();

    events.forEach((event) => {
        possessions.set(event.possession.id, Math.max(possessions.get(event.possession.id) || 0, event.possession[key]));
    });

    return [...possessions.values()].reduce((total, value) => total + value, 0);
}

function routeCompletion(events: RealTimeMatchEvent[], route: string): RouteCompletion {
    return {
        attempted: events.filter((event) => event.type === 'pass' && normalizedPassRoute(event.outcome) === route).length,
        completed: events.filter((event) => event.type === 'receive' && event.possession.lastSuccessfulPassRoute === route).length,
    };
}

function normalizedPassRoute(route: string | undefined): string | undefined {
    return route?.replace(/_inaccurate$/, '');
}

function possessionsFromEvents(events: RealTimeMatchEvent[]): { side: TeamSide, passes: number }[] {
    const possessions: { side: TeamSide, passes: number }[] = [];
    let active: { side: TeamSide, passes: number } | null = null;

    events.forEach((event) => {
        if (!event.teamSide || !possessionEventTypes.has(event.type)) {
            return;
        }

        if (!active || active.side !== event.teamSide) {
            if (active) {
                possessions.push(active);
            }

            active = {
                side: event.teamSide,
                passes: 0,
            };
        }

        if (event.type === 'pass') {
            active.passes += 1;
        }
    });

    if (active) {
        possessions.push(active);
    }

    return possessions;
}

function restartStats(events: RealTimeMatchEvent[]): Record<string, RestartStats> {
    const stats = Object.fromEntries(restartTypes.map((type) => [
        type,
        { awards: 0, executions: 0 },
    ])) as Record<string, RestartStats>;

    events.forEach((event) => {
        if (!restartTypes.includes(event.type)) {
            return;
        }

        if (restartAwardOutcomes.has(event.outcome || '')) {
            stats[event.type].awards += 1;

            return;
        }

        stats[event.type].executions += 1;
    });

    return stats;
}

function average(values: number[]): number {
    if (!values.length) {
        return 0;
    }

    return values.reduce((total, value) => total + value, 0) / values.length;
}

function ratio(value: number, total: number): number {
    return total ? value / total : 0;
}

function randomSeed(): number {
    return Math.floor(Math.random() * 2147483646) + 1;
}

function seededRandom(seed: number): () => number {
    let value = seed;

    return () => {
        value = (value * 16807) % 2147483647;

        return (value - 1) / 2147483646;
    };
}
