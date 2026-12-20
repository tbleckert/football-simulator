# Football simulator

A football (soccer) simulator written in Typescript.

[Open the live match simulation](https://tbleckert.github.io/football-simulator/)

## Documentation

- [Documentation overview](docs/README.md)
- [Web/text football manager integration guide](docs/web-manager-integration.md)
- [API reference](docs/api-reference.md)
- [Usage examples](docs/examples.md)

## Real-time engine

`RealTimeEngine` is an agent-based simulation loop that advances the match in 0.25 second slices by default. Each slice updates tactical target positions, decides player intents, resolves a ball action, moves players and the ball, then detects match events.

```ts
import { RealTimeEngine } from '@bleckert/football-simulator';

const engine = new RealTimeEngine(homeTeam, awayTeam, {
  homeTactics: {
    formation: '4-4-2',
    style: 'high_press',
    press: 60,
    width: 55,
    tempo: 65,
    mentality: 'attacking',
    defensiveLine: 70,
    compactness: 48,
    focus: 'wide',
  },
});

const snapshots = engine.simulate();
```

Calling `simulate()` without a target runs through both halves and their added time, ending on the `full_time` snapshot. Passing a time below regulation instead advances to that absolute match-clock time so a caller can pause for live decisions.

Snapshots include match time, score, ball position and velocity, all 22 player positions, stamina, tactical targets, current intents, and events from that slice. The event stream includes passes, receptions, interceptions, tackles, offsides, shots, fouls, saves, misses, goals, kickoffs, half time, and full time.

Tactical presets (`balanced`, `possession`, `direct`, `counter`, `low_block`, and `high_press`) provide readable defaults for press, width, tempo, defensive line, compactness, mentality, and attacking focus. Individual values can still be overridden per team.

`RealTimeReporter` turns the completed simulation into a match story with tactical pattern, chance creation, pressing, player impact, manager impact, and turning-point sections.

`SeasonSimulator` runs a fixture list on top of `RealTimeEngine` and returns the table, top player outputs, tactical style aggregates, and league-level plausibility metrics.

## Node.js support

The published library supports Node 22 from 22.12 onward, Node 24 and Node 26.

For strict TypeScript projects, install the Node types for your Node version
(for example, `npm install --save-dev @types/node@26`). The library declarations
use Node’s `EventEmitter` type. If your `tsconfig.json` sets `compilerOptions.types`,
include `"node"` in that list.

Use Node 26 and npm to develop the simulator and demo.

## Development

Run `nvm use` if you use nvm, then `npm ci` and `npm run demo`.
Open the demo at `http://localhost:5173`.

- `npm run lint` checks source and tests with Oxlint. Warnings fail the check.
- `npm test` type-checks the library, tests and Svelte demo, then runs the pitch geometry, real-time, calibration and season suites.
- `npm run demo:check` checks the demo alone.
- `npm run demo:build` builds the demo in `dist-demo`.
- `npm run build` builds the library and bundled type declarations in `dist`.
- `npm run pack:check` previews the contents of the npm package.

CI runs these checks on pull requests and pushes to master. It builds the library through
`npm pack` and installs the same tarball on every supported Node line before deploying the demo.
