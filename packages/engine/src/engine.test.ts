import { describe, it, expect } from 'vitest';
import { MarsRoverEngine } from './engine';

describe('MarsRoverEngine', () => {
  it('should initialize with default config', () => {
    const engine = new MarsRoverEngine();
    const state = engine.getState();
    expect(state.position).toEqual({ x: 0, y: 0 });
    expect(state.direction).toBe('NORTH');
    expect(state.battery).toBe(100);
  });

  it('should move forward', () => {
    const engine = new MarsRoverEngine({ obstacles: [] });
    const result = engine.move();
    expect(result.success).toBe(true);
    expect(engine.getPosition()).toEqual({ x: 0, y: 1 });
    expect(engine.getBattery()).toBe(95);
  });

  it('should turn left', () => {
    const engine = new MarsRoverEngine();
    engine.turnLeft();
    expect(engine.getDirection()).toBe('WEST');
    expect(engine.getBattery()).toBe(98);
  });

  it('should turn right', () => {
    const engine = new MarsRoverEngine();
    engine.turnRight();
    expect(engine.getDirection()).toBe('EAST');
    expect(engine.getBattery()).toBe(98);
  });

  it('should fail when battery depleted', () => {
    const engine = new MarsRoverEngine({ initialBattery: 3 });
    const result = engine.move();
    expect(result.success).toBe(false);
    expect(result.error).toContain('battery');
  });

  it('should detect obstacles', () => {
    const engine = new MarsRoverEngine({ 
      obstacles: [{ x: 0, y: 1 }],
      startPosition: { x: 0, y: 0 }
    });
    const result = engine.move();
    expect(result.success).toBe(false);
    expect(result.error).toContain('Obstacle');
  });

  it('should prevent moving off grid', () => {
    const engine = new MarsRoverEngine({ 
      gridSize: { width: 2, height: 2 },
      startPosition: { x: 0, y: 1 },
      startDirection: 'NORTH'
    });
    const result = engine.move();
    expect(result.success).toBe(false);
    expect(engine.getMissionStatus()).toBe('MISSION_FAILED');
  });

  it('should collect samples', () => {
    const engine = new MarsRoverEngine({ 
      samples: [{ x: 0, y: 1 }],
      obstacles: []
    });
    engine.move();
    expect(engine.getState().samplesCollected).toBe(1);
  });

  it('should emit events', () => {
    const engine = new MarsRoverEngine({ obstacles: [] });
    const events: any[] = [];
    engine.on('POSITION_CHANGED', (e) => events.push(e));
    engine.move();
    expect(events.length).toBeGreaterThan(0);
  });
});
