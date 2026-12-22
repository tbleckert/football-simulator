import assert from 'assert';
import Player, { type PlayerAttributes } from '../Player';
import RealTimeEngine from '../RealTimeEngine';
import type { ActiveBallAction, RealTimeMatchEvent, SimulatedPlayer } from '../RealTimeEngine';
import Team from '../Team';
import { Position } from '../enums/Position';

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

const positions = [
    Position.GK,
    Position.LB,
    Position.LCB,
    Position.RCB,
    Position.RB,
    Position.LM,
    Position.LCM,
    Position.RCM,
    Position.RM,
    Position.LF,
    Position.RF,
];

const engine = new RealTimeEngine(createTeam(true, 'Calibration Home'), createTeam(false, 'Calibration Away'), {
    random: seededRandom(20260505),
});
const internals = engineInternals(engine);
const elitePasser = player(engine, 'home', Position.RCM);
const poorPasser = player(engine, 'home', Position.LCM);
const eliteFinisher = player(engine, 'home', Position.RF);
const poorFinisher = player(engine, 'home', Position.LF);
const eliteDefender = player(engine, 'away', Position.LCB);
const poorDefender = player(engine, 'away', Position.RCB);
const fastWinger = player(engine, 'home', Position.RM);
const slowWinger = player(engine, 'home', Position.LM);

Object.assign(elitePasser.attributes, {
    passing: 20,
    technique: 20,
    decisions: 20,
});
Object.assign(poorPasser.attributes, {
    passing: 5,
    technique: 5,
    decisions: 5,
});
Object.assign(eliteFinisher.attributes, {
    finishing: 20,
    longShots: 18,
    technique: 20,
    composure: 20,
});
Object.assign(poorFinisher.attributes, {
    finishing: 5,
    longShots: 5,
    technique: 5,
    composure: 5,
});
Object.assign(eliteDefender.attributes, {
    anticipation: 20,
    positioning: 20,
    tackling: 20,
});
Object.assign(poorDefender.attributes, {
    anticipation: 5,
    positioning: 5,
    tackling: 5,
});
Object.assign(fastWinger.attributes, {
    pace: 20,
    acceleration: 20,
});
Object.assign(slowWinger.attributes, {
    pace: 5,
    acceleration: 5,
});

const passQualityGap = internals.passQuality(elitePasser, 22, 0.15) - internals.passQuality(poorPasser, 22, 0.15);
const shotQualityGap = internals.shotQuality(eliteFinisher, 15, 'central_combination') - internals.shotQuality(poorFinisher, 15, 'central_combination');
const interceptionAction: ActiveBallAction = {
    type: 'pass',
    from: elitePasser,
    teamSide: 'home',
    target: {
        x: poorPasser.x,
        y: poorPasser.y,
    },
    targetPlayer: poorPasser,
    inaccurate: false,
    quality: 0.72,
};
const interceptionGap = internals.interceptionChance(eliteDefender, interceptionAction) - internals.interceptionChance(poorDefender, interceptionAction);
const fastSpeed = internals.playerSpeed(fastWinger);
const slowSpeed = internals.playerSpeed(slowWinger);

fastWinger.stamina = 42;
const tiredSpeed = internals.playerSpeed(fastWinger);

assert.ok(passQualityGap > 0.15, 'elite passing attributes should create a materially better pass quality');
assert.ok(shotQualityGap > 0.15, 'elite finishing attributes should create a materially better shot quality');
assert.ok(interceptionGap > 0.15, 'elite defensive reading should create a materially better interception chance');
assert.ok(fastSpeed > slowSpeed + 2, 'pace and acceleration should create visibly faster players');
assert.ok(tiredSpeed < fastSpeed * 0.75, 'fatigue should reduce physical execution');

assert.equal(passingChoice(6), 'lateral_support');
assert.equal(passingChoice(19), 'line_breaking_pass');
assert.equal(passingChoice(19, true), 'lateral_support', 'a defender in the lane should change the pass');
assert.equal(finishingChoice(88, 34), 'shoot', 'take a clear chance with a trailing marker');
assert.notEqual(finishingChoice(102, 34), 'shoot', 'a defender between the ball and goal screens the shot');
assert.notEqual(finishingChoice(88, 44), 'shoot', 'a narrow angle should not trigger the early finish');

