/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const CRICKET_SHOTS = [
  { name: 'Edge', range: [0.7, 1.2], weight: 0.1 },
  { name: 'Ground Shot', range: [1.2, 3.0], weight: 0.4 },
  { name: 'Lofted Shot', range: [3.0, 6.0], weight: 0.3 },
  { name: 'Six', range: [6.0, 15.0], weight: 0.15 },
  { name: 'Super Six', range: [15.0, 50.0], weight: 0.05 },
];

export const INITIAL_BALANCE = 1000;
export const ROUND_COOLDOWN = 5000; // 5 seconds between rounds
export const TICK_RATE = 100; // 100ms updates
export const MULTIPLIER_GROWTH_RATE = 0.05; // Base growth per tick
