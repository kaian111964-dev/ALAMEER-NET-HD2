import React from 'react';
import { Home, Tv, Film, MonitorPlay, Radio, Heart } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const items = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'live', label: 'البث المباشر', icon: Tv },
    { id: 'movies', label: 'الأفلام', icon: Film },
    { id: 'series', label: 'المسلسلات', icon: MonitorPlay },
    { id: 'radio', label: 'الراديو', icon: Radio },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#0F172A]/95 backdrop-blur-md border-t border-gray-800/80 z-50 h-[70px] display-flex justify-center md:hidden select-none">
      <div className="w-full max-w-md mx-auto flex justify-around items-center h-full px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center text-[10px] flex-1 h-full transition-all duration-300 relative cursor-pointer ${
                isActive ? 'text-primary' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon 
                className={`w-5 h-5 mb-1 transition-transform duration-300 ${
                  isActive ? 'transform -translate-y-1 text-primary' : ''
                }`} 
              />
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <span className="absolute bottom-1 w-1.5 h-1.5 bg-primary rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