const shield = decisionMatch(0.99);
const carrier = player(shield, 'home', Position.LCM);
Object.assign(player(shield, 'away', Position.LCB), { x: 49.5, y: 35.2 });
shield.tick();
assert.equal(shield.state.ball.owner, carrier);
assert.ok(shield.state.ball.y < carrier.y, 'a carrier should protect the ball on the side away from the marker');

// A marker in body contact can challenge even when the ball is on the far foot.
for (const x of [50, 95]) {
    for (const alongside of [false, true]) {
        assert.ok(shieldContest(x, alongside, 20, 0.02), 'even the strongest carrier can lose the ball');
        assert.ok(shieldContest(x, alongside, 1, 0.04), 'a weak shield can be beaten');
        assert.ok(!shieldContest(x, alongside, 20, 0.04), 'strength and balance help retain possession');
        shieldContest(x, alongside, 12, 0.12, alongside);
    }
}

const support = decisionMatch(0.99);
const passer = player(support, 'home', Position.LCM);
const teammate = player(support, 'home', Position.RCM);
Object.assign(teammate, { x: 44, y: 43, target: { x: 45, y: 42 } });
const openTarget = engineInternals(support).supportTarget(teammate, passer);
Object.assign(player(support, 'away', Position.RCM), { x: 50, y: 41 });
const outlet = engineInternals(support).supportTarget(teammate, passer);
assert.equal(openTarget.x, passer.x);
assert.ok(outlet.x < passer.x && outlet.y > passer.y, 'offer a diagonal outlet behind a screened passer');

assert.equal(forwardMovement(6), 'drift_wide');
assert.equal(forwardMovement(19), 'make_forward_run');
assert.equal(defensiveMovement(Position.LCB, 6), 'track_runner');
assert.equal(defensiveMovement(Position.LCB, 19), 'press');
assert.equal(defensiveMovement(Position.GK, 6), 'hold_shape');
assert.equal(defensiveMovement(Position.GK, 19), 'press');

console.log({
    passQualityGap: round(passQualityGap),
    shotQualityGap: round(shotQualityGap),
    interceptionGap: round(interceptionGap),
    fastSpeed: round(fastSpeed),
    tiredSpeed: round(tiredSpeed),
});

function shieldContest(x: number, alongside: boolean, rating: number, roll: number, commits = true): boolean {
    const match = decisionMatch(roll);
    const owner = player(match, 'home', Position.LCM);
    const marker = player(match, 'away', Position.LCB);
    owner.x = x;
    Object.assign(owner.attributes, { strength: rating, balance: rating });
    Object.assign(marker, alongside ? { x, y: 34.93 } : { x: x - 0.93, y: 34 });
    const actions = engineInternals(match);
    Object.assign(match.state.ball, actions.controlledTouch(owner));
    assert.ok(Math.hypot(marker.x - match.state.ball.x, marker.y - match.state.ball.y) > 1.4);
    const events = actions.detectTackleOrFoul(owner);
    assert.equal(events.some((event) => event.type === 'challenge'), commits);
    return match.state.ball.owner === marker;
}

function finishingChoice(markerX: number, y: number) {
    const match = decisionMatch(0.035);
    const owner = player(match, 'home', Position.LCM);
    Object.assign(owner, { x: 95, y });
    Object.assign(match.state.ball, { x: 95.5, y });
    Object.assign(player(match, 'away', Position.LCB), { x: markerX, y });
    match.tick();

    return owner.currentIntent.type;
}

function passingChoice(vision: number, marked = false) {
    const match = decisionMatch();
    const passer = player(match, 'home', Position.LCM);
    passer.attributes.vision = vision;
    if (marked) {
        Object.assign(player(match, 'away', Position.RCB), { x: 57, y: 34 });
    }
    Object.assign(player(match, 'home', Position.RCM), { x: 50, y: 44 });
    Object.assign(player(match, 'home', Position.LF), { x: 65, y: 34 });
    Object.assign(player(match, 'away', Position.LCB), { x: 75, y: 34 });
    Object.assign(player(match, 'away', Position.RCM), { x: 50, y: 56 });
    match.tick();

    return match.state.activeBallAction?.route;
}

