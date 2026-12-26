# Drocsid X

A browser-first community and real-time communication platform.

## Current milestone: UI foundation

- Responsive React + TypeScript interface
- Server rail, channel navigation, member list and chat layout
- Local interactive message composer (messages are held in browser memory only)
- Voice controls are visual placeholders; no voice connection exists yet

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Roadmap

1. Authentication and user profiles
2. Persistent servers, channels, roles and permissions
3. Real-time text messaging with WebSocket
4. Direct messages, friends, uploads and notifications
5. Voice/video rooms with WebRTC and an SFU (LiveKit or mediasoup)

**Important:** this first milestone is a frontend prototype. It does not yet provide real accounts, shared messages between users, persistent storage, or working voice/video. Those require a deployed backend and database.

## GitHub Pages deployment

The site is built with Vite and published from the `dist` directory by `.github/workflows/deploy.yml`. In repository settings, GitHub Pages must use **GitHub Actions** as its deployment source.
