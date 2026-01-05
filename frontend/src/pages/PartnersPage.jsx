import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Radio, ExternalLink, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function PartnersPage() {
  const [partners, setPartners] = useState([]);

  const fetchPartners = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/partners`);
      setPartners(res.data);
    } catch (e) {
      console.error("Error fetching partners:", e);
    }
  }, []);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  return (
    <div className="main-content animate-fade-in" data-testid="partners-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <span className="label-uppercase text-carib-sunset mb-2 block">Network</span>
          <h1 className="font-syne text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4">
            Our <span className="text-gradient">Partners</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            CaribZone is proud to partner with these amazing Caribbean radio stations and media outlets.
          </p>
        </div>

        {/* Partners Grid */}
        {partners.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partners.map((partner) => (
              <div key={partner.id} className="glass-card-hover p-6 group" data-testid="partner-card">
                <div className="flex items-center gap-4 mb-4">
                  {partner.logo_url ? (
                    <img 
                      src={partner.logo_url} 
                      alt={partner.name} 
                      className="w-16 h-16 rounded-xl object-cover bg-white/10"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-carib-sea to-carib-sunset flex items-center justify-center">
                      <Radio className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-syne text-xl font-bold text-white">{partner.name}</h3>
                    {partner.location && (
                      <p className="text-slate-400 text-sm">{partner.location}</p>
                    )}
                  </div>
                </div>
                
                {partner.description && (
                  <p className="text-slate-400 text-sm mb-4">{partner.description}</p>
                )}

                <div className="flex gap-2 flex-wrap">
                  {partner.stream_url && (
                    <Button 
                      size="sm" 
                      className="bg-carib-sea/20 text-carib-sea hover:bg-carib-sea/30"
                      onClick={() => window.open(partner.stream_url, '_blank')}
                    >
                      <Play className="w-4 h-4 mr-1" /> Listen
                    </Button>
                  )}
                  {partner.website_url && (
                    <Button 
                      size="sm" 
                      variant="ghost"
                      className="text-slate-400 hover:text-white"
                      onClick={() => window.open(partner.website_url, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-1" /> Website
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center">
            <Radio className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="font-syne text-xl font-bold text-white mb-2">Partner Network Coming Soon</h3>
            <p className="text-slate-400 max-w-md mx-auto">
              We're building our network of Caribbean radio partners. Check back soon to discover more amazing stations!
            </p>
          </div>
        )}

        {/* Become a Partner CTA */}
        <div className="mt-16 glass-card p-8 text-center">
          <h2 className="font-syne text-2xl font-bold text-white mb-2">Partner With Us</h2>
          <p className="text-slate-400 mb-4 max-w-2xl mx-auto">
            We are looking to partner with your station! Let us help you get a piece of the radio advertising pie.
          </p>
          <p className="text-slate-300 mb-4">
            <span className="text-carib-sea font-semibold">Contact:</span> Patrick Buddington
          </p>
          <div className="flex flex-col items-center gap-3">
            <a 
              href="tel:+19174177952" 
              className="btn-secondary inline-flex items-center"
            >
              (917) 417-7952
            </a>
            <a 
              href="mailto:Pbuddington@imcmedia360.com" 
              className="btn-primary inline-flex items-center"
            >
              Pbuddington@imcmedia360.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
