
import React from 'react';
import { useData } from '../context/DataContext';
import { View, Theme } from '../types';
import {
  LayoutDashboard,
  Users,
  Construction,
  ClipboardList,
  ShieldCheck,
  LogOut,
  Palette
} from 'lucide-react';

const Sidebar: React.FC<{ isOpen?: boolean, onClose?: () => void }> = ({ isOpen, onClose }) => {
  const { view, setView, language, setLanguage, setTheme, activeTheme, logout, currentUser } = useData();

  const menuItems = [
    { id: 'DASHBOARD' as View, icon: LayoutDashboard, labelAr: 'لوحة التحكم', labelEn: 'Dashboard' },
    { id: 'CLIENTS' as View, icon: Users, labelAr: 'إدارة العملاء', labelEn: 'Clients' },
    { id: 'LABORERS' as View, icon: Construction, labelAr: 'طاقم العمل', labelEn: 'Laborers' },
    { id: 'REPORTS' as View, icon: ClipboardList, labelAr: 'التقارير المالية', labelEn: 'Reports' },
    { id: 'SETTINGS' as View, icon: ShieldCheck, labelAr: 'صلاحيات النظام', labelEn: 'Permissions' },
  ];

  const themes: { id: Theme, color: string }[] = [
    { id: 'CARBON', color: '#1e293b' },
    { id: 'STEEL', color: '#475569' },
    { id: 'ICE', color: '#94a3b8' },
    { id: 'SLATE', color: '#0f172a' },
  ];

  const handleNav = (id: View) => {
    setView(id);
    if (onClose) onClose();
  };

  return (
    <aside className={ `fixed inset-y-0 right-0 z-[100] w-72 bg-luxury-950 border-l border-white/5 flex flex-col justify-between py-8 px-6 transition-transform duration-300 lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}` }>
      <div className="flex flex-col gap-10">
        <div className="flex items-center gap-4 px-2">
          <div className="size-11 rounded-xl bg-luxury-800 flex items-center justify-center border border-white/10 shadow-lg" style={ { backgroundColor: themes.find(t => t.id === activeTheme)?.color } }>
            <Construction className="text-white w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-white text-lg font-black leading-none tracking-tight font-english">MAHERCO</h1>
            <p className="text-luxury-400 text-[10px] uppercase tracking-[0.2em] mt-1 font-bold">CONTRACTOR PRO</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          { menuItems.map((item) => (
            (item.id !== 'SETTINGS' || currentUser?.role === 'ADMIN') && (
              <button
                key={ item.id }
                onClick={ () => handleNav(item.id) }
                className={ `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group ${view === item.id
                  ? 'bg-white/10 text-white shadow-lg'
                  : 'text-luxury-400 hover:text-white hover:bg-white/5'
                  }` }
              >
                <item.icon className={ `w-5 h-5 transition-transform duration-300 ${view === item.id ? 'scale-110' : 'group-hover:scale-110'}` } />
                <span className="text-sm font-bold tracking-wide">
                  { language === 'AR' ? item.labelAr : item.labelEn }
                </span>
              </button>
            )
          )) }
        </nav>

        <div className="px-4 py-6 border-y border-white/5">
          <p className="text-[10px] text-luxury-500 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
            <Palette className="w-3 h-3" />
            { language === 'AR' ? 'سمات النظام' : 'INTERFACE THEMES' }
          </p>
          <div className="flex gap-4">
            { themes.map(t => (
              <button
                key={ t.id }
                onClick={ () => setTheme(t.id) }
                className={ `size-6 rounded-full border-2 transition-transform hover:scale-125 ${activeTheme === t.id ? 'border-white scale-125 shadow-lg' : 'border-white/10'}` }
                style={ { backgroundColor: t.color } }
                title={ t.id }
              />
            )) }
          </div>
        </div>

        <div className="px-4 py-2">
          <button
            onClick={ () => setLanguage(language === 'AR' ? 'EN' : 'AR') }
            className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 group"
          >
            <span className="text-[10px] font-black text-luxury-400 uppercase tracking-widest group-hover:text-white transition-colors">
              { language === 'AR' ? 'AL-LUGHAH (ENGLISH)' : 'اللغة (العربية)' }
            </span>
            <div className={ `text-[10px] font-black px-2 py-0.5 rounded ${language === 'AR' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}` }>
              { language }
            </div>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <button
          onClick={ logout }
          className="w-full flex items-center gap-3 p-3 glass rounded-xl border border-white/5 hover:bg-red-500/10 group transition-all"
        >
          <div className="size-10 rounded-full bg-luxury-800 border-2 border-white/10 overflow-hidden shrink-0">
            <img src={ `https://ui-avatars.com/api/?name=${currentUser?.username}&background=random` } alt="User" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col text-right overflow-hidden">
            <p className="text-xs font-bold text-white tracking-wide truncate">{ currentUser?.username }</p>
            <p className="text-[10px] text-luxury-400 font-medium group-hover:text-red-400 transition-colors flex items-center gap-1">
              <LogOut className="w-3 h-3" />
              { language === 'AR' ? 'تسجيل الخروج' : 'Logout' }
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
