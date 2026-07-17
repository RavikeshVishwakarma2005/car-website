import React, { useState } from 'react';
import { Menu, X, Car, User as UserIcon, LogOut, LayoutDashboard, Settings, PhoneCall } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
  openCompareModal: () => void;
}

export default function Navbar({ activeTab, setActiveTab, user, onLogout, openCompareModal }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'cars', label: 'Cars' },
    { id: 'testdrive', label: 'Book Test Drive' },
    { id: 'contact', label: 'Contact & About' }
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-zinc-800/80 text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => handleNavClick('home')}>
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-md group-hover:scale-105 transition-transform duration-300">
              <Car className="h-6 w-6 text-black stroke-[2.5]" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight bg-gradient-to-r from-white via-zinc-200 to-amber-400 bg-clip-text text-transparent">
              CAR<span className="text-amber-400 font-medium">HUB</span>
            </span>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-8 font-sans font-medium text-sm">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 tracking-wide cursor-pointer transition-all duration-300 hover:text-amber-400 ${
                  activeTab === item.id ? 'text-amber-400 font-semibold' : 'text-zinc-300'
                }`}
              >
                {item.label}
                {activeTab === item.id && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-400 rounded-full" />
                )}
              </button>
            ))}
            <button
              onClick={openCompareModal}
              className="text-zinc-300 hover:text-amber-400 cursor-pointer py-2 transition-all duration-300"
            >
              Compare Tool
            </button>
          </div>

          {/* User Section */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-amber-400/50 transition-all duration-300 cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-amber-400 text-black flex items-center justify-center font-bold text-sm">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-zinc-200 max-w-[120px] truncate">{user.name}</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl bg-zinc-950 border border-zinc-800 p-2 shadow-2xl animate-in fade-in duration-200">
                    <div className="px-3 py-2 border-b border-zinc-800/60 mb-1">
                      <p className="text-xs text-zinc-400">Signed in as</p>
                      <p className="text-sm font-semibold text-white truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-zinc-900 text-amber-400 border border-amber-400/20">
                        {user.role}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        handleNavClick('dashboard');
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:bg-zinc-900 hover:text-white transition-all cursor-pointer"
                    >
                      <LayoutDashboard className="h-4 w-4 text-amber-400" />
                      User Dashboard
                    </button>

                    {user.role === 'admin' && (
                      <button
                        onClick={() => {
                          handleNavClick('admin');
                          setDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:bg-zinc-900 hover:text-white transition-all cursor-pointer"
                      >
                        <Settings className="h-4 w-4 text-amber-400" />
                        Admin Panel
                      </button>
                    )}

                    <button
                      onClick={() => {
                        onLogout();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all cursor-pointer mt-1 border-t border-zinc-900"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleNavClick('login')}
                  className="px-5 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNavClick('signup')}
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-black hover:from-amber-300 hover:to-amber-400 transition-all duration-300 shadow-md shadow-amber-500/10 cursor-pointer hover:shadow-lg"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger button */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-zinc-800 p-4 space-y-4 animate-in slide-in-from-top duration-300">
          <div className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === item.id ? 'bg-amber-400 text-black font-semibold' : 'text-zinc-300 hover:bg-zinc-900'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => {
                openCompareModal();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium text-zinc-300 hover:bg-zinc-900"
            >
              Compare Tool
            </button>
          </div>

          <div className="pt-4 border-t border-zinc-800 space-y-3">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-1 text-xs text-zinc-400 flex items-center gap-2">
                  <UserIcon className="h-3.5 w-3.5 text-amber-400" />
                  {user.name} ({user.role})
                </div>
                
                <button
                  onClick={() => handleNavClick('dashboard')}
                  className="w-full text-left py-2 px-3 rounded-lg text-sm text-zinc-300 hover:bg-zinc-900"
                >
                  Dashboard
                </button>

                {user.role === 'admin' && (
                  <button
                    onClick={() => handleNavClick('admin')}
                    className="w-full text-left py-2 px-3 rounded-lg text-sm text-zinc-300 hover:bg-zinc-900"
                  >
                    Admin Panel
                  </button>
                )}

                <button
                  onClick={onLogout}
                  className="w-full text-left py-2 px-3 rounded-lg text-sm text-red-400 hover:bg-red-500/10"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleNavClick('login')}
                  className="w-full py-2.5 rounded-lg text-center text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNavClick('signup')}
                  className="w-full py-2.5 rounded-lg text-center text-sm font-semibold text-black bg-amber-400 hover:bg-amber-300"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
