
import React, { useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center p-6 border-b border-white/5">
          <h3 className="text-xl font-black text-white">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-luxury-400 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-8">{children}</div>
      </div>
    </div>
  );
};

export const UserSettingsModal: React.FC<{ isOpen: boolean, onClose: () => void, onSave: (u: string, p: string) => void, initialUser: string }> = ({ isOpen, onClose, onSave, initialUser }) => {
  const [u, setU] = useState(initialUser);
  const [p, setP] = useState('');
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="إعدادات الملف الشخصي">
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-luxury-500 uppercase tracking-widest">اسم المستخدم الجديد</label>
          <input value={u} onChange={e => setU(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-white/20 transition-all outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-luxury-500 uppercase tracking-widest">كلمة المرور الجديدة</label>
          <input type="password" value={p} onChange={e => setP(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-white/20 transition-all outline-none" />
        </div>
        <div className="flex gap-4 pt-4">
          <button onClick={() => onSave(u, p)} className="flex-1 bg-white text-luxury-950 py-4 rounded-xl font-black uppercase text-sm shadow-xl hover:brightness-110 transition-all flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> حفظ التعديلات
          </button>
          <button onClick={onClose} className="flex-1 bg-white/5 text-white py-4 rounded-xl font-black uppercase text-sm hover:bg-white/10 transition-all">
            إلغاء
          </button>
        </div>
      </div>
    </Modal>
  );
};
