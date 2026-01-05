import { Radio, Download, Music, Users, Globe, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="main-content animate-fade-in" data-testid="about-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <span className="label-uppercase text-carib-sea mb-2 block">Our Story</span>
          <h1 className="font-syne text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4">
            About <span className="text-gradient">CaribZone</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Bringing the vibrant sounds of the Caribbean to the world, 24 hours a day, 7 days a week.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* Story */}
          <div className="space-y-6">
            <div className="glass-card p-8">
              <h2 className="font-syne text-2xl font-bold text-white mb-4">Our Mission</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                CaribZone Radio was born from a passion for Caribbean music and culture. Our mission is to 
                connect Caribbean communities worldwide through the universal language of music – from the 
                pulsating rhythms of Soca and Dancehall to the soulful melodies of Reggae and Calypso.
              </p>
              <p className="text-slate-300 leading-relaxed">
                We believe that music has the power to unite, inspire, and celebrate our rich Caribbean heritage. 
                Whether you're in Kingston, Brooklyn, London, or Toronto, CaribZone brings the islands to you.
              </p>
            </div>

            <div className="glass-card p-8">
              <h2 className="font-syne text-2xl font-bold text-white mb-4">What We Offer</h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Music className="w-5 h-5 text-carib-sea mt-1 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-white">24/7 Live Streaming</h3>
                    <p className="text-slate-400 text-sm">Non-stop Caribbean music around the clock</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-carib-sunset mt-1 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-white">Expert DJs</h3>
                    <p className="text-slate-400 text-sm">Curated shows by passionate Caribbean music selectors</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Globe className="w-5 h-5 text-carib-sun mt-1 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-white">Global Community</h3>
                    <p className="text-slate-400 text-sm">Connecting Caribbean diaspora worldwide</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Heart className="w-5 h-5 text-carib-purple mt-1 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-white">Cultural Celebration</h3>
                    <p className="text-slate-400 text-sm">Preserving and promoting Caribbean culture</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Image & Stats */}
          <div className="space-y-6">
            <div className="relative rounded-2xl overflow-hidden aspect-square">
              <img
                src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800"
                alt="Caribbean music"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-carib-night via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="font-syne text-2xl font-bold text-white">Feel the Vibes</h3>
                <p className="text-slate-300">Music that moves the soul</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card p-6 text-center">
                <div className="text-3xl font-syne font-bold text-carib-sea">24/7</div>
                <div className="text-sm text-slate-400">Live Broadcasting</div>
              </div>
              <div className="glass-card p-6 text-center">
                <div className="text-3xl font-syne font-bold text-carib-sunset">100+</div>
                <div className="text-sm text-slate-400">Countries Reached</div>
              </div>
              <div className="glass-card p-6 text-center">
                <div className="text-3xl font-syne font-bold text-carib-sun">10K+</div>
                <div className="text-sm text-slate-400">Monthly Listeners</div>
              </div>
              <div className="glass-card p-6 text-center">
                <div className="text-3xl font-syne font-bold text-carib-purple">50+</div>
                <div className="text-sm text-slate-400">Weekly Shows</div>
              </div>
            </div>
          </div>
        </div>

        {/* Media Kit Section */}
        <div className="glass-card p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-carib-sea to-carib-sunset flex items-center justify-center">
            <Download className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-syne text-2xl font-bold text-white mb-2">Media Kit</h2>
          <p className="text-slate-400 mb-6 max-w-xl mx-auto">
            Interested in partnering with CaribZone? Download our media kit for brand guidelines, 
            logos, statistics, and advertising opportunities.
          </p>
          <Button 
            className="btn-primary"
            onClick={() => window.open('/media-kit.pdf', '_blank')}
            data-testid="download-media-kit"
          >
            <Download className="w-4 h-4 mr-2" /> Download Media Kit
          </Button>
          <p className="text-slate-500 text-sm mt-4">
            For press inquiries, contact us at <a href="mailto:press@caribzone.com" className="text-carib-sea hover:underline">press@caribzone.com</a>
          </p>
        </div>

        {/* Contact Section */}
        <div className="mt-12 text-center">
          <h2 className="font-syne text-2xl font-bold text-white mb-4">Get In Touch</h2>
          <p className="text-slate-400 mb-6">
            Have questions or want to collaborate? We'd love to hear from you!
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <a href="mailto:info@caribzone.com" className="btn-secondary">
              Email Us
            </a>
            <a href="https://www.CaribZoneTopup.com" target="_blank" rel="noopener noreferrer" className="btn-secondary">
              Visit CaribZone Topup
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
