import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Newspaper, ExternalLink, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSource, setSelectedSource] = useState("all");

  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/news${selectedSource !== 'all' ? `?source=${selectedSource}` : ''}`);
      setNews(res.data);
    } catch (e) {
      console.error("Error fetching news:", e);
    } finally {
      setLoading(false);
    }
  }, [selectedSource]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const sources = [
    { id: "all", name: "All Sources" },
    { id: "jamaica-observer", name: "Jamaica" },
    { id: "trinidad-express", name: "Trinidad" },
    { id: "barbados-today", name: "Barbados" },
    { id: "caribbean-national", name: "Regional" }
  ];

  return (
    <div className="main-content animate-fade-in" data-testid="news-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <span className="label-uppercase text-carib-sun mb-2 block">Stay Informed</span>
          <h1 className="font-syne text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4">
            Carib<span className="text-gradient">News</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Latest news and updates from across the Caribbean region.
          </p>
        </div>

        {/* Source Filter */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <Tabs value={selectedSource} onValueChange={setSelectedSource} className="w-full sm:w-auto">
            <TabsList className="bg-slate-900/50 border border-white/5 p-1 rounded-xl flex flex-wrap">
              {sources.map((source) => (
                <TabsTrigger
                  key={source.id}
                  value={source.id}
                  className="data-[state=active]:bg-carib-sea data-[state=active]:text-black rounded-lg px-4 py-2 text-sm"
                >
                  {source.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Button 
            variant="ghost" 
            onClick={fetchNews}
            className="text-slate-400 hover:text-white"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* News Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card p-6 animate-pulse">
                <div className="h-40 bg-slate-800 rounded-lg mb-4" />
                <div className="h-4 bg-slate-800 rounded w-3/4 mb-2" />
                <div className="h-4 bg-slate-800 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : news.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((article, index) => (
              <a
                key={index}
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card-hover overflow-hidden group"
                data-testid="news-article"
              >
                {article.image_url && (
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={article.image_url} 
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => e.target.style.display = 'none'}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-carib-night to-transparent" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-carib-sea bg-carib-sea/10 px-2 py-1 rounded">
                      {article.source}
                    </span>
                    {article.published_at && (
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(article.published_at)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-syne font-bold text-white mb-2 line-clamp-2 group-hover:text-carib-sea transition-colors">
                    {article.title}
                  </h3>
                  {article.description && (
                    <p className="text-slate-400 text-sm line-clamp-3">{article.description}</p>
                  )}
                  <div className="mt-4 flex items-center text-carib-sea text-sm font-medium">
                    Read More <ExternalLink className="w-3 h-3 ml-1" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center">
            <Newspaper className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="font-syne text-xl font-bold text-white mb-2">No News Available</h3>
            <p className="text-slate-400 max-w-md mx-auto">
              We couldn't fetch the latest news right now. Please try again later.
            </p>
            <Button onClick={fetchNews} className="btn-primary mt-4">
              <RefreshCw className="w-4 h-4 mr-2" /> Try Again
            </Button>
          </div>
        )}

        {/* Sources Attribution */}
        <div className="mt-12 text-center">
          <p className="text-slate-500 text-sm">
            News aggregated from Jamaica Observer, Trinidad Express, Barbados Today, and Caribbean National Weekly
          </p>
        </div>
      </div>
    </div>
  );
}
