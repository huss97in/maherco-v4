
export type Category = 'INCOME' | 'EXPENSE' | 'WAGE' | 'ADVANCE' | 'BONUS' | 'DEDUCTION';
export type Theme = 'CARBON' | 'STEEL' | 'ICE' | 'SLATE';
export type UserRole = 'ADMIN' | 'VIEWER';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: Category;
  amount: number;
  entityId?: string; // يشير إلى ID المشروع أو العامل
  image?: string; // صورة إثبات العمل أو الإيصال
}

export interface Client {
  id: string;
  name: string;
  company: string;
  phone?: string;
  image?: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  totalValue: number;
  amountPaid: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';
  isArchived: boolean;
  image?: string;
}

export interface Laborer {
  id: string;
  name: string;
  designation: string;
  dailyRate: number;
  balance: number;
  image?: string;
}

export type View = 'DASHBOARD' | 'CLIENTS' | 'LABORERS' | 'REPORTS' | 'SETTINGS' | 'LOGIN';

export interface AppState {
  transactions: Transaction[];
  clients: Client[];
  projects: Project[];
  laborers: Laborer[];
  users: User[];
  currentUser: User | null;
  view: View;
  isDarkMode: boolean;
  language: 'AR' | 'EN';
  activeTheme: Theme;
}
