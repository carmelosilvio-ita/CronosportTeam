
import React from 'react';
import { Manifestazione, Giornata, Cronometrista } from '../types';

interface Props {
  manifestazione: Manifestazione;
  giornata: Giornata;
  allCrono: Cronometrista[];
}

const StatinoPrintable: React.FC<Props> = ({ manifestazione, giornata, allCrono }) => {
  const getCronoName = (id?: string) => {
    if (!id) return '___________________________';
    const c = allCrono.find(x => x.id === id);
    return c ? c.nome : (id.startsWith('ext-') ? id.replace('ext-', '') : id);
  };

  const TableBlock = ({ title }: { title: string }) => (
    <div className="border-2 border-black p-4 text-[10px] flex flex-col bg-white" style={{ width: '135mm', height: '200mm' }}>
      <div className="text-center mb-2">
        <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Federazione Italiana Cronometristi</h2>
        <h3 className="text-xs font-semibold mt-1 uppercase">Associazione Cronometristi</h3>
      </div>

      <div className="bg-gray-100 border border-black p-2 mb-4 text-center">
        <h1 className="text-base font-black uppercase">{title}</h1>
      </div>
      
      <div className="mb-4 space-y-1 text-[9px] uppercase font-bold">
        <p><strong>Manifestazione:</strong> {manifestazione.nome}</p>
        <p><strong>Luogo:</strong> {manifestazione.luogo}</p>
        <div className="flex justify-between">
          <p><strong>Data:</strong> {giornata.data}</p>
          <p><strong>Ritrovo:</strong> ore {giornata.ritrovoOre}</p>
        </div>
      </div>

      <div className="border-2 border-black p-2 mb-4">
        <p className="text-[9px] uppercase font-black mb-1">Direttore del Servizio (D.S.C.):</p>
        <p className="text-xs font-black border-b border-dotted border-black">{getCronoName(giornata.team.dscId)}</p>
      </div>

      <div className="mb-4">
        <table className="w-full border-collapse border border-black text-[9px]">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-black p-1 text-left uppercase">Incarico Specialista</th>
              <th className="border border-black p-1 text-left uppercase">Nominativo</th>
            </tr>
          </thead>
          <tbody>
            {giornata.team.specialistaIds.map((id, i) => (
              <tr key={`spec-${i}`}>
                <td className="border border-black p-1 font-bold">Specialista {i + 1}</td>
                <td className="border border-black p-1 uppercase font-semibold">{getCronoName(id)}</td>
              </tr>
            ))}
            {[...Array(Math.max(0, 2 - giornata.team.specialistaIds.length))].map((_, i) => (
               <tr key={`empty-spec-${i}`}>
                  <td className="border border-black p-1 h-6 font-bold">Specialista {giornata.team.specialistaIds.length + i + 1}</td>
                  <td className="border border-black p-1 h-6"></td>
               </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mb-4 flex-1">
        <table className="w-full border-collapse border border-black text-[9px]">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-black p-1 text-center w-8">Corsia</th>
              <th className="border border-black p-1 text-left uppercase">Cronometrista Convocato</th>
              <th className="border border-black p-1 text-left uppercase w-20">Firma Presenza</th>
            </tr>
          </thead>
          <tbody>
            {giornata.team.corsiaIds.map((id, i) => (
              <tr key={`corsia-${i}`}>
                <td className="border border-black p-1 text-center font-black">{i + 1}</td>
                <td className="border border-black p-1 uppercase font-semibold">{getCronoName(id)}</td>
                <td className="border border-black p-1"></td>
              </tr>
            ))}
            {giornata.team.riservaId && (
              <tr>
                <td className="border border-black p-1 text-center font-black italic">R</td>
                <td className="border border-black p-1 italic uppercase font-semibold">{getCronoName(giornata.team.riservaId)} (Riserva)</td>
                <td className="border border-black p-1"></td>
              </tr>
            )}
             {[...Array(Math.max(0, 8 - giornata.team.corsiaIds.length))].map((_, i) => (
               <tr key={`empty-corsia-${i}`}>
                  <td className="border border-black p-1 h-6 text-center text-gray-400">{giornata.team.corsiaIds.length + i + 1}</td>
                  <td className="border border-black p-1 h-6"></td>
                  <td className="border border-black p-1 h-6"></td>
               </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="border border-black p-2 space-y-2">
          <p className="font-black border-b border-black text-[8px] uppercase">Sessione Mattina</p>
          <div className="flex justify-between text-[8px] uppercase"><span>Inizio Gare:</span> <span className="font-mono">{giornata.inizioMattina || '__:__'}</span></div>
          <div className="flex justify-between text-[8px] uppercase"><span>Fine Gare:</span> <span className="font-mono">__:__</span></div>
        </div>
        <div className="border border-black p-2 space-y-2">
          <p className="font-black border-b border-black text-[8px] uppercase">Sessione Pomeriggio</p>
          <div className="flex justify-between text-[8px] uppercase"><span>Inizio Gare:</span> <span className="font-mono">{giornata.inizioPomeriggio || '__:__'}</span></div>
          <div className="flex justify-between text-[8px] uppercase"><span>Fine Gare:</span> <span className="font-mono">__:__</span></div>
        </div>
      </div>

      <div className="mt-auto pt-4 flex justify-between items-end">
        <div className="text-center w-40">
          <div className="border-t border-black pt-1 uppercase text-[7px] font-bold">Il Giudice Arbitro</div>
        </div>
        <div className="text-center w-40">
          <div className="border-t border-black pt-1 uppercase text-[7px] font-bold">Il Direttore del Servizio</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="print-only landscape-pdf">
      <div className="flex justify-center gap-4 w-full">
        <TableBlock title="Statino D.S.C." />
        <div className="border-l border-dashed border-gray-400 mx-1"></div>
        <TableBlock title="Copia Direzione" />
      </div>
    </div>
  );
};

export default StatinoPrintable;
