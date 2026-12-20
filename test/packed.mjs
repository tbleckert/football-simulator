import assert from 'node:assert/strict';
import { accessSync } from 'node:fs';
import { Player, Position, RealTimeEngine, Team } from '@bleckert/football-simulator';

accessSync(new URL('./index.d.ts', import.meta.resolve('@bleckert/football-simulator')));

const positions = [
    Position.GK, Position.LB, Position.LCB, Position.RCB, Position.RB,
    Position.LM, Position.LCM, Position.RCM, Position.RM, Position.LF, Position.RF,
];

const attributes = Object.fromEntries([
    'aggression', 'anticipation', 'bravery', 'composure', 'concentration', 'decisions',
    'determination', 'flair', 'leadership', 'offTheBall', 'positioning', 'teamwork', 'vision',
    'workRate', 'acceleration', 'agility', 'balance', 'jumpingReach', 'naturalFitness', 'pace',
    'stamina', 'strength', 'corners', 'crossing', 'dribbling', 'finishing', 'firstTouch',
    'freeKickTaking', 'heading', 'longShots', 'longThrows', 'marking', 'passing', 'penaltyTaking',
    'tackling', 'technique', 'aerialReach', 'commandOfArea', 'communication', 'eccentricity',
    'handling', 'oneOnOnes', 'reflexes', 'rushingOut', 'tendencyToPunch', 'throwing',
].map(name => [name, 12]));

function createTeam(home, name) {
    const players = positions.map((position, index) => new Player(
        { name: Position[position], number: index + 1 },
        { height: 180, weight: 75 },
        { ...attributes },
        position,
    ));

    return new Team(home, name, players);
}

const match = new RealTimeEngine(createTeam(true, 'Home'), createTeam(false, 'Away'));
const kickoff = match.start();
assert.equal(kickoff.players.length, 22);
assert.ok(kickoff.events.some(event => event.type === 'kickoff'));
const { snapshot } = match.tick();
assert.equal(snapshot.time, 0.25);
assert.ok(snapshot.players.every(player => Number.isFinite(player.x) && Number.isFinite(player.y)));
console.log('Packed library started a 22-player match on', process.version);
