/**
 * Core types for the Mars Rover Mission Control engine
 */

export type Direction = 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';

export type MissionStatus = 
  | 'IDLE'
  | 'IN_PROGRESS'
  | 'MISSION_COMPLETE'
  | 'MISSION_FAILED';

export interface Position {
  x: number;
  y: number;
}

export interface GridSize {
  width: number;
  height: number;
}

export interface RoverState {
  position: Position;
  direction: Direction;
  battery: number;
  status: MissionStatus;
  samplesCollected: number;
  commandsExecuted: number;
  distanceTraveled: number;
}

export interface GridCell {
  position: Position;
  hasObstacle: boolean;
  hasSample: boolean;
  isTarget: boolean;
  isVisited: boolean;
}

export interface GridState {
  size: GridSize;
  cells: GridCell[][];
  rover: Position;
  obstacles: Position[];
  samples: Position[];
  target: Position;
}

export interface CommandResult {
  success: boolean;
  error?: string;
  state: RoverState;
}

export interface ScanResults {
  north: boolean;
  east: boolean;
  south: boolean;
  west: boolean;
}

export interface MissionStats {
  commandsExecuted: number;
  distanceTraveled: number;
  samplesCollected: number;
  batteryUsed: number;
  timeElapsed: number;
}

export interface EngineConfig {
  gridSize?: GridSize;
  startPosition?: Position;
  startDirection?: Direction;
  obstacles?: Position[];
  samples?: Position[];
  targetPosition?: Position;
  initialBattery?: number;
}

export type RoverEvent =
  | { type: 'POSITION_CHANGED'; position: Position; direction: Direction }
  | { type: 'BATTERY_CHANGED'; battery: number }
  | { type: 'OBSTACLE_HIT'; position: Position }
  | { type: 'EDGE_DETECTED'; position: Position }
  | { type: 'SAMPLE_COLLECTED'; sampleId: string; position: Position }
  | { type: 'MISSION_FAILED'; reason: string }
  | { type: 'MISSION_COMPLETE'; stats: MissionStats }
  | { type: 'SCAN_COMPLETE'; results: ScanResults }
  | { type: 'COMMAND_EXECUTED'; command: string; success: boolean }
  | { type: 'RECHARGE_STARTED' }
  | { type: 'RECHARGE_COMPLETE'; battery: number };

export type EventCallback = (event: RoverEvent) => void;
