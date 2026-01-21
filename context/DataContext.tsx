
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Client, Project, Laborer, View, AppState, Theme, User } from '../types';
import { supabase } from '../lib/supabase';

interface DataContextType extends AppState {
  setView: (view: View) => void;
  setLanguage: (lang: 'AR' | 'EN') => void;
  setTheme: (theme: Theme) => void;
  addTransaction: (t: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addClient: (c: Omit<Client, 'id'>) => Promise<void>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  addProject: (p: Omit<Project, 'id' | 'amountPaid' | 'isArchived'>) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  toggleArchiveProject: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addLaborer: (l: Omit<Laborer, 'id' | 'balance'>) => Promise<void>;
  updateLaborer: (id: string, updates: Partial<Laborer>) => Promise<void>;
  deleteLaborer: (id: string) => Promise<void>;
  addUser: (u: Omit<User, 'id'>) => Promise<void>;
  login: (u: string, p: string) => Promise<boolean>;
  logout: () => void;
  updateCurrentUser: (username: string, password?: string) => Promise<void>;
  backupData: () => void;
  restoreData: (data: string) => void;
  resetData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const INITIAL_DATA: AppState = {
  transactions: [],
  clients: [],
  projects: [],
  laborers: [],
  users: [],
  currentUser: null,
  view: 'LOGIN',
  isDarkMode: true,
  language: 'AR',
  activeTheme: 'CARBON'
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(INITIAL_DATA);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [
        { data: txns },
        { data: cls },
        { data: projs },
        { data: lbs },
        { data: { session } }
      ] = await Promise.all([
        supabase.from('transactions').select('*').order('date', { ascending: false }),
        supabase.from('clients').select('*').order('name'),
        supabase.from('projects').select('*').order('name'),
        supabase.from('laborers').select('*').order('name'),
        supabase.auth.getSession()
      ]);

      let currentUser: User | null = null;
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          currentUser = {
            id: profile.id,
            username: profile.username,
            role: profile.role
          };
        }
      }

