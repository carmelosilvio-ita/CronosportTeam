
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { 
  Manifestazione, 
  Cronometrista, 
  Giornata, 
  Role, 
  Association
} from './types';
import { MOCK_CRONO, ASSOCIAZIONI } from './constants';
import { suggestTeam } from './services/geminiService';
import StatinoPrintable from './components/StatinoPrintable';
import ConvocazionePrintable from './components/ConvocazionePrintable';

const App: React.FC = () => {
  const [manifestazioni, setManifestazioni] = useState<Manifestazione[]>([]);
  const [cronoList, setCronoList] = useState<Cronometrista[]>([]);

  useEffect(() => {
    const savedManifest = localStorage.getItem('swim_manifestazioni');
    if (savedManifest) setManifestazioni(JSON.parse(savedManifest));
    
    const savedCrono = localStorage.getItem('swim_crono');
    if (savedCrono) setCronoList(JSON.parse(savedCrono));
    else setCronoList(MOCK_CRONO);
  }, []);

  useEffect(() => {
    localStorage.setItem('swim_manifestazioni', JSON.stringify(manifestazioni));
  }, [manifestazioni]);

  useEffect(() => {
    localStorage.setItem('swim_crono', JSON.stringify(cronoList));
  }, [cronoList]);

  const addManifestazione = (nome: string, luogo: string, date: string[]) => {
    const newManifestazione: Manifestazione = {
      id: Date.now().toString(),
      nome,
      luogo,
      giornate: date.map((d, i) => ({
        id: (i + 1).toString(),
        data: d,
        ritrovoOre: '13:30',
        team: { specialistaIds: [], corsiaIds: [] },
        disponibiliIds: []
      }))
    };
    setManifestazioni(prev => [...prev, newManifestazione]);
  };

  const deleteManifestazione = (id: string) => {
    if (window.confirm("Eliminare definitivamente questa manifestazione?")) {
      setManifestazioni(prev => prev.filter(m => m.id !== id));
    }
  };

  const updateGiornata = (manifestazioneId: string, giornataId: string, updated: Partial<Giornata>) => {
    setManifestazioni(prev => prev.map(m => {
      // Fixed typo: changed manifestationId to manifestazioneId to match function parameter
      if (m.id === manifestazioneId) {
        return {
          ...m,
          giornate: m.giornate.map(g => g.id === giornataId ? { ...g, ...updated } : g)
        };
      }
      return m;
    }));
  };

  const updateCrono = (id: string, updated: Partial<Cronometrista>) => {
    setCronoList(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
  };

  const deleteCrono = (id: string) => {
    if (window.confirm("Sei sicuro di voler eliminare questo cronometrista? Verrà rimosso anche dai team assegnati.")) {
      setCronoList(prev => prev.filter(c => c.id !== id));
      setManifestazioni(prev => prev.map(m => ({
        ...m,
        giornate: m.giornate.map(g => ({
          ...g,
          disponibiliIds: g.disponibiliIds.filter(did => did !== id),
          team: {
            ...g.team,
            dscId: g.team.dscId === id ? undefined : g.team.dscId,
            riservaId: g.team.riservaId === id ? undefined : g.team.riservaId,
            specialistaIds: g.team.specialistaIds.map(sid => sid === id ? '' : sid),
            corsiaIds: g.team.corsiaIds.map(cid => cid === id ? '' : cid),
          }
        }))
      })));
    }
  };

  const resetCrono = () => {
    if (window.confirm("Questa operazione eliminerà tutti i cronometristi attuali e caricherà l'elenco ufficiale. Procedere?")) {
      setCronoList(MOCK_CRONO);
    }
  };

  const addCrono = (nome: string, associazione: Association) => {
    const newC: Cronometrista = {
      id: Date.now().toString(),
      nome,
      associazione,
      serviziSvolti: 0,
      qualifiche: [Role.CORSIA]
    };
    setCronoList(prev => [...prev, newC]);
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col pb-20 md:pb-0">
        <nav className="bg-blue-900 text-white shadow-xl no-print sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="text-xl font-black tracking-tighter hover:text-blue-200 transition">
                CRONOSWIM <span className="text-blue-400 font-light">MANAGER</span>
              </Link>
              <div className="hidden md:flex space-x-6">
                <NavLink to="/">Manifestazioni</NavLink>
                <NavLink to="/crono">Anagrafica Crono</NavLink>
                <NavLink to="/storico">Storico Team</NavLink>
              </div>
            </div>
          </div>
        </nav>

        <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8">
          <Routes>
            <Route path="/" element={<Home manifestazioni={manifestazioni} onAdd={addManifestazione} onDelete={deleteManifestazione} />} />
            <Route path="/crono" element={<CronoList cronoList={cronoList} onUpdate={updateCrono} onAdd={addCrono} onDelete={deleteCrono} onReset={resetCrono} />} />
            <Route path="/storico" element={<Storico manifestazioni={manifestazioni} cronoList={cronoList} />} />
            <Route path="/manifestazione/:id" element={<ManifestazioneDettaglio manifestazioni={manifestazioni} cronoList={cronoList} onUpdate={updateGiornata} />} />
            <Route path="/manifestazione/:id/giornata/:giornataId" element={<ManifestazioneDettaglio manifestazioni={manifestazioni} cronoList={cronoList} onUpdate={updateGiornata} />} />
          </Routes>
        </main>

        <MobileNav />
      </div>
    </HashRouter>
  );
};

const NavLink: React.FC<{ to: string, children: React.ReactNode }> = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      className={`text-sm font-semibold transition-colors duration-200 py-2 border-b-2 ${isActive ? 'text-blue-300 border-blue-300' : 'text-white border-transparent hover:text-blue-200'}`}
    >
      {children}
    </Link>
  );
};

