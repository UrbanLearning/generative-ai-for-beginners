from fastapi import FastAPI, APIRouter, HTTPException, WebSocket, WebSocketDisconnect, Request
from fastapi.responses import JSONResponse, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import json
import httpx
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Admin password (simple auth)
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'Caribzone10620')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# WebSocket connection manager for chat
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except:
                pass

manager = ConnectionManager()

# Models
class DJ(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    bio: str
    image_url: str
    social_links: dict = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DJCreate(BaseModel):
    name: str
    bio: str
    image_url: str
    social_links: dict = {}

class Show(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    dj_id: str
    dj_name: str
    day_of_week: int  # 0=Monday, 6=Sunday
    start_time: str  # "HH:MM" format
    end_time: str    # "HH:MM" format
    image_url: Optional[str] = None
    is_live: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ShowCreate(BaseModel):
    title: str
    description: str
    dj_id: str
    dj_name: str
    day_of_week: int
    start_time: str
    end_time: str
    image_url: Optional[str] = None

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessageCreate(BaseModel):
    username: str
    message: str

class NowPlaying(BaseModel):
    title: str = "CaribZone Live Radio"
    artist: str = "Various Artists"
    show_name: str = "RoadBlock Radio - Blazin Caribbean Music 24/7"
    dj_name: str = "CaribZone DJ"
    listeners: int = 0
    stream_url: str = "https://streaming.radio.co/sf580447ed/low"

# Partner model
class Partner(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    website_url: Optional[str] = None
    stream_url: Optional[str] = None
    location: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PartnerCreate(BaseModel):
    name: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    website_url: Optional[str] = None
    stream_url: Optional[str] = None
    location: Optional[str] = None

class PartnerUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    website_url: Optional[str] = None
    stream_url: Optional[str] = None
    location: Optional[str] = None

# Health News model
class HealthNews(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    author: Optional[str] = None
    excerpt: str
    content: Optional[str] = None
    source_name: str
    source_url: str
    image_url: Optional[str] = None
    published_date: str  # "YYYY-MM-DD" format
    is_featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HealthNewsCreate(BaseModel):
    title: str
    author: Optional[str] = None
    excerpt: str
    content: Optional[str] = None
    source_name: str
    source_url: str
    image_url: Optional[str] = None
    published_date: str
    is_featured: bool = False

class HealthNewsUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    source_name: Optional[str] = None
    source_url: Optional[str] = None
    image_url: Optional[str] = None
    published_date: Optional[str] = None
    is_featured: Optional[bool] = None

# Custom Story model (for homepage news section)
class CustomStory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    summary: str
    content: Optional[str] = None
    author: Optional[str] = None
    source_name: Optional[str] = "CaribZone"
    source_url: Optional[str] = None
    image_url: Optional[str] = None
    category: str = "General"  # General, Breaking, Featured, Opinion
    published_date: str  # "YYYY-MM-DD" format
    is_featured: bool = False
    is_breaking: bool = False
    display_order: int = 0  # Higher = more prominent
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CustomStoryCreate(BaseModel):
    title: str
    summary: str
    content: Optional[str] = None
    author: Optional[str] = None
    source_name: Optional[str] = "CaribZone"
    source_url: Optional[str] = None
    image_url: Optional[str] = None
    category: str = "General"
    published_date: str
    is_featured: bool = False
    is_breaking: bool = False
    display_order: int = 0

class CustomStoryUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    author: Optional[str] = None
    source_name: Optional[str] = None
    source_url: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    published_date: Optional[str] = None
    is_featured: Optional[bool] = None
    is_breaking: Optional[bool] = None
    display_order: Optional[int] = None

# News article model
class NewsArticle(BaseModel):
    title: str
    description: Optional[str] = None
    link: str
    image_url: Optional[str] = None
    source: str
    published_at: Optional[str] = None

# Analytics models
class PageView(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    page: str
    visitor_id: str
    ip_hash: str
    user_agent: str
    referrer: Optional[str] = None
    country: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AnalyticsEvent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str  # play, pause, share, chat_join, etc.
    visitor_id: str
    metadata: dict = {}
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TrackPageView(BaseModel):
    page: str
    visitor_id: str
    referrer: Optional[str] = None

class TrackEvent(BaseModel):
    event_type: str
    visitor_id: str
    metadata: dict = {}

# Live Stream Schedule models
class LiveStream(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: Optional[str] = None
    dj_name: Optional[str] = None
    scheduled_date: str  # "YYYY-MM-DD" format
    scheduled_time: str  # "HH:MM" format
    duration_minutes: int = 60
    thumbnail_url: Optional[str] = None
    youtube_url: Optional[str] = None
    is_featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LiveStreamCreate(BaseModel):
    title: str
    description: Optional[str] = None
    dj_name: Optional[str] = None
    scheduled_date: str
    scheduled_time: str
    duration_minutes: int = 60
    thumbnail_url: Optional[str] = None
    youtube_url: Optional[str] = None
    is_featured: bool = False

class LiveStreamUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    dj_name: Optional[str] = None
    scheduled_date: Optional[str] = None
    scheduled_time: Optional[str] = None
    duration_minutes: Optional[int] = None
    thumbnail_url: Optional[str] = None
    youtube_url: Optional[str] = None
    is_featured: Optional[bool] = None

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "Welcome to CaribZone Radio API"}

# Audio stream proxy endpoint to handle mixed content
STREAM_URL = "http://64.150.176.42:8006/Live"

@api_router.get("/stream/audio")
async def stream_audio():
    """Proxy the audio stream to avoid mixed content issues with improved reliability"""
    
    async def audio_generator():
        # Configure httpx with longer timeouts and keep-alive
        timeout = httpx.Timeout(
            connect=10.0,      # Connection timeout
            read=None,         # No read timeout for streaming
            write=10.0,
            pool=10.0
        )
        limits = httpx.Limits(
            max_keepalive_connections=5,
            max_connections=10,
            keepalive_expiry=None  # Keep connections alive indefinitely
        )
        
        async with httpx.AsyncClient(timeout=timeout, limits=limits) as client:
            try:
                async with client.stream(
                    "GET", 
                    STREAM_URL, 
                    headers={
                        "User-Agent": "CaribZone/1.0",
                        "Icy-MetaData": "0",  # Don't request metadata to reduce overhead
                        "Connection": "keep-alive",
                    }
                ) as response:
                    # Use larger chunks for smoother streaming
                    async for chunk in response.aiter_bytes(chunk_size=8192):
                        yield chunk
            except httpx.ReadError as e:
                logger.error(f"Stream read error: {e}")
            except httpx.ConnectError as e:
                logger.error(f"Stream connection error: {e}")
            except Exception as e:
                logger.error(f"Stream error: {e}")
    
    return StreamingResponse(
        audio_generator(),
        media_type="audio/mpeg",
        headers={
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0",
            "Accept-Ranges": "none",
            "Connection": "keep-alive",
            "Transfer-Encoding": "chunked",
            "X-Content-Type-Options": "nosniff",
        }
    )

# Stream info endpoint
@api_router.get("/stream/now-playing", response_model=NowPlaying)
async def get_now_playing():
    # Get current show based on time
    now = datetime.now(timezone.utc)
    current_day = now.weekday()
    current_time = now.strftime("%H:%M")
    
    show = await db.shows.find_one({
        "day_of_week": current_day,
        "start_time": {"$lte": current_time},
        "end_time": {"$gte": current_time}
    }, {"_id": 0})
    
    if show:
        return NowPlaying(
            title="CaribZone Live Radio",
            artist="Various Artists",
            show_name=show.get("title", "Live Broadcast"),
            dj_name=show.get("dj_name", "CaribZone DJ"),
            listeners=len(manager.active_connections),
            stream_url="http://64.150.176.42:8006/Live"
        )
    
    return NowPlaying(listeners=len(manager.active_connections))

# DJ endpoints
@api_router.get("/djs", response_model=List[DJ])
async def get_djs():
    djs = await db.djs.find({}, {"_id": 0}).to_list(100)
    for dj in djs:
        if isinstance(dj.get('created_at'), str):
            dj['created_at'] = datetime.fromisoformat(dj['created_at'])
    return djs

@api_router.get("/djs/{dj_id}", response_model=DJ)
async def get_dj(dj_id: str):
    dj = await db.djs.find_one({"id": dj_id}, {"_id": 0})
    if not dj:
        raise HTTPException(status_code=404, detail="DJ not found")
    if isinstance(dj.get('created_at'), str):
        dj['created_at'] = datetime.fromisoformat(dj['created_at'])
    return dj

@api_router.post("/djs", response_model=DJ)
async def create_dj(dj_input: DJCreate):
    dj = DJ(**dj_input.model_dump())
    doc = dj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.djs.insert_one(doc)
    return dj

@api_router.delete("/djs/{dj_id}")
async def delete_dj(dj_id: str):
    result = await db.djs.delete_one({"id": dj_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="DJ not found")
    return {"message": "DJ deleted"}

# Show endpoints
@api_router.get("/shows", response_model=List[Show])
async def get_shows():
    shows = await db.shows.find({}, {"_id": 0}).to_list(100)
    for show in shows:
        if isinstance(show.get('created_at'), str):
            show['created_at'] = datetime.fromisoformat(show['created_at'])
    return shows

@api_router.get("/shows/today", response_model=List[Show])
async def get_today_shows():
    today = datetime.now(timezone.utc).weekday()
    shows = await db.shows.find({"day_of_week": today}, {"_id": 0}).to_list(100)
    for show in shows:
        if isinstance(show.get('created_at'), str):
            show['created_at'] = datetime.fromisoformat(show['created_at'])
    return sorted(shows, key=lambda x: x.get('start_time', '00:00'))

@api_router.post("/shows", response_model=Show)
async def create_show(show_input: ShowCreate):
    show = Show(**show_input.model_dump())
    doc = show.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.shows.insert_one(doc)
    return show

@api_router.delete("/shows/{show_id}")
async def delete_show(show_id: str):
    result = await db.shows.delete_one({"id": show_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Show not found")
    return {"message": "Show deleted"}

# Chat endpoints
@api_router.get("/chat/messages", response_model=List[ChatMessage])
async def get_chat_messages(limit: int = 50):
    messages = await db.chat_messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    for msg in messages:
        if isinstance(msg.get('created_at'), str):
            msg['created_at'] = datetime.fromisoformat(msg['created_at'])
    return list(reversed(messages))

@api_router.post("/chat/messages", response_model=ChatMessage)
async def create_chat_message(message_input: ChatMessageCreate):
    message = ChatMessage(**message_input.model_dump())
    doc = message.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.chat_messages.insert_one(doc)
    # Broadcast to all connected clients
    await manager.broadcast(json.dumps({
        "type": "new_message",
        "data": {
            "id": message.id,
            "username": message.username,
            "message": message.message,
            "created_at": message.created_at.isoformat()
        }
    }))
    return message

# WebSocket for real-time chat
@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle incoming messages if needed
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# =====================
# PARTNERS ENDPOINTS
# =====================

@api_router.get("/partners", response_model=List[Partner])
async def get_partners():
    partners = await db.partners.find({}, {"_id": 0}).to_list(100)
    for partner in partners:
        if isinstance(partner.get('created_at'), str):
            partner['created_at'] = datetime.fromisoformat(partner['created_at'])
    return partners

@api_router.get("/partners/{partner_id}", response_model=Partner)
async def get_partner(partner_id: str):
    partner = await db.partners.find_one({"id": partner_id}, {"_id": 0})
    if not partner:
        raise HTTPException(status_code=404, detail="Partner not found")
    return partner

# =====================
# NEWS ENDPOINTS (RSS Aggregation)
# =====================

# Caribbean news RSS feeds
RSS_FEEDS = {
    "jamaica-observer": {
        "url": "https://www.jamaicaobserver.com/feed/",
        "name": "Jamaica Observer"
    },
    "trinidad-express": {
        "url": "https://trinidadexpress.com/search/?f=rss&t=article&c=news&l=50&s=start_time&sd=desc",
        "name": "Trinidad Express"
    },
    "barbados-today": {
        "url": "https://barbadostoday.bb/feed/",
        "name": "Barbados Today"
    },
    "caribbean-national": {
        "url": "https://www.caribbeannationalweekly.com/feed/",
        "name": "Caribbean National Weekly"
    }
}

async def fetch_rss_feed(feed_id: str, feed_info: dict) -> List[dict]:
    """Fetch and parse RSS feed"""
    articles = []
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(feed_info["url"], headers={
                "User-Agent": "CaribZone News Aggregator/1.0"
            })
            if response.status_code == 200:
                import xml.etree.ElementTree as ET
                root = ET.fromstring(response.text)
                
                # Handle different RSS formats
                items = root.findall('.//item') or root.findall('.//{http://www.w3.org/2005/Atom}entry')
                
                for item in items[:10]:  # Limit to 10 articles per source
                    # Try different tag names for compatibility
                    title = item.findtext('title') or item.findtext('{http://www.w3.org/2005/Atom}title') or ""
                    link = item.findtext('link') or ""
                    if not link:
                        link_elem = item.find('{http://www.w3.org/2005/Atom}link')
                        if link_elem is not None:
                            link = link_elem.get('href', '')
                    
                    description = item.findtext('description') or item.findtext('{http://www.w3.org/2005/Atom}summary') or ""
                    pub_date = item.findtext('pubDate') or item.findtext('{http://www.w3.org/2005/Atom}published') or ""
                    
                    # Try to get image from media:content or enclosure
                    image_url = None
                    media_content = item.find('{http://search.yahoo.com/mrss/}content')
                    if media_content is not None:
                        image_url = media_content.get('url')
                    if not image_url:
                        enclosure = item.find('enclosure')
                        if enclosure is not None and 'image' in enclosure.get('type', ''):
                            image_url = enclosure.get('url')
                    
                    # Clean description (remove HTML tags)
                    import re
                    if description:
                        description = re.sub('<[^<]+?>', '', description)
                        description = description[:300] + "..." if len(description) > 300 else description
                    
                    if title and link:
                        articles.append({
                            "title": title.strip(),
                            "description": description.strip() if description else None,
                            "link": link.strip(),
                            "image_url": image_url,
                            "source": feed_info["name"],
                            "published_at": pub_date
                        })
    except Exception as e:
        logger.error(f"Error fetching RSS feed {feed_id}: {e}")
    
    return articles

@api_router.get("/news", response_model=List[NewsArticle])
async def get_news(source: Optional[str] = None):
    """Get aggregated Caribbean news from multiple RSS feeds"""
    all_articles = []
    
    if source and source in RSS_FEEDS:
        # Fetch from specific source
        articles = await fetch_rss_feed(source, RSS_FEEDS[source])
        all_articles.extend(articles)
    else:
        # Fetch from all sources concurrently
        import asyncio
        tasks = [fetch_rss_feed(feed_id, feed_info) for feed_id, feed_info in RSS_FEEDS.items()]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        for result in results:
            if isinstance(result, list):
                all_articles.extend(result)
    
    # Sort by published date (newest first) if available
    def get_date(article):
        try:
            from email.utils import parsedate_to_datetime
            if article.get('published_at'):
                return parsedate_to_datetime(article['published_at'])
        except:
            pass
        return datetime.min.replace(tzinfo=timezone.utc)
    
    all_articles.sort(key=get_date, reverse=True)
    
    return all_articles[:30]  # Return top 30 articles

# Jamaica News RSS endpoint
@api_router.get("/news/jamaica")
async def get_jamaica_news():
    """Get Jamaica-specific news from RSS feeds"""
    jamaica_feeds = {
        "jamaica_gleaner": {
            "url": "https://jamaica-gleaner.com/feed/rss.xml",
            "name": "Jamaica Gleaner",
            "logo": "https://jamaica-gleaner.com/sites/default/files/gleaner_logo.png"
        },
        "jamaica_observer": {
            "url": "https://www.jamaicaobserver.com/feed/",
            "name": "Jamaica Observer", 
            "logo": "https://www.jamaicaobserver.com/wp-content/uploads/2022/03/jo-logo.png"
        },
        "loop_jamaica": {
            "url": "https://jamaica.loopnews.com/rss.xml",
            "name": "Loop Jamaica",
            "logo": "https://jamaica.loopnews.com/sites/default/files/loop_jamaica_logo.png"
        }
    }
    
    all_articles = []
    
    async def fetch_jamaica_feed(feed_id, feed_info):
        try:
            import feedparser
            feed = feedparser.parse(feed_info["url"])
            articles = []
            for entry in feed.entries[:10]:
                article = {
                    "id": f"{feed_id}_{hash(entry.get('link', '')) % 10000}",
                    "title": entry.get("title", ""),
                    "link": entry.get("link", ""),
                    "summary": entry.get("summary", entry.get("description", ""))[:300] + "..." if len(entry.get("summary", entry.get("description", ""))) > 300 else entry.get("summary", entry.get("description", "")),
                    "published_at": entry.get("published", ""),
                    "source": feed_info["name"],
                    "source_logo": feed_info.get("logo", "")
                }
                # Clean HTML from summary
                import re
                article["summary"] = re.sub('<[^<]+?>', '', article["summary"])
                articles.append(article)
            return articles
        except Exception as e:
            print(f"Error fetching {feed_id}: {e}")
            return []
    
    import asyncio
    tasks = [fetch_jamaica_feed(feed_id, feed_info) for feed_id, feed_info in jamaica_feeds.items()]
    results = await asyncio.gather(*tasks, return_exceptions=True)
    
    for result in results:
        if isinstance(result, list):
            all_articles.extend(result)
    
    # Sort by recency
    all_articles.sort(key=lambda x: x.get('published_at', ''), reverse=True)
    
    return all_articles[:20]

# =====================
# LIVE STREAM SCHEDULE ENDPOINTS
# =====================

@api_router.get("/livestreams", response_model=List[LiveStream])
async def get_livestreams():
    """Get all upcoming live streams"""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    streams = await db.livestreams.find(
        {"scheduled_date": {"$gte": today}},
        {"_id": 0}
    ).sort([("scheduled_date", 1), ("scheduled_time", 1)]).to_list(50)
    
    for stream in streams:
        if isinstance(stream.get('created_at'), str):
            stream['created_at'] = datetime.fromisoformat(stream['created_at'])
    return streams

@api_router.get("/livestreams/upcoming", response_model=List[LiveStream])
async def get_upcoming_livestreams(limit: int = 5):
    """Get upcoming live streams for display on homepage"""
    now = datetime.now(timezone.utc)
    today = now.strftime("%Y-%m-%d")
    current_time = now.strftime("%H:%M")
    
    # Get streams that are today (but haven't started) or in the future
    streams = await db.livestreams.find(
        {
            "$or": [
                {"scheduled_date": {"$gt": today}},
                {
                    "scheduled_date": today,
                    "scheduled_time": {"$gte": current_time}
                }
            ]
        },
        {"_id": 0}
    ).sort([("scheduled_date", 1), ("scheduled_time", 1)]).to_list(limit)
    
    for stream in streams:
        if isinstance(stream.get('created_at'), str):
            stream['created_at'] = datetime.fromisoformat(stream['created_at'])
    return streams

@api_router.get("/livestreams/{stream_id}", response_model=LiveStream)
async def get_livestream(stream_id: str):
    """Get a specific live stream"""
    stream = await db.livestreams.find_one({"id": stream_id}, {"_id": 0})
    if not stream:
        raise HTTPException(status_code=404, detail="Live stream not found")
    if isinstance(stream.get('created_at'), str):
        stream['created_at'] = datetime.fromisoformat(stream['created_at'])
    return stream

# =====================
# HEALTH NEWS ENDPOINTS
# =====================

@api_router.get("/health-news", response_model=List[HealthNews])
async def get_health_news(limit: int = 20):
    """Get all health news articles"""
    articles = await db.health_news.find(
        {},
        {"_id": 0}
    ).sort([("published_date", -1), ("created_at", -1)]).to_list(limit)
    
    for article in articles:
        if isinstance(article.get('created_at'), str):
            article['created_at'] = datetime.fromisoformat(article['created_at'])
    return articles

@api_router.get("/health-news/today", response_model=List[HealthNews])
async def get_todays_health_news():
    """Get today's health news articles"""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    articles = await db.health_news.find(
        {"published_date": today},
        {"_id": 0}
    ).sort([("created_at", -1)]).to_list(50)
    
    for article in articles:
        if isinstance(article.get('created_at'), str):
            article['created_at'] = datetime.fromisoformat(article['created_at'])
    return articles

@api_router.get("/health-news/featured", response_model=List[HealthNews])
async def get_featured_health_news(limit: int = 5):
    """Get featured health news articles"""
    articles = await db.health_news.find(
        {"is_featured": True},
        {"_id": 0}
    ).sort([("published_date", -1)]).to_list(limit)
    
    for article in articles:
        if isinstance(article.get('created_at'), str):
            article['created_at'] = datetime.fromisoformat(article['created_at'])
    return articles

@api_router.get("/health-news/{article_id}", response_model=HealthNews)
async def get_health_news_article(article_id: str):
    """Get a specific health news article"""
    article = await db.health_news.find_one({"id": article_id}, {"_id": 0})
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    if isinstance(article.get('created_at'), str):
        article['created_at'] = datetime.fromisoformat(article['created_at'])
    return article

# =====================
# CUSTOM STORIES ENDPOINTS
# =====================

@api_router.get("/stories", response_model=List[CustomStory])
async def get_custom_stories(limit: int = 20):
    """Get all custom stories for homepage"""
    stories = await db.custom_stories.find(
        {},
        {"_id": 0}
    ).sort([("is_breaking", -1), ("is_featured", -1), ("display_order", -1), ("published_date", -1)]).to_list(limit)
    
    for story in stories:
        if isinstance(story.get('created_at'), str):
            story['created_at'] = datetime.fromisoformat(story['created_at'])
    return stories

@api_router.get("/stories/featured", response_model=List[CustomStory])
async def get_featured_stories(limit: int = 5):
    """Get featured custom stories"""
    stories = await db.custom_stories.find(
        {"$or": [{"is_featured": True}, {"is_breaking": True}]},
        {"_id": 0}
    ).sort([("is_breaking", -1), ("display_order", -1), ("published_date", -1)]).to_list(limit)
    
    for story in stories:
        if isinstance(story.get('created_at'), str):
            story['created_at'] = datetime.fromisoformat(story['created_at'])
    return stories

@api_router.get("/stories/{story_id}", response_model=CustomStory)
async def get_custom_story(story_id: str):
    """Get a specific custom story"""
    story = await db.custom_stories.find_one({"id": story_id}, {"_id": 0})
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    if isinstance(story.get('created_at'), str):
        story['created_at'] = datetime.fromisoformat(story['created_at'])
    return story

# =====================
# ANALYTICS ENDPOINTS
# =====================

def get_ip_hash(request: Request) -> str:
    """Hash IP address for privacy"""
    ip = request.client.host if request.client else "unknown"
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        ip = forwarded.split(",")[0].strip()
    return hashlib.sha256(ip.encode()).hexdigest()[:16]

@api_router.post("/analytics/pageview")
async def track_pageview(data: TrackPageView, request: Request):
    """Track a page view"""
    ip_hash = get_ip_hash(request)
    user_agent = request.headers.get("user-agent", "unknown")
    
    pageview = {
        "id": str(uuid.uuid4()),
        "page": data.page,
        "visitor_id": data.visitor_id,
        "ip_hash": ip_hash,
        "user_agent": user_agent,
        "referrer": data.referrer,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.pageviews.insert_one(pageview)
    
    # Also update daily stats
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    await db.daily_stats.update_one(
        {"date": today},
        {
            "$inc": {"total_views": 1},
            "$addToSet": {"unique_visitors": data.visitor_id, "unique_ips": ip_hash}
        },
        upsert=True
    )
    
    return {"success": True}

@api_router.post("/analytics/event")
async def track_event(data: TrackEvent, request: Request):
    """Track an analytics event (play, share, etc.)"""
    event = {
        "id": str(uuid.uuid4()),
        "event_type": data.event_type,
        "visitor_id": data.visitor_id,
        "metadata": data.metadata,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.analytics_events.insert_one(event)
    
    # Update daily event counts
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    await db.daily_stats.update_one(
        {"date": today},
        {"$inc": {f"events.{data.event_type}": 1}},
        upsert=True
    )
    
    return {"success": True}

@api_router.get("/admin/analytics/summary")
async def get_analytics_summary(password: str, days: int = 30):
    """Get analytics summary for admin dashboard"""
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    # Get date range
    end_date = datetime.now(timezone.utc)
    start_date = end_date - timedelta(days=days)
    
    # Get daily stats
    daily_stats = await db.daily_stats.find({
        "date": {"$gte": start_date.strftime("%Y-%m-%d")}
    }, {"_id": 0}).sort("date", -1).to_list(days)
    
    # Calculate totals
    total_views = 0
    total_unique_visitors = set()
    total_unique_ips = set()
    events_summary = {}
    
    for stat in daily_stats:
        total_views += stat.get("total_views", 0)
        total_unique_visitors.update(stat.get("unique_visitors", []))
        total_unique_ips.update(stat.get("unique_ips", []))
        for event_type, count in stat.get("events", {}).items():
            events_summary[event_type] = events_summary.get(event_type, 0) + count
    
    # Get today's stats
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_stats = await db.daily_stats.find_one({"date": today}, {"_id": 0})
    
    # Get current listeners (websocket connections)
    current_listeners = len(manager.active_connections)
    
    # Get top pages
    pipeline = [
        {"$match": {"timestamp": {"$gte": start_date.isoformat()}}},
        {"$group": {"_id": "$page", "views": {"$sum": 1}}},
        {"$sort": {"views": -1}},
        {"$limit": 10}
    ]
    top_pages = await db.pageviews.aggregate(pipeline).to_list(10)
    
    # Get recent visitors (last 24 hours)
    yesterday = (end_date - timedelta(days=1)).isoformat()
    recent_visitors = await db.pageviews.count_documents({
        "timestamp": {"$gte": yesterday}
    })
    
    return {
        "period_days": days,
        "total_pageviews": total_views,
        "unique_visitors": len(total_unique_visitors),
        "unique_ips": len(total_unique_ips),
        "current_listeners": current_listeners,
        "today": {
            "pageviews": today_stats.get("total_views", 0) if today_stats else 0,
            "unique_visitors": len(today_stats.get("unique_visitors", [])) if today_stats else 0,
            "events": today_stats.get("events", {}) if today_stats else {}
        },
        "events_summary": events_summary,
        "top_pages": [{"page": p["_id"], "views": p["views"]} for p in top_pages],
        "daily_stats": daily_stats[:14],  # Last 14 days for chart
        "recent_visitors_24h": recent_visitors
    }

@api_router.get("/admin/analytics/realtime")
async def get_realtime_analytics(password: str):
    """Get real-time analytics"""
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    # Current listeners
    current_listeners = len(manager.active_connections)
    
    # Last 5 minutes activity
    five_mins_ago = (datetime.now(timezone.utc) - timedelta(minutes=5)).isoformat()
    recent_pageviews = await db.pageviews.count_documents({
        "timestamp": {"$gte": five_mins_ago}
    })
    
    recent_events = await db.analytics_events.find({
        "timestamp": {"$gte": five_mins_ago}
    }, {"_id": 0}).to_list(50)
    
    return {
        "current_listeners": current_listeners,
        "active_users_5min": recent_pageviews,
        "recent_events": recent_events[-20:]  # Last 20 events
    }

# =====================
# ADMIN ENDPOINTS
# =====================

class AdminLogin(BaseModel):
    password: str

class DJUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    image_url: Optional[str] = None
    social_links: Optional[dict] = None

class ShowUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    dj_id: Optional[str] = None
    dj_name: Optional[str] = None
    day_of_week: Optional[int] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    image_url: Optional[str] = None

# Admin authentication
@api_router.post("/admin/login")
async def admin_login(login: AdminLogin):
    if login.password == ADMIN_PASSWORD:
        return {"success": True, "message": "Login successful"}
    raise HTTPException(status_code=401, detail="Invalid password")

# Admin verify (check if password is correct)
@api_router.post("/admin/verify")
async def admin_verify(login: AdminLogin):
    if login.password == ADMIN_PASSWORD:
        return {"valid": True}
    return {"valid": False}

# Admin DJ management
@api_router.put("/admin/djs/{dj_id}")
async def admin_update_dj(dj_id: str, dj_update: DJUpdate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    update_data = {k: v for k, v in dj_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    result = await db.djs.update_one({"id": dj_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="DJ not found")
    
    return {"message": "DJ updated successfully"}

@api_router.post("/admin/djs")
async def admin_create_dj(dj_input: DJCreate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    dj = DJ(**dj_input.model_dump())
    doc = dj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.djs.insert_one(doc)
    return dj

@api_router.delete("/admin/djs/{dj_id}")
async def admin_delete_dj(dj_id: str, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    result = await db.djs.delete_one({"id": dj_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="DJ not found")
    return {"message": "DJ deleted"}

# Admin Show management
@api_router.put("/admin/shows/{show_id}")
async def admin_update_show(show_id: str, show_update: ShowUpdate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    update_data = {k: v for k, v in show_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    result = await db.shows.update_one({"id": show_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Show not found")
    
    return {"message": "Show updated successfully"}

@api_router.post("/admin/shows")
async def admin_create_show(show_input: ShowCreate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    show = Show(**show_input.model_dump())
    doc = show.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.shows.insert_one(doc)
    return show

@api_router.delete("/admin/shows/{show_id}")
async def admin_delete_show(show_id: str, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    result = await db.shows.delete_one({"id": show_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Show not found")
    return {"message": "Show deleted"}

# Admin Chat moderation
@api_router.delete("/admin/chat/{message_id}")
async def admin_delete_message(message_id: str, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    result = await db.chat_messages.delete_one({"id": message_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Message not found")
    
    # Broadcast deletion to all clients
    await manager.broadcast(json.dumps({
        "type": "delete_message",
        "data": {"id": message_id}
    }))
    
    return {"message": "Message deleted"}

@api_router.delete("/admin/chat/clear/all")
async def admin_clear_chat(password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    await db.chat_messages.delete_many({})
    
    # Broadcast clear to all clients
    await manager.broadcast(json.dumps({
        "type": "clear_chat",
        "data": {}
    }))
    
    return {"message": "Chat cleared"}

# Admin Partner management
@api_router.post("/admin/partners")
async def admin_create_partner(partner_input: PartnerCreate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    partner = Partner(**partner_input.model_dump())
    doc = partner.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.partners.insert_one(doc)
    return partner

@api_router.put("/admin/partners/{partner_id}")
async def admin_update_partner(partner_id: str, partner_update: PartnerUpdate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    update_data = {k: v for k, v in partner_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    result = await db.partners.update_one({"id": partner_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Partner not found")
    
    return {"message": "Partner updated successfully"}

@api_router.delete("/admin/partners/{partner_id}")
async def admin_delete_partner(partner_id: str, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    result = await db.partners.delete_one({"id": partner_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Partner not found")
    return {"message": "Partner deleted"}

# Admin Health News management
@api_router.get("/admin/health-news")
async def admin_get_health_news(password: str):
    """Get all health news for admin"""
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    articles = await db.health_news.find({}, {"_id": 0}).sort([("published_date", -1), ("created_at", -1)]).to_list(100)
    for article in articles:
        if isinstance(article.get('created_at'), str):
            article['created_at'] = datetime.fromisoformat(article['created_at'])
    return articles

@api_router.post("/admin/health-news")
async def admin_create_health_news(article_input: HealthNewsCreate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    article = HealthNews(**article_input.model_dump())
    doc = article.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.health_news.insert_one(doc)
    return article

@api_router.put("/admin/health-news/{article_id}")
async def admin_update_health_news(article_id: str, article_update: HealthNewsUpdate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    update_data = {k: v for k, v in article_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    result = await db.health_news.update_one({"id": article_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Article not found")
    
    return {"message": "Article updated successfully"}

@api_router.delete("/admin/health-news/{article_id}")
async def admin_delete_health_news(article_id: str, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    result = await db.health_news.delete_one({"id": article_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Article not found")
    return {"message": "Article deleted"}

# Admin Custom Stories management
@api_router.get("/admin/stories")
async def admin_get_stories(password: str):
    """Get all custom stories for admin"""
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    stories = await db.custom_stories.find({}, {"_id": 0}).sort([("published_date", -1), ("created_at", -1)]).to_list(100)
    for story in stories:
        if isinstance(story.get('created_at'), str):
            story['created_at'] = datetime.fromisoformat(story['created_at'])
    return stories

@api_router.post("/admin/stories")
async def admin_create_story(story_input: CustomStoryCreate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    story = CustomStory(**story_input.model_dump())
    doc = story.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.custom_stories.insert_one(doc)
    return story

@api_router.put("/admin/stories/{story_id}")
async def admin_update_story(story_id: str, story_update: CustomStoryUpdate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    update_data = {k: v for k, v in story_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    result = await db.custom_stories.update_one({"id": story_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Story not found")
    
    return {"message": "Story updated successfully"}

@api_router.delete("/admin/stories/{story_id}")
async def admin_delete_story(story_id: str, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    result = await db.custom_stories.delete_one({"id": story_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Story not found")
    return {"message": "Story deleted"}

# Admin Live Stream management
@api_router.get("/admin/livestreams")
async def admin_get_livestreams(password: str):
    """Get all live streams for admin (including past)"""
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    streams = await db.livestreams.find({}, {"_id": 0}).sort([("scheduled_date", -1), ("scheduled_time", -1)]).to_list(100)
    for stream in streams:
        if isinstance(stream.get('created_at'), str):
            stream['created_at'] = datetime.fromisoformat(stream['created_at'])
    return streams

@api_router.post("/admin/livestreams")
async def admin_create_livestream(stream_input: LiveStreamCreate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    stream = LiveStream(**stream_input.model_dump())
    doc = stream.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.livestreams.insert_one(doc)
    return stream

@api_router.put("/admin/livestreams/{stream_id}")
async def admin_update_livestream(stream_id: str, stream_update: LiveStreamUpdate, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    update_data = {k: v for k, v in stream_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    result = await db.livestreams.update_one({"id": stream_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Live stream not found")
    
    return {"message": "Live stream updated successfully"}

@api_router.delete("/admin/livestreams/{stream_id}")
async def admin_delete_livestream(stream_id: str, password: str):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    result = await db.livestreams.delete_one({"id": stream_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Live stream not found")
    return {"message": "Live stream deleted"}

# Seed data endpoint for initial setup
@api_router.post("/seed")
async def seed_data():
    # Check if data already exists
    dj_count = await db.djs.count_documents({})
    if dj_count > 0:
        return {"message": "Data already seeded"}
    
    # Seed DJs
    djs_data = [
        {
            "id": str(uuid.uuid4()),
            "name": "DJ Tropic",
            "bio": "Bringing the heat from the Caribbean islands with soca, reggae, and dancehall vibes. 10+ years spinning the best tropical sounds.",
            "image_url": "https://images.unsplash.com/photo-1648522168784-067e98df88c0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxyYWRpbyUyMGRqJTIwc3R1ZGlvJTIwbWljcm9waG9uZSUyMGhlYWRwaG9uZXMlMjBwb3J0cmFpdHxlbnwwfHx8fDE3Njc1NTc1MzB8MA&ixlib=rb-4.1.0&q=85",
            "social_links": {"instagram": "@djtropic", "twitter": "@djtropic"},
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "MC Vibes",
            "bio": "Your afternoon host bringing positive energy and the latest Caribbean hits. Keeping the community connected through music.",
            "image_url": "https://images.unsplash.com/photo-1584985429577-659bd12ed736?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHw0fHxyYWRpbyUyMGRqJTIwc3R1ZGlvJTIwbWljcm9waG9uZSUyMGhlYWRwaG9uZXMlMjBwb3J0cmFpdHxlbnwwfHx8fDE3Njc1NTc1MzB8MA&ixlib=rb-4.1.0&q=85",
            "social_links": {"instagram": "@mcvibes", "facebook": "mcvibesofficial"},
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Empress Sound",
            "bio": "Queen of roots reggae and conscious music. Spreading love and unity through every selection.",
            "image_url": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
            "social_links": {"instagram": "@empresssound"},
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for dj in djs_data:
        await db.djs.insert_one(dj)
    
    dj_ids = [dj["id"] for dj in djs_data]
    dj_names = [dj["name"] for dj in djs_data]
    
    # Seed Shows
    shows_data = [
        {"title": "Morning Vibes", "description": "Wake up with the best Caribbean sounds", "dj_id": dj_ids[0], "dj_name": dj_names[0], "day_of_week": 0, "start_time": "06:00", "end_time": "10:00"},
        {"title": "Afternoon Heat", "description": "Hot tropical beats for your afternoon", "dj_id": dj_ids[1], "dj_name": dj_names[1], "day_of_week": 0, "start_time": "14:00", "end_time": "18:00"},
        {"title": "Roots Session", "description": "Deep reggae and conscious vibes", "dj_id": dj_ids[2], "dj_name": dj_names[2], "day_of_week": 0, "start_time": "20:00", "end_time": "00:00"},
        {"title": "Soca Madness", "description": "Non-stop soca and carnival energy", "dj_id": dj_ids[0], "dj_name": dj_names[0], "day_of_week": 1, "start_time": "06:00", "end_time": "10:00"},
        {"title": "Dancehall Explosion", "description": "Latest dancehall hits and classics", "dj_id": dj_ids[1], "dj_name": dj_names[1], "day_of_week": 1, "start_time": "14:00", "end_time": "18:00"},
        {"title": "Lovers Rock", "description": "Smooth reggae love songs", "dj_id": dj_ids[2], "dj_name": dj_names[2], "day_of_week": 1, "start_time": "20:00", "end_time": "00:00"},
        {"title": "Caribbean Mix", "description": "Mix of all Caribbean genres", "dj_id": dj_ids[0], "dj_name": dj_names[0], "day_of_week": 2, "start_time": "06:00", "end_time": "10:00"},
        {"title": "Throwback Thursday", "description": "Classic Caribbean hits from the past", "dj_id": dj_ids[1], "dj_name": dj_names[1], "day_of_week": 3, "start_time": "14:00", "end_time": "18:00"},
        {"title": "Friday Fete", "description": "Weekend party starter", "dj_id": dj_ids[0], "dj_name": dj_names[0], "day_of_week": 4, "start_time": "18:00", "end_time": "00:00"},
        {"title": "Weekend Bashment", "description": "All day party vibes", "dj_id": dj_ids[1], "dj_name": dj_names[1], "day_of_week": 5, "start_time": "12:00", "end_time": "20:00"},
        {"title": "Sunday Chill", "description": "Relaxing Sunday selections", "dj_id": dj_ids[2], "dj_name": dj_names[2], "day_of_week": 6, "start_time": "10:00", "end_time": "18:00"},
    ]
    
    for show in shows_data:
        show["id"] = str(uuid.uuid4())
        show["is_live"] = False
        show["image_url"] = None
        show["created_at"] = datetime.now(timezone.utc).isoformat()
        await db.shows.insert_one(show)
    
    # Seed Partners
    partners_data = [
        {
            "id": str(uuid.uuid4()),
            "name": "RoadBlock Radio",
            "description": "Blazin Caribbean Vibez - Your source for the hottest Caribbean music 24/7",
            "logo_url": "https://customer-assets.emergentagent.com/job_caribzone-stream/artifacts/fya1my5d_RoadBlock%20Logo.jpg",
            "website_url": "https://roadblockradio.com",
            "stream_url": "",
            "location": "Caribbean",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for partner in partners_data:
        await db.partners.insert_one(partner)
    
    return {"message": "Data seeded successfully", "djs": len(djs_data), "shows": len(shows_data), "partners": len(partners_data)}

# Include the router
app.include_router(api_router)

# Health check endpoint for Kubernetes (must be at root level, not under /api)
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
