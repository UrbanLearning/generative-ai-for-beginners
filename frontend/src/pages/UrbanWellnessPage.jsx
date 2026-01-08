import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Heart, ExternalLink, Clock, User, Star } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function UrbanWellnessPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/health-news`);
      setArticles(res.data);
    } catch (e) {
      console.error("Error fetching health news:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Group articles by date
  const todayStr = new Date().toISOString().split('T')[0];
  const todayArticles = articles.filter(a => a.published_date === todayStr);
  const olderArticles = articles.filter(a => a.published_date !== todayStr);

  return (
    <div className="main-content animate-fade-in" data-testid="wellness-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Heart className="w-10 h-10 text-carib-sunset" />
            <h1 className="font-syne text-4xl sm:text-5xl font-bold text-white">UrbanWellness</h1>
          </div>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Your daily source for health news, wellness tips, and lifestyle insights for the Caribbean diaspora.
          </p>
        </div>

        {/* Today's Health News Section */}
        <section className="mb-12" data-testid="today-health-news">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-8 bg-carib-sunset rounded-full" />
            <h2 className="font-syne text-2xl font-bold text-white">Today's Health News</h2>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="glass-card p-6 animate-pulse">
                  <div className="h-6 bg-slate-800 rounded w-3/4 mb-4" />
                  <div className="h-4 bg-slate-800 rounded w-1/2 mb-4" />
                  <div className="h-20 bg-slate-800 rounded mb-4" />
                  <div className="h-4 bg-slate-800 rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : todayArticles.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <Heart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">No health news for today yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {todayArticles.map((article) => (
                <ArticleCard key={article.id} article={article} formatDate={formatDate} featured />
              ))}
            </div>
          )}
        </section>

        {/* Older Articles Section */}
        {olderArticles.length > 0 && (
          <section data-testid="older-health-news">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-2 h-8 bg-carib-sea rounded-full" />
              <h2 className="font-syne text-2xl font-bold text-white">Recent Health Articles</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {olderArticles.map((article) => (
                <ArticleCard key={article.id} article={article} formatDate={formatDate} />
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {!loading && articles.length === 0 && (
          <div className="glass-card p-12 text-center">
            <Heart className="w-16 h-16 text-slate-600 mx-auto mb-6" />
            <h3 className="font-syne text-xl font-bold text-white mb-2">No Health News Yet</h3>
            <p className="text-slate-400">Health articles will appear here once published by the admin.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Article Card Component
function ArticleCard({ article, formatDate, featured = false }) {
  return (
    <a
      href={article.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className={`glass-card p-6 block hover:border-carib-sunset/50 transition-all group ${
        featured ? 'border-carib-sunset/20' : ''
      }`}
      data-testid="health-article-card"
    >
      {article.is_featured && (
        <div className="flex items-center gap-1 text-carib-sun text-xs font-semibold mb-3">
          <Star className="w-3 h-3 fill-carib-sun" />
          FEATURED
        </div>
      )}
      
      <h3 className="font-syne text-lg font-bold text-white mb-3 group-hover:text-carib-sunset transition-colors line-clamp-2">
        {article.title}
      </h3>
      
      <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
        {article.author && (
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {article.author}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatDate(article.published_date)}
        </span>
      </div>
      
      <p className="text-slate-400 text-sm mb-4 line-clamp-3">
        {article.excerpt}
      </p>
      
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 bg-slate-800/50 px-2 py-1 rounded">
          {article.source_name}
        </span>
        <span className="text-carib-sea text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
          Read More <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </a>
  );
}
