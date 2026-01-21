
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Lock, Construction, ArrowLeft } from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useData();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(u, p)) setErr(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-luxury-950 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] size-96 bg-white/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] size-96 bg-white/5 rounded-full blur-[100px]" />
      
      <div className="glass w-full max-w-md p-10 rounded-[3rem] space-y-10 relative z-10 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col items-center gap-4">
          <div className="size-16 rounded-2xl bg-white flex items-center justify-center text-luxury-950 shadow-2xl">
            <Construction className="w-8 h-8" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase font-english">CONTRACTOR PRO</h1>
            <p className="text-luxury-500 text-[10px] font-bold uppercase tracking-[0.4em]">Secure Access Point</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-luxury-500 uppercase tracking-widest px-2">Username</label>
              <input value={u} onChange={e => setU(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:ring-1 focus:ring-white/20 transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-luxury-500 uppercase tracking-widest px-2">Password</label>
              <input type="password" value={p} onChange={e => setP(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:ring-1 focus:ring-white/20 transition-all" />
            </div>
          </div>

          {err && <p className="text-red-500 text-[10px] font-black uppercase text-center">Invalid Credentials</p>}

          <button type="submit" className="w-full bg-white text-luxury-950 py-5 rounded-2xl font-black uppercase text-sm shadow-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 group">
            Unlock System <Lock className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>
        </form>

        <p className="text-center text-luxury-600 text-[10px] font-bold uppercase tracking-widest">MaherCo Global Systems v4.0.2</p>
      </div>
    </div>
  );
};

export default Login;
