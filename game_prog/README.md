
# GameProg

GameProg is a personal game tracking web application that allows
users to organise their gaming library, track their progress,
rate completed games and maintain personal notes.

## Live Website

https://gameprog.netlify.app/

## Features

- User authentication and registration
- Personal game libraries
- Add, edit and remove games
- Track games as Want to Play, Playing or Completed
- Rate completed games from one to five stars
- Add personal notes
- Search and filter games
- Dynamic library statistics
- Responsive desktop and mobile interfaces
- Protected routes
- Personal data isolation through Supabase Row Level Security

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- CSS

### Backend and Database

- Supabase
- PostgreSQL
- Supabase Authentication
- Row Level Security

### Testing and Deployment

- Vitest
- Git and GitHub
- Netlify

## Local Development

Install the project dependencies:

    npm ci

Create a `.env` file using `.env.example` as a template.

Configure the following environment variables:

    VITE_SUPABASE_URL=
    VITE_SUPABASE_PUBLISHABLE_KEY=

A configured Supabase project with the appropriate database
schema and authentication policies is required.

Start the development server:

    npm run dev

## Available Commands

| Command | Description |
|---------|-------------|
| npm run dev | Start the development server |
| npm run build | Validate TypeScript and build for production |
| npm run preview | Preview the production build |
| npm test | Run automated unit tests |
| npm run test:watch | Run tests in watch mode |
| npm run typecheck | Validate TypeScript |
| npm run check | Run type checking and unit tests |

## Project Structure

    src/
    ├── assets/       Static application assets
    ├── components/   Reusable React components
    ├── context/      Shared application state
    ├── hooks/        Custom React hooks
    ├── pages/        Application pages
    ├── services/     Authentication and database services
    ├── styles/       Application stylesheets
    ├── types/        TypeScript type definitions
    └── utils/        Utility functions and unit tests

## Testing

GameProg uses Vitest for automated unit testing.

Tests cover game status formatting, rating generation,
rating validation and game filtering, including edge cases.

## Development Roadmap

- [x] Core game tracking functionality
- [x] Authentication and personal libraries
- [x] React and TypeScript modernisation
- [x] Automated unit testing
- [ ] External game database integration
- [ ] Game artwork and metadata
- [ ] S-F tier ranking system
- [ ] Advanced filtering and library views
- [ ] Personal gaming statistics
- [ ] Community rankings
- [ ] User profiles and social features

## Author

Developed by Kleidi Saliu as a personal software
development portfolio project.
