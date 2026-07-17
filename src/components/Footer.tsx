import React from 'react';
import { Car, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube, ArrowUp } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export default function Footer({ setActiveTab }: FooterProps) {
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-black text-white border-t border-zinc-900 font-sans relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* Logo & Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600">
                <Car className="h-5 w-5 text-black stroke-[2.5]" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight">
                CAR<span className="text-amber-400">HUB</span>
              </span>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Redefining luxury and electric performance. Experience the absolute pinnacle of automotive craftsmanship and tailored luxury services.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-amber-400 hover:bg-zinc-850 transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-amber-400 hover:bg-zinc-850 transition-colors">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-amber-400 hover:bg-zinc-850 transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-amber-400 hover:bg-zinc-850 transition-colors">
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-amber-400 mb-6">Explore</h4>
            <ul className="space-y-3.5 text-sm text-zinc-400">
              <li>
                <button onClick={() => setActiveTab('cars')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Showroom Models
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('testdrive')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Schedule Test Drive
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Exclusive Offers
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('contact')} className="hover:text-white transition-colors cursor-pointer text-left">
                  About CarHub
                </button>
              </li>
            </ul>
          </div>

          {/* Business Hours */}
          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-amber-400 mb-6">Showroom Hours</h4>
            <ul className="space-y-3.5 text-sm text-zinc-400">
              <li className="flex justify-between">
                <span>Monday - Friday</span>
                <span className="text-white font-medium">9:00 AM - 8:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Saturday</span>
                <span className="text-white font-medium">10:00 AM - 6:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Sunday</span>
                <span className="text-amber-400 font-semibold uppercase text-xs tracking-wider bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                  Private Showing
                </span>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-amber-400 mb-6">Contact Us</h4>
            <ul className="space-y-4 text-sm text-zinc-400">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <span>100 Tesla Parkway, Suite A,<br />Silicon Valley, CA 94025</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                <a href="tel:+18005550199" className="hover:text-white transition-colors">+1 (800) 555-0199</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <a href="mailto:concierge@carhub.com" className="hover:text-white transition-colors">concierge@carhub.com</a>
              </li>
            </ul>
          </div>

        </div>

        {/* Divider */}
        <div className="border-t border-zinc-900 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 CarHub Automotive Inc. All premium rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Cookie Preferences</a>
          </div>
        </div>
      </div>

      {/* Back to top button */}
      <button
        onClick={handleScrollToTop}
        className="absolute bottom-6 right-6 p-3 rounded-full bg-zinc-900 hover:bg-amber-400 hover:text-black text-zinc-400 transition-all duration-300 shadow-xl cursor-pointer"
        title="Back to Top"
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </footer>
  );
}
