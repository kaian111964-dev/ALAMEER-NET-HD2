import React, { useState } from 'react';
import UserHome from './components/UserHome';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import CategoryPage from './components/CategoryPage';
import BottomNavigation from './components/BottomNavigation';
import UserProfileModal from './components/UserProfileModal';
import NetworkStatus from './components/NetworkStatus';
import { AnimatePresence } from 'motion/react';

export default function App() {
  const [page, setPage] = useState<'home' | 'login' | 'admin' | 'category'>(() => {
    const saved = localStorage.getItem('almalaki_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.isAdmin) return 'admin';
        return 'home';
      } catch (e) {
        return 'login';
      }
    }
    return 'login';
  });
  
  const [currentCategory, setCurrentCategory] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navigateToCategory = (categoryId: string) => {
    setCurrentCategory(categoryId);
    setPage('category');
  };

  const handleLogout = () => {
    localStorage.removeItem('almalaki_user');
    setPage('login');
    setIsProfileOpen(false);
  };

  const hasSession = !!localStorage.getItem('almalaki_user');

  // Parse user info to determine admin status
  const userString = localStorage.getItem('almalaki_user');
  let isAdminUser = false;
  try {
    if (userString) {
      const parsed = JSON.parse(userString);
      isAdminUser = !!parsed.isAdmin;
    }
  } catch (e) {}

  // Determine which tab to highlight based on page state
  const getActiveTab = (): 'home' | 'live' | 'movies' | 'admin' | 'profile' => {
    if (isProfileOpen) return 'profile';
    if (page === 'home') return 'home';
    if (page === 'category') {
      if (currentCategory === 'live') return 'live';
      if (currentCategory === 'movies') return 'movies';
    }
    if (page === 'admin') return 'admin';
    return 'home';
  };

  const handleTabChange = (tab: 'home' | 'live' | 'movies' | 'admin' | 'profile') => {
    if (tab === 'home') {
      setIsProfileOpen(false);
      setPage('home');
      setCurrentCategory(null);
    } else if (tab === 'live') {
      setIsProfileOpen(false);
      navigateToCategory('live');
    } else if (tab === 'movies') {
      setIsProfileOpen(false);
      navigateToCategory('movies');
    } else if (tab === 'admin') {
      setIsProfileOpen(false);
      const saved = localStorage.getItem('almalaki_user');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.isAdmin) {
            setPage('admin');
            return;
          }
        } catch (e) {}
      }
      setPage('admin');
    } else if (tab === 'profile') {
      setIsProfileOpen(true);
    }
  };

  return (
    <div className={`min-h-[100dvh] bg-gray-950 text-white ${page !== 'login' ? 'pb-28' : ''}`}>
      {page === 'home' && (
        <UserHome 
          onAdminLogin={handleLogout} 
          onNavigate={navigateToCategory} 
        />
      )}
      
      {page === 'login' && (
        <Login 
          onLogin={(isAdmin) => setPage(isAdmin ? 'admin' : 'home')} 
          onBack={hasSession ? () => setPage('home') : undefined} 
        />
      )}
      
      {page === 'admin' && (
        <AdminPanel 
          onLogout={handleLogout} 
        />
      )}
      
      {page === 'category' && currentCategory && (
        <CategoryPage 
          categoryId={currentCategory} 
          onBack={() => setPage('home')} 
        />
      )}

      {/* Render the Liquid Bottom Tab Bar for all logged in users */}
      {page !== 'login' && (
        <BottomNavigation 
          activeTab={getActiveTab()} 
          onTabChange={handleTabChange} 
          isAdmin={isAdminUser}
        />
      )}

      {/* Globally managed User Profile Modal accessible via tab bar */}
      <AnimatePresence>
        {isProfileOpen && (
          <UserProfileModal 
            isOpen={isProfileOpen} 
            onClose={() => setIsProfileOpen(false)} 
            onSignOut={handleLogout} 
          />
        )}
      </AnimatePresence>

      {/* Real-time internet connectivity status monitoring */}
      <NetworkStatus />
    </div>
  );
}
