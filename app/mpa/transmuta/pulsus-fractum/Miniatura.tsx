import Image from 'next/image';

type Kind = 'escena' | 'dialogo' | 'radar' | 'lentes' | 'platos' | 'libro' | 'oraculo' | 'recorrido' | 'cartelera' | 'custos' | 'reconfigura' | 'arquitectos';
const medallions = {
  custos: '/simbolos-casas/custos-medallon-v2.png',
  reconfigura: '/simbolos-casas/reconfiguradores-medallon-v2.png',
  arquitectos: '/simbolos-casas/architectus-medallon-v2.png',
};
export function Miniatura({ kind }: { kind: Kind }) {
  if (kind === 'custos' || kind === 'reconfigura' || kind === 'arquitectos') return (
    <span className="pulsus-experience-thumb" aria-hidden="true"><Image src={medallions[kind]} width={64} height={64} alt="" unoptimized /></span>
  );
  return <span className="pulsus-experience-thumb" aria-hidden="true">
    <svg viewBox="0 0 94 73" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      {kind === 'escena' && <><circle cx="31" cy="27" r="11" /><circle cx="63" cy="27" r="11" /><path d="M37 37l7 10m13-10l-7 10" /><circle className="pulsus-thumb-accent" cx="47" cy="53" r="9" /><path d="M28 27h6m-3-3v6m29-3h6m-22 26h6" /></>}
      {kind === 'dialogo' && <><path d="M18 20h37v21H35l-9 7v-7h-8zm20 25h21V30h17v23h-8v7l-10-7H38z" /><path className="pulsus-thumb-accent" d="M26 28h19m-19 6h14m25 4h4m-4 6h4" /></>}
      {kind === 'radar' && <><circle cx="47" cy="36" r="24" /><circle cx="47" cy="36" r="17" /><circle cx="47" cy="36" r="9" /><path d="M23 36h48M47 12v48" opacity=".42" /><path className="pulsus-thumb-accent" d="M47 36l17-17" /><circle className="pulsus-thumb-accent" cx="59" cy="24" r="3.3" /><circle cx="36" cy="45" r="2.3" /></>}
      {kind === 'lentes' && <><path d="M19 47c8-33 48-40 56 0M20 50h54" /><circle cx="20" cy="47" r="4" /><circle cx="27" cy="33" r="4" /><circle cx="36" cy="24" r="4" /><circle className="pulsus-thumb-accent" cx="47" cy="21" r="4" /><circle cx="58" cy="24" r="4" /><circle cx="67" cy="33" r="4" /><circle cx="74" cy="47" r="4" /></>}
      {kind === 'platos' && <><ellipse cx="47" cy="22" rx="21" ry="7" /><path d="M27 24c4 9 37 9 40 0M24 36c7 8 39 8 46 0m-49 12c9 11 43 11 52 0" /><path className="pulsus-thumb-accent" d="M45 20l2-3 2 3-2 3z" /></>}
      {kind === 'libro' && <><path d="M47 22c-8-6-17-7-27-3v31c10-4 19-2 27 4 8-6 17-8 27-4V19c-10-4-19-3-27 3zm0 0v32m-21-27c5-2 11-1 15 2m-15 6c5-2 11-1 15 2m12-8c4-3 10-4 15-2m-15 10c4-3 10-4 15-2" /></>}
      {kind === 'oraculo' && <><path d="M20 36c14-17 40-17 54 0-14 17-40 17-54 0z" /><circle cx="47" cy="36" r="10" /><circle className="pulsus-thumb-accent" cx="47" cy="36" r="3" /><path d="M47 16v-5m0 51v-5" /></>}
      {kind === 'recorrido' && <><path d="M22 53C25 23 62 58 65 24" strokeDasharray="3 4" /><circle cx="22" cy="53" r="4" /><circle cx="43" cy="40" r="5" /><path className="pulsus-thumb-accent" d="M65 14l2.5 6 6.5 1-5 4 1.5 6-5.5-3.3-5.5 3.3 1.5-6-5-4 6.5-1z" /></>}
      {kind === 'cartelera' && <><rect x="24" y="17" width="46" height="40" rx="3" /><path d="M30 27h34M31 36h16m-16 7h27m-27 7h21" /><circle className="pulsus-thumb-accent" cx="59" cy="36" r="3" /></>}
    </svg>
  </span>;
}
