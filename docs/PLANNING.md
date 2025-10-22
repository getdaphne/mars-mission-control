# Mars Mission Control - Planning Document

## Overview

This repository contains a frontend engineering assignment centered around building a Mission Control interface for a Mars rover. The assignment evaluates a candidate's ability to work with TypeScript, React, state management, and UI/UX design.

## Project Structure

```
mars-mission-control/
├── packages/
│   └── engine/              # Mars rover simulation engine (we build)
├── apps/
│   ├── example/             # Reference implementation (we build)
│   └── candidate-solution/  # Starter for candidates (minimal scaffold)
├── docs/
│   ├── PLANNING.md          # This file
│   ├── ASSIGNMENT.md        # Assignment instructions for candidates
│   ├── ENGINE_API.md        # Engine API documentation
│   └── EVALUATION.md        # Evaluation criteria
└── turbo.json
```

## Engine Package Specification

### Core Concepts

**Grid System**
- 10x10 coordinate grid (0,0 to 9,9)
- Origin at bottom-left (0,0)
- Y increases upward, X increases rightward
- Configurable grid size

**Rover State**
- Position: `{ x: number, y: number }`
- Direction: `NORTH | EAST | SOUTH | WEST`
- Battery: 0-100 percentage
- Status: `IDLE | MOVING | MISSION_FAILED | MISSION_COMPLETE`

**Obstacles**
- Randomly placed or predefined positions
- Block rover movement
- Collision detection

### Commands (Medium Complexity)

1. **MOVE** - Move forward one space in current direction
   - Cost: 5 battery
   - Fails if obstacle ahead or edge of grid
   - Emits position update event

2. **TURN_LEFT** - Rotate 90° counter-clockwise
   - Cost: 2 battery
   - Instant, no collision check

3. **TURN_RIGHT** - Rotate 90° clockwise
   - Cost: 2 battery
   - Instant, no collision check

4. **SCAN** - Scan adjacent cells for obstacles
   - Cost: 3 battery
   - Returns: `{ north: boolean, east: boolean, south: boolean, west: boolean }`

5. **RECHARGE** - Restore battery (simulate solar charging)
   - Restores 20 battery per call
   - Can only be used once per 5 commands
   - Takes time (simulated delay)

### Mission Objectives

**Primary Goals** (candidates should support):
- Navigate to target coordinates (e.g., 7,8)
- Collect 3 samples (specific grid positions)
- Return to base (0,0)
- Complete without running out of battery

**Failure Conditions**:
- Battery reaches 0
- Fall off grid edge
- Collision with obstacle (if not detected first)

### Event System

The engine should emit events that candidates can subscribe to:

```typescript
type RoverEvent = 
  | { type: 'POSITION_CHANGED', position: Position, direction: Direction }
  | { type: 'BATTERY_CHANGED', battery: number }
  | { type: 'OBSTACLE_HIT', position: Position }
  | { type: 'EDGE_DETECTED', position: Position }
  | { type: 'SAMPLE_COLLECTED', sampleId: string, position: Position }
  | { type: 'MISSION_FAILED', reason: string }
  | { type: 'MISSION_COMPLETE', stats: MissionStats }
  | { type: 'SCAN_COMPLETE', results: ScanResults }
```

### API Design

```typescript
// Main engine class
class MarsRoverEngine {
  constructor(config: EngineConfig)
  
  // Commands
  move(): CommandResult
  turnLeft(): CommandResult
  turnRight(): CommandResult
  scan(): ScanResults
  recharge(): CommandResult
  
  // State queries
  getState(): RoverState
  getGrid(): GridState
  getBattery(): number
  getPosition(): Position
  getDirection(): Direction
  getMissionStatus(): MissionStatus
  
  // Event handling
  on(event: string, callback: (data: any) => void): void
  off(event: string, callback: (data: any) => void): void
  
  // Mission control
  reset(): void
  loadMission(mission: MissionConfig): void
}

// Types
interface EngineConfig {
  gridSize?: { width: number, height: number }
  startPosition?: Position
  startDirection?: Direction
  obstacles?: Position[]
  samples?: Position[]
  targetPosition?: Position
  initialBattery?: number
}

interface RoverState {
  position: Position
  direction: Direction
  battery: number
  status: MissionStatus
  samplesCollected: number
  commandsExecuted: number
  distanceTraveled: number
}

interface CommandResult {
  success: boolean
  error?: string
  state: RoverState
}
```

