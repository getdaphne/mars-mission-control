import type {
  Position,
  Direction,
  RoverState,
  GridState,
  CommandResult,
  ScanResults,
  EngineConfig,
  RoverEvent,
  EventCallback,
  MissionStatus,
  GridCell,
} from './types';

export class MarsRoverEngine {
  private state: RoverState;
  private grid: GridState;
  private listeners: Map<string, Set<EventCallback>>;
  private rechargeCount: number = 0;
  private startTime: number = Date.now();

  constructor(config: EngineConfig = {}) {
    this.listeners = new Map();
    const gridSize = config.gridSize || { width: 10, height: 10 };
    
    this.state = {
      position: config.startPosition || { x: 0, y: 0 },
      direction: config.startDirection || 'NORTH',
      battery: config.initialBattery || 100,
      status: 'IDLE',
      samplesCollected: 0,
      commandsExecuted: 0,
      distanceTraveled: 0,
    };

    const obstacles = config.obstacles || this.generateRandomObstacles(gridSize);
    const samples = config.samples || this.generateRandomSamples(gridSize);
    const target = config.targetPosition || { x: gridSize.width - 1, y: gridSize.height - 1 };

    this.grid = {
      size: gridSize,
      cells: this.initializeGrid(gridSize, obstacles, samples, target),
      rover: this.state.position,
      obstacles,
      samples,
      target,
    };
  }

  private initializeGrid(
    size: { width: number; height: number },
    obstacles: Position[],
    samples: Position[],
    target: Position
  ): GridCell[][] {
    const cells: GridCell[][] = [];
    for (let y = 0; y < size.height; y++) {
      cells[y] = [];
      for (let x = 0; x < size.width; x++) {
        cells[y][x] = {
          position: { x, y },
          hasObstacle: obstacles.some(o => o.x === x && o.y === y),
          hasSample: samples.some(s => s.x === x && s.y === y),
          isTarget: target.x === x && target.y === y,
          isVisited: x === 0 && y === 0,
        };
      }
    }
    return cells;
  }

  private generateRandomObstacles(size: { width: number; height: number }): Position[] {
    const obstacles: Position[] = [];
    const count = Math.floor((size.width * size.height) * 0.15);
    while (obstacles.length < count) {
      const pos = {
        x: Math.floor(Math.random() * size.width),
        y: Math.floor(Math.random() * size.height),
      };
      if ((pos.x !== 0 || pos.y !== 0) && !obstacles.some(o => o.x === pos.x && o.y === pos.y)) {
        obstacles.push(pos);
      }
    }
    return obstacles;
  }

  private generateRandomSamples(size: { width: number; height: number }): Position[] {
    const samples: Position[] = [];
    const count = 3;
    while (samples.length < count) {
      const pos = {
        x: Math.floor(Math.random() * size.width),
        y: Math.floor(Math.random() * size.height),
      };
      if ((pos.x !== 0 || pos.y !== 0) && !samples.some(s => s.x === pos.x && s.y === pos.y)) {
        samples.push(pos);
      }
    }
    return samples;
  }

  private emit(event: RoverEvent): void {
    const listeners = this.listeners.get(event.type);
    if (listeners) {
      listeners.forEach(callback => callback(event));
    }
  }

  private useBattery(amount: number): boolean {
    if (this.state.battery < amount) {
      return false;
    }
    this.state.battery = Math.max(0, this.state.battery - amount);
    this.emit({ type: 'BATTERY_CHANGED', battery: this.state.battery });
    return true;
  }

  private getNextPosition(): Position {
    const { position, direction } = this.state;
    const deltas = {
      NORTH: { x: 0, y: 1 },
      SOUTH: { x: 0, y: -1 },
      EAST: { x: 1, y: 0 },
      WEST: { x: -1, y: 0 },
    };
    const delta = deltas[direction];
    return { x: position.x + delta.x, y: position.y + delta.y };
  }

