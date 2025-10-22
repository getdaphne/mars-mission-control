# Mars Mission Control 🚀

> A frontend engineering assignment for evaluating React, TypeScript, and UI/UX skills.

## Overview

This repository contains a complete Mars rover simulation engine and a take-home assignment for frontend engineers. Candidates build a Mission Control interface to command and monitor a rover navigating the Martian surface.

## Repository Structure

```
mars-mission-control/
├── packages/
│   └── engine/              # Mars rover simulation engine
├── apps/
│   ├── example/             # Reference implementation
│   └── candidate-solution/  # Assignment workspace for candidates
└── docs/
    ├── PLANNING.md          # Project planning and specifications
    ├── ASSIGNMENT.md        # Assignment instructions
    ├── ENGINE_API.md        # Engine API documentation
    └── EVALUATION.md        # Evaluation criteria
```

## For Candidates

If you've received this assignment:

1. Read [`docs/ASSIGNMENT.md`](docs/ASSIGNMENT.md) for complete instructions
2. Review [`docs/ENGINE_API.md`](docs/ENGINE_API.md) for the rover engine API
3. Build your solution in `apps/candidate-solution/`
4. Reference `apps/example/` if you get stuck (but try not to copy!)

## For Evaluators

- See [`docs/EVALUATION.md`](docs/EVALUATION.md) for evaluation criteria
- The reference implementation is in `apps/example/`
- Expected completion time: 4-6 hours

## Development

```bash
# Install dependencies
pnpm install

# Run example app
pnpm dev

# Run tests
pnpm test

# Build all packages
pnpm build
```

## Tech Stack

- **Monorepo**: Turborepo
- **Package Manager**: pnpm
- **Language**: TypeScript
- **Framework**: Next.js (or candidate's choice)
- **Testing**: Vitest

## License

MIT © Daphne

---

**Internal Note**: This is the source repository. Candidates receive a fork without the example implementation.
