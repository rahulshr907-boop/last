
import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { EntryForm } from './components/EntryForm';
import { EntryList } from './components/EntryList';
import { BillingModal } from './components/BillingModal';
import { OwnerDetailsModal } from './components/OwnerDetailsModal';
import { ContactModal } from './components/ContactModal';
import { AboutModal } from './components/AboutModal';
import { HelpModal } from './components/HelpModal';
import { Notebook } from './components/Notebook';
import { Theme, InventoryEntry, User, AppSettings } from './types';
import { storageService } from './services/storageService';
import { Plus, List, Zap, User as UserIcon, Trash2, ArrowLeft, Receipt, Star, ExternalLink, BookOpen, ChevronRight, Edit2, Phone } from 'lucide-react';

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(() => 
    (localStorage.getItem('theme') as Theme) || 'light'
  );
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('app_settings');
    return saved ? JSON.parse(saved) : { primaryTitle: 'PRECISION', secondaryTitle: 'Gram Tracker Pro' };
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('app_users');
    return saved ? JSON.parse(saved) : [{ id: 'default', name: 'Master User' }];
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => 
    localStorage.getItem('current_user_id') || 'default'
  );

  const [entries, setEntries] = useState<InventoryEntry[]>([]);
  const [view, setView] = useState<'form' | 'list' | 'trash'>('form');
  const [forceEditUser, setForceEditUser] = useState<User | null>(null);
  const [showBilling, setShowBilling] = useState(false);
  const [showOwnerDetails, setShowOwnerDetails] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showNotebook, setShowNotebook] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('app_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('app_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('current_user_id', currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    const saved = storageService.getEntries();
    setEntries(saved);
  }, []);

  const activeUser = useMemo(() => users.find(u => u.id === currentUserId), [users, currentUserId]);

  const sortById = (a: InventoryEntry, b: InventoryEntry) => {
    return a.invoiceNumber.localeCompare(b.invoiceNumber, undefined, { numeric: true, sensitivity: 'base' });
  };

  const filteredEntries = useMemo(() => {
    return entries
      .filter(e => e.userId === currentUserId && !e.isDeleted)
      .sort(sortById);
  }, [entries, currentUserId]);

  const trashedEntries = useMemo(() => {
    return entries
      .filter(e => e.userId === currentUserId && e.isDeleted)
      .sort(sortById);
  }, [entries, currentUserId]);

  const totalWeight = useMemo(() => {
    return filteredEntries.reduce((acc, curr) => acc + curr.weight, 0);
  }, [filteredEntries]);

  const handleAddEntry = (newEntry: Omit<InventoryEntry, 'id' | 'createdAt'>) => {
    const entry: InventoryEntry = {
      ...newEntry,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      isDeleted: false
    };
    const updated = [entry, ...entries];
    setEntries(updated);
    storageService.saveEntries(updated);
    setView('list');
  };

  const handleUpdateEntry = (updatedEntry: InventoryEntry) => {
    const updated = entries.map(e => e.id === updatedEntry.id ? updatedEntry : e);
    setEntries(updated);
    storageService.saveEntries(updated);
  };

  const handleSoftDelete = (id: string) => {
    const updated = entries.map(e => e.id === id ? { ...e, isDeleted: true } : e);
    setEntries(updated);
    storageService.saveEntries(updated);
  };

  const handleRestoreEntry = (id: string) => {
    const updated = entries.map(e => e.id === id ? { ...e, isDeleted: false } : e);
    setEntries(updated);
    storageService.saveEntries(updated);
  };

  const handlePermanentDelete = (id: string) => {
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    storageService.saveEntries(updated);
  };

  const handleAddUser = (name: string) => {
    const newUser = { id: crypto.randomUUID(), name };
    setUsers([...users, newUser]);
    setCurrentUserId(newUser.id);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const goBack = () => {
    if (view === 'trash') setView('list');
    else setView('form');
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#0f172a] text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors duration-500`}>
      <Header 
        theme={theme} 
        setTheme={setTheme} 
        settings={settings} 
        setSettings={setSettings}
        users={users}
        currentUserId={currentUserId}
        setCurrentUserId={setCurrentUserId}
        onAddUser={handleAddUser}
        onUpdateUser={handleUpdateUser}
        onViewTrash={() => setView('trash')}
        trashCount={trashedEntries.length}
        forceEditUser={forceEditUser}
        onClearForceEdit={() => setForceEditUser(null)}
        onSetView={setView}
        onShowOwnerDetails={() => setShowOwnerDetails(true)}
        onShowContact={() => setShowContact(true)}
        onShowAbout={() => setShowAbout(true)}
        onShowHelp={() => setShowHelp(true)}
      />

      {/* Global Back Button */}
      {view !== 'form' && (
        <button
          onClick={goBack}
          className="fixed top-24 left-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all animate-in slide-in-from-left-4 duration-300"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      )}

      {/* Desktop Floating Sidebar (Total + Compact Circular Notebook Trigger) */}
      <div className="fixed top-24 right-4 z-30 hidden sm:flex flex-col items-end gap-6 w-72">
        <div className="w-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 p-4 rounded-3xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right-10 duration-700">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/40">
            <Zap className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">User Total</p>
            <p className="font-numeric text-2xl font-bold text-blue-600 dark:text-blue-400">
              {totalWeight.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs ml-1 opacity-70">gm</span>
            </p>
          </div>
        </div>

        {/* COMPACT CIRCULAR NOTEBOOK TRIGGER - "Floating Head" style */}
        <div className="relative group">
           <div className="absolute -inset-2 bg-indigo-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity animate-pulse"></div>
           <button 
            onClick={() => setShowNotebook(true)}
            className="relative w-14 h-14 bg-indigo-600 rounded-full shadow-[0_8px_30px_rgb(79,70,229,0.3)] flex items-center justify-center hover:scale-110 hover:-rotate-12 active:scale-90 transition-all border-4 border-white dark:border-slate-800 animate-in zoom-in-50 duration-500 delay-300 overflow-hidden"
            title="Open Ledger Hub"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-700 to-indigo-500 opacity-90"></div>
            <BookOpen className="relative w-6 h-6 text-white z-10" />
            <div className="absolute bottom-0 w-full h-1 bg-white/20"></div>
          </button>
          
          {/* Tooltip on hover */}
          <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap shadow-xl">
             Ledger Hub
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-8 pb-32">
        {/* Mobile View: Summary + Circular Floating Head */}
        <div className="sm:hidden mb-6 flex items-center justify-between gap-4">
          <div className="flex-1 bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 flex items-center justify-between shadow-lg">
             <div className="flex items-center gap-3">
               <Zap className="w-5 h-5 text-blue-500" />
               <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Sum</span>
             </div>
             <p className="font-numeric text-xl font-bold text-blue-600">
                {totalWeight.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs">gm</span>
             </p>
          </div>
          
          <button 
            onClick={() => setShowNotebook(true)}
            className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30 border-4 border-white dark:border-slate-700 active:scale-90 transition-all shrink-0 relative"
          >
            <BookOpen className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-700 animate-pulse"></span>
          </button>
        </div>

        {view === 'form' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8 flex items-end justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
              <div>
                <h2 className="text-3xl font-header font-extrabold flex items-center gap-2 mb-2">
                  <Plus className="w-8 h-8 text-blue-500" />
                  New Entry
                </h2>
                
                {activeUser && (
                  <div className="flex items-center gap-3 animate-in slide-in-from-left-4 duration-500">
                    <button 
                      onClick={() => setShowBilling(true)}
                      className="group flex items-center gap-3 text-left hover:bg-white dark:hover:bg-slate-800 p-2 -ml-2 rounded-2xl transition-all"
                      title="View Billing Summary"
                    >
                      <div className="relative">
                        {activeUser.avatar ? (
                          <img src={activeUser.avatar} className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900 shadow-lg group-hover:scale-110 transition-transform" alt="Profile" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <UserIcon className="w-5 h-5 text-slate-400" />
                          </div>
                        )}
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Active Recorder</p>
                          <Receipt className="w-3 h-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-700 dark:text-blue-400 group-hover:text-blue-600 transition-colors">{activeUser.name}</p>
                          {activeUser.mobile && (
                             <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 rounded-md text-[9px] font-numeric font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                               <Phone className="w-2.5 h-2.5" />
                               {activeUser.mobile}
                             </span>
                          )}
                        </div>
                      </div>
                    </button>
                    
                    <button 
                      onClick={() => setForceEditUser(activeUser)}
                      className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-blue-500 rounded-xl transition-all hover:scale-110 active:scale-90 border border-transparent dark:border-slate-700"
                      title="Quick Save Mobile Number"
                    >
                      {activeUser.mobile ? <Edit2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>
            </div>
            <EntryForm onSubmit={handleAddEntry} currentUserId={currentUserId} />
          </div>
        ) : view === 'list' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-header font-bold mb-6 flex items-center gap-2">
              <List className="w-6 h-6 text-blue-500" />
              History
            </h2>
            <EntryList 
              entries={filteredEntries} 
              allEntries={entries.filter(e => !e.isDeleted).sort(sortById)}
              onDelete={handleSoftDelete} 
              onUpdate={handleUpdateEntry}
              currentUser={activeUser}
            />
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-header font-bold flex items-center gap-2 text-red-500">
                  <Trash2 className="w-6 h-6" />
                  Trash Bin
                </h2>
             </div>
             <EntryList 
              isTrashView
              entries={trashedEntries} 
              allEntries={[]}
              onDelete={handlePermanentDelete} 
              onRestore={handleRestoreEntry}
              onUpdate={() => {}}
              currentUser={activeUser}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      {showBilling && activeUser && (
        <BillingModal 
          user={activeUser}
          entries={filteredEntries}
          totalWeight={totalWeight}
          onClose={() => setShowBilling(false)}
        />
      )}

      {showOwnerDetails && (
        <OwnerDetailsModal onClose={() => setShowOwnerDetails(false)} />
      )}

      {showContact && (
        <ContactModal 
          currentUser={activeUser}
          onUpdateUser={handleUpdateUser}
          onClose={() => setShowContact(false)} 
        />
      )}

      {showAbout && (
        <AboutModal onClose={() => setShowAbout(false)} />
      )}

      {showHelp && (
        <HelpModal onClose={() => setShowHelp(false)} />
      )}

      {showNotebook && (
        <Notebook onClose={() => setShowNotebook(false)} />
      )}

      {/* Simplified Bottom Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 flex gap-2 p-1.5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-full shadow-2xl border border-slate-200 dark:border-slate-700 z-50">
        <button
          onClick={() => setView('form')}
          className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300 ${
            view === 'form'
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
            : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400'
          }`}
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">New Entry</span>
        </button>

        {/* Daily Dai standalone button in bottom nav */}
        <a 
          href="https://dai-number.netlify.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-6 py-3 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 transition-all group"
        >
          <Star className="w-5 h-5 fill-current" />
          <span className="font-semibold">Daily Dai</span>
          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </a>

        <button
          onClick={() => setView('list')}
          className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300 ${
            view === 'list' || view === 'trash'
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
            : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400'
          }`}
        >
          <List className="w-5 h-5" />
          <span className="font-semibold">History</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
