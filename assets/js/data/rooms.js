/** Room catalogue used by the availability form. Rates are per room per night, in INR. */

export const ROOMS = Object.freeze({
  'garden-cottage':  { name: 'Garden Cottage',          rate: 5400 },
  'sea-view':        { name: 'Sea View Deluxe',         rate: 7900 },
  'heritage-suite':  { name: 'Konkani Heritage Suite',  rate: 11500 },
  'backwater-villa': { name: 'Backwater Stilt Villa',   rate: 14200 },
  'pool-villa':      { name: 'Private Pool Villa',      rate: 16800 },
  'beach-house':     { name: 'Beach House (3BHK)',      rate: 21000 }
});

export const DEFAULT_ROOM = 'sea-view';
export const TAX_RATE = 0.12;
export const GUESTS_PER_ROOM = 3;
