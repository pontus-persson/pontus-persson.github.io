// Map signs for the points of interest: a round badge with a pictogram.
// The shapes use a 24 x 24 box with the origin at the centre.

const badge = '<circle r="11" class="badge"/>';

export const pictograms = {
  // Viewpoint: the classic map sign, a sight cone that opens from one spot.
  viewpoint: `${badge}<path class="pic-f" d="M0 6 L-6.2 -2.8 A7.6 7.6 0 0 1 6.2 -2.8 Z"/>`,
  // Anvil, for a forge.
  anvil: `${badge}<path class="pic-f" d="M-7.5 -4.5 H5 C7 -4.5 8 -3.5 8 -1.5 H3 V0.5 H1.6 L3.2 5 H-3.2 L-1.6 0.5 H-3 V-1.5 C-5.5 -1.5 -7.5 -2.8 -7.5 -4.5 Z"/>`,
  // The kanji for "word", the first character of 言霊 (kotodama).
  // Drawn as strokes, so it looks the same on every system.
  word: `${badge}<path class="pic k" d="M-1.2 -8.6 L1 -7.2 M-6.4 -5.4 H6.4 M-4 -2.6 H4 M-4 0.2 H4 M-4 2.8 V7 M-4 2.8 H4 V7 M-4 6.6 H4"/>`,
  // Cache box with a lid.
  cache: `${badge}<path class="pic" d="M-6 -2 H6 V5 H-6 Z M-6 -2 L-4.5 -5.5 H4.5 L6 -2 M-1.5 0.5 H1.5"/>`,
};

export const poiPictogram = { vantage: 'viewpoint', gcforge: 'anvil', kotodama: 'word' };

// A standalone SVG for use in the page text.
export const sign = (name, cls = 'sym') =>
  `<svg viewBox="-12 -12 24 24" class="${cls}" aria-hidden="true">${pictograms[name]}</svg>`;