function forwardMovement(offTheBall: number) {
    const match = decisionMatch();
    const forward = player(match, 'home', Position.LF);
    forward.attributes.offTheBall = offTheBall;
    player(match, 'home', Position.LCM).actionCooldown = 1;
    Object.assign(forward, { x: 61, y: 34 });
    match.tick();

    return forward.currentIntent.type;
}

function defensiveMovement(role: Position.GK | Position.LCB, rating: number) {
    const match = decisionMatch();
    const defender = player(match, 'away', role);
    const carrier = player(match, 'home', Position.LCM);
    const x = role === Position.GK ? 98 : 67;
    defender.attributes[role === Position.GK ? 'rushingOut' : 'aggression'] = rating;
    Object.assign(defender, { x, y: 34 });
    carrier.x = x - 17;
    carrier.actionCooldown = 1;
    match.state.ball.x = carrier.x;
    match.tick();

    return defender.currentIntent.type;
}

function decisionMatch(roll = 0): RealTimeEngine {
    const match = new RealTimeEngine(createTeam(true, 'Home'), createTeam(false, 'Away'), { random: () => roll });
    match.start();
    // Keep everyone outside the passing options and pressing range until placed in the scenario.
    for (const candidate of match.state.players) {
        candidate.x = candidate.side === 'home' ? 10 : 95;
        candidate.y = 5;
    }
    const owner = player(match, 'home', Position.LCM);
    Object.assign(owner, { x: 50, y: 34, actionCooldown: 0 });
    Object.assign(match.state.ball, { x: owner.x, y: owner.y, owner });

    return match;
}

function engineInternals(engine: RealTimeEngine): {
    controlledTouch: (owner: SimulatedPlayer) => { x: number, y: number };
    detectTackleOrFoul: (owner: SimulatedPlayer) => RealTimeMatchEvent[];
    supportTarget: (player: SimulatedPlayer, owner: SimulatedPlayer) => { x: number, y: number };
    interceptionChance: (player: RealTimeEngine['state']['players'][number], action: ActiveBallAction) => number;
    passQuality: (player: RealTimeEngine['state']['players'][number], passDistance: number, pressure: number) => number;
    playerSpeed: (player: RealTimeEngine['state']['players'][number]) => number;
    shotQuality: (player: RealTimeEngine['state']['players'][number], distanceToGoal: number, route: string) => number;
} {
    return engine as unknown as {
        controlledTouch: (owner: SimulatedPlayer) => { x: number, y: number };
        detectTackleOrFoul: (owner: SimulatedPlayer) => RealTimeMatchEvent[];
        supportTarget: (player: SimulatedPlayer, owner: SimulatedPlayer) => { x: number, y: number };
        interceptionChance: (player: RealTimeEngine['state']['players'][number], action: ActiveBallAction) => number;
        passQuality: (player: RealTimeEngine['state']['players'][number], passDistance: number, pressure: number) => number;
        playerSpeed: (player: RealTimeEngine['state']['players'][number]) => number;
        shotQuality: (player: RealTimeEngine['state']['players'][number], distanceToGoal: number, route: string) => number;
    };
}

function player(engine: RealTimeEngine, side: 'home' | 'away', role: Position): RealTimeEngine['state']['players'][number] {
    const found = engine.state.players.find((candidate) => candidate.side === side && candidate.role === role);

    assert.ok(found, `missing ${side} ${Position[role]} calibration player`);

    if (!found) {
        throw new Error(`Missing ${side} ${Position[role]} calibration player`);
    }

    return found;
}

function createTeam(home: boolean, name: string): Team {
    return new Team(home, name, positions.map((position, index) => new Player(
        {
            name: `${name} ${Position[position]}`,
            number: index + 1,
        },
        {
            height: 180,
            weight: 75,
        },
        { ...baseAttributes },
        position,
    )));
}

function seededRandom(seed: number): () => number {
    let value = seed;

    return () => {
        value = (value * 16807) % 2147483647;

        return (value - 1) / 2147483646;
    };
}

function round(value: number): number {
    return Math.round(value * 1000) / 1000;
}
