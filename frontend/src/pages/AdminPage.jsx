import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Lock, Users, Calendar, MessageSquare, Plus, Trash2, Edit, Save, X, LogOut, Radio, Handshake, BarChart3, Video, Heart, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import AnalyticsPanel from "@/components/AnalyticsPanel";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const navigate = useNavigate();

  // Check if already logged in
  useEffect(() => {
    const savedPassword = sessionStorage.getItem("admin_password");
    if (savedPassword) {
      verifyPassword(savedPassword);
    }
  }, []);

  const verifyPassword = async (pwd) => {
    try {
      const res = await axios.post(`${API}/admin/verify`, { password: pwd });
      if (res.data.valid) {
        setIsAuthenticated(true);
        setAdminPassword(pwd);
        sessionStorage.setItem("admin_password", pwd);
      }
    } catch (e) {
      sessionStorage.removeItem("admin_password");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/admin/login`, { password });
      if (res.data.success) {
        setIsAuthenticated(true);
        setAdminPassword(password);
        sessionStorage.setItem("admin_password", password);
        toast.success("Welcome to Admin Panel");
      }
    } catch (e) {
      toast.error("Invalid password. Please try again.");
      setPassword("");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAdminPassword("");
    sessionStorage.removeItem("admin_password");
    toast.success("Logged out");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-carib-night flex items-center justify-center p-4">
        <div className="glass-card p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-carib-sea to-carib-sunset flex items-center justify-center">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-syne text-2xl font-bold text-white">Admin Login</h1>
            <p className="text-slate-400 mt-2">Enter password to access admin panel</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="bg-slate-950/50 border-white/10"
              data-testid="admin-password-input"
            />
            <Button type="submit" className="w-full btn-primary" data-testid="admin-login-btn">
              Login
            </Button>
          </form>
          
          <Button 
            variant="ghost" 
            className="w-full mt-4 text-slate-400"
            onClick={() => navigate("/")}
          >
            Back to Radio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-carib-night">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-carib-night/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Radio className="w-8 h-8 text-carib-sea" />
              <span className="font-syne font-bold text-xl text-white">CaribZone Admin</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate("/")} className="text-slate-400">
                View Site
              </Button>
              <Button variant="ghost" onClick={handleLogout} className="text-red-400">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="bg-slate-900/50 border border-white/5 p-1 rounded-xl mb-8 flex-wrap">
            <TabsTrigger value="analytics" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <BarChart3 className="w-4 h-4 mr-2" /> Analytics
            </TabsTrigger>
            <TabsTrigger value="stories" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <Newspaper className="w-4 h-4 mr-2" /> Stories
            </TabsTrigger>
            <TabsTrigger value="livestreams" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <Video className="w-4 h-4 mr-2" /> Live Streams
            </TabsTrigger>
            <TabsTrigger value="healthnews" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <Heart className="w-4 h-4 mr-2" /> Health News
            </TabsTrigger>
            <TabsTrigger value="djs" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <Users className="w-4 h-4 mr-2" /> DJs
            </TabsTrigger>
            <TabsTrigger value="shows" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <Calendar className="w-4 h-4 mr-2" /> Shows
            </TabsTrigger>
            <TabsTrigger value="chat" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <MessageSquare className="w-4 h-4 mr-2" /> Chat
            </TabsTrigger>
            <TabsTrigger value="partners" className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-6 py-2">
              <Handshake className="w-4 h-4 mr-2" /> Partners
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <AnalyticsPanel password={adminPassword} />
          </TabsContent>

          <TabsContent value="stories">
            <StoriesManager password={adminPassword} />
          </TabsContent>

          <TabsContent value="livestreams">
            <LiveStreamsManager password={adminPassword} />
          </TabsContent>

          <TabsContent value="healthnews">
            <HealthNewsManager password={adminPassword} />
          </TabsContent>

          <TabsContent value="djs">
            <DJsManager password={adminPassword} />
          </TabsContent>

          <TabsContent value="shows">
            <ShowsManager password={adminPassword} />
          </TabsContent>

          <TabsContent value="chat">
            <ChatManager password={adminPassword} />
          </TabsContent>

          <TabsContent value="partners">
            <PartnersManager password={adminPassword} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// DJs Manager Component
function DJsManager({ password }) {
  const [djs, setDjs] = useState([]);
  const [editingDj, setEditingDj] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState({
    name: "", bio: "", image_url: "", social_links: {}
  });

  const fetchDJs = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/djs`);
      setDjs(res.data);
    } catch (e) {
      toast.error("Failed to fetch DJs");
    }
  }, []);

  useEffect(() => { fetchDJs(); }, [fetchDJs]);

  const handleSave = async () => {
    try {
      if (editingDj) {
        await axios.put(`${API}/admin/djs/${editingDj.id}?password=${password}`, formData);
        toast.success("DJ updated");
      } else {
        await axios.post(`${API}/admin/djs?password=${password}`, formData);
        toast.success("DJ created");
      }
      fetchDJs();
      setEditingDj(null);
      setIsAddingNew(false);
      setFormData({ name: "", bio: "", image_url: "", social_links: {} });
    } catch (e) {
      toast.error("Failed to save DJ");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/djs/${id}?password=${password}`);
      toast.success("DJ deleted");
      fetchDJs();
    } catch (e) {
      toast.error("Failed to delete DJ");
    }
  };

  const startEdit = (dj) => {
    setEditingDj(dj);
    setFormData({
      name: dj.name,
      bio: dj.bio,
      image_url: dj.image_url,
      social_links: dj.social_links || {}
    });
    setIsAddingNew(true);
  };

  const startNew = () => {
    setEditingDj(null);
    setFormData({ name: "", bio: "", image_url: "", social_links: {} });
    setIsAddingNew(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-syne text-2xl font-bold text-white">Manage DJs</h2>
        <Button onClick={startNew} className="btn-primary" data-testid="add-dj-btn">
          <Plus className="w-4 h-4 mr-2" /> Add DJ
        </Button>
      </div>

      {isAddingNew && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-syne font-bold text-white">{editingDj ? 'Edit DJ' : 'New DJ'}</h3>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="DJ Name"
            className="bg-slate-950/50 border-white/10"
          />
          <Textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Bio"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            placeholder="Image URL"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.social_links.instagram || ""}
            onChange={(e) => setFormData({ ...formData, social_links: { ...formData.social_links, instagram: e.target.value } })}
            placeholder="Instagram handle (e.g., @djname)"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.social_links.twitter || ""}
            onChange={(e) => setFormData({ ...formData, social_links: { ...formData.social_links, twitter: e.target.value } })}
            placeholder="Twitter handle (e.g., @djname)"
            className="bg-slate-950/50 border-white/10"
          />
          <div className="flex gap-2">
            <Button onClick={handleSave} className="btn-primary">
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
            <Button variant="ghost" onClick={() => setIsAddingNew(false)} className="text-slate-400">
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {djs.map((dj) => (
          <div key={dj.id} className="glass-card p-4" data-testid="admin-dj-card">
            <div className="flex items-start gap-4">
              <img src={dj.image_url} alt={dj.name} className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <h4 className="font-syne font-bold text-white truncate">{dj.name}</h4>
                <p className="text-slate-400 text-sm line-clamp-2">{dj.bio}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button size="sm" variant="ghost" onClick={() => startEdit(dj)} className="text-carib-sea">
                <Edit className="w-4 h-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-slate-900 border-white/10">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete DJ?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(dj.id)} className="bg-red-500">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Shows Manager Component
function ShowsManager({ password }) {
  const [shows, setShows] = useState([]);
  const [djs, setDjs] = useState([]);
  const [editingShow, setEditingShow] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState({
    title: "", description: "", dj_id: "", dj_name: "", day_of_week: 0, start_time: "", end_time: ""
  });

  const fetchShows = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/shows`);
      setShows(res.data);
    } catch (e) {
      toast.error("Failed to fetch shows");
    }
  }, []);

  const fetchDJs = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/djs`);
      setDjs(res.data);
    } catch (e) {
      console.error("Failed to fetch DJs");
    }
  }, []);

  useEffect(() => { fetchShows(); fetchDJs(); }, [fetchShows, fetchDJs]);

  const handleSave = async () => {
    try {
      const selectedDj = djs.find(d => d.id === formData.dj_id);
      const dataToSave = {
        ...formData,
        dj_name: selectedDj?.name || formData.dj_name
      };
      
      if (editingShow) {
        await axios.put(`${API}/admin/shows/${editingShow.id}?password=${password}`, dataToSave);
        toast.success("Show updated");
      } else {
        await axios.post(`${API}/admin/shows?password=${password}`, dataToSave);
        toast.success("Show created");
      }
      fetchShows();
      setEditingShow(null);
      setIsAddingNew(false);
      setFormData({ title: "", description: "", dj_id: "", dj_name: "", day_of_week: 0, start_time: "", end_time: "" });
    } catch (e) {
      toast.error("Failed to save show");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/shows/${id}?password=${password}`);
      toast.success("Show deleted");
      fetchShows();
    } catch (e) {
      toast.error("Failed to delete show");
    }
  };

  const startEdit = (show) => {
    setEditingShow(show);
    setFormData({
      title: show.title,
      description: show.description,
      dj_id: show.dj_id,
      dj_name: show.dj_name,
      day_of_week: show.day_of_week,
      start_time: show.start_time,
      end_time: show.end_time
    });
    setIsAddingNew(true);
  };

  const startNew = () => {
    setEditingShow(null);
    setFormData({ title: "", description: "", dj_id: "", dj_name: "", day_of_week: 0, start_time: "", end_time: "" });
    setIsAddingNew(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-syne text-2xl font-bold text-white">Manage Shows</h2>
        <Button onClick={startNew} className="btn-primary" data-testid="add-show-btn">
          <Plus className="w-4 h-4 mr-2" /> Add Show
        </Button>
      </div>

      {isAddingNew && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-syne font-bold text-white">{editingShow ? 'Edit Show' : 'New Show'}</h3>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Show Title"
            className="bg-slate-950/50 border-white/10"
          />
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Description"
            className="bg-slate-950/50 border-white/10"
          />
          <Select value={formData.dj_id} onValueChange={(v) => setFormData({ ...formData, dj_id: v })}>
            <SelectTrigger className="bg-slate-950/50 border-white/10">
              <SelectValue placeholder="Select DJ" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/10">
              {djs.map((dj) => (
                <SelectItem key={dj.id} value={dj.id}>{dj.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={String(formData.day_of_week)} onValueChange={(v) => setFormData({ ...formData, day_of_week: parseInt(v) })}>
            <SelectTrigger className="bg-slate-950/50 border-white/10">
              <SelectValue placeholder="Select Day" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/10">
              {DAYS.map((day, i) => (
                <SelectItem key={i} value={String(i)}>{day}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="time"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              className="bg-slate-950/50 border-white/10"
            />
            <Input
              type="time"
              value={formData.end_time}
              onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
              className="bg-slate-950/50 border-white/10"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="btn-primary">
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
            <Button variant="ghost" onClick={() => setIsAddingNew(false)} className="text-slate-400">
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {DAYS.map((day, dayIndex) => {
          const dayShows = shows.filter(s => s.day_of_week === dayIndex).sort((a, b) => a.start_time.localeCompare(b.start_time));
          if (dayShows.length === 0) return null;
          
          return (
            <div key={dayIndex} className="glass-card p-4">
              <h3 className="font-syne font-bold text-carib-sea mb-3">{day}</h3>
              <div className="space-y-2">
                {dayShows.map((show) => (
                  <div key={show.id} className="flex items-center justify-between p-3 bg-slate-950/30 rounded-lg" data-testid="admin-show-card">
                    <div>
                      <span className="text-carib-sea font-mono text-sm">{show.start_time} - {show.end_time}</span>
                      <h4 className="font-bold text-white">{show.title}</h4>
                      <p className="text-slate-400 text-sm">with {show.dj_name}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => startEdit(show)} className="text-carib-sea">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="text-red-400">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-slate-900 border-white/10">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Show?</AlertDialogTitle>
                            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(show.id)} className="bg-red-500">Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Chat Manager Component
function ChatManager({ password }) {
  const [messages, setMessages] = useState([]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/chat/messages?limit=100`);
      setMessages(res.data);
    } catch (e) {
      toast.error("Failed to fetch messages");
    }
  }, []);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/chat/${id}?password=${password}`);
      toast.success("Message deleted");
      fetchMessages();
    } catch (e) {
      toast.error("Failed to delete message");
    }
  };

  const handleClearAll = async () => {
    try {
      await axios.delete(`${API}/admin/chat/clear/all?password=${password}`);
      toast.success("Chat cleared");
      fetchMessages();
    } catch (e) {
      toast.error("Failed to clear chat");
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-syne text-2xl font-bold text-white">Chat Moderation</h2>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="bg-red-500/20 text-red-400 hover:bg-red-500/30">
              <Trash2 className="w-4 h-4 mr-2" /> Clear All
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-slate-900 border-white/10">
            <AlertDialogHeader>
              <AlertDialogTitle>Clear all messages?</AlertDialogTitle>
              <AlertDialogDescription>This will delete all chat messages. This action cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleClearAll} className="bg-red-500">Clear All</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="glass-card p-4">
        <p className="text-slate-400 mb-4">{messages.length} messages</p>
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {messages.map((msg) => (
            <div key={msg.id} className="flex items-start justify-between p-3 bg-slate-950/30 rounded-lg" data-testid="admin-chat-message">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-carib-sea font-semibold">{msg.username}</span>
                  <span className="text-slate-500 text-xs">{formatTime(msg.created_at)}</span>
                </div>
                <p className="text-white mt-1">{msg.message}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(msg.id)} className="text-red-400 shrink-0">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          {messages.length === 0 && (
            <p className="text-center text-slate-500 py-8">No messages</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Partners Manager Component
function PartnersManager({ password }) {
  const [partners, setPartners] = useState([]);
  const [editingPartner, setEditingPartner] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState({
    name: "", description: "", logo_url: "", website_url: "", stream_url: "", location: ""
  });

  const fetchPartners = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/partners`);
      setPartners(res.data);
    } catch (e) {
      toast.error("Failed to fetch partners");
    }
  }, []);

  useEffect(() => { fetchPartners(); }, [fetchPartners]);

  const handleSave = async () => {
    try {
      if (editingPartner) {
        await axios.put(`${API}/admin/partners/${editingPartner.id}?password=${password}`, formData);
        toast.success("Partner updated");
      } else {
        await axios.post(`${API}/admin/partners?password=${password}`, formData);
        toast.success("Partner created");
      }
      fetchPartners();
      setEditingPartner(null);
      setIsAddingNew(false);
      setFormData({ name: "", description: "", logo_url: "", website_url: "", stream_url: "", location: "" });
    } catch (e) {
      toast.error("Failed to save partner");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/partners/${id}?password=${password}`);
      toast.success("Partner deleted");
      fetchPartners();
    } catch (e) {
      toast.error("Failed to delete partner");
    }
  };

  const startEdit = (partner) => {
    setEditingPartner(partner);
    setFormData({
      name: partner.name || "",
      description: partner.description || "",
      logo_url: partner.logo_url || "",
      website_url: partner.website_url || "",
      stream_url: partner.stream_url || "",
      location: partner.location || ""
    });
    setIsAddingNew(true);
  };

  const startNew = () => {
    setEditingPartner(null);
    setFormData({ name: "", description: "", logo_url: "", website_url: "", stream_url: "", location: "" });
    setIsAddingNew(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-syne text-2xl font-bold text-white">Manage Partners</h2>
        <Button onClick={startNew} className="btn-primary" data-testid="add-partner-btn">
          <Plus className="w-4 h-4 mr-2" /> Add Partner
        </Button>
      </div>

      {isAddingNew && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-syne font-bold text-white">{editingPartner ? 'Edit Partner' : 'New Partner'}</h3>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Partner Name"
            className="bg-slate-950/50 border-white/10"
          />
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Description"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="Location (e.g., Kingston, Jamaica)"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.logo_url}
            onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
            placeholder="Logo URL"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.website_url}
            onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
            placeholder="Website URL"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.stream_url}
            onChange={(e) => setFormData({ ...formData, stream_url: e.target.value })}
            placeholder="Stream URL"
            className="bg-slate-950/50 border-white/10"
          />
          <div className="flex gap-2">
            <Button onClick={handleSave} className="btn-primary">
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
            <Button variant="ghost" onClick={() => setIsAddingNew(false)} className="text-slate-400">
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((partner) => (
          <div key={partner.id} className="glass-card p-4" data-testid="admin-partner-card">
            <div className="flex items-start gap-4">
              {partner.logo_url ? (
                <img src={partner.logo_url} alt={partner.name} className="w-12 h-12 rounded-lg object-cover bg-white/10" />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-carib-sea to-carib-sunset flex items-center justify-center">
                  <Handshake className="w-6 h-6 text-white" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-syne font-bold text-white truncate">{partner.name}</h4>
                {partner.location && <p className="text-slate-500 text-xs">{partner.location}</p>}
                {partner.description && <p className="text-slate-400 text-sm line-clamp-2 mt-1">{partner.description}</p>}
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button size="sm" variant="ghost" onClick={() => startEdit(partner)} className="text-carib-sea">
                <Edit className="w-4 h-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-slate-900 border-white/10">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Partner?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(partner.id)} className="bg-red-500">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
        {partners.length === 0 && (
          <div className="col-span-full glass-card p-8 text-center">
            <Handshake className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No partners yet. Add your first partner!</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Live Streams Manager Component
function LiveStreamsManager({ password }) {
  const [streams, setStreams] = useState([]);
  const [editingStream, setEditingStream] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState({
    title: "", description: "", dj_name: "", scheduled_date: "", scheduled_time: "", 
    duration_minutes: 60, thumbnail_url: "", youtube_url: "", is_featured: false
  });

  const fetchStreams = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/admin/livestreams?password=${password}`);
      setStreams(res.data);
    } catch (e) {
      toast.error("Failed to fetch live streams");
    }
  }, [password]);

  useEffect(() => { fetchStreams(); }, [fetchStreams]);

  const handleSave = async () => {
    if (!formData.title || !formData.scheduled_date || !formData.scheduled_time) {
      toast.error("Title, date, and time are required");
      return;
    }
    
    try {
      if (editingStream) {
        await axios.put(`${API}/admin/livestreams/${editingStream.id}?password=${password}`, formData);
        toast.success("Live stream updated");
      } else {
        await axios.post(`${API}/admin/livestreams?password=${password}`, formData);
        toast.success("Live stream created");
      }
      fetchStreams();
      setEditingStream(null);
      setIsAddingNew(false);
      setFormData({
        title: "", description: "", dj_name: "", scheduled_date: "", scheduled_time: "", 
        duration_minutes: 60, thumbnail_url: "", youtube_url: "", is_featured: false
      });
    } catch (e) {
      toast.error("Failed to save live stream");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/livestreams/${id}?password=${password}`);
      toast.success("Live stream deleted");
      fetchStreams();
    } catch (e) {
      toast.error("Failed to delete live stream");
    }
  };

  const startEdit = (stream) => {
    setEditingStream(stream);
    setFormData({
      title: stream.title || "",
      description: stream.description || "",
      dj_name: stream.dj_name || "",
      scheduled_date: stream.scheduled_date || "",
      scheduled_time: stream.scheduled_time || "",
      duration_minutes: stream.duration_minutes || 60,
      thumbnail_url: stream.thumbnail_url || "",
      youtube_url: stream.youtube_url || "",
      is_featured: stream.is_featured || false
    });
    setIsAddingNew(true);
  };

  const startNew = () => {
    setEditingStream(null);
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      title: "", description: "", dj_name: "", scheduled_date: today, scheduled_time: "18:00", 
      duration_minutes: 60, thumbnail_url: "", youtube_url: "", is_featured: false
    });
    setIsAddingNew(true);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const isPast = (dateStr, timeStr) => {
    const streamDate = new Date(`${dateStr}T${timeStr}`);
    return streamDate < new Date();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-syne text-2xl font-bold text-white">Manage Live Streams</h2>
        <Button onClick={startNew} className="btn-primary" data-testid="add-livestream-btn">
          <Plus className="w-4 h-4 mr-2" /> Schedule Stream
        </Button>
      </div>

      {isAddingNew && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-syne font-bold text-white">{editingStream ? 'Edit Stream' : 'Schedule New Stream'}</h3>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Stream Title *"
            className="bg-slate-950/50 border-white/10"
          />
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Description (optional)"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.dj_name}
            onChange={(e) => setFormData({ ...formData, dj_name: e.target.value })}
            placeholder="DJ/Host Name (optional)"
            className="bg-slate-950/50 border-white/10"
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Date *</label>
              <Input
                type="date"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                className="bg-slate-950/50 border-white/10"
              />
            </div>
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Time *</label>
              <Input
                type="time"
                value={formData.scheduled_time}
                onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                className="bg-slate-950/50 border-white/10"
              />
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1 block">Duration (minutes)</label>
            <Input
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 60 })}
              placeholder="60"
              className="bg-slate-950/50 border-white/10 w-32"
            />
          </div>
          <Input
            value={formData.youtube_url}
            onChange={(e) => setFormData({ ...formData, youtube_url: e.target.value })}
            placeholder="YouTube Live URL (optional)"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.thumbnail_url}
            onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
            placeholder="Thumbnail Image URL (optional)"
            className="bg-slate-950/50 border-white/10"
          />
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_featured}
              onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              className="w-4 h-4 rounded bg-slate-950/50 border-white/10"
            />
            Mark as Featured Stream
          </label>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="btn-primary">
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
            <Button variant="ghost" onClick={() => setIsAddingNew(false)} className="text-slate-400">
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Upcoming Streams */}
        <h3 className="font-syne font-bold text-carib-sea">Upcoming Streams</h3>
        <div className="space-y-2">
          {streams.filter(s => !isPast(s.scheduled_date, s.scheduled_time)).map((stream) => (
            <div key={stream.id} className="flex items-center justify-between p-4 glass-card" data-testid="admin-livestream-card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-carib-sea/20 to-carib-sunset/20 flex items-center justify-center">
                  <Video className="w-6 h-6 text-carib-sea" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white">{stream.title}</h4>
                    {stream.is_featured && (
                      <span className="px-2 py-0.5 bg-carib-sunset/20 text-carib-sunset text-xs font-semibold rounded-full">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 text-sm">
                    {formatDate(stream.scheduled_date)} at {formatTime(stream.scheduled_time)}
                    {stream.dj_name && ` • with ${stream.dj_name}`}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => startEdit(stream)} className="text-carib-sea">
                  <Edit className="w-4 h-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-slate-900 border-white/10">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Stream?</AlertDialogTitle>
                      <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(stream.id)} className="bg-red-500">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          {streams.filter(s => !isPast(s.scheduled_date, s.scheduled_time)).length === 0 && (
            <p className="text-slate-500 text-center py-4">No upcoming streams scheduled</p>
          )}
        </div>

        {/* Past Streams */}
        {streams.filter(s => isPast(s.scheduled_date, s.scheduled_time)).length > 0 && (
          <>
            <h3 className="font-syne font-bold text-slate-500 mt-8">Past Streams</h3>
            <div className="space-y-2 opacity-60">
              {streams.filter(s => isPast(s.scheduled_date, s.scheduled_time)).slice(0, 5).map((stream) => (
                <div key={stream.id} className="flex items-center justify-between p-4 glass-card">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center">
                      <Video className="w-6 h-6 text-slate-500" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-400">{stream.title}</h4>
                      <p className="text-slate-500 text-sm">
                        {formatDate(stream.scheduled_date)} at {formatTime(stream.scheduled_time)}
                      </p>
                    </div>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="ghost" className="text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-slate-900 border-white/10">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Stream?</AlertDialogTitle>
                        <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(stream.id)} className="bg-red-500">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Health News Manager Component
function HealthNewsManager({ password }) {
  const [articles, setArticles] = useState([]);
  const [editingArticle, setEditingArticle] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState({
    title: "", author: "", excerpt: "", content: "", source_name: "", source_url: "", 
    image_url: "", published_date: "", is_featured: false
  });

  const fetchArticles = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/admin/health-news?password=${password}`);
      setArticles(res.data);
    } catch (e) {
      toast.error("Failed to fetch health news");
    }
  }, [password]);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  const handleSave = async () => {
    const trimmedData = {
      ...formData,
      title: formData.title?.trim() || "",
      excerpt: formData.excerpt?.trim() || "",
      source_name: formData.source_name?.trim() || "",
      source_url: formData.source_url?.trim() || "",
      published_date: formData.published_date || ""
    };
    
    const missingFields = [];
    if (!trimmedData.title) missingFields.push("Title");
    if (!trimmedData.excerpt) missingFields.push("Excerpt");
    if (!trimmedData.source_name) missingFields.push("Source Name");
    if (!trimmedData.source_url) missingFields.push("Source URL");
    if (!trimmedData.published_date) missingFields.push("Date");
    
    if (missingFields.length > 0) {
      toast.error(`Missing required fields: ${missingFields.join(", ")}`);
      return;
    }
    
    try {
      if (editingArticle) {
        await axios.put(`${API}/admin/health-news/${editingArticle.id}?password=${password}`, trimmedData);
        toast.success("Article updated");
      } else {
        await axios.post(`${API}/admin/health-news?password=${password}`, trimmedData);
        toast.success("Article created");
      }
      fetchArticles();
      setEditingArticle(null);
      setIsAddingNew(false);
      setFormData({
        title: "", author: "", excerpt: "", content: "", source_name: "", source_url: "", 
        image_url: "", published_date: "", is_featured: false
      });
    } catch (e) {
      console.error("Save error:", e);
      toast.error("Failed to save article: " + (e.response?.data?.detail || e.message));
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/health-news/${id}?password=${password}`);
      toast.success("Article deleted");
      fetchArticles();
    } catch (e) {
      toast.error("Failed to delete article");
    }
  };

  const startEdit = (article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title || "",
      author: article.author || "",
      excerpt: article.excerpt || "",
      content: article.content || "",
      source_name: article.source_name || "",
      source_url: article.source_url || "",
      image_url: article.image_url || "",
      published_date: article.published_date || "",
      is_featured: article.is_featured || false
    });
    setIsAddingNew(true);
  };

  const startNew = () => {
    setEditingArticle(null);
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      title: "", author: "", excerpt: "", content: "", source_name: "", source_url: "", 
      image_url: "", published_date: today, is_featured: false
    });
    setIsAddingNew(true);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-syne text-2xl font-bold text-white">Manage Health News</h2>
        <Button onClick={startNew} className="btn-primary" data-testid="add-healthnews-btn">
          <Plus className="w-4 h-4 mr-2" /> Add Article
        </Button>
      </div>

      {isAddingNew && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-syne font-bold text-white">{editingArticle ? 'Edit Article' : 'Add New Health Article'}</h3>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Article Title *"
            className="bg-slate-950/50 border-white/10"
          />
          <Input
            value={formData.author}
            onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            placeholder="Author Name"
            className="bg-slate-950/50 border-white/10"
          />
          <Textarea
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            placeholder="Excerpt/Summary (short description shown on cards) *"
            className="bg-slate-950/50 border-white/10"
            rows={3}
          />
          <Textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Full Content (optional - HTML supported)"
            className="bg-slate-950/50 border-white/10"
            rows={6}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              value={formData.source_name}
              onChange={(e) => setFormData({ ...formData, source_name: e.target.value })}
              placeholder="Source Name (e.g., KFF Health News) *"
              className="bg-slate-950/50 border-white/10"
            />
            <Input
              value={formData.source_url}
              onChange={(e) => setFormData({ ...formData, source_url: e.target.value })}
              placeholder="Source URL (link to original article) *"
              className="bg-slate-950/50 border-white/10"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Published Date *</label>
              <Input
                type="date"
                value={formData.published_date}
                onChange={(e) => setFormData({ ...formData, published_date: e.target.value })}
                className="bg-slate-950/50 border-white/10"
              />
            </div>
            <Input
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              placeholder="Image URL (optional)"
              className="bg-slate-950/50 border-white/10 mt-6"
            />
          </div>
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_featured}
              onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              className="w-4 h-4 rounded bg-slate-950/50 border-white/10"
            />
            Mark as Featured Article
          </label>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="btn-primary">
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
            <Button variant="ghost" onClick={() => setIsAddingNew(false)} className="text-slate-400">
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {articles.map((article) => (
          <div key={article.id} className="flex items-center justify-between p-4 glass-card" data-testid="admin-healthnews-card">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-carib-sunset/20 to-pink-500/20 flex items-center justify-center flex-shrink-0">
                <Heart className="w-6 h-6 text-carib-sunset" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-white truncate">{article.title}</h4>
                  {article.is_featured && (
                    <span className="px-2 py-0.5 bg-carib-sun/20 text-carib-sun text-xs font-semibold rounded-full flex-shrink-0">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-slate-400 text-sm">
                  {formatDate(article.published_date)} • {article.source_name}
                  {article.author && ` • by ${article.author}`}
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Button size="sm" variant="ghost" onClick={() => startEdit(article)} className="text-carib-sea">
                <Edit className="w-4 h-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-slate-900 border-white/10">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Article?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(article.id)} className="bg-red-500">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
        {articles.length === 0 && (
          <div className="glass-card p-8 text-center">
            <Heart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No health news articles yet. Add your first article!</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Stories Manager Component (for homepage custom news)
function StoriesManager({ password }) {
  const [stories, setStories] = useState([]);
  const [editingStory, setEditingStory] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState({
    title: "", summary: "", content: "", author: "", source_name: "CaribZone", source_url: "", 
    image_url: "", category: "General", published_date: "", is_featured: false, is_breaking: false, display_order: 0
  });

  const fetchStories = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/admin/stories?password=${password}`);
      setStories(res.data);
    } catch (e) {
      toast.error("Failed to fetch stories");
    }
  }, [password]);

  useEffect(() => { fetchStories(); }, [fetchStories]);

  const handleSave = async () => {
    const trimmedData = {
      ...formData,
      title: formData.title?.trim() || "",
      summary: formData.summary?.trim() || "",
      published_date: formData.published_date || ""
    };
    
    const missingFields = [];
    if (!trimmedData.title) missingFields.push("Title");
    if (!trimmedData.summary) missingFields.push("Summary");
    if (!trimmedData.published_date) missingFields.push("Date");
    
    if (missingFields.length > 0) {
      toast.error(`Missing required fields: ${missingFields.join(", ")}`);
      return;
    }
    
    try {
      if (editingStory) {
        await axios.put(`${API}/admin/stories/${editingStory.id}?password=${password}`, trimmedData);
        toast.success("Story updated");
      } else {
        await axios.post(`${API}/admin/stories?password=${password}`, trimmedData);
        toast.success("Story created");
      }
      fetchStories();
      setEditingStory(null);
      setIsAddingNew(false);
      setFormData({
        title: "", summary: "", content: "", author: "", source_name: "CaribZone", source_url: "", 
        image_url: "", category: "General", published_date: "", is_featured: false, is_breaking: false, display_order: 0
      });
    } catch (e) {
      console.error("Save error:", e);
      toast.error("Failed to save story: " + (e.response?.data?.detail || e.message));
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/stories/${id}?password=${password}`);
      toast.success("Story deleted");
      fetchStories();
    } catch (e) {
      toast.error("Failed to delete story");
    }
  };

  const startEdit = (story) => {
    setEditingStory(story);
    setFormData({
      title: story.title || "",
      summary: story.summary || "",
      content: story.content || "",
      author: story.author || "",
      source_name: story.source_name || "CaribZone",
      source_url: story.source_url || "",
      image_url: story.image_url || "",
      category: story.category || "General",
      published_date: story.published_date || "",
      is_featured: story.is_featured || false,
      is_breaking: story.is_breaking || false,
      display_order: story.display_order || 0
    });
    setIsAddingNew(true);
  };

  const startNew = () => {
    setEditingStory(null);
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      title: "", summary: "", content: "", author: "", source_name: "CaribZone", source_url: "", 
      image_url: "", category: "General", published_date: today, is_featured: false, is_breaking: false, display_order: 0
    });
    setIsAddingNew(true);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const categories = ["General", "Breaking", "Featured", "Opinion", "Sports", "Entertainment", "Politics", "Business"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-syne text-2xl font-bold text-white">Manage Stories</h2>
          <p className="text-slate-400 text-sm">Custom stories appear on the homepage alongside Jamaica News</p>
        </div>
        <Button onClick={startNew} className="btn-primary" data-testid="add-story-btn">
          <Plus className="w-4 h-4 mr-2" /> Add Story
        </Button>
      </div>

      {isAddingNew && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-syne font-bold text-white">{editingStory ? 'Edit Story' : 'Add New Story'}</h3>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Story Headline *"
            className="bg-slate-950/50 border-white/10 text-lg"
          />
          <Textarea
            value={formData.summary}
            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
            placeholder="Story Summary (shown on homepage cards) *"
            className="bg-slate-950/50 border-white/10"
            rows={3}
          />
          <Textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Full Story Content (optional - HTML supported)"
            className="bg-slate-950/50 border-white/10"
            rows={6}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              placeholder="Author Name"
              className="bg-slate-950/50 border-white/10"
            />
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Category</label>
              <Select value={formData.category} onValueChange={(val) => setFormData({ ...formData, category: val })}>
                <SelectTrigger className="bg-slate-950/50 border-white/10">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              value={formData.source_name}
              onChange={(e) => setFormData({ ...formData, source_name: e.target.value })}
              placeholder="Source Name (default: CaribZone)"
              className="bg-slate-950/50 border-white/10"
            />
            <Input
              value={formData.source_url}
              onChange={(e) => setFormData({ ...formData, source_url: e.target.value })}
              placeholder="Source URL (optional)"
              className="bg-slate-950/50 border-white/10"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Published Date *</label>
              <Input
                type="date"
                value={formData.published_date}
                onChange={(e) => setFormData({ ...formData, published_date: e.target.value })}
                className="bg-slate-950/50 border-white/10"
              />
            </div>
            <Input
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              placeholder="Image URL (optional)"
              className="bg-slate-950/50 border-white/10 mt-6"
            />
            <div>
              <label className="text-sm text-slate-400 mb-1 block">Display Order</label>
              <Input
                type="number"
                value={formData.display_order}
                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                placeholder="0"
                className="bg-slate-950/50 border-white/10"
              />
            </div>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="w-4 h-4 rounded bg-slate-950/50 border-white/10"
              />
              Featured Story
            </label>
            <label className="flex items-center gap-2 text-red-400 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_breaking}
                onChange={(e) => setFormData({ ...formData, is_breaking: e.target.checked })}
                className="w-4 h-4 rounded bg-slate-950/50 border-white/10"
              />
              Breaking News
            </label>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="btn-primary">
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
            <Button variant="ghost" onClick={() => setIsAddingNew(false)} className="text-slate-400">
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {stories.map((story) => (
          <div key={story.id} className="flex items-center justify-between p-4 glass-card" data-testid="admin-story-card">
            <div className="flex items-center gap-4 flex-1">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                story.is_breaking ? 'bg-red-500/20' : story.is_featured ? 'bg-carib-sea/20' : 'bg-slate-800'
              }`}>
                <Newspaper className={`w-6 h-6 ${
                  story.is_breaking ? 'text-red-400' : story.is_featured ? 'text-carib-sea' : 'text-slate-400'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-white truncate">{story.title}</h4>
                  {story.is_breaking && (
                    <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-semibold rounded-full flex-shrink-0">
                      BREAKING
                    </span>
                  )}
                  {story.is_featured && !story.is_breaking && (
                    <span className="px-2 py-0.5 bg-carib-sea/20 text-carib-sea text-xs font-semibold rounded-full flex-shrink-0">
                      Featured
                    </span>
                  )}
                  <span className="px-2 py-0.5 bg-slate-700 text-slate-300 text-xs rounded-full flex-shrink-0">
                    {story.category}
                  </span>
                </div>
                <p className="text-slate-400 text-sm truncate">{story.summary}</p>
                <p className="text-slate-500 text-xs mt-1">
                  {formatDate(story.published_date)} • {story.source_name}
                  {story.author && ` • by ${story.author}`}
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Button size="sm" variant="ghost" onClick={() => startEdit(story)} className="text-carib-sea">
                <Edit className="w-4 h-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-slate-900 border-white/10">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Story?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(story.id)} className="bg-red-500">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
        {stories.length === 0 && (
          <div className="glass-card p-8 text-center">
            <Newspaper className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No custom stories yet. Add your first story!</p>
            <p className="text-slate-500 text-sm mt-2">Stories will appear on the homepage alongside Jamaica News</p>
          </div>
        )}
      </div>
    </div>
  );
}
          </div>
        ))}
        {articles.length === 0 && (
          <div className="glass-card p-8 text-center">
            <Heart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No health news articles yet. Add your first article!</p>
          </div>
        )}
      </div>
    </div>
  );
}
