import React, { useEffect, useState, useRef, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import axios from "axios";
import { Play, Pause, Volume2, VolumeX, Radio, Calendar, Users, MessageSquare, Share2, Send, Twitter, Facebook, Link2, Settings, Info, Handshake, Newspaper, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Toaster, toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const STREAM_URL = "https://streaming.radio.co/sf580447ed/low";

// Generate or get visitor ID
const getVisitorId = () => {
  let visitorId = localStorage.getItem('caribzone_visitor_id');
  if (!visitorId) {
    visitorId = 'v_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem('caribzone_visitor_id', visitorId);
  }
  return visitorId;
};

// Analytics tracking functions
const trackPageView = async (page) => {
  try {
    await axios.post(`${API}/analytics/pageview`, {
      page,
      visitor_id: getVisitorId(),
      referrer: document.referrer || null
    });
  } catch (e) {
    console.log('Analytics error:', e);
  }
};

const trackEvent = async (eventType, metadata = {}) => {
  try {
    await axios.post(`${API}/analytics/event`, {
      event_type: eventType,
      visitor_id: getVisitorId(),
      metadata
    });
  } catch (e) {
    console.log('Analytics error:', e);
  }
};

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        console.log('ServiceWorker registered:', registration.scope);
      })
      .catch((error) => {
        console.log('ServiceWorker registration failed:', error);
      });
  });
}

// Media Session API helper
const updateMediaSession = (nowPlaying, isPlaying, onPlay, onPause) => {
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: nowPlaying.show_name || 'CaribZone Radio',
      artist: nowPlaying.dj_name || 'CaribZone DJ',
      album: 'Caribbean Vibes 24/7',
      artwork: [
        { src: 'https://customer-assets.emergentagent.com/job_caribzone-stream/artifacts/00dg549b_CaribZone%20Logo.png', sizes: '512x512', type: 'image/png' }
      ]
    });

    navigator.mediaSession.setActionHandler('play', onPlay);
    navigator.mediaSession.setActionHandler('pause', onPause);
    navigator.mediaSession.setActionHandler('stop', onPause);
    
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }
};

