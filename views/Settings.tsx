
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Shield, Database, Trash2, Download, Upload, UserPlus, ShieldCheck } from 'lucide-react';
import { Modal } from '../components/SharedModals';

const Settings: React.FC = () => {
  const { backupData, restoreData, resetData, language, users, addUser } = useData();
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'VIEWER' as any });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => restoreData(e.target?.result as string);
      reader.readAsText(file);
    }
  };

  const handleAddUser = () => {
    addUser(newUser);
    setIsAddUserOpen(false);
    setNewUser({ username: '', password: '', role: 'VIEWER' });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24 lg:pb-0">
      <header className="space-y-2 text-right">
        <h2 className="text-5xl font-black text-white">{language === 'AR' ? 'صلاحيات النظام' : 'System Permissions'}</h2>
        <p className="text-luxury-500">إدارة المستخدمين وقواعد البيانات وعمليات الصيانة.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass p-8 rounded-[2rem] space-y-8">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-2xl bg-white/5 flex items-center justify-center text-white border border-white/10"><Database className="w-6 h-6" /></div>
            <h3 className="text-xl font-black text-white">إدارة البيانات</h3>
          </div>
          <div className="space-y-4">
            <button onClick={backupData} className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all group">
              <span className="font-bold text-white text-sm">نسخة احتياطية</span>
              <Download className="w-5 h-5 text-luxury-400 group-hover:text-white" />
            </button>
            <label className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all group cursor-pointer">
              <span className="font-bold text-white text-sm">استعادة نسخة</span>
              <Upload className="w-5 h-5 text-luxury-400 group-hover:text-white" />
              <input type="file" className="hidden" accept=".json" onChange={handleFileUpload} />
            </label>
            <button onClick={resetData} className="w-full flex items-center justify-between p-4 bg-red-500/5 hover:bg-red-500/10 rounded-2xl transition-all group border border-red-500/20">
              <span className="font-bold text-red-500 text-sm">إعادة ضبط المصنع</span>
              <Trash2 className="w-5 h-5 text-red-500" />
            </button>
          </div>
        </div>

        <div className="glass p-8 rounded-[2rem] space-y-8">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-2xl bg-white/5 flex items-center justify-center text-white border border-white/10"><Shield className="w-6 h-6" /></div>
            <h3 className="text-xl font-black text-white">المستخدمون</h3>
          </div>
          <div className="space-y-4">
            <button onClick={() => setIsAddUserOpen(true)} className="w-full flex items-center justify-between p-4 bg-white text-luxury-950 rounded-2xl transition-all shadow-xl font-black uppercase text-xs">
              <span>إضافة موظف جديد</span>
              <UserPlus className="w-4 h-4" />
            </button>
            <div className="space-y-2 pt-4">
              {users.map(user => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-luxury-800 flex items-center justify-center text-[10px] font-black text-white">{user.username[0].toUpperCase()}</div>
                    <span className="text-sm font-bold text-white">{user.username}</span>
                  </div>
                  <span className="text-[10px] px-2 py-1 bg-white/10 rounded text-luxury-400 font-black uppercase">{user.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} title="إضافة مستخدم جديد">
        <div className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-luxury-500 uppercase">اسم المستخدم</label>
            <input value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-right outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-luxury-500 uppercase">كلمة المرور</label>
            <input type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-right outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-luxury-500 uppercase">الصلاحية</label>
            <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as any})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-right outline-none">
              <option value="VIEWER" className="bg-luxury-900">مشاهد (Viewer)</option>
              <option value="ADMIN" className="bg-luxury-900">مدير (Admin)</option>
            </select>
          </div>
          <button onClick={handleAddUser} className="w-full py-4 bg-white text-luxury-950 rounded-xl font-black uppercase text-sm mt-4">إنشاء الحساب</button>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
