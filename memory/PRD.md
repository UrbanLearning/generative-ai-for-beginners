# CaribZone Radio Streaming App - PRD

## Original Problem Statement
Build me a streaming App, CaribZone, to allow listeners to listen to Audio Content from my CaribZone Radio Station.

## Product Requirements
- Live Stream from http://64.150.176.42:8006/Live
- Show Schedule programming and Guide
- Caribbean Colors theme
- Chat/Comment section
- DJ/Host Profiles
- Social Sharing
- Admin panel for content management
- "About Us", "Our Partners", and "CaribNews" pages
- PWA (Progressive Web App) functionality for mobile experience
- Analytics panel in the admin dashboard to track visits

## User Personas
1. **Caribbean Music Enthusiast**: Wants to discover and listen to Caribbean music 24/7
2. **Community Member**: Wants to chat with other listeners and engage with the radio community
3. **Show Follower**: Wants to follow specific DJs and know when their favorite shows are on
4. **Admin**: Manages content, monitors site metrics, and moderates chat

## Tech Stack
- Frontend: React, TailwindCSS, Shadcn/UI
- Backend: FastAPI, Motor (async MongoDB)
- Database: MongoDB
- Real-time: WebSocket

---

## What's Been Implemented

### Core Audio Streaming
- ✅ Live audio streaming via backend proxy (solves HTTP/HTTPS mixed-content)
- ✅ Persistent bottom audio player with play/pause, volume, mute controls
- ✅ Auto-reconnect logic for dropped streams
- ✅ Media Session API for lock-screen controls (mobile)
- ✅ **YouTube Live Video Embed** - DJ video stream on homepage (January 6, 2026)
  - URL: https://youtube.com/live/UZWS1PYz-ls
  - Embedded directly on homepage for seamless viewing
  - Shows live DJ sets when broadcasting
- ✅ **Upcoming Live Streams Section** - Shows scheduled streams on homepage (January 6, 2026)
  - Displays next 3 upcoming streams
  - Shows date, time, DJ name, and Featured badge
  - Auto-updates from admin-managed schedule

### Content Pages
- ✅ Home page with hero section, stats, live chat
- ✅ Show schedule page with day-of-week tabs
- ✅ DJ profiles page with social links
- ✅ "About Us" page
- ✅ "Our Partners" page
- ✅ "CaribNews" page with multi-source RSS aggregation

### Chat System
- ✅ Real-time chat with WebSocket
- ✅ Username-based messages
- ✅ Chat moderation in admin panel

### PWA Features
- ✅ Service worker for offline support
- ✅ Web app manifest with icons
- ✅ Installable as mobile app
- ✅ Media Session integration

### Admin Panel (`/admin`)
- ✅ Password-protected access (password: Caribzone10620)
- ✅ DJs management (CRUD)
- ✅ Shows management (CRUD)
- ✅ Partners management (CRUD)
- ✅ Chat moderation (delete messages, clear all)
- ✅ **Analytics Dashboard** (January 6, 2026)
  - Real-time listeners count
  - Page views and unique visitors tracking
  - Events tracking (plays, shares, etc.)
  - Daily stats with chart visualization
  - Top pages analytics
  - Time period filtering (7/30/90 days)
- ✅ **Live Streams Scheduler** (NEW - January 6, 2026)
  - Schedule upcoming live streams
  - Set title, description, DJ name, date/time
  - Mark streams as "Featured"
  - Optional YouTube URL and thumbnail
  - View past streams history

### Design
- Electric Tropics / Digital Carnival aesthetic
- Syne + Manrope typography
- Cyan (#06b6d4), Pink (#ec4899), Yellow (#facc15) accents
- Glassmorphism cards with backdrop blur
- Fixed tropical background with dark overlay

### App Store Preparation
- ✅ PWABuilder-compatible assets generated
- ✅ Privacy Policy and Terms of Service pages
- ✅ Store screenshots and feature graphic
- ✅ App submission guide provided

---

## Prioritized Backlog

### P0 (Critical) - COMPLETED ✅
- [x] Live audio streaming player
- [x] Show schedule
- [x] DJ profiles
- [x] Chat functionality
- [x] Admin panel with content management
- [x] Analytics dashboard

### P1 (High Priority) - IN PROGRESS
- [ ] Enhance Admin CRUD for Shows/DJs (full edit functionality)
- [ ] File upload for DJ/Show images (instead of URL input)
- [ ] Populate "About Us" page with final content
- [ ] Media Kit PDF upload/link feature

### P2 (Medium Priority)
- [ ] User authentication for chat
- [ ] Song request functionality
- [ ] Push notifications for favorite shows
- [ ] Mobile app (React Native)

### P3 (Future)
- [ ] Role-based admin access
- [ ] Listener loyalty/rewards system
- [ ] Podcast archive section

---

## Key API Endpoints

### Public
- `GET /api/stream/audio` - Proxied live audio stream
- `GET /api/stream/now-playing` - Current show info
- `GET /api/shows` - All shows
- `GET /api/djs` - All DJs
- `GET /api/partners` - All partners
- `GET /api/news` - Aggregated Caribbean news
- `GET /api/chat/messages` - Recent chat messages
- `POST /api/chat/messages` - Send chat message
- `WS /ws/chat` - Real-time chat WebSocket

### Analytics
- `POST /api/analytics/pageview` - Track page view
- `POST /api/analytics/event` - Track event (play, share, etc.)

### Admin (requires password)
- `POST /api/admin/login` - Admin login
- `POST /api/admin/verify` - Verify admin session
- `GET /api/admin/analytics/summary` - Analytics summary
- `GET /api/admin/analytics/realtime` - Real-time analytics
- CRUD endpoints for DJs, Shows, Partners, Chat

---

## Database Collections
- `djs` - DJ profiles
- `shows` - Show schedule
- `chat_messages` - Chat history
- `partners` - Partner organizations
- `pageviews` - Analytics page views
- `analytics_events` - Analytics events
- `daily_stats` - Aggregated daily statistics

---

## Admin Credentials
- **URL:** /admin
- **Password:** Caribzone10620

---

## Last Updated
January 6, 2026 - Analytics Dashboard completed and verified