// Audio Context for player
const AudioPlayerContext = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [nowPlaying, setNowPlaying] = useState({
    title: "CaribZone Live Radio",
    artist: "Various Artists",
    show_name: "RoadBlock Radio - Blazin Caribbean Music 24/7",
    dj_name: "CaribZone DJ",
    listeners: 0
  });
  const audioRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const shouldReconnect = useRef(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const fetchNowPlaying = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/stream/now-playing`);
      setNowPlaying(res.data);
    } catch (e) {
      console.error("Error fetching now playing:", e);
    }
  }, []);

  useEffect(() => {
    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, 30000);
    return () => clearInterval(interval);
  }, [fetchNowPlaying]);

  // Auto-reconnect function
  const attemptReconnect = useCallback(async () => {
    if (!shouldReconnect.current || reconnectAttempts.current >= maxReconnectAttempts) {
      if (reconnectAttempts.current >= maxReconnectAttempts) {
        toast.error("Stream connection lost. Click play to reconnect.");
        setIsPlaying(false);
        setIsReconnecting(false);
        shouldReconnect.current = false;
      }
      return;
    }

    reconnectAttempts.current += 1;
    setIsReconnecting(true);
    console.log(`Reconnect attempt ${reconnectAttempts.current}/${maxReconnectAttempts}`);

    try {
      if (audioRef.current) {
        audioRef.current.src = STREAM_URL + "?reconnect=" + Date.now();
        audioRef.current.load();
        await audioRef.current.play();
        reconnectAttempts.current = 0;
        setIsReconnecting(false);
        toast.success("Stream reconnected!");
      }
    } catch (e) {
      console.error("Reconnect failed:", e);
      // Try again after a delay
      setTimeout(attemptReconnect, 2000 * reconnectAttempts.current);
    }
  }, []);

  // Setup audio event listeners for auto-reconnect
  const handleAudioRef = useCallback((element) => {
    audioRef.current = element;
    if (element) {
      element.volume = volume;
      
      // Handle stream errors
      element.onerror = (e) => {
        console.error("Audio error:", e);
        if (shouldReconnect.current) {
          attemptReconnect();
        }
      };

      // Handle stream stall (buffering too long)
      element.onstalled = () => {
        console.log("Stream stalled, attempting recovery...");
        if (shouldReconnect.current && !isReconnecting) {
          attemptReconnect();
        }
      };

      // Handle playback ended unexpectedly
      element.onended = () => {
        console.log("Stream ended unexpectedly");
        if (shouldReconnect.current) {
          attemptReconnect();
        }
      };

      // Handle waiting for data
      element.onwaiting = () => {
        console.log("Waiting for stream data...");
      };

      // Handle playback started
      element.onplaying = () => {
        setIsReconnecting(false);
        reconnectAttempts.current = 0;
      };
    }
  }, [volume, attemptReconnect, isReconnecting]);

  const togglePlay = async () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      shouldReconnect.current = false;
      audioRef.current.pause();
      audioRef.current.src = "";
      setIsPlaying(false);
      setIsReconnecting(false);
      reconnectAttempts.current = 0;
    } else {
      setIsLoading(true);
      try {
        // Fresh connection with cache busting
        audioRef.current.src = STREAM_URL + "?t=" + Date.now();
        audioRef.current.load();
        await audioRef.current.play();
        setIsPlaying(true);
        shouldReconnect.current = true;
        reconnectAttempts.current = 0;
        toast.success("Now streaming CaribZone Radio!");
      } catch (e) {
        console.error("Playback failed:", e);
        toast.error("Playback failed. Click play to try again.");
        setIsPlaying(false);
        shouldReconnect.current = false;
      } finally {
        setIsLoading(false);
      }
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  // Update Media Session when state changes
  useEffect(() => {
    updateMediaSession(nowPlaying, isPlaying, 
      () => { if (!isPlaying) togglePlay(); },
      () => { if (isPlaying) togglePlay(); }
    );
  }, [nowPlaying, isPlaying]);

  return (
    <>
      <audio 
        ref={handleAudioRef}
        preload="none"
      />
      {children({ isPlaying, togglePlay, volume, setVolume, isMuted, toggleMute, nowPlaying, isLoading, isReconnecting })}
    </>
  );
};

// Visualizer Component
const AudioVisualizer = ({ isPlaying }) => {
  return (
    <div className="visualizer" data-testid="audio-visualizer">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={`visualizer-bar ${isPlaying ? 'audio-bar' : ''}`}
          style={{ height: isPlaying ? undefined : '8px' }}
        />
      ))}
    </div>
  );
};

// Navigation Component
const Navigation = () => {
  const location = useLocation();
  
  // Track page views on route change
  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);
  
  return (
    <nav className="sticky top-0 z-40 bg-carib-night/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex items-center gap-2">
            <img 
              src="https://customer-assets.emergentagent.com/job_caribzone-radio/artifacts/0vj8y3fo_CaribZone%20Logo.png" 
              alt="CaribZone Radio" 
              className="h-12 w-auto"
            />
          </NavLink>
          <div className="flex items-center gap-1 overflow-x-auto">
            <NavLink to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} data-testid="nav-home">
              <Radio className="w-4 h-4 inline mr-1" /> Live
            </NavLink>
            <NavLink to="/schedule" className={`nav-link ${location.pathname === '/schedule' ? 'active' : ''}`} data-testid="nav-schedule">
              <Calendar className="w-4 h-4 inline mr-1" /> Schedule
            </NavLink>
            <NavLink to="/djs" className={`nav-link ${location.pathname === '/djs' ? 'active' : ''}`} data-testid="nav-djs">
              <Users className="w-4 h-4 inline mr-1" /> DJs
            </NavLink>
            <NavLink to="/news" className={`nav-link ${location.pathname === '/news' ? 'active' : ''}`} data-testid="nav-news">
              <Newspaper className="w-4 h-4 inline mr-1" /> News
            </NavLink>
            <NavLink to="/wellness" className={`nav-link ${location.pathname === '/wellness' ? 'active' : ''}`} data-testid="nav-wellness">
              <Heart className="w-4 h-4 inline mr-1" /> Wellness
            </NavLink>
            <NavLink to="/partners" className={`nav-link ${location.pathname === '/partners' ? 'active' : ''}`} data-testid="nav-partners">
              <Handshake className="w-4 h-4 inline mr-1" /> Partners
            </NavLink>
            <NavLink to="/about" className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`} data-testid="nav-about">
              <Info className="w-4 h-4 inline mr-1" /> About
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Fixed Audio Player Component
const AudioPlayer = ({ isPlaying, togglePlay, volume, setVolume, isMuted, toggleMute, nowPlaying, isLoading, isReconnecting }) => {
  const shareUrl = encodeURIComponent(window.location.href);
  const shareText = encodeURIComponent(`🎵 Listening to ${nowPlaying.show_name} on CaribZone Radio! Tune in now!`);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="player-container" data-testid="audio-player">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Now Playing Info */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="relative">
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br from-carib-sea to-carib-sunset flex items-center justify-center ${isPlaying && !isReconnecting ? 'animate-pulse-glow' : ''}`}>
                <Radio className="w-6 h-6 text-white" />
              </div>
              {isPlaying && !isReconnecting && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full live-indicator" />
              )}
              {isReconnecting && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-500 rounded-full animate-pulse" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {isPlaying && !isReconnecting && <span className="label-uppercase text-red-400 live-indicator">LIVE</span>}
                {isLoading && <span className="label-uppercase text-carib-sea">CONNECTING...</span>}
                {isReconnecting && <span className="label-uppercase text-yellow-400 animate-pulse">RECONNECTING...</span>}
                <AudioVisualizer isPlaying={isPlaying && !isReconnecting} />
              </div>
              <h4 className="font-syne font-bold text-white truncate">{nowPlaying.show_name}</h4>
              <p className="text-sm text-slate-400 truncate">with {nowPlaying.dj_name}</p>
            </div>
          </div>

          {/* Play Controls */}
          <div className="flex items-center gap-4">
            <Button
              onClick={togglePlay}
              disabled={isLoading}
              className="w-14 h-14 rounded-full bg-carib-sea hover:bg-cyan-400 text-black shadow-[0_0_20px_rgba(6,182,212,0.5)] hover:shadow-[0_0_30px_rgba(6,182,212,0.7)] transition-shadow disabled:opacity-50"
              data-testid="play-pause-btn"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isLoading || isReconnecting ? (
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 ml-1" />
              )}
            </Button>
          </div>

          {/* Volume & Share */}
          <div className="hidden md:flex items-center gap-4 flex-1 justify-end">
            <div className="flex items-center gap-2 w-32">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
                className="text-slate-400 hover:text-white"
                data-testid="mute-btn"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </Button>
              <Slider
                value={[isMuted ? 0 : volume * 100]}
                max={100}
                step={1}
                onValueChange={(val) => setVolume(val[0] / 100)}
                className="w-20"
                data-testid="volume-slider"
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" data-testid="share-btn" aria-label="Share">
                  <Share2 className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-slate-900 border-white/10">
                <DropdownMenuItem asChild>
                  <a href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 cursor-pointer">
                    <Twitter className="w-4 h-4" /> Twitter
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 cursor-pointer">
                    <Facebook className="w-4 h-4" /> Facebook
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={copyLink} className="flex items-center gap-2 cursor-pointer">
                  <Link2 className="w-4 h-4" /> Copy Link
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <span className="text-sm text-slate-500">{nowPlaying.listeners} listening</span>

            {/* Powered by CaribZoneTopup */}
            <a 
              href="https://www.CaribZoneTopup.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 ml-4 hover:opacity-80 transition-opacity"
              data-testid="powered-by-link"
            >
              <span className="text-xs text-slate-500">Powered by</span>
              <img 
                src="https://customer-assets.emergentagent.com/job_caribzone-stream/artifacts/x3gsylec_CaribZoneTopup%20Logo.jpg" 
                alt="CaribZone Topup" 
                className="h-8 w-auto rounded"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// Chat Component
const ChatSection = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [username, setUsername] = useState(() => localStorage.getItem("carib_username") || "");
  const [showNameInput, setShowNameInput] = useState(!localStorage.getItem("carib_username"));
  const scrollRef = useRef(null);
  const wsRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/chat/messages?limit=50`);
      setMessages(res.data);
    } catch (e) {
      console.error("Error fetching messages:", e);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
    
    // WebSocket connection
    const wsUrl = BACKEND_URL.replace(/^http/, 'ws') + '/ws/chat';
    wsRef.current = new WebSocket(wsUrl);
    
    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message') {
        setMessages(prev => [...prev, {
          ...data.data,
          created_at: data.data.created_at
        }]);
      }
    };

    wsRef.current.onerror = () => {
      console.log("WebSocket error, falling back to polling");
    };

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [fetchMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const setUsernamePermanent = () => {
    if (username.trim()) {
      localStorage.setItem("carib_username", username.trim());
      setShowNameInput(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !username.trim()) return;

    try {
      await axios.post(`${API}/chat/messages`, {
        username: username.trim(),
        message: newMessage.trim()
      });
      setNewMessage("");
    } catch (e) {
      console.error("Error sending message:", e);
      toast.error("Failed to send message");
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (showNameInput) {
    return (
      <div className="glass-card p-6 space-y-4" data-testid="chat-username-input">
        <h3 className="font-syne font-bold text-lg text-white">Join the Chat</h3>
        <p className="text-slate-400 text-sm">Enter your display name to start chatting with other listeners</p>
        <Input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Your name..."
          className="bg-slate-950/50 border-white/10"
          onKeyDown={(e) => e.key === 'Enter' && setUsernamePermanent()}
          data-testid="username-input"
        />
        <Button onClick={setUsernamePermanent} className="btn-primary w-full" data-testid="join-chat-btn">
          Join Chat
        </Button>
      </div>
    );
  }

  return (
    <div className="glass-card flex flex-col h-[500px]" data-testid="chat-section">
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-carib-sea" />
            <h3 className="font-syne font-bold text-white">Live Chat</h3>
          </div>
          <span className="text-xs text-slate-500">{messages.length} messages</span>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className="chat-message" data-testid="chat-message">
              <div className="flex items-center justify-between">
                <span className="username">{msg.username}</span>
                <span className="time">{formatTime(msg.created_at)}</span>
              </div>
              <p className="message">{msg.message}</p>
            </div>
          ))}
          {messages.length === 0 && (
            <p className="text-center text-slate-500 py-8">No messages yet. Be the first to say hi!</p>
          )}
        </div>
      </ScrollArea>

      <form onSubmit={sendMessage} className="p-4 border-t border-white/5">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="bg-slate-950/50 border-white/10 flex-1"
            data-testid="chat-input"
          />
          <Button type="submit" size="icon" className="bg-carib-sea hover:bg-cyan-400 text-black" data-testid="send-message-btn" aria-label="Send message">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
};

// Upcoming Live Streams Section
const UpcomingStreamsSection = () => {
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStreams = async () => {
      try {
        const res = await axios.get(`${API}/livestreams/upcoming?limit=3`);
        setStreams(res.data);
      } catch (e) {
        console.error("Error fetching upcoming streams:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchStreams();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  if (loading) {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-carib-sea" />
          <h3 className="font-syne font-bold text-lg text-white">Upcoming Live Streams</h3>
        </div>
        <div className="animate-pulse space-y-3">
          <div className="h-16 bg-slate-800/50 rounded-lg" />
          <div className="h-16 bg-slate-800/50 rounded-lg" />
        </div>
      </div>
    );
  }

  if (streams.length === 0) {
    return (
      <div className="glass-card p-6" data-testid="upcoming-streams-empty">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-carib-sea" />
          <h3 className="font-syne font-bold text-lg text-white">Upcoming Live Streams</h3>
        </div>
        <p className="text-slate-500 text-sm text-center py-4">No upcoming streams scheduled. Check back soon!</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6" data-testid="upcoming-streams-section">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-carib-sea" />
        <h3 className="font-syne font-bold text-lg text-white">Upcoming Live Streams</h3>
      </div>
      <div className="space-y-3">
        {streams.map((stream) => (
          <div 
            key={stream.id} 
            className="flex items-center gap-4 p-3 bg-slate-950/50 rounded-lg hover:bg-slate-950/70 transition-colors"
            data-testid="upcoming-stream-item"
          >
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-carib-sea/20 to-carib-sunset/20 flex items-center justify-center flex-shrink-0">
              <Play className="w-5 h-5 text-carib-sea" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-white truncate">{stream.title}</h4>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                {stream.dj_name && <span>with {stream.dj_name}</span>}
                {stream.dj_name && <span>•</span>}
                <span>{formatDate(stream.scheduled_date)}</span>
                <span>•</span>
                <span>{formatTime(stream.scheduled_time)}</span>
              </div>
            </div>
            {stream.is_featured && (
              <span className="px-2 py-1 bg-carib-sunset/20 text-carib-sunset text-xs font-semibold rounded-full flex-shrink-0">
                Featured
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Upcoming Live Streams Sidebar (for homepage)
const UpcomingStreamsSidebar = () => {
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStreams = async () => {
      try {
        const res = await axios.get(`${API}/livestreams/upcoming?limit=10`);
        setStreams(res.data);
      } catch (e) {
        console.error("Error fetching upcoming streams:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchStreams();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  if (loading) {
    return (
      <div data-testid="upcoming-streams-sidebar">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-carib-sea" />
          <h3 className="font-syne font-bold text-base text-white">Up Next</h3>
        </div>
        <div className="animate-pulse space-y-3">
          <div className="h-16 bg-slate-800/50 rounded-lg" />
          <div className="h-16 bg-slate-800/50 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div data-testid="upcoming-streams-sidebar">
      <div className="flex items-center gap-2 mb-4 pt-4 border-t border-slate-700">
        <Calendar className="w-4 h-4 text-carib-sea" />
        <h3 className="font-syne font-bold text-base text-white">Up Next</h3>
      </div>
      
      {streams.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-slate-500 text-sm">No upcoming streams</p>
        </div>
      ) : (
        <div className="space-y-3">
          {streams.slice(0, 3).map((stream, index) => (
            <div 
              key={stream.id} 
              className={`p-3 rounded-lg transition-all ${
                index === 0 ? 'bg-carib-sea/10 border border-carib-sea/20' : 'bg-slate-800/30'
              }`}
              data-testid="upcoming-stream-sidebar-item"
            >
              <h4 className="font-semibold text-white text-sm mb-1 line-clamp-1">{stream.title}</h4>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-carib-sea">{formatDate(stream.scheduled_date)}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">{formatTime(stream.scheduled_time)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* YouTube Channel Link */}
      <a 
        href="https://www.youtube.com/@Caribzone" 
        target="_blank" 
        rel="noopener noreferrer"
        className="mt-4 block p-3 rounded-lg bg-red-600/10 border border-red-500/20 hover:border-red-500/40 transition-all group"
        data-testid="youtube-channel-link"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-white font-medium text-xs group-hover:text-red-400 transition-colors">YouTube Channel</p>
            <p className="text-slate-500 text-xs">Past shows</p>
          </div>
        </div>
      </a>
    </div>
  );
};

// Home Page - Newspaper Style Layout
const HomePage = () => {
  const [jamaicaNews, setJamaicaNews] = useState([]);
  const [customStories, setCustomStories] = useState([]);
  const [featuredStories, setFeaturedStories] = useState([]);
  const [loadingNews, setLoadingNews] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const [jamaicaRes, storiesRes, healthRes] = await Promise.all([
          axios.get(`${API}/news/jamaica`),
          axios.get(`${API}/stories`),
          axios.get(`${API}/health-news?limit=5`)
        ]);
        setJamaicaNews(jamaicaRes.data);
        setCustomStories(storiesRes.data);
        setFeaturedStories(healthRes.data);
      } catch (e) {
        console.error("Error fetching news:", e);
      } finally {
        setLoadingNews(false);
      }
    };
    fetchNews();
  }, []);

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return "";
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now - date;
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      if (diffHours < 1) return "Just now";
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return "";
    }
  };

  // Combine custom stories with Jamaica news, prioritizing breaking/featured
  const breakingStories = customStories.filter(s => s.is_breaking);
  const featuredCustom = customStories.filter(s => s.is_featured && !s.is_breaking);
  const regularCustom = customStories.filter(s => !s.is_featured && !s.is_breaking);
  
  const mainStory = breakingStories[0] || featuredCustom[0] || jamaicaNews[0];
  const isMainCustom = breakingStories[0] || featuredCustom[0];
  
  const secondaryStories = [
    ...breakingStories.slice(1),
    ...featuredCustom.slice(isMainCustom ? 1 : 0),
    ...jamaicaNews.slice(isMainCustom ? 0 : 1)
  ].slice(0, 3);
  
  const moreStories = [...regularCustom, ...jamaicaNews.slice(4)].slice(0, 8);

  return (
    <div className="main-content animate-fade-in" data-testid="home-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Masthead */}
        <header className="text-center border-b border-slate-700 pb-4 mb-6">
          <div className="flex justify-center mb-2">
            <img 
              src="https://customer-assets.emergentagent.com/job_caribzone-radio/artifacts/0vj8y3fo_CaribZone%20Logo.png" 
              alt="CaribZone - Connecting The Diaspora To Home" 
              className="h-20 sm:h-24 w-auto"
            />
          </div>
          <p className="text-slate-500 text-sm">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </header>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Main News Content - Left Side */}
          <div className="lg:col-span-8">
            {/* Top Section - Main Story + Secondary */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Main Featured Story */}
              {loadingNews ? (
                <div className="md:col-span-2 animate-pulse">
                  <div className="h-8 bg-slate-800 rounded w-3/4 mb-4" />
                  <div className="h-4 bg-slate-800 rounded w-full mb-2" />
                  <div className="h-4 bg-slate-800 rounded w-2/3" />
                </div>
              ) : mainStory ? (
                <a 
                  href={mainStory.link || mainStory.source_url || "#"} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="md:col-span-2 group border-b border-slate-700 pb-6"
                >
                  {mainStory.is_breaking && (
                    <span className="inline-block px-3 py-1 bg-red-500 text-white text-xs font-bold rounded mb-2 animate-pulse">
                      BREAKING NEWS
                    </span>
                  )}
                  <span className="label-uppercase text-carib-sea mb-2 block">
                    {mainStory.category || (isMainCustom ? 'CaribZone News' : 'Jamaica News')}
                  </span>
                  <h1 className="font-syne text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 group-hover:text-carib-sea transition-colors leading-tight">
                    {mainStory.title}
                  </h1>
                  <p className="text-slate-400 text-base leading-relaxed mb-3">
                    {mainStory.summary}
                  </p>
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <span className="text-carib-sunset font-medium">{mainStory.source || mainStory.source_name}</span>
                    <span>•</span>
                    <span>{formatTimeAgo(mainStory.published_at || mainStory.published_date)}</span>
                    {mainStory.author && (
                      <>
                        <span>•</span>
                        <span>By {mainStory.author}</span>
                      </>
                    )}
                  </div>
                </a>
              ) : null}

              {/* Secondary Stories */}
              {secondaryStories.map((story, idx) => (
                <a 
                  key={story.id || idx}
                  href={story.link || story.source_url || "#"} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group border-b border-slate-700/50 pb-4"
                >
                  {story.is_breaking && (
                    <span className="inline-block px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded mb-2">
                      BREAKING
                    </span>
                  )}
                  <h3 className="font-syne text-lg font-bold text-white mb-2 group-hover:text-carib-sea transition-colors line-clamp-2">
                    {story.title}
                  </h3>
                  <p className="text-slate-500 text-sm line-clamp-2 mb-2">
                    {story.summary}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span>{story.source || story.source_name}</span>
                    <span>•</span>
                    <span>{formatTimeAgo(story.published_at || story.published_date)}</span>
                  </div>
                </a>
              ))}
            </div>

            {/* More Stories Section */}
            <div className="border-t border-slate-700 pt-6">
              <h2 className="font-syne text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-carib-sea" />
                More Caribbean News
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {moreStories.map((story, idx) => (
                  <a 
                    key={story.id || idx}
                    href={story.link || story.source_url || "#"} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex gap-3 group p-3 rounded-lg hover:bg-slate-800/30 transition-colors"
                  >
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${story.source_name ? 'bg-carib-sea' : 'bg-carib-sunset'}`} />
                    <div>
                      <h4 className="font-semibold text-white text-sm group-hover:text-carib-sea transition-colors line-clamp-2">
                        {story.title}
                      </h4>
                      <span className="text-xs text-slate-600">{story.source || story.source_name}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Featured Stories / UrbanWellness Section */}
            {featuredStories.length > 0 && (
              <div className="border-t border-slate-700 pt-6 mt-6">
                <h2 className="font-syne text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-carib-sunset" />
                  UrbanWellness
                </h2>
                <div className="space-y-3">
                  {featuredStories.slice(0, 3).map((story) => (
                    <a 
                      key={story.id}
                      href={story.source_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex gap-4 group p-4 glass-card hover:border-carib-sunset/30 transition-all"
                    >
                      <Heart className="w-8 h-8 text-carib-sunset/50 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-semibold text-white group-hover:text-carib-sunset transition-colors line-clamp-2">
                          {story.title}
                        </h4>
                        <p className="text-sm text-slate-500 line-clamp-2 mt-1">{story.excerpt}</p>
                        <span className="text-xs text-slate-600 mt-2 block">{story.source_name}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Powered by CaribZoneTopup */}
            <a 
              href="https://www.CaribZoneTopup.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="glass-card p-4 flex flex-col items-center justify-center gap-2 hover:border-carib-sea/30 transition-all group mt-6"
              data-testid="powered-by-home"
            >
              <div className="flex items-center gap-4">
                <span className="text-slate-400 group-hover:text-slate-300 transition-colors">Powered by</span>
                <img 
                  src="https://customer-assets.emergentagent.com/job_caribzone-stream/artifacts/x3gsylec_CaribZoneTopup%20Logo.jpg" 
                  alt="CaribZone Topup" 
                  className="h-12 w-auto rounded-lg group-hover:scale-105 transition-transform"
                />
              </div>
              <p className="text-carib-sea hover:text-cyan-400 text-sm font-medium transition-colors text-center">
                Click Here to Send Data Plans to Students in Jamaica
              </p>
            </a>
          </div>

          {/* Right Sidebar - Live Stream & Upcoming Shows */}
          <div className="lg:col-span-4 space-y-6">
            {/* Live Stream Card */}
            <div className="glass-card p-4 sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 bg-red-500 rounded-full live-indicator" />
                <span className="label-uppercase text-red-400">Live Now</span>
              </div>
              
              {/* Mixcloud Player Card */}
              <a 
                href="https://www.mixcloud.com/live/CaribZone/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 text-center group hover:from-slate-800 hover:to-slate-700 transition-all mb-4"
              >
                <div className="w-16 h-16 rounded-full bg-carib-sea/20 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 text-carib-sea fill-carib-sea" />
                </div>
                <h3 className="font-syne text-lg font-bold text-white mb-1">Watch CaribZone Live</h3>
                <p className="text-slate-400 text-sm mb-3">Stream CaribZone on Mixcloud</p>
                <span className="btn-primary px-4 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-2">
                  Open Stream →
                </span>
              </a>

              {/* Classic Radio Show */}
              <div className="mb-4">
                <h4 className="font-semibold text-white text-sm mb-2">Classic Radio Show</h4>
                <div className="rounded-lg overflow-hidden bg-slate-900">
                  <iframe 
                    width="100%" 
                    height="60" 
                    src="https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&mini=1&feed=%2FCaribZone%2Firielinks-mike-tries-to-find-love%2F" 
                    frameBorder="0" 
                    allow="encrypted-media; fullscreen; autoplay; idle-detection; speaker-selection; web-share;"
                    title="CaribZone Classic Radio Show"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Upcoming Shows */}
              <UpcomingStreamsSidebar />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Schedule Page
const SchedulePage = () => {
  const [shows, setShows] = useState([]);
  const [selectedDay, setSelectedDay] = useState(new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    const fetchShows = async () => {
      try {
        const res = await axios.get(`${API}/shows`);
        setShows(res.data);
      } catch (e) {
        console.error("Error fetching shows:", e);
      }
    };
    fetchShows();
  }, []);

  const filteredShows = shows.filter(show => show.day_of_week === selectedDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const isCurrentlyLive = (show) => {
    const now = new Date();
    const currentDay = now.getDay() === 0 ? 6 : now.getDay() - 1;
    const currentTime = now.toTimeString().slice(0, 5);
    return show.day_of_week === currentDay && 
           show.start_time <= currentTime && 
           show.end_time >= currentTime;
  };

  return (
    <div className="main-content animate-fade-in" data-testid="schedule-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <span className="label-uppercase text-carib-sea mb-2 block">Programming Guide</span>
          <h1 className="font-syne text-4xl font-bold text-white">Show Schedule</h1>
          <p className="text-slate-400 mt-2">Tune in to your favorite shows throughout the week</p>
        </div>

        <Tabs value={String(selectedDay)} onValueChange={(v) => setSelectedDay(Number(v))} className="w-full">
          <TabsList className="bg-slate-900/50 border border-white/5 p-1 rounded-xl mb-8 flex flex-wrap justify-start gap-1">
            {days.map((day, index) => (
              <TabsTrigger
                key={index}
                value={String(index)}
                className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-4 py-2 text-sm"
                data-testid={`day-tab-${index}`}
              >
                {day.slice(0, 3)}
              </TabsTrigger>
            ))}
          </TabsList>

          {days.map((day, dayIndex) => (
            <TabsContent key={dayIndex} value={String(dayIndex)} className="space-y-4">
              <h2 className="font-syne text-2xl font-bold text-white mb-4">{day}</h2>
              {filteredShows.length > 0 ? (
                <div className="grid gap-4">
                  {filteredShows.map((show) => (
                    <div
                      key={show.id}
                      className={`schedule-card ${isCurrentlyLive(show) ? 'is-live' : ''}`}
                      data-testid="schedule-card"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            {isCurrentlyLive(show) && (
                              <span className="label-uppercase text-red-400 flex items-center gap-1">
                                <span className="w-2 h-2 bg-red-500 rounded-full live-indicator" />
                                LIVE
                              </span>
                            )}
                            <span className="text-carib-sea font-mono text-sm">
                              {show.start_time} - {show.end_time}
                            </span>
                          </div>
                          <h3 className="font-syne text-xl font-bold text-white">{show.title}</h3>
                          <p className="text-slate-400 text-sm mt-1">{show.description}</p>
                          <p className="text-carib-sunset text-sm mt-2">with {show.dj_name}</p>
                        </div>
                        <Calendar className="w-6 h-6 text-slate-600" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass-card p-8 text-center">
                  <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No shows scheduled for {day}</p>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
};

// DJs Page
const DJsPage = () => {
  const [djs, setDjs] = useState([]);

  useEffect(() => {
    const fetchDJs = async () => {
      try {
        const res = await axios.get(`${API}/djs`);
        setDjs(res.data);
      } catch (e) {
        console.error("Error fetching DJs:", e);
      }
    };
    fetchDJs();
  }, []);

  return (
    <div className="main-content animate-fade-in" data-testid="djs-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <span className="label-uppercase text-carib-sunset mb-2 block">Meet The Team</span>
          <h1 className="font-syne text-4xl font-bold text-white">Our DJs</h1>
          <p className="text-slate-400 mt-2">The voices and selectors behind the music</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {djs.map((dj) => (
            <div key={dj.id} className="dj-card" data-testid="dj-card">
              <div className="image-container aspect-square">
                <img
                  src={dj.image_url}
                  alt={dj.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 relative -mt-16 z-10">
                <h3 className="font-syne text-2xl font-bold text-white mb-2">{dj.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{dj.bio}</p>
                
                {dj.social_links && Object.keys(dj.social_links).length > 0 && (
                  <div className="flex gap-2">
                    {dj.social_links.instagram && (
                      <a
                        href={`https://instagram.com/${dj.social_links.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="share-btn"
                        aria-label="Instagram"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                      </a>
                    )}
                    {dj.social_links.twitter && (
                      <a
                        href={`https://twitter.com/${dj.social_links.twitter.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="share-btn"
                        aria-label="Twitter"
                      >
                        <Twitter className="w-4 h-4" />
                      </a>
                    )}
                    {dj.social_links.facebook && (
                      <a
                        href={`https://facebook.com/${dj.social_links.facebook}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="share-btn"
                        aria-label="Facebook"
                      >
                        <Facebook className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {djs.length === 0 && (
            <div className="col-span-full glass-card p-8 text-center">
              <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">Loading DJs...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main App
function App() {
  useEffect(() => {
    // Seed data on first load
    const seedData = async () => {
      try {
        await axios.post(`${API}/seed`);
      } catch (e) {
        console.log("Seed already done or failed:", e);
      }
    };
    seedData();
  }, []);

  return (
    <div className="App">
      <div className="app-background" />
      <div className="noise-overlay fixed inset-0 z-0" />
      
      <BrowserRouter>
        <Routes>
          <Route path="/admin" element={
            <React.Suspense fallback={<div className="min-h-screen bg-carib-night flex items-center justify-center"><div className="w-8 h-8 border-2 border-carib-sea border-t-transparent rounded-full animate-spin" /></div>}>
              <AdminPage />
            </React.Suspense>
          } />
          <Route path="/*" element={
            <AudioPlayerContext>
              {(playerProps) => (
                <>
                  <Navigation />
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/schedule" element={<SchedulePage />} />
                    <Route path="/djs" element={<DJsPage />} />
                    <Route path="/news" element={
                      <React.Suspense fallback={<PageLoader />}>
                        <NewsPage />
                      </React.Suspense>
                    } />
                    <Route path="/wellness" element={
                      <React.Suspense fallback={<PageLoader />}>
                        <UrbanWellnessPage />
                      </React.Suspense>
                    } />
                    <Route path="/partners" element={
                      <React.Suspense fallback={<PageLoader />}>
                        <PartnersPage />
                      </React.Suspense>
                    } />
                    <Route path="/about" element={
                      <React.Suspense fallback={<PageLoader />}>
                        <AboutPage />
                      </React.Suspense>
                    } />
                    <Route path="/privacy" element={
                      <React.Suspense fallback={<PageLoader />}>
                        <PrivacyPolicyPage />
                      </React.Suspense>
                    } />
                    <Route path="/terms" element={
                      <React.Suspense fallback={<PageLoader />}>
                        <TermsPage />
                      </React.Suspense>
                    } />
                  </Routes>
                  <AudioPlayer {...playerProps} />
                </>
              )}
            </AudioPlayerContext>
          } />
        </Routes>
      </BrowserRouter>
      
      <Toaster position="top-right" richColors />
    </div>
  );
}

// Page loader component
const PageLoader = () => (
  <div className="min-h-screen bg-carib-night flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-carib-sea border-t-transparent rounded-full animate-spin" />
  </div>
);

// Lazy load pages
const AdminPage = React.lazy(() => import("@/pages/AdminPage"));
const NewsPage = React.lazy(() => import("@/pages/NewsPage"));
const UrbanWellnessPage = React.lazy(() => import("@/pages/UrbanWellnessPage"));
const PartnersPage = React.lazy(() => import("@/pages/PartnersPage"));
const AboutPage = React.lazy(() => import("@/pages/AboutPage"));
const PrivacyPolicyPage = React.lazy(() => import("@/pages/PrivacyPolicyPage"));
const TermsPage = React.lazy(() => import("@/pages/TermsPage"));

export default App;
