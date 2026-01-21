
import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../context/DataContext';
import { 
  UserPlus, Trash2, Edit2, Camera, User as UserIcon, 
  Landmark, PlusCircle, MinusCircle, DollarSign, Calendar, 
  TrendingUp, ArrowDownCircle, ArrowUpCircle, 
  CheckCircle2, UserCircle2, Filter, Receipt, History, 
  ArrowRightLeft, BadgePercent, Coins, Wallet, X
} from 'lucide-react';
import { Modal } from '../components/SharedModals';

const Laborers: React.FC = () => {
  const { laborers, transactions, addLaborer, updateLaborer, addTransaction, deleteTransaction, language } = useData();
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  
  const [activeLaborer, setActiveLaborer] = useState<any>(null);
  const [historyTab, setHistoryTab] = useState<'ALL' | 'WAGE' | 'ADVANCE'>('ALL');
  
  const [addForm, setAddForm] = useState({ name: '', designation: '', dailyRate: 0, image: '' });
  const [editForm, setEditForm] = useState({ name: '', designation: '', dailyRate: 0, image: '' });
  
  const [transForm, setTransForm] = useState({ 
    amount: 0, 
    category: 'WAGE' as any 
  });

  const addFileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Advanced History Logic with Categorization
  const { filteredHistory, stats } = useMemo(() => {
    if (!activeLaborer) return { filteredHistory: [], stats: { totalWages: 0, totalAdvances: 0 } };
    
    const allTxns = transactions
      .filter(t => t.entityId === activeLaborer.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let currentBalance = 0;
    const historyWithBalance = allTxns.map(t => {
      currentBalance += t.amount;
      return { ...t, runningBalance: currentBalance };
    }).reverse();

    const totalWages = allTxns.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const totalAdvances = allTxns.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

    const filtered = historyTab === 'ALL' 
      ? historyWithBalance 
      : historyWithBalance.filter(t => (historyTab === 'WAGE' ? t.amount > 0 : t.amount < 0));

    return { filteredHistory: filtered, stats: { totalWages, totalAdvances } };
  }, [activeLaborer, transactions, historyTab]);

  const handleAddLaborer = () => {
    if(!addForm.name) return;
    addLaborer(addForm);
    setIsAddModalOpen(false);
    setAddForm({ name: '', designation: '', dailyRate: 0, image: '' });
  };

  const handleUpdateLaborer = () => {
    if (activeLaborer) {
      updateLaborer(activeLaborer.id, editForm);
      setIsEditModalOpen(false);
    }
  };

  const handleLogOpen = (laborer: any) => {
    setActiveLaborer(laborer);
    setHistoryTab('ALL');
    setTransForm({ amount: 0, category: 'WAGE' });
    setIsLogModalOpen(true);
  };

  const handleEditOpen = (e: React.MouseEvent, laborer: any) => {
    e.stopPropagation();
    setActiveLaborer(laborer);
    setEditForm({ name: laborer.name, designation: laborer.designation, dailyRate: laborer.dailyRate, image: laborer.image || '' });
    setIsEditModalOpen(true);
  };

  const handleAddTransaction = () => {
    if (!activeLaborer || transForm.amount <= 0) return;
    
    const isAdding = transForm.category === 'WAGE';
    const finalAmount = isAdding ? Math.abs(transForm.amount) : -Math.abs(transForm.amount);
    const description = isAdding ? 'إضافة رصيد مستحق (أجور)' : 'سحب سلفة نقدية';
    
    addTransaction({
      date: new Date().toISOString().split('T')[0],
      description: description,
      category: transForm.category,
      amount: finalAmount,
      entityId: activeLaborer.id
    });
    
    setTransForm(prev => ({ ...prev, amount: 0 }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'ADD' | 'EDIT') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (target === 'ADD') setAddForm(prev => ({ ...prev, image: reader.result as string }));
        if (target === 'EDIT') setEditForm(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-28 lg:pb-0 font-arabic text-right">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row-reverse justify-between items-center gap-6 no-print">
        <div className="text-right">
          <h2 className="text-4xl font-black text-white">إدارة الطاقم</h2>
          <p className="text-luxury-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-1">DIRECT STAFF CONTROL & PAYROLL</p>
        </div>
        
        <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-3 bg-white text-luxury-950 px-8 py-4 rounded-2xl font-black shadow-xl hover:scale-105 active:scale-95 transition-all text-[11px] uppercase tracking-wider">
          <UserPlus className="w-4 h-4" /> تسجيل عامل جديد
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
        {laborers.map(l => (
          <div key={l.id} onClick={() => handleLogOpen(l)} className="glass rounded-[2.5rem] border border-white/5 p-7 hover:bg-white/[0.04] transition-all cursor-pointer group flex flex-col shadow-xl active:scale-95 relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="size-14 rounded-2xl bg-luxury-900 border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center">
                 {l.image ? <img src={l.image} className="w-full h-full object-cover" /> : <UserIcon className="w-6 h-6 text-luxury-800" />}
              </div>
              <button onClick={(e) => handleEditOpen(e, l)} className="p-2.5 glass rounded-xl text-luxury-500 hover:text-white transition-all"><Edit2 className="w-3.5 h-3.5" /></button>
            </div>
            <div className="space-y-1 mb-10">
              <h3 className="text-lg font-black text-white">{l.name}</h3>
              <p className="text-[9px] font-black text-luxury-500 uppercase tracking-widest">{l.designation}</p>
            </div>
            <div className="mt-auto pt-6 border-t border-white/5 flex justify-between items-center">
               <div className="text-right">
                  <p className="text-[7px] font-black text-luxury-600 uppercase mb-1">صافي المستحق</p>
                  <p className={`text-xl font-black tabular-nums ${l.balance > 0 ? 'text-amber-500' : 'text-emerald-400'}`}>
                    ${Math.abs(l.balance).toLocaleString()}
                  </p>
               </div>
               <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  <p className="text-[7px] font-black text-luxury-600 uppercase mb-0.5 text-center">اليومية</p>
                  <p className="text-[10px] font-black text-white tabular-nums">${l.dailyRate}</p>
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- RE-ENGINEERED LABORER AUDIT MODAL --- */}
      <Modal isOpen={isLogModalOpen} onClose={() => setIsLogModalOpen(false)} title={`مركز التدقيق المالي: ${activeLaborer?.name}`}>
        <div className="flex flex-col h-[88vh] -m-8 bg-[#0f1117] font-arabic overflow-hidden rounded-[2.5rem] relative">
          
          {/* Section 1: Dynamic Balance Summary */}
          <div className="p-10 bg-gradient-to-b from-amber-500/[0.05] to-transparent border-b border-white/5 shrink-0">
            <div className="flex items-start justify-between mb-8">
               <div className="text-right">
                 <p className="text-[10px] font-black text-luxury-500 uppercase tracking-[0.3em] mb-2 opacity-70">الرصيد القائم بذمة المكتب</p>
                 <div className="flex items-center gap-4">
                    <h4 className={`text-5xl font-black tabular-nums ${activeLaborer?.balance > 0 ? 'text-amber-500' : 'text-emerald-400'}`}>
                       ${Math.abs(activeLaborer?.balance || 0).toLocaleString()}
                    </h4>
                    <div className="flex flex-col justify-center">
                       <span className="text-[10px] text-luxury-600 font-black uppercase tracking-widest">ر.س</span>
                       <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded bg-white/5 ${activeLaborer?.balance > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                          {activeLaborer?.balance > 0 ? 'PAYABLE' : 'CLEAR'}
                       </span>
                    </div>
                 </div>
               </div>
               <div className="size-20 rounded-[2rem] bg-luxury-900 border border-white/10 overflow-hidden shadow-2xl shrink-0 flex items-center justify-center">
                  {activeLaborer?.image ? <img src={activeLaborer.image} className="w-full h-full object-cover" /> : <UserCircle2 className="w-10 h-10 text-white/5" />}
               </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
               <div className="p-5 rounded-2xl glass border-emerald-500/10 bg-emerald-500/[0.02]">
                  <p className="text-[7px] font-black text-emerald-500 uppercase tracking-widest mb-1">إجمالي الأجور المسجلة</p>
                  <div className="flex justify-between items-center">
                     <p className="text-xl font-black text-white tabular-nums">${stats.totalWages.toLocaleString()}</p>
                     <TrendingUp className="w-4 h-4 text-emerald-500 opacity-40" />
                  </div>
               </div>
               <div className="p-5 rounded-2xl glass border-red-500/10 bg-red-500/[0.02]">
                  <p className="text-[7px] font-black text-red-500 uppercase tracking-widest mb-1">إجمالي السلف المصروفة</p>
                  <div className="flex justify-between items-center">
                     <p className="text-xl font-black text-white tabular-nums">${stats.totalAdvances.toLocaleString()}</p>
                     <ArrowDownCircle className="w-4 h-4 text-red-500 opacity-40" />
                  </div>
               </div>
            </div>
          </div>

          {/* Section 2: Command & Entry Hub */}
          <div className="px-10 py-8 bg-[#161b22]/40 border-b border-white/5 shrink-0">
             <div className="max-w-2xl mx-auto space-y-6">
                <div className="flex gap-4 p-1.5 bg-black/40 rounded-[1.8rem] border border-white/5">
                   <button 
                    onClick={() => setTransForm({...transForm, category: 'WAGE'})} 
                    className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.4rem] text-[10px] font-black uppercase transition-all ${transForm.category === 'WAGE' ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20' : 'text-luxury-500 hover:text-white'}`}
                   >
                     <Coins className="w-3.5 h-3.5" /> إضافة مستحق
                   </button>
                   <button 
                    onClick={() => setTransForm({...transForm, category: 'ADVANCE'})} 
                    className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.4rem] text-[10px] font-black uppercase transition-all ${transForm.category === 'ADVANCE' ? 'bg-red-500 text-white shadow-xl shadow-red-500/20' : 'text-luxury-500 hover:text-white'}`}
                   >
                     <History className="w-3.5 h-3.5" /> صرف سلفة
                   </button>
                </div>

                <div className="grid grid-cols-12 gap-4 items-center bg-[#0b0d14] p-5 rounded-[2rem] border border-white/10 shadow-inner">
                   <div className="col-span-8 flex flex-col justify-center px-4">
                      <p className="text-[8px] font-black text-luxury-700 uppercase mb-2 tracking-widest">المبلغ المراد تقييده</p>
                      <input 
                        type="number" 
                        value={transForm.amount || ''} 
                        onChange={e => setTransForm({...transForm, amount: Number(e.target.value)})} 
                        placeholder="0.00"
                        className="bg-transparent border-none text-white font-black text-4xl tabular-nums outline-none p-0 w-full" 
                      />
                   </div>
                   <div className="col-span-4">
                      <button 
                        onClick={handleAddTransaction} 
                        className={`w-full h-16 rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 ${transForm.category === 'WAGE' ? 'bg-white text-luxury-950' : 'bg-red-500 text-white'}`}
                      >
                         حفظ
                      </button>
                   </div>
                </div>
             </div>
          </div>

          {/* Section 3: Smart Audit History (Filtered) */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-10 bg-[#0b0d14]">
             <div className="max-w-3xl mx-auto">
                
                {/* Categorized Filter Tabs */}
                <div className="flex items-center justify-between border-b border-white/5 pb-4 px-2 mb-8 sticky top-0 bg-[#0b0d14] z-10">
                   <div className="flex gap-8">
                      <button 
                        onClick={() => setHistoryTab('ALL')}
                        className={`relative pb-2 text-[10px] font-black uppercase tracking-widest transition-all ${historyTab === 'ALL' ? 'text-white' : 'text-luxury-600 hover:text-luxury-400'}`}
                      >
                        الكل
                        {historyTab === 'ALL' && <div className="absolute bottom-[-1.1rem] left-0 right-0 h-1 bg-white rounded-full shadow-[0_0_10px_white]" />}
                      </button>
                      <button 
                        onClick={() => setHistoryTab('WAGE')}
                        className={`relative pb-2 text-[10px] font-black uppercase tracking-widest transition-all ${historyTab === 'WAGE' ? 'text-emerald-400' : 'text-luxury-600 hover:text-emerald-400'}`}
                      >
                        الأجور
                        {historyTab === 'WAGE' && <div className="absolute bottom-[-1.1rem] left-0 right-0 h-1 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]" />}
                      </button>
                      <button 
                        onClick={() => setHistoryTab('ADVANCE')}
                        className={`relative pb-2 text-[10px] font-black uppercase tracking-widest transition-all ${historyTab === 'ADVANCE' ? 'text-red-400' : 'text-luxury-600 hover:text-red-400'}`}
                      >
                        السلف
                        {historyTab === 'ADVANCE' && <div className="absolute bottom-[-1.1rem] left-0 right-0 h-1 bg-red-500 rounded-full shadow-[0_0_10px_#ef4444]" />}
                      </button>
                   </div>
                   <div className="flex items-center gap-2 opacity-20">
                      <Filter className="w-3.5 h-3.5" />
                      <span className="text-[8px] font-black uppercase tracking-[0.3em]">تصنيف السجل</span>
                   </div>
                </div>

                <div className="space-y-3">
                   {filteredHistory.map((t) => (
                      <div key={t.id} className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:bg-white/[0.04] transition-all hover:translate-x-[-4px]">
                         <div className="flex items-center gap-6">
                            <div className={`size-12 rounded-2xl flex items-center justify-center border transition-all group-hover:scale-110 ${t.amount >= 0 ? 'bg-emerald-500/10 border-emerald-500/10 text-emerald-500' : 'bg-red-500/10 border-red-500/10 text-red-500'}`}>
                               {t.amount >= 0 ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                            </div>
                            <div className="text-right">
                               <div className="flex items-center gap-3">
                                  <p className="text-base font-black text-white">{t.description}</p>
                                  <span className={`text-[7px] font-black uppercase px-2 py-0.5 rounded border ${t.amount >= 0 ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/10' : 'bg-red-500/10 text-red-400 border-red-500/10'}`}>
                                     {t.amount >= 0 ? 'WAGE' : 'DEBIT'}
                                  </span>
                               </div>
                               <div className="flex items-center gap-4 mt-2 text-luxury-600">
                                  <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /><p className="text-[10px] font-bold tabular-nums tracking-widest">{t.date}</p></div>
                                  <div className="size-1 rounded-full bg-luxury-800" />
                                  <p className="text-[9px] font-black uppercase tracking-widest opacity-50">TXN: {t.id.split('-')[1]}</p>
                               </div>
                            </div>
                         </div>
                         
                         <div className="flex items-center gap-10">
                            <div className="text-left">
                               <p className={`text-2xl font-black tabular-nums ${t.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                 {t.amount >= 0 ? '+' : '-'}${Math.abs(t.amount).toLocaleString()}
                               </p>
                               <p className="text-[9px] font-black text-luxury-700 uppercase mt-1 tracking-widest">الرصيد: {t.runningBalance.toLocaleString()}</p>
                            </div>
                            <button onClick={() => confirm('حذف الحركة المالية بشكل نهائي؟') && deleteTransaction(t.id)} className="p-3 text-red-500/10 hover:text-red-500 hover:bg-red-500/5 rounded-2xl transition-all opacity-0 group-hover:opacity-100">
                               <Trash2 className="w-4 h-4" />
                            </button>
                         </div>
                      </div>
                   ))}
                   
                   {filteredHistory.length === 0 && (
                      <div className="py-24 text-center border-2 border-dashed border-white/[0.03] rounded-[3.5rem] opacity-20 flex flex-col items-center gap-6">
                         <Receipt className="w-16 h-16" />
                         <div>
                            <p className="font-black text-xs uppercase tracking-[0.4em]">سجل الحركات فارغ لهذا التصنيف</p>
                            <p className="text-[10px] font-bold mt-2">لا توجد عمليات مسجلة متوافقة مع هذا الفلتر</p>
                         </div>
                      </div>
                   )}
                </div>
             </div>
          </div>
          
          {/* Floating Close Button */}
          {/* Fix: Added missing 'X' icon to lucide-react imports above */}
          <button onClick={() => setIsLogModalOpen(false)} className="absolute top-8 left-8 p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-[60]">
             <X className="w-6 h-6 text-white" />
          </button>
        </div>
      </Modal>

      {/* Management Modals (Add/Edit) */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="تسجيل عامل جديد">
        <div className="space-y-8 text-right font-arabic">
          <div className="flex flex-col items-center gap-4">
             <div onClick={() => addFileInputRef.current?.click()} className="size-24 rounded-[2rem] glass border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer overflow-hidden group hover:border-white/40 transition-all">
                {addForm.image ? <img src={addForm.image} className="w-full h-full object-cover" /> : <div className="text-center group-hover:scale-110 transition-transform"><Camera className="w-7 h-7 text-luxury-700 m-auto" /><span className="text-[7px] font-black text-luxury-600 uppercase block mt-1">صورة العامل</span></div>}
             </div>
             <input type="file" ref={addFileInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'ADD')} accept="image/*" />
          </div>
          <div className="space-y-5">
             <input value={addForm.name} onChange={e => setAddForm({...addForm, name: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-black text-lg" placeholder="الاسم بالكامل" />
             <div className="grid grid-cols-2 gap-4">
                <input value={addForm.designation} onChange={e => setAddForm({...addForm, designation: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-bold text-sm" placeholder="التخصص" />
                <input type="number" value={addForm.dailyRate || ''} onChange={e => setAddForm({...addForm, dailyRate: Number(e.target.value)})} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right font-black outline-none text-sm" placeholder="الأجرة اليومية" />
             </div>
          </div>
          <button onClick={handleAddLaborer} className="w-full py-5 bg-white text-luxury-950 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl transition-all active:scale-95">تفعيل ملف العامل</button>
        </div>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="تحديث الملف الوظيفي">
        <div className="space-y-6 text-right font-arabic">
          <div className="flex flex-col items-center gap-4">
             <div onClick={() => editFileInputRef.current?.click()} className="size-20 rounded-[1.8rem] glass border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer overflow-hidden group">
                {editForm.image ? <img src={editForm.image} className="w-full h-full object-cover" /> : <Camera className="w-6 h-6 text-luxury-700 m-auto" />}
             </div>
             <input type="file" ref={editFileInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'EDIT')} accept="image/*" />
          </div>
          <div className="space-y-4">
             <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full glass border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-black" />
             <input value={editForm.designation} onChange={e => setEditForm({...editForm, designation: e.target.value})} className="w-full glass border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-bold" />
             <input type="number" value={editForm.dailyRate} onChange={e => setEditForm({...editForm, dailyRate: Number(e.target.value)})} className="w-full glass border-white/10 rounded-2xl px-6 py-4 text-white text-right font-black outline-none" />
          </div>
          <button onClick={handleUpdateLaborer} className="w-full py-5 bg-white text-luxury-950 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">حفظ التعديلات</button>
        </div>
      </Modal>

    </div>
  );
};

export default Laborers;