  private isValidPosition(pos: Position): boolean {
    return pos.x >= 0 && pos.x < this.grid.size.width &&
           pos.y >= 0 && pos.y < this.grid.size.height;
  }

  private hasObstacle(pos: Position): boolean {
    return this.grid.obstacles.some(o => o.x === pos.x && o.y === pos.y);
  }

  public move(): CommandResult {
    if (this.state.status === 'MISSION_FAILED' || this.state.status === 'MISSION_COMPLETE') {
      return { success: false, error: 'Mission already ended', state: this.state };
    }

    if (!this.useBattery(5)) {
      this.state.status = 'MISSION_FAILED';
      this.emit({ type: 'MISSION_FAILED', reason: 'Battery depleted' });
      return { success: false, error: 'Insufficient battery', state: this.state };
    }

    const nextPos = this.getNextPosition();

    if (!this.isValidPosition(nextPos)) {
      this.state.status = 'MISSION_FAILED';
      this.emit({ type: 'EDGE_DETECTED', position: nextPos });
      this.emit({ type: 'MISSION_FAILED', reason: 'Fell off grid edge' });
      return { success: false, error: 'Cannot move off grid', state: this.state };
    }

    if (this.hasObstacle(nextPos)) {
      this.emit({ type: 'OBSTACLE_HIT', position: nextPos });
      return { success: false, error: 'Obstacle blocking path', state: this.state };
    }

    this.state.position = nextPos;
    this.state.distanceTraveled++;
    this.state.commandsExecuted++;
    this.state.status = 'IN_PROGRESS';
    this.grid.cells[nextPos.y][nextPos.x].isVisited = true;
    this.grid.rover = nextPos;

    const sampleIndex = this.grid.samples.findIndex(s => s.x === nextPos.x && s.y === nextPos.y);
    if (sampleIndex !== -1) {
      this.state.samplesCollected++;
      this.grid.cells[nextPos.y][nextPos.x].hasSample = false;
      this.grid.samples.splice(sampleIndex, 1);
      this.emit({ type: 'SAMPLE_COLLECTED', sampleId: `sample-${sampleIndex}`, position: nextPos });
    }

    this.emit({ type: 'POSITION_CHANGED', position: nextPos, direction: this.state.direction });
    this.emit({ type: 'COMMAND_EXECUTED', command: 'MOVE', success: true });

    if (nextPos.x === this.grid.target.x && nextPos.y === this.grid.target.y) {
      this.state.status = 'MISSION_COMPLETE';
      this.emit({ type: 'MISSION_COMPLETE', stats: this.getMissionStats() });
    }

    return { success: true, state: this.state };
  }

  public turnLeft(): CommandResult {
    if (this.state.status === 'MISSION_FAILED' || this.state.status === 'MISSION_COMPLETE') {
      return { success: false, error: 'Mission already ended', state: this.state };
    }

    if (!this.useBattery(2)) {
      this.state.status = 'MISSION_FAILED';
      this.emit({ type: 'MISSION_FAILED', reason: 'Battery depleted' });
      return { success: false, error: 'Insufficient battery', state: this.state };
    }

    const directions: Direction[] = ['NORTH', 'WEST', 'SOUTH', 'EAST'];
    const currentIndex = directions.indexOf(this.state.direction);
    this.state.direction = directions[(currentIndex + 1) % 4];
    this.state.commandsExecuted++;
    this.state.status = 'IN_PROGRESS';

    this.emit({ type: 'POSITION_CHANGED', position: this.state.position, direction: this.state.direction });
    this.emit({ type: 'COMMAND_EXECUTED', command: 'TURN_LEFT', success: true });

    return { success: true, state: this.state };
  }

