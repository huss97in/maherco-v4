
import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { 
  AreaChart, Area, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, TrendingDown, Receipt, Search, Calendar, RefreshCcw, DownloadCloud, Wallet, Activity, Users } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { transactions, projects, laborers, language, backupData } = useData();
  const [isUpdating, setIsUpdating] = useState(false);

  const stats = useMemo(() => {
    const totalReceipts = transactions
      .filter(t => t.category === 'INCOME')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.category !== 'INCOME')
      .reduce((acc, curr) => acc + Math.abs(curr.amount), 0);

    const netCash = totalReceipts - totalExpenses;

    // ديون العمال: مجموع الأرصدة الموجبة (أجور مستحقة لم تُدفع)
    const laborDebt = laborers.reduce((s, l) => s + (l.balance > 0 ? l.balance : 0), 0);
    
    // ديون العملاء: مجموع المبالغ المتبقية من العقود
    const clientDebt = projects.reduce((s, p) => s + (p.totalValue - p.amountPaid), 0);

    return { totalReceipts, totalExpenses, netCash, laborDebt, clientDebt };
  }, [transactions, projects, laborers]);

  const handleUpdate = () => {
    setIsUpdating(true);
    setTimeout(() => setIsUpdating(false), 800);
  };

  const chartData = [
    { name: 'Jan', income: 4000, expenses: 2400 },
    { name: 'Feb', income: 3000, expenses: 1398 },
    { name: 'Mar', income: 2000, expenses: 9800 },
    { name: 'Apr', income: 2780, expenses: 3908 },
    { name: 'May', income: 1890, expenses: 4800 },
    { name: 'Jun', income: 2390, expenses: 3800 },
  ];

  const pieData = [
    { name: 'On-Budget', value: 65 },
    { name: 'At Risk', value: 24 },
    { name: 'Over', value: 11 },
  ];

  const COLORS = ['#FFFFFF', '#94a3b8', '#334155'];

  return (
    <div className="flex flex-col gap-8 pb-24 lg:pb-0">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-black tracking-tight text-luxury-900 dark:text-white">
            {language === 'AR' ? 'لوحة المراقبة المالية' : 'Financial Control'}
          </h2>
          <div className="flex items-center gap-3">
             <p className="text-luxury-500 text-sm font-medium">
              {language === 'AR' ? 'تدقيق حي ومباشر لكافة أرصدة العمال والعملاء' : 'Real-time auditing'}
            </p>
            <button 
              onClick={handleUpdate}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20 transition-all ${isUpdating ? 'animate-pulse' : ''}`}
            >
              <RefreshCcw className={`w-3 h-3 ${isUpdating ? 'animate-spin' : ''}`} />
              {language === 'AR' ? 'مزامنة دقيقة' : 'Live Audit'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative group flex-1 md:flex-none">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-luxury-400 w-4 h-4" />
            <input 
              className="bg-white dark:bg-white/5 border-none rounded-xl pr-12 pl-6 py-4 text-sm text-luxury-900 dark:text-white placeholder:text-luxury-400 focus:ring-2 focus:ring-luxury-400/50 w-full md:w-72 shadow-xl transition-all" 
              placeholder={language === 'AR' ? 'بحث في القيود...' : 'Search records...'}
              type="text"
            />
          </div>
          <button 
            onClick={backupData}
            className="h-14 px-8 rounded-xl glass flex items-center gap-3 text-luxury-600 dark:text-white hover:scale-105 transition-transform shrink-0 border border-white/10"
          >
            <DownloadCloud className="w-4 h-4" />
            <span className="text-xs font-black uppercase tracking-widest font-english">EXPORT DATA</span>
          </button>
        </div>
      </header>

      {/* Stats Grid - تم تعديله ليشمل ديون العمال والعملاء */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* السيولة */}
        <div className="glass rounded-[2rem] p-8 flex flex-col gap-6 relative overflow-hidden group border-white/5 bg-white/[0.02]">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <p className="text-luxury-500 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                <Wallet className="w-3.5 h-3.5" /> {language === 'AR' ? 'صافي السيولة المتاحة' : 'Net Cash'}
              </p>
              <h3 className="text-3xl font-black tracking-tighter tabular-nums text-luxury-900 dark:text-white">
                ${stats.netCash.toLocaleString()}
              </h3>
            </div>
            <div className={`px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 ${stats.netCash >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
              {stats.netCash >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(Math.round((stats.netCash / (stats.totalReceipts || 1)) * 100))}%
            </div>
          </div>
          <div className="h-12 w-full opacity-20 group-hover:opacity-60 transition-opacity">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <Area type="monotone" dataKey="income" stroke="#64748b" fill="#64748b" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ديون العملاء */}
        <div className="glass rounded-[2rem] p-8 flex flex-col gap-4 border-emerald-500/20 bg-emerald-500/[0.03] shadow-lg">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <p className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" /> {language === 'AR' ? 'بانتظار التحصيل (عملاء)' : 'Receivables'}
              </p>
              <h3 className="text-3xl font-black tracking-tighter tabular-nums text-white">
                ${stats.clientDebt.toLocaleString()}
              </h3>
            </div>
          </div>
          <div className="mt-auto">
            <div className="flex justify-between items-center text-[9px] text-emerald-500 font-black uppercase mb-2">
              <span>{language === 'AR' ? 'ما لم يتم تحصيله بعد' : 'Outstanding'}</span>
            </div>
            <div className="h-1.5 w-full bg-emerald-500/10 rounded-full overflow-hidden">
               <div className="h-full bg-emerald-500 w-1/3 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
            </div>
          </div>
        </div>

        {/* ديون العمال */}
        <div className="glass rounded-[2rem] p-8 flex flex-col gap-4 border-red-500/20 bg-red-500/[0.03] shadow-lg">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                <Users className="w-3.5 h-3.5" /> {language === 'AR' ? 'ذمم متبقية (عمال)' : 'Payables'}
              </p>
              <h3 className="text-3xl font-black tracking-tighter tabular-nums text-white">
                ${stats.laborDebt.toLocaleString()}
              </h3>
            </div>
          </div>
          <div className="mt-auto pt-2 border-t border-white/5">
             <p className="text-[9px] text-luxury-500 font-bold italic leading-relaxed">إجمالي الأجور المستحقة ولم تُصرف كرواتب بعد.</p>
          </div>
        </div>

        {/* إجمالي الواردات */}
        <div className="glass rounded-[2rem] p-8 flex flex-col gap-4 border-white/5 bg-white/[0.01]">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <p className="text-luxury-500 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5" /> {language === 'AR' ? 'إجمالي المحصل الفعلي' : 'Total Revenue'}
              </p>
              <h3 className="text-3xl font-black tracking-tighter tabular-nums text-white">
                ${stats.totalReceipts.toLocaleString()}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-auto">
            <div className="flex -space-x-3 space-x-reverse">
              {laborers.slice(0, 3).map((l, i) => (
                <div key={l.id} className="size-9 rounded-xl border-2 border-luxury-950 bg-luxury-800 flex items-center justify-center overflow-hidden shadow-xl">
                  {l.image ? <img src={l.image} alt="" className="w-full h-full object-cover" /> : <Users className="w-4 h-4 text-white/20" />}
                </div>
              ))}
              <div className="size-9 rounded-xl border-2 border-luxury-950 bg-white/10 flex items-center justify-center text-[10px] font-black text-white shadow-xl">+{laborers.length}</div>
            </div>
            <span className="text-[10px] text-luxury-500 font-black uppercase tracking-widest">
              {language === 'AR' ? 'عامل مكلف' : 'Staff Count'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="glass rounded-[3rem] overflow-hidden shadow-2xl border border-white/5">
            <div className="px-10 py-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <Receipt className="text-luxury-500 w-6 h-6" />
                <h4 className="text-white text-xl font-black">
                  {language === 'AR' ? 'سجل العمليات الأخير' : 'Ledger Entries'}
                </h4>
              </div>
              <button className="text-[10px] font-black text-luxury-500 uppercase tracking-widest hover:text-white transition-colors glass px-4 py-2 rounded-xl">
                {language === 'AR' ? 'مراجعة الكل' : 'View Audit'}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="text-[10px] text-luxury-500 uppercase font-black bg-white/[0.01]">
                    <th className="px-10 py-6">{language === 'AR' ? 'التاريخ' : 'Date'}</th>
                    <th className="px-10 py-6">{language === 'AR' ? 'البيان' : 'Description'}</th>
                    <th className="px-10 py-6 text-center">{language === 'AR' ? 'الفئة' : 'Type'}</th>
                    <th className="px-10 py-6 text-left">{language === 'AR' ? 'القيمة' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {transactions.slice(0, 8).map((t) => (
                    <tr key={t.id} className="hover:bg-white/[0.03] transition-colors cursor-pointer group">
                      <td className="px-10 py-6 text-xs font-bold text-luxury-400 tabular-nums">{t.date}</td>
                      <td className="px-10 py-6">
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-white group-hover:text-emerald-400 transition-colors">{t.description}</span>
                          <span className="text-[9px] text-luxury-500 font-bold uppercase tracking-widest">{t.id.split('-')[1]}</span>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-center">
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase ${
                          t.category === 'INCOME' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-white/5 text-luxury-400'
                        }`}>
                          {t.category}
                        </span>
                      </td>
                      <td className={`px-10 py-6 text-left font-black text-sm tabular-nums ${
                        t.amount >= 0 ? 'text-emerald-400' : 'text-white'
                      }`}>
                        {t.amount >= 0 ? '+' : ''}{t.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr><td colSpan={4} className="py-20 text-center text-luxury-600 font-bold">لا توجد عمليات مالية مسجلة بعد</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-8">
          <div className="glass rounded-[3rem] p-10 flex flex-col flex-1 shadow-2xl border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity"><Activity className="w-24 h-24 text-white" /></div>
            <h4 className="text-white text-xl font-black mb-10 relative">
              {language === 'AR' ? 'توزيع الميزانية' : 'Budget Allocation'}
            </h4>
            <div className="relative flex items-center justify-center py-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', fontFamily: 'Cairo' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center">
                <span className="text-5xl font-black text-white tabular-nums">84%</span>
                <span className="text-[9px] text-luxury-500 uppercase tracking-[0.3em] font-black mt-1">Efficiency</span>
              </div>
            </div>
            <div className="flex flex-col gap-5 mt-10 relative">
              {pieData.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between p-4 rounded-2xl glass border-white/5 hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="size-3.5 rounded-full shadow-lg" style={{ backgroundColor: COLORS[i] }}></div>
                    <span className="text-[10px] text-luxury-400 font-black uppercase tracking-widest">{item.name}</span>
                  </div>
                  <span className="text-base text-white font-black tabular-nums">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
