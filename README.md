<img alt="Anywhere Fitness" src="banner.png">

---

Anywhere Fitness is a health and fitness community app for people who want to share their fitness journey, plan gym workouts, and set personal goals. It was built for the Code Overflow 2023 hackathon, where it placed third.

It is built with TanStack Start and MUI, and deployed with Alchemy as a Cloudflare Worker backed by D1 and R2.

## Features

- **Community Feed**: Share posts with a message and an optional photo. The location saved in the photo is removed.
- **Advertisements**: Publish fitness listings with a title and description.
- **Activity Map**: Pick an activity beside a street map.
- **Gym Workouts**: Build a workout list from exercises grouped by muscle group, with linked videos.
- **Goals**: Set personal fitness goals, and keep the ones you completed.
- **Accounts**: Register, sign in, and change your name and avatar.

## Tech Stack

- [TanStack Start](https://tanstack.com/start) for routing, server rendering, and API routes.
- [React](https://react.dev) and [MUI](https://mui.com/material-ui) for the user interface.
- [MapLibre GL JS](https://maplibre.org) and [OpenFreeMap](https://openfreemap.org) for the activity map.
- [Drizzle ORM](https://orm.drizzle.team) for the database schema, queries, and migrations.
- [Cloudflare Workers](https://developers.cloudflare.com/workers) for hosting, with D1 for data and R2 for uploads.
- [Alchemy](https://alchemy.run) for declaring and deploying the Cloudflare resources.
- [Bun](https://bun.sh) for dependencies, linting, formatting, type checking, and tests.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.5 or newer
- [Node.js](https://nodejs.org) 22.23 or newer
- [Just](https://just.systems)

### Setup

1. Run `just setup` to install dependencies.

   ```sh
   just setup
   ```

2. Run `just start` and open http://localhost:3000. The app runs against a local D1 database and R2 bucket.

   ```sh
   just start
   ```

## Documentation

- [Agent Instructions](AGENTS.md)
- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)

## License

Licensed under the [MIT License](LICENSE).
