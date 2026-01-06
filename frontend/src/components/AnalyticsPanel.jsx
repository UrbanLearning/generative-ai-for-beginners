import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { 
  BarChart3, Users, Eye, Radio, TrendingUp, Play, Share2, 
  MessageSquare, Clock, RefreshCw, Activity, Globe 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AnalyticsPanel({ password }) {
  const [summary, setSummary] = useState(null);
  const [realtime, setRealtime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30");

  const fetchAnalytics = useCallback(async () => {
    try {
      const [summaryRes, realtimeRes] = await Promise.all([
        axios.get(`${API}/admin/analytics/summary?password=${password}&days=${period}`),
        axios.get(`${API}/admin/analytics/realtime?password=${password}`)
      ]);
      setSummary(summaryRes.data);
      setRealtime(realtimeRes.data);
    } catch (e) {
      console.error("Error fetching analytics:", e);
    } finally {
      setLoading(false);
    }
  }, [password, period]);

  useEffect(() => {
    fetchAnalytics();
    // Refresh realtime every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, [fetchAnalytics]);

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num?.toString() || "0";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-carib-sea border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="font-syne text-2xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-carib-sea" />
          Analytics Dashboard
        </h2>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-32 bg-slate-950/50 border-white/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/10">
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={fetchAnalytics}
            className="text-slate-400 hover:text-white"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Real-time Stats */}
      <div className="glass-card p-4 border-l-4 border-l-green-500">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-5 h-5 text-green-500 animate-pulse" />
          <span className="text-green-500 font-semibold">LIVE</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <div className="text-3xl font-syne font-bold text-white">
              {realtime?.current_listeners || 0}
            </div>
            <div className="text-sm text-slate-400">Current Listeners</div>
          </div>
          <div>
            <div className="text-3xl font-syne font-bold text-carib-sea">
              {realtime?.active_users_5min || 0}
            </div>
            <div className="text-sm text-slate-400">Active (5 min)</div>
          </div>
          <div>
            <div className="text-3xl font-syne font-bold text-carib-sunset">
              {summary?.recent_visitors_24h || 0}
            </div>
            <div className="text-sm text-slate-400">Visitors (24h)</div>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Eye className="w-5 h-5" />}
          label="Total Page Views"
          value={formatNumber(summary?.total_pageviews)}
          color="text-carib-sea"
          bgColor="bg-carib-sea/10"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          label="Unique Visitors"
          value={formatNumber(summary?.unique_visitors)}
          color="text-carib-sunset"
          bgColor="bg-carib-sunset/10"
        />
        <StatCard
          icon={<Globe className="w-5 h-5" />}
          label="Unique IPs"
          value={formatNumber(summary?.unique_ips)}
          color="text-carib-sun"
          bgColor="bg-carib-sun/10"
        />
        <StatCard
          icon={<Radio className="w-5 h-5" />}
          label="Current Listeners"
          value={formatNumber(summary?.current_listeners)}
          color="text-green-500"
          bgColor="bg-green-500/10"
        />
      </div>

      {/* Today's Stats */}
      <div className="glass-card p-6">
        <h3 className="font-syne font-bold text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-carib-sea" />
          Today's Activity
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-950/50 rounded-xl">
            <div className="text-2xl font-bold text-white">{summary?.today?.pageviews || 0}</div>
            <div className="text-xs text-slate-400">Page Views</div>
          </div>
          <div className="p-4 bg-slate-950/50 rounded-xl">
            <div className="text-2xl font-bold text-white">{summary?.today?.unique_visitors || 0}</div>
            <div className="text-xs text-slate-400">Unique Visitors</div>
          </div>
          <div className="p-4 bg-slate-950/50 rounded-xl">
            <div className="text-2xl font-bold text-carib-sea">{summary?.today?.events?.play || 0}</div>
            <div className="text-xs text-slate-400 flex items-center gap-1">
              <Play className="w-3 h-3" /> Plays
            </div>
          </div>
          <div className="p-4 bg-slate-950/50 rounded-xl">
            <div className="text-2xl font-bold text-carib-sunset">{summary?.today?.events?.share || 0}</div>
            <div className="text-xs text-slate-400 flex items-center gap-1">
              <Share2 className="w-3 h-3" /> Shares
            </div>
          </div>
        </div>
      </div>

      {/* Events Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-syne font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-carib-sunset" />
            Events Summary ({period} days)
          </h3>
          <div className="space-y-3">
            {summary?.events_summary && Object.entries(summary.events_summary).length > 0 ? (
              Object.entries(summary.events_summary).map(([event, count]) => (
                <div key={event} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-lg">
                  <span className="text-slate-300 capitalize flex items-center gap-2">
                    {event === 'play' && <Play className="w-4 h-4 text-carib-sea" />}
                    {event === 'share' && <Share2 className="w-4 h-4 text-carib-sunset" />}
                    {event === 'chat_message' && <MessageSquare className="w-4 h-4 text-carib-sun" />}
                    {event.replace('_', ' ')}
                  </span>
                  <span className="font-bold text-white">{formatNumber(count)}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-4">No events tracked yet</p>
            )}
          </div>
        </div>

        {/* Top Pages */}
        <div className="glass-card p-6">
          <h3 className="font-syne font-bold text-white mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-carib-sea" />
            Top Pages
          </h3>
          <div className="space-y-3">
            {summary?.top_pages && summary.top_pages.length > 0 ? (
              summary.top_pages.map((page, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-lg">
                  <span className="text-slate-300 truncate max-w-[200px]">{page.page || "/"}</span>
                  <span className="font-bold text-white">{formatNumber(page.views)}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-4">No page views yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Daily Chart */}
      <div className="glass-card p-6">
        <h3 className="font-syne font-bold text-white mb-4">Daily Page Views (Last 14 days)</h3>
        <div className="h-48 flex items-end gap-2">
          {summary?.daily_stats && summary.daily_stats.length > 0 ? (
            summary.daily_stats.slice(0, 14).reverse().map((day, i) => {
              const maxViews = Math.max(...summary.daily_stats.map(d => d.total_views || 0));
              const height = maxViews > 0 ? ((day.total_views || 0) / maxViews) * 100 : 0;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div 
                    className="w-full bg-gradient-to-t from-carib-sea to-carib-purple rounded-t transition-all hover:opacity-80"
                    style={{ height: `${Math.max(height, 5)}%` }}
                    title={`${day.date}: ${day.total_views || 0} views`}
                  />
                  <span className="text-[10px] text-slate-500 rotate-45 origin-left">
                    {day.date?.slice(5) || ""}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="w-full flex items-center justify-center text-slate-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      {realtime?.recent_events && realtime.recent_events.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="font-syne font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-500" />
            Recent Activity
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {realtime.recent_events.map((event, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-slate-950/30 rounded-lg text-sm">
                <span className="text-slate-400 capitalize flex items-center gap-2">
                  {event.event_type === 'play' && <Play className="w-3 h-3 text-carib-sea" />}
                  {event.event_type === 'share' && <Share2 className="w-3 h-3 text-carib-sunset" />}
                  {event.event_type.replace('_', ' ')}
                </span>
                <span className="text-slate-500 text-xs">
                  {new Date(event.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ icon, label, value, color, bgColor }) {
  return (
    <div className="glass-card p-4">
      <div className={`w-10 h-10 rounded-xl ${bgColor} flex items-center justify-center mb-3 ${color}`}>
        {icon}
      </div>
      <div className="text-2xl font-syne font-bold text-white">{value}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </div>
  );
}
