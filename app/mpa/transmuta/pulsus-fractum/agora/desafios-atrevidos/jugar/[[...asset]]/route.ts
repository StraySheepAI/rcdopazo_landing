import { NextRequest, NextResponse } from 'next/server';
import { hasRetoAccess, retoCookie, retoPath } from '../../acceso';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const assets = /^(?:index\.html|en\.html|(?:mpa|egosum|rd)\.png|avatars\/(?:atrevia|stray|bola|dima|olas|tufito)\.png|audio\/(?:tick|move|help|launch|finish|review)\.wav)$/;
const sheets: Record<string,string> = {
  'guias/01-despeja.pdf': 'hoja-1',
  'guias/02-prueba-de-coherencia.pdf': 'hoja-2',
  'guias/03-dale-lugar-a-la-practica.pdf': 'hoja-3',
};

// Keep the multiplayer view next to the same-origin gateway. Netlify still
// supplies the original game and assets; progress stays in the private store.
const partyBoard = String.raw`
function partyMarkers(level, pointFor, compact) {
  const days = new Map();
  for (const player of remoteGroup.others) {
    if (levelOf(player.day) !== level) continue;
    const here = days.get(player.day) || [];
    here.push(player);
    days.set(player.day, here);
  }
  let output = '';
  for (const [day, party] of days) {
    const point = pointFor(day);
    if (!point) continue;
    const [x, y] = point, m = party[0], left = x - (compact ? 21 : 30);
    const at = y - (compact ? 22 : 27);
    const caption = party.length === 1
      ? m.name.slice(0,10)
      : '+' + party.length;
    const label = party.map(p=>p.name).join(', ');
    output += '<g pointer-events="none" data-party-size="'+party.length+'" data-party-day="'+day+'"><title>'+safeText(label)+'</title>'
      +sprite(m.avatar,left-12,at-15,24,30)
      +'<rect x="'+(left-16)+'" y="'+(at-21)+'" width="32" height="13" rx="5" fill="#35203e" stroke="#c1a66b"/>'
      +'<text x="'+left+'" y="'+(at-12)+'" text-anchor="middle" fill="#fff1dd" font-size="8.5" font-weight="750">'
      +safeText(caption)+'</text></g>';
  }
  return output;
}
let groupPollBusy = false, groupPollAt = 0;
async function pollSharedGroup(force = false) {
  const isChest = $('blackDialog').open;
  if (document.hidden || groupPollBusy || (!force && Date.now() - groupPollAt < (isChest ? 6000 : 25000))) return;
  groupPollBusy = true;
  groupPollAt = Date.now();
  const day = isChest ? Number(($('blackMeta').textContent.match(/\d+$/)||[])[0]) : 0;
  try {
    await readGroup(!isChest);
    if (isChest && $('blackDialog').open && blackDays.includes(day)) assistBlack(day,word(blackES[day],blackEN[day]));
  } finally { groupPollBusy = false; }
}
`;
function gameForGroup(html: string) {
  const tower = /^  for\(const \[i,o\] of remoteGroup\.others\.entries\(\)\)\{[^\n]*\}$/m;
  const board = /^const fellow=remoteGroup\.others[^\n]+?(?=if\(s\.day>=offset\+4\)\{const \[x,y\]=route\[3\];)/m;
  const timer = /^setInterval\(\(\)=>\{if\(!document\.hidden\)\{const chestOpen=[^\n]*\},40000\);$/m;
  const status = /^ state\.textContent=remoteGroup\.issue\?[^\n]*;$/m;
  const start = 'const selectedPartners={};let posted=';
  const roster = 'for(const p of remoteGroup.others){const li=document.createElement';
  if (![tower,board,timer,status].every(pattern=>pattern.test(html)) || !html.includes(start) || !html.includes(roster)) {
    return html;
  }
  return html
    .replace(start, partyBoard + '\n' + start)
    .replace(tower, "  drawn+=partyMarkers(f,d=>positions[d-off]?iso(positions[d-off][0]+.43,positions[d-off][1]+.43,0):null,true);")
    .replace(board, "out+=partyMarkers(level,d=>route[d-offset],false);")
    .replace(status, ` state.textContent=remoteGroup.issue?word('Sin conexión con el grupo. Tu ficha se guarda en este navegador y vuelve a intentar conectar.','Group connection unavailable. Your token stays in this browser while we retry.'):!s.name?word('Elegí tu ficha y apodo para unirte al grupo.','Choose your token and nickname to join.'):!remoteGroup.me?word('Conectando tu ficha al tablero compartido…','Connecting your token to the shared board…'):word('Tablero compartido · ','Shared board · ')+(remoteGroup.others.length+1)+word(' jugadores',' players');`)
    .replace(roster, "for(const p of [...(remoteGroup.me?[remoteGroup.me]:[]),...remoteGroup.others].sort((a,b)=>(a.id===remoteGroup.me?.id?-1:b.id===remoteGroup.me?.id?1:a.day-b.day||a.name.localeCompare(b.name)))){const li=document.createElement")
    .replace("b.textContent=p.name+' · '+(p.day?", "b.textContent=p.name+(p.id===remoteGroup.me?.id?word(' (vos)',' (you)'):'')+' · '+(p.day?")
    .replace(timer, "setInterval(()=>void pollSharedGroup(),5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)void pollSharedGroup(true)});")
    .replace('</head>', '<style>#groupRoster{max-height:15rem;overflow:auto;overscroll-behavior:contain}#groupRoster button{text-align:left}#groupState{line-height:1.35}</style></head>');
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ asset?: string[] }> }) {
  const parts = (await params).asset ?? [];
  const en = req.nextUrl.searchParams.get('lang') === 'en' || parts[0] === 'en.html';
  if (!hasRetoAccess(req.cookies.get(retoCookie)?.value)) return NextResponse.redirect(new URL(retoPath + (en ? '?lang=en' : ''), req.nextUrl), {headers:noStore});
  const key = parts.join('/') || (en ? 'en.html' : 'index.html');
  if (sheets[key]) return NextResponse.redirect(new URL(retoPath + '/material/' + sheets[key], req.nextUrl), {headers:noStore});
  if (!assets.test(key)) return new NextResponse(null,{status:404,headers:noStore});
  const origin = process.env.MPA_RETO_NETLIFY_ORIGIN;
  const secret = process.env.MPA_GAME_ORIGIN_SECRET;
  if (!origin || !/^https:\/\/[a-z0-9-]+\.netlify\.app$/.test(origin) || !secret) return NextResponse.redirect(new URL(retoPath + '?juego=preparando' +(en?'&lang=en':''), req.nextUrl), {headers:noStore});
  let upstream: Response;
  try {
    upstream = await fetch(origin + '/' + key, {
      headers: { 'x-mpa-game-origin':secret },
      redirect:'error', cache:'no-store', signal: AbortSignal.timeout(12000),
    });
  } catch {
    return new NextResponse(en?'Game temporarily unavailable.':'El juego no está disponible en este momento.',{status:503,headers:noStore});
  }
  if (!upstream.ok) return new NextResponse(null,{status:503,headers:noStore});
  const headers = new Headers(noStore);
  if (key.endsWith('.html')) {
    headers.set('Content-Type','text/html; charset=utf-8');
    headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'");
    return new NextResponse(gameForGroup(await upstream.text()).replace(/(<head[^>]*>)/i, '$1<base href="'+retoPath+'/jugar/">'), {headers});
  }
  headers.set('Content-Type', key.endsWith('.wav')?'audio/wav':'image/png');
  return new NextResponse(upstream.body,{headers});
}
