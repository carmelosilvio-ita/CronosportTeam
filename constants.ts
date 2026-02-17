
import { Association, Cronometrista, Role } from './types';

export const ASSOCIAZIONI: Association[] = [
  'RSM', 'Ravenna', 'Pesaro', 'Ancona', 'Bologna', 'Imola', 'Altra Associazione', 'Associazione Principale'
];

export const MOCK_CRONO: Cronometrista[] = [
  { id: '1645', nome: 'BRUSCHI Pier Antonio', associazione: 'Associazione Principale', serviziSvolti: 45, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '9587', nome: 'CAPUTO Pasquale', associazione: 'Associazione Principale', serviziSvolti: 12, qualifiche: [Role.SPECIALISTA, Role.CORSIA] },
  { id: '6688', nome: 'CARACOZZI Vincenzo', associazione: 'Associazione Principale', serviziSvolti: 28, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '10509', nome: 'CERCHI Andrea', associazione: 'Associazione Principale', serviziSvolti: 5, qualifiche: [Role.CORSIA] },
  { id: '10046', nome: 'COCOZZA Flavio', associazione: 'Associazione Principale', serviziSvolti: 8, qualifiche: [Role.CORSIA] },
  { id: '2078', nome: 'COFANO Vito', associazione: 'Associazione Principale', serviziSvolti: 52, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '2144', nome: 'COROCHER Maurizio', associazione: 'Associazione Principale', serviziSvolti: 38, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '5974', nome: 'DEGLI ANGELI Giovannino', associazione: 'Associazione Principale', serviziSvolti: 22, qualifiche: [Role.SPECIALISTA, Role.CORSIA] },
  { id: '9886', nome: 'FABBRI Yuri', associazione: 'Associazione Principale', serviziSvolti: 15, qualifiche: [Role.CORSIA] },
  { id: '9590', nome: 'FABIANI Mattia', associazione: 'Associazione Principale', serviziSvolti: 10, qualifiche: [Role.CORSIA] },
  { id: '10504', nome: 'FELLINE Domenico', associazione: 'Associazione Principale', serviziSvolti: 3, qualifiche: [Role.CORSIA] },
  { id: '9585', nome: 'FINI Lorenzo', associazione: 'Associazione Principale', serviziSvolti: 14, qualifiche: [Role.CORSIA] },
  { id: '8143', nome: 'GAGLIOTTI Luciano', associazione: 'Associazione Principale', serviziSvolti: 25, qualifiche: [Role.SPECIALISTA, Role.CORSIA] },
  { id: '9882', nome: 'GALLO Generoso', associazione: 'Associazione Principale', serviziSvolti: 11, qualifiche: [Role.CORSIA] },
  { id: '9883', nome: 'LAMACCHIA Giuseppe', associazione: 'Associazione Principale', serviziSvolti: 19, qualifiche: [Role.SPECIALISTA, Role.CORSIA] },
  { id: '3306', nome: 'LIVERANI Bruno', associazione: 'Associazione Principale', serviziSvolti: 40, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '9593', nome: 'LOIACONO Michele', associazione: 'Associazione Principale', serviziSvolti: 9, qualifiche: [Role.CORSIA] },
  { id: '10047', nome: 'MANIGLIA Tommaso', associazione: 'Associazione Principale', serviziSvolti: 7, qualifiche: [Role.CORSIA] },
  { id: '3559', nome: 'MATTEUCCI Diego', associazione: 'Associazione Principale', serviziSvolti: 35, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '10045', nome: 'MINELLA Octavio Renato', associazione: 'Associazione Principale', serviziSvolti: 6, qualifiche: [Role.CORSIA] },
  { id: '10506', nome: 'MISSIROLI Francesca', associazione: 'Associazione Principale', serviziSvolti: 4, qualifiche: [Role.CORSIA] },
  { id: '10505', nome: 'MORMILE Carmine', associazione: 'Associazione Principale', serviziSvolti: 2, qualifiche: [Role.CORSIA] },
  { id: '10043', nome: 'MUCCIOLI Massimiliano', associazione: 'Associazione Principale', serviziSvolti: 13, qualifiche: [Role.CORSIA] },
  { id: '4019', nome: 'PARENTE Eugenio', associazione: 'Associazione Principale', serviziSvolti: 32, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '9885', nome: 'PERRONE Lorenzo', associazione: 'Associazione Principale', serviziSvolti: 17, qualifiche: [Role.CORSIA] },
  { id: '9592', nome: 'PERRONE Salvatore', associazione: 'Associazione Principale', serviziSvolti: 14, qualifiche: [Role.CORSIA] },
  { id: '9082', nome: 'PIZZICAROLI Andrea', associazione: 'Associazione Principale', serviziSvolti: 11, qualifiche: [Role.CORSIA] },
  { id: '10507', nome: 'RAUSO Francesco', associazione: 'Associazione Principale', serviziSvolti: 3, qualifiche: [Role.CORSIA] },
  { id: '8510', nome: 'RUOTO Fabio', associazione: 'Associazione Principale', serviziSvolti: 18, qualifiche: [Role.SPECIALISTA, Role.CORSIA] },
  { id: '10048', nome: 'RUOTO Emanuele', associazione: 'Associazione Principale', serviziSvolti: 5, qualifiche: [Role.CORSIA] },
  { id: '6381', nome: 'SILVIO Carmelo', associazione: 'Associazione Principale', serviziSvolti: 27, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '5980', nome: 'TURCI Stefano', associazione: 'Associazione Principale', serviziSvolti: 21, qualifiche: [Role.SPECIALISTA, Role.CORSIA] },
  { id: '6782', nome: 'VALZANIA Andrea', associazione: 'Associazione Principale', serviziSvolti: 24, qualifiche: [Role.DSC, Role.SPECIALISTA, Role.CORSIA] },
  { id: '10508', nome: 'VENTURINI Paola', associazione: 'Associazione Principale', serviziSvolti: 4, qualifiche: [Role.CORSIA] },
  { id: '8509', nome: 'VICENTI Mauro', associazione: 'Associazione Principale', serviziSvolti: 16, qualifiche: [Role.CORSIA] },
];
