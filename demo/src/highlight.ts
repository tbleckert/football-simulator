import type { MatchSnapshot, RealTimeMatchEvent } from '$simulator/RealTimeEngine.ts';

export interface GoalHighlight {
    goal: RealTimeMatchEvent;
    index: number;
    elapsed: number;
    resume: boolean;
}

export const celebrationSeconds = 2.4;
// Keep automatic highlights short. Use only the last 5.25 seconds before the
// goal, since the engine's full replayWindow also includes the next kickoff.
const buildupSeconds = 4;
const slowMotionSeconds = 1.25;
const buildupSpeed = 2;
const slowMotionSpeed = 0.5;
const replaySeconds = buildupSeconds / buildupSpeed + slowMotionSeconds / slowMotionSpeed;
export const highlightSeconds = celebrationSeconds + replaySeconds + 0.8;

export function nextGoal(snapshots: MatchSnapshot[], from: number, to: number): GoalHighlight | null {
    for (let index = from + 1; index <= to; index++) {
        const goal = snapshots[index].events.find((event) => event.type === 'goal');

        if (goal) {
            return { goal, index, elapsed: 0, resume: true };
        }
    }

    return null;
}

export function highlightFrame(highlight: GoalHighlight, snapshots: MatchSnapshot[], tickSeconds: number) {
    const { goal, index, elapsed } = highlight;
    const replayTime = elapsed - celebrationSeconds;
    const celebrating = replayTime < 0;
    const slow = replayTime >= buildupSeconds / buildupSpeed;
    const remaining = slow
        ? (replaySeconds - replayTime) * slowMotionSpeed
        : buildupSeconds + slowMotionSeconds - replayTime * buildupSpeed;
    const final = celebrating || remaining <= 0;
    const frameIndex = final ? index - 1 : Math.max(0, index - Math.ceil(remaining / tickSeconds));
    const frame = snapshots[frameIndex];

    // The scoring tick already shows kickoff. Hold the last attacking positions
    // and finish the ball's path using the goal event recorded before the reset.
    // Penalty events only record the spot, so illustrate a central finish.
    const finish = goal.outcome === 'penalty_goal'
        ? { x: goal.position.x < 52.5 ? 0 : 105, y: 34 }
        : goal.position;

    return {
        phase: celebrating ? 'celebration' : 'replay',
        snapshot: final ? {
            ...frame,
            ball: { ...frame.ball, ...finish, ownerId: null },
        } : frame,
        previous: snapshots[frameIndex - 1],
        speed: slow ? slowMotionSpeed : buildupSpeed,
        final,
        progress: Math.max(0, replayTime) / (highlightSeconds - celebrationSeconds),
    };
}
