export const createSvgImage = (svgString: string) => {
  const img = new Image();
  const encoded = encodeURIComponent(svgString);
  img.src = `data:image/svg+xml;utf8,${encoded}`;
  return img;
};

export const TYPE_COLORS = {
  rock: '#b45309', // amber-700 (earthy orange/brown)
  paper: '#0f766e', // teal-700 (earthy green/blue)
  scissors: '#6d28d9', // violet-700 (deep purple)
};

// SVG Definitions
const rockSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="${TYPE_COLORS.rock}" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 12 4-8h11l4 8-9.5 9.5z"/><path d="M17.5 12 12 21.5"/><path d="m2.5 12 9.5 9.5"/><path d="M6.5 4 12 12l5.5-8"/></svg>`;

const paperSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="${TYPE_COLORS.paper}" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`;

const scissorsSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3" fill="${TYPE_COLORS.scissors}"/><circle cx="6" cy="18" r="3" fill="${TYPE_COLORS.scissors}"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`;

export const SVG_ASSETS = {
  rock: rockSvg,
  paper: paperSvg,
  scissors: scissorsSvg,
};

export const ASSETS = {
  rock: createSvgImage(rockSvg),
  paper: createSvgImage(paperSvg),
  scissors: createSvgImage(scissorsSvg),
};
