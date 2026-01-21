
import React, { useState } from 'react';
import { DataProvider, useData } from './context/DataContext';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import Clients from './views/Clients';
import Laborers from './views/Laborers';
import Reports from './views/Reports';
import Settings from './views/Settings';
import Login from './views/Login';
import { UserSettingsModal } from './components/SharedModals';
import { LayoutDashboard, Users, Construction, ClipboardList, ShieldCheck, Menu, User as UserIcon } from 'lucide-react';

const AppContent: React.FC = () => {
  const { view, setView, currentUser, updateCurrentUser } = useData();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  if (view === 'LOGIN' || !currentUser) return <Login />;

  const renderView = () => {
    switch (view) {
      case 'DASHBOARD': return <Dashboard />;
      case 'CLIENTS': return <Clients />;
      case 'LABORERS': return <Laborers />;
      case 'REPORTS': return <Reports />;
      case 'SETTINGS': return <Settings />;
      default: return <Dashboard />;
    }
  };

  const handleProfileSave = (u: string, p: string) => {
    updateCurrentUser(u, p);
    setIsProfileModalOpen(false);
  };

  return (
    <div className="flex min-h-screen transition-colors duration-500 bg-[#020617] text-white">
      <Sidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      
      <main className="flex-1 overflow-x-hidden p-6 lg:p-14 relative">
        {/* Mobile Header only */}
        <header className="lg:hidden flex justify-between items-center mb-10 no-print">
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-4 glass rounded-2xl text-white">
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-black tracking-tight text-white uppercase font-english">MAHERCO</h1>
          <button onClick={() => setIsProfileModalOpen(true)} className="p-4 glass rounded-2xl text-white">
            <UserIcon className="w-6 h-6" />
          </button>
        </header>

        <div className="max-w-[1600px] mx-auto w-full">
          {renderView()}
        </div>

        <nav className="fixed bottom-0 left-0 right-0 lg:hidden bg-luxury-950/95 backdrop-blur-2xl border-t border-white/5 px-8 py-5 flex justify-between items-center z-[100] no-print">
          {[
            { id: 'DASHBOARD', icon: LayoutDashboard },
            { id: 'CLIENTS', icon: Users },
            { id: 'LABORERS', icon: Construction },
            { id: 'REPORTS', icon: ClipboardList },
            { id: 'SETTINGS', icon: ShieldCheck },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id as any)}
              className={`p-4 rounded-2xl transition-all ${
                view === item.id ? 'bg-white text-luxury-950 shadow-2xl scale-110' : 'text-luxury-600'
              }`}
            >
              <item.icon className="w-6 h-6" />
            </button>
          ))}
        </nav>

        <UserSettingsModal 
          isOpen={isProfileModalOpen} 
          onClose={() => setIsProfileModalOpen(false)} 
          onSave={handleProfileSave} 
          initialUser={currentUser?.username || ''} 
        />
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
};

export default App;
