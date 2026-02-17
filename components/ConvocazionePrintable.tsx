
import React from 'react';
import { Manifestazione, Giornata, Cronometrista } from '../types';

interface Props {
  manifestazione: Manifestazione;
  giornata: Giornata;
  allCrono: Cronometrista[];
}

const ConvocazionePrintable: React.FC<Props> = ({ manifestazione, giornata, allCrono }) => {
  const getCrono = (id?: string) => allCrono.find(x => x.id === id);
  const getName = (id?: string) => {
    if (!id) return '---';
    const c = getCrono(id);
    return c ? c.nome : (id.startsWith('ext-') ? id.replace('ext-', '') : id);
  };

  return (
    <div className="print-only-convocazione print-container bg-white text-black font-serif">
      <div className="text-center border-b-2 border-black pb-4 mb-8">
        <h1 className="text-2xl font-black uppercase tracking-tighter">Associazione Cronometristi</h1>
        <p className="text-xs italic uppercase font-bold text-gray-600">Federazione Italiana Cronometristi</p>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-black underline uppercase">OGGETTO: Convocazione Ufficiale Servizio</h2>
            <p className="text-xs font-bold uppercase">Data Emissione: {new Date().toLocaleDateString()}</p>
        </div>
        
        <p className="mb-4 text-sm">Gentile Cronometrista, si comunica la composizione della squadra designata per lo svolgimento del servizio cronometraggio alla seguente manifestazione:</p>
        
        <div className="pl-6 border-l-4 border-blue-900 bg-gray-50 p-4 rounded-r-lg space-y-1">
          <p className="text-base uppercase"><strong>Manifestazione:</strong> <span className="font-black">{manifestazione.nome}</span></p>
          <p className="text-sm"><strong>Piscina:</strong> {manifestazione.luogo}</p>
          <div className="flex gap-10">
            <p className="text-sm"><strong>Giorno:</strong> <span className="font-bold underline">{giornata.data}</span></p>
            <p className="text-sm"><strong>Ritrovo:</strong> ore <span className="font-bold underline">{giornata.ritrovoOre}</span></p>
          </div>
        </div>
      </div>

      <div className="space-y-8 mb-10">
        <div className="bg-gray-100 p-2">
           <h3 className="font-black border-b border-black mb-2 uppercase text-xs tracking-widest">Organigramma di Servizio</h3>
        </div>

        <div className="grid grid-cols-2 gap-8">
            <div className="space-y-6">
                <div>
                    <h4 className="font-bold text-[10px] uppercase text-gray-500 mb-1">Direttore del Servizio (DSC)</h4>
                    <p className="pl-2 font-black text-sm uppercase">{getName(giornata.team.dscId)}</p>
                </div>

                <div>
                    <h4 className="font-bold text-[10px] uppercase text-gray-500 mb-1">Specialisti Cronometristi</h4>
                    <ul className="pl-2 space-y-1">
                        {giornata.team.specialistaIds.filter(id => id).map((id, i) => (
                        <li key={i} className="font-black text-sm uppercase">• {getName(id)}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div>
                <h4 className="font-bold text-[10px] uppercase text-gray-500 mb-2">Cronometristi in Corsia</h4>
                <div className="space-y-1 text-xs uppercase">
                    {giornata.team.corsiaIds.filter(id => id).map((id, i) => (
                    <div key={i} className="flex justify-between border-b border-gray-200 py-1 font-medium">
                        <span className="text-gray-400">Corsia {i + 1}:</span>
                        <span className="font-black">{getName(id)}</span>
                    </div>
                    ))}
                </div>
            </div>
        </div>

        {giornata.team.riservaId && (
          <div className="border-t border-gray-100 pt-2">
            <h4 className="font-bold text-[10px] uppercase text-gray-400">Riserva Designata</h4>
            <p className="font-black text-sm uppercase italic text-gray-700">{getName(giornata.team.riservaId)}</p>
          </div>
        )}
      </div>

      <div className="bg-blue-50 p-6 border-l-4 border-blue-900 text-xs leading-relaxed mb-12">
        <p className="font-black uppercase mb-2 text-blue-900">Note Importanti per i Convocati:</p>
        <ul className="list-disc list-inside space-y-1">
            <li>Confermare la disponibilità tramite i canali ufficiali entro 24h.</li>
            <li>Presentarsi in piscina puntuali per il montaggio dell'attrezzatura.</li>
            <li>È obbligatorio l'uso della divisa federale completa.</li>
            <li>In caso di ritardo o assenza improvvisa, contattare il DSC al recapito d'urgenza.</li>
        </ul>
      </div>

      <div className="flex justify-between pt-10">
        <div className="text-center w-48 italic text-[10px]">
            Stampato digitalmente da CronoSwim Manager
        </div>
        <div className="text-center w-64 border-t border-black pt-2">
          <p className="text-[10px] font-black uppercase">La Segreteria Tecnica</p>
          <p className="text-[8px] uppercase text-gray-400 mt-1">Settore Cronometraggio Nuoto</p>
        </div>
      </div>
    </div>
  );
};

export default ConvocazionePrintable;
