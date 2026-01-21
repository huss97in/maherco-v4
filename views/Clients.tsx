
import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../context/DataContext';
import {
   Plus, Search, User, Users, UserPlus,
   ChevronLeft, DollarSign, AlertCircle, Receipt, History,
   ArrowUpRight, Wallet, Calendar, Trash2, Edit2, Save,
   TrendingUp, TrendingDown, Package, Layers, PlusCircle,
   MinusCircle, Camera, X, CheckCircle2, Tag, FileText,
   BarChart3, Phone
} from 'lucide-react';
import { Modal } from '../components/SharedModals';

const Clients: React.FC = () => {
   const { clients, projects, transactions, addClient, updateClient, addProject, updateProject, addTransaction, updateTransaction, deleteTransaction } = useData();

   const [searchQuery, setSearchQuery] = useState('');
   const [activeClientId, setActiveClientId] = useState<string | null>(clients[0]?.id || null);
   const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
   const [activePaymentId, setActivePaymentId] = useState<string | null>(null);

   // Modals States
   const [isAddClientOpen, setIsAddClientOpen] = useState(false);
   const [isEditClientOpen, setIsEditClientOpen] = useState(false);
   const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
   const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
   const [isClientLogOpen, setIsClientLogOpen] = useState(false);
   const [isProjectDetailsOpen, setIsProjectDetailsOpen] = useState(false);
   const [isEditPaymentOpen, setIsEditPaymentOpen] = useState(false);

   // States for Project Details
   const [transType, setTransType] = useState<'INCOME' | 'EXPENSE'>('INCOME');
   const [projectHistoryTab, setProjectHistoryTab] = useState<'PAYMENTS' | 'EXPENSES' | 'AUDIT'>('PAYMENTS');

   // Forms States
   const [clientForm, setClientForm] = useState({ name: '', company: '', phone: '', image: '' });
   const [projectForm, setProjectForm] = useState({ name: '', totalValue: 0, status: 'IN_PROGRESS' as any });
   const [paymentForm, setPaymentForm] = useState({ amount: 0, description: '', image: '', expenseCategory: 'مواد' });

   const clientFileInputRef = useRef<HTMLInputElement>(null);
   const editClientFileInputRef = useRef<HTMLInputElement>(null);
   const paymentFileInputRef = useRef<HTMLInputElement>(null);
   const editPaymentFileInputRef = useRef<HTMLInputElement>(null);

   // Data Selectors
   const selectedClient = clients.find(c => c.id === activeClientId);
   const clientProjects = projects.filter(p => p.clientId === activeClientId);
   const selectedProject = projects.find(p => p.id === activeProjectId);

   // Stats Logic
   const projectStats = useMemo(() => {
      if (!activeProjectId) return { income: 0, expenses: 0, net: 0, percentCollected: 0 };
      const pIn = transactions.filter(t => t.entityId === activeProjectId && t.category === 'INCOME').reduce((s, t) => s + t.amount, 0);
      const pOut = transactions.filter(t => t.entityId === activeProjectId && t.category === 'EXPENSE').reduce((s, t) => s + Math.abs(t.amount), 0);
      const totalV = selectedProject?.totalValue || 1;
      return {
         income: pIn,
         expenses: pOut,
         net: pIn - pOut,
         percentCollected: Math.min(100, Math.round((pIn / totalV) * 100))
      };
   }, [activeProjectId, transactions, selectedProject]);

   const filteredClients = useMemo(() => {
      return clients.filter(c => {
         const searchLower = searchQuery.toLowerCase();
         return c.name.toLowerCase().includes(searchLower) ||
            c.company.toLowerCase().includes(searchLower);
      });
   }, [clients, searchQuery]);

   const projectLedger = useMemo(() => {
      if (!activeProjectId) return [];
      if (projectHistoryTab === 'AUDIT') return transactions.filter(t => t.entityId === activeProjectId).sort((a, b) => {
         const timeA = a.date ? new Date(a.date).getTime() : 0;
         const timeB = b.date ? new Date(b.date).getTime() : 0;
         return timeB - timeA;
      });
      const filterCat = projectHistoryTab === 'PAYMENTS' ? 'INCOME' : 'EXPENSE';
      return transactions
         .filter(t => t.entityId === activeProjectId && t.category === filterCat)
         .sort((a, b) => {
            const timeA = a.date ? new Date(a.date).getTime() : 0;
            const timeB = b.date ? new Date(b.date).getTime() : 0;
            return timeB - timeA;
         });
   }, [activeProjectId, transactions, projectHistoryTab]);

   const clientLedger = useMemo(() => {
      if (!activeClientId) return [];
      const clientProjectIds = projects.filter(p => p.clientId === activeClientId).map(p => p.id);
      return transactions
         .filter(t => t.entityId && clientProjectIds.includes(t.entityId))
         .sort((a, b) => {
            const timeA = a.date ? new Date(a.date).getTime() : 0;
            const timeB = b.date ? new Date(b.date).getTime() : 0;
            return timeB - timeA;
         });
   }, [activeClientId, projects, transactions]);

   // Handlers
   const handleAddClient = () => {
      if (!clientForm.name) return;
      addClient(clientForm);
      setIsAddClientOpen(false);
      setClientForm({ name: '', company: '', phone: '', image: '' });
   };

   const handleEditClientOpen = () => {
      if (selectedClient) {
         setClientForm({ name: selectedClient.name, company: selectedClient.company, phone: selectedClient.phone || '', image: selectedClient.image || '' });
         setIsEditClientOpen(true);
      }
   };

   const handleUpdateClient = () => {
      if (activeClientId) {
         updateClient(activeClientId, clientForm);
         setIsEditClientOpen(false);
      }
   };

   const handleAddProject = () => {
      if (!projectForm.name || !activeClientId) return;
      addProject({
         name: projectForm.name,
         totalValue: projectForm.totalValue,
         clientId: activeClientId,
         status: 'IN_PROGRESS'
      });
      setIsAddProjectOpen(false);
      setProjectForm({ name: '', totalValue: 0, status: 'IN_PROGRESS' });
   };

   const handleEditProjectOpen = () => {
      if (selectedProject) {
         setProjectForm({ name: selectedProject.name, totalValue: selectedProject.totalValue, status: selectedProject.status });
         setIsEditProjectOpen(true);
      }
   };

   const handleUpdateProject = () => {
      if (activeProjectId) {
         updateProject(activeProjectId, projectForm);
         setIsEditProjectOpen(false);
      }
   };

   const handleAddProjectTransaction = () => {
      if (!activeProjectId || paymentForm.amount <= 0) return;
      const finalAmount = transType === 'INCOME' ? Math.abs(paymentForm.amount) : -Math.abs(paymentForm.amount);
      const categoryTag = transType === 'EXPENSE' ? `[${paymentForm.expenseCategory}] ` : '';
      const finalDesc = paymentForm.description || (transType === 'INCOME' ? `تحصيل دفعة` : `صرف تكاليف ${paymentForm.expenseCategory}`);

      addTransaction({
         date: new Date().toISOString().split('T')[0],
         description: `${categoryTag}${finalDesc}`,
         category: transType,
         amount: finalAmount,
         entityId: activeProjectId,
         image: paymentForm.image
      });

      setPaymentForm({ amount: 0, description: '', image: '', expenseCategory: 'مواد' });
   };

   const handleEditPaymentOpen = (t: any) => {
      setActivePaymentId(t.id);
      setPaymentForm({ amount: Math.abs(t.amount), description: t.description, image: t.image || '', expenseCategory: 'مواد' });
      setIsEditPaymentOpen(true);
   };

   const handleUpdatePayment = () => {
      if (activePaymentId) {
         const txn = transactions.find(t => t.id === activePaymentId);
         if (!txn) return;
         const finalAmount = txn.category === 'INCOME' ? Math.abs(paymentForm.amount) : -Math.abs(paymentForm.amount);
         updateTransaction(activePaymentId, { ...paymentForm, amount: finalAmount });
         setIsEditPaymentOpen(false);
      }
   };

   const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'CLIENT' | 'PAYMENT' | 'EDIT_CLIENT' | 'EDIT_PAYMENT') => {
      const file = e.target.files?.[0];
      if (file) {
         const reader = new FileReader();
         reader.onloadend = () => {
            if (target === 'CLIENT' || target === 'EDIT_CLIENT') setClientForm({ ...clientForm, image: reader.result as string });
            if (target === 'PAYMENT' || target === 'EDIT_PAYMENT') setPaymentForm({ ...paymentForm, image: reader.result as string });
         };
         reader.readAsDataURL(file);
      }
   };

   return (
      <div className="flex flex-col gap-8 pb-24 lg:pb-0 font-arabic text-right">

         {/* --- Main View Header --- */ }
         <div className="flex flex-col lg:flex-row-reverse justify-between items-center gap-6 no-print">
            <div className="flex items-center gap-4">
               <div className="text-right">
                  <h2 className="text-4xl font-black text-white leading-tight">إدارة حسابات العملاء</h2>
                  <p className="text-[10px] text-luxury-500 font-bold uppercase tracking-widest">FINANCIAL CLIENT MANAGEMENT</p>
               </div>
               <div className="size-14 rounded-2xl glass border border-white/10 flex items-center justify-center bg-white/[0.02] shadow-xl">
                  <Users className="w-6 h-6 text-luxury-400" />
               </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
               <div className="relative flex-1 lg:w-80">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-500" />
                  <input
                     type="text"
                     placeholder="بحث في أسماء العملاء..."
                     value={ searchQuery }
                     onChange={ (e) => setSearchQuery(e.target.value) }
                     className="w-full bg-[#161b26] border border-white/5 rounded-2xl pr-12 pl-4 py-4 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none transition-all shadow-inner"
                  />
               </div>
               <button onClick={ () => setIsAddClientOpen(true) } className="flex items-center gap-3 bg-white text-luxury-950 px-8 py-4 rounded-2xl font-black text-xs shadow-xl hover:scale-105 active:scale-95 transition-all">
                  <UserPlus className="w-4 h-4" /> تسجيل عميل جديد
               </button>
            </div>
         </div>

         <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Side: Client Grid */ }
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 h-fit">
               { filteredClients.map(c => (
                  <div
                     key={ c.id }
                     onClick={ () => setActiveClientId(c.id) }
                     className={ `glass p-6 rounded-[2.5rem] border transition-all cursor-pointer group flex items-center gap-5 ${activeClientId === c.id ? 'bg-white/5 border-white/20 ring-1 ring-white/10' : 'border-white/5 hover:bg-white/[0.03]'}` }
                  >
                     <div className="size-16 rounded-[1.8rem] bg-luxury-900 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center shadow-2xl relative">
                        { c.image ? <img src={ c.image } className="w-full h-full object-cover" /> : <User className="w-6 h-6 text-luxury-800" /> }
                        { activeClientId === c.id && <div className="absolute inset-0 border-2 border-blue-500 rounded-[1.8rem]" /> }
                     </div>
                     <div className="flex-1 text-right overflow-hidden">
                        <h4 className="text-lg font-black text-white truncate">{ c.name }</h4>
                        <p className="text-[10px] font-bold text-luxury-500 uppercase tracking-widest truncate">{ c.company || 'عميل فردي' }</p>
                        <div className="mt-3">
                           <span className="text-[9px] font-black bg-white/5 text-luxury-400 px-3 py-1 rounded-full border border-white/5">
                              { projects.filter(p => p.clientId === c.id).length } عقود نشطة
                           </span>
                        </div>
                     </div>
                     <ChevronLeft className={ `w-4 h-4 transition-all ${activeClientId === c.id ? 'text-white -translate-x-2' : 'text-luxury-800 opacity-0 group-hover:opacity-100'}` } />
                  </div>
               )) }
            </div>

            {/* Right Side: Profile Preview */ }
            <aside className="w-full lg:w-[480px] space-y-6 no-print">
               { selectedClient ? (
                  <div className="glass rounded-[3.5rem] bg-[#161b26]/60 border-white/5 p-10 flex flex-col h-full shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-left-4 duration-500">
                     <div className="flex items-start justify-between mb-10 pb-8 border-b border-white/5">
                        <div className="text-right">
                           <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-2xl font-black text-white">{ selectedClient.name }</h3>
                              <button onClick={ handleEditClientOpen } className="p-1.5 glass rounded-lg text-luxury-500 hover:text-white transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                           </div>
                           <div className="flex items-center gap-3 text-luxury-500 text-xs">
                              <Phone className="w-3 h-3" />
                              <span className="tabular-nums font-bold">{ selectedClient.phone || 'غير مسجل' }</span>
                           </div>
                           <button onClick={ () => setIsClientLogOpen(true) } className="mt-6 flex items-center gap-2 text-[9px] font-black text-blue-400 uppercase tracking-widest hover:text-white transition-colors">
                              <History className="w-3.5 h-3.5" /> كشف الحساب الشامل
                           </button>
                        </div>
                        <div className="size-20 rounded-[2rem] bg-luxury-900 border border-white/10 overflow-hidden shadow-2xl">
                           { selectedClient.image ? <img src={ selectedClient.image } className="w-full h-full object-cover" /> : <User className="w-8 h-8 m-6 text-luxury-800" /> }
                        </div>
                     </div>

                     <div className="flex justify-between items-center mb-6 px-2">
                        <h4 className="text-[9px] font-black text-luxury-500 uppercase tracking-[0.3em]">ملفات العقود</h4>
                        <button onClick={ () => setIsAddProjectOpen(true) } className="p-2.5 bg-white/5 rounded-xl text-white hover:bg-white hover:text-luxury-950 transition-all shadow-lg flex items-center gap-2 group">
                           <Plus className="w-3.5 h-3.5" />
                           <span className="text-[9px] font-black uppercase">فتح مشروع</span>
                        </button>
                     </div>

                     <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1 max-h-[450px]">
                        { clientProjects.map(p => (
                           <div key={ p.id } onClick={ () => { setActiveProjectId(p.id); setIsProjectDetailsOpen(true); } } className="p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-white/20 hover:bg-white/[0.05] transition-all flex justify-between items-center cursor-pointer group">
                              <div className="text-right">
                                 <p className="text-sm font-black text-white group-hover:text-blue-400 transition-colors">{ p.name }</p>
                                 <div className="flex items-center gap-3 mt-1.5 opacity-60">
                                    <span className="text-[9px] font-bold text-luxury-400 tabular-nums">${ p.totalValue.toLocaleString() }</span>
                                    <div className="h-1 w-1 rounded-full bg-luxury-800" />
                                    <span className="text-[9px] font-black text-emerald-500 tabular-nums">${ p.amountPaid.toLocaleString() }</span>
                                 </div>
                              </div>
                              <button className="text-[8px] font-black text-luxury-500 group-hover:text-white flex items-center gap-1 transition-colors uppercase tracking-widest"><ArrowUpRight className="w-3 h-3" /> تدقيق</button>
                           </div>
                        )) }
                     </div>
                  </div>
               ) : (
                  <div className="h-full flex flex-col items-center justify-center glass rounded-[3.5rem] opacity-20 border-dashed border-2 border-white/10 py-40">
                     <User className="size-16 mb-4 text-luxury-700" />
                     <p className="font-black uppercase tracking-[0.3em] text-[9px] text-luxury-500">برجاء اختيار عميل للعرض</p>
                  </div>
               ) }
            </aside>
         </div>

         {/* --- RE-ENGINEERED PROJECT DETAILS MODAL (Practical Layout) --- */ }
         <Modal isOpen={ isProjectDetailsOpen } onClose={ () => setIsProjectDetailsOpen(false) } title={ `مركز تدقيق المشروع: ${selectedProject?.name}` }>
            <div className="flex flex-col h-[94vh] -m-8 bg-[#0f1117] font-arabic overflow-hidden rounded-[2rem] relative">

               {/* Section 1: Dashboard Analytics Header */ }
               <div className="p-8 border-b border-white/5 bg-[#161b22]/40 shrink-0">
                  <div className="flex items-start justify-between mb-8">
                     <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                           <Edit2 className="w-5 h-5 text-luxury-400" />
                        </div>
                        <div className="text-right">
                           <h3 className="text-2xl font-extrabold text-white tracking-tight">{ selectedProject?.name }</h3>
                           <p className="text-[10px] font-bold text-luxury-500 font-mono tracking-widest mt-1 uppercase">REF: { selectedProject?.id.toUpperCase() }</p>
                        </div>
                     </div>

                     <div className="text-left">
                        <span className={ `inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 border ${selectedProject?.status === 'IN_PROGRESS' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/10' : 'bg-blue-500/10 text-blue-400 border-blue-500/10'}` }>
                           { selectedProject?.status === 'IN_PROGRESS' ? 'تحت التنفيذ' : 'مكتمل' }
                        </span>
                        <div className="flex items-center justify-end gap-3">
                           <TrendingUp className={ `w-5 h-5 ${projectStats.net >= 0 ? 'text-emerald-500' : 'text-red-500'}` } />
                           <span className={ `text-3xl font-black tabular-nums ${projectStats.net >= 0 ? 'text-emerald-500' : 'text-red-500'}` }>
                              ${ projectStats.net.toLocaleString() }
                           </span>
                        </div>
                        <p className="text-[9px] text-luxury-500 font-black uppercase tracking-[0.2em] mt-1">صافي الربحية الحالية</p>
                     </div>
                  </div>

                  {/* Advanced Analytics Grid */ }
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                     <div className="flex flex-col items-center justify-center p-5 rounded-[1.8rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                        <span className="text-[10px] font-black text-luxury-500 uppercase tracking-widest mb-2">ميزانية العقد</span>
                        <span className="text-xl font-black text-white tabular-nums">${ selectedProject?.totalValue.toLocaleString() }</span>
                        <Wallet className="w-3.5 h-3.5 text-luxury-700 mt-2 group-hover:text-white transition-colors" />
                     </div>
                     <div className="flex flex-col items-center justify-center p-5 rounded-[1.8rem] bg-emerald-500/[0.03] border border-emerald-500/10 hover:bg-emerald-500/[0.06] transition-all group">
                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">المقبوضات</span>
                        <span className="text-xl font-black text-emerald-400 tabular-nums">${ projectStats.income.toLocaleString() }</span>
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-600 mt-2 group-hover:text-emerald-400 transition-colors" />
                     </div>
                     <div className="flex flex-col items-center justify-center p-5 rounded-[1.8rem] bg-rose-500/[0.03] border border-rose-500/10 hover:bg-rose-500/[0.06] transition-all group">
                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2">التكاليف</span>
                        <span className="text-xl font-black text-rose-400 tabular-nums">${ projectStats.expenses.toLocaleString() }</span>
                        <TrendingDown className="w-3.5 h-3.5 text-rose-600 mt-2 group-hover:text-rose-400 transition-colors" />
                     </div>
                     <div className="flex flex-col items-center justify-center p-5 rounded-[1.8rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                        <span className="text-[10px] font-black text-luxury-500 uppercase tracking-widest mb-2">بذمة العميل</span>
                        <span className="text-xl font-black text-white tabular-nums">${ ((selectedProject?.totalValue || 0) - projectStats.income).toLocaleString() }</span>
                        <AlertCircle className="w-3.5 h-3.5 text-luxury-700 mt-2 group-hover:text-white transition-colors" />
                     </div>
                  </div>

                  {/* Dynamic Progress Bar */ }
                  <div className="mt-8 p-5 bg-[#0b0d14]/40 rounded-2xl border border-dashed border-white/10">
                     <div className="flex justify-between items-center mb-3 px-1">
                        <span className="text-[10px] font-black text-luxury-500 uppercase tracking-widest">كفاءة التحصيل النقدي</span>
                        <span className="text-xs font-black tabular-nums text-white">{ projectStats.percentCollected }%</span>
                     </div>
                     <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden p-[1px]">
                        <div className="bg-emerald-500 h-full rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)] transition-all duration-1000" style={ { width: `${projectStats.percentCollected}%` } }></div>
                     </div>
                  </div>
               </div>

               {/* Section 2: Command Operations Center */ }
               <div className="px-8 py-8 space-y-6 shrink-0 border-b border-white/5">
                  <div className="flex gap-4">
                     <button
                        onClick={ () => setTransType('INCOME') }
                        className={ `flex-1 py-4 px-6 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${transType === 'INCOME' ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-white/5 text-luxury-500 border border-white/5'}` }
                     >
                        <PlusCircle className="w-4 h-4" /> قيد تحصيل (وارد)
                     </button>
                     <button
                        onClick={ () => setTransType('EXPENSE') }
                        className={ `flex-1 py-4 px-6 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${transType === 'EXPENSE' ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'bg-white/5 text-luxury-500 border border-white/5'}` }
                     >
                        <MinusCircle className="w-4 h-4" /> قيد تكاليف (صرف)
                     </button>
                  </div>

                  <div className={ `p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden transition-colors duration-500 ${transType === 'INCOME' ? 'bg-emerald-500/[0.02]' : 'bg-red-500/[0.02]'}` }>
                     <div className={ `absolute right-0 top-0 bottom-0 w-1.5 ${transType === 'INCOME' ? 'bg-emerald-500' : 'bg-red-500'}` }></div>

                     <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
                        <div className="md:col-span-3 space-y-2">
                           <label className="text-[9px] font-black text-luxury-500 uppercase pr-2 tracking-widest flex items-center gap-2">
                              <Tag className="w-3 h-3" /> التصنيف
                           </label>
                           <select
                              value={ paymentForm.expenseCategory }
                              onChange={ e => setPaymentForm({ ...paymentForm, expenseCategory: e.target.value }) }
                              className="w-full bg-[#0b0d14] border-white/10 rounded-xl py-3 px-4 text-white text-[10px] font-bold outline-none focus:ring-1 focus:ring-emerald-500/50 appearance-none cursor-pointer"
                           >
                              { transType === 'INCOME' ? (
                                 <option value="دفعة">📦 دفعة تعاقدية</option>
                              ) : (
                                 <>
                                    <option value="مواد">📦 مواد وبناء</option>
                                    <option value="عمالة">👷 عمالة إضافية</option>
                                    <option value="باطن">🏗️ مقاول باطن</option>
                                    <option value="نقل">🚚 نقل وتوريد</option>
                                 </>
                              ) }
                           </select>
                        </div>

                        <div className="md:col-span-6 space-y-2">
                           <label className="text-[9px] font-black text-luxury-500 uppercase pr-2 tracking-widest flex items-center gap-2">
                              <FileText className="w-3 h-3" /> بيان العملية
                           </label>
                           <input
                              value={ paymentForm.description }
                              onChange={ e => setPaymentForm({ ...paymentForm, description: e.target.value }) }
                              placeholder={ transType === 'INCOME' ? "مثال: تحصيل الدفعة الثالثة..." : "مثال: شراء حديد، تكلفة أسمنت..." }
                              className="w-full bg-[#0b0d14] border-white/10 rounded-xl py-3 px-4 text-white text-xs outline-none focus:ring-1 focus:ring-emerald-500/50"
                           />
                        </div>

                        <div className="md:col-span-3 space-y-2">
                           <label className="text-[9px] font-black text-luxury-500 uppercase pr-2 tracking-widest flex items-center gap-2 text-center w-full justify-center">
                              <DollarSign className="w-3 h-3" /> المبلغ
                           </label>
                           <input
                              type="number"
                              value={ paymentForm.amount || '' }
                              onChange={ e => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) }) }
                              placeholder="0.00"
                              className="w-full bg-[#0b0d14] border-white/10 rounded-xl py-3 px-4 text-white font-black text-lg text-center outline-none tabular-nums focus:ring-1 focus:ring-emerald-500/50"
                           />
                        </div>
                     </div>

                     <div className="mt-6 flex items-center gap-4">
                        <button onClick={ () => paymentFileInputRef.current?.click() } className="size-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-luxury-400 hover:text-white transition-all">
                           <Camera className="w-6 h-6" />
                        </button>
                        <button
                           onClick={ handleAddProjectTransaction }
                           className={ `flex-1 h-14 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 ${transType === 'INCOME' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}` }
                        >
                           <CheckCircle2 className="w-4 h-4" /> حفظ العملية المالية
                        </button>
                     </div>
                  </div>
                  <input type="file" ref={ paymentFileInputRef } className="hidden" onChange={ (e) => handleImageUpload(e, 'PAYMENT') } accept="image/*" />
               </div>

               {/* Section 3: History Audit Feed */ }
               <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-[#0b0d14]/40">
                  <div className="max-w-5xl mx-auto">

                     {/* Styled Tabs */ }
                     <div className="flex items-center gap-8 border-b border-white/5 px-4 mb-8 overflow-x-auto no-scrollbar">
                        <button
                           onClick={ () => setProjectHistoryTab('PAYMENTS') }
                           className={ `pb-4 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${projectHistoryTab === 'PAYMENTS' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-luxury-600 hover:text-luxury-400'}` }
                        >
                           <TrendingUp className="w-3.5 h-3.5" /> سجل المقبوضات
                        </button>
                        <button
                           onClick={ () => setProjectHistoryTab('EXPENSES') }
                           className={ `pb-4 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${projectHistoryTab === 'EXPENSES' ? 'border-red-500 text-red-500' : 'border-transparent text-luxury-600 hover:text-luxury-400'}` }
                        >
                           <TrendingDown className="w-3.5 h-3.5" /> سجل التكاليف
                        </button>
                        <button
                           onClick={ () => setProjectHistoryTab('AUDIT') }
                           className={ `pb-4 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${projectHistoryTab === 'AUDIT' ? 'border-blue-500 text-blue-400' : 'border-transparent text-luxury-600 hover:text-luxury-400'}` }
                        >
                           <BarChart3 className="w-3.5 h-3.5" /> التدقيق المالي
                        </button>
                     </div>

                     {/* Transactions List */ }
                     <div className="space-y-4 pb-20">
                        { projectLedger.map(t => (
                           <div key={ t.id } className="p-6 rounded-2xl bg-[#161b22] border border-white/5 flex items-center justify-between group hover:border-white/10 transition-all hover:translate-x-[-4px] shadow-sm">
                              <div className="flex items-center gap-5 text-right">
                                 <div className="size-12 rounded-xl bg-luxury-950 border border-white/5 flex items-center justify-center overflow-hidden shrink-0">
                                    { t.image ? <img src={ t.image } className="w-full h-full object-cover" /> : <Receipt className="w-5 h-5 text-luxury-700" /> }
                                 </div>
                                 <div>
                                    <div className="flex items-center gap-3">
                                       <p className="text-sm font-black text-white leading-none">{ t.description }</p>
                                       { t.category === 'EXPENSE' && (
                                          <span className="px-2 py-0.5 bg-red-500/10 text-red-400 text-[8px] font-black uppercase rounded border border-red-500/10 tracking-widest">مصرف</span>
                                       ) }
                                    </div>
                                    <div className="flex items-center gap-4 mt-2 text-luxury-600">
                                       <div className="flex items-center gap-1.5"><Calendar className="w-2.5 h-2.5" /><p className="text-[9px] font-bold tabular-nums uppercase">{ t.date }</p></div>
                                       <div className="size-1 rounded-full bg-luxury-800" />
                                       <p className="text-[8px] font-black uppercase tracking-widest opacity-50">TXID: { t.id.split('-')[1] }</p>
                                    </div>
                                 </div>
                              </div>
                              <div className="flex items-center gap-10">
                                 <div className="text-left">
                                    <p className={ `text-xl font-black tabular-nums ${t.category === 'INCOME' ? 'text-emerald-400' : 'text-red-400'}` }>
                                       { t.category === 'INCOME' ? '+' : '-' }${ Math.abs(t.amount).toLocaleString() }
                                    </p>
                                 </div>
                                 <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={ () => handleEditPaymentOpen(t) } className="p-2.5 text-luxury-600 hover:text-white hover:bg-white/5 rounded-xl transition-all"><Edit2 className="w-3.5 h-3.5" /></button>
                                    <button onClick={ () => confirm('حذف القيد المالي؟') && deleteTransaction(t.id) } className="p-2.5 text-red-500/20 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                                 </div>
                              </div>
                           </div>
                        )) }

                        { projectLedger.length === 0 && (
                           <div className="py-24 text-center rounded-[3rem] border-2 border-dashed border-white/[0.03] flex flex-col items-center gap-6 opacity-30">
                              <Layers className="size-20 text-luxury-700" />
                              <div>
                                 <p className="text-sm font-black text-luxury-400 uppercase tracking-[0.3em]">لا توجد سجلات في هذا القسم بعد</p>
                                 <p className="text-[10px] font-bold text-luxury-600 mt-2">ابدأ بإضافة أول قيد مالي للمشروع</p>
                              </div>
                           </div>
                        ) }
                     </div>
                  </div>
               </div>

               {/* Close Button Inside Modal (Floating style) */ }
               <button onClick={ () => setIsProjectDetailsOpen(false) } className="absolute top-6 left-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-[60]">
                  <X className="w-6 h-6 text-white" />
               </button>
            </div>
         </Modal>

         {/* --- Other Modals remain unchanged for structural integrity --- */ }
         <Modal isOpen={ isAddClientOpen } onClose={ () => setIsAddClientOpen(false) } title="تسجيل عميل جديد">
            <div className="space-y-8 text-right font-arabic">
               <div className="flex flex-col items-center gap-4">
                  <div onClick={ () => clientFileInputRef.current?.click() } className="size-24 rounded-[2.5rem] glass border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer overflow-hidden group transition-all hover:border-white/40">
                     { clientForm.image ? <img src={ clientForm.image } className="w-full h-full object-cover" /> : <div className="text-center group-hover:scale-110 transition-transform"><Camera className="w-8 h-8 text-luxury-700 m-auto" /><span className="text-[7px] font-black text-luxury-600 uppercase block mt-1">صورة العميل</span></div> }
                  </div>
                  <input type="file" ref={ clientFileInputRef } className="hidden" onChange={ (e) => handleImageUpload(e, 'CLIENT') } accept="image/*" />
               </div>
               <div className="space-y-5">
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">اسم العميل الثلاثي</label>
                     <input value={ clientForm.name } onChange={ e => setClientForm({ ...clientForm, name: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white text-right outline-none font-black text-lg" placeholder="الاسم الكامل" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">جهة التعاقد / الشركة</label>
                        <input value={ clientForm.company } onChange={ e => setClientForm({ ...clientForm, company: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white text-right outline-none font-bold" placeholder="اسم الشركة" />
                     </div>
                     <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">رقم التواصل</label>
                        <input value={ clientForm.phone } onChange={ e => setClientForm({ ...clientForm, phone: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white text-right outline-none font-bold tabular-nums" placeholder="05xxxxxxxx" />
                     </div>
                  </div>
               </div>
               <button onClick={ handleAddClient } className="w-full py-6 bg-white text-luxury-950 rounded-[1.8rem] font-black uppercase text-[10px] shadow-2xl transition-all">اعتماد العميل</button>
            </div>
         </Modal>

         <Modal isOpen={ isAddProjectOpen } onClose={ () => setIsAddProjectOpen(false) } title={ `فتح ملف مشروع جديد لـ: ${selectedClient?.name}` }>
            <div className="space-y-8 text-right font-arabic">
               <div className="space-y-5">
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">مسمى المشروع</label>
                     <input value={ projectForm.name } onChange={ e => setProjectForm({ ...projectForm, name: e.target.value }) } placeholder="مثال: إنشاء فيلا حي النرجس" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white text-right outline-none font-black text-lg" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">قيمة العقد الإجمالية (ر.س)</label>
                     <div className="relative">
                        <DollarSign className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-500" />
                        <input type="number" value={ projectForm.totalValue || '' } onChange={ e => setProjectForm({ ...projectForm, totalValue: Number(e.target.value) }) } placeholder="0.00" className="w-full bg-white/5 border border-white/10 rounded-2xl pr-14 pl-6 py-5 text-white text-right font-black text-xl outline-none tabular-nums" />
                     </div>
                  </div>
               </div>
               <button onClick={ handleAddProject } className="w-full py-6 bg-white text-luxury-950 rounded-[1.8rem] font-black uppercase text-[10px] shadow-2xl transition-all active:scale-95">فتح ملف المشروع وتفعيل الميزانية</button>
            </div>
         </Modal>

         <Modal isOpen={ isEditClientOpen } onClose={ () => setIsEditClientOpen(false) } title="تعديل بيانات العميل">
            <div className="space-y-8 text-right font-arabic">
               <div className="flex flex-col items-center gap-4">
                  <div onClick={ () => editClientFileInputRef.current?.click() } className="size-24 rounded-[2.5rem] glass border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer overflow-hidden group transition-all hover:border-white/40">
                     { clientForm.image ? <img src={ clientForm.image } className="w-full h-full object-cover" /> : <Camera className="w-8 h-8 text-luxury-700" /> }
                  </div>
                  <input type="file" ref={ editClientFileInputRef } className="hidden" onChange={ (e) => handleImageUpload(e, 'EDIT_CLIENT') } accept="image/*" />
               </div>
               <div className="space-y-5">
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">الاسم</label>
                     <input value={ clientForm.name } onChange={ e => setClientForm({ ...clientForm, name: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-black" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">الشركة</label>
                        <input value={ clientForm.company } onChange={ e => setClientForm({ ...clientForm, company: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-bold" />
                     </div>
                     <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">الهاتف</label>
                        <input value={ clientForm.phone } onChange={ e => setClientForm({ ...clientForm, phone: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-bold" />
                     </div>
                  </div>
               </div>
               <button onClick={ handleUpdateClient } className="w-full py-6 bg-white text-luxury-950 rounded-[1.8rem] font-black uppercase text-[10px] shadow-2xl transition-all">حفظ التغييرات</button>
            </div>
         </Modal>

         <Modal isOpen={ isEditProjectOpen } onClose={ () => setIsEditProjectOpen(false) } title="تحديث بيانات المشروع">
            <div className="space-y-8 text-right font-arabic">
               <div className="space-y-5">
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">اسم المشروع</label>
                     <input value={ projectForm.name } onChange={ e => setProjectForm({ ...projectForm, name: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-black" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">القيمة الكلية</label>
                     <input type="number" value={ projectForm.totalValue } onChange={ e => setProjectForm({ ...projectForm, totalValue: Number(e.target.value) }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right font-black outline-none" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">حالة التنفيذ</label>
                     <select value={ projectForm.status } onChange={ e => setProjectForm({ ...projectForm, status: e.target.value as any }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-bold appearance-none">
                        <option value="IN_PROGRESS" className="bg-luxury-900 text-white">تحت التنفيذ</option>
                        <option value="COMPLETED" className="bg-luxury-900 text-white">مكتمل</option>
                        <option value="ON_HOLD" className="bg-luxury-900 text-white">متوقف</option>
                     </select>
                  </div>
               </div>
               <button onClick={ handleUpdateProject } className="w-full py-6 bg-white text-luxury-950 rounded-[1.8rem] font-black uppercase text-[10px] shadow-2xl transition-all">تحديث ملف المشروع</button>
            </div>
         </Modal>

         <Modal isOpen={ isEditPaymentOpen } onClose={ () => setIsEditPaymentOpen(false) } title="تعديل القيد المالي">
            <div className="space-y-8 text-right font-arabic">
               <div className="flex flex-col items-center gap-4">
                  <div onClick={ () => editPaymentFileInputRef.current?.click() } className="size-24 rounded-[2rem] glass border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer overflow-hidden group transition-all">
                     { paymentForm.image ? <img src={ paymentForm.image } className="w-full h-full object-cover" /> : <Camera className="w-8 h-8 text-luxury-700" /> }
                  </div>
                  <input type="file" ref={ editPaymentFileInputRef } className="hidden" onChange={ (e) => handleImageUpload(e, 'EDIT_PAYMENT') } accept="image/*" />
               </div>
               <div className="space-y-5">
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">المبلغ</label>
                     <input type="number" value={ paymentForm.amount } onChange={ e => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right font-black outline-none text-2xl tabular-nums" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[9px] font-black text-luxury-500 uppercase pr-3">الوصف</label>
                     <input value={ paymentForm.description } onChange={ e => setPaymentForm({ ...paymentForm, description: e.target.value }) } className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-right outline-none font-bold" />
                  </div>
               </div>
               <button onClick={ handleUpdatePayment } className="w-full py-6 bg-white text-luxury-950 rounded-[1.8rem] font-black uppercase text-[10px] shadow-2xl transition-all flex items-center justify-center gap-3">
                  <Save className="w-4 h-4" /> حفظ التعديلات المحدثة
               </button>
            </div>
         </Modal>

         {/* --- RE-ENGINEERED CLIENT ACCOUNT STATEMENT (Full Audit) --- */ }
         <Modal isOpen={ isClientLogOpen } onClose={ () => setIsClientLogOpen(false) } title={ `كشف الحساب الختامي: ${selectedClient?.name}` }>
            <div className="flex flex-col h-[90vh] -m-8 bg-[#0f1117] font-arabic overflow-hidden rounded-[2.5rem] relative">

               {/* Header Summary */ }
               <div className="p-10 bg-gradient-to-b from-blue-500/[0.05] to-transparent border-b border-white/5 shrink-0">
                  <div className="flex justify-between items-end">
                     <div className="text-right">
                        <p className="text-[10px] font-black text-luxury-500 uppercase tracking-[0.3em] mb-3">إجمالي المسحوبات والمقبوضات</p>
                        <div className="flex items-center gap-4">
                           <h4 className="text-5xl font-black text-white tabular-nums">
                              ${ clientProjects.reduce((s, p) => s + p.amountPaid, 0).toLocaleString() }
                           </h4>
                           <div className="h-10 w-px bg-white/10 mx-2" />
                           <div className="text-right">
                              <p className="text-[8px] font-black text-red-400 uppercase tracking-widest">إجمالي المديونية</p>
                              <p className="text-xl font-black text-white tabular-nums">
                                 ${ clientProjects.reduce((s, p) => s + (p.totalValue - p.amountPaid), 0).toLocaleString() }
                              </p>
                           </div>
                        </div>
                     </div>
                     <div className="size-20 rounded-[2rem] bg-luxury-900 border border-white/10 overflow-hidden shadow-2xl shrink-0">
                        { selectedClient?.image ? <img src={ selectedClient.image } className="w-full h-full object-cover" /> : <User className="w-10 h-10 m-5 text-luxury-800" /> }
                     </div>
                  </div>
               </div>

               {/* Timeline Feed */ }
               <div className="flex-1 overflow-y-auto custom-scrollbar p-10 bg-[#0b0d14]">
                  <div className="max-w-4xl mx-auto space-y-4">
                     { clientLedger.map((t, idx) => {
                        const project = projects.find(p => p.id === t.entityId);
                        return (
                           <div key={ t.id } className="relative group">
                              { idx !== clientLedger.length - 1 && (
                                 <div className="absolute top-10 right-6 bottom-[-1.5rem] w-px bg-white/5 group-hover:bg-blue-500/20 transition-colors" />
                              ) }
                              <div className="flex items-start gap-8">
                                 <div className={ `size-12 rounded-2xl flex items-center justify-center shrink-0 z-10 border transition-all group-hover:scale-110 ${t.category === 'INCOME' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}` }>
                                    { t.category === 'INCOME' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" /> }
                                 </div>
                                 <div className="flex-1 p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 group-hover:bg-white/[0.04] transition-all">
                                    <div className="flex justify-between items-start mb-4">
                                       <div>
                                          <h5 className="text-sm font-black text-white">{ t.description }</h5>
                                          <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mt-1">المشروع: { project?.name || 'غير محدد' }</p>
                                       </div>
                                       <div className="text-left">
                                          <p className={ `text-lg font-black tabular-nums ${t.category === 'INCOME' ? 'text-emerald-400' : 'text-red-400'}` }>
                                             { t.category === 'INCOME' ? '+' : '-' }${ Math.abs(t.amount).toLocaleString() }
                                          </p>
                                       </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-[9px] font-bold text-luxury-600 uppercase tracking-tighter">
                                       <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> { t.date }</div>
                                       <div className="size-1 rounded-full bg-luxury-800" />
                                       <span>REF: { t.id.split('-')[1] }</span>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        );
                     }) }

                     { clientLedger.length === 0 && (
                        <div className="py-32 text-center opacity-20 flex flex-col items-center gap-6">
                           <History className="size-20" />
                           <p className="font-black uppercase tracking-[0.4em] text-xs">لا يوجد سجل تاريخي لهذا العميل</p>
                        </div>
                     ) }
                  </div>
               </div>

               {/* Floating Close */ }
               <button onClick={ () => setIsClientLogOpen(false) } className="absolute top-8 left-8 p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-[60]">
                  <X className="w-6 h-6 text-white" />
               </button>
            </div>
         </Modal>


      </div>
   );
};

export default Clients;