## Assignment Specification

### Candidate Task (4-6 hours)

Build a Mission Control UI that:

**Required Features**:
1. **Grid Visualization**
   - Show 10x10 grid
   - Display rover with current direction indicator
   - Show obstacles
   - Show sample collection points
   - Show target destination
   - Visual indication of visited cells

2. **Command Interface**
   - Buttons or keyboard controls for all commands
   - Command queue showing pending commands (bonus)
   - Ability to execute commands individually or in sequence

3. **Status Display**
   - Current position and direction
   - Battery level with visual indicator (progress bar, gauge, etc.)
   - Mission status
   - Samples collected count
   - Commands executed count

4. **Real-time Feedback**
   - Animate rover movement
   - Show command results (success/failure)
   - Battery depleting visually
   - Error messages for failed commands

5. **Mission Management**
   - Start/reset mission
   - Pause/resume (bonus)
   - Show mission objectives

**Bonus Features** (demonstrate advanced skills):
- Command sequence planning (queue multiple commands)
- Undo/redo functionality
- Save/load mission state
- Path prediction/preview
- Optimal path suggestion
- Multiple predefined missions
- Accessibility (keyboard navigation, screen reader support)
- Responsive design
- Dark mode
- Command history log
- Performance metrics

### Technical Requirements

**Must Have**:
- TypeScript (strict mode)
- React 18+
- Proper state management (Context, Zustand, Redux, etc.)
- Component composition and reusability
- Type safety (minimal `any` usage)

**Nice to Have**:
- Tests (unit, integration, or e2e)
- Accessibility compliance
- Responsive design
- Error boundaries
- Performance optimization

### Evaluation Criteria

**Code Quality (40%)**:
- Clean, readable code
- Proper TypeScript usage
- Component architecture
- State management approach
- Error handling
- Code organization

**UI/UX (30%)**:
- Visual design and polish
- User experience flow
- Feedback and animations
- Accessibility
- Responsive layout

**Functionality (20%)**:
- All required features work
- Engine integration correctness
- Edge case handling
- Mission completion possible

**Beyond Requirements (10%)**:
- Bonus features implemented
- Tests written
- Performance optimization
- Creative solutions
- Documentation

## Example App Specification

Our reference implementation should demonstrate:

1. **Clean architecture**
   - Separation of concerns
   - Custom hooks for engine interaction
   - Reusable UI components
   - Proper state management

2. **Best practices**
   - TypeScript strict mode
   - Accessibility
   - Error boundaries
   - Loading states
   - Responsive design

3. **Professional polish**
   - Smooth animations
   - Clear visual feedback
   - Intuitive controls
   - Professional styling

4. **Features to showcase**
   - All required features
   - 1-2 bonus features
   - Tests (at least unit tests for critical logic)

## Candidate Starter

Provide minimal scaffold:
- Next.js or Vite setup
- TypeScript configured
- Engine package imported and type-checked
- Basic file structure
- Empty component files with TODO comments
- README with getting started instructions

**Don't provide**:
- Any UI components
- State management setup
- Styling solutions
- Command implementation

## Timeline

1. **Phase 1**: Engine development (current phase)
   - Implement core engine
   - Write comprehensive tests
   - Document API

2. **Phase 2**: Example app
   - Build reference implementation
   - Ensure best practices
   - Polish UI/UX

3. **Phase 3**: Assignment materials
   - Write ASSIGNMENT.md
   - Create candidate starter
   - Write EVALUATION.md
   - Test with trial candidate

4. **Phase 4**: Refinement
   - Gather feedback
   - Adjust difficulty if needed
   - Finalize documentation

## Open Questions

1. Should we provide styled components or let candidates choose?
2. Should the engine be class-based or functional?
3. Do we want to deploy the example app for reference?
4. Should we provide multiple difficulty levels?
5. Time limit enforcement (honor system vs actual timer)?

## Next Steps

- [ ] Finalize engine API design
- [ ] Implement engine with tests
- [ ] Write ENGINE_API.md
- [ ] Build example app
- [ ] Create ASSIGNMENT.md
- [ ] Set up candidate starter
- [ ] Write EVALUATION.md
- [ ] Test assignment flow