const MobileNav: React.FC = () => {
  const location = useLocation();
  const getIconClass = (path: string) => {
    const isActive = location.pathname === path;
    return isActive ? 'text-blue-600 font-bold' : 'text-gray-500 font-medium';
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] no-print z-50">
      <div className="flex justify-around items-center h-16">
        <Link to="/" className={`flex flex-col items-center justify-center w-full h-full ${getIconClass('/')}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <span className="text-[10px] mt-1">Manifestazioni</span>
        </Link>
        <Link to="/crono" className={`flex flex-col items-center justify-center w-full h-full ${getIconClass('/crono')}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <span className="text-[10px] mt-1">Anagrafica</span>
        </Link>
        <Link to="/storico" className={`flex flex-col items-center justify-center w-full h-full ${getIconClass('/storico')}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[10px] mt-1">Storico</span>
        </Link>
      </div>
    </nav>
  );
};

const Storico: React.FC<{ manifestazioni: Manifestazione[], cronoList: Cronometrista[] }> = ({ manifestazioni, cronoList }) => {
  const getCronoName = (id?: string) => {
    if (!id) return '---';
    return cronoList.find(c => c.id === id)?.nome || id;
  };

  return (
    <div className="space-y-6 animate-in">
      <h1 className="text-2xl font-bold">Storico Assegnazioni</h1>
      <div className="space-y-4">
        {manifestazioni.length === 0 && <p className="text-gray-500 italic">Nessuna manifestazione presente.</p>}
        {manifestazioni.map(m => (
          <div key={m.id} className="bg-white rounded-xl shadow border p-6 space-y-4">
            <div className="border-b pb-2">
              <h2 className="text-xl font-bold text-blue-900">{m.nome}</h2>
              <p className="text-sm text-gray-500">{m.luogo}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {m.giornate.map(g => (
                <div key={g.id} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <h3 className="font-bold text-gray-700 mb-2 border-b pb-1">Giorno: {g.data}</h3>
                  <div className="text-xs space-y-1">
                    <p><span className="font-semibold">DSC:</span> {getCronoName(g.team.dscId)}</p>
                    <p><span className="font-semibold">Spec:</span> {g.team.specialistaIds.map(id => getCronoName(id)).filter(n => n !== '---').join(', ') || '---'}</p>
                    <p><span className="font-semibold">Corsie:</span> {g.team.corsiaIds.filter(id => id).length} assegnati</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CronoList: React.FC<{ 
  cronoList: Cronometrista[], 
  onUpdate: (id: string, u: Partial<Cronometrista>) => void,
  onAdd: (n: string, a: Association) => void,
  onDelete: (id: string) => void,
  onReset: () => void
}> = ({ cronoList, onUpdate, onAdd, onDelete, onReset }) => {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  
  const toggleRole = (c: Cronometrista, role: Role) => {
    const current = c.qualifiche || [];
    const next = current.includes(role) 
      ? current.filter(r => r !== role)
      : [...current, role];
    onUpdate(c.id, { qualifiche: next });
  };

  const startEditing = (c: Cronometrista) => {
    setEditingId(c.id);
    setEditName(c.nome);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      onUpdate(editingId, { nome: editName });
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Anagrafica Crono</h1>
          <p className="text-sm text-gray-500">{cronoList.length} cronometristi registrati</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input 
            value={newName} 
            onChange={e => setNewName(e.target.value)}
            placeholder="Nome nuovo crono..."
            className="flex-1 md:flex-none border p-3 rounded-lg shadow-sm text-sm outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
          />
          <button 
            onClick={() => { if(newName) { onAdd(newName, 'Associazione Principale'); setNewName(''); } }}
            className="flex-1 md:flex-none bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-blue-700 transition"
          >
            Aggiungi
          </button>
          <button 
            onClick={onReset}
            className="flex-1 md:flex-none bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-50 transition"
          >
            Resetta
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500">Cronometrista</th>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500">ID / Tessera</th>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500">Servizi</th>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500">Qualifiche</th>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500 text-right">Azioni</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cronoList.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium">
                    {editingId === c.id ? (
                      <input 
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={e => e.key === 'Enter' && saveEdit()}
                        autoFocus
                        className="border p-1 rounded w-full"
                      />
                    ) : (
                      <span onClick={() => startEditing(c)} className="cursor-pointer hover:text-blue-600 underline decoration-dotted">{c.nome}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{c.id}</td>
                  <td className="px-6 py-4">
                    <input 
                      type="number" 
                      value={c.serviziSvolti} 
                      onChange={e => onUpdate(c.id, { serviziSvolti: Number(e.target.value) })}
                      className="w-16 border rounded p-1 text-center"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {[Role.DSC, Role.SPECIALISTA, Role.CORSIA].map(r => (
                        <button 
                          key={r}
                          onClick={() => toggleRole(c, r)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold transition border ${c.qualifiche?.includes(r) ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-gray-100 text-gray-400 border-gray-200'}`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => startEditing(c)} className="text-gray-400 hover:text-blue-600 transition" title="Modifica">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => onDelete(c.id)} className="text-gray-400 hover:text-red-600 transition" title="Elimina">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const Home: React.FC<{ manifestazioni: Manifestazione[], onAdd: (n: string, l: string, d: string[]) => void, onDelete: (id: string) => void }> = ({ manifestazioni, onAdd, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [nome, setNome] = useState('');
  const [luogo, setLuogo] = useState('');
  const [dateStr, setDateStr] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dates = dateStr.split(',').map(d => d.trim()).filter(Boolean);
    if (!nome || dates.length === 0) return;
    onAdd(nome, luogo, dates);
    setNome(''); setLuogo(''); setDateStr(''); setIsAdding(false);
  };

  return (
    <div className="space-y-6 no-print animate-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Manifestazioni</h1>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl transition shadow-lg flex items-center gap-2"
        >
          {isAdding ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          )}
          <span className="text-sm font-bold uppercase tracking-wider">{isAdding ? 'Annulla' : 'Nuova'}</span>
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md border border-gray-200 space-y-4 animate-in">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome Evento</label>
              <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Esempio: Campionato Regionale Master" className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Luogo</label>
              <input value={luogo} onChange={e => setLuogo(e.target.value)} placeholder="Città, Piscina" className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date (es: 21/02/2026, 22/02/2026)</label>
            <input value={dateStr} onChange={e => setDateStr(e.target.value)} placeholder="gg/mm/aaaa, gg/mm/aaaa" className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
          </div>
          <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white p-4 rounded-xl font-black uppercase tracking-widest shadow-lg transition transform active:scale-[0.98]">Crea Manifestazione</button>
        </form>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {manifestazioni.map(m => (
          <div key={m.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-black text-lg text-blue-900 group-hover:text-blue-700 transition-colors uppercase leading-tight">{m.nome}</h3>
              </div>
              <p className="text-gray-500 text-xs font-semibold mb-3 flex items-center gap-1 uppercase">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {m.luogo}
              </p>
              <div className="flex flex-wrap gap-1">
                {m.giornate.map(g => (
                  <span key={g.id} className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-1 rounded-md border border-blue-100 uppercase">{g.data}</span>
                ))}
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              <Link to={`/manifestazione/${m.id}`} className="flex-1 bg-blue-600 text-white text-center py-3 rounded-xl font-bold uppercase tracking-wider hover:bg-blue-700 transition shadow-md">Gestisci</Link>
              <button onClick={() => onDelete(m.id)} className="bg-red-50 text-red-600 px-4 py-3 rounded-xl hover:bg-red-100 transition">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        ))}
        {manifestazioni.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 py-12 text-center border-2 border-dashed border-gray-300 rounded-3xl">
             <p className="text-gray-400 font-medium">Nessuna manifestazione creata. Inizia aggiungendone una!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ManifestazioneDettaglio: React.FC<{ 
  manifestazioni: Manifestazione[], 
  cronoList: Cronometrista[],
  onUpdate: (mid: string, gid: string, updated: Partial<Giornata>) => void
}> = ({ manifestazioni, cronoList, onUpdate }) => {
  const { id, giornataId } = useParams();
  const navigate = useNavigate();
  const manifest = manifestazioni.find(m => m.id === id);
  const [numCorsie, setNumCorsie] = useState(8);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [printType, setPrintType] = useState<'STATINO' | 'CONVOCAZIONE'>('STATINO');
  const [showAvailability, setShowAvailability] = useState(false);

  if (!manifest) return <div className="p-8 text-center text-red-600 font-bold">Manifestazione non trovata.</div>;

  const activeGiornata = manifest.giornate.find(g => g.id === giornataId) || manifest.giornate[0];
  const availableSubset = cronoList.filter(c => activeGiornata.disponibiliIds.includes(c.id));

  const toggleAvailability = (cronoId: string) => {
    const current = activeGiornata.disponibiliIds || [];
    const next = current.includes(cronoId) 
      ? current.filter(id => id !== cronoId)
      : [...current, cronoId];
    onUpdate(manifest.id, activeGiornata.id, { disponibiliIds: next });
  };

  const handleSuggest = async () => {
    if (availableSubset.length < (numCorsie + 3)) {
       alert("Seleziona prima i cronometristi disponibili (minimo corsie + 3 per DSC e Specialisti).");
       setShowAvailability(true);
       return;
    }
    setIsSuggesting(true);
    const suggestion = await suggestTeam(availableSubset, numCorsie, activeGiornata.team);
    onUpdate(manifest.id, activeGiornata.id, { 
      team: {
        dscId: suggestion.dscId,
        specialistaIds: suggestion.specialistaIds || [],
        corsiaIds: suggestion.corsiaIds || [],
        riservaId: suggestion.riservaId
      }
    });
    setIsSuggesting(false);
  };

  const handlePrint = (type: 'STATINO' | 'CONVOCAZIONE') => {
    setPrintType(type);
    
    // Imposta il titolo del documento per suggerire il nome del file PDF
    const originalTitle = document.title;
    const dateFormatted = activeGiornata.data.replace(/\//g, '-');
    const fileName = `${type}_${manifest.nome}_${dateFormatted}`.replace(/\s+/g, '_');
    document.title = fileName;

    // Piccola attesa per il rendering dei componenti printable e avvio stampa
    setTimeout(() => {
      window.print();
      // Ripristina il titolo originale dopo l'apertura della finestra di stampa
      document.title = originalTitle;
    }, 200);
  };

  const updateMember = (role: Role, indexOrId: number | string, newId: string) => {
    const currentTeam = { ...activeGiornata.team };
    if (role === Role.DSC) currentTeam.dscId = newId;
    if (role === Role.SPECIALISTA) {
      const idx = typeof indexOrId === 'number' ? indexOrId : 0;
      currentTeam.specialistaIds[idx] = newId;
    }
    if (role === Role.CORSIA) {
      const idx = typeof indexOrId === 'number' ? indexOrId : 0;
      currentTeam.corsiaIds[idx] = newId;
    }
    onUpdate(manifest.id, activeGiornata.id, { team: currentTeam });
  };

  return (
    <div className="space-y-6 animate-in">
      <style>{`
        @media print {
          .print-only-convocazione { display: ${printType === 'CONVOCAZIONE' ? 'block' : 'none'} !important; }
          .print-only { display: ${printType === 'STATINO' ? 'block' : 'none'} !important; }
        }
      `}</style>
      
      <StatinoPrintable manifestazione={manifest} giornata={activeGiornata} allCrono={cronoList} />
      <ConvocazionePrintable manifestazione={manifest} giornata={activeGiornata} allCrono={cronoList} />
      
      <div className="no-print space-y-4 md:space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <button onClick={() => navigate('/')} className="text-blue-600 flex items-center gap-1 mb-2 hover:underline font-bold text-sm uppercase">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
              Indietro
            </button>
            <h1 className="text-2xl md:text-3xl font-black text-blue-900 uppercase leading-tight">{manifest.nome}</h1>
            <p className="text-gray-500 text-sm font-medium">{manifest.luogo}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button 
              onClick={() => handlePrint('STATINO')} 
              className="bg-blue-600 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition shadow-md text-sm font-bold uppercase"
              title="Genera PDF Statino"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 00-2 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              PDF Statino
            </button>
            <button 
              onClick={() => handlePrint('CONVOCAZIONE')} 
              className="bg-indigo-600 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 transition shadow-md text-sm font-bold uppercase"
              title="Genera PDF Convocazione"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              PDF Convocazione
            </button>
          </div>
        </div>

        <div className="flex border-b border-gray-200 overflow-x-auto scrollbar-hide -mx-4 px-4">
          {manifest.giornate.map(g => (
            <Link 
              key={g.id}
              to={`/manifestazione/${manifest.id}/giornata/${g.id}`}
              className={`px-6 py-4 font-black whitespace-nowrap transition-all border-b-4 text-xs uppercase tracking-widest ${activeGiornata.id === g.id ? 'border-blue-600 text-blue-700 bg-blue-50' : 'border-transparent text-gray-400 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              {g.data}
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow border border-gray-200">
           <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl">
             <h2 className="font-black text-xs uppercase tracking-widest flex items-center gap-2 text-blue-900">
               <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold">1</span>
               Selezione Disponibilità ({availableSubset.length})
             </h2>
             <button 
               onClick={() => setShowAvailability(!showAvailability)} 
               className="text-blue-600 text-xs font-black uppercase tracking-widest hover:underline px-3 py-1 bg-blue-50 rounded-lg"
             >
               {showAvailability ? 'Chiudi' : 'Modifica'}
             </button>
           </div>
           
           {showAvailability && (
             <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 bg-white animate-in">
               {cronoList.map(c => (
                 <label key={c.id} className={`flex items-center gap-2 p-3 rounded-xl cursor-pointer border transition-all ${activeGiornata.disponibiliIds.includes(c.id) ? 'bg-blue-50 border-blue-200 shadow-sm' : 'hover:bg-gray-50 border-transparent'}`}>
                   <input 
                     type="checkbox" 
                     checked={activeGiornata.disponibiliIds.includes(c.id)} 
                     onChange={() => toggleAvailability(c.id)}
                     className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                   />
                   <span className="text-[11px] font-bold uppercase truncate text-gray-700">{c.nome}</span>
                 </label>
               ))}
             </div>
           )}
        </div>

        <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-200 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
            <div className="flex items-center gap-4">
              <label className="text-xs font-black uppercase tracking-widest text-blue-900">Corsie:</label>
              <select value={numCorsie} onChange={e => setNumCorsie(Number(e.target.value))} className="border-none bg-white font-bold text-sm rounded-lg p-2 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none">
                {[5,6,7,8,9,10].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <button 
              onClick={handleSuggest}
              disabled={isSuggesting}
              className="bg-blue-900 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl hover:bg-black disabled:opacity-50 transition transform active:scale-95 flex items-center justify-center gap-2"
            >
              {isSuggesting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Analisi...
                </>
              ) : (
                <>
                  <span className="text-base">🤖</span>
                  Suggerisci Squadra
                </>
              )}
            </button>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-black text-gray-400 border-b-2 border-gray-100 pb-2 uppercase text-[10px] tracking-widest">Direzione & Specialisti</h3>
              <div className="space-y-3">
                <RoleSelect 
                  label="DSC" 
                  currentId={activeGiornata.team.dscId} 
                  cronoList={availableSubset.filter(c => c.qualifiche?.includes(Role.DSC))} 
                  onSelect={(id) => updateMember(Role.DSC, '', id)} 
                />
                <RoleSelect 
                  label="Spec. 1" 
                  currentId={activeGiornata.team.specialistaIds[0]} 
                  cronoList={availableSubset.filter(c => c.qualifiche?.includes(Role.SPECIALISTA))} 
                  onSelect={(id) => updateMember(Role.SPECIALISTA, 0, id)} 
                />
                <RoleSelect 
                  label="Spec. 2" 
                  currentId={activeGiornata.team.specialistaIds[1]} 
                  cronoList={availableSubset.filter(c => c.qualifiche?.includes(Role.SPECIALISTA))} 
                  onSelect={(id) => updateMember(Role.SPECIALISTA, 1, id)} 
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-black text-gray-400 border-b-2 border-gray-100 pb-2 uppercase text-[10px] tracking-widest">Corsie</h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                {[...Array(numCorsie)].map((_, i) => (
                  <RoleSelect 
                    key={i}
                    label={`Corsia ${i + 1}`} 
                    currentId={activeGiornata.team.corsiaIds[i]} 
                    cronoList={availableSubset.filter(c => c.qualifiche?.includes(Role.CORSIA))} 
                    onSelect={(id) => updateMember(Role.CORSIA, i, id)} 
                  />
                ))}
              </div>
            </div>
          </div>
          
          {availableSubset.length === 0 && (
            <div className="text-center py-6 text-orange-700 bg-orange-50 rounded-2xl border-2 border-dashed border-orange-200 text-xs font-bold uppercase tracking-widest">
              Nessun cronometrista selezionato per oggi.
            </div>
          )}
        </div>
        
        <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
          Nota: Quando si apre la finestra di stampa, seleziona "Salva come PDF" come destinazione.
        </p>
      </div>
    </div>
  );
};

const RoleSelect: React.FC<{ 
  label: string, 
  currentId?: string, 
  cronoList: Cronometrista[], 
  onSelect: (id: string) => void 
}> = ({ label, currentId, cronoList, onSelect }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 group">
      <div className="sm:w-20 shrink-0 text-[10px] font-black text-gray-400 uppercase tracking-tighter group-hover:text-blue-500 transition-colors">{label}</div>
      <select 
        value={currentId || ''} 
        onChange={e => onSelect(e.target.value)}
        className="flex-1 border-2 border-gray-100 p-3 rounded-xl text-xs font-bold bg-white focus:bg-white focus:border-blue-300 transition-all outline-none shadow-sm uppercase tracking-wider"
      >
        <option value="">SELEZIONA...</option>
        {cronoList.map(c => (
          <option key={c.id} value={c.id}>{c.nome} ({c.serviziSvolti} serv.)</option>
        ))}
      </select>
    </div>
  );
};

export default App;
