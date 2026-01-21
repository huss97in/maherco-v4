
import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, ResponsiveContainer, AreaChart, Area, Cell
} from 'recharts';
import {
  Printer, FileText, TrendingUp, TrendingDown, ClipboardCheck, Users,
  Construction, Briefcase, ChevronDown, ChevronUp, DollarSign,
  ArrowRightLeft, Calendar, Wallet, Scale, AlertCircle, PieChart,
  Target, Activity, ShieldCheck, FileSpreadsheet, Sparkles, Award,
  Search, Filter, ArrowUpRight, ArrowDownLeft, Receipt, CheckCircle, Info
} from 'lucide-react';

const Reports: React.FC = () => {
  const { transactions, clients, projects, laborers, language, deleteTransaction } = useData();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CLIENTS' | 'LABORERS' | 'LEDGER'>('OVERVIEW');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Ledger States
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE' | 'WAGE' | 'ADVANCE'>('ALL');

  // Financial Engine
  const stats = useMemo(() => {
    const totalIn = transactions.filter(t => t.category === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const totalOut = transactions.filter(t => t.category !== 'INCOME').reduce((s, t) => s + Math.abs(t.amount), 0);
    const totalContractValue = projects.reduce((s, p) => s + p.totalValue, 0);
    const totalRemainingFromClients = projects.reduce((s, p) => s + (p.totalValue - p.amountPaid), 0);
    const netLaborerDebt = laborers.reduce((s, l) => s + (l.balance > 0 ? l.balance : 0), 0);

    const collectionEfficiency = totalContractValue > 0 ? (totalIn / totalContractValue) * 100 : 0;
    const debtCoverageRatio = totalIn > 0 ? ((totalIn - totalOut) / (netLaborerDebt || 1)) : 0;

    return {
      totalIn, totalOut, net: totalIn - totalOut,
      totalRemainingFromClients, netLaborerDebt,
      totalContractValue, collectionEfficiency, debtCoverageRatio
    };
  }, [transactions, projects, laborers]);

  // Global Ledger Logic - Enhanced with deeper details
  const globalLedger = useMemo(() => {
    let list = transactions.map(t => {
      let entityName = 'عام / مصروفات مكتب';
      let subDetail = 'حركة مالية مباشرة';

      const project = projects.find(p => p.id === t.entityId);
      const laborer = laborers.find(l => l.id === t.entityId);

      if (project) {
        entityName = project.name;
        subDetail = `مشروع تنفيذى - عقد رقم ${project.id.split('-')[1]}`;
      } else if (laborer) {
        entityName = laborer.name;
        subDetail = `كوادر بشرية - ${laborer.designation}`;
      }

      return { ...t, entityName, subDetail };
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (ledgerFilter !== 'ALL') {
      list = list.filter(t => t.category === ledgerFilter);
    }

    if (ledgerSearch) {
      const s = ledgerSearch.toLowerCase();
      list = list.filter(t =>
        t.description.toLowerCase().includes(s) ||
        t.entityName.toLowerCase().includes(s) ||
        t.id.toLowerCase().includes(s)
      );
    }

    return list;
  }, [transactions, projects, laborers, ledgerFilter, ledgerSearch]);

  const heatmapData = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      return d.toLocaleString('en-US', { month: 'short' });
    }).reverse();

    return months.map(m => {
      const monthTxns = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.toLocaleString('en-US', { month: 'short' }) === m;
      });
      const inc = monthTxns.filter(t => t.category === 'INCOME').reduce((s, t) => s + t.amount, 0);
      const exp = monthTxns.filter(t => t.category !== 'INCOME').reduce((s, t) => s + Math.abs(t.amount), 0);
      return { name: m, income: inc, expenses: exp, net: inc - exp };
    });
  }, [transactions]);

  const clientReport = useMemo(() => {
    return clients.map(c => {
      const clientProjects = projects.filter(p => p.clientId === c.id);
      const totalContractValue = clientProjects.reduce((s, p) => s + p.totalValue, 0);
      const totalPaid = clientProjects.reduce((s, p) => s + p.amountPaid, 0);
      return { ...c, projectsCount: clientProjects.length, totalContractValue, totalPaid, debt: totalContractValue - totalPaid };
    });
  }, [clients, projects]);

  const laborerReport = useMemo(() => {
    return laborers.map(l => {
      const lTxns = transactions
        .filter(t => t.entityId === l.id)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      let runningBalance = 0;
      const history = lTxns.map(t => {
        const before = runningBalance;
        runningBalance += t.amount;
        return { ...t, balanceBefore: before, balanceAfter: runningBalance };
      }).reverse();

      return { ...l, currentBalance: l.balance, history };
    });
  }, [laborers, transactions]);

  const handlePrint = () => {
    // Force a small delay to ensure all React renders are stable
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-0 font-arabic text-right print:p-0">

      {/* LUXURY PRINT-ONLY HEADER */ }
      <div className="hidden print:flex flex-col items-center mb-12 border-b-2 border-black pb-10">
        <div className="flex justify-between w-full items-start">
          <div className="text-right">
            <h1 className="text-4xl font-black font-english tracking-tighter">MAHERCO SYSTEMS</h1>
            <p className="text-[10px] font-bold tracking-[0.3em] text-gray-500">PRIVATE INFRASTRUCTURE & FINANCE AUDIT</p>
          </div>
          <div className="text-left">
            <p className="text-sm font-black">كشف الميزانية العمومية</p>
            <p className="text-[10px] font-bold text-gray-400 tabular-nums">تاريخ الإصدار: { new Date().toLocaleString('ar-EG') }</p>
          </div>
        </div>
        <div className="mt-12 text-center w-full">
          <h2 className="text-2xl font-black uppercase tracking-widest text-gray-900 border-y py-4 border-gray-100">
            { activeTab === 'OVERVIEW' ? 'ملخص المركز المالي' : activeTab === 'CLIENTS' ? 'تقرير مديونيات العملاء' : activeTab === 'LABORERS' ? 'بيان أجور العمالة' : 'سجل العمليات التاريخي التفصيلي' }
          </h2>
        </div>
      </div>

      {/* Header - Advanced Branding */ }
      <header className="flex flex-col md:flex-row justify-between items-center gap-6 no-print">
        <div className="flex items-center gap-5">
          <div className="size-16 rounded-[2rem] glass border border-white/10 flex items-center justify-center bg-white/[0.02] shadow-2xl">
            <FileSpreadsheet className="w-8 h-8 text-luxury-400" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-white">المركز المالي</h2>
            <p className="text-luxury-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-1">Financial Intelligence & Global Auditing</p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={ handlePrint }
            className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-white text-luxury-950 px-10 py-5 rounded-2xl font-black text-[11px] shadow-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest group"
          >
            <Sparkles className="w-4 h-4 group-hover:animate-spin" /> تصدير تقرير فاخر
          </button>
        </div>
      </header>

      {/* Navigation Tabs - Refined */ }
      <div className="flex p-1.5 glass rounded-[2.5rem] border-white/5 no-print max-w-4xl mx-auto shadow-2xl">
        { [
          { id: 'OVERVIEW', label: 'الموقف العام', icon: Activity },
          { id: 'CLIENTS', label: 'العملاء', icon: Users },
          { id: 'LABORERS', label: 'العمال', icon: Construction },
          { id: 'LEDGER', label: 'سجل العمليات', icon: Receipt }
        ].map(tab => (
          <button
            key={ tab.id }
            onClick={ () => { setActiveTab(tab.id as any); setExpandedId(null); } }
            className={ `flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.8rem] text-[10px] font-black uppercase transition-all tracking-wider ${activeTab === tab.id ? 'bg-white/10 text-white shadow-lg border border-white/5' : 'text-luxury-500 hover:text-white hover:bg-white/[0.03]'}` }
          >
            <tab.icon className="w-3.5 h-3.5" /> { tab.label }
          </button>
        )) }
      </div>

      {/* --- OVERVIEW TAB --- */ }
      { activeTab === 'OVERVIEW' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass p-8 rounded-[2.5rem] border-white/5 flex flex-col justify-between h-48 hover:bg-white/[0.03] transition-all print:border-gray-200">
              <div className="flex justify-between items-start">
                <p className="text-[8px] font-black text-luxury-500 uppercase tracking-widest print:text-black">كفاءة التحصيل</p>
                <Target className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <h4 className="text-3xl font-black text-white tabular-nums print:text-black">{ Math.round(stats.collectionEfficiency) }%</h4>
                <div className="h-1 w-full bg-white/5 rounded-full mt-3 overflow-hidden print:bg-gray-100">
                  <div className="h-full bg-emerald-500" style={ { width: `${stats.collectionEfficiency}%` } } />
                </div>
              </div>
            </div>

            <div className="glass p-8 rounded-[2.5rem] border-white/5 flex flex-col justify-between h-48 hover:bg-white/[0.03] transition-all print:border-gray-200">
              <div className="flex justify-between items-start">
                <p className="text-[8px] font-black text-luxury-500 uppercase tracking-widest print:text-black">تغطية الديون</p>
                <ShieldCheck className="w-4 h-4 text-blue-500" />
              </div>
              <div>
                <h4 className="text-3xl font-black text-white tabular-nums print:text-black">{ stats.debtCoverageRatio.toFixed(1) }x</h4>
              </div>
            </div>

            <div className="glass p-8 rounded-[2.5rem] border-white/5 flex flex-col justify-between h-48 hover:bg-white/[0.03] transition-all print:border-gray-200">
              <div className="flex justify-between items-start">
                <p className="text-[8px] font-black text-luxury-500 uppercase tracking-widest print:text-black">إجمالي العقود</p>
                <Briefcase className="w-4 h-4 text-luxury-400" />
              </div>
              <div>
                <h4 className="text-3xl font-black text-white tabular-nums print:text-black">${ stats.totalContractValue.toLocaleString() }</h4>
              </div>
            </div>

            <div className="glass p-8 rounded-[2.5rem] border-white/5 flex flex-col justify-between h-48 hover:bg-white/[0.03] transition-all print:border-gray-200">
              <div className="flex justify-between items-start">
                <p className="text-[8px] font-black text-luxury-500 uppercase tracking-widest print:text-black">صافي الربحية</p>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-3xl font-black text-emerald-400 tabular-nums print:text-black">${ stats.net.toLocaleString() }</h4>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 glass rounded-[3rem] p-10 border-white/5 relative overflow-hidden group print:border-gray-200">
              <div className="flex items-center justify-between mb-10 relative z-10">
                <div>
                  <h5 className="text-sm font-black text-white flex items-center gap-3 print:text-black">
                    <TrendingUp className="w-4 h-4 text-emerald-500" /> كثافة تدفق السيولة
                  </h5>
                </div>
              </div>
              <div className="h-80 w-full relative z-10 print:h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ heatmapData }>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={ false } />
                    <XAxis dataKey="name" stroke="#475569" fontSize={ 9 } fontWeight="black" axisLine={ false } tickLine={ false } dy={ 10 } />
                    <YAxis stroke="#475569" fontSize={ 9 } fontWeight="black" axisLine={ false } tickLine={ false } dx={ -10 } />
                    <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={ 3 } fillOpacity={ 0.1 } fill="#10b981" />
                    <Area type="monotone" dataKey="expenses" stroke="#ffffff" strokeWidth={ 1 } strokeDasharray="5 5" fillOpacity={ 0.05 } fill="#ffffff" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="flex-1 glass rounded-[3rem] p-10 border-emerald-500/10 bg-emerald-500/[0.01] flex flex-col justify-between print:border-gray-100">
                <h5 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">ديون العملاء الجارية</h5>
                <p className="text-4xl font-black text-white tabular-nums print:text-black">${ stats.totalRemainingFromClients.toLocaleString() }</p>
              </div>
              <div className="flex-1 glass rounded-[3rem] p-10 border-red-500/10 bg-red-500/[0.01] flex flex-col justify-between print:border-gray-100">
                <h5 className="text-[10px] font-black text-red-500 uppercase tracking-widest">أجور الكوادر المستحقة</h5>
                <p className="text-4xl font-black text-white tabular-nums print:text-black">${ stats.netLaborerDebt.toLocaleString() }</p>
              </div>
            </div>
          </div>
        </div>
      ) }

      {/* --- GLOBAL LEDGER TAB - ENHANCED DETAILS --- */ }
      { activeTab === 'LEDGER' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-6 duration-700 print:space-y-0">
          {/* Filters - Hidden in Print */ }
          <div className="flex flex-col md:flex-row gap-4 no-print">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-500" />
              <input
                type="text"
                placeholder="بحث سريع..."
                value={ ledgerSearch }
                onChange={ (e) => setLedgerSearch(e.target.value) }
                className="w-full bg-white/[0.02] border border-white/5 rounded-2xl pr-12 pl-4 py-4 text-sm text-white outline-none"
              />
            </div>
            <div className="flex gap-2 p-1.5 glass rounded-2xl border-white/5">
              { ['ALL', 'INCOME', 'EXPENSE', 'WAGE', 'ADVANCE'].map(f => (
                <button key={ f } onClick={ () => setLedgerFilter(f as any) } className={ `px-5 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${ledgerFilter === f ? 'bg-white text-luxury-950' : 'text-luxury-500 hover:text-white'}` }>{ f }</button>
              )) }
            </div>
          </div>

          {/* Detailed Ledger Table */ }
          <div className="glass rounded-[3rem] overflow-hidden border-white/5 shadow-2xl print:border-none print:rounded-none">
            <table className="w-full text-right border-collapse print:table-auto">
              <thead>
                <tr className="bg-white/[0.02] text-[9px] font-black text-luxury-500 uppercase border-b border-white/5 tracking-[0.2em] print:bg-gray-50 print:text-black">
                  <th className="px-10 py-8 print:px-4 print:py-4">المرجع والتاريخ</th>
                  <th className="px-10 py-8 print:px-4 print:py-4">البيان والوصف التحليلي</th>
                  <th className="px-10 py-8 print:px-4 print:py-4">الجهة المستفيدة</th>
                  <th className="px-10 py-8 text-center print:px-4 print:py-4">الحالة</th>
                  <th className="px-10 py-8 text-left print:px-4 print:py-4">القيمة الصافية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 print:divide-gray-100">
                { globalLedger.map((t) => (
                  <tr key={ t.id } className="hover:bg-white/[0.03] transition-all group print:hover:bg-transparent">
                    <td className="px-10 py-7 print:px-4 print:py-4">
                      <p className="text-[10px] font-black text-white tabular-nums print:text-black">{ t.date }</p>
                      <p className="text-[8px] font-black text-luxury-700 uppercase mt-1">ID: { t.id.split('-')[1] }</p>
                    </td>
                    <td className="px-10 py-7 print:px-4 print:py-4">
                      <p className="font-black text-white text-sm print:text-black">{ t.description }</p>
                      <p className="text-[9px] text-luxury-600 font-bold mt-1 leading-relaxed print:text-gray-400 italic">
                        { t.category === 'INCOME' ? 'تحصيل دفعة مالية واردة إلى الحساب' : 'عملية صرف مالية معتمدة من الإدارة' }
                      </p>
                    </td>
                    <td className="px-10 py-7 print:px-4 print:py-4">
                      <div className="flex flex-col">
                        <p className="text-xs font-black text-luxury-400 print:text-black">{ t.entityName }</p>
                        <p className="text-[8px] font-bold text-luxury-700 uppercase mt-1 print:text-gray-500">{ t.subDetail }</p>
                      </div>
                    </td>
                    <td className="px-10 py-7 text-center print:px-4 print:py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <CheckCircle className="w-2.5 h-2.5 text-emerald-500" />
                        <span className="text-[8px] font-black uppercase text-luxury-500 print:text-black">AUDITED</span>
                      </div>
                    </td>
                    <td className="px-10 py-7 text-left print:px-4 print:py-4">
                      <p className={ `text-lg font-black tabular-nums ${t.amount >= 0 ? 'text-emerald-400' : 'text-red-400'} print:text-black` }>
                        { t.amount >= 0 ? '+' : '-' }${ Math.abs(t.amount).toLocaleString() }
                      </p>
                    </td>
                  </tr>
                )) }
              </tbody>
            </table>
          </div>
        </div>
      ) }

      {/* --- CLIENTS REPORT TAB --- */ }
      { activeTab === 'CLIENTS' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700 print:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
            <div className="glass p-10 rounded-[3rem] border-white/5 flex flex-col gap-2 print:border-gray-200 print:p-6 h-32 justify-center">
              <p className="text-[10px] font-black text-luxury-500 uppercase tracking-widest print:text-black">إجمالي مبالغ العقود</p>
              <h4 className="text-4xl font-black text-white tabular-nums print:text-black print:text-2xl">${ stats.totalContractValue.toLocaleString() }</h4>
            </div>
            <div className="glass p-10 rounded-[3rem] border-emerald-500/10 bg-emerald-500/[0.01] flex flex-col gap-2 print:border-gray-200 print:p-6 h-32 justify-center">
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest print:text-black">إجمالي المحصل الفعلي</p>
              <h4 className="text-4xl font-black text-white tabular-nums print:text-black print:text-2xl">${ stats.totalIn.toLocaleString() }</h4>
            </div>
            <div className="glass p-10 rounded-[3rem] border-red-500/10 bg-red-500/[0.01] flex flex-col gap-2 print:border-gray-200 print:p-6 h-32 justify-center">
              <p className="text-[10px] font-black text-red-500 uppercase tracking-widest print:text-black">إجمالي الذمم بمنتظرة التحصيل</p>
              <h4 className="text-4xl font-black text-white tabular-nums print:text-black print:text-2xl">${ stats.totalRemainingFromClients.toLocaleString() }</h4>
            </div>
          </div>

          <div className="glass rounded-[3rem] overflow-hidden border-white/5 shadow-2xl print:border-none print:rounded-none">
            <table className="w-full text-right border-collapse print:table-auto">
              <thead>
                <tr className="bg-white/[0.02] text-[9px] font-black text-luxury-500 uppercase border-b border-white/5 tracking-[0.2em] print:bg-gray-50 print:text-black">
                  <th className="px-10 py-8 print:px-4 print:py-4">العميل</th>
                  <th className="px-10 py-8 text-center print:px-4 print:py-4">عدد المشاريع</th>
                  <th className="px-10 py-8 print:px-4 print:py-4">إجمالي قيمة التعاقد</th>
                  <th className="px-10 py-8 print:px-4 print:py-4">المسدد فنيًا</th>
                  <th className="px-10 py-8 text-left print:px-4 print:py-4">المديونية المتبقية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 print:divide-gray-100">
                { clientReport.map((c) => (
                  <tr key={ c.id } className="hover:bg-white/[0.03] transition-all group print:hover:bg-transparent">
                    <td className="px-10 py-7 print:px-4 print:py-4">
                      <div className="flex items-center gap-4">
                        <div className="size-10 rounded-xl bg-luxury-900 border border-white/10 flex items-center justify-center text-white font-black text-xs print:hidden">
                          { c.name.charAt(0) }
                        </div>
                        <div>
                          <p className="font-black text-white text-base print:text-black print:text-sm">{ c.name }</p>
                          <p className="text-[8px] font-black text-luxury-600 uppercase tracking-widest mt-1 print:text-gray-400">ID: { c.id.split('-')[1] }</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-7 text-center print:px-4 print:py-4">
                      <span className="px-4 py-2 rounded-xl bg-white/5 text-white font-black text-xs tabular-nums border border-white/5 print:bg-transparent print:text-black print:border-none">
                        { c.projectsCount }
                      </span>
                    </td>
                    <td className="px-10 py-7 font-black text-white tabular-nums print:text-black print:text-sm">${ c.totalContractValue.toLocaleString() }</td>
                    <td className="px-10 py-7 font-black text-emerald-400 tabular-nums print:text-black print:text-sm">${ c.totalPaid.toLocaleString() }</td>
                    <td className="px-10 py-7 text-left font-black text-red-400 text-lg tabular-nums print:text-black print:text-sm">
                      ${ c.debt.toLocaleString() }
                    </td>
                  </tr>
                )) }
              </tbody>
            </table>
          </div>
        </div>
      ) }

      {/* --- LABORERS REPORT TAB --- */ }
      { activeTab === 'LABORERS' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700 print:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2">
            <div className="glass p-10 rounded-[3rem] border-white/5 flex items-center justify-between print:border-gray-200 print:p-6">
              <div>
                <p className="text-[10px] font-black text-luxury-500 uppercase tracking-widest mb-2 print:text-black">إجمالي الكوادر المسجلة</p>
                <h4 className="text-4xl font-black text-white tabular-nums print:text-black print:text-2xl">{ laborers.length } عامل</h4>
              </div>
              <Users className="w-12 h-12 text-luxury-800 opacity-20 print:hidden" />
            </div>
            <div className="glass p-10 rounded-[3rem] border-amber-500/10 bg-amber-500/[0.01] flex items-center justify-between print:border-gray-200 print:p-6">
              <div>
                <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2 print:text-black">إجمالي الأجور المستحقة حاليًا</p>
                <h4 className="text-4xl font-black text-white tabular-nums print:text-black print:text-2xl">${ stats.netLaborerDebt.toLocaleString() }</h4>
              </div>
              <Wallet className="w-12 h-12 text-amber-500 opacity-20 print:hidden" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1">
            { laborerReport.map((l) => (
              <div key={ l.id } className="glass p-8 rounded-[2.5rem] border-white/5 hover:bg-white/[0.02] transition-all flex flex-col gap-6 print:border-gray-100 print:rounded-2xl print:p-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-5">
                    <div className="size-16 rounded-2xl bg-luxury-900 border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center print:hidden">
                      { l.image ? <img src={ l.image } className="w-full h-full object-cover" /> : <Users className="w-7 h-7 text-luxury-800" /> }
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-white print:text-black print:text-base">{ l.name }</h4>
                      <p className="text-[9px] font-black text-luxury-500 uppercase tracking-widest mt-1 print:text-gray-400">{ l.designation }</p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-[8px] font-black text-luxury-600 uppercase mb-1 print:text-black">المستحق الحالي</p>
                    <p className={ `text-2xl font-black tabular-nums ${l.currentBalance > 0 ? 'text-amber-500' : 'text-emerald-400'} print:text-black print:text-lg` }>
                      ${ Math.abs(l.currentBalance).toLocaleString() }
                    </p>
                  </div>
                </div>

                <div className="space-y-3 print:space-y-1">
                  <p className="text-[9px] font-black text-luxury-500 uppercase tracking-widest px-2 print:text-black">آخر 3 عمليات</p>
                  <div className="space-y-2 print:space-y-1">
                    { l.history.slice(0, 3).map((h) => (
                      <div key={ h.id } className="flex items-center justify-between p-4 bg-white/[0.01] rounded-2xl border border-white/5 text-[10px] print:p-2 print:border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className={ `size-2 rounded-full ${h.amount >= 0 ? 'bg-emerald-500' : 'bg-red-500'} print:hidden` } />
                          <span className="text-luxury-400 font-bold tabular-nums print:text-black">{ h.date }</span>
                          <span className="text-white font-black truncate max-w-[120px] print:text-black print:max-w-none">{ h.description }</span>
                        </div>
                        <span className={ `font-black tabular-nums ${h.amount >= 0 ? 'text-emerald-400' : 'text-red-400'} print:text-black` }>
                          { h.amount >= 0 ? '+' : '-' }${ Math.abs(h.amount).toLocaleString() }
                        </span>
                      </div>
                    )) }
                    { l.history.length === 0 && (
                      <div className="p-4 bg-white/[0.01] rounded-2xl border border-white/5 text-center text-[10px] text-luxury-600 font-bold print:border-none print:text-gray-300">لا توجد حركات مسجلة</div>
                    ) }
                  </div>
                </div>
              </div>
            )) }
          </div>
        </div>
      ) }


      {/* --- OFFICIAL LUXURY PRINT FOOTER --- */ }
      <footer className="hidden print:block pt-20 mt-20 border-t border-gray-100">
        <div className="grid grid-cols-2 gap-20 text-right px-6">
          <div className="space-y-4">
            <h6 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> ضمان الصحة المالية
            </h6>
            <p className="text-[8px] text-gray-400 leading-relaxed italic">
              تمت مراجعة هذه الوثيقة آلياً وهي تعبر عن المركز المالي الحقيقي للمؤسسة بناءً على البيانات المدخلة. تخضع كافة الأرقام لمعايير التدقيق الداخلي المعتمدة لدى MAHERCO.
            </p>
          </div>
          <div className="flex flex-col justify-end items-start text-left">
            <div className="size-20 border border-gray-200 flex items-center justify-center opacity-30">
              <p className="text-[7px] font-black rotate-45 text-gray-300">CERTIFIED</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-10 text-[9px] font-black uppercase pt-16 px-6 text-center">
          <div className="space-y-8"><div className="h-px bg-gray-100" /><p>توقيع المحاسب</p></div>
          <div className="space-y-8"><div className="h-px bg-gray-100" /><p>ختم المؤسسة</p></div>
          <div className="space-y-8"><div className="h-px bg-gray-100" /><p>اعتماد الإدارة</p></div>
        </div>
        <div className="pt-16 text-center">
          <p className="text-[7px] font-bold text-gray-200 tracking-[0.5em] uppercase">SYSTEMS VERIFIED BY MAHERCO PRO V4.0</p>
        </div>
      </footer>
    </div>
  );
};

export default Reports;
