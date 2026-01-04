# CaribZone Radio Streaming App - PRD

## Original Problem Statement
Build me a streaming App, CaribZone, to allow listeners to listen to Audio Content from my CaribZone Radio Station

## User Requirements
- Live Stream URL: http://64.150.176.42:8006/Live
- Show Schedule/Programming Guide
- Caribbean vibrant colors theme
- Chat/Comments section
- DJ/Host Profiles
- Social Sharing

## User Personas
1. **Caribbean Music Enthusiast**: Wants to discover and listen to Caribbean music 24/7
2. **Community Member**: Wants to chat with other listeners and engage with the radio community
3. **Show Follower**: Wants to follow specific DJs and know when their favorite shows are on

## Core Requirements
- Live audio streaming from Icecast/Shoutcast URL
- Persistent audio player with play/pause and volume controls
- Show schedule organized by day of week
- DJ profiles with social media links
- Real-time chat functionality
- Social sharing (Twitter, Facebook, Copy Link)

## What's Been Implemented (January 4, 2026)

### Backend (FastAPI + MongoDB)
- ✅ Live stream now-playing endpoint
- ✅ DJ CRUD endpoints with seeded data (3 DJs)
- ✅ Show schedule endpoints with seeded data (11 shows)
- ✅ Chat message endpoints with real-time WebSocket support
- ✅ Data seeding endpoint for initial setup

### Frontend (React)
- ✅ Home page with hero section, stats, and chat
- ✅ Fixed bottom audio player with play/pause, volume, mute
- ✅ Show schedule page with day tabs
- ✅ DJ profiles page with social links
- ✅ Live chat with username system
- ✅ Social sharing dropdown
- ✅ Caribbean dark theme with glassmorphism design
- ✅ Responsive navigation

### Design
- Electric Tropics / Digital Carnival aesthetic
- Syne + Manrope typography
- Cyan (#06b6d4), Pink (#ec4899), Yellow (#facc15) accents
- Glassmorphism cards with backdrop blur
- Fixed tropical background with dark overlay

## Prioritized Backlog

### P0 (Critical) - DONE
- [x] Live audio streaming player
- [x] Show schedule
- [x] DJ profiles
- [x] Chat functionality

### P1 (High Priority)
- [ ] User authentication for chat
- [ ] Admin panel for managing shows/DJs
- [ ] Push notifications for favorite shows

### P2 (Medium Priority)
- [ ] Song request functionality
- [ ] Listener count analytics
- [ ] Mobile app (React Native)

## Tech Stack
- Frontend: React, TailwindCSS, Shadcn/UI
- Backend: FastAPI, Motor (async MongoDB)
- Database: MongoDB
- Real-time: WebSocket

## Next Tasks
1. Add user authentication for persistent chat identity
2. Create admin dashboard for content management
3. Implement song request feature