  public turnRight(): CommandResult {
    if (this.state.status === 'MISSION_FAILED' || this.state.status === 'MISSION_COMPLETE') {
      return { success: false, error: 'Mission already ended', state: this.state };
    }

    if (!this.useBattery(2)) {
      this.state.status = 'MISSION_FAILED';
      this.emit({ type: 'MISSION_FAILED', reason: 'Battery depleted' });
      return { success: false, error: 'Insufficient battery', state: this.state };
    }

    const directions: Direction[] = ['NORTH', 'EAST', 'SOUTH', 'WEST'];
    const currentIndex = directions.indexOf(this.state.direction);
    this.state.direction = directions[(currentIndex + 1) % 4];
    this.state.commandsExecuted++;
    this.state.status = 'IN_PROGRESS';

    this.emit({ type: 'POSITION_CHANGED', position: this.state.position, direction: this.state.direction });
    this.emit({ type: 'COMMAND_EXECUTED', command: 'TURN_RIGHT', success: true });

    return { success: true, state: this.state };
  }

  public scan(): ScanResults {
    if (!this.useBattery(3)) {
      return { north: false, east: false, south: false, west: false };
    }

    const { position } = this.state;
    const results: ScanResults = {
      north: this.hasObstacle({ x: position.x, y: position.y + 1 }),
      east: this.hasObstacle({ x: position.x + 1, y: position.y }),
      south: this.hasObstacle({ x: position.x, y: position.y - 1 }),
      west: this.hasObstacle({ x: position.x - 1, y: position.y }),
    };

    this.state.commandsExecuted++;
    this.emit({ type: 'SCAN_COMPLETE', results });
    this.emit({ type: 'COMMAND_EXECUTED', command: 'SCAN', success: true });

    return results;
  }

  public recharge(): CommandResult {
    if (this.state.status === 'MISSION_FAILED' || this.state.status === 'MISSION_COMPLETE') {
      return { success: false, error: 'Mission already ended', state: this.state };
    }

    if (this.state.commandsExecuted - this.rechargeCount < 5) {
      return { success: false, error: 'Must execute 5 commands before recharging', state: this.state };
    }

    this.emit({ type: 'RECHARGE_STARTED' });
    this.state.battery = Math.min(100, this.state.battery + 20);
    this.rechargeCount = this.state.commandsExecuted;
    this.emit({ type: 'RECHARGE_COMPLETE', battery: this.state.battery });
    this.emit({ type: 'BATTERY_CHANGED', battery: this.state.battery });

    return { success: true, state: this.state };
  }

  public getState(): RoverState {
    return { ...this.state };
  }

  public getGrid(): GridState {
    return { ...this.grid };
  }

  public getBattery(): number {
    return this.state.battery;
  }

  public getPosition(): Position {
    return { ...this.state.position };
  }

  public getDirection(): Direction {
    return this.state.direction;
  }

  public getMissionStatus(): MissionStatus {
    return this.state.status;
  }

  private getMissionStats() {
    return {
      commandsExecuted: this.state.commandsExecuted,
      distanceTraveled: this.state.distanceTraveled,
      samplesCollected: this.state.samplesCollected,
      batteryUsed: 100 - this.state.battery,
      timeElapsed: Date.now() - this.startTime,
    };
  }

  public on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  public off(event: string, callback: EventCallback): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  public reset(): void {
    this.state = {
      position: { x: 0, y: 0 },
      direction: 'NORTH',
      battery: 100,
      status: 'IDLE',
      samplesCollected: 0,
      commandsExecuted: 0,
      distanceTraveled: 0,
    };
    this.rechargeCount = 0;
    this.startTime = Date.now();
    this.grid.rover = this.state.position;
    this.grid.samples = this.generateRandomSamples(this.grid.size);
    
    for (let y = 0; y < this.grid.size.height; y++) {
      for (let x = 0; x < this.grid.size.width; x++) {
        this.grid.cells[y][x].isVisited = x === 0 && y === 0;
        this.grid.cells[y][x].hasSample = this.grid.samples.some(s => s.x === x && s.y === y);
      }
    }
  }
}