      setState(prev => ({
        ...prev,
        transactions: txns || [],
        clients: cls || [],
        projects: projs || [],
        laborers: lbs || [],
        currentUser,
        view: currentUser ? 'DASHBOARD' : 'LOGIN'
      }));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Subscribe to changes
    const channels = supabase.channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => fetchData())
      .subscribe();

    return () => {
      supabase.removeChannel(channels);
    };
  }, []);

  const setView = (view: View) => setState(prev => ({ ...prev, view }));
  const setLanguage = (language: 'AR' | 'EN') => setState(prev => ({ ...prev, language }));
  const setTheme = (activeTheme: Theme) => setState(prev => ({ ...prev, activeTheme }));

  // TRANSACTIONS
  const addTransaction = async (t: Omit<Transaction, 'id'>) => {
    const { data, error } = await supabase.from('transactions').insert([t]).select();
    if (error) throw error;

    // Handle denormalized updates (balance/amountPaid)
    if (t.entityId) {
      const isProject = state.projects.some(p => p.id === t.entityId);
      if (isProject) {
        const proj = state.projects.find(p => p.id === t.entityId);
        if (proj) {
          await supabase.from('projects').update({ amount_paid: proj.amountPaid + t.amount }).eq('id', t.entityId);
        }
      } else {
        const lab = state.laborers.find(l => l.id === t.entityId);
        if (lab) {
          await supabase.from('laborers').update({ balance: lab.balance + t.amount }).eq('id', t.entityId);
        }
      }
    }
    await fetchData();
  };

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    const txn = state.transactions.find(t => t.id === id);
    if (!txn) return;

    const amountDiff = (updates.amount !== undefined ? updates.amount : txn.amount) - txn.amount;
    const { error } = await supabase.from('transactions').update(updates).eq('id', id);
    if (error) throw error;

    if (txn.entityId && amountDiff !== 0) {
      const isProject = state.projects.some(p => p.id === txn.entityId);
      if (isProject) {
        const proj = state.projects.find(p => p.id === txn.entityId);
        if (proj) await supabase.from('projects').update({ amount_paid: proj.amountPaid + amountDiff }).eq('id', txn.entityId);
      } else {
        const lab = state.laborers.find(l => l.id === txn.entityId);
        if (lab) await supabase.from('laborers').update({ balance: lab.balance + amountDiff }).eq('id', txn.entityId);
      }
    }
    await fetchData();
  };

  const deleteTransaction = async (id: string) => {
    const txn = state.transactions.find(t => t.id === id);
    if (!txn) return;

    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) throw error;

    if (txn.entityId) {
      const isProject = state.projects.some(p => p.id === txn.entityId);
      if (isProject) {
        const proj = state.projects.find(p => p.id === txn.entityId);
        if (proj) await supabase.from('projects').update({ amount_paid: proj.amountPaid - txn.amount }).eq('id', txn.entityId);
      } else {
        const lab = state.laborers.find(l => l.id === txn.entityId);
        if (lab) await supabase.from('laborers').update({ balance: lab.balance - txn.amount }).eq('id', txn.entityId);
      }
    }
    await fetchData();
  };

  // CLIENTS
  const addClient = async (c: any) => {
    const { error } = await supabase.from('clients').insert([c]);
    if (error) throw error;
    await fetchData();
  };

  const updateClient = async (id: string, updates: Partial<Client>) => {
    const { error } = await supabase.from('clients').update(updates).eq('id', id);
    if (error) throw error;
    await fetchData();
  };

  const deleteClient = async (id: string) => {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) throw error;
    await fetchData();
  };

  // PROJECTS
  const addProject = async (p: any) => {
    const { error } = await supabase.from('projects').insert([{ ...p, amount_paid: 0, is_archived: false }]);
    if (error) throw error;
    await fetchData();
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    const { error } = await supabase.from('projects').update(updates).eq('id', id);
    if (error) throw error;
    await fetchData();
  };

  const toggleArchiveProject = async (id: string) => {
    const proj = state.projects.find(p => p.id === id);
    if (!proj) return;
    const { error } = await supabase.from('projects').update({ is_archived: !proj.isArchived }).eq('id', id);
    if (error) throw error;
    await fetchData();
  };

  const deleteProject = async (id: string) => {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw error;
    await fetchData();
  };

  // LABORERS
  const addLaborer = async (l: any) => {
    const { error } = await supabase.from('laborers').insert([{ ...l, balance: 0 }]);
    if (error) throw error;
    await fetchData();
  };

  const updateLaborer = async (id: string, updates: Partial<Laborer>) => {
    const { error } = await supabase.from('laborers').update(updates).eq('id', id);
    if (error) throw error;
    await fetchData();
  };

  const deleteLaborer = async (id: string) => {
    const { error } = await supabase.from('laborers').delete().eq('id', id);
    if (error) throw error;
    await fetchData();
  };

  // AUTH & USERS
  const addUser = async (u: any) => {
    // This would typically involve supabase.auth.signUp
    console.warn("User creation should go through Supabase Auth flow.");
  };

  const login = async (u: string, p: string) => {
    // For MaherCo V4, we use a custom login flow or Supabase Auth.
    // If using Supabase Auth, you'd use supabase.auth.signInWithPassword.
    // Here we'll simulate it for now or implement direct auth.
    const { data, error } = await supabase.auth.signInWithPassword({
      email: `${u}@maherco.com`,
      password: p
    });

    if (error) return false;
    await fetchData();
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setState(prev => ({ ...prev, currentUser: null, view: 'LOGIN' }));
  };

  const updateCurrentUser = async (username: string, password?: string) => {
    if (!state.currentUser) return;
    const { error } = await supabase.from('profiles').update({ username }).eq('id', state.currentUser.id);
    if (error) throw error;
    if (password) {
      await supabase.auth.updateUser({ password });
    }
    await fetchData();
  };

  // BACKUP/RESTORE (Local functionality preserved)
  const backupData = () => {
    const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `maherco_cloud_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const restoreData = (data: string) => {
    // Restoring to cloud would require a bulk insert strategy
    alert("Cloud restoration requires administrative access.");
  };

  const resetData = () => {
    if (confirm('Warning: This will not delete cloud data, only local state. Use Supabase dashboard to clear tables.')) {
      setState({ ...INITIAL_DATA });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="size-12 rounded-full border-4 border-white/10 border-t-white animate-spin" />
          <p className="text-luxury-500 font-bold uppercase tracking-[0.3em] text-[10px]">MaherCo Cloud Syncing...</p>
        </div>
      </div>
    );
  }

  return (
    <DataContext.Provider value={ {
      ...state, setView, setLanguage, setTheme,
      addTransaction, updateTransaction, deleteTransaction, addClient, deleteClient, updateClient,
      addProject, updateProject, toggleArchiveProject, deleteProject,
      addLaborer, updateLaborer, deleteLaborer,
      addUser, login, logout, updateCurrentUser, backupData, restoreData, resetData
    } }>
      { children }
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};
