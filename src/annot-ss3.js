/* Annotations sur une partition Soundslice — v3
   Les annotations sont accrochées à la musique (mesure, notes, portée) et suivent
   tous les changements de mise en page : zoom, largeur, « Adapté à l'écran »,
   sauts de portée. La mise en page est relevée en touchant chaque mesure
   (Soundslice encadre la mesure touchée et place la tête de lecture sur sa
   première note) et en lisant les lignes de portée dans l'image. */
(function(){
'use strict';
if(window.__ssAnn3){ window.__ssAnn3.toggle(); return; }
var sc=document.querySelector('.scrollland'), cv=document.querySelector('canvas.notecanvas'),
    ml=document.querySelector('.mouseland'), bbg=document.querySelector('.barbg'), ph=document.querySelector('.playhead');
if(!sc||!cv||!ml||!bbg){ alert('Ouvrez une partition Soundslice (avec la notation affichée), puis relancez le favori.'); return; }
var NS='http://www.w3.org/2000/svg', PATH=location.pathname, KEY='ssAnn3:'+PATH, MKEY='ssAnn3Maps:'+PATH;
var COLORS=[['Graphite','#2b2b2b'],['Rouge','#d7263d'],['Bleu','#1f5fd6'],['Vert','#138a4a'],['Jaune','#ffd400']];
var SIZES={pen:[0.14,0.24,0.4], hl:[1.1,1.7,2.6], text:[1.6,2.2,3.0], stamp:[2.0,2.8,3.8]};
/* ---------------- tampons (collections façon forScore) ----------------
   Un tampon = [identifiant, genre]. Genres : dyn (nuance, italique gras), it (italique), serif (gras à empattements),
   g (gras sans empattement), r (normal), ts (chiffrage de mesure « 4/4 »), svg (dessin vectoriel de SV ci-dessous). */
var SV={
 stacc:'<circle cx="12" cy="12" r="2.4" fill="currentColor"/>',
 staccis:'<path d="M12 17L9.6 7h4.8z" fill="currentColor"/>',
 accent:'<path d="M5 7.5L19 12 5 16.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="miter"/>',
 tenuto:'<path d="M5 12h14" stroke="currentColor" stroke-width="2.6"/>',
 marcato:'<path d="M7 18L12 6l5 12" fill="none" stroke="currentColor" stroke-width="2.6"/>',
 plus:'<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2"/>',
 harm:'<circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
 fermata:'<path d="M3.5 16a8.5 8.5 0 0 1 17 0" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="14.5" r="1.7" fill="currentColor"/>',
 upbow:'<path d="M7 5l5 14 5-14" fill="none" stroke="currentColor" stroke-width="1.8"/>',
 downbow:'<path d="M6 19V7h12v12" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 7h12v3.5H6z" fill="currentColor"/>',
 mordent:'<path d="M2 15l3.3-5 3.3 5 3.3-5 3.4 5 3.3-5 3.4 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
 invmord:'<path d="M2 15l3.3-5 3.3 5 3.3-5 3.4 5 3.3-5 3.4 5M12 5v14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
 turn:'<path d="M3 13.5c0-3.5 3.6-4.6 6-2.4l6 4.8c2.4 2.2 6 1.1 6-2.4 0-2.3-2-3.3-3.6-2.5M3 13.5c0 2.3 2 3.3 3.6 2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 arpeg:'<path d="M12 2q3.5 2 0 4t0 4 0 4 0 4 0 4" fill="none" stroke="currentColor" stroke-width="2"/>',
 trem:'<path d="M6 9.5l12-4M6 14l12-4M6 18.5l12-4" stroke="currentColor" stroke-width="2.6"/>',
 breath:'<path d="M11 6.5a2.4 2.4 0 1 1 2.4 2.6c.3 3-1 5.3-3.4 6.6" fill="currentColor" stroke="currentColor" stroke-width="1.2"/>',
 caesura:'<path d="M6.5 19l5-14M12.5 19l5-14" stroke="currentColor" stroke-width="2.4"/>',
 dsharp:'<path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"/>',
 whole:'<ellipse cx="12" cy="12" rx="5.6" ry="3.6" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(-18 12 12)"/>',
 half:'<ellipse cx="10" cy="17.5" rx="4.2" ry="2.8" fill="none" stroke="currentColor" stroke-width="1.8" transform="rotate(-20 10 17.5)"/><path d="M13.8 16.6V3" stroke="currentColor" stroke-width="1.6"/>',
 quarter:'<ellipse cx="10" cy="17.5" rx="4.2" ry="2.8" fill="currentColor" transform="rotate(-20 10 17.5)"/><path d="M13.8 16.6V3" stroke="currentColor" stroke-width="1.6"/>',
 eighth:'<ellipse cx="9" cy="17.5" rx="4.2" ry="2.8" fill="currentColor" transform="rotate(-20 9 17.5)"/><path d="M12.8 16.6V3q1 5 5.5 7.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 wrest:'<path d="M3 9h18" stroke="currentColor" stroke-width="1.4"/><path d="M7 9h10v4H7z" fill="currentColor"/>',
 hrest:'<path d="M3 14h18" stroke="currentColor" stroke-width="1.4"/><path d="M7 10h10v4H7z" fill="currentColor"/>',
 qrest:'<path d="M10 3l4.5 5.2-3.6 4.2 4.3 5c-3-1.2-5.6-.3-3.4 3.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>',
 erest:'<circle cx="9" cy="8.5" r="2.1" fill="currentColor"/><path d="M9 10.2c2.4 1 4.6-.2 6.6-2.6L10.5 20" fill="none" stroke="currentColor" stroke-width="1.8"/>',
 segno:'<path d="M15.5 7.2c-.6-1.6-2-2.4-3.6-2.4-2.2 0-3.7 1.4-3.7 3.2 0 4 7.6 3.2 7.6 7.8 0 1.9-1.6 3.4-3.9 3.4-1.8 0-3.3-1-3.8-2.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M6 19L18 5" stroke="currentColor" stroke-width="1.4"/><circle cx="7.2" cy="11" r="1.4" fill="currentColor"/><circle cx="16.8" cy="13" r="1.4" fill="currentColor"/>',
 coda:'<ellipse cx="12" cy="12" rx="6" ry="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v20M2.5 12h19" stroke="currentColor" stroke-width="1.5"/>',
 lunettes:'<g transform="translate(-3 4) scale(1)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="7" cy="9" r="5"/><circle cx="23" cy="9" r="5"/><path d="M12 8q3-3 6 0M2 7L1 3M28 7l1-4"/></g>',
 eye:'<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
 ear:'<path d="M7.5 9a5 5 0 0 1 10 0c0 3.2-3 4-3 7a3 3 0 0 1-5.5 1.6M10.5 9.5a2 2 0 0 1 4 0c0 1.2-1 1.6-1.6 2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 hand:'<path d="M3 11h11a2 2 0 0 1 0 4H9M14 11V7.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 6-6 6H7c-2 0-4-1.5-4-4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'};
var SVL={stacc:'Staccato',staccis:'Staccatissimo',accent:'Accent',tenuto:'Tenuto',marcato:'Marcato',plus:'Bouché',harm:'Harmonique',fermata:'Point d\'orgue',upbow:'Tiré',downbow:'Poussé',mordent:'Mordant',invmord:'Mordant inférieur',turn:'Gruppetto',arpeg:'Arpège',trem:'Trémolo',breath:'Respiration',caesura:'Césure',dsharp:'Double dièse',whole:'Ronde',half:'Blanche',quarter:'Noire',eighth:'Croche',wrest:'Pause',hrest:'Demi-pause',qrest:'Soupir',erest:'Demi-soupir',segno:'Segno',coda:'Coda',lunettes:'Lunettes (attention)',eye:'Regarder',ear:'Écouter',hand:'Attention'};
function D(a){ return a.map(function(x){ return [x,'dyn']; }); } function Gs(a,k){ return a.map(function(x){ return [x,k||'g']; }); } function S(a){ return a.map(function(x){ return [x,'svg']; }); }
// Icônes Ionicons (https://ionic.io/ionicons), licence MIT
var LU={"pencil":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M364.13 125.25L87 403l-23 45 44.99-23 277.76-277.13-22.62-22.62zM420.69 68.69l-22.62 22.62 22.62 22.63 22.62-22.63a16 16 0 000-22.62h0a16 16 0 00-22.62 0z\"/>","trash":"<path d=\"M112 112l20 320c.95 18.49 14.4 32 32 32h184c17.67 0 30.87-13.51 32-32l20-320\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M80 112h352\"/><path d=\"M192 112V72h0a23.93 23.93 0 0124-24h80a23.93 23.93 0 0124 24h0v40M256 176v224M184 176l8 224M328 176l-8 224\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","folder":"<path d=\"M440 432H72a40 40 0 01-40-40V120a40 40 0 0140-40h75.89a40 40 0 0122.19 6.72l27.84 18.56a40 40 0 0022.19 6.72H440a40 40 0 0140 40v240a40 40 0 01-40 40zM32 192h448\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","paper-plane":"<path d=\"M53.12 199.94l400-151.39a8 8 0 0110.33 10.33l-151.39 400a8 8 0 01-15-.34l-67.4-166.09a16 16 0 00-10.11-10.11L53.46 215a8 8 0 01-.34-15.06zM460 52L227 285\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","document-text":"<path d=\"M416 221.25V416a48 48 0 01-48 48H144a48 48 0 01-48-48V96a48 48 0 0148-48h98.75a32 32 0 0122.62 9.37l141.26 141.26a32 32 0 019.37 22.62z\" fill=\"none\" stroke=\"currentColor\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M256 56v120a32 32 0 0032 32h120M176 288h160M176 368h160\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","bookmark":"<path d=\"M352 48H160a48 48 0 00-48 48v368l144-128 144 128V96a48 48 0 00-48-48z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","attach":"<path d=\"M216.08 192v143.85a40.08 40.08 0 0080.15 0l.13-188.55a67.94 67.94 0 10-135.87 0v189.82a95.51 95.51 0 10191 0V159.74\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","link":"<path d=\"M208 352h-64a96 96 0 010-192h64M304 160h64a96 96 0 010 192h-64M163.29 256h187.42\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"36\"/>","power":"<path d=\"M378 108a191.41 191.41 0 0170 148c0 106-86 192-192 192S64 362 64 256a192 192 0 0169-148M256 64v192\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","keypad":"<circle cx=\"256\" cy=\"448\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"320\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M288 192a32 32 0 11-32-32 32 32 0 0132 32z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"64\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"384\" cy=\"320\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"384\" cy=\"192\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"384\" cy=\"64\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"128\" cy=\"320\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"128\" cy=\"192\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"128\" cy=\"64\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","megaphone":"<path d=\"M407.94 52.22S321.3 160 240 160H80a16 16 0 00-16 16v96a16 16 0 0016 16h160c81.3 0 167.94 108.23 167.94 108.23 6.06 8 24.06 2.52 24.06-9.83V62c0-12.31-17-18.82-24.06-9.78zM64 256s-16-6-16-32 16-32 16-32M448 246s16-4.33 16-22-16-22-16-22M256 160v128M112 160v128\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M144 288v168a8 8 0 008 8h53a16 16 0 0015.29-20.73C211.91 416.39 192 386.08 192 336h16a16 16 0 0016-16v-16a16 16 0 00-16-16h-16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","volume-low":"<path d=\"M189.65 192H120a8 8 0 00-8 8v112a8 8 0 008 8h69.65a16 16 0 0110.14 3.63l91.47 75a8 8 0 0012.74-6.46V119.83a8 8 0 00-12.74-6.44l-91.47 75a16 16 0 01-10.14 3.61zM384 320c9.74-19.41 16-40.81 16-64 0-23.51-6-44.4-16-64\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","volume-high":"<path d=\"M126 192H56a8 8 0 00-8 8v112a8 8 0 008 8h69.65a15.93 15.93 0 0110.14 3.54l91.47 74.89A8 8 0 00240 392V120a8 8 0 00-12.74-6.43l-91.47 74.89A15 15 0 01126 192zM320 320c9.74-19.38 16-40.84 16-64 0-23.48-6-44.42-16-64M368 368c19.48-33.92 32-64.06 32-112s-12-77.74-32-112M416 416c30-46 48-91.43 48-160s-18-113-48-160\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","volume-mute":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M416 432L64 80\"/><path d=\"M224 136.92v33.8a4 4 0 001.17 2.82l24 24a4 4 0 006.83-2.82v-74.15a24.53 24.53 0 00-12.67-21.72 23.91 23.91 0 00-25.55 1.83 8.27 8.27 0 00-.66.51l-31.94 26.15a4 4 0 00-.29 5.92l17.05 17.06a4 4 0 005.37.26zM224 375.08l-78.07-63.92a32 32 0 00-20.28-7.16H64v-96h50.72a4 4 0 002.82-6.83l-24-24a4 4 0 00-2.82-1.17H56a24 24 0 00-24 24v112a24 24 0 0024 24h69.76l91.36 74.8a8.27 8.27 0 00.66.51 23.93 23.93 0 0025.85 1.69A24.49 24.49 0 00256 391.45v-50.17a4 4 0 00-1.17-2.82l-24-24a4 4 0 00-6.83 2.82zM125.82 336zM352 256c0-24.56-5.81-47.88-17.75-71.27a16 16 0 00-28.5 14.54C315.34 218.06 320 236.62 320 256q0 4-.31 8.13a8 8 0 002.32 6.25l19.66 19.67a4 4 0 006.75-2A146.89 146.89 0 00352 256zM416 256c0-51.19-13.08-83.89-34.18-120.06a16 16 0 00-27.64 16.12C373.07 184.44 384 211.83 384 256c0 23.83-3.29 42.88-9.37 60.65a8 8 0 001.9 8.26l16.77 16.76a4 4 0 006.52-1.27C410.09 315.88 416 289.91 416 256z\"/><path d=\"M480 256c0-74.26-20.19-121.11-50.51-168.61a16 16 0 10-27 17.22C429.82 147.38 448 189.5 448 256c0 47.45-8.9 82.12-23.59 113a4 4 0 00.77 4.55L443 391.39a4 4 0 006.4-1C470.88 348.22 480 307 480 256z\"/>","mic":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M192 448h128M384 208v32c0 70.4-57.6 128-128 128h0c-70.4 0-128-57.6-128-128v-32M256 368v80\"/><path d=\"M256 64a63.68 63.68 0 00-64 64v111c0 35.2 29 65 64 65s64-29 64-65V128c0-36-28-64-64-64z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","mic-off":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M432 400L96 64\"/><path d=\"M400 240v-31.55c0-8.61-6.62-16-15.23-16.43A16 16 0 00368 208v32a111.58 111.58 0 01-2.45 23.31 4.05 4.05 0 001.07 3.69l21.82 21.81a2 2 0 003.29-.72A143.27 143.27 0 00400 240zM256 352a112.36 112.36 0 01-112-112v-31.55c0-8.61-6.62-16-15.23-16.43A16 16 0 00112 208v32c0 74 56.1 135.12 128 143.11V432h-47.55c-8.61 0-16 6.62-16.43 15.23A16 16 0 00192 464h127.55c8.61 0 16-6.62 16.43-15.23A16 16 0 00320 432h-48v-48.89a143.08 143.08 0 0052-16.22 4 4 0 00.91-6.35L307 342.63a4 4 0 00-4.51-.78A110.78 110.78 0 01256 352zM256 80a47.18 47.18 0 0148 48v74.72a4 4 0 001.17 2.82L332.59 233a2 2 0 003.41-1.42V128.91C336 85 301 48.6 257.14 48a79.66 79.66 0 00-68.47 36.57 4 4 0 00.54 5l19.54 19.54a2 2 0 003.25-.63A47.44 47.44 0 01256 80z\"/><path d=\"M207.27 242.9L179.41 215a2 2 0 00-3.41 1.42V239a80.89 80.89 0 0023.45 56.9 78.55 78.55 0 0077.8 21.19 2 2 0 00.86-3.35l-24.91-24.91a4.08 4.08 0 00-2.42-1.15c-21.65-2.52-39.48-20.44-42.37-42.43a4 4 0 00-1.14-2.35z\"/>","search":"<path d=\"M221.09 64a157.09 157.09 0 10157.09 157.09A157.1 157.1 0 00221.09 64z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M338.29 338.29L448 448\"/>","add-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M256 176v160M336 256H176\"/>","remove-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M336 256H176\"/>","warning":"<path d=\"M85.57 446.25h340.86a32 32 0 0028.17-47.17L284.18 82.58c-12.09-22.44-44.27-22.44-56.36 0L57.4 399.08a32 32 0 0028.17 47.17z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M250.26 195.39l5.74 122 5.73-121.95a5.74 5.74 0 00-5.79-6h0a5.74 5.74 0 00-5.68 5.95z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M256 397.25a20 20 0 1120-20 20 20 0 01-20 20z\"/>","alert-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M250.26 166.05L256 288l5.73-121.95a5.74 5.74 0 00-5.79-6h0a5.74 5.74 0 00-5.68 6z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M256 367.91a20 20 0 1120-20 20 20 0 01-20 20z\"/>","heart":"<path d=\"M352.92 80C288 80 256 144 256 144s-32-64-96.92-64c-52.76 0-94.54 44.14-95.08 96.81-1.1 109.33 86.73 187.08 183 252.42a16 16 0 0018 0c96.26-65.34 184.09-143.09 183-252.42-.54-52.67-42.32-96.81-95.08-96.81z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","star":"<path d=\"M480 208H308L256 48l-52 160H32l140 96-54 160 138-100 138 100-54-160z\" fill=\"none\" stroke=\"currentColor\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","flag":"<path d=\"M80 464V68.14a8 8 0 014-6.9C91.81 56.66 112.92 48 160 48c64 0 145 48 192 48a199.53 199.53 0 0077.23-15.77 2 2 0 012.77 1.85v219.36a4 4 0 01-2.39 3.65C421.37 308.7 392.33 320 352 320c-48 0-128-32-192-32s-80 16-80 16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","notifications":"<path d=\"M427.68 351.43C402 320 383.87 304 383.87 217.35 383.87 138 343.35 109.73 310 96c-4.43-1.82-8.6-6-9.95-10.55C294.2 65.54 277.8 48 256 48s-38.21 17.55-44 37.47c-1.35 4.6-5.52 8.71-9.95 10.53-33.39 13.75-73.87 41.92-73.87 121.35C128.13 304 110 320 84.32 351.43 73.68 364.45 83 384 101.61 384h308.88c18.51 0 27.77-19.61 17.19-32.57zM320 384v16a64 64 0 01-128 0v-16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","notifications-off":"<path d=\"M128.51 204.59q-.37 6.15-.37 12.76C128.14 304 110 320 84.33 351.43 73.69 364.45 83 384 101.62 384H320M414.5 335.3c-18.48-23.45-30.62-47.05-30.62-118 0-79.3-40.52-107.57-73.88-121.3-4.43-1.82-8.6-6-9.95-10.55C294.21 65.54 277.82 48 256 48s-38.2 17.55-44 37.47c-1.35 4.6-5.52 8.71-10 10.53a149.57 149.57 0 00-18 8.79M320 384v16a64 64 0 01-128 0v-16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M448 448L64 64\"/>","camera":"<path d=\"M350.54 148.68l-26.62-42.06C318.31 100.08 310.62 96 302 96h-92c-8.62 0-16.31 4.08-21.92 10.62l-26.62 42.06C155.85 155.23 148.62 160 140 160H80a32 32 0 00-32 32v192a32 32 0 0032 32h352a32 32 0 0032-32V192a32 32 0 00-32-32h-59c-8.65 0-16.85-4.77-22.46-11.32z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"272\" r=\"80\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M124 158v-22h-24v22\"/>","chatbubble":"<path d=\"M87.49 380c1.19-4.38-1.44-10.47-3.95-14.86a44.86 44.86 0 00-2.54-3.8 199.81 199.81 0 01-33-110C47.65 139.09 140.73 48 255.83 48 356.21 48 440 117.54 459.58 209.85a199 199 0 014.42 41.64c0 112.41-89.49 204.93-204.59 204.93-18.3 0-43-4.6-56.47-8.37s-26.92-8.77-30.39-10.11a31.09 31.09 0 00-11.12-2.07 30.71 30.71 0 00-12.09 2.43l-67.83 24.48a16 16 0 01-4.67 1.22 9.6 9.6 0 01-9.57-9.74 15.85 15.85 0 01.6-3.29z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","chatbubbles":"<path d=\"M431 320.6c-1-3.6 1.2-8.6 3.3-12.2a33.68 33.68 0 012.1-3.1A162 162 0 00464 215c.3-92.2-77.5-167-173.7-167-83.9 0-153.9 57.1-170.3 132.9a160.7 160.7 0 00-3.7 34.2c0 92.3 74.8 169.1 171 169.1 15.3 0 35.9-4.6 47.2-7.7s22.5-7.2 25.4-8.3a26.44 26.44 0 019.3-1.7 26 26 0 0110.1 2l56.7 20.1a13.52 13.52 0 003.9 1 8 8 0 008-8 12.85 12.85 0 00-.5-2.7z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M66.46 232a146.23 146.23 0 006.39 152.67c2.31 3.49 3.61 6.19 3.21 8s-11.93 61.87-11.93 61.87a8 8 0 002.71 7.68A8.17 8.17 0 0072 464a7.26 7.26 0 002.91-.6l56.21-22a15.7 15.7 0 0112 .2c18.94 7.38 39.88 12 60.83 12A159.21 159.21 0 00284 432.11\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","cut":"<circle cx=\"104\" cy=\"152\" r=\"56\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"104\" cy=\"360\" r=\"56\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M157 175l-11 15 37 15s3.46-6.42 7-10z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M154.17 334.43L460 162c-2.5-6.7-28-12-64-4-29.12 6.47-121.16 29.05-159.16 56.05C205.85 236.06 227 272 192 298c-25.61 19-44.43 22.82-44.43 22.82zM344.47 278.24L295 306.67c14.23 6.74 65.54 33.27 117 36.33 14.92.89 30 .39 39-6z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"240\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","sparkles":"<path d=\"M259.92 262.91L216.4 149.77a9 9 0 00-16.8 0l-43.52 113.14a9 9 0 01-5.17 5.17L37.77 311.6a9 9 0 000 16.8l113.14 43.52a9 9 0 015.17 5.17l43.52 113.14a9 9 0 0016.8 0l43.52-113.14a9 9 0 015.17-5.17l113.14-43.52a9 9 0 000-16.8l-113.14-43.52a9 9 0 01-5.17-5.17zM108 68L88 16 68 68 16 88l52 20 20 52 20-52 52-20-52-20zM426.67 117.33L400 48l-26.67 69.33L304 144l69.33 26.67L400 240l26.67-69.33L496 144l-69.33-26.67z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","musical-note":"<path d=\"M240 343.31V424a32.28 32.28 0 01-21.88 30.65l-21.47 7.23c-25.9 8.71-52.65-10.75-52.65-38.32h0A34.29 34.29 0 01167.25 391l50.87-17.12A32.29 32.29 0 00240 343.24V92a16.13 16.13 0 0112.06-15.66L360.49 48.2A6 6 0 01368 54v57.76a16.13 16.13 0 01-12.12 15.67l-91.64 23.13A32.25 32.25 0 00240 181.91v39.39\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","musical-notes":"<path d=\"M192 218v-6c0-14.84 10-27 24.24-30.59l174.59-46.68A20 20 0 01416 154v22\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M416 295.94v80c0 13.91-8.93 25.59-22 30l-22 8c-25.9 8.72-52-10.42-52-38h0a33.37 33.37 0 0123-32l51-18.15c13.07-4.4 22-15.94 22-29.85V58a10 10 0 00-12.6-9.61L204 102a16.48 16.48 0 00-12 16v226c0 13.91-8.93 25.6-22 30l-52 18c-13.88 4.68-22 17.22-22 32h0c0 27.58 26.52 46.55 52 38l22-8c13.07-4.4 22-16.08 22-30v-80\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","stopwatch":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M256 232v-80\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"48\" d=\"M256 88V72M132 132l-12-12\"/><circle cx=\"256\" cy=\"272\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M256 96a176 176 0 10176 176A176 176 0 00256 96z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","timer":"<path d=\"M112.91 128A191.85 191.85 0 0064 254c-1.18 106.35 85.65 193.8 192 194 106.2.2 192-85.83 192-192 0-104.54-83.55-189.61-187.5-192a4.36 4.36 0 00-4.5 4.37V152\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M233.38 278.63l-79-113a8.13 8.13 0 0111.32-11.32l113 79a32.5 32.5 0 01-37.25 53.26 33.21 33.21 0 01-8.07-7.94z\"/>","alarm":"<path d=\"M416.07 272a160 160 0 10-160 160 160 160 0 00160-160zM142.12 91.21A46.67 46.67 0 00112 80l-2.79.08C83.66 81.62 64 104 64.07 131c0 13.21 4.66 19.37 10.88 27.23a4.55 4.55 0 003.24 1.77h.88a3.23 3.23 0 002.54-1.31L142.38 99a5.38 5.38 0 001.55-4 5.26 5.26 0 00-1.81-3.79zM369.88 91.21A46.67 46.67 0 01400 80l2.79.08C428.34 81.62 448 104 447.93 131c0 13.21-4.66 19.37-10.88 27.23a4.55 4.55 0 01-3.24 1.76h-.88a3.23 3.23 0 01-2.54-1.31L369.62 99a5.38 5.38 0 01-1.55-4 5.26 5.26 0 011.81-3.79z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M256.07 160v112h-80M416.07 432l-40-40M96.07 432l40-40\"/>","time":"<path d=\"M256 64C150 64 64 150 64 256s86 192 192 192 192-86 192-192S362 64 256 64z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M256 128v144h96\"/>","hourglass":"<path d=\"M145.61 464h220.78c19.8 0 35.55-16.29 33.42-35.06C386.06 308 304 310 304 256s83.11-51 95.8-172.94c2-18.78-13.61-35.06-33.41-35.06H145.61c-19.8 0-35.37 16.28-33.41 35.06C124.89 205 208 201 208 256s-82.06 52-95.8 172.94c-2.14 18.77 13.61 35.06 33.41 35.06z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M343.3 432H169.13c-15.6 0-20-18-9.06-29.16C186.55 376 240 356.78 240 326V224c0-19.85-38-35-61.51-67.2-3.88-5.31-3.49-12.8 6.37-12.8h142.73c8.41 0 10.23 7.43 6.4 12.75C310.82 189 272 204.05 272 224v102c0 30.53 55.71 47 80.4 76.87 9.95 12.04 6.47 29.13-9.1 29.13z\"/>","pulse":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M48 320h64l64-256 64 384 64-224 32 96h64\"/><circle cx=\"432\" cy=\"320\" r=\"32\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","speedometer":"<path d=\"M326.1 231.9l-47.5 75.5a31 31 0 01-7 7 30.11 30.11 0 01-35-49l75.5-47.5a10.23 10.23 0 0111.7 0 10.06 10.06 0 012.3 14z\"/><path d=\"M256 64C132.3 64 32 164.2 32 287.9a223.18 223.18 0 0056.3 148.5c1.1 1.2 2.1 2.4 3.2 3.5a25.19 25.19 0 0037.1-.1 173.13 173.13 0 01254.8 0 25.19 25.19 0 0037.1.1l3.2-3.5A223.18 223.18 0 00480 287.9C480 164.2 379.7 64 256 64z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M256 128v32M416 288h-32M128 288H96M165.49 197.49l-22.63-22.63M346.51 197.49l22.63-22.63\"/>","locate":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"48\" d=\"M256 96V56M256 456v-40\"/><path d=\"M256 112a144 144 0 10144 144 144 144 0 00-144-144z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"48\" d=\"M416 256h40M56 256h40\"/>","lock-closed":"<path d=\"M336 208v-95a80 80 0 00-160 0v95\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><rect x=\"96\" y=\"208\" width=\"320\" height=\"272\" rx=\"48\" ry=\"48\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","lock-open":"<path d=\"M336 112a80 80 0 00-160 0v96\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><rect x=\"96\" y=\"208\" width=\"320\" height=\"272\" rx=\"48\" ry=\"48\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","pin":"<circle cx=\"256\" cy=\"96\" r=\"64\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M272 164a9 9 0 00-9-9h-14a9 9 0 00-9 9v293.56a32.09 32.09 0 002.49 12.38l10.07 24a3.92 3.92 0 006.88 0l10.07-24a32.09 32.09 0 002.49-12.38z\"/><circle cx=\"280\" cy=\"72\" r=\"24\"/>","location":"<path d=\"M256 48c-79.5 0-144 61.39-144 137 0 87 96 224.87 131.25 272.49a15.77 15.77 0 0025.5 0C304 409.89 400 272.07 400 185c0-75.61-64.5-137-144-137z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"192\" r=\"48\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","flash":"<path d=\"M315.27 33L96 304h128l-31.51 173.23a2.36 2.36 0 002.33 2.77h0a2.36 2.36 0 001.89-.95L416 208H288l31.66-173.25a2.45 2.45 0 00-2.44-2.75h0a2.42 2.42 0 00-1.95 1z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","checkmark-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M352 176L217.6 336 160 272\"/>","close-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M320 320L192 192M192 320l128-128\"/>","help-circle":"<path d=\"M256 80a176 176 0 10176 176A176 176 0 00256 80z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M200 202.29s.84-17.5 19.57-32.57C230.68 160.77 244 158.18 256 158c10.93-.14 20.69 1.67 26.53 4.45 10 4.76 29.47 16.38 29.47 41.09 0 26-17 37.81-36.37 50.8S251 281.43 251 296\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"28\"/><circle cx=\"250\" cy=\"348\" r=\"20\"/>","information-circle":"<path d=\"M248 64C146.39 64 64 146.39 64 248s82.39 184 184 184 184-82.39 184-184S349.61 64 248 64z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M220 220h32v116\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M208 340h88\"/><path d=\"M248 130a26 26 0 1026 26 26 26 0 00-26-26z\"/>","bulb":"<path d=\"M304 384v-24c0-29 31.54-56.43 52-76 28.84-27.57 44-64.61 44-108 0-80-63.73-144-144-144a143.6 143.6 0 00-144 144c0 41.84 15.81 81.39 44 108 20.35 19.21 52 46.7 52 76v24M224 480h64M208 432h96M256 384V256\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M294 240s-21.51 16-38 16-38-16-38-16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","construct":"<path d=\"M436.67 184.11a27.17 27.17 0 01-38.3 0l-22.48-22.49a27.15 27.15 0 010-38.29l50.89-50.89a.85.85 0 00-.26-1.38C393.68 57 351.09 64.15 324.05 91c-25.88 25.69-27.35 64.27-17.87 98a27 27 0 01-7.67 27.14l-173 160.76a40.76 40.76 0 1057.57 57.54l162.15-173.3a27 27 0 0126.77-7.7c33.46 8.94 71.49 7.26 97.07-17.94 27.49-27.08 33.42-74.94 20.1-102.33a.85.85 0 00-1.36-.22z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M224 284c-17.48-17-25.49-24.91-31-30.29a18.24 18.24 0 01-3.33-21.35 20.76 20.76 0 013.5-4.62l15.68-15.29a18.66 18.66 0 015.63-3.87 18.11 18.11 0 0120 3.62c5.45 5.29 15.43 15 33.41 32.52M317.07 291.3c40.95 38.1 90.62 83.27 110 99.41a13.46 13.46 0 01.94 19.92L394.63 444a14 14 0 01-20.29-.76c-16.53-19.18-61.09-67.11-99.27-107\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M17.34 193.5l29.41-28.74a4.71 4.71 0 013.41-1.35 4.85 4.85 0 013.41 1.35h0a9.86 9.86 0 008.19 2.77c3.83-.42 7.92-1.6 10.57-4.12 6-5.8-.94-17.23 4.34-24.54a207 207 0 0119.78-22.6c6-5.88 29.84-28.32 69.9-44.45A107.31 107.31 0 01206.67 64c22.59 0 40 10 46.26 15.67a89.54 89.54 0 0110.28 11.64 78.92 78.92 0 00-9.21-2.77 68.82 68.82 0 00-20-1.26c-13.33 1.09-29.41 7.26-38 14-13.9 11-19.87 25.72-20.81 44.71-.68 14.12 2.72 22.1 36.1 55.49a6.6 6.6 0 01-.34 9.16l-18.22 18a6.88 6.88 0 01-9.54.09c-21.94-21.94-36.65-33.09-45-38.16s-15.07-6.5-18.3-6.85a30.85 30.85 0 00-18.27 3.87 11.39 11.39 0 00-2.64 2 14.14 14.14 0 00.42 20.08l1.71 1.6a4.63 4.63 0 010 6.64L71.73 246.6a4.71 4.71 0 01-3.41 1.4 4.86 4.86 0 01-3.41-1.35l-47.57-46.43a4.88 4.88 0 010-6.72z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","list":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M160 144h288M160 256h288M160 368h288\"/><circle cx=\"80\" cy=\"144\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"80\" cy=\"256\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"80\" cy=\"368\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","shield":"<path d=\"M463.1 112.37C373.68 96.33 336.71 84.45 256 48c-80.71 36.45-117.68 48.33-207.1 64.37C32.7 369.13 240.58 457.79 256 464c15.42-6.21 223.3-94.87 207.1-351.63z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","refresh":"<path d=\"M320 146s24.36-12-64-12a160 160 0 10160 160\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M256 58l80 80-80 80\"/>","water":"<path d=\"M400 320c0 88.37-55.63 144-144 144s-144-55.63-144-144c0-94.83 103.23-222.85 134.89-259.88a12 12 0 0118.23 0C296.77 97.15 400 225.17 400 320z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M344 328a72 72 0 01-72 72\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","person":"<path d=\"M344 144c-3.92 52.87-44 96-88 96s-84.15-43.12-88-96c-4-55 35-96 88-96s92 42 88 96z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M256 304c-87 0-175.3 48-191.64 138.6C62.39 453.52 68.57 464 80 464h352c11.44 0 17.62-10.48 15.65-21.4C431.3 352 343 304 256 304z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","people":"<path d=\"M402 168c-2.93 40.67-33.1 72-66 72s-63.12-31.32-66-72c-3-42.31 26.37-72 66-72s69 30.46 66 72z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M336 304c-65.17 0-127.84 32.37-143.54 95.41-2.08 8.34 3.15 16.59 11.72 16.59h263.65c8.57 0 13.77-8.25 11.72-16.59C463.85 335.36 401.18 304 336 304z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M200 185.94c-2.34 32.48-26.72 58.06-53 58.06s-50.7-25.57-53-58.06C91.61 152.15 115.34 128 147 128s55.39 24.77 53 57.94z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M206 306c-18.05-8.27-37.93-11.45-59-11.45-52 0-102.1 25.85-114.65 76.2-1.65 6.66 2.53 13.25 9.37 13.25H154\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","walk":"<path d=\"M314.21 482.32l-56.77-114.74-44.89-57.39a72.82 72.82 0 01-10.13-37.05V144h15.67a40.22 40.22 0 0140.23 40.22v183.36M127.9 293.05v-74.52S165.16 144 202.42 144M370.1 274.42L304 231M170.53 478.36L224 400\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"258.32\" cy=\"69.48\" r=\"37.26\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","accessibility":"<circle fill=\"none\" stroke=\"currentColor\" stroke-linejoin=\"round\" stroke-width=\"32\" cx=\"256\" cy=\"56\" r=\"40\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M204.23 274.44c2.9-18.06 4.2-35.52-.5-47.59-4-10.38-12.7-16.19-23.2-20.15L88 176.76c-12-4-23.21-10.7-24-23.94-1-17 14-28 29-24 0 0 88 31.14 163 31.14s162-31 162-31c18-5 30 9 30 23.79 0 14.21-11 19.21-24 23.94l-88 31.91c-8 3-21 9-26 18.18-6 10.75-5 29.53-2.1 47.59l5.9 29.63 37.41 163.9c2.8 13.15-6.3 25.44-19.4 27.74S308 489 304.12 476.28l-37.56-115.93q-2.71-8.34-4.8-16.87L256 320l-5.3 21.65q-2.52 10.35-5.8 20.48L208 476.18c-4 12.85-14.5 21.75-27.6 19.46s-22.4-15.59-19.46-27.74l37.39-163.83z\"/>","eye":"<path d=\"M255.66 112c-77.94 0-157.89 45.11-220.83 135.33a16 16 0 00-.27 17.77C82.92 340.8 161.8 400 255.66 400c92.84 0 173.34-59.38 221.79-135.25a16.14 16.14 0 000-17.47C428.89 172.28 347.8 112 255.66 112z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"256\" r=\"80\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","eye-off":"<path d=\"M432 448a15.92 15.92 0 01-11.31-4.69l-352-352a16 16 0 0122.62-22.62l352 352A16 16 0 01432 448zM255.66 384c-41.49 0-81.5-12.28-118.92-36.5-34.07-22-64.74-53.51-88.7-91v-.08c19.94-28.57 41.78-52.73 65.24-72.21a2 2 0 00.14-2.94L93.5 161.38a2 2 0 00-2.71-.12c-24.92 21-48.05 46.76-69.08 76.92a31.92 31.92 0 00-.64 35.54c26.41 41.33 60.4 76.14 98.28 100.65C162 402 207.9 416 255.66 416a239.13 239.13 0 0075.8-12.58 2 2 0 00.77-3.31l-21.58-21.58a4 4 0 00-3.83-1 204.8 204.8 0 01-51.16 6.47zM490.84 238.6c-26.46-40.92-60.79-75.68-99.27-100.53C349 110.55 302 96 255.66 96a227.34 227.34 0 00-74.89 12.83 2 2 0 00-.75 3.31l21.55 21.55a4 4 0 003.88 1 192.82 192.82 0 0150.21-6.69c40.69 0 80.58 12.43 118.55 37 34.71 22.4 65.74 53.88 89.76 91a.13.13 0 010 .16 310.72 310.72 0 01-64.12 72.73 2 2 0 00-.15 2.95l19.9 19.89a2 2 0 002.7.13 343.49 343.49 0 0068.64-78.48 32.2 32.2 0 00-.1-34.78z\"/><path d=\"M256 160a95.88 95.88 0 00-21.37 2.4 2 2 0 00-1 3.38l112.59 112.56a2 2 0 003.38-1A96 96 0 00256 160zM165.78 233.66a2 2 0 00-3.38 1 96 96 0 00115 115 2 2 0 001-3.38z\"/>","glasses":"<path d=\"M224 232a32 32 0 0164 0M448 200h16M64 200H48M64 200c0 96 16 128 80 128s80-32 80-128c0 0-16-16-80-16s-80 16-80 16zM448 200c0 96-16 128-80 128s-80-32-80-128c0 0 16-16 80-16s80 16 80 16z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","ear":"<path d=\"M335.72 330.76C381.73 299.5 416 251.34 416 192a160 160 0 00-320 0v206.57c0 44.26 35.74 81.43 80 81.43h0c44.26 0 66.83-25.94 77.29-40 14.77-19.81 41.71-81.56 82.43-109.24z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M160 304V184c0-48.4 43.2-88 96-88h0c52.8 0 96 39.6 96 88\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M160 239c25-18 79.82-15 79.82-15 26 0 41.17 29.42 26 50.6 0 0-36.86 42.4-41.86 61.4\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","hand-left":"<path d=\"M80 320V144a32 32 0 0132-32h0a32 32 0 0132 32v112M144 256V80a32 32 0 0132-32h0a32 32 0 0132 32v160M272 241V96a32 32 0 0132-32h0a32 32 0 0132 32v224M208 240V48a32 32 0 0132-32h0a32 32 0 0132 32v192\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M80 320c0 117.4 64 176 152 176s123.71-39.6 144-88l52.71-144c6.66-18.05 3.64-34.79-11.87-43.6h0c-15.52-8.82-35.91-4.28-44.31 11.68L336 320\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","hand-right":"<path d=\"M432 320V144a32 32 0 00-32-32h0a32 32 0 00-32 32v112M368 256V80a32 32 0 00-32-32h0a32 32 0 00-32 32v160M240 241V96a32 32 0 00-32-32h0a32 32 0 00-32 32v224M304 240V48a32 32 0 00-32-32h0a32 32 0 00-32 32v192\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M432 320c0 117.4-64 176-152 176s-123.71-39.6-144-88L83.33 264c-6.66-18.05-3.64-34.79 11.87-43.6h0c15.52-8.82 35.91-4.28 44.31 11.68L176 320\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","thumbs-up":"<path d=\"M320 458.16S304 464 256 464s-74-16-96-32H96a64 64 0 01-64-64v-48a64 64 0 0164-64h30a32.34 32.34 0 0027.37-15.4S162 221.81 188 176.78 264 64 272 48c29 0 43 22 34 47.71-10.28 29.39-23.71 54.38-27.46 87.09-.54 4.78 3.14 12 7.95 12L416 205\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M416 271l-80-2c-20-1.84-32-12.4-32-30h0c0-17.6 14-28.84 32-30l80-4c17.6 0 32 16.4 32 34v.17A32 32 0 01416 271zM448 336l-112-2c-18-.84-32-12.41-32-30h0c0-17.61 14-28.86 32-30l112-2a32.1 32.1 0 0132 32h0a32.1 32.1 0 01-32 32zM400 464l-64-3c-21-1.84-32-11.4-32-29h0c0-17.6 14.4-30 32-30l64-2a32.09 32.09 0 0132 32h0a32.09 32.09 0 01-32 32zM432 400l-96-2c-19-.84-32-12.4-32-30h0c0-17.6 13-28.84 32-30l96-2a32.09 32.09 0 0132 32h0a32.09 32.09 0 01-32 32z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","thumbs-down":"<path d=\"M192 53.84S208 48 256 48s74 16 96 32h64a64 64 0 0164 64v48a64 64 0 01-64 64h-30a32.34 32.34 0 00-27.37 15.4S350 290.19 324 335.22 248 448 240 464c-29 0-43-22-34-47.71 10.28-29.39 23.71-54.38 27.46-87.09.54-4.78-3.14-12-8-12L96 307\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M96 241l80 2c20 1.84 32 12.4 32 30h0c0 17.6-14 28.84-32 30l-80 4c-17.6 0-32-16.4-32-34v-.17A32 32 0 0196 241zM64 176l112 2c18 .84 32 12.41 32 30h0c0 17.61-14 28.86-32 30l-112 2a32.1 32.1 0 01-32-32h0a32.1 32.1 0 0132-32zM112 48l64 3c21 1.84 32 11.4 32 29h0c0 17.6-14.4 30-32 30l-64 2a32.09 32.09 0 01-32-32h0a32.09 32.09 0 0132-32zM80 112l96 2c19 .84 32 12.4 32 30h0c0 17.6-13 28.84-32 30l-96 2a32.09 32.09 0 01-32-32h0a32.09 32.09 0 0132-32z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","happy":"<circle cx=\"184\" cy=\"232\" r=\"24\"/><path d=\"M256.05 384c-45.42 0-83.62-29.53-95.71-69.83a8 8 0 017.82-10.17h175.69a8 8 0 017.82 10.17c-11.99 40.3-50.2 69.83-95.62 69.83z\"/><circle cx=\"328\" cy=\"232\" r=\"24\"/><circle cx=\"256\" cy=\"256\" r=\"208\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","sad":"<circle cx=\"184\" cy=\"232\" r=\"24\"/><path d=\"M256 288c45.42 0 83.62 29.53 95.71 69.83a8 8 0 01-7.87 10.17H168.15a8 8 0 01-7.82-10.17C172.32 317.53 210.53 288 256 288z\"/><circle cx=\"328\" cy=\"232\" r=\"24\"/><circle cx=\"256\" cy=\"256\" r=\"208\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","body":"<circle fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\" cx=\"256\" cy=\"56\" r=\"40\"/><path fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M199.3 295.62h0l-30.4 172.2a24 24 0 0019.5 27.8 23.76 23.76 0 0027.6-19.5l21-119.9v.2s5.2-32.5 17.5-32.5h3.1c12.5 0 17.5 32.5 17.5 32.5v-.1l21 119.9a23.92 23.92 0 1047.1-8.4l-30.4-172.2-4.9-29.7c-2.9-18.1-4.2-47.6.5-59.7 4-10.4 14.13-14.2 23.2-14.2H424a24 24 0 000-48H88a24 24 0 000 48h92.5c9.23 0 19.2 3.8 23.2 14.2 4.7 12.1 3.4 41.6.5 59.7z\"/>","school":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M32 192L256 64l224 128-224 128L32 192z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M112 240v128l144 80 144-80V240M480 368V192M256 320v128\"/>","play":"<path d=\"M112 111v290c0 17.44 17 28.52 31 20.16l247.9-148.37c12.12-7.25 12.12-26.33 0-33.58L143 90.84c-14-8.36-31 2.72-31 20.16z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","pause":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M176 96h16v320h-16zM320 96h16v320h-16z\"/>","stop":"<rect x=\"96\" y=\"96\" width=\"320\" height=\"320\" rx=\"24\" ry=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","play-back":"<path d=\"M480 145.52v221c0 13.28-13 21.72-23.63 15.35L267.5 268.8c-9.24-5.53-9.24-20.07 0-25.6l188.87-113C467 123.8 480 132.24 480 145.52zM251.43 145.52v221c0 13.28-13 21.72-23.63 15.35L38.93 268.8c-9.24-5.53-9.24-20.07 0-25.6l188.87-113c10.64-6.4 23.63 2.04 23.63 15.32z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","play-forward":"<path d=\"M32 145.52v221c0 13.28 13 21.72 23.63 15.35l188.87-113c9.24-5.53 9.24-20.07 0-25.6l-188.87-113C45 123.8 32 132.24 32 145.52zM260.57 145.52v221c0 13.28 13 21.72 23.63 15.35l188.87-113c9.24-5.53 9.24-20.07 0-25.6l-188.87-113c-10.64-6.47-23.63 1.97-23.63 15.25z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","play-skip-back":"<path d=\"M400 111v290c0 17.44-17 28.52-31 20.16L121.09 272.79c-12.12-7.25-12.12-26.33 0-33.58L369 90.84c14-8.36 31 2.72 31 20.16z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M112 80v352\"/>","play-skip-forward":"<path d=\"M112 111v290c0 17.44 17 28.52 31 20.16l247.9-148.37c12.12-7.25 12.12-26.33 0-33.58L143 90.84c-14-8.36-31 2.72-31 20.16z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M400 80v352\"/>","shuffle":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M400 304l48 48-48 48M400 112l48 48-48 48M64 352h85.19a80 80 0 0066.56-35.62L256 256\"/><path d=\"M64 160h85.19a80 80 0 0166.56 35.62l80.5 120.76A80 80 0 00362.81 352H416M416 160h-53.19a80 80 0 00-66.56 35.62L288 208\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","repeat":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M320 120l48 48-48 48\"/><path d=\"M352 168H144a80.24 80.24 0 00-80 80v16M192 392l-48-48 48-48\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M160 344h208a80.24 80.24 0 0080-80v-16\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/>","infinite":"<path d=\"M256 256s-48-96-126-96c-54.12 0-98 43-98 96s43.88 96 98 96c37.51 0 71-22.41 94-48M256 256s48 96 126 96c54.12 0 98-43 98-96s-43.88-96-98-96c-37.51 0-71 22.41-94 48\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","play-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M216.32 334.44l114.45-69.14a10.89 10.89 0 000-18.6l-114.45-69.14a10.78 10.78 0 00-16.32 9.31v138.26a10.78 10.78 0 0016.32 9.31z\"/>","pause-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"32\" d=\"M208 192v128M304 192v128\"/>","stop-circle":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><path d=\"M310.4 336H201.6a25.62 25.62 0 01-25.6-25.6V201.6a25.62 25.62 0 0125.6-25.6h108.8a25.62 25.62 0 0125.6 25.6v108.8a25.62 25.62 0 01-25.6 25.6z\"/>","radio-button-on":"<path d=\"M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"256\" r=\"144\"/>","disc":"<circle cx=\"256\" cy=\"256\" r=\"208\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"256\" r=\"96\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/><circle cx=\"256\" cy=\"256\" r=\"32\"/>","headset":"<path d=\"M83 384c-13-33-35-93.37-35-128C48 141.12 149.33 48 256 48s208 93.12 208 208c0 34.63-23 97-35 128\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M108.39 270.13l-13.69 8h0c-30.23 17.7-31.7 72.41-3.38 122.2s75.87 75.81 106.1 58.12h0l13.69-8a16.16 16.16 0 005.78-21.87L130 276a15.74 15.74 0 00-21.61-5.87zM403.61 270.13l13.69 8h0c30.23 17.69 31.74 72.4 3.38 122.19s-75.87 75.81-106.1 58.12h0l-13.69-8a16.16 16.16 0 01-5.78-21.87L382 276a15.74 15.74 0 0121.61-5.87z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>","recording":"<circle cx=\"128\" cy=\"256\" r=\"96\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><circle cx=\"384\" cy=\"256\" r=\"96\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\" d=\"M128 352h256\"/>","videocam":"<path d=\"M374.79 308.78L457.5 367a16 16 0 0022.5-14.62V159.62A16 16 0 00457.5 145l-82.71 58.22A16 16 0 00368 216.3v79.4a16 16 0 006.79 13.08z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"32\"/><path d=\"M268 384H84a52.15 52.15 0 01-52-52V180a52.15 52.15 0 0152-52h184.48A51.68 51.68 0 01320 179.52V332a52.15 52.15 0 01-52 52z\" fill=\"none\" stroke=\"currentColor\" stroke-miterlimit=\"10\" stroke-width=\"32\"/>"};
var LUC={"Symboles":["pencil","trash","folder","paper-plane","document-text","bookmark","attach","link","power","keypad","megaphone","volume-low","volume-high","volume-mute","mic","mic-off","search","add-circle","remove-circle","warning","alert-circle","heart","star","flag","notifications","notifications-off","camera","chatbubble","chatbubbles","cut","sparkles","musical-note","musical-notes","stopwatch","timer","alarm","time","hourglass","pulse","speedometer","locate","lock-closed","lock-open","pin","location","flash","checkmark-circle","close-circle","help-circle","information-circle","bulb","construct","list","shield","refresh","water"],"Personnes":["person","people","walk","accessibility","eye","eye-off","glasses","ear","hand-left","hand-right","thumbs-up","thumbs-down","happy","sad","body","school"],"Multimédia":["play","pause","stop","play-back","play-forward","play-skip-back","play-skip-forward","shuffle","repeat","infinite","play-circle","pause-circle","stop-circle","radio-button-on","disc","musical-notes","headset","recording","videocam"]};
var LUA={"trash-2": "trash", "send": "paper-plane", "file-text": "document-text", "paperclip": "attach", "keyboard": "keypad", "volume-1": "volume-low", "volume-2": "volume-high", "volume-x": "volume-mute", "zoom-in": "search", "zoom-out": "search", "triangle-alert": "warning", "bell": "notifications", "bell-off": "notifications-off", "quote": "chatbubble", "message-square": "chatbubble", "scissors": "cut", "piano": "musical-notes", "metronome": "stopwatch", "guitar": "musical-note", "drum": "musical-note", "rabbit": "speedometer", "turtle": "hourglass", "crosshair": "locate", "clock": "time", "alarm-clock": "alarm", "audio-waveform": "pulse", "wind": "water", "binoculars": "search", "circle-plus": "add-circle", "circle-minus": "remove-circle", "lock": "lock-closed", "map-pin": "location", "signpost": "flag", "user": "person", "person-standing": "walk", "ear-off": "ear", "hand": "hand-left", "hand-metal": "hand-right", "smile": "happy", "frown": "sad", "pointer": "hand-right", "speech": "chatbubbles", "music": "musical-notes", "square": "stop", "skip-back": "play-skip-back", "skip-forward": "play-skip-forward", "rewind": "play-back", "fast-forward": "play-forward", "repeat-1": "repeat", "infinity": "infinite", "circle-play": "play-circle", "circle-pause": "pause-circle", "circle-stop": "stop-circle", "eraser": "trash"}; // anciens noms (Lucide) → Ionicons
function M(a){ return a.map(function(x){ return [String.fromCodePoint(x),'m']; }); } // glyphes SMuFL de la police « soundslice » (déjà chargée par Soundslice)
function LUs(n){ return LUC[n].map(function(x){ return [x,'lu']; }); }
var MLAB={}; [[0xE260,'Bémol'],[0xE262,'Dièse'],[0xE261,'Bécarre'],[0xE264,'Double bémol'],[0xE263,'Double dièse'],[0xE4A2,'Staccato'],[0xE4A6,'Staccatissimo'],[0xE4A0,'Accent'],[0xE4A4,'Tenuto'],[0xE4AC,'Marcato'],[0xE5E5,'Bouché'],[0xE614,'Harmonique'],[0xE4C0,'Point d\'orgue'],[0xE612,'Tiré'],[0xE610,'Poussé'],[0xE566,'Trille'],[0xE56C,'Mordant'],[0xE56D,'Mordant inférieur'],[0xE567,'Gruppetto'],[0xE511,'8va'],[0xE51C,'8vb'],[0xE650,'Pédale'],[0xE655,'Lever la pédale'],[0xE222,'Trémolo'],[0xE4CE,'Respiration'],[0xE4D1,'Césure'],[0xE1D2,'Ronde'],[0xE1D3,'Blanche'],[0xE1D5,'Noire'],[0xE1D7,'Croche'],[0xE1D9,'Double croche'],[0xE4E3,'Pause'],[0xE4E4,'Demi-pause'],[0xE4E5,'Soupir'],[0xE4E6,'Demi-soupir'],[0xE4E7,'Quart de soupir'],[0xE047,'Segno'],[0xE048,'Coda'],[0xE046,'Da capo'],[0xE045,'Dal segno'],[0xE050,'Clé de sol'],[0xE062,'Clé de fa'],[0xE05C,'Clé d\'ut'],[0xE08A,'C (4/4)'],[0xE08B,'C barré'],[0xE560,'Appoggiature']].forEach(function(q){ MLAB[String.fromCodePoint(q[0])]=q[1]; });
var ALLCOLL=[
 {name:'Tampons',items:M([0xE260,0xE262,0xE261,0xE264,0xE263]).concat(Gs(['0','1','2','3','4','5','6','7','8','9'],'serif'),M([0xE52A,0xE52B,0xE520,0xE52C,0xE52D,0xE522,0xE52F,0xE530,0xE539,0xE534]),
  M([0xE4A2,0xE4A6,0xE4A0,0xE4A4,0xE4AC]),S(['plus','harm']),M([0xE4C0,0xE612,0xE610,0xE566,0xE56C,0xE56D,0xE567,0xE511,0xE51C]),S(['arpeg']),M([0xE650,0xE655,0xE222]),
  Gs(['p','i','m','a'],'r'),M([0xE4CE]),S(['caesura']),M([0xE1D2,0xE1D3]),S(['quarter']),M([0xE1D7,0xE1D9,0xE4E3,0xE4E4,0xE4E5,0xE4E6,0xE4E7]))},
 {name:'Tampons Pro',items:M([0xE047,0xE048]).concat(Gs(['D.C.','D.S.','Coda'],'serif'),Gs(['Fine','cresc.','dim.','rit.','rall.','a tempo','simile','solo','tutti','div.','unis.'],'it'),
  M([0xE050,0xE062,0xE05C,0xE08A,0xE08B]),Gs(['4/4','3/4','2/4','2/2','3/8','6/8','9/8','12/8','5/4','6/4'],'ts'),S(['lunettes']),Gs(['⌊','⌈','⌋','⌉']),Gs(['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩']),Gs(['I','II','III','IV','V','VI','VII','VIII','IX','X'],'serif'),Gs(['i','ii','iii','iv','v','vi'],'serif'))},
 {name:'Symboles',items:LUs('Symboles')},
 {name:'Personnes',items:LUs('Personnes').concat(S(['lunettes']))},
 {name:'Flèches',items:Gs(['←','→','↑','↓','↖','↗','↘','↙','↔','↕','↩','↪','⤴','⤵','⟲','⟳','⇐','⇒','⇑','⇓'])},
 {name:'Lettres et chiffres',items:Gs('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).concat(Gs(['Ⓐ','Ⓑ','Ⓒ','Ⓓ','Ⓔ','Ⓕ','Ⓖ','Ⓗ','Ⓘ','Ⓙ','⓪','①','②','③','④','⑤','⑥','⑦','⑧','⑨']),Gs(['✓','✗','★','☆','!','?','!!','?!','○','□','△','◇']))},
 {name:'Multimédia',items:LUs('Multimédia')}];
var COLL=ALLCOLL;
var STAMPS=[]; COLL.forEach(function(c){ c.items.forEach(function(s){ STAMPS.push(s); }); });
STAMPS.push(['✓','g'],['’','g'],['↑','g'],['↓','g'],['○','g'],['cresc.','dyn'],['dim.','dyn']); // anciens tampons (v2/v3)
var FONT={dyn:'font-family="Georgia,Times New Roman,serif" font-style="italic" font-weight="700"',it:'font-family="Georgia,Times New Roman,serif" font-style="italic"',serif:'font-family="Georgia,Times New Roman,serif" font-weight="700"',
 g:'font-family="system-ui,-apple-system,sans-serif" font-weight="700"',r:'font-family="system-ui,-apple-system,sans-serif"'};
// dessin d'un tampon centré en (x, y), hauteur de référence fs (px), couleur c
var MCX=null, MC={};
function mMet(ch){ if(MC[ch]) return MC[ch]; if(!MCX) MCX=document.createElement('canvas').getContext('2d'); MCX.font='100px soundslice'; var m=MCX.measureText(ch);
 var r={l:m.actualBoundingBoxLeft||0,r:m.actualBoundingBoxRight||m.width||50,a:m.actualBoundingBoxAscent||50,d:m.actualBoundingBoxDescent||0}; if(document.fonts&&document.fonts.check('100px soundslice',ch)) MC[ch]=r; return r; }
function mText(ch,x,y,fz,c,attr){ var r=mMet(ch), k=fz/100; return '<text '+(attr||'')+' x="'+(x-(r.r-r.l)/2*k).toFixed(1)+'" y="'+(y+(r.a-r.d)/2*k).toFixed(1)+'" font-size="'+fz.toFixed(1)+'" fill="'+c+'" font-family="soundslice,Bravura,serif">'+ch+'</text>'; }
// dessin d'un tampon centré en (x, y), hauteur de référence fs (px), couleur c
function stampMarkup(g0,k,x,y,fs,c,attr){ attr=attr||'';
 if(k==='m') return mText(g0,x,y,fs*1.43,c,attr); // SMuFL : 1 em = 4 interlignes ; à la taille par défaut, le tampon a la taille de la gravure
 if(k==='lu'&&!LU[g0]&&LUA[g0]) g0=LUA[g0];
 if(k==='lu'&&LU[g0]){ var sl=fs/320; return '<g '+attr+' transform="translate('+(x-256*sl).toFixed(1)+' '+(y-256*sl).toFixed(1)+') scale('+sl.toFixed(4)+')" fill="currentColor" style="color:'+c+'">'+LU[g0]+'</g>'; }
 if(k==='svg'&&SV[g0]){ var s=fs/15; return '<g '+attr+' transform="translate('+(x-12*s).toFixed(1)+' '+(y-12*s).toFixed(1)+') scale('+s.toFixed(3)+')" style="color:'+c+'">'+SV[g0]+'</g>'; }
 if(k==='ts'){ var t=String(g0).split('/'), dg=function(n){ return String(n).split('').map(function(d){ return String.fromCodePoint(0xE080+(+d)); }).join(''); }, fz=fs*1.43;
  return '<g '+attr+'>'+mText(dg(t[0]),x,y-fz*0.25,fz,c)+mText(dg(t[1]||''),x,y+fz*0.25,fz,c)+'</g>'; }
 return '<text '+attr+' x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+fs.toFixed(1)+'" fill="'+c+'" text-anchor="middle" dominant-baseline="central" '+(FONT[k]||FONT.g)+'>'+esc(g0)+'</text>'; }
function stampPreview(s,c){ var big;
 if(s[1]==='m'){ var r=mMet(s[0]), h=Math.max(1,r.a+r.d), w=Math.max(1,r.l+r.r); big=Math.min(30,2600/h,3600/w)/1.43; }
 else if(s[1]==='ts') big=13;
 else { var L0=String(s[0]).length; big=s[1]==='lu'?21:s[1]==='svg'?17:(L0>3?Math.min(15,78/L0):L0>2?19:24); } // textes longs (a tempo, cresc.) : réduits pour tenir dans la case
 return '<svg width="44" height="34" viewBox="0 0 44 34">'+stampMarkup(s[0],s[1],22,17,big,c)+'</svg>'; }
var LAB={pg:'page (titre)',near:'note proche',head:'tête de note',note:'note (tête + hampe)',grp:'groupe de notes',meas:'mesure',span:'de note à note',pts:'suit la portée',tip:'pointe sur la note',pin:'épinglé'};
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function uid(){ return 'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function r3(v){ return Math.round(v*1000)/1000; }
var tick=function(){ return new Promise(function(r){ setTimeout(r,0); }); };
var raf=function(){ return new Promise(function(r){ requestAnimationFrame(function(){ r(); }); }); };

/* ---------------- données ---------------- */
function newStore(){ return {v:3, layers:[{id:'l1',name:'Mes annotations',visible:true},{id:'l2',name:'Professeur',visible:true}], active:'l1', items:[], savedAt:0}; }
var store=newStore();
try{ var raw=localStorage.getItem(KEY); if(raw) store=JSON.parse(raw); }catch(e){}
if(!store.layers||!store.layers.length) store=newStore();
// calques libres (suivent la musique) et calques figés (gardent la mise en page d'origine, comme les « calques de page » de forScore)
// les libres d'abord, les figés ensuite : la liste les montre en deux sections
function normLayers(){ var a=store.layers.filter(function(l){ return !l.fix; }), b=store.layers.filter(function(l){ return l.fix; }); store.layers=a.concat(b); }
normLayers();
// une seule mise en page figée par partition : store.fix={mode:'author'|'custom', starts:'0,6,13,…'} (mesures qui ouvrent chaque ligne)
function frozen(){ return !!store.fix&&store.layers.some(function(l){ return l.fix&&l.visible; }); }
function curStarts(){ if(!MAP||!MAP.ms.length) return null; var o=[]; MAP.ms.forEach(function(m,i){ if(i===0||m.y!==MAP.ms[i-1].y) o.push(i); }); return o.join(','); }
// la mise en page affichée est-elle la mise en page figée ? (inconnu tant que la partition n'est pas relevée)
function rsbBox(){ return document.getElementById('respectbrksckbox'); }
function fixOk(){ var F=store.fix; if(!F) return true; var c=curStarts(); if(c===null) return true;
 // mise en page figée tout juste choisie : on note ses débuts de ligne dès que Soundslice l'a affichée
 if(!F.starts){ if(MAP&&MAP.sig===sig()&&(!F.pend||MAP.sig!==F.pend||Date.now()-F.t>4000)){ F.starts=c; delete F.pend; delete F.t; save(); } return true; }
 return c===F.starts; }
// « Respecter les sauts de portée de l'auteur » : la case n'est à jour que réglages du lecteur ouverts ;
// on les ouvre un instant, on coche si besoin, puis on les referme. Le rappel reçoit « vrai » si la mise en page a dû changer.
function withSettings(fn){ var g=[].slice.call(document.querySelectorAll('footer.controlbar button')).filter(function(b){ return (b.title||'')==='Plus de paramètres'||/settings/i.test(b.getAttribute('aria-label')||''); })[0];
 var r0=rsbBox(), open=!!(r0&&r0.closest('label')&&r0.closest('label').offsetParent);
 if(!open&&g) g.click();
 setTimeout(function(){ fn(function(){ if(!open&&g) setTimeout(function(){ g.click(); },150); }); },350); }
function rsbSet(on,cb){ withSettings(function(done){ var r=rsbBox(), ch=false; if(r&&r.checked!==on){ r.click(); ch=true; } done(); if(cb) cb(ch); }); }
// mise en page personnalisée = « Adapté à l'écran » décoché + largeur fixe (en interlignes) : Soundslice garde alors
// les mêmes lignes quelle que soit la fenêtre (il réduit la partition si elle est trop étroite) ; le zoom ne fait qu'agrandir
function slideTo(el,v){ if(!el||String(el.value)===String(v)) return false; el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); return true; }
function lineSS(){ if(!MAP||!MAP.systems.length) return null; var Y=MAP.systems[0], l=MAP.ms.filter(function(m){ return m.y===Y.i; }); if(!l.length||!Y.sp) return null; return (l[l.length-1].R-(Y.x0!=null?Y.x0:l[0].L))/Y.sp; }
function customSet(F,cb){ withSettings(function(done){ var fit=document.getElementById('fitscreentoggle'), w=document.getElementById('stavewidthrg'), z=document.getElementById('resizerange'), ch=false;
  if(!F.width&&w){ var mx=+w.max||205, cur=+w.value; if(fit&&fit.checked||cur>=mx){ var est=lineSS(); cur=Math.round(Math.max(+w.min||25,Math.min(mx-1,est?est+6:cur>=mx?mx-1:cur))); } F.width=cur; F.zoom=z?+z.value:0; }
  if(fit&&fit.checked){ fit.click(); ch=true; }
  if(slideTo(w,F.width)) ch=true;
  if(z&&F.zoom!=null&&slideTo(z,F.zoom)) ch=true;
  done(); if(cb) cb(ch); }); }
function fixModeName(){ var F=store.fix; return F?(F.mode==='author'?'sauts de portée de l’auteur':'largeur '+(F.width||'?')+(F.zoom!=null?', zoom '+Math.round(100*(1+F.zoom/36))+' %':'')):''; }
var FIXI={lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',unlock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',flow:'<path d="M4 7h16M4 12h11a3 3 0 0 1 0 6h-3M4 17h4"/><path d="M14 15.5L11.5 18l2.5 2.5"/>'};
// reprise des annotations de la version précédente du favori
try{ var old=JSON.parse(localStorage.getItem('ssAnn:'+PATH)||'null');
 if(old&&old.items&&old.items.length&&!store.migrated){ old.items.forEach(function(it){ var n=migrate(it); if(n) store.items.push(n); }); store.migrated=1; save(); } }catch(e){}
function migrate(it){ var b={id:it.id||uid(), t:it.t||Date.now(), layer:'l1', type:'stroke', c:it.c||'#d7263d', w:it.w||0.24};
 if(it.pg){ b.an={k:'pg',P:it.pg}; return b; }
 if(it.at&&it.off){ if(it.aL&&it.aR&&it.ex!=null) b.an={k:'grp',at:it.at,aL:it.aL,aR:it.aR,ex:it.ex,off:it.off}; else b.an={k:'pt',kind:'near',at:it.at,off:it.off}; return b; }
 if(it.pts){ b.an={k:'pts',P:it.pts}; return b; }
 return null; }
var saveT=null;
function save(){ store.savedAt=Date.now(); try{ localStorage.setItem(KEY,JSON.stringify(store)); }catch(e){ toast('Enregistrement impossible : stockage du navigateur plein.'); } }
var mcache={}; try{ mcache=JSON.parse(localStorage.getItem(MKEY)||'{}')||{}; }catch(e){}
function saveMaps(){ var ks=Object.keys(mcache).sort(function(a,b){ return mcache[b].t-mcache[a].t; }); ks.slice(40).forEach(function(k){ delete mcache[k]; });
 try{ localStorage.setItem(MKEY,JSON.stringify(mcache)); }catch(e){} }

/* ---------------- géométrie de la page ---------------- */
function hsH(){ var h=sc.querySelector('.heightspacer'); return h?h.offsetHeight:sc.scrollHeight; }
function sig(){ return sc.clientWidth+'x'+hsH()+'x'+sc.scrollWidth; }
function cvr(){ return cv.getBoundingClientRect(); }
// Quand une barre de défilement apparaît, Soundslice ne fait pas défiler sa partition d'autant que la page :
// son propre défilement est proportionnel (KV, KH), mesuré à chaque relevé.
var KV=1, KH=1;
function iST(){ return sc.scrollTop*KV; } function iSL(){ return sc.scrollLeft*KH; }
function toN(X,Y){ var r=cvr(); return [X-r.left+iSL(), Y-r.top+iST()]; }   // écran → partition
function toS(x,y){ var r=cvr(); return [r.left+x-iSL(), r.top+y-iST()]; }   // partition → écran
function bT(){ var m=bbg.style.transform.match(/translate\(\s*([\d.\-]+)px,\s*([\d.\-]+)px/); return m?[+m[1],+m[2]]:null; }
function measureK(){
 var mv=sc.scrollHeight-sc.clientHeight, mh=sc.scrollWidth-sc.clientWidth, t0=sc.scrollTop, l0=sc.scrollLeft;
 KV=1; KH=1; if(mv<=0&&mh<=0) return Promise.resolve();
 var wait=function(){ return raf().then(raf).then(raf); };
 var ready=bRect()?Promise.resolve():(function(){ var r=cvr(); tap(r.left+r.width/2,r.top+Math.min(r.height,sc.clientHeight)/2); return wait(); })();
 return ready.then(function(){ sc.scrollTop=0; sc.scrollLeft=0; return wait(); }).then(function(){ var a=bT(); if(!a) return;
  sc.scrollTop=mv>0?mv:0; sc.scrollLeft=mh>0?mh:0; return wait().then(function(){ var b=bT(); if(!b) return;
   if(mv>0){ var kv=(a[1]-b[1])/mv; if(kv>0.2&&kv<=1.01) KV=kv; } if(mh>0){ var kh=(a[0]-b[0])/mh; if(kh>0.2&&kh<=1.01) KH=kh; } }); })
 .then(function(){ sc.scrollTop=t0; sc.scrollLeft=l0; return wait(); }); }

/* ---------------- relevé par touches ---------------- */
function tap(X,Y){ var o={clientX:X,clientY:Y,bubbles:true,cancelable:true,button:0,view:window};
 ml.dispatchEvent(new MouseEvent('mousedown',o)); ml.dispatchEvent(new MouseEvent('mouseup',o)); ml.dispatchEvent(new MouseEvent('click',o)); }
function bRect(){ var r=bbg.getBoundingClientRect(); return r.width>0?[r.left,r.top,r.width,r.height]:null; }
function phX(){ var r=ph&&ph.getBoundingClientRect(); return r&&r.height>0?r.left+r.width/2:null; }
function same(a,b){ return !!(a&&b&&Math.abs(a[0]-b[0])<0.5&&Math.abs(a[1]-b[1])<0.5&&Math.abs(a[2]-b[2])<0.5&&Math.abs(a[3]-b[3])<0.5); }
// touche (x,y) en coordonnées de la partition ; renvoie la mesure encadrée par Soundslice et la position de sa première note
var LAT=[]; // délais de réponse de Soundslice (ms), pour savoir combien attendre avant de conclure « rien »
function latLimit(){ if(LAT.length<3) return 45; var v=LAT.slice().sort(function(a,b){ return a-b; }); return Math.max(18,Math.min(150,v[Math.floor(v.length*0.9)]*2.5)); }
function probe(x,y,noN,again){
 var p=toS(x,y), r0=bRect(), p0=phX(), t0=performance.now(), lim=latLimit();
 tap(p[0],p[1]);
 return (function wait(n,retried){ return tick().then(function(){
  var r=bRect(), q=phX(), dt=performance.now()-t0;
  if(r&&!same(r,r0)){ if(noN||q!==p0||n>6){ if(!retried){ LAT.push(dt); if(LAT.length>40) LAT.shift(); } return [r,noN?null:q]; } return n<12?wait(n+1,retried):[r,q]; }
  if(r&&q!=null&&p0!=null&&Math.abs(q-p0)>0.5&&n>1) return [r,q]; // même mesure, autre endroit : la tête de lecture a bougé
  if(dt<lim) return wait(n+1,retried);
  if(!retried){ tap(p[0],p[1]); t0=performance.now(); return wait(0,true); }
  // rien n'a bougé : c'est peut-être que la mesure touchée était déjà la mesure encadrée
  if(r){ var c=toN(r[0],r[1]); if(x>=c[0]-1&&x<=c[0]+r[2]+1&&y>=c[1]-1&&y<=c[1]+r[3]+1) return [r,null]; }
  return null; }); })(0,false).then(function(res){
  // rien n'a changé : le point n'est pas dans une mesure, ou c'est la même mesure qu'avant
  if(!res||!res[0]) return null; var r=res[0];
  var a=toN(r[0],r[1]), L=a[0], T=a[1], R=L+r[2], B=T+r[3], N=res[1]!=null?toN(res[1],0)[0]:null;
  if(N!=null&&!(N>=L-1&&N<R-1)) N=null;
  lastN=[L,T];
  // le cadre doit contenir le point touché ; sinon la touche a été mal prise (défilement pas encore
  // pris en compte par Soundslice) ou c'est un cadre resté d'une touche précédente : on réessaie une fois
  if(x<L-3||x>R+3) return null;
  if(y<T-4||y>B+4){ if(again) return null; return raf().then(raf).then(raf).then(function(){ return probe(x,y,noN,true); }); }
  return {L:L,R:R,T:T,B:B,N:N==null?L:N,hasN:N!=null,tx:x}; }); }
function view(y,h,x){ h=h||0; var t=iST(), CH=sc.clientHeight, l=iSL(), CW=sc.clientWidth, moved=false;
 if(!(y>=t+12&&y+h<=t+CH-12)){ sc.scrollTop=Math.max(0,Math.min(sc.scrollHeight-CH,(y-Math.max(20,(CH-h)/2))/KV)); moved=true; }
 if(x!=null&&!(x>=l+12&&x<=l+CW-12)){ sc.scrollLeft=Math.max(0,Math.min(sc.scrollWidth-CW,(x-CW/2)/KH)); moved=true; }
 if(!moved) return Promise.resolve(false);
 // Soundslice ne prend le nouveau défilement en compte qu'un peu plus tard : on attend que son cadre de
 // mesure soit replacé là où il doit être (même position dans la partition qu'avant le défilement)
 var want=lastN;
 return (function settle(n){ return raf().then(function(){ var r=bRect();
  if(want&&r){ var a=toN(r[0],r[1]); if(Math.abs(a[0]-want[0])<1&&Math.abs(a[1]-want[1])<1) return n>0?true:settle(n+1); }
  else if(n>=3) return true;
  if(n>30) return true; return settle(n+1); }); })(0); }
var lastN=null; // position (partition) du dernier cadre de mesure relevé

/* ---------------- lecture des portées dans l'image ---------------- */
// cherche, entre y0 et y1 (partition), des groupes de 5 lignes horizontales longues régulièrement espacées
function stavesIn(y0,y1,x0,x1){
 var k=cv.width/cv.offsetWidth, r=cvr(), st=iST(), sl=iSL();
 var Y0=Math.max(0,Math.floor((y0-st)*k)), Y1=Math.min(cv.height-1,Math.ceil((y1-st)*k));
 var X0=Math.max(0,Math.floor((x0-sl)*k)), X1=Math.min(cv.width-1,Math.ceil((x1-sl)*k));
 if(Y1<=Y0||X1<=X0) return [];
 var W=X1-X0+1, H=Y1-Y0+1, d;
 try{ d=cv.getContext('2d').getImageData(X0,Y0,W,H).data; }catch(e){ return []; }
 var rows=[];
 for(var y=0;y<H;y++){ var best=0,run=0,o=y*W*4;
  for(var x=0;x<W;x++){ var j=o+x*4; if(d[j+3]>60&&d[j]+d[j+1]+d[j+2]<620){ run++; if(run>best) best=run; } else run=0; }
  rows.push(best); }
 var need=W*0.5, lines=[];
 for(var y2=0;y2<H;y2++){ if(rows[y2]>=need){ var l=lines[lines.length-1]; if(l&&y2-l.b<=1) l.b=y2; else lines.push({a:y2,b:y2}); } }
 lines.forEach(function(l){ l.y=(l.a+l.b)/2; });
 var out=[], used={};
 // cinq lignes régulièrement espacées : on part des lignes extrêmes et on vérifie les trois du milieu
 // (aux petites tailles, l'arrondi au pixel décale les lignes d'un pixel : tolérance proportionnelle)
 for(var i=0;i<lines.length;i++){ if(used[i]) continue;
  for(var l=i+4;l<lines.length;l++){ var D=lines[l].y-lines[i].y; if(D<6) continue; if(D>240*k) break;
   var gp=D/4, tol=Math.max(1.05,gp*0.2), pick=[i];
   for(var kk=1;kk<=3;kk++){ var want=lines[i].y+kk*gp, hit=-1;
    for(var q=pick[pick.length-1]+1;q<l;q++){ if(lines[q].y>want+tol) break; if(Math.abs(lines[q].y-want)<=tol){ hit=q; break; } }
    if(hit<0) break; pick.push(hit); }
   if(pick.length===4){ pick.push(l); pick.forEach(function(q){ used[q]=1; });
    var top=lines[i].y, bot=lines[l].y;
    out.push({top:(top+Y0)/k+st, bot:(bot+Y0)/k+st, sp:(bot-top)/4/k}); break; } } }
 return out; }

/* ---------------- relevé complet d'une mise en page ---------------- */
var scanning=false, MAP=null, maps={}, lastGood=null, TRACE=[], ERR=[];
function scan(){
 if(scanning) return Promise.resolve(MAP); scanning=true; busy(true); var r00=bRect(); lastN=r00?toN(r00[0],r00[1]):null;
 var t0=Date.now(), s0=sig(), keepT=sc.scrollTop, keepL=sc.scrollLeft, phr=ph&&ph.getBoundingClientRect(),
     back=phr&&phr.height>0?toN(phr.left+phr.width/2,phr.top+phr.height/2):null, taps=0;
 var TH=hsH(), W=sc.scrollWidth, systems=[], ms=[], xStart=W*0.1, minL=null;
 function pr(x,y,noN){ if(Date.now()-t0>30000) return Promise.reject(new Error('relevé trop long')); taps++; var tq=performance.now(), tv; return view(y,0,x).then(function(){ tv=performance.now(); return probe(x,y,noN); }).then(function(m){ TRACE.push([Math.round(x),Math.round(y),Math.round(iST()),Math.round(tv-tq),Math.round(performance.now()-tv),m&&[Math.round(m.L),Math.round(m.R),Math.round(m.T),Math.round(m.B)]]); if(TRACE.length>400) TRACE.shift(); return m; }); }
 function known(m){ return systems.filter(function(Y){ return Math.abs(Y.T-m.T)<3; })[0]; }
 function walk(Y,first){ // une ligne : on touche le début de chaque mesure, de gauche à droite
  var row=[first]; Y.ms=row;
  return (function next(){ var lm=row[row.length-1]; if(lm.R>=W-3||(maxR!=null&&maxRn>=2&&lm.R>=maxR-1.5)||taps>4000||sig()!==s0) return Promise.resolve();
   var mid=(Y.T+Y.B)/2;
   var noN=nN>=6; // la première note de quelques mesures suffit pour l'espace avant la musique
   return pr(lm.R+4,mid,noN).then(function(m){
    // juste après la barre, Soundslice peut encore désigner la mesure de gauche : on essaie un peu plus loin
    if(m&&Math.abs(m.L-lm.L)<1&&lm.R+12<W-2) return pr(lm.R+12,mid,noN);
    if(!m&&lm.R+12<W-2) return pr(lm.R+12,mid,noN);
    return m; }).then(function(m){
    if(!m||Math.abs(m.T-Y.T)>3||m.L<lm.R-2) return; // fin de la ligne
    if(m.hasN) nN++; row.push(m); return next(); }); })(); }
 function staves(Y){ return view(Y.T,Y.B-Y.T,(Y.ms[0].L+Y.ms[Y.ms.length-1].R)/2).then(function(){ var L=Y.ms[0].L, R=Y.ms[Y.ms.length-1].R;
  Y.staves=stavesIn(Y.T-4,Y.B+4,L+(R-L)*0.02,R-(R-L)*0.02).filter(function(S){ return S.top>=Y.T-3&&S.bot<=Y.B+3; }); }); }
 var y=2, maxR=null, maxRn=0, hMin=null, nN=0;
 // la prochaine portée sous y, lue dans l'image (pour ne pas tâtonner dans les blancs entre les lignes)
 function nextStaff(y){ var CH=sc.clientHeight; return view(y,Math.min(CH*0.8,TH-y)).then(function(){
  var L=minL!=null?minL:0, R=maxR!=null?maxR:W, S=stavesIn(y,Math.min(TH,iST()+CH),L+(R-L)*0.05,R-(R-L)*0.05).filter(function(S){ return S.top>y; });
  return S.length?(S[0].top+S[0].bot)/2:null; }); }
 return measureK().then(function(){ var r00=bRect(); lastN=r00?toN(r00[0],r00[1]):null; return nextStaff(0); }).then(function(c){ if(c!=null&&c>2) y=c; }).then(function down(){
  if(y>=TH-1||taps>4000||sig()!==s0) return Promise.resolve();
  // on touche à gauche de la portée (si on la connaît), sinon à plusieurs endroits de la largeur
  // les lignes commencent toutes au même endroit : une seule touche suffit dès qu'on le connaît
  var xs=minL!=null?[minL+20]:[W*0.5,W*0.2];
  return (function tryX(i){ return pr(xs[i],y).then(function(m){ return m||i>=xs.length-1?m:tryX(i+1); }); })(0).then(function(m){
   if(!m){ y+=hMin?Math.max(6,hMin*0.4):12; return down(); }
   var Y=known(m);
   if(Y||m.B<y-1){ y=Math.max(y+8,(Y?Y.B:m.B)+2); return down(); }
   // nouvelle ligne : on part de sa première mesure
   Y={T:m.T,B:m.B}; systems.push(Y);
   // la première mesure de la ligne : on remonte vers la gauche, mesure par mesure
   var mid=(m.T+m.B)/2;
   var left=function(f){ if(f.L<=(minL!=null?minL+2:6)) return Promise.resolve(f);
    var ok=function(q){ return q&&Math.abs(q.T-Y.T)<=3&&q.L<f.L-1&&q.R<=f.L+2; };
    // juste avant une barre de mesure, Soundslice ne réagit pas : on touche un peu plus à gauche
    return pr(f.L-20,mid).then(function(q){ return ok(q)?q:(f.L-45>2?pr(f.L-45,mid):null); }).then(function(q){ return ok(q)?left(q):f; }); };
   var first=(minL!=null&&m.L>minL+2)?pr(minL+3,mid).then(function(q){ return left(q&&Math.abs(q.T-Y.T)<=3&&q.L<m.L?q:m); }):left(m);
   return first.then(function(f){ if(!f||Math.abs(f.T-Y.T)>3) f=m; minL=minL==null?f.L:Math.min(minL,f.L); xStart=Math.max(2,minL+3);
    // la première note de la mesure : il faut l'avoir touchée tout au début (sinon on y retouche)
    // si la tête de lecture est allée à droite du point touché, c'est qu'elle s'est placée sur la première note
    return (f.hasN&&f.tx!=null&&(f.N>f.tx+1||f.tx<=f.L+6)?Promise.resolve(f):pr(f.L+Math.min(12,(f.R-f.L)*0.04+3),(Y.T+Y.B)/2)).then(function(f2){ return walk(Y,(f2&&Math.abs(f2.T-Y.T)<=3&&Math.abs(f2.L-f.L)<2)?f2:f); })
     .then(function(){ var R=Y.ms[Y.ms.length-1].R; if(maxR!=null&&Math.abs(R-maxR)<1.5) maxRn++; else if(maxR==null||R>maxR+1.5){ maxR=R; maxRn=1; } hMin=hMin==null?Y.B-Y.T:Math.min(hMin,Y.B-Y.T); return staves(Y); })
     .then(function(){ y=Y.B+2; return nextStaff(y).then(function(c){ if(c!=null) y=c; return down(); }); }); }); });
 }).then(function gaps(){
  // contrôle : un grand blanc entre deux lignes relevées peut cacher une ligne dont la portée n'a pas été vue dans l'image
  if(!hMin||sig()!==s0) return;
  var sorted=systems.slice().sort(function(a,b){ return a.T-b.T; }), todo=[];
  if(sorted.length&&sorted[0].T>hMin*0.6&&!systems.topDone){ systems.topDone=1; todo.push([2,sorted[0].T-2]); }
  for(var i=1;i<sorted.length;i++){ if(sorted[i].T-sorted[i-1].B>hMin*0.6&&!sorted[i-1].gapDone){ sorted[i-1].gapDone=1; todo.push([sorted[i-1].B+2,sorted[i].T-2]); } }
  if(!todo.length) return;
  return todo.reduce(function(pm,g){ return pm.then(function(){ var yy=g[0];
   return (function stepG(){ if(yy>=g[1]) return; return pr(minL+20,yy).then(function(m){ return m||pr(W*0.5,yy); }).then(function(m){
    if(m&&!known(m)&&m.T>=g[0]-2&&m.T<=g[1]){ /* les zones des lignes voisines peuvent se chevaucher un peu */ var Y={T:m.T,B:m.B}; systems.push(Y);
     return pr(m.L+Math.min(12,(m.R-m.L)*0.04+3),(m.T+m.B)/2).then(function(f2){ return walk(Y,f2&&Math.abs(f2.T-Y.T)<=3?f2:m); }).then(function(){ return staves(Y); }).then(function(){ yy=Y.B+2; return stepG(); }); }
    yy+=Math.max(6,hMin*0.4); return stepG(); }); })(); }); },Promise.resolve()).then(gaps);
 }).catch(function(e){ ERR.push(String(e&&e.stack||e).slice(0,400)); }).then(function(){
  var ok=sig()===s0&&systems.length>0;
  var restore=function(){ sc.scrollTop=keepT; sc.scrollLeft=keepL; };
  var after=back?view(back[1]).then(function(){ var p=toS(back[0],back[1]); tap(p[0],p[1]); }).then(tick):Promise.resolve();
  return after.then(function(){ restore(); scanning=false; busy(false);
   if(!ok){ return sig()!==s0?scan():MAP; }
   var M=build(systems); M.sig=s0; M.KV=KV; M.KH=KH; M.stats={ms:M.ms.length,taps:taps,t:Date.now()-t0};
   maps[s0]=M; mcache[s0]=pack(M); saveMaps(); if(!store.mcount||M.ms.length>store.mcount){ store.mcount=M.ms.length; save(); }
   lastGood=M; return M; }); });
}
function build(systems){
 systems.sort(function(a,b){ return a.T-b.T; });
 var ms=[];
 systems.forEach(function(Y,i){ Y.i=i; Y.ms.forEach(function(m){ m.y=i; ms.push(m); }); });
 // portées non lues dans l'image : on reprend l'interligne et la position lus sur les autres lignes de CETTE mise en page
 var refs=systems.filter(function(Y){ return Y.staves&&Y.staves.length; }), GR=null;
 if(refs.length){ var a=refs.map(function(Y){ return (Y.staves[0].top-Y.T)/(Y.B-Y.T); }).sort(function(p,q){ return p-q; }), b=refs.map(function(Y){ return Y.staves[0].sp; }).sort(function(p,q){ return p-q; });
  GR={off:a[a.length>>1], sp:b[b.length>>1]}; }
 systems.forEach(function(Y){
  if(!Y.staves||!Y.staves.length){ var sp=GR?GR.sp:(Y.B-Y.T)/11, top=GR?Y.T+(Y.B-Y.T)*GR.off:(Y.T+Y.B)/2-2*sp; Y.staves=[{top:top,bot:top+4*sp,sp:sp,est:1}]; }
  Y.staves.sort(function(a,b){ return a.top-b.top; });
  Y.top=Y.staves[0].top; Y.bot=Y.staves[Y.staves.length-1].bot; Y.sp=Y.staves[0].sp; });
 // départ de la musique de chaque mesure : là où commencerait la mesure si elle était en milieu de ligne
 var mids=[]; systems.forEach(function(Y){ Y.ms.slice(1).forEach(function(m){ if(m.hasN) mids.push((m.N-m.L)/Y.sp); }); });
 mids.sort(function(a,b){ return a-b; }); var lead=mids.length?mids[mids.length>>1]:1.5;
 systems.forEach(function(Y){ Y.ms.forEach(function(m,j){ m.O=j?m.L:Math.max(m.L,m.N-lead*Y.sp); }); });
 return {systems:systems.map(function(Y){ return {T:Y.T,B:Y.B,i:Y.i,top:Y.top,bot:Y.bot,sp:Y.sp,staves:Y.staves}; }), ms:ms.map(function(m){ return {y:m.y,L:m.L,R:m.R,N:m.N,O:m.O}; }), lead:lead}; }
function r1(v){ return Math.round(v*10)/10; }
function pack(M){ return {t:Date.now(), lead:M.lead, KV:M.KV, KH:M.KH, systems:M.systems.map(function(Y){ return [r1(Y.T),r1(Y.B),Y.staves.map(function(S){ return [r1(S.top),r1(S.sp*100)/100,S.est?1:0]; })]; }),
 ms:M.ms.map(function(m){ return [m.y,r1(m.L),r1(m.R),r1(m.N),r1(m.O)]; })}; }
function unpack(P,s){ var systems=P.systems.map(function(a,i){ var st=a[2].map(function(q){ return {top:q[0],bot:q[0]+4*q[1],sp:q[1],est:q[2]}; });
  return {T:a[0],B:a[1],i:i,staves:st,top:st[0].top,bot:st[st.length-1].bot,sp:st[0].sp}; });
 return {sig:s,lead:P.lead,KV:P.KV||1,KH:P.KH||1,systems:systems,ms:P.ms.map(function(a){ return {y:a[0],L:a[1],R:a[2],N:a[3],O:a[4]}; }),cached:true}; }
// vérifie en deux touches qu'une mise en page mémorisée est toujours la bonne
function verify(M){
 KV=M.KV||1; KH=M.KH||1;
 // une mise en page mémorisée qui n'a pas toutes les mesures connues est relevée à nouveau
 if(store.mcount&&M.ms.length<store.mcount) return Promise.resolve(false);
 var cand=[M.ms[0], M.ms[Math.floor(M.ms.length*0.6)]].filter(Boolean), keepT=sc.scrollTop, phr=ph&&ph.getBoundingClientRect(),
     back=phr&&phr.height>0?toN(phr.left+phr.width/2,phr.top+phr.height/2):null, good=true;
 scanning=true; var r00=bRect(); lastN=r00?toN(r00[0],r00[1]):null;
 return cand.reduce(function(p,m){ return p.then(function(){ if(!good) return; var Y=M.systems[m.y];
  return view((Y.T+Y.B)/2).then(function(){ return probe(m.L+3,(Y.T+Y.B)/2); }).then(function(r){
   if(!r||Math.abs(r.L-m.L)>1.5||Math.abs(r.R-m.R)>1.5||Math.abs(r.T-Y.T)>1.5) good=false; }); }); },Promise.resolve())
 .then(function(){ return back?view(back[1]).then(function(){ var p=toS(back[0],back[1]); tap(p[0],p[1]); }):null; })
 .then(function(){ sc.scrollTop=keepT; scanning=false; return good; }); }

/* ---------------- accrochage ---------------- */
// loupe ouverte : tout ce qui s'écrit dans la hauteur du cadre bleu va à la portée choisie pour le cadre, même tout près d'une autre portée
function zwSys(y){ var Y=ZW&&ZW.on&&!ZW.fd&&MAP&&MAP.systems[ZW.sys]; return Y&&y>=ZW.y&&y<=ZW.y+ZW.h?Y:null; }
function sysAt(y){ return zwSys(y)||sysAt0(y); }
function sysAt0(y){ if(!MAP) return null; var best=null, bd=1e9;
 MAP.systems.forEach(function(Y){ var dd=y<Y.T?Y.T-y:(y>Y.B?y-Y.B:0); if(dd<bd||(dd===bd&&best&&Math.abs(y-(Y.top+Y.bot)/2)<Math.abs(y-(best.top+best.bot)/2))){ bd=dd; best=Y; } }); return best; }
// signe écrit entre deux systèmes : on le rattache à la portée la plus proche de ses bords (un doigté au-dessus d'une note va avec cette note)
function sysFor(y0,y1){ if(!MAP) return null; var zs=zwSys(y0); if(zs&&zwSys(y1)) return zs; var best=null, bd=1e9; MAP.systems.forEach(function(Y){ var d=Math.max(0,Y.top-y1,y0-Y.bot); if(d<bd-0.01||(Math.abs(d-bd)<=0.01&&best&&Y.top>best.top)){ bd=d; best=Y; } }); return best; }
function inStaff(y){ var zs=zwSys(y); if(zs) return zs; return MAP.systems.filter(function(Y){ return y>=Y.top-Y.sp*0.6&&y<=Y.bot+Y.sp*0.6; })[0]||null; }
function measAt(x,Y){ var list=MAP.ms.filter(function(m){ return m.y===Y.i; }), m=list[0]; list.forEach(function(q){ if(x>=q.L) m=q; }); return m; }
function anchor(x,y,Y){ Y=Y||sysAt(y); if(!Y) return null;
 var S=Y.staves.reduce(function(b,s){ return Math.abs((s.top+s.bot)/2-y)<Math.abs((b.top+b.bot)/2-y)?s:b; }), si=Y.staves.indexOf(S);
 var m=measAt(x,Y), gi=MAP.ms.indexOf(m), o=m.O!=null?m.O:m.N;
 return [gi,si,r3((x-o)/(m.R-o)),r3((y-S.top)/S.sp)]; }
// ancre → [x, y, interligne, ligne]
function resolve(a){ var m=MAP&&a&&MAP.ms[a[0]]; if(!m) return null; var Y=MAP.systems[m.y], S=Y.staves[Math.min(a[1],Y.staves.length-1)], o=m.O!=null?m.O:m.N;
 return [o+a[2]*(m.R-o), S.top+a[3]*S.sp, S.sp, m.y]; }
function firstSys(){ return MAP&&MAP.systems[0]; }
function centerX(){ var F=firstSys(); if(!F) return cv.offsetWidth/2; var l=MAP.ms.filter(function(m){ return m.y===F.i; }); return (l[0].L+l[l.length-1].R)/2; }
function pgXY(q){ var F=firstSys(); return [centerX()+q[0]*F.sp, F.top+q[1]*F.sp, F.sp]; }

// choix de l'accroche selon ce que le tracé entoure
function classify(P,item){
 var Y=sysAt(P[0][1]); if(!Y) return false; var sp=Y.sp, F=firstSys();
 var xs=P.map(function(p){ return p[0]; }), ys=P.map(function(p){ return p[1]; });
 var x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys), cx=(x0+x1)/2, cy=(y0+y1)/2;
 if(F&&y1<F.top-2.5*F.sp&&!zwSys(y1)){ item.w=r3(item.w*sp/F.sp); item.an={k:'pg',P:P.map(function(p){ return [r3((p[0]-centerX())/F.sp), r3((p[1]-F.top)/F.sp)]; })}; return true; }
 var W=(x1-x0)/sp, H=(y1-y0)/sp, big=Math.max(W,H), len=0;
 for(var i=1;i<P.length;i++) len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
 var gap=Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])/sp, closed=len/sp>2.1*big&&gap<Math.max(1.5,big*0.35);
 var Yc=(closed||big<=4.5)?(sysFor(y0,y1)||sysAt(cy)):sysAt(cy), pts=P.map(function(p){ var Z=inStaff(p[1]); return anchor(p[0],p[1],Z&&Z!==Yc?Z:Yc); });
 var ma=measAt(x0,Yc), mb=measAt(x1,Yc), ia=MAP.ms.indexOf(ma), ib=MAP.ms.indexOf(mb);
 var cov=function(m){ return (Math.min(x1,m.R)-Math.max(x0,m.L))/(m.R-m.L); };
 if(closed||big<=4.5){
  if(cov(ma)>=0.8&&cov(mb)>=0.8&&H<12){ // une ou plusieurs mesures entières
   var S=Yc.staves[0], X0=ma.L, X1=mb.R;
   item.an={k:'meas',m0:ia,m1:ib,off:P.map(function(p){ return [r3((p[0]-X0)/(X1-X0)), r3((p[1]-S.top)/S.sp)]; }),pts:pts}; return true; }
  var at=anchor(cx,cy,Yc);
  if(big<=0.7){ item.an={k:'pt',kind:'near',at:at,off:P.map(function(p){ return [r3((p[0]-cx)/sp), r3((p[1]-cy)/sp)]; })}; return true; }
  if(W<2.3){ item.an={k:'pt',kind:H<1.9?'head':'note',at:at,off:P.map(function(p){ return [r3((p[0]-cx)/sp), r3((p[1]-cy)/sp)]; })}; return true; }
  if(W<=16){ item.an={k:'grp',at:at,aL:anchor(x0,cy,Yc),aR:anchor(x1,cy,Yc),ex:r3(W),off:P.map(function(p){ return [r3((p[0]-x0)/(x1-x0)), r3((p[1]-cy)/sp)]; }),pts:pts}; return true; }
 }
 // trait à cheval sur deux portées (flèche, renvoi vers une note) : bloc rigide accroché au bout posé sur une portée
 // (dans un calque figé : chaque point garde sa place, la mise en page ne bouge pas)
 var e0=P[0], e1=P[P.length-1], zs={}, LF=layerById(item.layer); P.forEach(function(p){ var Z=inStaff(p[1]); if(Z) zs[Z.i]=1; });
 if((sysAt(e0[1])!==sysAt(e1[1])||Object.keys(zs).length>1)&&LF&&LF.fix&&store.fix){ item.an={k:'pts',P:pts}; return true; }
 if(sysAt(e0[1])!==sysAt(e1[1])||Object.keys(zs).length>1){
  var dS=function(y){ var Y=sysFor(y,y); return Y?Math.max(0,Y.top-y,y-Y.bot):1e9; }, ti=dS(e1[1])<=dS(e0[1])?-1:0, T=ti<0?e1:e0, YT=sysFor(T[1],T[1]);
  if(YT){ var sT=YT.sp; item.an={k:'pt',kind:'tip',ti:ti,at:anchor(T[0],T[1],YT),off:P.map(function(p){ return [r3((p[0]-T[0])/sT), r3((p[1]-T[1])/sT)]; })}; return true; } }
 // trait ouvert d'un point à un autre de la même ligne : ses deux bouts suivent la musique
 var A=P[0], Bp=P[P.length-1], dx=Bp[0]-A[0], dy=Bp[1]-A[1], d2=dx*dx+dy*dy;
 if(!closed&&Math.abs(dx)>=2*sp&&sysAt(A[1])===sysAt(Bp[1])&&sysAt(A[1])===Yc){
  var Ld=Math.sqrt(d2);
  item.an={k:'span',a0:anchor(A[0],A[1],Yc),a1:anchor(Bp[0],Bp[1],Yc),f:P.map(function(p){ var px=p[0]-A[0], py=p[1]-A[1]; return [r3((px*dx+py*dy)/d2), r3((px*-dy+py*dx)/Ld/sp)]; }),pts:pts}; return true; }
 item.an={k:'pts',P:pts}; return true; }

// points du tracé dans la mise en page actuelle (null si impossible) ; [P, interligne, segments]
function placeStroke(an){
 var R, sp;
 if(an.k==='pg'){ if(!firstSys()) return null; var F=firstSys(); return {segs:[an.P.map(function(q){ return [centerX()+q[0]*F.sp, F.top+q[1]*F.sp]; })], sp:F.sp}; }
 if(an.k==='pt'){ var c=resolve(an.at); if(!c) return null; return {segs:[an.off.map(function(o){ return [c[0]+o[0]*c[2], c[1]+o[1]*c[2]]; })], sp:c[2], kind:an.kind, box:[c[0],c[1]]}; }
 if(an.k==='grp'){ var c2=resolve(an.at), l=resolve(an.aL), r=resolve(an.aR); if(!c2) return null; var s2=c2[2], xl, xr;
  if(l&&r&&l[3]===c2[3]&&r[3]===c2[3]&&r[0]>l[0]){ xl=l[0]; xr=r[0]; } else { xl=c2[0]-an.ex*s2/2; xr=c2[0]+an.ex*s2/2; }
  if(xr-xl<0.8*an.ex*s2){ var mx=(xl+xr)/2, hw=0.4*an.ex*s2; xl=mx-hw; xr=mx+hw; }
  return {segs:[an.off.map(function(o){ return [xl+o[0]*(xr-xl), c2[1]+o[1]*s2]; })], sp:s2}; }
 if(an.k==='meas'){ var a=MAP.ms[an.m0], b=MAP.ms[an.m1]; if(a&&b&&a.y===b.y){ var Y=MAP.systems[a.y], S=Y.staves[0];
   return {segs:[an.off.map(function(o){ return [a.L+o[0]*(b.R-a.L), S.top+o[1]*S.sp]; })], sp:S.sp}; } return perPoint(an.pts); }
 if(an.k==='span'){ var p0=resolve(an.a0), p1=resolve(an.a1); if(p0&&p1&&p0[3]===p1[3]){ var dx=p1[0]-p0[0], dy=p1[1]-p0[1], L=Math.hypot(dx,dy)||1, s=p0[2];
   return {segs:[an.f.map(function(q){ return [p0[0]+q[0]*dx-q[1]*s*dy/L, p0[1]+q[0]*dy+q[1]*s*dx/L]; })], sp:s}; } return perPoint(an.pts); }
 return perPoint(an.P); }
var WHOLE=false; // trait d'un calque figé, affiché dans sa mise en page figée : on ne le coupe pas entre deux lignes
function perPoint(A){ if(!A) return null; var segs=[], seg=[], last=null, sp=null;
 A.forEach(function(a){ var p=resolve(a); if(!p) return; if(last!==null&&p[3]!==last&&!WHOLE){ segs.push(seg); seg=[]; } seg.push([p[0],p[1]]); last=p[3]; if(sp===null) sp=p[2]; });
 if(seg.length) segs.push(seg); return segs.length?{segs:segs,sp:sp}:null; }
function placePoint(it){ if(it.pg){ if(!firstSys()) return null; return pgXY(it.pg); } var c=resolve(it.at); return c?[c[0],c[1],c[2]]:null; }

/* ---------------- calque ---------------- */
var box=document.createElement('div');
box.style.cssText='position:absolute;z-index:8;pointer-events:none;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none';
var svg=document.createElementNS(NS,'svg'); svg.setAttribute('style','position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible');
var g=document.createElementNS(NS,'g'); g.id='ssa3g'; svg.appendChild(g); box.appendChild(svg); cv.parentElement.appendChild(box);
var geo={};
function pathD(P){ if(!P.length) return ''; var f=function(v){ return v.toFixed(1); }, d='M'+f(P[0][0])+' '+f(P[0][1]); if(P.length===1) return d+' l0.01 0';
 for(var i=1;i<P.length-1;i++){ d+=' Q'+f(P[i][0])+' '+f(P[i][1])+' '+f((P[i][0]+P[i+1][0])/2)+' '+f((P[i][1]+P[i+1][1])/2); }
 var l=P[P.length-1]; return d+' L'+f(l[0])+' '+f(l[1]); }
function itemSVG(it){
 if(it.type==='stroke'){ var Lf=layerById(it.layer); WHOLE=!!(Lf&&Lf.fix&&store.fix&&fixOk()); var R=(WHOLE&&it.an&&it.an.k==='pts')?perPoint(it.an.P):placeStroke(it.an); WHOLE=false; if(!R) return ''; geo[it.id]={pts:[].concat.apply([],R.segs),segs:R.segs,stroke:1};
  var w=Math.max(0.6,it.w*R.sp), op=it.op!=null?it.op:(it.hl?0.38:1), extra=' stroke-opacity="'+op+'"'+(it.hl?' style="mix-blend-mode:multiply"':'');
  return R.segs.map(function(P){ return '<path data-id="'+it.id+'" d="'+pathD(P)+'" fill="none" stroke="'+it.c+'" stroke-width="'+w.toFixed(2)+'" stroke-linecap="round" stroke-linejoin="round"'+extra+'/>'; }).join(''); }
 if(it.type==='box'){ var q0=placePoint(it.b0), q1=placePoint(it.b1); if(!q0||!q1) return ''; var x=Math.min(q0[0],q1[0]), y=Math.min(q0[1],q1[1]), W=Math.abs(q1[0]-q0[0]), H=Math.abs(q1[1]-q0[1]);
  geo[it.id]={pts:[[x+W/2,y+H/2],[x,y],[x+W,y],[x,y+H],[x+W,y+H],[x+W/2,y],[x+W/2,y+H],[x,y+H/2],[x+W,y+H/2]],r:Math.min(W,H)/2,box:1};
  return it.sh==='ellipse'?'<ellipse data-id="'+it.id+'" cx="'+(x+W/2).toFixed(1)+'" cy="'+(y+H/2).toFixed(1)+'" rx="'+(W/2).toFixed(1)+'" ry="'+(H/2).toFixed(1)+'" fill="'+it.c+'"/>':'<rect data-id="'+it.id+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+W.toFixed(1)+'" height="'+H.toFixed(1)+'" fill="'+it.c+'"/>'; }
 var p=placePoint(it); if(!p) return ''; var fs=it.size*p[2];
 geo[it.id]={pts:[[p[0],p[1]]],r:fs*(it.type==='text'?Math.max(0.6,String(it.text).length*0.3):0.6)};
 if(it.type==='text') return '<text data-id="'+it.id+'" x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" font-size="'+fs.toFixed(1)+'" fill="'+it.c+'" font-family="system-ui,-apple-system,sans-serif" font-weight="'+(it.b===false?400:700)+'"'+(it.i?' font-style="italic"':'')+(it.u?' text-decoration="underline"':'')+'>'+esc(it.text)+'</text>';
 return stampMarkup(it.g,it.k,p[0],p[1],fs,it.c,'data-id="'+it.id+'"'); }
function visibleLayers(){ var s={}, ok=fixOk(); store.layers.forEach(function(l){ if(l.visible&&(!l.fix||ok)) s[l.id]=1; }); return s; }
function draw(){
 geo={}; var h='', vis=visibleLayers(), ed=txtEd&&txtEd.edit, rk={}; store.layers.forEach(function(l,i){ rk[l.id]=store.layers.length-i; });
 var byL=function(A){ return A.map(function(it,i){ return [it,i]; }).sort(function(a,b){ return (rk[a[0].layer]-rk[b[0].layer])||(a[1]-b[1]); }).map(function(x){ return x[0]; }); };
 if(MAP){ var hl=store.items.filter(function(it){ return vis[it.layer]&&it.hl; }), rest=store.items.filter(function(it){ return vis[it.layer]&&!it.hl&&it.id!==ed&&it.type!=='box'; }), bx=store.items.filter(function(it){ return vis[it.layer]&&it.type==='box'; });
  h=byL(bx).map(itemSVG).join('')+byL(hl).map(itemSVG).join('')+byL(rest).map(itemSVG).join(''); }
 if(MAP&&sel.length){ var ex={}; store.items.forEach(function(i){ ex[i.id]=1; }); sel=sel.filter(function(id){ return ex[id]; }); if(!sel.length) pops.sel.classList.remove('on'); }
 g.innerHTML=(st.anch&&MAP?anchSVG():'')+h+(MAP&&sel.length?selSVG():'')+pinSVG(); if(txtEd&&txtEd.mk) g.appendChild(txtEd.mk); syncBar(); }
function anchSVG(){ var o='', sysBox=function(m){ var Y=MAP.systems[m.y]; return [m.L,Y.T,m.R-m.L,Y.B-Y.T]; }, vis=visibleLayers();
 MAP.ms.forEach(function(m,i){ var b=sysBox(m);
  o+='<rect x="'+b[0].toFixed(1)+'" y="'+b[1].toFixed(1)+'" width="'+b[2].toFixed(1)+'" height="'+b[3].toFixed(1)+'" fill="none" stroke="#1f6fe5" stroke-opacity=".35" stroke-dasharray="3 3"/>'+
   '<text x="'+(b[0]+3).toFixed(1)+'" y="'+(b[1]+11).toFixed(1)+'" font-size="10" fill="#1f6fe5" fill-opacity=".7" font-family="sans-serif">'+(i+1)+'</text>'; });
 MAP.systems.forEach(function(Y){ Y.staves.forEach(function(S){ o+='<rect x="0" y="'+S.top.toFixed(1)+'" width="6" height="'+(S.bot-S.top).toFixed(1)+'" fill="#1f6fe5" fill-opacity="'+(S.est?'.15':'.45')+'"/>'; }); });
 store.items.forEach(function(it){ if(!vis[it.layer]) return; var an=it.an||{}, k=an.k||(it.pg?'pg':'pt'), lab=LAB[an.kind||k]||'', c=it.c, P=geo[it.id]&&geo[it.id].pts; if(!P||!P.length) return;
  var xs=P.map(function(p){ return p[0]; }), ys=P.map(function(p){ return p[1]; }), bx=[Math.min.apply(null,xs),Math.min.apply(null,ys),Math.max.apply(null,xs),Math.max.apply(null,ys)];
  var mark=function(a){ var p=a&&resolve(a); if(p) o+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.5" fill="#fff" stroke="'+c+'" stroke-width="2"/>'; };
  var mbox=function(i){ var m=MAP.ms[i]; if(!m) return; var b=sysBox(m); o+='<rect x="'+b[0].toFixed(1)+'" y="'+b[1].toFixed(1)+'" width="'+b[2].toFixed(1)+'" height="'+b[3].toFixed(1)+'" fill="'+c+'" fill-opacity=".10" stroke="'+c+'" stroke-opacity=".6"/>'; };
  if(k==='meas'){ for(var i=an.m0;i<=an.m1;i++) mbox(i); }
  else if(k==='pt'||(!it.an&&it.at)){ mark(an.at||it.at); }
  else if(k==='grp'){ mark(an.aL); mark(an.aR); }
  else if(k==='span'){ mark(an.a0); mark(an.a1); }
  else if(k==='pts'&&an.P){ mark(an.P[0]); mark(an.P[an.P.length-1]); }
  o+='<text x="'+bx[0].toFixed(1)+'" y="'+(bx[1]-4).toFixed(1)+'" font-size="10" fill="'+c+'" font-family="sans-serif" paint-order="stroke" stroke="#fff" stroke-width="3">'+esc(lab)+'</text>'; });
 return o; }

/* ---------------- palette ----------------
   Une palette = une disposition de commandes (rangées sur grand écran, une ligne défilante sur téléphone).
   Les commandes sont décrites une fois (CTL_DEF) ; une palette se contente de les ranger.
   Une seule palette : celle de Soundslice (le choix de style de palette a été abandonné). */
var DEF_PRESETS=[{id:'p1',c:'#2b2b2b',w:0.16,op:1},{id:'p2',c:'#d7263d',w:0.24,op:1},{id:'p3',c:'#1f5fd6',w:0.24,op:1},{id:'p4',c:'#138a4a',w:0.24,op:1},
 {id:'p5',c:'#ffd400',w:1.7,op:0.4,hl:1},{id:'p6',c:'#ff5fa2',w:1.7,op:0.35,hl:1}];
var st={mode:'read', instant:true, tool:'draw', preset:'p1', presets:DEF_PRESETS.slice(), stamp:[String.fromCodePoint(0xE522),'m'], stampS:2.8, stampC:'#1d1d1f', coll:0, stpPos:null, shape:'slurU', shapeW:0.18, shapeC:{}, shapeO:{}, shpPos:null, textS:1, erS:1,
 ruler:false, anch:false, visible:true, palette:'soundslice', barY:null, top:false, favC:null, cpTab:'grid'};
try{ var pref=JSON.parse(localStorage.getItem('ssAnn3:prefs')||'{}'); ['preset','presets','stampS','stampC','coll','stpPos','stpSize','shpSize','shapeC','shapeO','shpPos','shape','shapeW','textS','erS','erW','miniTop','top','instant','tool','palette','barY','dock','zwM','zwK','favC','cpTab','pbank','tourDone','tips','lastAnn','selMode','lefty','barYc','noAsk','penSeen','fingerDraw','stLoupe','shLoupe','lpD','lpM','lpG'].forEach(function(k){ if(pref[k]!=null) st[k]=pref[k]; });
 if(pref.stampG){ var sg=STAMPS.filter(function(s){ return s[0]===pref.stampG; })[0]; if(sg) st.stamp=sg; } }catch(e){}
if(!st.favC) st.favC=['#1d1d1f','#d7263d','#f26a1b','#ffd400','#138a4a','#1f5fd6','#7b3fbf','#ff5fa2'];
if(st.tool==='pen'||st.tool==='hl') st.tool='draw';
if(!st.presets||!st.presets.length) st.presets=DEF_PRESETS.slice();
function savePrefs(){ try{ localStorage.setItem('ssAnn3:prefs',JSON.stringify({stLoupe:!!st.stLoupe,shLoupe:!!st.shLoupe,lpD:st.lpD,lpM:st.lpM,lpG:st.lpG,preset:st.preset,presets:st.presets,stampS:st.stampS,stampC:st.stampC,coll:st.coll,stpPos:st.stpPos,stampG:st.stamp[0],shape:st.shape,shapeW:st.shapeW,shapeC:st.shapeC,shapeO:st.shapeO,shpPos:st.shpPos,stpSize:st.stpSize,shpSize:st.shpSize,textS:st.textS,erS:st.erS,erW:st.erW,miniTop:st.miniTop,top:!!st.top,instant:!!st.instant,tool:st.tool,palette:st.palette,barY:st.barY,dock:st.dock,zwM:st.zwM,zwK:st.zwK,favC:st.favC,cpTab:st.cpTab,pbank:st.pbank,tourDone:st.tourDone,tips:st.tips,lastAnn:st.lastAnn,selMode:st.selMode,lefty:st.lefty,barYc:st.barYc,noAsk:st.noAsk,penSeen:st.penSeen,fingerDraw:st.fingerDraw})); }catch(e){} }
function curPreset(){ return st.presets.filter(function(p){ return p.id===st.preset; })[0]||st.presets[0]; }
function inkColor(){ return curPreset().c; } // couleur des symboles, formes et textes : celle du préréglage choisi
var ALLSHAPES=[['slurU','Liaison au-dessus'],['slurD','Liaison au-dessous'],['brL','Crochet ouvrant'],['brR','Crochet fermant'],['cresc','Crescendo'],['decresc','Decrescendo'],['line','Trait'],['arrow','Flèche'],['ellipse','Ovale'],['rect','Rectangle'],['staff','Portée'],['repeat','Barre de reprise'],['white','Cache blanc']], SHAPES=ALLSHAPES;
var SHI={slurU:'<path d="M3 16q9-11 18 0"/>',slurD:'<path d="M3 8q9 11 18 0"/>',slur:'<path d="M3 15q9-10 18 0"/>',brL:'<path d="M15 3H9v18h6"/>',brR:'<path d="M9 3h6v18H9"/>',cresc:'<path d="M20 7L4 12l16 5"/>',decresc:'<path d="M4 7l16 5-16 5"/>',line:'<path d="M5 19L19 5"/>',arrow:'<path d="M4 20L19 5M19 5h-7M19 5v7"/>',ellipse:'<ellipse cx="12" cy="12" rx="9" ry="5.5"/>',rect:'<rect x="4" y="6" width="16" height="12" rx="1"/>',staff:'<path d="M2 6h20M2 9h20M2 12h20M2 15h20M2 18h20" stroke-width="1.2"/>',repeat:'<circle cx="7" cy="10" r="1.3" fill="currentColor"/><circle cx="7" cy="14" r="1.3" fill="currentColor"/><path d="M11 4v16" stroke-width="1.3"/><path d="M15.5 4v16" stroke-width="3.5"/>',white:'<rect x="3" y="8" width="18" height="8" fill="#fff" stroke="#bbb" stroke-width="1"/>'};

var css=document.createElement('style');
css.textContent='#ssa3{position:fixed;left:50%;transform:translateX(-50%);bottom:70px;z-index:2147483001;display:flex;gap:4px;align-items:center;flex-wrap:nowrap;max-width:calc(100vw - 16px);padding:6px;border-radius:14px;background:rgba(28,28,32,.94);color:#fff;font:14px/1.2 -apple-system,system-ui,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35);-webkit-user-select:none;user-select:none;touch-action:manipulation}'+
'#ssa3 button{font:inherit;color:#fff;background:transparent;border:0;border-radius:9px;padding:0 8px;min-height:38px;min-width:38px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;flex:none;-webkit-touch-callout:none}'+
'#ssa3 button[aria-pressed=true]{background:#2f6fed}#ssa3 button:disabled{opacity:.35}#ssa3 .sep{width:1px;height:24px;background:rgba(255,255,255,.2);margin:0 2px;flex:none}'+
'#ssa3 .info{font-size:12px;opacity:.8;padding:0 4px}#ssa3 .sgap{flex:1}'+
'#ssa3 svg.i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'#ssa3.wide{flex-direction:column;align-items:stretch;gap:2px;padding:3px 10px 4px;left:0;right:0;top:0;bottom:auto;transform:none;max-width:none;border-radius:0;background:rgba(84,87,79,.97);box-shadow:0 2px 10px rgba(0,0,0,.3)}'+
'#ssa3.wide button{color:#62b9ec}#ssa3.wide button[aria-pressed=true]{background:rgba(255,255,255,.2)}#ssa3.wide .sep{background:rgba(255,255,255,.25);height:30px}#ssa3.wide .srow:first-child{border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:2px}'+
'#ssa3 button.ttl{color:#fff!important;font-weight:600;font-size:15px;max-width:52vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ssa3.wide button.ok,#ssa3.wide button.ko{background:transparent}#ssa3.wide button.ok svg.i,#ssa3.wide button.ko svg.i{width:26px;height:26px;stroke-width:2.4}'+
'#ssa3 .stb{display:inline-flex;align-items:center;justify-content:center;width:32px;height:27px;color:inherit}#ssa3 .stb svg{width:32px;height:27px}#ssa3 .stb{color:inherit;background:none}'+
'.ssa3stp{width:min(340px,calc(100vw - 12px));padding:0;background:#2c2d2a;color:#fff;overflow:hidden;border-radius:14px}.ssa3stp .sh{background:#3e403b;color:#fff;padding:4px 6px 6px;cursor:move;touch-action:none}.ssa3stp .grab{width:46px;height:5px;border-radius:3px;background:rgba(255,255,255,.55);margin:2px auto 4px}'+
'.ssa3stp .sh button{background:transparent;border:0;color:#fff;margin:0}.ssa3stp .sh .ttl{font-weight:600;font-size:16px}.ssa3stp .sh .x{background:rgba(255,255,255,.18);border-radius:50%;min-width:34px;min-height:34px}'+
'.ssa3stp .clist{background:#3e403b;padding:4px 8px 8px}.ssa3stp .clist button{display:block;width:100%;text-align:left;background:rgba(255,255,255,.08);color:#fff;border:0;margin:3px 0}.ssa3stp .clist button.on{background:#62b9ec}'+
'.ssa3stp .grid{overflow-x:hidden;align-content:start;display:grid;grid-template-columns:repeat(6,1fr);gap:2px;padding:6px;max-height:min(44vh,430px);overflow:auto;touch-action:pan-y}.ssa3stp .grid button{border:0;background:transparent;color:#fff;margin:0;min-height:44px;min-width:0;padding:2px;border-radius:8px}.ssa3stp .grid button.on{background:#4f5149;box-shadow:inset 0 0 0 2px #62b9ec}'+
'.ssa3stp .dots{display:flex;justify-content:center;gap:8px;padding:4px 0 6px}.ssa3stp .dots button{width:9px;height:9px;min-width:9px;min-height:9px;border-radius:50%;padding:0;margin:0;border:0;background:rgba(255,255,255,.3)}.ssa3stp .dots button.on{background:#fff}'+
'.ssa3stp .foot{background:#3e403b;color:#fff;display:flex;align-items:center;gap:8px;padding:8px 12px}.ssa3stp .foot input{width:120px;flex:none}.ssa3stp .val{min-width:24px;color:#62b9ec;font-weight:600}.ssa3stp .cw{width:30px;height:30px;min-width:30px;min-height:30px;border-radius:50%;border:2px solid #2c2d2a;margin:0;box-shadow:0 0 0 1px rgba(255,255,255,.5)}'+
'.ssa3stp .sws{flex-wrap:wrap;gap:5px;padding:8px 10px;background:#3e403b}'+
'.ssa3pop.ssa3stp.on{display:flex;flex-direction:column}.ssa3stp>*{flex:none}.ssa3stp.sized .grid,.ssa3stp.sized .list{flex:1 1 auto;min-height:0;max-height:none}.ssa3stp.sized .foot{margin-top:auto}'+
'.ssa3stp .rz{display:flex;justify-content:space-between;align-items:center;height:18px;background:#3e403b;padding:0 6px;flex:none;touch-action:none}.ssa3stp .rc{width:46px;height:5px;border-radius:3px;background:rgba(255,255,255,.5);cursor:ns-resize}'+
'.ssa3stp .rl,.ssa3stp .rr{width:16px;height:14px;cursor:nesw-resize;background:linear-gradient(135deg,transparent 45%,rgba(255,255,255,.55) 45%,rgba(255,255,255,.55) 55%,transparent 55%,transparent 70%,rgba(255,255,255,.55) 70%,rgba(255,255,255,.55) 80%,transparent 80%)}.ssa3stp .rl{transform:scaleX(-1);cursor:nwse-resize}.ssa3stp .rr{cursor:nwse-resize}.ssa3stp .rl{cursor:nesw-resize}.ssa3stp.sheet{box-sizing:border-box!important;margin:0!important;position:fixed;left:0!important;right:0!important;bottom:0!important;top:auto!important;width:100%!important;max-width:none!important;height:min(86vh,calc(100vh - 56px))!important;max-height:none!important;border-radius:22px 22px 0 0!important;box-shadow:0 -8px 30px rgba(0,0,0,.35)!important;transform:none}.ssa3stp.sheet.on{animation:ssa3drawer .32s cubic-bezier(.2,.8,.2,1)}.ssa3stp.sheet.closing{animation:ssa3drawerOut .26s cubic-bezier(.4,0,.8,.4) forwards}@keyframes ssa3drawer{from{transform:translateY(100%)}to{transform:translateY(0)}}@keyframes ssa3drawerOut{from{transform:translateY(0)}to{transform:translateY(100%)}}.ssa3stp.sheet .sh{cursor:default;padding:6px 10px 8px}.ssa3stp.sheet .rz{display:none!important}.ssa3stp.sheet .grid,.ssa3stp.sheet .list{flex:1 1 auto!important;min-height:0;max-height:none!important;grid-template-columns:repeat(5,1fr);gap:4px;padding:8px 10px}.ssa3stp.sheet .grid button{min-height:58px}.ssa3stp.sheet .grid button svg{width:52px;height:40px}.ssa3stp.sheet .foot{margin-top:auto;padding:10px 16px calc(12px + env(safe-area-inset-bottom))}.ssa3stp.sheet .foot input{flex:1;width:auto}'+
'.ssa3shp{width:min(300px,calc(100vw - 12px))}.ssa3shp .sh .ttl{flex:none;font-weight:600;font-size:16px;color:#fff}.ssa3shp .list{max-height:min(56vh,560px);overflow:auto;padding:4px 6px}'+
'.ssa3shp .srow2{display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:9px;cursor:pointer;min-height:44px}.ssa3shp .srow2.on{background:#3e403b}.ssa3shp .srow2{color:#fff}.ssa3shp .ck{color:#62b9ec}.ssa3shp .si{width:46px;height:34px}.ssa3shp .ck{width:16px;font-weight:700}'+
'.ssa3shp .op{width:34px;height:34px;min-width:34px;min-height:34px;border-radius:50%;border:2px solid #62b9ec;color:#62b9ec;background:transparent;font-size:9px;letter-spacing:1px;margin:0;padding:0}.ssa3shp span.op{border:0}'+
'.ssa3shp .dot{width:30px;height:30px;min-width:30px;min-height:30px;border-radius:50%;border:2px solid #2c2d2a;box-shadow:0 0 0 1px rgba(255,255,255,.5);margin:0;padding:0}.ssa3shp .opts{display:flex;gap:4px;align-items:center;padding:2px 8px 6px 58px}.ssa3shp .ol{font-weight:600;margin-right:auto}.ssa3shp .opts button{min-height:32px;background:#45473f;color:#fff;border:0;border-radius:8px;padding:0 10px}.ssa3shp .opts button.on{color:#62b9ec}'+
'.ssa3pop.ssa3brush{width:min(320px,calc(100vw - 12px));padding:0;background:#2c2d2a;color:#fff;overflow:hidden;border-radius:14px}.ssa3brush .bh{background:#3e403b;text-align:center;font-weight:600;font-size:17px;padding:12px}'+
'.ssa3brush .bpv{background-color:#fff;background-image:linear-gradient(45deg,#ddd 25%,transparent 25%,transparent 75%,#ddd 75%),linear-gradient(45deg,#ddd 25%,transparent 25%,transparent 75%,#ddd 75%);background-size:16px 16px;background-position:0 0,8px 8px}'+
'.ssa3pop.ssa3brush .bs{padding:8px 14px;margin:0;border-bottom:1px solid rgba(255,255,255,.1)}.ssa3brush .bl{font-weight:600;font-size:14px;margin:4px 0 2px;color:#fff;min-width:0}.ssa3brush input[type=range]{width:100%;accent-color:#62b9ec}'+
'.ssa3brush .bv{min-width:34px;height:34px;border-radius:50%;border:2px solid rgba(255,255,255,.3);display:inline-flex;align-items:center;justify-content:center;color:#62b9ec;font-weight:600}'+
'.ssa3brush .hue{-webkit-appearance:none;appearance:none;height:8px;border-radius:4px;background:linear-gradient(90deg,red,#ff0,lime,cyan,blue,#f0f,red)}'+
'.ssa3brush .cw{width:30px;height:30px;min-width:30px;min-height:30px;border-radius:50%;border:2px solid #2c2d2a;box-shadow:0 0 0 1px rgba(255,255,255,.5);margin:0}.ssa3brush .bsw{flex-wrap:wrap;gap:5px;padding:8px 14px}'+
'.ssa3brush .tg{width:52px;height:30px;min-height:30px;border-radius:15px;background:#666;border:0;position:relative;margin:0}.ssa3brush .tg span{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#ddd;transition:left .15s}.ssa3brush .tg.on{background:#34c759}.ssa3brush .tg.on span{left:25px;background:#fff}'+
'.ssa3pop,.ssa3pop *{scrollbar-width:none}.ssa3pop::-webkit-scrollbar,.ssa3pop *::-webkit-scrollbar{display:none;width:0;height:0}'+
'.ssa3vtr{position:fixed;z-index:2147483004;width:4px;border-radius:2px;background:rgba(255,255,255,.12);pointer-events:none;display:none}.ssa3vth{width:4px;border-radius:2px;background:rgba(255,255,255,.6)}'+
'.ssa3vdn{position:fixed;z-index:2147483004;display:none;align-items:center;justify-content:center;width:34px;height:34px;min-width:0;min-height:0;padding:0;margin:0;border:1px solid rgba(255,255,255,.25);border-radius:50%;background:#43444e;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.45);cursor:pointer;animation:ssa3bob 1.6s ease-in-out infinite}.ssa3vdn svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}@keyframes ssa3bob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}'+
'html.ssa3ss .ssa3pop input[type=range],html .ssa3pop input[type=range]{-webkit-appearance:none!important;appearance:none!important;height:28px;background:transparent!important;margin:0;padding:0;border:0}'+
'html.ssa3ss .ssa3pop input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;border:0;background:linear-gradient(90deg,#ea6b24 var(--p,50%),rgba(255,255,255,.22) var(--p,50%))}'+
'html.ssa3ss .ssa3pop input[type=range]::-moz-range-track{height:4px;border-radius:2px;border:0;background:linear-gradient(90deg,#ea6b24 var(--p,50%),rgba(255,255,255,.22) var(--p,50%))}'+
'html.ssa3ss .ssa3pop input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-10px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.45)}'+
'html.ssa3ss .ssa3pop input[type=range]::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.45)}'+
'html.ssa3ss .ssa3pop input[type=range].hue::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:linear-gradient(90deg,red,#ff0,lime,cyan,blue,#f0f,red)}html.ssa3ss .ssa3pop input[type=range].hue::-webkit-slider-thumb{margin-top:-8px}html.ssa3ss .ssa3pop input[type=range].hue::-moz-range-track{height:8px;border-radius:4px;background:linear-gradient(90deg,red,#ff0,lime,cyan,blue,#f0f,red)}'+
'.ssa3brush .bf2{display:flex;justify-content:space-between;gap:6px;padding:8px 10px;background:#3e403b}.ssa3brush .bf2 button{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border:0;border-radius:8px;background:transparent;margin:0;font:600 11px proxima-nova,helvetica,arial,sans-serif;white-space:nowrap}.ssa3brush .bf2 svg.i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'html .ssa3pop.ssa3brush .bf2 button,html.ssa3ss .ssa3pop.ssa3brush .bf2 button{color:#fff!important;background:transparent!important}html.ssa3ss .ssa3pop.ssa3brush .bf2 button:active{background:rgba(255,255,255,.12)!important}html.ssa3ss .ssa3pop.ssa3brush .bf2 button:disabled{opacity:.35}'+
'#ssa3.wide .pre{min-width:40px}#ssa3.wide .pre[aria-pressed=true]{background:transparent;box-shadow:none}#ssa3 .pre[aria-pressed=true] svg circle.bg{stroke:#62b9ec;stroke-width:3}'+
'#ssa3 .srow{display:flex;align-items:center;gap:3px;margin:0;padding:0;min-height:0;height:auto}'+
'#ssa3 .grip{cursor:ns-resize;opacity:.55;min-width:30px;touch-action:none}#ssa3 .strip{display:flex;gap:3px;overflow-x:auto;max-width:330px;scrollbar-width:none;flex:1 1 auto;min-width:0}#ssa3 .strip::-webkit-scrollbar{display:none}'+
'#ssa3 .pre{min-width:40px;padding:0}#ssa3.compact .pre[aria-pressed=true]{background:rgba(255,255,255,.22)}'+
'#ssa3 .bf,#ssa3 .bs{display:flex;gap:3px;align-items:center}#ssa3 .bf{flex:none;padding-right:4px;margin-right:2px;border-right:1px solid rgba(255,255,255,.2)}#ssa3 div.bs+.bf{padding-right:0;margin-right:0;border-right:0;padding-left:4px;margin-left:2px;border-left:1px solid rgba(255,255,255,.2)}'+
'#ssa3 div.bs{flex:1;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none;min-width:0}#ssa3 div.bs::-webkit-scrollbar{display:none}#ssa3 .bs .strip{max-width:none;overflow:visible;flex:none}'+
'#ssa3 button.ok{background:#1f8a4c}#ssa3 button.ko{background:rgba(255,255,255,.12)}'+
'#ssa3.compact{left:8px;right:8px;transform:none;bottom:calc(64px + env(safe-area-inset-bottom));padding:4px;gap:2px}'+
'#ssa3mini .mlab{margin-left:12px;font:600 15px proxima-nova,helvetica,arial,sans-serif;letter-spacing:.1px}@media (max-width:700px),(max-height:500px){#ssa3mini .mlab{display:none}}'+
'#ssa3.top{bottom:auto;top:calc(8px + env(safe-area-inset-top))}#ssa3mini.top{bottom:auto;top:calc(8px + env(safe-area-inset-top))}'+
'.ssa3pop.ssa3cp{width:min(330px,calc(100vw - 12px));padding:0;background:#2c2d2a;color:#fff;border-radius:14px;overflow:hidden;z-index:2147483003}#ssa3color .cph{display:flex;align-items:center;padding:8px 10px;background:#3e403b;font-weight:600;font-size:16px}#ssa3color .cph span{flex:1;text-align:center}#ssa3color button{margin:0;min-height:0;min-width:0;padding:0;border:0;background:none;color:#fff;font:inherit;cursor:pointer}#ssa3color .cpe,#ssa3color .x{width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.12);display:inline-flex;align-items:center;justify-content:center}#ssa3color .cpe svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#ssa3color .cpseg{display:flex;margin:10px;background:#45473f;border-radius:9px;padding:2px}#ssa3color .cpseg button{flex:1;padding:6px 0;border-radius:7px;font-size:13px;font-weight:600}#ssa3color .cpseg button.on{background:#6b6d64}#ssa3color .cpg{display:grid;grid-template-columns:repeat(12,1fr);margin:0 10px;border-radius:8px;overflow:hidden}#ssa3color .cpg button{aspect-ratio:1;border-radius:0}#ssa3color .cpg button.on{outline:3px solid #fff;outline-offset:-3px;position:relative;z-index:1;border-radius:3px}#ssa3color .cps{display:block;width:calc(100% - 20px);margin:0 10px;aspect-ratio:14/9;border-radius:8px;touch-action:none;cursor:crosshair}#ssa3color .cpsl{padding:0 14px}#ssa3color .cpsl .bl{font-weight:600;font-size:13px;margin:6px 0 2px}#ssa3color .cpsl .row{display:flex;align-items:center;gap:8px;padding:0;min-height:0;height:auto}#ssa3color .cpsl input[type=range]{-webkit-appearance:none;appearance:none;flex:1;height:26px;border-radius:13px;margin:0}#ssa3color .cpsl input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:50%;background:transparent;border:3px solid #fff;box-shadow:0 0 2px #000}#ssa3color .cpsl .n{width:30px;text-align:right;font-variant-numeric:tabular-nums;font-size:13px}#ssa3color .cphx{margin-top:10px}#ssa3color .cphex{width:84px;background:#45473f;color:#fff;border:0;border-radius:7px;padding:6px 8px;font:14px ui-monospace,monospace;text-transform:uppercase}#ssa3color .cpfoot{display:flex;align-items:center;gap:10px;padding:10px;margin-top:10px;border-top:1px solid rgba(255,255,255,.12)}#ssa3color .cpcur{width:44px;height:44px;border-radius:9px;flex:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}#ssa3color .cpfav{display:flex;flex-wrap:wrap;gap:6px;flex:1}#ssa3color .cpfav button{width:26px;height:26px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}#ssa3color .cpfav button.on{box-shadow:0 0 0 2px #2c2d2a,0 0 0 4px #fff}#ssa3color .cpfav .add{background:rgba(255,255,255,.15);font-size:18px;line-height:26px;text-align:center}'+
'html.ssa3ss #ssa3.wide .srow:first-child{position:relative}html.ssa3ss #ssa3.wide .srow:first-child .ttl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:44%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}html.ssa3ss #ssa3 #ssa3tt{white-space:nowrap}html.ssa3ss #ssa3 .tln{font-weight:400;opacity:.85}html.ssa3ss #ssa3 .tli{display:inline-flex;vertical-align:-3px;margin:0 3px 0 1px}html.ssa3ss #ssa3 .tli svg{width:16px;height:16px}html.ssa3ss #ssa3.wide{left:8px!important;right:8px!important}#ssa3.compact.two{flex-direction:column;align-items:stretch;gap:2px}#ssa3zw,#ssa3zwf,#ssa3zw *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#ssa3zw{position:fixed;z-index:2147482998;background:#fff;border-radius:12px;box-shadow:0 6px 26px rgba(0,0,0,.35);overflow:hidden;touch-action:none;border:1px solid rgba(0,0,0,.15)}#ssa3zw canvas,#ssa3zw svg{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none}#ssa3zw svg{pointer-events:none}#ssa3zw .zwh{position:absolute;bottom:0;width:48px;height:38px;margin-left:-24px;cursor:ew-resize;z-index:3;touch-action:none}#ssa3zw .zwh:after{content:"";position:absolute;left:11px;bottom:4px;width:26px;height:24px;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 26 24%27%3E%3Cpath d=%27M13 1.5L24 10v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V10z%27 fill=%27%234a90e2%27 stroke=%27%234a90e2%27 stroke-width=%272%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/contain no-repeat;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}#ssa3zw .zwm{position:absolute;top:0;bottom:0;right:0;width:20%;background:rgba(74,163,255,.12);border-left:1px dashed rgba(74,163,255,.6);pointer-events:none}#ssa3zw .zwb{position:absolute;top:6px;right:6px;display:flex;gap:2px;background:rgba(40,40,46,.88);border-radius:10px;padding:2px}#ssa3zw .zwb button{width:36px;height:32px;border:0;background:none;color:#fff;font:600 16px -apple-system,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;border-radius:8px;cursor:pointer}#ssa3zw .zwb button svg.i{width:18px;height:18px;stroke:#fff}#ssa3zwf .zws{position:absolute;left:-7px;width:4px;border-radius:2px;background:#4aa3ff;pointer-events:none}#ssa3zw .zws{position:absolute;left:0;width:5px;background:#4aa3ff;opacity:.8;pointer-events:none;border-radius:0 3px 3px 0}#ssa3zwf .zwr{position:absolute;right:-14px;bottom:-14px;width:30px;height:30px;cursor:nwse-resize;touch-action:none}#ssa3zwf .zwr:after{content:"";position:absolute;left:7px;top:7px;width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid #4aa3ff;box-shadow:0 1px 3px rgba(0,0,0,.3)}#ssa3zwf.rs{background:rgba(74,163,255,.14)}#ssa3zwf{position:fixed;z-index:2147482997;border:2px solid #4aa3ff;border-radius:6px;background:rgba(74,163,255,.06);box-shadow:0 0 0 1px rgba(255,255,255,.7);cursor:move;touch-action:none}#ssa3.ssa3back,#ssa3mini.ssa3back{z-index:5!important}#ssa3docks{position:fixed;inset:0;z-index:2147483000;pointer-events:none;display:none}#ssa3docks i{position:fixed;border-radius:10px;background:rgba(127,127,127,.35);transition:background .15s}#ssa3docks i.on{background:rgba(127,127,127,.7)}#ssa3.wide.dragging{opacity:.92;box-shadow:0 12px 34px rgba(0,0,0,.45)!important;border-radius:14px!important}#ssa3.wide.vert{flex-direction:row;align-items:flex-start;padding:8px 3px!important;bottom:auto;border-radius:16px!important;overflow:hidden}#ssa3.wide.vert .srow{flex-direction:column;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;max-height:inherit;padding:0 2px}#ssa3.wide.vert .srow::-webkit-scrollbar{display:none}#ssa3.wide.vert .srow:first-child{border-bottom:0;border-right:0;padding:0}#ssa3.wide.vert .srow+.srow{padding:0 0 0 3px}#ssa3.wide.vert.slim{padding-left:1px!important;padding-right:1px!important}#ssa3.wide.vert.slim button{min-width:30px;width:30px;min-height:32px;padding:0}#ssa3.wide.vert.slim .pre{min-width:30px;width:30px}#ssa3.wide.vert.slim .pre svg{width:26px;height:26px}#ssa3.wide.vert.slim svg.i{width:17px;height:17px}#ssa3.wide.vert.slim .sep{width:20px}#ssa3.wide.vert.slim .srow{padding:0!important}#ssa3.wide.vert.slim .stb,#ssa3.wide.vert.slim .stb svg{width:28px;height:23px}#ssa3.wide.vert.tight button{min-height:30px;height:30px}#ssa3.wide.vert.tight .pre svg{width:24px;height:24px}#ssa3.wide.vert.tight .sep{margin:1px 0}#ssa3.wide.vert.tight svg.i{width:17px;height:17px}#ssa3.wide.vert.slim .grab:after{width:20px;margin-left:-10px}#ssa3.wide.vert{width:auto!important;padding-top:6px!important}#ssa3.wide{padding-top:4px!important}#ssa3.wide .grab{position:absolute;left:50%;width:120px;margin-left:-60px;top:0;height:14px;cursor:grab;touch-action:none;z-index:2}#ssa3.wide.vert .grab{left:0;right:0;width:auto;margin-left:0;height:16px}#ssa3.wide .grab:after{content:"";position:absolute;left:50%;top:6px;width:28px;height:4px;margin-left:-14px;border-radius:2px;background:rgba(255,255,255,.35)}#ssa3.wide.vert .sep{width:26px;height:1px;margin:2px 0}#ssa3.wide.vert .strip{flex-direction:column;max-width:none;overflow:visible;flex:none}#ssa3.wide.vert .ttl,#ssa3.wide.vert .gap,#ssa3.wide.vert .shl,#ssa3.wide.vert .shr{display:none!important}#ssa3learn{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:15px/1.35 -apple-system,system-ui,sans-serif}#ssa3learn .card{position:relative;background:#43444e;color:#fff;border-radius:16px;padding:14px;width:min(560px,calc(100vw - 16px));box-shadow:0 12px 40px rgba(0,0,0,.45)}#ssa3learn .hd{margin:0 30px 10px 2px}#ssa3learn .pg{float:right;opacity:.7;font-size:13px}#ssa3learn canvas{display:block;width:100%;height:auto;background:#fff;border-radius:10px;touch-action:none}#ssa3learn .bt{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}#ssa3learn button{font:inherit;color:#fff;background:rgba(255,255,255,.14);border:0;border-radius:9px;padding:8px 14px;cursor:pointer}#ssa3learn button.ok{background:#ea6b24}#ssa3learn .x{position:absolute;right:8px;top:8px;padding:4px 10px}#ssa3learn p{font-size:12.5px;opacity:.8;margin:10px 2px 0}#ssa3learn .lk{background:none;padding:0;text-decoration:underline;font-size:12.5px}#ssa3.compact.two .grab{position:absolute;left:50%;top:0;width:70px;height:12px;transform:translateX(-50%);cursor:ns-resize;touch-action:none}#ssa3.compact.two .grab:after{content:"";position:absolute;left:17px;right:17px;top:4px;height:4px;border-radius:2px;background:var(--lcol,rgba(255,255,255,.35))}#ssa3.compact.two.one,html.ssa3ss #ssa3.compact.two.one{padding:1px 2px!important;touch-action:none}#ssa3.compact.two.one .srow{display:flex;align-items:center;gap:1px;min-width:0;border:0;padding:0}#ssa3.compact.two.one .bs{flex:1 1 0;min-width:0;touch-action:pan-x;gap:1px}#ssa3.compact.two.one button{min-width:34px;min-height:34px;height:34px;padding:0 2px}#ssa3.compact.two.one .pre{min-width:32px}#ssa3.compact.two.one .pre svg{width:28px;height:28px}#ssa3.compact.two.one svg.i{width:20px;height:20px}#ssa3.compact.two.one .lchb{flex:none;min-width:30px;padding:0 4px}#ssa3.compact.two.one .lch{padding:6px;background:none}#ssa3.compact.two.one .lcn{display:none}#ssa3.compact.two.one .lcd{width:12px;height:12px}#ssa3.compact.two.one .grab{height:10px}#ssa3.compact.two.one .grab:after{top:3px}#ssa3.compact.two .lchb{flex:1 1 auto;min-width:0;justify-content:center;padding:0 4px}#ssa3 .lch{display:inline-flex;align-items:center;gap:6px;max-width:100%;min-width:0;padding:4px 10px;border-radius:12px;background:rgba(255,255,255,.1)}#ssa3 .lcd{width:9px;height:9px;border-radius:50%;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.25)}#ssa3 .lcn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600}#ssa3 .lch.lpulse{animation:ssa3lp .6s ease}@keyframes ssa3lp{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}#ssa3more .mtools{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:0 0 8px}#ssa3more .mtools button.mt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;padding:6px 2px;margin:0;border-radius:10px;background:rgba(127,127,127,.12)}#ssa3more .mtools button.mt.on{background:rgba(234,107,36,.25)}#ssa3more .mtools small{font-size:11px;opacity:.85}#ssa3more .mtools svg.i{width:22px;height:22px}html.ssa3ss #ssa3.compact.two{max-width:none!important;border-radius:0!important;padding:12px 0 3px!important;box-shadow:0 -2px 12px rgba(0,0,0,.25)!important}html.ssa3ss #ssa3.compact.two .srow,html.ssa3ss #ssa3.compact.two .sbot{padding:0 2px}html.ssa3ss #ssa3.compact.two .sbot button{padding:0 4px}#ssa3.compact.two .sbot{display:flex;align-items:center;gap:2px;min-width:0;justify-content:space-between}#ssa3.compact.two .sbot .strip{max-width:none;flex:1 1 0}#ssa3.compact.two .srow{min-width:0}#ssa3.compact.two .ttl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;text-align:left;justify-content:flex-start}#ssa3.compact.two #ssa3tt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ssa3 .strip button.pre{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;transition:transform .15s}#ssa3 .strip button.pre.lift{transition:none;z-index:3;position:relative;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}#ssa3{--ssbar:#1c1c20}#ssa3.wide{--ssbar:#54574f}html.ssa3ss #ssa3{--ssbar:#43444e}#ssa3 button.shl,#ssa3 button.shr{position:absolute;z-index:2;display:none;min-width:0;min-height:0;width:26px;padding:0;margin:0;border-radius:0;font-size:26px;line-height:1;font-weight:300;color:#fff;align-items:center}#ssa3 button.shl{justify-content:flex-start;padding-left:2px;background:linear-gradient(90deg,var(--ssbar) 45%,rgba(0,0,0,0))}#ssa3 button.shr{justify-content:flex-end;padding-right:2px;background:linear-gradient(270deg,var(--ssbar) 45%,rgba(0,0,0,0))}html.ssa3ss #ssa3 button.shl,html.ssa3ss #ssa3 button.shr{border-radius:0!important;background-color:transparent!important}'+
'#ssa3 .lyi .ssa3ln.dot{min-width:0;width:10px;height:10px;padding:0;right:-4px;top:auto;bottom:-3px;border-radius:50%;font-size:0;box-shadow:0 0 0 2px var(--ssbar),0 0 0 3px rgba(255,255,255,.35)}#ssa3 #ssa3tt .lcd{display:inline-block;vertical-align:0;margin:0 5px 0 4px;width:10px;height:10px}#ssa3.wide .grab:after,#ssa3.wide.vert.slim .grab:after{background:var(--lcol,rgba(255,255,255,.35));opacity:.9}#ssa3.wide.vert .grab:after{width:20px;margin-left:-10px;height:5px;top:5px}'+
'#ssa3tour{position:fixed;inset:0;z-index:2147483006;font:14px/1.4 -apple-system,system-ui,sans-serif}#ssa3tour.dim{background:rgba(0,0,0,.5)}#ssa3tour .hole{position:fixed;border-radius:10px;box-shadow:0 0 0 9999px rgba(0,0,0,.5),0 0 0 3px #62b9ec;transition:all .25s;pointer-events:none}#ssa3tour .bub,.ssa3tip{position:fixed;width:min(320px,calc(100vw - 16px));background:#2c2d2a;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.4);box-sizing:border-box;font:14px/1.4 -apple-system,system-ui,sans-serif}.ssa3tip{z-index:2147483005}#ssa3tour b,.ssa3tip b{display:block;font-size:16px;margin-bottom:4px}#ssa3tour p,.ssa3tip p{margin:0 0 10px;color:rgba(255,255,255,.85)}#ssa3tour .tg,.ssa3tip .tg{display:block;width:120px;height:70px;margin:0 auto 6px;background:rgba(255,255,255,.06);border-radius:10px}#ssa3tour .tg.sc,.ssa3tip .tg.sc{width:100%;height:auto;aspect-ratio:240/110;background:none}#ssa3tour .nav,.ssa3tip .nav{display:flex;align-items:center;gap:8px;justify-content:flex-end}#ssa3tour .nav span{margin-right:auto;color:rgba(255,255,255,.5);font-size:12px}#ssa3tour button,.ssa3tip button{font:600 14px -apple-system,system-ui,sans-serif;border:0;border-radius:9px;padding:8px 12px;background:#45473f;color:#fff;cursor:pointer;margin:0;min-height:0;min-width:0}#ssa3tour button[data-a=skip]{background:none;color:rgba(255,255,255,.6);padding-left:0}#ssa3tour button.ok,.ssa3tip button.ok{background:#62b9ec}html.ssa3ss #ssa3tour .bub,html.ssa3ss .ssa3tip{background:#43444e;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.4);border-radius:14px}html.ssa3ss #ssa3tour p,html.ssa3ss .ssa3tip p{color:rgba(255,255,255,.85)}html.ssa3ss #ssa3tour button,html.ssa3ss .ssa3tip button{background:rgba(255,255,255,.12);color:#fff}html.ssa3ss #ssa3tour button.ok,html.ssa3ss .ssa3tip button.ok{background:#ea6b24;color:#fff}html.ssa3ss #ssa3tour .hole{box-shadow:0 0 0 9999px rgba(0,0,0,.5),0 0 0 3px #ea6b24}'+
'.ssa3pop.ssa3selbar{padding:4px;background:#1f1f1f;border-radius:12px;max-width:none}#ssa3sel .sb,.ssa3selbar .sb{display:flex;gap:2px;align-items:center}.ssa3selbar button{margin:0!important;min-height:44px;min-width:48px;border:0!important;background:transparent!important;color:#fff!important;border-radius:9px!important;display:inline-flex;align-items:center;justify-content:center;padding:0 8px}.ssa3selbar button.on{background:#e9e9ea!important;color:#1f1f1f!important}.ssa3selbar button.t{font-weight:600;font-size:14px}.ssa3selbar .lb{margin-left:6px;font:600 14px -apple-system,system-ui,sans-serif}.ssa3selbar svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.ssa3selbar .adj{display:flex;flex-direction:column;padding:8px 12px 4px;width:min(300px,80vw);color:#fff}.ssa3selbar .adj label{font-weight:600;font-size:14px;margin-top:6px;color:#fff!important}.ssa3selbar .adj input{width:100%;accent-color:#62b9ec}#ssa3selmode{min-width:min(330px,calc(100vw - 24px));max-width:calc(100vw - 20px)!important;box-sizing:border-box}html #ssa3selmode .ssa3pills svg,html.ssa3ss #ssa3selmode .ssa3pills svg{stroke:#fff!important;fill:none!important;width:30px;height:16px}#ssa3selmode .ssa3pills svg.sq{width:26px;height:18px}#ssa3selmode svg{width:34px;height:34px;fill:none;stroke:#62b9ec;stroke-width:1.6}html.ssa3ss .ssa3pop.ssa3selbar,html.ssa3ss #ssa3sel.ssa3pop.ssa3selbar{background:#43444e!important;box-shadow:0 6px 20px rgba(67,68,78,.35)!important}html.ssa3ss .ssa3pop.ssa3selbar svg{stroke:currentColor!important}html.ssa3ss .ssa3selbar button,html.ssa3ss #ssa3sel.ssa3selbar button{color:#fff!important;border:0!important;background:transparent!important}html.ssa3ss .ssa3selbar button.on,html.ssa3ss #ssa3sel.ssa3selbar button.on{background:#fff!important;color:#43444e!important}html.ssa3ss .ssa3selbar .adj label{color:#fff!important}html.ssa3ss #ssa3selmode svg{stroke:#ea6b24}'+
'.ssa3reord{position:fixed;z-index:2147483006;background:#2c2d2a;color:#fff;border-radius:14px;padding:8px 10px 10px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:12px -apple-system,system-ui,sans-serif;pointer-events:none}.ssa3reord .rt{opacity:.7;margin:0 2px 6px}.ssa3reord .rr{display:flex;gap:8px}.ssa3reord .pre{display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;transition:transform .15s}.ssa3reord .pre svg{width:40px;height:40px}.ssa3reord .pre.lift{transition:none;transform:scale(1.15);filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}.ssa3reord.ss{background:#43444e;border-radius:14px}'+
'#ssa3cancel{min-width:260px;padding:0!important;overflow:hidden;text-align:center}#ssa3cancel .cq{padding:14px 12px 8px;font-size:15px;opacity:.85}#ssa3cancel .ca{display:inline-flex;align-items:center;gap:10px;margin:0 auto 12px;padding:6px 8px 6px 14px;border-radius:20px;background:rgba(255,255,255,.08);color:#62b9ec;font-weight:600;min-width:0}#ssa3cancel .ca input{display:none}#ssa3cancel .ca i{width:42px;height:26px;border-radius:13px;background:rgba(255,255,255,.2);position:relative;transition:background .15s}#ssa3cancel .ca i:after{content:"";position:absolute;left:2px;top:2px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .15s}#ssa3cancel .ca input:checked+i{background:#34c759}#ssa3cancel .ca input:checked+i:after{left:18px}#ssa3cancel button{display:block;width:100%;margin:0!important;border:0!important;border-top:1px solid rgba(255,255,255,.12)!important;border-radius:0!important;background:none!important;min-height:52px;font-size:18px}#ssa3cancel .cd{color:#ff453a!important}#ssa3cancel .cc{color:#62b9ec!important;font-weight:600}html.ssa3ss #ssa3cancel .ca{background:rgba(255,255,255,.1);color:#f3a42d}html.ssa3ss #ssa3cancel button{border-top-color:rgba(255,255,255,.12)!important}html.ssa3ss #ssa3cancel .cc{color:#ea6b24!important}html.ssa3ss #ssa3cancel .cd{color:#d7263d!important}'+
'.ssa3pop{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}'+
'#ssa3eraser{min-width:min(320px,calc(100vw - 24px));box-sizing:border-box}html #ssa3text.ssa3pop,html.ssa3ss #ssa3text.ssa3pop{left:0;right:0;width:auto!important;max-width:none!important;box-sizing:border-box;padding:5px 10px!important;border-radius:0!important;box-shadow:0 -1px 0 rgba(255,255,255,.1)!important;background:#43444e!important;font-family:proxima-nova,helvetica,arial,sans-serif!important}#ssa3text .tin{position:absolute;left:12px;bottom:4px;width:2px;height:2px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none}#ssa3text .tbar{display:flex;align-items:center;gap:6px}#ssa3text .tcs{display:inline-flex;align-items:center;flex-wrap:wrap}#ssa3text .tc{position:relative}html.ssa3ss #ssa3text.ssa3pop button.tcadd{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35)}html.ssa3ss #ssa3text.ssa3pop button.tcadd svg.i{width:18px;height:18px}#ssa3text .tbr{display:none}#ssa3text .tact{display:flex;align-items:center;flex:none}#ssa3text .tfmt{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;min-height:44px;flex:1;min-width:0}#ssa3text .tfmt::-webkit-scrollbar{display:none}html.ssa3ss #ssa3text.ssa3pop button{background:transparent!important;border-radius:8px!important;color:#fff!important}#ssa3text .tsz{display:inline-flex;align-items:center;flex:none}#ssa3text .tsz button{width:36px;min-width:36px;height:40px;font-size:22px;font-weight:300}#ssa3text .tszv{min-width:28px;text-align:center;font:500 16px -apple-system,system-ui,sans-serif}#ssa3text .tb{width:42px;min-width:42px;height:40px;font:19px -apple-system,system-ui,sans-serif;flex:none}html.ssa3ss #ssa3text.ssa3pop button.tb.on{background:rgba(255,255,255,.16)!important}#ssa3text .tb i{font-family:Georgia,serif}#ssa3text .tsep{width:1px;height:26px;background:rgba(255,255,255,.18);margin:0 8px;flex:none}#ssa3text .tgap{flex:1;min-width:8px}@media (max-width:700px),(max-height:500px){html #ssa3eraser .ssa3pills button.pill,html.ssa3ss #ssa3eraser .ssa3pills button.pill,html #ssa3selmode .ssa3pills button.pill,html.ssa3ss #ssa3selmode .ssa3pills button.pill{height:36px!important;padding:0 10px!important;gap:6px!important;font-size:14px!important;min-width:0}.ssa3pills{gap:8px;padding:2px 0 4px}.ssa3pills svg{width:24px}#ssa3eraser .erc{width:48px;height:48px}#ssa3eraser .erc i{max-width:100%;max-height:100%}#ssa3eraser .ers{gap:10px;padding:2px 4px 6px}}#ssa3 button.na,#ssa3more button.na{opacity:.35}@media (max-width:380px){html #ssa3eraser .ssa3pills button.pill,html.ssa3ss #ssa3eraser .ssa3pills button.pill,html #ssa3selmode .ssa3pills button.pill,html.ssa3ss #ssa3selmode .ssa3pills button.pill{padding:0 8px!important;gap:5px!important;font-size:13px!important}.ssa3pills svg,html #ssa3selmode .ssa3pills svg,html.ssa3ss #ssa3selmode .ssa3pills svg{width:20px!important}.ssa3pills svg.sq{width:18px!important}.ssa3pills{gap:6px}}@media (max-width:560px){#ssa3text .tfmt{flex-wrap:wrap;overflow:visible;row-gap:2px}#ssa3text .tbr{display:block;flex-basis:100%;height:0}#ssa3text .tsep{display:none}#ssa3text .tb{width:36px;min-width:36px}#ssa3text .tsz button{width:30px;min-width:30px}html.ssa3ss #ssa3text.ssa3pop button.tc{width:34px!important;min-width:34px}html.ssa3ss #ssa3text.ssa3pop button.tc svg{width:28px;height:28px}#ssa3text .tok,#ssa3text .tko,#ssa3text .tdel{width:42px;min-width:42px;margin-left:2px}#ssa3text .tact .tsep2{display:none}#ssa3text .tact{flex-direction:column;gap:4px}}html.ssa3typing #ssa3,html.ssa3typing #ssa3mini{visibility:hidden!important}#ssa3text .tprev{display:none}#ssa3text.hid .tprev{display:block;flex:0 1 auto;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:6px 12px;margin-right:6px;border-radius:8px;background:rgba(255,255,255,.1);font:16px -apple-system,system-ui,sans-serif;color:#fff}html.ssa3ss #ssa3text.ssa3pop button.tc{width:36px!important;min-width:36px;height:36px;border-radius:50%!important;padding:0;flex:none;margin:0 2px;display:inline-flex;align-items:center;justify-content:center;background:transparent!important}html.ssa3ss #ssa3text.ssa3pop button.tc svg{width:30px;height:30px}html.ssa3ss #ssa3text.ssa3pop button.tc.on{box-shadow:inset 0 0 0 2.5px #ea6b24}#ssa3text .tok,#ssa3text .tko,#ssa3text .tdel{width:42px;min-width:42px;height:38px;padding:0;display:inline-flex;align-items:center;justify-content:center;flex:none;margin-left:4px}html.ssa3ss #ssa3text.ssa3pop button.tok,html.ssa3ss #ssa3text.ssa3pop button.tko,html.ssa3ss #ssa3text.ssa3pop button.tdel{border-radius:6px!important}html.ssa3ss #ssa3text.ssa3pop button.tok{background:#ea6b24!important}html.ssa3ss #ssa3text.ssa3pop button.tko,html.ssa3ss #ssa3text.ssa3pop button.tdel{background:transparent!important}#ssa3text .tact svg.i{width:26px!important;height:26px!important;stroke-width:2.4!important}#ssa3text .tact .tsep2{width:1px;height:26px;background:rgba(255,255,255,.18);margin:0 4px 0 8px;flex:none}#ssa3text button svg.i{width:20px;height:20px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ssa3pills{display:flex;gap:10px;padding:4px 2px 10px}html #ssa3eraser .ssa3pills button.pill,html.ssa3ss #ssa3eraser .ssa3pills button.pill,html #ssa3selmode .ssa3pills button.pill,html.ssa3ss #ssa3selmode .ssa3pills button.pill{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:9px;height:42px;padding:0 16px;border-radius:21px!important;background:rgba(255,255,255,.14)!important;border:2px solid transparent!important;color:#fff!important;font:600 15px -apple-system,system-ui,sans-serif;white-space:nowrap}html #ssa3eraser .ssa3pills button.pill.on,html.ssa3ss #ssa3eraser .ssa3pills button.pill.on,html #ssa3selmode .ssa3pills button.pill.on,html.ssa3ss #ssa3selmode .ssa3pills button.pill.on{background:transparent!important;border-color:#ea6b24!important}.ssa3pills svg{width:30px;height:16px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none}.ssa3pills svg .f{fill:#fff;stroke:none}.ssa3pills .pl{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ssa3pills svg.sq{width:26px;height:18px;stroke-width:1.8}#ssa3eraser .ers{display:flex;align-items:center;gap:14px;padding:6px 4px 10px}#ssa3eraser .ers input{flex:1;accent-color:#62b9ec}#ssa3eraser .erc{width:84px;height:84px;display:flex;align-items:center;justify-content:center;flex:none}#ssa3eraser .erc i{display:block;border-radius:50%;background:#62b9ec}html.ssa3ss #ssa3eraser .erc i{background:#ea6b24}html.ssa3ss #ssa3eraser .ers input{accent-color:#ea6b24}#ssa3eraser .erclr{width:100%;margin:0!important}'+
'#ssa3layers .lsec{display:flex;align-items:center;gap:6px;padding:12px 12px 4px;font:600 12.5px proxima-nova,helvetica,arial,sans-serif;color:rgba(255,255,255,.7)}#ssa3layers .lsec svg{width:14px;height:14px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#ssa3layers .lsec small{flex:1;min-width:0;font-weight:400;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ssa3layers .lsec .lsch{flex:none;color:#62b9ec!important;font-size:12.5px;font-weight:600;padding:2px 4px}'+
'#ssa3layers .lsadd{display:flex!important;width:100%!important;justify-content:center;padding:6px 0!important;color:#62b9ec!important}#ssa3layers .lsadd svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}#ssa3layers .lsnone,#ssa3layers .lswarn{padding:2px 14px 8px;font-size:12px;line-height:1.35;color:rgba(255,255,255,.55)}#ssa3layers .lswarn{color:#ffd27a}'+
'#ssa3layers .la .lfx{background:#5b6272!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}#ssa3layers .la .lfx svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#ssa3layers .lt{position:relative}#ssa3layers .ltl{position:absolute;right:2px;bottom:2px;width:18px;height:18px;border-radius:50%;background:#43444e;display:flex;align-items:center;justify-content:center}#ssa3layers .ltl svg{width:11px;height:11px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round}'+
'#ssa3 .tmode{display:inline-flex;align-items:center;gap:3px;margin-left:8px;padding:1px 7px 1px 5px;border-radius:9px;background:rgba(255,255,255,.12);font-size:11.5px;font-weight:600;vertical-align:1px}#ssa3 .tmode svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#ssa3 .tmode.fx{background:rgba(234,107,36,.3);color:#ffc49e}#ssa3 .tmode.fxw{background:rgba(255,200,0,.2);color:#ffd866}'+
'#ssa3mini .mlock{position:absolute;left:-7px;top:-7px;width:16px;height:16px;border-radius:50%;background:#ea6b24;box-shadow:0 0 0 2px #43444e;display:none;align-items:center;justify-content:center}#ssa3mini .mlock svg{width:10px;height:10px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round}#ssa3mini.fx .mlock{display:flex}#ssa3mini.fxw .mlock{background:#b8922a}'+
'#ssa3fb{position:fixed;inset:0;z-index:2147483005;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}#ssa3fb .fbc{width:min(460px,100%);max-height:calc(100vh - 24px);overflow:auto;background:#43444e;color:#fff;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.4);padding:14px;box-sizing:border-box;font:14px proxima-nova,helvetica,arial,sans-serif}#ssa3fb .fbh{text-align:center;font-weight:700;font-size:17px;margin-bottom:10px}#ssa3fb .fbk{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}#ssa3fb button{border:0;border-radius:8px;padding:8px 12px;font:600 14px proxima-nova,helvetica,arial,sans-serif;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;margin:0;min-height:0}#ssa3fb .fbk button{flex:1 1 auto}#ssa3fb .fbk button.on{background:#ea6b24}#ssa3fb textarea,#ssa3fb input{display:block;width:100%;box-sizing:border-box;border:0;border-radius:8px;padding:9px 10px;margin:0 0 8px;font:16px -apple-system,system-ui,sans-serif;background:#fff;color:#222}#ssa3fb textarea{height:120px;resize:vertical}#ssa3fb details{margin:2px 0 6px;font-size:12.5px;opacity:.85}#ssa3fb pre{white-space:pre-wrap;word-break:break-word;font:11px/1.35 ui-monospace,Menlo,monospace;background:rgba(0,0,0,.25);border-radius:8px;padding:8px;margin:6px 0 0;max-height:160px;overflow:auto}#ssa3fb .fbi{font-size:12px;opacity:.75;margin:4px 0 10px}#ssa3fb .fba{display:flex;gap:8px;justify-content:flex-end}#ssa3fb .fba .pri{background:#ea6b24}'+
'#ssa3loupe{position:fixed;z-index:9;display:none;border-radius:50%;overflow:hidden;pointer-events:none;background:#fff;box-shadow:0 0 0 3px #ea6b24,0 0 0 5px rgba(255,255,255,.9),0 8px 24px rgba(0,0,0,.35)}#ssa3loupe canvas,#ssa3loupe svg{position:absolute;left:0;top:0;overflow:hidden}#ssa3loupe i{position:absolute;background:rgba(234,107,36,.75)}'+
'.ssa3stp .stl{display:flex;align-items:center;gap:8px;padding:6px 12px 10px;font:14px proxima-nova,helvetica,arial,sans-serif;color:#fff;cursor:pointer}.ssa3stp .stl input{width:18px;height:18px;margin:0;accent-color:#ea6b24}.ssa3stp .lpr{padding:0 12px 10px}.ssa3stp .lpr label{display:flex;align-items:center;gap:8px;font:13px proxima-nova,helvetica,arial,sans-serif;color:#fff;margin:2px 0}.ssa3stp .lpr span{flex:0 0 112px;opacity:.85}.ssa3stp .lpr input{flex:1;min-width:0}.ssa3stp .lpr b{flex:0 0 52px;text-align:right;font-weight:600;color:#ea6b24}'+
'#ssa3act{position:fixed;left:50%;transform:translateX(-50%);bottom:140px;z-index:2147483003;display:none;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;max-width:min(560px,92vw);background:#43444e;color:#fff;border-radius:12px;padding:9px 10px 9px 14px;box-shadow:0 6px 22px rgba(0,0,0,.35);font:14px proxima-nova,helvetica,arial,sans-serif}#ssa3act span{flex:1 1 220px}#ssa3act button{border:0;border-radius:8px;padding:7px 12px;font:600 14px proxima-nova,helvetica,arial,sans-serif;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}#ssa3act button.pri{background:#ea6b24}'+
'#ssa3layers .lsgo{display:block!important;margin:6px 0 0!important;padding:6px 10px!important;border-radius:8px!important;background:#ea6b24!important;color:#fff!important;font-weight:600!important}'+
'#ssa3fixq{width:min(360px,calc(100vw - 16px));padding:0 0 10px!important}#ssa3fixq .fh{padding:14px 12px 6px;text-align:center;font:600 16px proxima-nova,helvetica,arial,sans-serif}#ssa3fixq p{margin:4px 16px 8px;font-size:13px;line-height:1.4;opacity:.85}#ssa3fixq p.fw{color:#ffd27a;opacity:1}html #ssa3fixq button{display:block!important;width:calc(100% - 24px)!important;margin:8px 12px 0!important;padding:10px 12px!important;border:0!important;border-radius:10px!important;background:rgba(255,255,255,.08)!important;color:#fff!important;text-align:left;cursor:pointer;min-height:0}html #ssa3fixq button b{display:block;font-size:14px}html #ssa3fixq button small{display:block;margin-top:2px;font-size:12px;opacity:.7;font-weight:400}html #ssa3fixq button:disabled{opacity:.4;cursor:default}html #ssa3fixq button.fn{text-align:center;background:transparent!important;color:#62b9ec!important;font-weight:600}'+
'.ssa3pop.ssa3lyr{width:min(340px,calc(100vw - 12px));padding:0;background:#2c2d2a;color:#fff;overflow:hidden}#ssa3layers button{margin:0;min-height:0;min-width:0;padding:0;border:0;background:none;color:#fff;font:inherit;cursor:pointer}#ssa3layers .lh{display:flex;align-items:center;padding:8px 10px 8px 52px;background:#3e403b;font-weight:600;font-size:16px}#ssa3layers .lh span{flex:1;text-align:center}#ssa3layers .x{width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.12)}#ssa3layers .ll{max-height:min(420px,60vh);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#ssa3layers .lw{position:relative;overflow:hidden;border-bottom:1px solid rgba(255,255,255,.1);transition:transform .15s}#ssa3layers .lw.lift{z-index:2;transition:none;box-shadow:0 6px 18px rgba(0,0,0,.5)}#ssa3layers .lw.lift .lr{background:#4a4c46}#ssa3layers .la{position:absolute;right:0;top:0;bottom:0;display:flex}#ssa3layers .la button{width:75px;font-size:13px;font-weight:600}#ssa3layers .lc{background:#e08a1e!important}#ssa3layers .ld{background:#d9363e!important}#ssa3layers .la button:disabled{opacity:.45}#ssa3layers .lr{position:relative;display:flex;align-items:center;gap:10px;padding:8px 10px;background:#2c2d2a;transition:transform .2s;touch-action:pan-y;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#ssa3layers .lw.open .lr{transform:translateX(-225px)}#ssa3layers .lr.act{background:#3a3c37}#ssa3layers .lt{flex:none;width:52px;height:64px;border-radius:4px;border:2px solid transparent;background-color:#fff;background-image:linear-gradient(45deg,#e6e6e6 25%,transparent 25%,transparent 75%,#e6e6e6 75%),linear-gradient(45deg,#e6e6e6 25%,transparent 25%,transparent 75%,#e6e6e6 75%);background-size:10px 10px;background-position:0 0,5px 5px;overflow:hidden}#ssa3layers .lr.act .lt{border-color:#62b9ec}#ssa3layers .lt svg{width:100%;height:100%;display:block}#ssa3layers .lt path,#ssa3layers .lt ellipse,#ssa3layers .lt rect,#ssa3layers .lt line{vector-effect:non-scaling-stroke;stroke-width:1.6px}#ssa3layers .lnm{flex:1;min-width:0;font-weight:600;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ssa3layers .lcol{display:inline-block;width:11px;height:11px;border-radius:50%;margin:0 7px 1px 0;vertical-align:middle;box-shadow:0 0 0 2px rgba(255,255,255,.25)}#ssa3layers .lnm small{display:block;font-weight:400;font-size:12px;color:rgba(255,255,255,.55)}#ssa3layers .lnm input{width:100%;background:#45473f;color:#fff;border:0;border-radius:6px;padding:4px 6px;font:inherit;-webkit-user-select:text;user-select:text}#ssa3layers .lb{display:flex;flex-direction:column;gap:2px}#ssa3layers .lb button{width:32px;height:28px;display:inline-flex;align-items:center;justify-content:center;color:#62b9ec}#ssa3layers .lb button:disabled{opacity:.3;cursor:default}#ssa3layers .lv.off{color:rgba(255,255,255,.35)!important}#ssa3layers svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#ssa3layers .lt svg{stroke:none;fill:none}#ssa3layers .lm{width:24px;height:30px;color:rgba(255,255,255,.6);letter-spacing:1px}@media (pointer:coarse){#ssa3layers .lm{display:none}}#ssa3layers .lf{display:flex;align-items:center;justify-content:center;gap:12px;padding:6px 10px;background:#3e403b}#ssa3layers .ladd{color:#62b9ec;padding:4px 30px}#ssa3layers .ladd svg{width:26px;height:26px}#ssa3layers .lrs{position:absolute;right:10px;font-size:11px;color:rgba(255,255,255,.5);text-decoration:underline}#ssa3layers .lf{position:relative}#ssa3 .lyn{margin-left:6px;font-weight:600;font-size:14px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ssa3.compact .lyn{max-width:90px;font-size:12px}#ssa3 .lyi{position:relative;display:inline-flex}#ssa3 .lyi .ssa3ln{position:absolute;right:-7px;top:-6px;min-width:15px;height:15px;padding:0 3px;border-radius:8px;background:#62b9ec;color:#fff;font:700 10px/15px -apple-system,system-ui,sans-serif;text-align:center;box-sizing:border-box}'+
'html.ssa3ss #ssa3,html.ssa3ss #ssa3.wide{background:#43444e!important;font-family:proxima-nova,helvetica,arial,sans-serif!important;border-radius:16px!important}html.ssa3ss #ssa3 button,html.ssa3ss #ssa3.wide button{color:#fff!important;border-radius:6px!important}html.ssa3ss #ssa3 button[aria-pressed=true],html.ssa3ss #ssa3.wide button[aria-pressed=true]{background:rgba(0,0,0,.55)!important;color:#f3a42d!important}html.ssa3ss #ssa3 .pre[aria-pressed=true]{background:transparent!important}html.ssa3ss #ssa3 .pre[aria-pressed=true] svg circle.bg{stroke:#f3a42d!important}html.ssa3ss #ssa3 .sep{background:rgba(255,255,255,.18)!important}html.ssa3ss #ssa3 button.ok{background:#ea6b24!important;color:#fff!important}html.ssa3ss #ssa3 button.ok svg.i{stroke:#fff!important}html.ssa3ss #ssa3 .lyi .ssa3ln{background:#ea6b24!important}html.ssa3ss .ssa3pop{background:#43444e!important;color:#fff!important;border-radius:14px!important;box-shadow:0 10px 30px rgba(0,0,0,.4)!important;font-family:proxima-nova,helvetica,arial,sans-serif!important}html.ssa3ss .ssa3stp .sh,html.ssa3ss .ssa3stp .clist,html.ssa3ss .ssa3stp .foot,html.ssa3ss .ssa3stp .rz,html.ssa3ss .ssa3stp .sws,html.ssa3ss #ssa3color .cph,html.ssa3ss #ssa3layers .lh,html.ssa3ss #ssa3layers .lf,html.ssa3ss .ssa3brush .bh,html.ssa3ss .ssa3brush .bf2{background:#3a3b43!important;color:#fff!important}html.ssa3ss .ssa3stp .sh{border-bottom:1px solid rgba(255,255,255,.14)}html.ssa3ss .ssa3stp .foot,html.ssa3ss .ssa3stp .rz,html.ssa3ss #ssa3layers .lf,html.ssa3ss .ssa3brush .bf2{border-top:1px solid rgba(255,255,255,.14)}html.ssa3ss .ssa3stp .sh button,html.ssa3ss .ssa3stp .sh .ttl,html.ssa3ss .ssa3shp .sh .ttl,html.ssa3ss #ssa3layers button,html.ssa3ss #ssa3color button,html.ssa3ss .ssa3stp .grid button,html.ssa3ss .ssa3shp .srow2,html.ssa3ss .ssa3brush .bl,html.ssa3ss .ssa3stp .clist button,html.ssa3ss .ssa3brush .bf2 button{color:#fff!important}html.ssa3ss .ssa3stp .sh .x,html.ssa3ss #ssa3layers .x,html.ssa3ss #ssa3color .x,html.ssa3ss #ssa3color .cpe{background:rgba(255,255,255,.1)!important}html.ssa3ss #ssa3color .cpe svg{stroke:#fff!important}html.ssa3ss .ssa3stp .val,html.ssa3ss .ssa3shp .ck,html.ssa3ss #ssa3layers .lk,html.ssa3ss #ssa3layers .lb button,html.ssa3ss #ssa3layers .ladd,html.ssa3ss .ssa3brush .bv,html.ssa3ss .ssa3shp .opts button.on,html.ssa3ss .ssa3brush .bf2 button{color:#ea6b24!important}html.ssa3ss .ssa3shp .op{color:#ea6b24!important;border-color:#ea6b24!important}html.ssa3ss #ssa3layers .lv.off{color:rgba(255,255,255,.35)!important}html.ssa3ss .ssa3stp .grid button.on{background:rgba(234,107,36,.1)!important;box-shadow:inset 0 0 0 2px #ea6b24!important}html.ssa3ss .ssa3shp .srow2.on{background:rgba(255,255,255,.07)!important}html.ssa3ss #ssa3layers .lr{background:#43444e!important}html.ssa3ss #ssa3layers .lr.act{background:#574a47!important}html.ssa3ss #ssa3layers .lw.lift .lr{background:#50515c!important}html.ssa3ss #ssa3layers .lr.act .lt{border-color:#ea6b24!important}html.ssa3ss #ssa3layers .lw{border-bottom-color:rgba(255,255,255,.14)!important}html.ssa3ss #ssa3layers .lnm small,html.ssa3ss .ssa3pop .small,html.ssa3ss #ssa3layers .lrs{color:rgba(255,255,255,.6)!important}html.ssa3ss #ssa3layers .lnm input,html.ssa3ss #ssa3color .cphex,html.ssa3ss .ssa3pop input[type=text],html.ssa3ss .ssa3pop textarea{background:rgba(255,255,255,.1)!important;color:#fff!important;border:0!important}html.ssa3ss .ssa3stp .dots button{background:rgba(255,255,255,.22)!important}html.ssa3ss .ssa3stp .dots button.on{background:#fff!important}html.ssa3ss .ssa3stp.one .dots{display:none!important}html.ssa3ss .ssa3stp .grab,html.ssa3ss .ssa3stp .rc{background:rgba(255,255,255,.35)!important}html.ssa3ss .ssa3stp .rl,html.ssa3ss .ssa3stp .rr{background:linear-gradient(135deg,transparent 45%,rgba(255,255,255,.45) 45%,rgba(255,255,255,.45) 55%,transparent 55%,transparent 70%,rgba(255,255,255,.45) 70%,rgba(255,255,255,.45) 80%,transparent 80%)!important}html.ssa3ss .ssa3shp .opts button{background:rgba(255,255,255,.1)!important;color:#fff!important;border:0!important}html.ssa3ss .ssa3stp .clist button{background:rgba(255,255,255,.06)!important}html.ssa3ss .ssa3stp .clist button.on{background:#ea6b24!important;color:#fff!important}html.ssa3ss .ssa3stp .cw,html.ssa3ss .ssa3shp .dot,html.ssa3ss .ssa3brush .cw,html.ssa3ss .ssa3pop .sw{border-color:#fff!important;box-shadow:0 0 0 1px rgba(255,255,255,.5)!important}html.ssa3ss .ssa3pop .sw.on{box-shadow:0 0 0 2px #43444e,0 0 0 4px #fff!important}html.ssa3ss #ssa3color .cpseg{background:rgba(255,255,255,.1)!important}html.ssa3ss #ssa3color .cpseg button.on{background:rgba(255,255,255,.25)!important;box-shadow:0 1px 3px rgba(255,255,255,.25)}html.ssa3ss #ssa3color .cpfoot{border-top-color:rgba(255,255,255,.14)!important}html.ssa3ss #ssa3color .cpfav .add{background:rgba(255,255,255,.1)!important}html.ssa3ss #ssa3color .cpfav button.on{box-shadow:0 0 0 2px #43444e,0 0 0 4px #fff!important}html.ssa3ss .ssa3brush .bs{border-bottom-color:rgba(255,255,255,.14)!important}html.ssa3ss .ssa3brush input[type=range],html.ssa3ss .ssa3stp input[type=range],html.ssa3ss .ssa3pop input[type=range]{accent-color:#ea6b24!important}html.ssa3ss .ssa3brush .tg{background:rgba(255,255,255,.25)!important}html.ssa3ss #ssa3text button,html.ssa3ss #ssa3more button,html.ssa3ss #ssa3eraser button,html.ssa3ss #ssa3sel button,html.ssa3ss #ssa3textopt button,html.ssa3ss #ssa3preset .bs button:not(.cw):not(.tg){background:rgba(255,255,255,.1)!important;color:#fff!important;border:0!important;border-radius:8px!important}html.ssa3ss #ssa3text button.on,html.ssa3ss #ssa3more button.on,html.ssa3ss #ssa3eraser button.on,html.ssa3ss #ssa3sel button.on,html.ssa3ss #ssa3textopt button.on{background:#ea6b24!important;color:#fff!important;border-color:#ea6b24!important}html.ssa3ss .ssa3pop label{color:rgba(255,255,255,.7)!important}html.ssa3ss .ssa3pop .row.act{background:rgba(234,107,36,.08)!important}'+
'.ssa3pop{position:fixed;z-index:2147483002;background:#2c2d2a;color:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:10px;font:14px/1.3 -apple-system,system-ui,sans-serif;max-width:min(380px,calc(100vw - 20px));display:none}'+
'.ssa3pop.on{display:block}.ssa3pop h3{margin:2px 4px 8px;font-size:15px}html .ssa3pop h3,html.ssa3ss .ssa3pop h3{font-family:proxima-nova,helvetica,arial,sans-serif!important;font-weight:700;letter-spacing:0}.ssa3pop button{font:inherit;border:0;background:#45473f;border-radius:9px;min-height:38px;min-width:42px;margin:3px;cursor:pointer;color:#fff}.ssa3pop button:disabled{opacity:.4}'+
'.ssa3pop button.on{background:#62b9ec;color:#fff}.ssa3pop .dyn{font:italic 700 18px Georgia,serif}.ssa3pop .row{display:flex;align-items:center;gap:6px;margin:4px 0;padding:0;min-height:0;height:auto;flex-wrap:nowrap;width:auto}.ssa3pop .row.act{background:#3e403b;border-radius:9px}'+
'.ssa3pop input[type=text],.ssa3pop textarea{font:inherit;flex:1;min-width:0;border:0;border-radius:8px;padding:6px;background:#45473f;color:#fff}.ssa3pop input[type=range]{flex:1}.ssa3pop label{font-size:13px;color:rgba(255,255,255,.7);min-width:76px}'+
'.ssa3pop .sws{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.ssa3pop .sw{width:30px;height:30px;min-width:30px;min-height:30px;border-radius:50%;padding:0;margin:0;border:2px solid #2c2d2a;box-shadow:0 0 0 1px rgba(255,255,255,.4)}.ssa3pop .sw.on{box-shadow:0 0 0 2px #2c2d2a,0 0 0 4px #fff}'+
'.ssa3pop .small{font-size:12px;color:rgba(255,255,255,.6);margin:6px 4px 0}.ssa3pop svg.i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'#ssa3mini button{position:relative;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}#ssa3mini .mic{position:relative;display:inline-flex}#ssa3mini .mdot{position:absolute;right:-4px;bottom:-3px;width:9px;height:9px;border-radius:50%;box-shadow:0 0 0 2px #43444e}#ssa3lhint{position:fixed;z-index:2147483002;display:none;align-items:center;gap:7px;padding:6px 12px;border-radius:14px;background:rgba(28,28,32,.94);color:#fff;font:600 14px -apple-system,system-ui,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35);pointer-events:none;opacity:0;transform:scale(.92);transition:opacity .25s,transform .25s}#ssa3lhint.on{opacity:1;transform:scale(1)}#ssa3lhint.off{opacity:0;transform:scale(.96)}#ssa3lhint i{width:9px;height:9px;border-radius:50%;flex:none}'+
'#ssa3mini{touch-action:none;position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147483001;display:none;gap:4px;padding:4px;border-radius:12px;background:#43444e;box-shadow:0 4px 16px rgba(0,0,0,.3)}#ssa3mini button{padding:0 14px 0 12px!important;border-radius:10px!important;min-height:40px}#ssa3mini button:hover{background:rgba(255,255,255,.08)}'+
'#ssa3mini button{font:inherit;color:#fff;background:transparent;border:0;border-radius:20px;min-width:42px;min-height:42px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}#ssa3mini svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'#ssa3ring{position:fixed;z-index:2147483000;pointer-events:none;border:2px solid rgba(40,40,40,.75);box-shadow:0 0 0 1px rgba(255,255,255,.9);border-radius:50%;background:rgba(255,255,255,.25);display:none}'+
'.ssa3ruler{position:fixed;z-index:2147482999;height:46px;border-radius:6px;background:rgba(120,124,132,.42);border:1px solid rgba(60,60,60,.5);display:none;touch-action:none;cursor:move;transform-origin:50% 50%;'+
 'background-image:repeating-linear-gradient(90deg,rgba(0,0,0,.45) 0 1px,transparent 1px 12px),repeating-linear-gradient(90deg,rgba(0,0,0,.6) 0 1px,transparent 1px 60px),repeating-linear-gradient(90deg,rgba(0,0,0,.45) 0 1px,transparent 1px 12px),repeating-linear-gradient(90deg,rgba(0,0,0,.6) 0 1px,transparent 1px 60px);background-size:100% 9px,100% 15px,100% 9px,100% 15px;background-repeat:no-repeat;background-position:0 0,0 0,0 100%,0 100%}'+
'.ssa3ruler span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:44px;height:44px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:600 13px -apple-system,system-ui,sans-serif;color:#222;background:rgba(255,255,255,.92);border:1.5px solid rgba(0,0,0,.25);border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,.2);pointer-events:none}'+
'#ssa3toast{position:fixed;left:50%;transform:translateX(-50%);bottom:130px;z-index:2147483003;background:#222;color:#fff;border-radius:10px;padding:8px 12px;font:13px -apple-system,system-ui,sans-serif;display:none;max-width:90vw}'+
'#ssa3busy{position:fixed;right:14px;top:14px;z-index:2147483003;background:rgba(28,28,32,.9);color:#fff;border-radius:10px;padding:7px 11px;font:13px -apple-system,system-ui,sans-serif;display:none}';
document.head.appendChild(css);
var bar=document.createElement('div'); bar.id='ssa3'; document.body.appendChild(bar);
var I={nav:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-6.5v-1a1.5 1.5 0 0 1 3 0V12m0-6a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.6L4.2 15a1.6 1.6 0 0 1 2.6-1.8L8 15"/>',
 pen:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
 eraser:'<path d="M8 20h12"/><path d="M4.5 15.5l9-9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L11 19H8z"/><path d="M9 11l5 5"/>', text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
 anch:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 12H3a9 9 0 0 0 18 0h-2"/>', layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 ok:'<path d="M5 12.5l4.5 4.5L19 7"/>', more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>',
 ruler:'<path d="M3 16L16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>', zoomwin:'<rect x="3" y="4" width="18" height="8" rx="1.5"/><circle cx="10" cy="17" r="3"/><path d="M12.2 19.2L15 22"/>', lasso:'<path d="M12 4c5 0 8 2.5 8 5.5S16 15 12 15s-8-2.4-8-5.5S7 4 12 4z" stroke-dasharray="3 2.5"/><path d="M7 14c-1 2 0 4 2 4 1.5 0 2 1.5 1 3"/>',
 clear:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', plus:'<path d="M12 5v14M5 12h14"/>', up:'<path d="M6 15l6-6 6 6"/>', down:'<path d="M6 9l6 6 6-6"/>',
 grip:'<path d="M5 9h14M5 12h14M5 15h14"/>'};
function ico(n){ return '<svg class="i" viewBox="0 0 24 24">'+I[n]+'</svg>'; }
function presetSVG(p){ var c=p.c, op=p.op, w=p.hl?Math.max(7,Math.min(11,p.w*5)):Math.max(1.2,Math.min(7,p.w*16));
 return '<svg width="34" height="34" viewBox="0 0 34 34"><circle class="bg" cx="17" cy="17" r="15" fill="#dcdcdc" stroke="rgba(0,0,0,.15)"/><line x1="9" y1="25" x2="25" y2="9" stroke="'+c+'" stroke-opacity="'+(p.hl?Math.max(.55,op):op)+'" stroke-width="'+w.toFixed(1)+'" stroke-linecap="round"/></svg>'; }

var CTL={}, LONG={undo:'redo',eraser:'clear'}; // sur téléphone, un appui long sur Annuler = Rétablir, sur la Gomme = Effacer la page (comme forScore)
var CTL_DEF={
 done:{ico:'ok',tip:'Terminer : enregistrer et revenir à la lecture (Échap)',cls:'ok',fn:function(){ exitAnn(true); }},
 cancel:{ico:'close',tip:'Abandonner les modifications de cette séance',cls:'ko',fn:function(b){ cancelAnn(b); }},
 prev:{ico:'up',tip:'Écran précédent',fn:function(){ pageBy(-1); }}, next:{ico:'down',tip:'Écran suivant',fn:function(){ pageBy(1); }},
 stamp:{html:function(){ return '<span id="ssa3st" class="stb"></span>'; },tip:'Tampons (Y)',fn:function(){ if(st.tool!=='stamp'||st.mode!=='ann'){ setTool('stamp'); return; } if(pops.stamp.classList.contains('on')) closeSheet(pops.stamp); else openStampPanel(); }},
 shape:{html:function(){ return '<svg class="i" id="ssa3sh" viewBox="0 0 24 24">'+SHI[st.shape]+'</svg>'; },tip:'Formes (F)',fn:function(){ if(st.tool!=='shape'||st.mode!=='ann'){ setTool('shape'); return; } if(pops.shape.classList.contains('on')) closeSheet(pops.shape); else openShapePanel(); }},
 presets:{strip:true}, addPreset:{ico:'plus',tip:'Nouveau préréglage',fn:function(b){ addPreset(b); }},
 zoomwin:{ico:'zoomwin',tip:'Fenêtre de loupe (comme Notability) : écrivez en grand dans le panneau du bas, l’écriture se pose en petit dans le cadre bleu',fn:function(){ toggleZW(); }},
 ruler:{ico:'ruler',tip:'Règle (R) : tracer droit le long de son bord. La tourner : deux doigts, ou sur Mac molette / deux doigts sur le pavé tactile, Option + glisser ; double-clic ou double toucher = +45° ; elle s’aimante tous les 45°',fn:function(){ toggleRuler(); }},
 select:{html:function(){ return '<svg class="i" id="ssa3sl" viewBox="0 0 24 24">'+(st.selMode==='rect'?'<rect x="4" y="6" width="16" height="12" rx="2" stroke-dasharray="3 2.5"/>':I.lasso)+'</svg>'; },tip:'Sélection (L) : entourer pour déplacer, dupliquer, copier, régler. Touchez à nouveau : forme libre ou rectangle',fn:function(b){ toolBtn('select',b,pops.selmode,renderSelMode); }},
 text:{ico:'text',tip:'Texte (T) — touchez la partition pour écrire ; taille, gras, couleur au-dessus du clavier',fn:function(b){ toolBtn('text',b,null,null); }},
 eraser:{ico:'eraser',tip:'Gomme (E) — touchez à nouveau pour la taille',fn:function(b){ toolBtn('eraser',b,pops.eraser,renderEraser); }},
 clear:{ico:'clear',tip:'Effacer tout le calque actif',fn:function(){ clearLayer(); }},
 undo:{ico:'undo',tip:'Annuler (Ctrl/Cmd+Z)',fn:function(){ doUndo(); }}, redo:{ico:'redo',tip:'Rétablir (Maj+Ctrl/Cmd+Z)',fn:function(){ doRedo(); }},
 anch:{ico:'anch',tip:'Ancrages : montrer à quoi chaque annotation est accrochée (A)',fn:function(){ st.anch=!st.anch; draw(); }},
 layers:{html:function(){ return '<span class="lyi">'+ico('layers')+'<b class="ssa3ln"></b></span>'; },tip:'Calques',fn:function(b){ if(pops.layers.classList.contains('on')){ closePops(); return; } renderLayers(); openPop(pops.layers,b); }},
 layersN:{html:function(){ return '<span class="lyi">'+ico('layers')+'<b class="ssa3ln"></b></span><span class="lyn"></span>'; },tip:'Calques',fn:function(b){ if(pops.layers.classList.contains('on')){ closePops(); return; } renderLayers(); openPop(pops.layers,b); }},
 more:{ico:'more',tip:'Plus : masquer, exporter, importer, analyser à nouveau',fn:function(b){ if(pops.more.classList.contains('on')){ closePops(); return; } renderMoreTools(b); openPop(pops.more,b); }},
 grip:{ico:'grip',tip:'Faire glisser pour déplacer la palette',cls:'grip',grip:true}, info:{info:true},
 hand:{html:function(){ return handIco(); },tip:'Stylet seul : le doigt fait défiler et zoome. Touchez pour écrire aussi au doigt.',fn:function(b){ st.fingerDraw=!st.fingerDraw; syncBar(); toast(st.fingerDraw?'Le doigt écrit aussi.':'Stylet seul : un doigt fait défiler, deux doigts zooment.',2200); }},
 layerChip:{html:function(){ return '<span class="lch"><i class="lcd"></i><span class="lcn"></span></span>'; },tip:'Calque actif — touchez pour changer de calque',cls:'lchb',fn:function(b){ if(pops.layers.classList.contains('on')){ closePops(); return; } renderLayers(); openPop(pops.layers,b); }},
 title:{html:function(){ return '<span id="ssa3tt"></span>'; },tip:'Calques',cls:'ttl',fn:function(b){ if(pops.layers.classList.contains('on')){ closePops(); return; } renderLayers(); openPop(pops.layers,b); }}};
var LCOLS=['#f3a42d','#4aa3ff','#5ad18a','#ff6b8b','#b48cff','#ffd400','#33d1c6'];
var LFIX={'mes annotations':'#4aa3ff','annotations':'#4aa3ff','eleve':'#5ad18a','professeur':'#f3a42d','prof':'#f3a42d'};
function layerCol(L){ if(!L) return '#888'; var k=String(L.name||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); if(LFIX[k]) return LFIX[k]; var h=0; for(var i=0;i<k.length;i++) h=(h*31+k.charCodeAt(i))|0; return LCOLS[Math.abs(h)%LCOLS.length]; } // couleur tirée du nom : la même sur tous les appareils
function docTitle(){ return (document.title||'Partition').replace(/\s*[|·–-]\s*Soundslice\s*$/i,'').trim(); }
function F(g,k){ return STAMPS.filter(function(x){ return x[0]===g&&(!k||x[1]===k); })[0]||[g,k||'g']; }
function Fm(cps){ return cps.map(function(c){ return F(String.fromCodePoint(c),'m'); }); }
var PALETTES={
 soundslice:{name:'Soundslice',theme:'ss',
  edge:1, wide:[['grip','title','gap','hand','prev','next','more','sep','cancel','done','grip'],['stamp','shape','sep','presets','addPreset','sep','ruler','zoomwin','select','text','eraser','clear','sep','undo','redo','sep','layers']],
  two:{one:{left:['layerChip'],scroll:['undo','redo','stamp','shape','presets','select','text','eraser','hand'],right:['more','done']},menu:['cancel','ruler','zoomwin','layers','addPreset','clear','prev','next']},
  compact:{fixed:['cancel','done','grip'],scroll:['stamp','shape','presets','sep','ruler','zoomwin','select','text','eraser','sep','undo','layersN','anch','hand','more','prev','next']},
  coll:[{name:'Tampons',items:Fm([0xE260,0xE262,0xE261,0xE4CE]).concat([F('caesura','svg')],Fm([0xE4C0,0xE52B,0xE520,0xE52C,0xE52D,0xE522,0xE52F,0xE539,0xE534]),[F('cresc.','it'),F('dim.','it'),F('rit.','it'),F('a tempo','it')],
   Fm([0xE4A0,0xE4A2,0xE4A4,0xE4AC,0xE566,0xE56D]),['1','2','3','4','5'].map(function(d){ return F(d,'serif'); }),[F('lunettes','svg')],Fm([0xE047,0xE048]),[F('D.C.','serif'),F('D.S.','serif'),F('Fine','it'),F('simile','it')],
   [F('plus','svg'),F('harm','svg')],Fm([0xE612,0xE610,0xE567]),[F('✓','g')])}],
  shapes:['slurU','slurD','cresc','decresc','staff','repeat'],
  presets:[{id:'s1',c:'#1d1d1f',w:0.16,op:1},{id:'s2',c:'#1f5fd6',w:0.24,op:1},{id:'s3',c:'#d7263d',w:0.24,op:1},{id:'s4',c:'#ffd400',w:1.7,op:0.4,hl:1},{id:'s5',c:'#ff5fa2',w:1.7,op:0.35,hl:1}]}};
// anciens réglages « forScore » : on passe à la palette Soundslice en gardant les stylos de la palette Soundslice s'ils existent, sinon les stylos actuels
if(st.palette!=='soundslice'){ var SB=st.pbank&&st.pbank.soundslice; if(SB&&SB.presets&&SB.presets.length){ st.presets=SB.presets; st.preset=SB.preset||SB.presets[0].id; } st.palette='soundslice'; }
st.pbank=null;
function applyPalette(){ var P=PALETTES.soundslice; COLL=P.coll||ALLCOLL; SHAPES=P.shapes?ALLSHAPES.filter(function(q){ return P.shapes.indexOf(q[0])>=0; }):ALLSHAPES;
 if(!COLL[st.coll]) st.coll=0; if(!SHAPES.some(function(q){ return q[0]===st.shape; })) st.shape=SHAPES[0][0];
 document.documentElement.classList.toggle('ssa3ss',P.theme==='ss'); }
applyPalette();
function mk(id,parent,compact){
 if(id==='gap'||id==='sep'){ var s=document.createElement('span'); s.className=id==='gap'?'sgap':'sep'; parent.appendChild(s); return; }
 var d=CTL_DEF[id]; if(!d) return;
 if(d.info){ var inf=document.createElement('span'); inf.className='info'; parent.appendChild(inf); CTL.info=inf; return; }
 if(d.strip){ var sd=document.createElement('div'); sd.className='strip'; parent.appendChild(sd); CTL.presets=sd; renderStrip(); if(!compact) scrollHint(sd); return; }
 var b=document.createElement('button'); b.type='button'; b.dataset.k=id; b.innerHTML=d.html?d.html():ico(d.ico); b.title=d.tip||''; if(d.cls) b.className=d.cls; parent.appendChild(b);
 if(d.grip){ gripify(b); return; }
 var lp=compact&&LONG[id], lt=null, fired=false;
 if(lp){ b.addEventListener('pointerdown',function(){ fired=false; clearTimeout(lt); lt=setTimeout(function(){ fired=true; CTL_DEF[lp].fn(b); toast(lp==='redo'?'Rétabli':'',900); },550); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(t){ b.addEventListener(t,function(){ clearTimeout(lt); }); }); }
 b.addEventListener('click',function(e){ e.stopPropagation(); if(fired){ fired=false; return; } d.fn(b,e); toolTip(id); });
 (CTL[id]=CTL[id]||[]).push(b); }
// flèches ‹ › et fondu sur les bords d'une zone défilante : montre qu'il y a d'autres boutons cachés
var HINTS=[];
function scrollHint(sc2){ var L=document.createElement('button'), Rt=document.createElement('button'); L.type=Rt.type='button'; L.className='shl'; Rt.className='shr'; L.innerHTML='‹'; Rt.innerHTML='›'; L.title=Rt.title='Autres outils : faire glisser ou toucher la flèche';
 bar.appendChild(L); bar.appendChild(Rt); // flèches posées sur la barre (pas dans la zone défilante : évite un défaut d'affichage d'iOS)
 function upd(){ if(!sc2.isConnected) return; var m=sc2.scrollWidth-sc2.clientWidth, q=sc2.getBoundingClientRect(), bb=bar.getBoundingClientRect(), l=m>2&&sc2.scrollLeft>2, r=m>2&&sc2.scrollLeft<m-2;
  [L,Rt].forEach(function(x){ x.style.top=(q.top-bb.top)+'px'; x.style.height=q.height+'px'; }); L.style.left=(q.left-bb.left)+'px'; Rt.style.left=(q.right-bb.left-26)+'px';
  L.style.display=l?'flex':'none'; Rt.style.display=r?'flex':'none'; }
 [L,Rt].forEach(function(x,i){ x.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); x.addEventListener('click',function(e){ e.stopPropagation(); sc2.scrollBy({left:(i?1:-1)*sc2.clientWidth*0.7,behavior:'smooth'}); }); });
 sc2.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd); setTimeout(upd,50); setTimeout(upd,400); sc2.__upd=upd; HINTS.push(upd);
 sc2.__hint=function(){ if(st.hintSeen) return; setTimeout(function(){ if(sc2.scrollWidth<=sc2.clientWidth+2) return; st.hintSeen=1; sc2.scrollTo({left:Math.min(60,sc2.scrollWidth-sc2.clientWidth),behavior:'smooth'}); setTimeout(function(){ sc2.scrollTo({left:0,behavior:'smooth'}); },650); },700); }; }
var compactMQ=window.matchMedia('(max-width:700px),(max-height:500px)');
// mode gaucher : ✓ et ✕ passent à gauche, juste après la poignée (toutes les palettes)
function leftyRows(rows){ if(!st.lefty) return rows; return rows.map(function(r){ if(r.indexOf('done')<0) return r; var r2=r.filter(function(id){ return id!=='cancel'&&id!=='done'; }); var k=r2.lastIndexOf('sep'); if(k>=0&&(k===r2.length-1||(r2[k+1]==='grip'&&k===r2.length-2))) r2.splice(k,1); var at=r2[0]==='grip'?1:0; r2.splice(at,0,'done','cancel','sep'); return r2; }); }
function buildBar(){ var P0=PALETTES.soundslice, compact=compactMQ.matches; bar.innerHTML=''; CTL={}; HINTS=[]; if(!bar.__bgd){ bar.__bgd=1; gripify(bar,function(e){ return (bar.classList.contains('two')||bar.classList.contains('wide'))&&!e.target.closest('button,.strip,.shl,.shr,.ttl'); }); } // iPhone : glisser le fond de la barre la déplace
 bar.className=(compact?'compact':'wide')+(st.top?' top':'')+(!compact&&isVert()?' vert'+(sc.getBoundingClientRect().width<1000?' slim':''):'');
 if(compact){ var f=document.createElement('div'); f.className='bf'; var s=document.createElement('div'); s.className='bs'; bar.appendChild(f); bar.appendChild(s);
  // iPhone : une seule ligne comme forScore (calque, outils qui défilent, …, ✓), la partition garde la place
  if(P0.two&&P0.two.one){ bar.innerHTML=''; bar.className='compact two one'+(st.top?' top':''); var O=P0.two.one, ro=document.createElement('div'); ro.className='srow'; bar.appendChild(ro);
   O.left.forEach(function(id){ mk(id,ro,true); }); var so=document.createElement('div'); so.className='bs'; ro.appendChild(so); O.scroll.forEach(function(id){ mk(id,so,true); }); O.right.forEach(function(id){ mk(id,ro,true); });
   scrollHint(so); placeBar(); syncBar(); return; }
  if(P0.two){ bar.innerHTML=''; bar.className='compact two'+(st.top?' top':''); var r1=document.createElement('div'); r1.className='srow'; bar.appendChild(r1); var sb=document.createElement('div'); sb.className='bs'; bar.appendChild(sb);
   leftyRows([P0.two.top])[0].forEach(function(id){ mk(id,r1,true); }); if(P0.two.bot){ sb.className='sbot'; P0.two.bot.forEach(function(id){ mk(id,sb,true); }); if(CTL.presets) scrollHint(CTL.presets); } else { P0.two.scroll.forEach(function(id){ mk(id,sb,true); }); scrollHint(sb); } placeBar(); syncBar(); return; }
  var fx=P0.compact.fixed.slice(), right=P0.edge&&!st.lefty; if(P0.edge&&st.lefty) fx.reverse(); if(right){ bar.insertBefore(s,f); }
  fx.forEach(function(id){ mk(id,f,true); }); P0.compact.scroll.forEach(function(id){ mk(id,s,true); }); scrollHint(s); }
 else if(isVert()){ var VC=[['done','cancel','sep','stamp','shape','sep','presets','sep','ruler','zoomwin','select','text','eraser','sep','undo','redo','layers','hand','more']].map(function(c){ return c.filter(function(id){ return id==='sep'||(CTL_DEF[id]&&P0.wide[0].concat(P0.wide[1]).indexOf(id)>=0); }); });
  // une seule colonne, pour rester dans la marge ; les outils rares sont en icônes dans « … »
  VC.forEach(function(r){ var row=document.createElement('div'); row.className='srow'; bar.appendChild(row); r.forEach(function(id){ mk(id,row,false); }); }); }
 else { leftyRows(P0.wide).forEach(function(r){ var row=document.createElement('div'); row.className='srow'; bar.appendChild(row); r.filter(function(id){ return id!=='grip'; }).forEach(function(id){ mk(id,row,false); }); }); }
 placeBar(); syncBar(); }
// la barre reste dans la zone blanche de la partition : ni sur les boutons du haut (Modifier, Listes, Carnet), ni sur la jauge et le lecteur en bas
function barZone(){ var r=sc.getBoundingClientRect(), m=((PALETTES[st.palette]||{}).flush||bar.classList.contains('two'))?0:4, t=Math.max(0,r.top)+m, b=Math.min(innerHeight,r.bottom)-m; if(b-t<bar.offsetHeight+8){ t=4; b=innerHeight-4; } return [t,b]; }
function clampBarY(y){ var z=barZone(); return Math.max(z[0],Math.min(z[1]-bar.offsetHeight,y)); }
function placeBar(){ var compact=compactMQ.matches, v=compact?st.barYc:st.barY, z=barZone(); bar.style.bottom='auto';
 if(bar.classList.contains('two')){ var sr=sc.getBoundingClientRect(); bar.style.left=Math.max(0,sr.left)+'px'; bar.style.right=Math.max(0,innerWidth-sr.right)+'px'; } else { bar.style.left=''; bar.style.right=''; } // iPhone : la barre reste dans le cadre blanc de la partition
 if(!compact&&!bar.classList.contains('two')){ var dd=curDock(), sr2=sc.getBoundingClientRect(), mg=(PALETTES[st.palette]||{}).flush?0:4;
  if(dd==='left'||dd==='right'){ bar.classList.toggle('slim',marginW(dd)<66); var zh=Math.min(z[1],innerHeight-4)-Math.max(z[0],4); bar.style.maxHeight=zh+'px';
   // les colonnes défilent à l'intérieur : leur hauteur maximale tient compte des marges de la barre, sinon les derniers outils sortent de l'écran
   var cs=getComputedStyle(bar), inner=zh-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom); [].forEach.call(bar.querySelectorAll('.srow'),function(r){ r.style.maxHeight=Math.max(80,inner)+'px'; });
   // pas assez de hauteur (fenêtre basse) : on resserre les outils pour que Calques et … restent visibles
   bar.classList.remove('tight'); if([].some.call(bar.querySelectorAll('.srow'),function(r){ return r.scrollHeight>r.clientHeight+1; })) bar.classList.add('tight'); bar.style.setProperty('right','auto','important'); bar.style.setProperty('left','0px','important'); var h2=bar.offsetHeight, w2=bar.offsetWidth; dockW=w2; bar.style.top=(z[0]+Math.max(0,(z[1]-z[0]-h2)/2))+'px'; bar.style.setProperty('left',(dd==='left'?Math.max(0,sr2.left)+mg:Math.min(innerWidth,sr2.right)-mg-w2)+'px','important'); bar.style.setProperty('right','auto','important'); return; }
  bar.style.maxHeight=''; [].forEach.call(bar.querySelectorAll('.srow'),function(r){ r.style.maxHeight=''; }); bar.style.setProperty('left',(Math.max(0,sr2.left)+mg)+'px','important'); bar.style.setProperty('right',(Math.max(0,innerWidth-sr2.right)+mg)+'px','important'); bar.style.removeProperty('width'); bar.style.top=(dd==='top'?z[0]:dd==='bottom'?z[1]-bar.offsetHeight:clampBarY((st.barY!=null?st.barY:0)*innerHeight))+'px'; return; }
 if(compact) v=null; bar.style.top=clampBarY(v!=null?v*innerHeight:(compact&&!st.top?z[1]-bar.offsetHeight:z[0]))+'px'; }
window.addEventListener('resize',function(){ if(bar.style.display!=='none') placeBar(); placeMini();
 // passage portrait / paysage : la loupe se ferme (son cadre et sa fenêtre ne correspondent plus à la nouvelle mise en page)
 var land=innerWidth>innerHeight; if(ZW.on&&((ZW.land!=null&&land!==ZW.land)||!zwRoom())) toggleZW(false); zwBtnState(); });
// bouton Loupe grisé quand il n'y a pas la place de l'ouvrir
function zwBtnState(){ var ok=!MAP||zwRoom(); [].forEach.call(document.querySelectorAll('#ssa3 [data-k="zoomwin"],#ssa3more [data-k="zoomwin"]'),function(b){ b.classList.toggle('na',!ok); if(!b.dataset.tip0) b.dataset.tip0=b.title; b.title=ok?b.dataset.tip0:'Loupe : pas assez de place à l’écran (tournez l’appareil ou agrandissez la fenêtre)'; }); }
if(window.visualViewport) visualViewport.addEventListener('resize',function(){ if(bar.style.display!=='none') placeBar(); placeMini(); });
// la partition rétrécit quand le Carnet s'ouvre (sans événement de la fenêtre) : la barre suit
try{ new ResizeObserver(function(){ if(bar.style.display!=='none'&&!bar.classList.contains('dragging')) placeBar(); placeMini(); }).observe(sc); }catch(_){}
// le bouton Annoter suit la palette : en haut si la palette est dans la moitié haute, sinon en bas ; toujours dans la zone blanche
function placeMini(){ if(!mini) return; try{ syncMini(); }catch(_){} var compact=compactMQ.matches, v=compact?st.barYc:st.barY, z=barZone(), up;
 // petit écran : le bouton « Annoter » se met du même côté que la barre (en haut ou en bas)
 // le bouton suit la barre : iPhone = côté haut/bas de la barre ; iPad, Mac = côté de la barre libre (la barre rangée sur un côté garde le choix fait en glissant le bouton)
 var dd=compact?'':curDock(); if(compact) up=!!st.top; else if(dd==='left'||dd==='right') up=!!st.miniTop; else if(dd==='top') up=true; else if(dd==='bottom') up=false; else if(v==null) up=true; else up=(v*innerHeight-z[0])<(z[1]-z[0])/2;
 var h=mini.offsetHeight||50; mini.style.bottom='auto'; mini.style.top=(up?z[0]+8:z[1]-h-8)+'px'; }
// grande barre (iPad, Mac) : on l'attrape et on la range sur un des 4 bords, comme dans Notability ; iPhone : glisser vers le haut ou le bas
function gripify(b,f){ var y0=null, t0=0;
 b.addEventListener('pointerdown',function(e){ if(f&&!f(e)) return; e.preventDefault(); e.stopPropagation();
  if(!compactMQ.matches){ dockDrag(e); return; } // grande barre : la barre prend sa forme d'arrivée pendant le glisser
  y0=e.clientY; t0=bar.getBoundingClientRect().top; try{ b.setPointerCapture(e.pointerId); }catch(_){} });
 b.addEventListener('pointermove',function(e){ if(y0==null) return; var y=clampBarY(t0+e.clientY-y0); bar.style.top=y+'px'; bar.style.bottom='auto'; });
 ['pointerup','pointercancel'].forEach(function(t){ b.addEventListener(t,function(){ if(y0==null) return; y0=null; var v=parseFloat(bar.style.top)/innerHeight; if(compactMQ.matches) snapCompact(); else { st.barY=v; savePrefs(); } placeMini(); }); }); }
var dockPreview=null;
// comme dans Notability : appuyer sur un outil puis tirer déplace la barre ; un toucher bref choisit l'outil
var barPend=null, eatClick=0;
var cDrag=null;
bar.addEventListener('pointerdown',function(e){ if(compactMQ.matches){ if(bar.classList.contains('two')&&e.target.closest('button,.bs,.strip')&&!e.target.closest('.grab')) barPend={c:1,id:e.pointerId,x:e.clientX,y:e.clientY}; return; } if(!e.target.closest('button,.strip')||e.target.closest('.grab')) return; barPend={id:e.pointerId,x:e.clientX,y:e.clientY,e0:{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY}}; },true);
// iPhone : appuyer n'importe où sur la barre puis tirer vers le haut ou le bas la déplace ; tirer de côté fait défiler les outils
window.addEventListener('pointermove',function(e){ if(cDrag&&e.pointerId===cDrag.id){ e.preventDefault(); bar.style.top=clampBarY(cDrag.t0+e.clientY-cDrag.y0)+'px'; bar.style.bottom='auto'; return; }
 if(!barPend||e.pointerId!==barPend.id) return; if(document.querySelector('.ssa3reord')){ barPend=null; return; } if(Math.hypot(e.clientX-barPend.x,e.clientY-barPend.y)<10) return;
 if(barPend.c){ var ax=Math.abs(e.clientX-barPend.x), ay=Math.abs(e.clientY-barPend.y); if(ay>ax*1.2){ cDrag={id:e.pointerId,y0:barPend.y,t0:bar.getBoundingClientRect().top}; eatClick=Date.now()+800; } barPend=null; return; } var p0=barPend.e0; barPend=null; eatClick=Date.now()+800; dockDrag(p0); },true);
['pointerup','pointercancel'].forEach(function(t){ window.addEventListener(t,function(e){ if(barPend&&e.pointerId===barPend.id) barPend=null;
 if(cDrag&&e.pointerId===cDrag.id){ cDrag=null; snapCompact(); placeMini(); } },true); });
// petit écran : la barre se range en haut ou en bas (jamais au milieu de la partition)
function snapCompact(){ var r=bar.getBoundingClientRect(); st.top=(r.top+r.height/2)<innerHeight/2; st.barYc=null; savePrefs(); bar.style.transition='top .2s ease'; placeBar(); setTimeout(function(){ bar.style.transition=''; },250); }
window.addEventListener('click',function(e){ if(Date.now()<eatClick&&e.target.closest&&e.target.closest('#ssa3')){ e.preventDefault(); e.stopImmediatePropagation(); eatClick=0; } },true);
// iPad, Mac : pendant le glisser la barre montre déjà sa forme d'arrivée (verticale près d'un côté, horizontale ailleurs, poignée sous le doigt)
function dockDrag(e0){ var id=e0.pointerId, x0=e0.clientX, y0=e0.clientY, moved=false, GY=7;
 function show(x,y){ var k=dockAt(x,y), V=function(d){ return d==='left'||d==='right'; }, morph=V(k)!==V(dockPreview), ghost=null, r0=bar.getBoundingClientRect();
  if(morph&&bar.animate){ ghost=bar.cloneNode(true); ghost.removeAttribute('id'); ghost.className=bar.className; ghost.id='ssa3'; ghost.style.pointerEvents='none'; bar.parentNode.insertBefore(ghost,bar.nextSibling); }
  if(k!==dockPreview){ dockPreview=k; buildBar(); } bar.classList.add('dragging'); showDocks(true); dockHL(k); placeBar(); if(k==='free'){ bar.style.top=clampBarY(y-GY)+'px'; bar.style.bottom='auto'; }
  if(ghost) morphAnim(ghost,r0); }
 // passage horizontal ↔ vertical en douceur : l'ancienne forme s'efface vers la nouvelle place, la nouvelle apparaît depuis l'ancienne
 function morphAnim(ghost,r0){ var r1=bar.getBoundingClientRect(), dx=((r1.left+r1.width/2)-(r0.left+r0.width/2))/2, dy=((r1.top+r1.height/2)-(r0.top+r0.height/2))/2, o={duration:420,easing:'cubic-bezier(.25,.6,.3,1)'};
  try{ ghost.animate([{opacity:1,transform:'translate(0,0) scale(1)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.85)'}],o).onfinish=function(){ ghost.remove(); };
   bar.animate([{opacity:0,transform:'translate('+(-dx)+'px,'+(-dy)+'px) scale(.85)'},{opacity:1,transform:'translate(0,0) scale(1)'}],o); }catch(_){ ghost.remove(); }
  setTimeout(function(){ if(ghost.parentNode) ghost.remove(); },650); }
 function mv(e){ if(e.pointerId!==id) return; e.preventDefault(); if(!moved&&Math.hypot(e.clientX-x0,e.clientY-y0)<5) return; if(!moved) dockPreview=curDock(); moved=true; show(e.clientX,e.clientY); }
 function up(e){ if(e.pointerId!==id) return; window.removeEventListener('pointermove',mv,true); window.removeEventListener('pointerup',up,true); window.removeEventListener('pointercancel',up,true);
  showDocks(false); var k=dockPreview; dockPreview=null;
  if(moved&&e.type==='pointerup'){ st.dock=dockAt(e.clientX,e.clientY); if(st.dock==='free') st.barY=clampBarY(e.clientY-GY)/innerHeight; savePrefs(); }
  buildBar(); placeMini(); }
 window.addEventListener('pointermove',mv,true); window.addEventListener('pointerup',up,true); window.addEventListener('pointercancel',up,true); }
// marge libre entre le bord de la partition et la musique, du côté où la barre est rangée
function marginW(dd){ var sr=sc.getBoundingClientRect(); if(!MAP||!MAP.ms.length) return sr.width<1000?0:999; var r=box.getBoundingClientRect(), L=1e9, R=-1e9; MAP.ms.forEach(function(m){ L=Math.min(L,m.L); R=Math.max(R,m.R); }); var xl=r.left+(L-iSL())*Z.s, xr=r.left+(R-iSL())*Z.s; return dd==='left'?xl-Math.max(0,sr.left):Math.min(innerWidth,sr.right)-xr; }
function curDock(){ if(dockPreview) return dockPreview; if(st.dock) return st.dock; return st.barY!=null?'free':(st.top?'top':'bottom'); }
function isVert(){ var d=curDock(); return d==='left'||d==='right'; }
function dockAt(x,y){ var r=sc.getBoundingClientRect(), t=Math.max(0,r.top), bt=Math.min(innerHeight,r.bottom), l=Math.max(0,r.left), rt=Math.min(innerWidth,r.right), W=rt-l, H=bt-t;
 if(x-l<Math.max(70,W*0.12)) return 'left'; if(rt-x<Math.max(70,W*0.12)) return 'right'; return 'free'; } // ailleurs : la barre reste horizontale là où on la pose, comme dans forScore
var dockEl=null, dockW=0;
function showDocks(on){ if(!dockEl){ dockEl=document.createElement('div'); dockEl.id='ssa3docks'; ['left','right'].forEach(function(k){ var z=document.createElement('i'); z.dataset.k=k; dockEl.appendChild(z); }); document.body.appendChild(dockEl); }
 if(!on){ dockEl.style.display='none'; return; } var r=sc.getBoundingClientRect(), t=Math.max(0,r.top), bt=Math.min(innerHeight,r.bottom), l=Math.max(0,r.left), rt=Math.min(innerWidth,r.right), W=rt-l, H=bt-t;
 dockEl.style.display='block'; [].forEach.call(dockEl.children,function(z){ var k=z.dataset.k, st2=z.style;
  if(k==='top'||k==='bottom'){ st2.width=(W*0.4)+'px'; st2.height='34px'; st2.left=(l+W*0.3)+'px'; st2.top=(k==='top'?t+10:bt-44)+'px'; }
  else { var zw=34; st2.width=zw+'px'; st2.height=(H*0.5)+'px'; st2.top=(t+H*0.25)+'px'; st2.left=(k==='left'?l+4:rt-4-zw)+'px'; } }); }
function dockHL(k){ if(dockEl) [].forEach.call(dockEl.children,function(z){ z.classList.toggle('on',z.dataset.k===k); }); }
function pageBy(d){ sc.scrollTop+=d*sc.clientHeight*0.85/KV; }
function toolBtn(t,b,pop,render){ if(st.tool===t&&st.mode==='ann'&&pop){ if(pop.classList.contains('on')){ closePops(); return; } if(render) render(); openPop(pop,b); return; } setTool(t); }
function renderStrip(){ if(txtEd&&txtEd.rc) setTimeout(function(){ if(txtEd&&txtEd.rc) txtEd.rc(); },0); var sd=CTL.presets; if(!sd) return; sd.innerHTML=''; if(sd.__upd) setTimeout(sd.__upd,0);
 st.presets.forEach(function(p){ var b=document.createElement('button'); b.type='button'; b.className='pre'; b.dataset.id=p.id; b.innerHTML=presetSVG(p); b.title=p.hl?'Surligneur':'Crayon';
  b.addEventListener('click',function(e){ e.stopPropagation(); if(sd.__dragged&&Date.now()-sd.__dragged<400) return; if(st.tool==='draw'&&st.preset===p.id&&st.mode==='ann'){ if(pops.preset.classList.contains('on')) closePops(); else { renderPreset(); openPop(pops.preset,b); } return; }
   st.preset=p.id; setTool('draw'); });
  sd.appendChild(b); });
 if(!sd.__dnd){ sd.__dnd=1; presetDnD(sd); }
 syncBar(); }
// appui long sur un crayon puis glisser : changer l'ordre (le 1er crayon sert au stylet)
function presetDnD(sd){ var D=null;
 sd.addEventListener('pointerdown',function(e){ var b=e.target.closest('button.pre'); if(!b) return; D={b:b,x:e.clientX,y:e.clientY,id:e.pointerId,on:false};
  D.t=setTimeout(function(){ if(!D) return; D.on=true; try{ sd.setPointerCapture(D.id); }catch(_){} if(navigator.vibrate) navigator.vibrate(10);
   // cadre des crayons au premier plan, tous visibles, le temps de les réorganiser
   var i0=[].slice.call(sd.querySelectorAll('button.pre')).indexOf(b), ov=document.createElement('div'); ov.className='ssa3reord'+(document.documentElement.classList.contains('ssa3ss')?' ss':'');
   ov.innerHTML='<div class="rt">Glissez pour changer l’ordre · le 1ᵉʳ crayon sert au stylet</div><div class="rr">'+st.presets.map(function(q){ return '<span class="pre">'+presetSVG(q)+'</span>'; }).join('')+'</div>'; document.body.appendChild(ov);
   var br=(sd.closest('#ssa3text')||bar).getBoundingClientRect(), w=ov.offsetWidth, h=ov.offsetHeight, br0=b.getBoundingClientRect(), it=ov.querySelectorAll('.rr .pre')[i0], ir=it.getBoundingClientRect(), ox=br0.left+br0.width/2-(ir.left+ir.width/2);
   ov.style.left=Math.max(8,Math.min(innerWidth-w-8,ox))+'px'; ov.style.top=(br.top>h+16?br.top-h-10:br.bottom+10)+'px'; D.ov=ov;
   var L=[].slice.call(ov.querySelectorAll('.rr .pre')); D.b=L[i0]; D.b.classList.add('lift'); D.L=L.map(function(x){ var r=x.getBoundingClientRect(); return {el:x,m:(r.left+r.right)/2,w:r.width}; }); D.i0=i0; D.to=i0; },450); });
 sd.addEventListener('pointermove',function(e){ if(!D) return; var dx=e.clientX-D.x;
  if(!D.on){ if(Math.abs(dx)>8||Math.abs(e.clientY-D.y)>8){ clearTimeout(D.t); D=null; } return; }
  e.preventDefault(); D.b.style.transform='translateX('+dx+'px) scale(1.15)'; var x=D.L[D.i0].m+dx, to=0; D.L.forEach(function(q,k){ if(k!==D.i0&&x>q.m) to++; }); D.to=to; var W=D.L.length>1?Math.abs(D.L[1].m-D.L[0].m):D.L[D.i0].w+3;
  D.L.forEach(function(q,k){ if(k===D.i0) return; var s2=(k>D.i0&&k<=to)?-W:(k<D.i0&&k>=to)?W:0; q.el.style.transform=s2?'translateX('+s2+'px)':''; }); });
 function end(){ if(!D) return; var d=D; D=null; clearTimeout(d.t); if(!d.on) return; sd.__dragged=Date.now(); if(d.ov) d.ov.remove();
  if(d.to!==d.i0){ var m=st.presets.splice(d.i0,1)[0]; st.presets.splice(d.to,0,m); savePrefs(); } renderStrip(); }
 sd.addEventListener('pointerup',end); sd.addEventListener('pointercancel',end);
 sd.addEventListener('touchmove',function(e){ if(D&&D.on&&e.cancelable) e.preventDefault(); },{passive:false});
 sd.addEventListener('contextmenu',function(e){ e.preventDefault(); }); }
function addPreset(b){ var p=Object.assign({},curPreset(),{id:'p'+Date.now().toString(36)}); var i=st.presets.indexOf(curPreset()); st.presets.splice(i+1,0,p); st.preset=p.id; st.tool='draw'; savePrefs(); renderStrip(); setTool('draw');
 var nb=CTL.presets&&CTL.presets.querySelector('[data-id="'+p.id+'"]'); renderPreset(); openPop(pops.preset,nb||b); }
var PCOL=['#2b2b2b','#000000','#d7263d','#f26a1b','#ffd400','#8bc34a','#138a4a','#1f5fd6','#00a3c4','#7b3fbf','#ff5fa2','#8d5a2b','#888888','#ffffff'];
function wToS(w){ return Math.round(Math.log(w/0.05)/Math.log(60)*100); } function sToW(s){ return r3(0.05*Math.pow(60,s/100)); }
function hex2hsv(h){ var r=parseInt(h.substr(1,2),16)/255,g=parseInt(h.substr(3,2),16)/255,b=parseInt(h.substr(5,2),16)/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn, H=0;
 if(d){ if(mx===r) H=((g-b)/d)%6; else if(mx===g) H=(b-r)/d+2; else H=(r-g)/d+4; H*=60; if(H<0) H+=360; } return [H, mx?d/mx:0, mx]; }
function hsv2hex(H,S,V){ var c=V*S, x=c*(1-Math.abs((H/60)%2-1)), m=V-c, r=0,g=0,b=0, k=Math.floor(H/60)%6;
 if(k===0){r=c;g=x;} else if(k===1){r=x;g=c;} else if(k===2){g=c;b=x;} else if(k===3){g=x;b=c;} else if(k===4){r=x;b=c;} else {r=c;b=x;}
 return '#'+[r,g,b].map(function(v){ return ('0'+Math.round((v+m)*255).toString(16)).slice(-2); }).join(''); }
function renderPreset(){ var p=curPreset(), P=pops.preset, hsv=p.hsv||hex2hsv(p.c);
 P.className='ssa3pop ssa3brush'+(P.classList.contains('on')?' on':'');
 P.innerHTML='<div class="bh">Style pinceau</div>'+
  '<div class="bpv"><svg width="100%" height="70" viewBox="0 0 260 70"><path id="ssa3pv" d="M30 40 C80 0 120 10 140 40 S210 75 235 25" fill="none" stroke-linecap="round"/></svg></div>'+
  '<div class="bs"><div class="bl">Taille</div><div class="row"><input type="range" min="0" max="100" data-k="w" value="'+wToS(p.w)+'"><span class="bv" id="ssa3wv">'+Math.round(p.w*20)+'</span></div></div>'+
  '<div class="bs row"><div class="bl" style="flex:1">Couleur</div><button data-a="pal" class="cw" style="background:'+p.c+'" title="Couleurs"></button></div>'+
  '<div class="sws bsw" style="display:none">'+PCOL.map(function(c){ return '<button class="sw'+(c===p.c?' on':'')+'" data-c="'+c+'" style="background:'+c+'"></button>'; }).join('')+'<input type="color" value="'+p.c+'" title="Autre couleur" style="width:34px;height:32px;border:0;padding:0;background:none"></div>'+
  '<div class="bs"><div class="bl">Teinte</div><input type="range" class="hue" min="0" max="360" data-k="h" value="'+Math.round(hsv[0])+'">'+
  '<div class="bl">Saturation</div><input type="range" min="0" max="100" data-k="s" value="'+Math.round(hsv[1]*100)+'">'+
  '<div class="bl">Brillance</div><input type="range" min="0" max="100" data-k="v" value="'+Math.round(hsv[2]*100)+'">'+
  '<div class="bl">Transparence</div><input type="range" min="10" max="100" data-k="op" value="'+Math.round(p.op*100)+'"></div>'+
  '<div class="bs row"><div class="bl" style="flex:1">Superposition (surligneur)</div><button data-a="hl" class="tg'+(p.hl?' on':'')+'" title="Le trait se mélange à la partition comme un surligneur"><span></span></button></div>'+
  '<div class="bf2">'+[['left','À gauche','<path d="M15 6l-6 6 6 6"/>'],['del','Supprimer',I.clear],['dup','Dupliquer','<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'],['right','À droite','<path d="M9 6l6 6-6 6"/>']].map(function(b){ var i0=st.presets.indexOf(p), off=b[0]==='del'?st.presets.length<2:b[0]==='left'?i0<1:b[0]==='right'?i0>=st.presets.length-1:false; return '<button data-a="'+b[0]+'" title="'+b[1]+'"'+(off?' disabled':'')+'><svg class="i" viewBox="0 0 24 24">'+b[2]+'</svg><span>'+b[1]+'</span></button>'; }).join('')+'</div>';
 pv(); }
function pv(){ var p=curPreset(), e=document.getElementById('ssa3pv'); if(!e) return; e.setAttribute('stroke',p.c); e.setAttribute('stroke-opacity',p.op); e.setAttribute('stroke-width',Math.max(0.8,p.w*7)); e.style.mixBlendMode=p.hl?'multiply':'';
 var v=document.getElementById('ssa3wv'); if(v) v.textContent=Math.round(p.w*20); var cw=pops.preset.querySelector('.cw'); if(cw) cw.style.background=p.c; }
function presetChanged(){ savePrefs(); renderStrip(); pv(); }

var mini=document.createElement('div'); mini.id='ssa3mini'; document.body.appendChild(mini);
mini.innerHTML='<button type="button" data-a="ann" title="Annoter (ou toucher la partition avec le stylet)"><span class="mic"><svg viewBox="0 0 24 24">'+I.pen+'</svg><i class="mdot"></i><i class="mlock"><svg viewBox="0 0 24 24">'+FIXI.lock+'</svg></i></span><span class="mlab">Annoter</span></button>';
var miniLP=null, miniLong=false; // appui long sur « Annoter » : changer de calque sans ouvrir la barre
// glisser le bouton « Annoter » vers le haut ou le bas : il se range sur ce bord (et la barre s'ouvrira du même côté)
var mDrag=null;
mini.addEventListener('pointerdown',function(e){ mDrag={id:e.pointerId,y:e.clientY,t0:mini.getBoundingClientRect().top,on:false}; });
mini.addEventListener('pointermove',function(e){ var d=mDrag; if(!d||d.id!==e.pointerId) return; var dy=e.clientY-d.y;
 if(!d.on){ if(Math.abs(dy)<10) return; d.on=true; clearTimeout(miniLP); mini.style.transition='none'; try{ mini.setPointerCapture(e.pointerId); }catch(_){} }
 e.preventDefault(); mini.style.bottom='auto'; mini.style.top=Math.max(4,Math.min(innerHeight-mini.offsetHeight-4,d.t0+dy))+'px'; });
['pointerup','pointercancel'].forEach(function(t){ mini.addEventListener(t,function(e){ var d=mDrag; mDrag=null; if(!d||!d.on) return; miniLong=true;
 var r=mini.getBoundingClientRect(), up=(r.top+r.height/2)<innerHeight/2; st.miniTop=up;
 // la barre s'ouvrira du même côté que le bouton (iPhone : en haut/en bas ; iPad, Mac : barre libre posée en haut ou en bas de la partition)
 if(compactMQ.matches){ st.top=up; st.barYc=null; } else { var d0=curDock(); if(d0!=='left'&&d0!=='right'){ st.dock='free'; st.barY=up?0:1; } } savePrefs();
 mini.style.transition='top .2s ease'; placeMini(); setTimeout(function(){ mini.style.transition=''; },250); }); });
mini.addEventListener('pointerdown',function(e){ miniLong=false; clearTimeout(miniLP); miniLP=setTimeout(function(){ miniLong=true; renderLayers(); openPop(pops.layers,mini.querySelector('button')); },500); });
['pointerup','pointercancel','pointerleave'].forEach(function(t){ mini.addEventListener(t,function(){ clearTimeout(miniLP); }); });
mini.addEventListener('contextmenu',function(e){ e.preventDefault(); });
mini.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; e.stopPropagation(); if(miniLong){ miniLong=false; return; } enterAnn(false); });
var lhint=document.createElement('div'); lhint.id='ssa3lhint'; document.body.appendChild(lhint); var lhintT=null;
function layerHint(){ var L=store.layers.filter(function(l){ return l.id===store.active; })[0]; if(!L||mini.style.display==='none'||!mini.offsetWidth) return; var r=mini.getBoundingClientRect();
 lhint.innerHTML='<i style="background:'+layerCol(L)+'"></i>'+esc(L.name); lhint.style.display='flex'; var w=lhint.offsetWidth, h=lhint.offsetHeight, left=r.left-w-8; if(left<8) left=r.right+8;
 lhint.style.left=Math.max(8,Math.min(innerWidth-w-8,left))+'px'; lhint.style.top=(r.top+(r.height-h)/2)+'px'; lhint.classList.remove('off'); void lhint.offsetWidth; lhint.classList.add('on');
 clearTimeout(lhintT); lhintT=setTimeout(function(){ lhint.classList.remove('on'); lhint.classList.add('off'); lhintT=setTimeout(function(){ lhint.style.display='none'; },350); },1500); }
function syncMini(){ mini.classList.toggle('fx',frozen()); mini.classList.toggle('fxw',frozen()&&!fixOk()); bar.classList.toggle('fx',frozen()); var L=store.layers.filter(function(l){ return l.id===store.active; })[0], d=mini.querySelector('.mdot'); if(d){ d.style.background=layerCol(L); } var b=mini.querySelector('button'); if(b&&L) b.title='Annoter — calque : '+L.name+' (appui long pour changer de calque)';
 if(mini.__ln!==undefined&&L&&mini.__ln!==L.id&&(st.mode!=='ann'||st.auto)) layerHint(); mini.__ln=L?L.id:null; }
function place2(){ bar.classList.toggle('top',!!st.top); mini.classList.toggle('top',!!st.top); }
var rulerEl=document.createElement('div'); rulerEl.className='ssa3ruler'; rulerEl.innerHTML='<span>0°</span>'; document.body.appendChild(rulerEl);
var busyEl=document.createElement('div'); busyEl.id='ssa3busy'; busyEl.textContent='Recalage des annotations…'; document.body.appendChild(busyEl);
var toastEl=document.createElement('div'); toastEl.id='ssa3toast'; document.body.appendChild(toastEl);
var toastT=null; function toast(m,ms){ toastEl.textContent=m; toastEl.style.display='block'; clearTimeout(toastT); toastT=setTimeout(function(){ toastEl.style.display='none'; },ms||3500); }
var busyT=null; function busy(on){ clearTimeout(busyT); if(on) busyT=setTimeout(function(){ busyEl.style.display='block'; },250); else busyEl.style.display='none'; }

var pops={};
function mkPop(id){ var p=document.createElement('div'); p.className='ssa3pop'; p.id=id; document.body.appendChild(p); p.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); return p; }
pops.text=mkPop('ssa3text'); pops.stamp=mkPop('ssa3stamps'); pops.layers=mkPop('ssa3layers'); pops.more=mkPop('ssa3more');
var MLAB={cancel:'Abandonner',zoomwin:'Loupe',ruler:'Règle',layers:'Calques',addPreset:'Pinceau',clear:'Vider le calque',prev:'Écran ↑',next:'Écran ↓'};
function renderMoreTools(anc){ var d=pops.more.querySelector('.mtools'); if(!d) return; var P0=PALETTES[st.palette]||{}, L=compactMQ.matches?(P0.two&&P0.two.menu):(bar.classList.contains('vert')?['addPreset','clear','prev','next']:null); d.innerHTML=''; d.style.display=L?'':'none'; if(!L) return;
 L.forEach(function(id){ var df=CTL_DEF[id]; if(!df) return; var b=document.createElement('button'); b.type='button'; b.className='mt'+(((id==='ruler'&&st.ruler)||(id==='zoomwin'&&ZW.on))?' on':''); b.dataset.k=id; b.innerHTML=(df.html?df.html():ico(df.ico))+'<small>'+MLAB[id]+'</small>'; b.title=df.tip||'';
  b.addEventListener('click',function(e){ e.stopPropagation(); closePops(); var a2=(id==='layers'&&CTL.layerChip&&CTL.layerChip[0])||anc; df.fn(a2,e); syncBar(); }); d.appendChild(b); }); zwBtnState(); }
// apprendre l'écriture des nuances : chaque signe deux fois, gardé sur cet appareil
function learnDyn(){ var seq=[]; DYN.forEach(function(d){ seq.push(d,d); }); var k=0, S=[], cur2=null, U=userDyn();
 var ov=document.createElement('div'); ov.id='ssa3learn'; ov.innerHTML='<div class="card"><button data-a="close" class="x">✕</button><div class="hd">Écrivez <b class="tg"></b> comme d’habitude <span class="pg"></span></div><canvas width="640" height="300"></canvas><div class="bt"><button data-a="clr">Effacer</button><button data-a="skip">Passer</button><button data-a="ok" class="ok">Suivant</button></div><p>Ensuite, sur la partition : écrivez la nuance et gardez le stylet immobile un instant à la fin du dernier trait. <button data-a="reset" class="lk">Oublier mon écriture</button> · <button data-a="export" class="lk">Exporter mes exemples</button></p></div>';
 document.body.appendChild(ov); var cv2=ov.querySelector('canvas'), cx=cv2.getContext('2d');
 function bg(){ cx.clearRect(0,0,640,300); cx.strokeStyle='rgba(0,0,0,.12)'; cx.lineWidth=2; for(var i=0;i<5;i++){ cx.beginPath(); cx.moveTo(20,60+i*28); cx.lineTo(620,60+i*28); cx.stroke(); } cx.strokeStyle='#1d1d1f'; cx.lineWidth=5; cx.lineCap=cx.lineJoin='round'; S.forEach(function(Q){ cx.beginPath(); Q.forEach(function(q,i){ if(i) cx.lineTo(q[0],q[1]); else cx.moveTo(q[0],q[1]); }); cx.stroke(); }); }
 function show(){ if(k>=seq.length){ close(); toast('Merci : vos nuances sont apprises. Écrivez-les et gardez le stylet immobile un instant.',3500); return; } var d=seq[k]; var gg=dynGlyph(d); ov.querySelector('.tg').innerHTML=(gg.k==='m'?'<span style="font-family:soundslice,Bravura,serif;font-size:40px;vertical-align:-10px">'+gg.g+'</span>':'<span style="font:700 26px Georgia,serif">'+esc(gg.g)+'</span>')+' ('+(d[0]===','?'respiration':/\d/.test(d[0])?'doigté '+d[0]:d[0])+')'; ov.querySelector('.pg').textContent=(k+1)+'/'+seq.length; S=[]; bg(); }
 function xy(e){ var r=cv2.getBoundingClientRect(); return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*300/r.height]; }
 cv2.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); try{ cv2.setPointerCapture(e.pointerId); }catch(_){} cur2=[xy(e)]; S.push(cur2); bg(); });
 cv2.addEventListener('pointermove',function(e){ if(!cur2) return; e.preventDefault(); var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e]; (evs.length?evs:[e]).forEach(function(ev){ cur2.push(xy(ev)); }); bg(); });
 ['pointerup','pointercancel'].forEach(function(t){ cv2.addEventListener(t,function(){ cur2=null; }); });
 function close(){ ov.remove(); DYNT=null; }
 ov.addEventListener('pointerdown',function(e){ e.stopPropagation(); });
 ov.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; e.stopPropagation(); var a=b.dataset.a;
  if(a==='close'){ close(); return; } if(a==='clr'){ S=[]; bg(); return; } if(a==='skip'){ k++; show(); return; }
  if(a==='export'){ var U2=userDyn(); if(!Object.keys(U2).length){ toast('Aucun exemple enregistré pour l’instant.',2000); return; } var bl=new Blob([JSON.stringify({v:1,date:new Date().toISOString(),ua:navigator.userAgent,ex:U2})],{type:'application/json'}), ln=document.createElement('a'); ln.href=URL.createObjectURL(bl); ln.download='mes-nuances-soundslice.json'; document.body.appendChild(ln); ln.click(); setTimeout(function(){ URL.revokeObjectURL(ln.href); ln.remove(); },2000); toast('Fichier « mes-nuances-soundslice.json » créé : envoyez-le pour enrichir les modèles intégrés.',3500); return; }
  if(a==='reset'){ try{ localStorage.removeItem('ssAnn3:dynT'); }catch(_){} U={}; DYNT=null; toast('Écriture oubliée : seuls les modèles de base restent.',2500); return; }
  if(a==='ok'){ if(!S.length){ toast('Écrivez le signe dans le cadre.',1500); return; } var n=seq[k][0]; (U[n]=U[n]||[]).push(S.map(function(Q){ return Q.filter(function(q,i){ return i%2===0||i===Q.length-1; }).map(function(q){ return [Math.round(q[0]),Math.round(q[1])]; }); })); if(U[n].length>4) U[n].shift();
   try{ localStorage.setItem('ssAnn3:dynT',JSON.stringify(U)); }catch(_){} DYNT=null; k++; show(); } });
 show(); }
pops.more.innerHTML='<div style="display:flex;flex-direction:column;align-items:stretch"><div class="mtools"></div><button data-a="feedback" class="mfb">✉︎ Envoyer un retour (bug, idée, remarque)</button><button data-a="learn">Apprendre mes nuances (p, mf, f…)</button><button data-a="tour" class="on">Revoir la visite guidée</button><button data-a="tips">Réafficher les astuces des outils</button><button data-a="anch">'+(st.anch?'✓ ':'')+'Afficher les ancrages (A) — pour le développement</button><button data-a="lefty">'+(st.lefty?'✓ ':'')+'Mode gaucher (✕ ✓ à gauche)</button><button data-a="ask">'+(st.noAsk?'':'✓ ')+'Demander avant d’abandonner une séance</button></div><h3>Plus</h3><div style="display:flex;flex-direction:column;align-items:stretch">'+
 '<button data-a="hide">Masquer les annotations</button><button data-a="exp">Exporter les annotations (fichier)</button>'+
 '<button data-a="copy">Copier les annotations (texte)</button><label style="display:block"><button data-a="imp" type="button" style="width:calc(100% - 6px)">Importer un fichier…</button><input type="file" accept=".json,application/json" hidden></label>'+
 '<button data-a="inst">Stylet : annotation instantanée activée</button><button data-a="rescan">Analyser à nouveau la mise en page</button><button data-a="close">Fermer les annotations (relancer le favori pour les rouvrir)</button></div><p class="small" id="ssa3stats"></p>';
var impIn=pops.more.querySelector('input[type=file]');
// ---- retours des testeurs : formulaire simple, envoyé par e-mail avec les informations utiles au développement ----
// FB_MAIL : adresse de réception, à renseigner (vide = bouton « Copier » seulement)
var FB_MAIL='', ERRS=[];
// dernières erreurs JavaScript de la page (celles du favori surtout), jointes au retour
window.addEventListener('error',function(e){ ERRS.push(new Date().toTimeString().slice(0,8)+' '+String(e.message||e.error||'erreur').slice(0,160)+(e.filename?' ('+String(e.filename).split('/').pop().slice(0,40)+':'+e.lineno+')':'')); if(ERRS.length>6) ERRS.shift(); });
window.addEventListener('unhandledrejection',function(e){ ERRS.push(new Date().toTimeString().slice(0,8)+' promesse : '+String(e.reason&&(e.reason.message||e.reason)).slice(0,160)); if(ERRS.length>6) ERRS.shift(); });
function devInfo(){ var ua=navigator.userAgent, tp=navigator.maxTouchPoints||0, ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&tp>1), iphone=/iPhone|iPod/.test(ua), andr=/Android/.test(ua), mob=/Mobile/.test(ua);
 var kind=iphone||(andr&&mob)?'smartphone':(ipad||andr)?'tablette':'ordinateur', os='?', m;
 if(iphone||ipad){ m=ua.match(/OS (\d+)[_.](\d+)/)||ua.match(/Version[/](\d+)\.(\d+)/); os=(iphone?'iOS ':'iPadOS ')+(m?m[1]+'.'+m[2]:'?'); }
 else if(andr){ m=ua.match(/Android ([\d.]+)/); os='Android '+(m?m[1]:'?'); }
 else if((m=ua.match(/Mac OS X ([\d_]+)/))) os='macOS '+m[1].replace(/_/g,'.'); else if((m=ua.match(/Windows NT ([\d.]+)/))) os='Windows NT '+m[1]; else if(/Linux/.test(ua)) os='Linux';
 var br=/Edg[/]/.test(ua)?'Edge':/Firefox[/]/.test(ua)?'Firefox':/CriOS|Chrome[/]/.test(ua)?(navigator.brave?'Brave':'Chrome'):/Safari[/]/.test(ua)?'Safari':'?'; m=ua.match(/(?:Edg|Firefox|CriOS|Chrome|Version)[/]([\d.]+)/); if(m) br+=' '+m[1];
 return {kind:kind,os:os,br:br}; }
function diagText(){ var d=devInfo(), now=new Date(), L=layerById(store.active), F=store.fix, nl2=store.layers.length, nfx=store.layers.filter(function(l){ return l.fix; }).length;
 var r=function(id){ var e=document.getElementById(id); return e?(e.type==='checkbox'?(e.checked?'oui':'non'):e.value):'?'; };
 var o=['— Informations techniques (ne pas effacer) —',
  'Date : '+now.toLocaleDateString('fr-FR')+' '+now.toLocaleTimeString('fr-FR')+' ('+Intl.DateTimeFormat().resolvedOptions().timeZone+')',
  'Version du favori : '+BUILD,
  'Appareil : '+d.kind+' · '+d.os+' · '+d.br,
  'Écran : '+screen.width+'×'+screen.height+' · fenêtre '+innerWidth+'×'+innerHeight+' · densité ×'+(window.devicePixelRatio||1)+' · '+(innerWidth>innerHeight?'paysage':'portrait')+' · tactile '+(navigator.maxTouchPoints||0)+' pt',
  'Langue : '+(navigator.language||'?'),
  'Partition : '+docTitle()+' — '+location.origin+location.pathname,
  'Barre : '+(st.mode==='ann'?'ouverte':'fermée')+' · outil '+st.tool+' · '+(compactMQ.matches?'compacte (petit écran)':'large')+(st.dock?' · rangée '+st.dock:''),
  'Calques : '+nl2+' (dont '+nfx+' figé'+(nfx>1?'s':'')+') · actif « '+(L?L.name:'?')+' » · '+store.items.length+' annotations',
  'Mise en page figée : '+(F?fixModeName()+(fixOk()?' (affichée)':' (non affichée)'):'aucune'),
  'Relevé : '+(MAP?MAP.ms.length+' mesures, '+MAP.systems.length+' lignes':'en cours ou absent')+' · '+sig(),
  'Lecteur : zoom '+r('resizerange')+' · largeur '+r('stavewidthrg')+' · adapté à l’écran '+r('fitscreentoggle')+' · sauts de l’auteur '+r('respectbrksckbox'),
  'Navigateur : '+navigator.userAgent];
 if(ERRS.length) o.push('Erreurs récentes :'); ERRS.forEach(function(x){ o.push('  '+x); });
 return o.join('\n'); }
var fbEl=null;
function openFeedback(){ if(fbEl) fbEl.remove(); fbEl=document.createElement('div'); fbEl.id='ssa3fb';
 fbEl.innerHTML='<div class="fbc"><div class="fbh">Envoyer un retour</div>'+
  '<div class="fbk"><button data-k="bug" class="on">Bug</button><button data-k="idee">Demande de fonctionnalité</button><button data-k="obs">Observation / remarque</button></div>'+
  '<textarea placeholder="Décrivez ce qui se passe, ce que vous attendiez, ou votre idée…"></textarea>'+
  '<input type="text" class="fbn" placeholder="Votre nom (facultatif)">'+
  '<details><summary>Informations jointes automatiquement</summary><pre></pre></details>'+
  '<p class="fbi">'+(FB_MAIL?'Le retour part par e-mail : votre messagerie s’ouvre, il reste à toucher Envoyer. Pour une capture d’écran, ajoutez-la dans le mail.':'Touchez « Copier », puis collez le retour dans un message à l’auteur du favori, avec une capture d’écran si besoin.')+'</p>'+
  '<div class="fba"><button data-a="no">Annuler</button><button data-a="copy"'+(FB_MAIL?'':' class="pri"')+'>Copier</button>'+(FB_MAIL?'<button data-a="send" class="pri">Envoyer par e-mail</button>':'')+'</div></div>';
 document.body.appendChild(fbEl); var K='bug', ta=fbEl.querySelector('textarea'), nm=fbEl.querySelector('.fbn'); try{ nm.value=localStorage.getItem('ssAnn3:fbName')||''; }catch(_){}
 fbEl.querySelector('pre').textContent=diagText();
 var KL={bug:'Bug',idee:'Demande de fonctionnalité',obs:'Observation / remarque'};
 var body=function(){ return 'Catégorie : '+KL[K]+'\n'+(nm.value.trim()?'De : '+nm.value.trim()+'\n':'')+'\n'+(ta.value.trim()||'(pas de description)')+'\n\n'+diagText(); };
 fbEl.addEventListener('pointerdown',function(e){ e.stopPropagation(); });
 fbEl.addEventListener('click',function(e){ e.stopPropagation(); var b=e.target.closest('button'); if(!b){ if(e.target===fbEl){ fbEl.remove(); fbEl=null; } return; }
  if(b.dataset.k){ K=b.dataset.k; [].forEach.call(fbEl.querySelectorAll('.fbk button'),function(x){ x.classList.toggle('on',x===b); }); return; }
  var a=b.dataset.a; try{ localStorage.setItem('ssAnn3:fbName',nm.value.trim()); }catch(_){}
  if(a==='no'){ fbEl.remove(); fbEl=null; return; }
  if(a==='copy'){ var t=body(); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ toast('Retour copié : collez-le dans votre message.',4000); },function(){ prompt('Copiez ce texte :',t); }); return; }
  if(a==='send'&&FB_MAIL){ if(!ta.value.trim()){ ta.focus(); toast('Décrivez votre retour en quelques mots.',2000); return; }
   var sub='[Annoter Soundslice] '+KL[K]+' — '+docTitle().slice(0,40), t=body(); if(t.length>1800) t=t.slice(0,1800)+'\n…';
   location.href='mailto:'+FB_MAIL+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(t); fbEl.remove(); fbEl=null; toast('Merci ! Votre messagerie s’ouvre avec le retour prêt à envoyer.',4000); } });
 setTimeout(function(){ ta.focus(); },50); }
pops.more.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var a=b.dataset.a; if(a==='feedback'){ closePops(); openFeedback(); return; } if(a==='tour'){ closePops(); startTour(); return; } if(a==='learn'){ closePops(); learnDyn(); return; } if(a==='anch'){ st.anch=!st.anch; draw(); b.textContent=(st.anch?'✓ ':'')+'Afficher les ancrages (A) — pour le développement'; return; } if(a==='lefty'){ st.lefty=!st.lefty; savePrefs(); closePops(); buildBar(); toast(st.lefty?'Mode gaucher : ✕ et ✓ à gauche (palette Soundslice).':'Mode droitier : ✕ et ✓ à droite.'); return; } if(a==='ask'){ st.noAsk=!st.noAsk; savePrefs(); b.textContent=(st.noAsk?'':'✓ ')+'Demander avant d’abandonner une séance'; return; } if(a==='tips'){ st.tips={}; savePrefs(); closePops(); toast('Les astuces réapparaîtront à la première utilisation de chaque outil.'); return; }
 if(a==='hide'){ st.visible=!st.visible; box.style.display=st.visible?'':'none'; if(!st.visible) exitAnn(true); b.textContent=st.visible?'Masquer les annotations':'Afficher les annotations'; }
 if(a==='exp'){ var blob=new Blob([JSON.stringify(exportData(),null,1)],{type:'application/json'}), u=URL.createObjectURL(blob), l=document.createElement('a');
  l.href=u; l.download='annotations-'+(document.title||'partition').replace(/[^\w\-]+/g,'_').slice(0,40)+'.json'; document.body.appendChild(l); l.click(); setTimeout(function(){ URL.revokeObjectURL(u); l.remove(); },1000); toast('Fichier d\'annotations téléchargé.'); }
 if(a==='copy'){ var txt=JSON.stringify(exportData()); (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){ toast('Annotations copiées dans le presse-papiers.'); },function(){ prompt('Copiez ce texte :',txt); }); }
 if(a==='imp'){ impIn.click(); }
 if(a==='pos'){ st.top=!st.top; st.barY=null; st.barYc=null; place2(); buildBar(); savePrefs(); b.textContent=st.top?'Mettre la palette en bas de l\'écran':'Mettre la palette en haut de l\'écran'; closePops(); }
 if(a==='inst'){ st.instant=!st.instant; savePrefs(); b.textContent='Stylet : annotation instantanée '+(st.instant?'activée':'désactivée'); }
 if(a==='close'){ closePops(); api.toggle(); }
 if(a==='rescan'){ closePops(); delete maps[sig()]; delete mcache[sig()]; saveMaps(); MAP=null; draw(); relayout(true); } });
impIn.addEventListener('change',function(){ var f=impIn.files&&impIn.files[0]; if(!f) return; var rd=new FileReader(); rd.onload=function(){ try{ importData(JSON.parse(rd.result)); }catch(e){ toast('Fichier illisible.'); } impIn.value=''; }; rd.readAsText(f); });
function exportData(){ return {app:'soundslice-annotations',v:3,page:PATH,title:document.title,exportedAt:new Date().toISOString(),layers:store.layers,items:store.items}; }
function importData(d){ if(!d||!d.items){ toast('Ce fichier ne contient pas d\'annotations.'); return; } push();
 var have={}; store.layers.forEach(function(l){ have[l.id]=l; }); (d.layers||[]).forEach(function(l){ if(!have[l.id]){ store.layers.push({id:l.id,name:l.name,visible:true}); have[l.id]=1; } });
 var ids={}; store.items.forEach(function(it){ ids[it.id]=1; }); var n=0;
 d.items.forEach(function(it){ if(ids[it.id]) return; if(!have[it.layer]) it.layer=store.active; store.items.push(it); n++; });
 save(); draw(); closePops(); toast(n+' annotation'+(n>1?'s':'')+' importée'+(n>1?'s':'')+'.'); }
// une fenêtre d'options ne déborde jamais de l'écran : recalée dès qu'elle a sa taille définitive
// toujours rouverte en haut (même si on l'avait fait défiler)
function openPop(p,anchorEl){ openPop0(p,anchorEl); p.scrollTop=0; [].forEach.call(p.querySelectorAll('*'),function(x){ if(x.scrollTop) x.scrollTop=0; }); var fit=function(){ var q=p.getBoundingClientRect(); if(q.right>innerWidth-8) p.style.left=Math.max(8,innerWidth-q.width-8)+'px'; else if(q.left<8) p.style.left='8px'; }; fit(); requestAnimationFrame(fit); setTimeout(fit,250); }
function openPop0(p,anchorEl){ closePops(); p.classList.add('on'); var r=anchorEl.getBoundingClientRect(), w=p.offsetWidth, h=p.offsetHeight; var bb=anchorEl.closest&&anchorEl.closest('#ssa3'); if(bb){ var q=bb.getBoundingClientRect(); r={left:r.left,width:r.width,top:q.top,bottom:q.bottom}; }
 if(bb&&bar.classList.contains('vert')){ var ar=anchorEl.getBoundingClientRect(), q2=bb.getBoundingClientRect(), lft=curDock()==='left'; p.style.left=(lft?Math.min(innerWidth-w-8,q2.right+8):Math.max(8,q2.left-w-8))+'px'; p.style.maxHeight=(innerHeight-16)+'px'; p.style.overflowY='auto'; h=Math.min(h,innerHeight-16); p.style.top=Math.max(8,Math.min(innerHeight-h-8,ar.top+ar.height/2-h/2))+'px'; return; }
 p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
 // jamais plus grand que l'écran : on prend le côté le plus spacieux, et le contenu défile au doigt s'il dépasse
 var below=innerHeight-r.bottom-16, above=r.top-16, dn=(r.top+r.bottom)/2<innerHeight/2, room=Math.max(120,dn?below:above);
 // ni au-dessus ni au-dessous il n'y a la place (iPhone couché) : la fenêtre se met au milieu de l'écran, à la hauteur de l'écran
 if(Math.max(below,above)<Math.min(h,160)){ var mh=innerHeight-16; p.style.maxHeight=mh+'px'; p.style.overflowY='auto'; h=Math.min(h,mh); p.style.top=Math.max(8,(innerHeight-h)/2)+'px'; return; } if(h>room){ if(below>above){ dn=true; room=Math.max(120,below); } else if(above>below){ dn=false; room=Math.max(120,above); } }
 p.style.maxHeight=room+'px'; p.style.overflowY='auto'; h=Math.min(h,room); p.style.top=(dn?Math.min(innerHeight-h-8,r.bottom+8):Math.max(8,r.top-h-8))+'px'; }
function closePops(){ Object.keys(pops).forEach(function(k){ if(k!=='text'&&k!=='sel'&&k!=='stamp'&&k!=='shape') pops[k].classList.remove('on'); }); }
document.addEventListener('pointerdown',function(e){ if(!e.target.closest('.ssa3pop')&&!e.target.closest('#ssa3')) closePops(); },true);
// un menu de Soundslice (réglages, listes, lecteur…) passe devant la barre ; toucher la partition ou la barre la remet au premier plan
document.addEventListener('pointerdown',function(e){ var t=e.target; if(!t||!t.closest) return; var back=!ours(e)&&!t.closest('.ssa3pop,#ssa3learn,#ssa3lhint,.scrollland'); bar.classList.toggle('ssa3back',back); mini.classList.toggle('ssa3back',back); },true);
// calques, façon forScore : miniature, nom, œil ; fusionner avec le calque du dessus ; dupliquer ; appui long + glisser pour réordonner ;
// glisser vers la gauche (ou ••• à l'ordinateur) : Vider / Supprimer. Le calque du haut se dessine par-dessus.
function layerById(id){ return store.layers.filter(function(l){ return l.id===id; })[0]; }
function layerThumbs(){ var out={}, keep=geo, bb=null; geo={}; if(!MAP) { geo=keep; return out; }
 var mk={}; store.items.forEach(function(it){ var m=''; try{ m=itemSVG(it); }catch(_){} (mk[it.layer]=mk[it.layer]||[]).push(m); var G=geo[it.id]; if(G&&G.pts) G.pts.forEach(function(q){ if(!bb) bb=[q[0],q[1],q[0],q[1]]; else { bb[0]=Math.min(bb[0],q[0]); bb[1]=Math.min(bb[1],q[1]); bb[2]=Math.max(bb[2],q[0]); bb[3]=Math.max(bb[3],q[1]); } }); });
 geo=keep; if(!bb) return out; var pd=30, w=Math.max(200,bb[2]-bb[0]+2*pd), h=Math.max(260,bb[3]-bb[1]+2*pd), cx=(bb[0]+bb[2])/2, cy=(bb[1]+bb[3])/2; if(w/h>52/64) h=w*64/52; else w=h*52/64;
 Object.keys(mk).forEach(function(k){ out[k]='<svg viewBox="'+(cx-w/2).toFixed(0)+' '+(cy-h/2).toFixed(0)+' '+w.toFixed(0)+' '+h.toFixed(0)+'" preserveAspectRatio="xMidYMid meet">'+mk[k].join('').replace(/data-id="[^"]*"/g,'')+'</svg>'; }); return out; }
var LIC={merge:'<path d="M9 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4"/><rect x="3" y="9" width="12" height="12" rx="2"/><path d="M8 16l5-5M9 11h4v4"/>',dup:'<path d="M9 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4"/><rect x="3" y="9" width="12" height="12" rx="2"/><path d="M9 12v6M6 15h6"/>',
 eyeOff:'<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 6.6A17 17 0 0 0 2 12s4 6 10 6a9.7 9.7 0 0 0 4.4-1"/>'};
function secHead(fx){ var h='<div class="lsec"><svg viewBox="0 0 24 24">'+(fx?FIXI.lock:FIXI.flow)+'</svg><span>'+(fx?'Calques figés':'Calques libres')+'</span><small>'+(fx?(store.fix?fixModeName():'une seule mise en page figée'):'suivent la musique')+'</small>'+(fx&&store.fix?'<button data-a="fixchg" class="lsch">Changer…</button>':'')+'</div>';
 if(fx&&store.fix&&!fixOk()&&store.fix.mode==='author') h+='<div class="lswarn">La partition affichée ne suit pas les sauts de portée de l’auteur : les calques figés sont masqués.<button data-a="fixgo" class="lsgo">Rétablir les sauts de portée</button></div>';
 else if(fx&&store.fix&&!fixOk()) h+='<div class="lswarn">'+(store.fix.mode==='author'?'La partition affichée ne suit pas les sauts de portée de l’auteur : les calques figés sont masqués. Dans les réglages du lecteur (roue en bas à droite), cochez « Respecter les sauts de portée de l’auteur ».':'La partition affichée n’a pas les lignes de la mise en page figée : les calques figés sont masqués.<button data-a="fixgo" class="lsgo">Rétablir la mise en page figée</button>')+'</div>';
 return h; }
function addRow(fx){ return '<button data-a="add" data-fix="'+fx+'" class="lsadd" title="'+(fx?'Nouveau calque figé':'Nouveau calque libre')+'"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>'; }
function renderLayers(open){ var cnt=function(id){ return store.items.filter(function(i){ return i.layer===id; }).length; }, TH=layerThumbs();
 pops.layers.className='ssa3pop ssa3lyr'+(pops.layers.classList.contains('on')?' on':'');
 pops.layers.innerHTML='<div class="lh"><span>Calques</span><button data-a="x" class="x" title="Fermer">✕</button></div><div class="ll">'+store.layers.map(function(l,i){ var sec=''; if(i===0||!!store.layers[i-1].fix!==!!l.fix){ if(l.fix&&i>0) sec+=addRow(0); sec+=secHead(!!l.fix); } var on=l.id===store.active, n=cnt(l.id);
  return sec+'<div class="lw'+(open===l.id?' open':'')+'" data-id="'+esc(l.id)+'"><div class="la"><button data-a="fix" class="lfx" title="'+(l.fix?'Libérer : les annotations suivront la musique':'Figer : garder la mise en page figée')+'"><svg viewBox="0 0 24 24">'+(l.fix?FIXI.unlock:FIXI.lock)+'</svg>'+(l.fix?'Libérer':'Figer')+'</button><button data-a="clear" class="lc"'+(n?'':' disabled')+'>Vider</button><button data-a="del" class="ld"'+(store.layers.length<2?' disabled':'')+'>Supprimer</button></div>'+
   '<div class="lr'+(on?' act':'')+'"><span class="lt">'+(TH[l.id]||'')+(l.fix?'<i class="ltl"><svg viewBox="0 0 24 24">'+FIXI.lock+'</svg></i>':'')+'</span><span class="lnm" title="Toucher : rendre actif ; toucher le calque actif : renommer ; appui long : déplacer"><i class="lcol" style="background:'+layerCol(l)+'"></i>'+esc(l.name)+'<small>'+n+' annotation'+(n>1?'s':'')+'</small></span>'+
   '<span class="lb"><button data-a="vis" class="lv'+(l.visible?'':' off')+'" title="Afficher ou masquer"><svg viewBox="0 0 24 24">'+(l.visible?I.eye:LIC.eyeOff)+'</svg></button>'+
   '<button data-a="merge" title="Fusionner avec le calque du dessus"'+(i<1||!!store.layers[i-1].fix!==!!l.fix?' disabled':'')+'><svg viewBox="0 0 24 24">'+LIC.merge+'</svg></button>'+
   '<button data-a="dup" title="Dupliquer le calque"><svg viewBox="0 0 24 24">'+LIC.dup+'</svg></button></span>'+
   '<button data-a="more" class="lm" title="Vider ou supprimer">•••</button></div></div>'; }).join('')+(store.layers.some(function(l){ return l.fix; })?addRow(1):addRow(0)+secHead(true)+'<div class="lsnone">Un calque figé garde une mise en page fixe : pour encadrer deux lignes, tracer une accolade dans la marge… Il n’y a qu’une seule mise en page figée par partition.</div>'+addRow(1))+'</div>'+
  '<div class="lf"><button data-a="reset" class="lrs" title="Pour les essais : revenir aux calques « Mes annotations » et « Professeur » (les annotations des autres calques sont effacées ; ↶ pour annuler)">Calques par défaut</button></div>'; setTimeout(keepLayersUp,0); }
function keepLayersUp(){ var P=pops.layers; if(!P.classList.contains('on')) return; var q=bar.getBoundingClientRect(), ll=P.querySelector('.ll');
 // la liste défile : la fenêtre ne doit jamais dépasser de l'écran (ni recouvrir la barre)
 if(ll){ ll.style.maxHeight=''; var r0=P.getBoundingClientRect(), up=bar.style.display!=='none'&&r0.top<q.top&&r0.bottom>q.top-8, room=(up?q.top-8:innerHeight)-16, over=r0.height-room; if(over>0) ll.style.maxHeight=Math.max(110,ll.offsetHeight-over)+'px'; }
 var r=P.getBoundingClientRect(); if(bar.style.display!=='none'&&r.top<q.top&&r.bottom>q.top-8) P.style.top=Math.max(8,q.top-8-r.height)+'px'; else if(r.bottom>innerHeight-8) P.style.top=Math.max(8,innerHeight-8-r.height)+'px'; }
function layerToast(m){ toast(m+' – ↶ pour annuler'); }
pops.layers.addEventListener('click',function(e){ var P=pops.layers, b=e.target.closest('button'); if(P.__sw&&Date.now()-P.__sw<350) return;
 var w=e.target.closest('.lw'), id2=w&&w.dataset.id, L=id2&&layerById(id2), i=L?store.layers.indexOf(L):-1, A=layerById(store.active), ai=store.layers.indexOf(A);
 var a=b&&b.dataset.a;
 if(a==='x'){ P.classList.remove('on'); return; }
 if(a==='add'){ push(); var fx=b.dataset.fix==='1', id='l'+Date.now().toString(36), nl2={id:id,name:(fx?'Calque figé ':'Calque ')+(store.layers.length+1),visible:true};
  if(fx&&!store.fix){ askFix(function(){ var B=document.createElement('button'); B.dataset.a='add'; B.dataset.fix='1'; pops.layers.appendChild(B); B.click(); B.remove(); }); return; }
  if(fx) nl2.fix=1;
  // sous le calque actif s'il est de la même sorte, sinon en tête de sa section
  var at=(A&&!!A.fix===fx)?ai+1:(fx?store.layers.filter(function(l){ return !l.fix; }).length:0); store.layers.splice(at,0,nl2); normLayers(); store.active=id; save(); draw(); renderLayers(); syncBar(); return; }
 if(a==='fixchg'){ askFix(null,true); return; }
 if(a==='fixgo'){ restoreFix(); return; }
 if(a==='fix'&&L){ if(!L.fix&&!store.fix){ askFix(function(){ push(); L.fix=1; L.visible=true; normLayers(); save(); draw(); renderLayers(); syncBar(); layerToast('« '+L.name+' » figé'); }); return; }
  push(); if(L.fix) delete L.fix; else { L.fix=1; L.visible=true; } normLayers(); if(!store.layers.some(function(l){ return l.fix; })) delete store.fix; save(); draw(); renderLayers(); syncBar(); layerToast(L.fix?'« '+L.name+' » figé : il garde la mise en page actuelle':'« '+L.name+' » libéré : il suit la musique'); return; }
 if(a==='reset'){ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Sûr ? Toucher à nouveau'; return; } push(); var D=newStore().layers, keep={}; D.forEach(function(d){ var o=layerById(d.id); if(o){ d.name=o.id==='l1'||o.id==='l2'?d.name:o.name; } keep[d.id]=1; });
  var n0=store.items.length; store.items=store.items.filter(function(it){ return keep[it.layer]; }); store.layers=D; store.active='l1'; save(); draw(); renderLayers(); layerToast('Calques par défaut rétablis'+(n0-store.items.length?' ('+(n0-store.items.length)+' annotations retirées)':'')); return; }
 if(!L) return;
 if(a==='vis'){ L.visible=!L.visible; save(); draw(); renderLayers(); syncBar(); if(L.fix&&L.visible) restoreFix(); return; }
 if(a==='dup'){ push(); var nid='l'+Date.now().toString(36); store.layers.splice(i+1,0,L.fix?{id:nid,name:L.name+' (copie)',visible:true,fix:1}:{id:nid,name:L.name+' (copie)',visible:true});
  store.items.filter(function(it){ return it.layer===L.id; }).forEach(function(it){ var c=JSON.parse(JSON.stringify(it)); c.id=uid(); c.layer=nid; store.items.push(c); }); store.active=nid; save(); draw(); renderLayers(); layerToast('« '+L.name+' » dupliqué'); return; }
 if(a==='merge'&&i>0&&!!store.layers[i-1].fix===!!L.fix){ var U=store.layers[i-1]; push(); store.items.forEach(function(it){ if(it.layer===L.id) it.layer=U.id; }); store.layers.splice(i,1); if(store.active===L.id) store.active=U.id; U.visible=true; save(); draw(); renderLayers(); layerToast('« '+L.name+' » fusionné dans « '+U.name+' »'); return; }
 if(a==='more'){ renderLayers(w.classList.contains('open')?null:id2); return; }
 if(a==='clear'){ push(); var n=store.items.filter(function(it){ return it.layer===id2; }).length; store.items=store.items.filter(function(it){ return it.layer!==id2; }); save(); draw(); renderLayers(); layerToast(n+' annotation'+(n>1?'s':'')+' effacée'+(n>1?'s':'')); return; }
 if(a==='del'&&store.layers.length>1){ push(); store.layers.splice(i,1); store.items=store.items.filter(function(it){ return it.layer!==id2; }); if(store.active===id2) store.active=store.layers[Math.min(i,store.layers.length-1)].id; save(); draw(); renderLayers(); layerToast('Calque « '+L.name+' » supprimé'); return; }
 if(b) return;
 if(w.classList.contains('open')){ renderLayers(); return; }
 if(e.target.closest('.lnm')&&id2===store.active){ var sp=e.target.closest('.lnm'); sp.innerHTML='<input type="text" value="'+esc(L.name)+'" aria-label="Nom du calque">'; var inp=sp.firstChild; inp.focus(); inp.select();
  var done=function(){ L.name=inp.value.trim()||L.name; save(); syncBar(); renderLayers(); }; inp.addEventListener('blur',done); inp.addEventListener('keydown',function(ev){ ev.stopPropagation(); if(ev.key==='Enter') inp.blur(); if(ev.key==='Escape'){ inp.value=L.name; inp.blur(); } }); return; }
 if(id2!==store.active){ store.active=id2; L.visible=true; save(); draw(); renderLayers(); if(L.fix) restoreFix(); } });
// gestes sur une ligne : glisser à gauche = Vider/Supprimer ; appui long puis glisser = déplacer le calque
(function(){ var sw=null, P=pops.layers;
 P.addEventListener('pointerdown',function(e){ var r=e.target.closest('.lr'); if(!r||e.target.closest('input,button')) return; var W=r.parentNode;
  sw={x:e.clientX,y:e.clientY,r:r,w:W,o:W.classList.contains('open')?-225:0,h:false,mv:false,id:e.pointerId};
  sw.t=setTimeout(function(){ if(!sw||sw.h) return; sw.mv=true; P.__sw=Date.now(); try{ P.setPointerCapture(sw.id); }catch(_){} W.classList.add('lift'); if(navigator.vibrate) navigator.vibrate(10);
   var L=[].slice.call(P.querySelectorAll('.lw')); sw.rows=L.map(function(x){ var q=x.getBoundingClientRect(); return {el:x,m:(q.top+q.bottom)/2,h:q.height}; }); sw.i0=L.indexOf(W); sw.to=sw.i0; },450); });
 P.addEventListener('pointermove',function(e){ if(!sw) return; var dx=e.clientX-sw.x, dy=e.clientY-sw.y;
  if(sw.mv){ e.preventDefault(); sw.w.style.transform='translateY('+dy+'px)'; var y=sw.rows[sw.i0].m+dy, to=0; sw.rows.forEach(function(q,k){ if(k!==sw.i0&&y>q.m) to++; }); sw.to=to; var H=sw.rows[sw.i0].h;
   sw.rows.forEach(function(q,k){ if(k===sw.i0) return; var s=(k>sw.i0&&k<=to)?-H:(k<sw.i0&&k>=to)?H:0; q.el.style.transform=s?'translateY('+s+'px)':''; }); return; }
  if(!sw.h&&(Math.abs(dx)>8||Math.abs(dy)>8)){ clearTimeout(sw.t); if(Math.abs(dx)>Math.abs(dy)*1.3){ sw.h=true; try{ P.setPointerCapture(e.pointerId); }catch(_){} } else { sw=null; return; } }
  if(sw.h){ sw.r.style.transition='none'; sw.r.style.transform='translateX('+Math.max(-225,Math.min(0,sw.o+dx))+'px)'; } });
 function end(e){ if(!sw) return; var s2=sw; sw=null; clearTimeout(s2.t);
  if(s2.mv){ P.__sw=Date.now(); var nf=store.layers.filter(function(l){ return !l.fix; }).length; if(store.layers[s2.i0].fix) s2.to=Math.max(nf,s2.to); else s2.to=Math.min(nf-1,s2.to); if(s2.to!==s2.i0){ push(); var Lr=store.layers.splice(s2.i0,1)[0]; store.layers.splice(s2.to,0,Lr); save(); draw(); } renderLayers(); return; }
  if(!s2.h) return; P.__sw=Date.now(); var x=s2.o+e.clientX-s2.x; s2.r.style.transition=''; s2.r.style.transform=''; renderLayers(x<-60?s2.w.dataset.id:null); }
 P.addEventListener('pointerup',end); P.addEventListener('pointercancel',end);
 P.addEventListener('contextmenu',function(e){ if(e.target.closest('.lr')) e.preventDefault(); });
 // la ligne laisse défiler la liste au doigt (pan-y) ; une fois soulevée (appui long) ou balayée, le défilement est bloqué
 P.addEventListener('touchmove',function(e){ if(sw&&(sw.mv||sw.h)&&e.cancelable) e.preventDefault(); },{passive:false}); })();

/* ---------------- panneaux d'options (toucher à nouveau un outil, comme forScore) ---------------- */
function popTop(P){ P.style.left='50%'; P.style.transform='translateX(-50%)'; P.style.top=st.top?'calc(72px + env(safe-area-inset-top))':'calc(10px + env(safe-area-inset-top))'; P.classList.add('on'); }
function renderTextOpt(){ pops.textopt.innerHTML='<h3>Texte</h3><div class="row"><label>Taille</label>'+['Petit','Moyen','Grand'].map(function(n,i){ return '<button data-t="'+i+'" class="'+(st.textS===i?'on':'')+'">'+n+'</button>'; }).join('')+'</div><p class="small">Touchez la partition pour écrire. Touchez un texte pour le modifier, faites-le glisser pour le déplacer.</p>'; }
function renderEraser(){ var r=erR(); pops.eraser.innerHTML='<div class="ssa3pills"><button data-m="1" class="pill'+(st.erW?' on':'')+'" title="Tout le trait touché est effacé"><svg viewBox="0 0 32 16"><path d="M3 10c4-6 7-6 10-2s6 4 9-1 5-4 7-2"/></svg><span class="pl">Entier</span></button><button data-m="0" class="pill'+(st.erW?'':' on')+'" title="Seule la partie touchée du trait est effacée"><svg viewBox="0 0 32 16"><path d="M3 11c3-5 6-6 9-4"/><circle cx="17" cy="10" r="1.6" class="f"/><circle cx="22" cy="11" r="1.6" class="f"/><circle cx="27" cy="9" r="1.6" class="f"/></svg><span class="pl">Partiel</span></button></div><div class="ers"><input type="range" min="4" max="40" step="1" value="'+r+'" aria-label="Taille de la gomme"><span class="erc"><i style="width:'+(2*r)+'px;height:'+(2*r)+'px"></i></span></div><button data-a="clear" class="erclr">Effacer tout le calque actif</button>'; } // comme forScore : le cercle à droite montre la taille
pops.shape=mkPop('ssa3shapes'); pops.preset=mkPop('ssa3preset'); pops.textopt=mkPop('ssa3textopt'); pops.eraser=mkPop('ssa3eraser'); pops.sel=mkPop('ssa3sel');
pops.textopt.addEventListener('click',function(e){ var b=e.target.closest('button[data-t]'); if(!b) return; st.textS=+b.dataset.t; savePrefs(); renderTextOpt(); });
pops.eraser.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; if(b.dataset.m!=null){ st.erW=b.dataset.m==='1'; savePrefs(); renderEraser(); return; } if(b.dataset.a==='clear'){ closePops(); clearLayer(); } });
pops.eraser.addEventListener('input',function(e){ if(e.target.type!=='range') return; st.erS=+e.target.value; var i=pops.eraser.querySelector('.erc i'); if(i){ i.style.width=i.style.height=(2*st.erS)+'px'; } savePrefs(); });
pops.preset.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var p=curPreset(), i=st.presets.indexOf(p);
 if(b.dataset.c){ p.c=b.dataset.c; delete p.hsv; renderPreset(); pops.preset.querySelector('.bsw').style.display='flex'; presetChanged(); return; }
 var a=b.dataset.a;
 if(a==='pal'){ CP.tab=st.cpTab||'grid'; colorPick(b,p.c,function(c){ var q=curPreset(); q.c=c; delete q.hsv; renderPreset(); presetChanged(); }); return; }
 if(a==='hl'){ p.hl=p.hl?0:1; if(p.hl){ if(p.op>0.6) p.op=0.4; if(p.w<0.8) p.w=1.7; } else if(p.w>0.8){ p.w=0.24; p.op=1; } renderPreset(); presetChanged(); return; }
 if(a==='left'&&i>0){ st.presets.splice(i,1); st.presets.splice(i-1,0,p); }
 if(a==='right'&&i<st.presets.length-1){ st.presets.splice(i,1); st.presets.splice(i+1,0,p); }
 if(a==='dup'){ var q=Object.assign({},p,{id:'p'+Date.now().toString(36)}); st.presets.splice(i+1,0,q); st.preset=q.id; }
 if(a==='del'&&st.presets.length>1){ st.presets.splice(i,1); st.preset=st.presets[Math.max(0,i-1)].id; closePops(); }
 savePrefs(); renderStrip(); if(pops.preset.classList.contains('on')){ var nb=CTL.presets&&CTL.presets.querySelector('[data-id="'+st.preset+'"]'); renderPreset(); if(nb) openPop(pops.preset,nb); } });
pops.preset.addEventListener('input',function(e){ var p=curPreset(), t=e.target, k=t.dataset.k;
 if(t.type==='color'){ p.c=t.value; delete p.hsv; renderPreset(); pops.preset.querySelector('.bsw').style.display='flex'; presetChanged(); return; }
 if(k==='w') p.w=sToW(+t.value); if(k==='op') p.op=+t.value/100;
 if(k==='h'||k==='s'||k==='v'){ var h=p.hsv||hex2hsv(p.c); h=h.slice(); if(k==='h') h[0]=+t.value; if(k==='s') h[1]=t.value/100; if(k==='v') h[2]=t.value/100; p.hsv=h; p.c=hsv2hex(h[0],h[1],h[2]); }
 presetChanged(); });
// petit écran : un panneau (tampons, formes) se place dans l'espace libre au-dessus ou au-dessous de la barre, sans la recouvrir
// feuille iPhone : se referme en redescendant comme un tiroir
function closeSheet(P){ if(!P.classList.contains('sheet')||!P.classList.contains('on')){ P.classList.remove('on'); return; } P.classList.add('closing'); setTimeout(function(){ P.classList.remove('on','closing'); },260); }
// panneaux qui défilent : iOS cache l'ascenseur tant qu'on ne fait pas glisser ; on affiche notre propre ascenseur
// (fin et toujours visible) ; la pastille ⌄ n'est plus affichée
var VH={};
function vScroller(P){ var L=[P].concat([].slice.call(P.querySelectorAll('*'))); for(var i=0;i<L.length;i++){ var e=L[i]; if(e.scrollHeight>e.clientHeight+4&&e.clientHeight>40){ var o=getComputedStyle(e).overflowY; if(o==='auto'||o==='scroll') return e; } } return null; }
function rFill(t){ var a=+t.min||0, b=t.max===''?100:+t.max, v=+t.value; t.style.setProperty('--p',(b>a?(v-a)/(b-a)*100:0)+'%'); }
document.addEventListener('input',function(e){ var t=e.target; if(t&&t.type==='range'&&t.closest&&t.closest('.ssa3pop')) rFill(t); },true);
function vHints(){ Object.keys(pops).forEach(function(k){ var P=pops[k]; if(!P||k==='text') return; var h=VH[k];
 if(P.classList.contains('on')) [].forEach.call(P.querySelectorAll('input[type=range]'),rFill);
 if(!h){ h=VH[k]={tr:document.createElement('div'),th:document.createElement('div'),dn:document.createElement('button')}; h.tr.className='ssa3vtr'; h.th.className='ssa3vth'; h.tr.appendChild(h.th); h.dn.type='button'; h.dn.className='ssa3vdn'; h.dn.title='Faire défiler'; h.dn.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>'; document.body.appendChild(h.tr); document.body.appendChild(h.dn);
  h.dn.addEventListener('pointerdown',function(e){ e.stopPropagation(); e.preventDefault(); }); h.dn.addEventListener('click',function(e){ e.stopPropagation(); if(h.el) h.el.scrollBy({top:h.el.clientHeight*0.7,behavior:'smooth'}); }); }
 var on=P.classList.contains('on')&&getComputedStyle(P).display!=='none', el=on?vScroller(P):null; h.el=el;
 if(!el){ h.tr.style.display=h.dn.style.display='none'; return; }
 var r=el.getBoundingClientRect(), pr=P.getBoundingClientRect(), t=Math.max(r.top,pr.top), b=Math.min(r.bottom,pr.bottom,innerHeight), H=b-t-8, m=el.scrollHeight-el.clientHeight, th=Math.max(28,H*el.clientHeight/el.scrollHeight);
 h.tr.style.display='block'; h.tr.style.top=(t+4)+'px'; h.tr.style.height=H+'px'; h.tr.style.left=(Math.min(r.right,pr.right)-7)+'px'; h.th.style.height=th+'px'; h.th.style.transform='translateY('+((H-th)*(m>0?el.scrollTop/m:0))+'px)';
 h.dn.style.display='none'; }); }
document.addEventListener('scroll',function(){ vHints(); },{capture:true,passive:true}); window.addEventListener('resize',function(){ setTimeout(vHints,60); }); setInterval(vHints,350);
function fitPanel(P){ P.classList.toggle('sheet',compactMQ.matches); if(compactMQ.matches) return true; // iPhone : feuille qui monte du bas, comme forScore
 if(!compactMQ.matches||bar.style.display==='none') return false; var bb=bar.getBoundingClientRect(), up=bb.top-8, dn=innerHeight-bb.bottom-8, below=dn>=up, room=Math.max(120,(below?dn:up)-6);
 P.style.maxHeight=room+'px'; P.style.overflowY='auto'; var h=Math.min(P.offsetHeight,room), w=P.offsetWidth; P.style.transform=''; P.style.left=Math.max(4,(innerWidth-w)/2)+'px'; P.style.top=(below?bb.bottom+6:Math.max(4,bb.top-6-h))+'px'; return true; }
function openStampPanel(){ renderStampPanel(); var P=pops.stamp; P.classList.add('on');
 var bb=bar.getBoundingClientRect(), x=st.stpPos?st.stpPos[0]*innerWidth:12, y=st.stpPos?st.stpPos[1]*innerHeight:(bar.style.display!=='none'&&bb.top<innerHeight/2?bb.bottom+6:12);
 if(fitPanel(P)) return; P.style.transform=''; P.style.left=Math.max(4,Math.min(innerWidth-P.offsetWidth-4,x))+'px'; P.style.top=Math.max(4,Math.min(innerHeight-P.offsetHeight-4,y))+'px'; }
function renderStampPanel(){ var C=COLL[st.coll]||COLL[0], P=pops.stamp; P.className='ssa3pop ssa3stp'+(COLL.length<2?' one':'')+(P.classList.contains('on')?' on':'')+(P.classList.contains('sheet')?' sheet':'');
 P.innerHTML='<div class="sh"><div class="grab"></div><div class="row"><span style="width:40px"></span><button data-a="coll" class="ttl" title="Choisir une collection">'+esc(C.name)+' ▾</button><span style="flex:1"></span><button data-a="x" class="x" title="Fermer">✕</button></div></div>'+
  '<div class="clist" style="display:none">'+COLL.map(function(c,i){ return '<button data-c="'+i+'" class="'+(i===st.coll?'on':'')+'">'+esc(c.name)+'</button>'; }).join('')+'</div>'+
  '<div class="grid">'+C.items.map(function(s,i){ var on=s[0]===st.stamp[0]&&s[1]===st.stamp[1]; return '<button data-i="'+i+'" class="'+(on?'on':'')+'" title="'+esc(SVL[s[0]]||MLAB[s[0]]||s[0])+'">'+stampPreview(s,'currentColor')+'</button>'; }).join('')+'</div>'+
  '<div class="dots">'+COLL.map(function(c,i){ return '<button data-c="'+i+'" title="'+esc(c.name)+'" class="'+(i===st.coll?'on':'')+'"></button>'; }).join('')+'</div>'+
  '<div class="foot"><input type="range" min="12" max="60" data-k="stampS" value="'+Math.round(st.stampS*10)+'" title="Taille"><span class="val">'+Math.round(st.stampS*10)+'</span><span style="flex:1"></span><button data-a="col" class="cw" title="Couleur" style="background:'+st.stampC+'"></button></div>'+
  loupeRows('stLoupe')+
  '<div class="sws" style="display:none">'+PCOL.map(function(c){ return '<button class="sw'+(c===st.stampC?' on':'')+'" data-sc="'+c+'" style="background:'+c+'"></button>'; }).join('')+'</div>'+panelHandles(); panelSize(P,'stpSize'); }
pops.stamp.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var P=pops.stamp;
 if(b.dataset.i!=null){ st.stamp=COLL[st.coll].items[+b.dataset.i]; if(st.tool!=='stamp'){ st.tool='stamp'; } savePrefs(); [].forEach.call(P.querySelectorAll('.grid button'),function(x){ x.classList.toggle('on',x===b); }); syncBar(); return; }
 if(b.dataset.c!=null){ var nc=+b.dataset.c; if(nc!==st.coll&&b.closest('.dots')){ slideColl(nc-st.coll); return; } st.coll=nc; savePrefs(); renderStampPanel(); return; }
 if(b.dataset.sc){ st.stampC=b.dataset.sc; savePrefs(); renderStampPanel(); return; }
 var a=b.dataset.a; if(a==='x'){ closeSheet(P); return; }
 if(a==='coll'){ var l=P.querySelector('.clist'); l.style.display=l.style.display==='none'?'block':'none'; return; }
 if(a==='col'){ CP.tab=st.cpTab||'grid'; colorPick(b,st.stampC,function(c){ st.stampC=c; savePrefs(); renderStampPanel(); }); } });
pops.stamp.addEventListener('change',function(e){ if(e.target.dataset.k==='stLoupe'){ st.stLoupe=e.target.checked; savePrefs(); renderStampPanel(); toast(st.stLoupe?'Loupe activée : posez le doigt, faites glisser, la loupe montre où ira le tampon ; levez pour le poser.':'Loupe désactivée.',3500); } });
pops.stamp.addEventListener('input',function(e){ if(loupeInput(e)) return; if(e.target.dataset.k==='stampS'){ st.stampS=e.target.value/10; var v=pops.stamp.querySelector('.val'); if(v) v.textContent=e.target.value; savePrefs(); } });

function shCol(k){ return st.shapeC[k]||(k==='white'?'#ffffff':'#1d1d1f'); }
function shOpt(k){ var o=st.shapeO[k]||{}; if(k==='staff'&&!o.n) o.n=5; if(k==='repeat'&&o.auto==null) o.auto=1; return o; }
var SHOPT={ellipse:[['fill',1,'Remplir'],['fill',0,'Trait']],rect:[['fill',1,'Remplir'],['fill',0,'Trait']],staff:'step',repeat:'auto'};
function openShapePanel(){ renderShapePanel(); var P=pops.shape; P.classList.add('on');
 var bb=bar.getBoundingClientRect(), x=st.shpPos?st.shpPos[0]*innerWidth:12, y=st.shpPos?st.shpPos[1]*innerHeight:(bar.style.display!=='none'&&bb.top<innerHeight/2?bb.bottom+6:12);
 if(fitPanel(P)) return; P.style.transform=''; P.style.left=Math.max(4,Math.min(innerWidth-P.offsetWidth-4,x))+'px'; P.style.top=Math.max(4,Math.min(innerHeight-P.offsetHeight-4,y))+'px'; }
// case « Loupe » et ses trois curseurs (taille, zoom, distance au doigt), partagés entre tampons et formes
function loupeRows(k){ return '<label class="stl"><input type="checkbox" data-k="'+k+'"'+(st[k]?' checked':'')+'><span>Loupe pour placer précisément</span></label>'+
 (st[k]?'<div class="lpr">'+[['lpD','Taille',80,240,10,lpD(),' px'],['lpM','Zoom',15,40,1,Math.round(lpM()*10),''],['lpG','Distance au doigt',0,140,5,lpG(),' px']].map(function(r){ return '<label><span>'+r[1]+'</span><input type="range" data-k="'+r[0]+'" min="'+r[2]+'" max="'+r[3]+'" step="'+r[4]+'" value="'+r[5]+'"><b>'+(r[0]==='lpM'?'×'+(r[5]/10).toFixed(1):r[5]+r[6])+'</b></label>'; }).join('')+'</div>':''); }
function loupeInput(e){ var kk=e.target.dataset.k; if(kk!=='lpD'&&kk!=='lpM'&&kk!=='lpG') return false; var v=+e.target.value; st[kk]=kk==='lpM'?v/10:v; savePrefs(); var bb=e.target.nextElementSibling; if(bb) bb.textContent=kk==='lpM'?'×'+(v/10).toFixed(1):v+' px';
 // aperçu : la loupe s'affiche un instant au centre de la partition avec les nouveaux réglages
 var r0=box.getBoundingClientRect(), px=r0.left+Math.min(r0.width,innerWidth)/2, py=Math.max(r0.top,0)+Math.min(r0.height,innerHeight)/2+lpD()/2; loupeOn(px,py); clearTimeout(LP.pt); LP.pt=setTimeout(loupeOff,1200); return true; }
function renderShapePanel(open){ var P=pops.shape; P.className='ssa3pop ssa3stp ssa3shp'+(P.classList.contains('on')?' on':'')+(P.classList.contains('sheet')?' sheet':'');
 P.innerHTML='<div class="sh"><div class="grab"></div><div class="row"><span style="width:40px"></span><span class="ttl">Formes</span><span style="flex:1"></span><button data-a="x" class="x" title="Fermer">✕</button></div></div><div class="list">'+
  SHAPES.map(function(q){ var k=q[0], on=k===st.shape, c=shCol(k), o=SHOPT[k];
   return '<div class="srow2'+(on?' on':'')+'" data-s="'+k+'" title="'+q[1]+'"><svg class="si" viewBox="0 0 24 24" fill="none" stroke="'+(k==='white'?'#9a9a9a':'currentColor')+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+SHI[k]+'</svg><span class="ck">'+(on?'✓':'')+'</span><span style="flex:1"></span>'+
    (o?'<button data-o="'+k+'" class="op" title="Options">•••</button>':'<span class="op"></span>')+'<button data-cs="'+k+'" class="dot" style="background:'+c+'" title="Couleur"></button></div>'+
    (open&&open.o===k?'<div class="opts">'+(o==='step'?'<span class="ol">'+shOpt(k).n+' lignes</span><button data-st="-1">−</button><button data-st="1">+</button>':o==='auto'?'<button data-ok="repeat" data-oy="auto" data-ov="'+(shOpt(k).auto?0:1)+'" class="'+(shOpt(k).auto?'on':'')+'">'+(shOpt(k).auto?'✓ ':'')+'Redimensionner automatiquement</button>':o.map(function(x){ return '<button data-ok="'+k+'" data-oy="'+x[0]+'" data-ov="'+x[1]+'" class="'+(shOpt(k)[x[0]]==x[1]?'on':'')+'">'+(shOpt(k)[x[0]]==x[1]?'✓ ':'')+x[2]+'</button>'; }).join(''))+'</div>':'')+
    (open&&open.c===k?'<div class="sws" style="display:flex">'+PCOL.map(function(c2){ return '<button class="sw'+(c2===c?' on':'')+'" data-k2="'+k+'" data-sc="'+c2+'" style="background:'+c2+'"></button>'; }).join('')+'</div>':''); }).join('')+
  '</div><div class="foot"><input type="range" min="4" max="60" data-k="shapeW" value="'+Math.round(st.shapeW*100)+'" title="Épaisseur"><span class="val">'+Math.round(st.shapeW*100)+'</span></div>'+loupeRows('shLoupe')+panelHandles(); panelSize(P,'shpSize'); }
pops.shape.addEventListener('click',function(e){ var P=pops.shape, b=e.target.closest('button');
 if(b){ if(b.dataset.a==='x'){ closeSheet(P); return; }
  if(b.dataset.o){ renderShapePanel({o:b.dataset.o}); return; }
  if(b.dataset.cs){ var k3=b.dataset.cs; CP.tab=st.cpTab||'grid'; colorPick(b,shCol(k3),function(c){ st.shapeC[k3]=c; st.shape=k3; savePrefs(); renderShapePanel(); syncBar(); }); return; }
  if(b.dataset.sc){ st.shapeC[b.dataset.k2]=b.dataset.sc; st.shape=b.dataset.k2; savePrefs(); renderShapePanel(); syncBar(); return; }
  if(b.dataset.st){ var os=shOpt('staff'); os.n=Math.max(3,Math.min(12,os.n+(+b.dataset.st))); st.shapeO.staff=os; st.shape='staff'; savePrefs(); renderShapePanel({o:'staff'}); syncBar(); return; }
  if(b.dataset.ok){ var o=shOpt(b.dataset.ok); o[b.dataset.oy]=+b.dataset.ov; st.shapeO[b.dataset.ok]=o; st.shape=b.dataset.ok; savePrefs(); renderShapePanel({o:b.dataset.ok}); syncBar(); return; } }
 var r=e.target.closest('.srow2'); if(r){ st.shape=r.dataset.s; if(st.tool!=='shape') st.tool='shape'; savePrefs(); renderShapePanel(); syncBar(); } });
pops.shape.addEventListener('change',function(e){ if(e.target.dataset.k==='shLoupe'){ st.shLoupe=e.target.checked; savePrefs(); renderShapePanel(); toast(st.shLoupe?'Loupe activée : elle suit le doigt pendant le tracé de la forme.':'Loupe désactivée.',3000); } });
pops.shape.addEventListener('input',function(e){ if(loupeInput(e)) return; if(e.target.dataset.k==='shapeW'){ st.shapeW=e.target.value/100; var v=pops.shape.querySelector('.val'); if(v) v.textContent=e.target.value; savePrefs(); } });

// panneaux flottants : glisser l'en-tête pour déplacer, les traits du bas pour redimensionner (iPad, Mac)
function panelHandles(){ return compactMQ.matches?'':'<div class="rz"><span class="rl" title="Redimensionner"></span><span class="rc" title="Redimensionner"></span><span class="rr" title="Redimensionner"></span></div>'; }
function panelSize(P,key){ var z=st[key]; if(z&&!compactMQ.matches){ P.style.width=Math.min(innerWidth-8,z[0])+'px'; P.style.height=Math.min(innerHeight-8,z[1])+'px'; P.classList.add('sized'); } else { P.style.width=''; P.style.height=''; P.classList.remove('sized'); } }
function panelDrag(P,posKey,sizeKey){ var d=null;
 P.addEventListener('pointerdown',function(e){ var h=e.target.closest('.rl,.rc,.rr'), head=e.target.closest('.sh');
  if(!h&&(!head||e.target.closest('button'))) return; e.preventDefault(); e.stopPropagation(); var r=P.getBoundingClientRect();
  d={mode:h?h.className:'move',x:e.clientX,y:e.clientY,l:r.left,t:r.top,w:r.width,h:r.height}; try{ P.setPointerCapture(e.pointerId); }catch(_){} });
 P.addEventListener('pointermove',function(e){ if(!d) return; e.preventDefault(); var dx=e.clientX-d.x, dy=e.clientY-d.y;
  if(d.mode==='move'){ P.style.left=Math.max(0,Math.min(innerWidth-60,d.l+dx))+'px'; P.style.top=Math.max(0,Math.min(innerHeight-40,d.t+dy))+'px'; return; }
  var w=d.w, h=Math.max(180,Math.min(innerHeight-d.t-4,d.h+dy));
  if(d.mode==='rr') w=Math.max(220,Math.min(innerWidth-d.l-4,d.w+dx));
  if(d.mode==='rl'){ w=Math.max(220,Math.min(d.l+d.w-4,d.w-dx)); P.style.left=(d.l+d.w-w)+'px'; }
  P.style.width=w+'px'; P.style.height=h+'px'; P.classList.add('sized'); });
 ['pointerup','pointercancel'].forEach(function(t){ P.addEventListener(t,function(){ if(!d) return; var m=d.mode; d=null;
  st[posKey]=[parseFloat(P.style.left)/innerWidth,parseFloat(P.style.top)/innerHeight]; if(m!=='move') st[sizeKey]=[P.offsetWidth,P.offsetHeight]; savePrefs(); }); }); }
panelDrag(pops.stamp,'stpPos','stpSize'); panelDrag(pops.shape,'shpPos','shpSize');
// tampons : glisser le doigt vers la gauche ou la droite change de collection
// tampons : glisser vers la gauche ou la droite fait défiler les collections (la grille suit le doigt)
function slideColl(dir){ var P=pops.stamp, G=P.querySelector('.grid'); if(!G){ st.coll=(st.coll+dir+COLL.length)%COLL.length; renderStampPanel(); return; } var W=G.offsetWidth||300;
 G.style.transition='transform .16s ease-in'; G.style.transform='translateX('+(-dir*W)+'px)';
 setTimeout(function(){ st.coll=(st.coll+dir+COLL.length)%COLL.length; savePrefs(); renderStampPanel(); var N=P.querySelector('.grid'); if(!N) return;
  N.style.transition='none'; N.style.transform='translateX('+(dir*W)+'px)'; N.offsetWidth; N.style.transition='transform .2s ease-out'; N.style.transform='translateX(0)'; },160); }
(function(){ var sw=null, P=pops.stamp;
 P.addEventListener('pointerdown',function(e){ var G=e.target.closest('.grid'); if(G) sw={x:e.clientX,y:e.clientY,G:G,h:false}; });
 P.addEventListener('pointermove',function(e){ if(!sw) return; var dx=e.clientX-sw.x, dy=e.clientY-sw.y;
  if(!sw.h&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){ sw.h=true; try{ P.setPointerCapture(e.pointerId); }catch(_){} }
  if(sw.h){ sw.G.style.transition='none'; sw.G.style.transform='translateX('+dx+'px)'; } });
 function end(e){ if(!sw) return; var dx=e.clientX-sw.x, dy=e.clientY-sw.y, G=sw.G, h=sw.h||(Math.abs(dx)>60&&Math.abs(dy)<Math.abs(dx)*0.6); sw=null; if(!h) return; P.__swiped=Date.now();
  if(Math.abs(dx)>60&&COLL.length>1){ var dir=dx<0?1:-1, W=G.offsetWidth||300; G.style.transition='transform .14s ease-in'; G.style.transform='translateX('+(-dir*W)+'px)';
   setTimeout(function(){ st.coll=(st.coll+dir+COLL.length)%COLL.length; savePrefs(); renderStampPanel(); var N=P.querySelector('.grid'); if(!N) return; N.style.transition='none'; N.style.transform='translateX('+(dir*W)+'px)'; N.offsetWidth; N.style.transition='transform .2s ease-out'; N.style.transform='translateX(0)'; },140); }
  else { G.style.transition='transform .15s ease-out'; G.style.transform='translateX(0)'; } }
 P.addEventListener('pointerup',end); P.addEventListener('pointercancel',end);
 P.addEventListener('click',function(e){ if(P.__swiped&&Date.now()-P.__swiped<400){ e.stopImmediatePropagation(); } },true); })();
function clearLayer(){ var L=store.layers.filter(function(l){ return l.id===store.active; })[0]; var n=store.items.filter(function(i){ return i.layer===store.active; }).length; if(!n){ toast('Le calque actif est déjà vide.'); return; }
 if(!confirm('Effacer les '+n+' annotation'+(n>1?'s':'')+' du calque « '+(L?L.name:'')+' » ? (Annuler permet de revenir en arrière.)')) return;
 push(); store.items=store.items.filter(function(i){ return i.layer!==store.active; }); sel=[]; save(); draw(); }

/* ---------------- règle (comme forScore : un doigt la déplace, deux doigts la tournent ; tracer le long d'un bord donne un trait droit) ---------------- */
function rulerLen(){ return 2.2*Math.hypot(innerWidth,innerHeight); } // la règle traverse tout l'écran, quel que soit son angle
var RU={x:innerWidth/2,y:innerHeight*0.42,a:0,len:rulerLen()}, RP={}, rg=null;
function showRuler(){ var on=st.ruler&&st.mode==='ann'&&!st.hidden; rulerEl.style.display=on?'block':'none'; if(!on) return;
 rulerEl.style.width=RU.len+'px'; rulerEl.style.left=(RU.x-RU.len/2)+'px'; rulerEl.style.top=(RU.y-23)+'px'; rulerEl.style.transform='rotate('+RU.a+'deg)';
 var d=((Math.round(RU.a)%180)+180)%180; rulerEl.firstChild.textContent=(d>90?180-d:d)+'°'; rulerEl.firstChild.style.transform='translate(-50%,-50%) rotate('+(-RU.a)+'deg)'; }
// comme dans Notability : la règle tourne autour du cercle central, qui reste droit (degrés toujours lisibles)
function setAng(a){ var s45=Math.round(a/45)*45; RU.a=Math.abs(a-s45)<3?s45:a; showRuler(); }
/* ---------------- fenêtre de loupe, comme dans Notability ----------------
 un cadre bleu sur la partition ; on écrit en grand dans le panneau du bas, l'écriture se pose en petit dans le cadre */
var ZW={on:false};
function zwScr(x,y){ var r=box.getBoundingClientRect(); return [r.left+(x-iSL())*Z.s, r.top+(y-iST())*Z.s]; }
function zwK(){ return Math.max(6,Math.min(30,st.zwK||14)); }
function zwFit(Y,x){ var sp=Y.sp, H=zwK()*sp, pr=ZW.pane.getBoundingClientRect(), W=H*pr.width/Math.max(60,pr.height); ZW.h=H; ZW.w=W; ZW.y=Y.top+2*sp+(ZW.oy||0)*sp-H/2; ZW.sys=MAP.systems.indexOf(Y);
 var ms=MAP.ms.filter(function(m){ return MAP.systems[m.y]===Y; }), L=ms.length?Math.min.apply(null,ms.map(function(m){ return m.L; })):0; ZW.x=(x==null?L-sp:x); ZW.R=ms.length?Math.max.apply(null,ms.map(function(m){ return m.R; })):L+W; requestAnimationFrame(zwShow); }
// bords gauche et droit de la page de partition, en coordonnées de la partition
function zwXB(){ var r=cv.getBoundingClientRect(), b=box.getBoundingClientRect(), l=Math.max(r.left,0), rr=Math.min(r.right,innerWidth); return [(l-b.left)/Z.s+iSL(),(rr-b.left)/Z.s+iSL()]; }
function zwAtEnd(){ return ZW.x+ZW.w>=zwXB()[1]-1; }
// bords gauche et droit de la musique d'un système (première et dernière mesure)
function sysLR(Y){ var ms=MAP.ms.filter(function(m){ return MAP.systems[m.y]===Y; }); return ms.length?[Math.min.apply(null,ms.map(function(m){ return m.L; })),Math.max.apply(null,ms.map(function(m){ return m.R; }))]:null; }
// zone de partition visible pour le cadre bleu : du haut de la partition au haut du panneau de la loupe
function zwZone(){ var pr=ZW.pane.getBoundingClientRect(), zb=ZW.zb||[0,innerHeight]; return ZW.pt?[pr.bottom+6,zb[1]]:[zb[0],pr.top-6]; }
// le cadre caché sous la loupe (ou au-dessus de l'écran) : la partition défile pour le montrer
// Soundslice ne défile pas au-delà du début ou de la fin du morceau : si le défilement ne suffit pas, la loupe passe de l'autre côté (haut / bas)
function zwShow(again){ if(!ZW.on||ZW.fd) return; var z=zwZone(), t=zwScr(ZW.x,ZW.y)[1], b=t+ZW.h*Z.s, k=KV*Z.s||1, d=0;
 if(b>z[1]) d=b-z[1]+12; if(t-d<z[0]) d=t-z[0]-12; if(Math.abs(d)<=2) return;
 var m=scrollScore(d/k), rest=d+m; ZW.reshow=Math.abs(rest)>20;
 if(Math.abs(rest)>20&&!again&&zwHit(t+m,b+m)){ ZW.pt=!ZW.pt; ZW.ptT=Date.now(); zwLayout(); zwShow(true); } }
// fait défiler la partition de ds (pixels de défilement) ; rend le déplacement réel à l'écran (négatif = la musique monte)
function scrollScore(ds){ var a=zwScr(0,0)[1]; sc.scrollTop+=ds; var m=zwScr(0,0)[1]-a; if(Math.abs(m)>0.5) return m;
 var se=document.scrollingElement; if(se&&se!==sc){ se.scrollTop+=ds*(KV*Z.s||1); m=zwScr(0,0)[1]-a; } return m; }
function zwHit(t,b){ var pr=ZW.pane.getBoundingClientRect(); return Math.min(b,pr.bottom)-Math.max(t,pr.top)>8; }
function zwLayout(){ var sr=sc.getBoundingClientRect(), br=bar.getBoundingClientRect(), l=Math.max(0,sr.left)+6, r=Math.min(innerWidth,sr.right)-6, b=Math.min(innerHeight,sr.bottom)-6;
 if(bar.style.display!=='none'){ if(bar.classList.contains('vert')){ if(br.left<(l+r)/2) l=br.right+6; else r=br.left-6; } else if(br.top>(sr.top+sr.bottom)/2) b=br.top-6; }
 var T=Math.max(0,sr.top)+6; if(bar.style.display!=='none'&&!bar.classList.contains('vert')&&br.bottom<(sr.top+sr.bottom)/2) T=br.bottom+6; ZW.zb=[T,b];
 var h=Math.min(300,Math.max(150,(b-T)*0.36)); ZW.pane.style.left=l+'px'; ZW.pane.style.width=(r-l)+'px'; ZW.pane.style.top=(ZW.pt?T:b-h)+'px'; ZW.pane.style.height=h+'px'; }
// la loupe a besoin de place : son panneau (150 px au moins) et un cadre où l'on voit au moins une portée
function zwRoom(){ var sr=sc.getBoundingClientRect(), br=bar.getBoundingClientRect(), l=Math.max(0,sr.left), r=Math.min(innerWidth,sr.right), T=Math.max(0,sr.top), b=Math.min(innerHeight,sr.bottom), vis=bar.style.display!=='none';
 if(vis){ if(bar.classList.contains('vert')){ if(br.left<(l+r)/2) l=br.right; else r=br.left; } else if(br.top>(T+b)/2) b=Math.min(b,br.top); else T=Math.max(T,br.bottom); }
 var F=MAP&&firstSys(), stave=F?Math.max(60,7*F.sp*Z.s):80; return (b-T)>=150+stave+24&&(r-l)>=260; }
function toggleZW(force){ var on=force==null?!ZW.on:force; if(on===ZW.on) return; ZW.land=innerWidth>innerHeight;
 if(on&&MAP&&!zwRoom()){ toast(innerWidth>innerHeight&&innerHeight<600?'Pas assez de place pour la loupe : tournez l’appareil en portrait.':'Pas assez de place pour la loupe : agrandissez la fenêtre.',2600); return; }
 if(!on){ ZW.on=false; cancelAnimationFrame(ZW.raf); ZW.pane.remove(); ZW.frame.remove(); syncBar(); autoLater(); return; }
 if(st.mode!=='ann') enterAnn(false); if(!MAP){ toast('Patientez : la mise en page est en cours d’analyse.',1500); return; } ZW.on=true;
 var p=document.createElement('div'); p.id='ssa3zw'; p.innerHTML='<canvas></canvas><svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><use href="#ssa3g"/></svg><i class="zwm"></i><b class="zws"></b><b class="zwh" title="Taquet : faire glisser pour régler la zone d’avance automatique"></b><div class="zwb"><button data-a="l" title="Reculer">←</button><button data-a="r" title="Avancer">→</button><button data-a="nl" title="Système suivant">↵</button><button data-a="x" title="Fermer la loupe">✕</button></div>';
 document.body.appendChild(p); ZW.pane=p; ZW.cv=p.querySelector('canvas'); ZW.svg=p.querySelector('svg');
 var f=document.createElement('div'); f.id='ssa3zwf'; f.innerHTML='<b class="zws"></b><i class="zwr" title="Faire glisser pour agrandir ou réduire le cadre (zoom de la loupe)"></i>'; document.body.appendChild(f); ZW.frame=f;
 // iOS prend l'écriture prolongée pour un appui long : pas de sélection de texte ni de menu « Copier… » dans la loupe
 [p,f].forEach(function(el){ el.addEventListener('touchstart',function(e){ if(!e.target.closest('button')){ e.preventDefault(); try{ getSelection().removeAllRanges(); }catch(_){} } },{passive:false});
  ['selectstart','contextmenu','dragstart'].forEach(function(t){ el.addEventListener(t,function(e){ e.preventDefault(); }); }); });
 ZW.pt=false; zwLayout(); var c=sc.getBoundingClientRect(), vis=MAP.systems.filter(function(Y){ var q=zwScr(0,Y.top); return q[1]>c.top&&q[1]<c.bottom-p.offsetHeight-40; })[0]||firstSys(); zwFit(vis,null); zwSide();
 p.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; e.stopPropagation(); var a=b.dataset.a;
  clearTimeout(ZW.advT); ZW.mx=-1e9; if(a==='x') toggleZW(false); else if(a==='l') ZW.x-=ZW.w*0.5; else if(a==='r'){ if(zwAtEnd()) zwNext(); else ZW.x+=ZW.w*0.5; } else if(a==='nl') zwNext(); });
 // taquet (comme les tabulations de Word) : régler la largeur de la zone bleue d'avance automatique
 var th=p.querySelector('.zwh'), td=null;
 th.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); td=e.pointerId; try{ th.setPointerCapture(e.pointerId); }catch(_){} });
 th.addEventListener('pointermove',function(e){ if(td!==e.pointerId) return; var r=p.getBoundingClientRect(); st.zwM=Math.max(0.08,Math.min(0.5,1-(e.clientX-r.left)/r.width)); });
 ['pointerup','pointercancel'].forEach(function(t){ th.addEventListener(t,function(e){ if(td!==e.pointerId) return; td=null; savePrefs(); }); });
 // écrire dans le panneau : chaque point est ramené dans le cadre de la partition
 var cvs=ZW.cv;
 function map(ev){ var r=cvs.getBoundingClientRect(), x=ZW.x+(ev.clientX-r.left)/r.width*ZW.w, y=ZW.y+(ev.clientY-r.top)/r.height*ZW.h, q=zwScr(x,y); return {clientX:q[0],clientY:q[1],pointerId:ev.pointerId,pointerType:ev.pointerType,pressure:ev.pressure,isTrusted:true,getCoalescedEvents:function(){ return (ev.getCoalescedEvents?ev.getCoalescedEvents():[ev]).map(map); }}; }
 cvs.addEventListener('pointerdown',function(e){ if(e.pointerType==='touch'&&st.penSess&&!st.fingerDraw) return; e.preventDefault(); e.stopPropagation(); try{ cvs.setPointerCapture(e.pointerId); }catch(_){} closePops(); clearTimeout(ZW.advT); ZW.ptr=e.pointerId; startTool(map(e)); });
 cvs.addEventListener('pointermove',function(e){ if(ZW.ptr!==e.pointerId||!cur) return; e.preventDefault(); moveTool(map(e)); });
 ['pointerup','pointercancel'].forEach(function(t){ cvs.addEventListener(t,function(e){ if(ZW.ptr!==e.pointerId) return; ZW.ptr=null; var P=cur&&cur.P; if(cur){ if(t==='pointerup') endTool(); else cancelCur(); }
  // avance automatique : on a écrit dans la zone bleue du bord droit, le cadre glisse
  // attendre un instant : en écriture script on lève le stylet entre deux lettres (mf), le saut ne doit pas couper le mot
  if(P&&P.length&&t==='pointerup'){ var mx=Math.max.apply(null,P.map(function(q){ return q[0]; })); ZW.mx=Math.max(ZW.mx||-1e9,mx);
   if(ZW.mx>ZW.x+ZW.w*(1-(st.zwM||0.2))){ clearTimeout(ZW.advT); ZW.advT=setTimeout(function(){ if(ZW.ptr!=null||!ZW.on) return; var end=zwAtEnd(); ZW.x=ZW.mx-ZW.w*0.15; ZW.mx=-1e9; if(end||ZW.x>ZW.R) zwNext(); },800); } } }); });
 // déplacer le cadre bleu sur la partition ; au lâcher il se recale sur la portée la plus proche
 f.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); if(e.target.closest('.zwr')) return; try{ f.setPointerCapture(e.pointerId); }catch(_){} ZW.fd={x:e.clientX,y:e.clientY,x0:ZW.x,y0:ZW.y}; });
 // poignée du coin, comme dans Notability : un cadre plus petit = un zoom plus fort dans le panneau ; le coin haut-gauche reste en place
 var rz=f.querySelector('.zwr'), rd=null;
 rz.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); var Y=MAP.systems[ZW.sys]; if(!Y) return; try{ rz.setPointerCapture(e.pointerId); }catch(_){} rd={id:e.pointerId,x:e.clientX,y:e.clientY,k0:zwK(),h0:ZW.h,w0:ZW.w,sp:Y.sp}; f.classList.add('rs'); });
 rz.addEventListener('pointermove',function(e){ if(!rd||rd.id!==e.pointerId) return; e.preventDefault(); var dx=(e.clientX-rd.x)/Z.s, dy=(e.clientY-rd.y)/Z.s, dh=(dy+dx*rd.h0/rd.w0)/2; st.zwK=Math.max(6,Math.min(30,rd.k0+dh/rd.sp)); });
 ['pointerup','pointercancel'].forEach(function(t){ rz.addEventListener(t,function(e){ if(!rd||rd.id!==e.pointerId) return; rd=null; f.classList.remove('rs'); savePrefs(); }); });
 f.addEventListener('pointermove',function(e){ if(!ZW.fd) return; ZW.fd.cy=e.clientY; ZW.x=ZW.fd.x0+(e.clientX-ZW.fd.x)/Z.s; ZW.y=ZW.fd.y0+(e.clientY-ZW.fd.y)/Z.s; });
 // au lâcher, le cadre reste où on l'a posé (au-dessus ou au-dessous de la portée) ; il s'accroche à la portée qu'il contient le plus
 ['pointerup','pointercancel'].forEach(function(t){ f.addEventListener(t,function(){ if(!ZW.fd) return; ZW.fd=null; var Y=zwPick(); if(!Y) return; var c=ZW.y+ZW.h/2, k=zwK();
  ZW.oy=Math.max(-(k/2-1),Math.min(k/2-1,(c-(Y.top+2*Y.sp))/Y.sp)); zwFit(Y,ZW.x); }); });
 (function loop(){ if(!ZW.on) return; zwEdge(); zwRender(); ZW.raf=requestAnimationFrame(loop); })(); syncBar(); }
// cadre tiré contre le haut de la partition ou contre la loupe : la partition défile sous le cadre, qui reste sous le doigt
// glisser du cadre (comme sur iPhone) :
// - le cadre poussé dans la loupe fait passer la loupe de l'autre côté de l'écran ;
// - le cadre reste toujours visible : il s'arrête au bord de la partition (le doigt peut continuer) ;
// - arrêté au bord, la partition défile sous lui tant que le doigt pousse
function zwEdge(){ var fd=ZW.fd; if(!fd||fd.cy==null) return; var zb=ZW.zb||[0,innerHeight], fh=ZW.h*Z.s, t=zwScr(ZW.x,ZW.y)[1], b=t+fh, pr=ZW.pane.getBoundingClientRect();
 if(Date.now()-(ZW.ptT||0)>600&&((!ZW.pt&&b>pr.top+fh*0.4)||(ZW.pt&&t<pr.bottom-fh*0.4))){ ZW.pt=!ZW.pt; ZW.ptT=Date.now(); zwLayout(); }
 var c=0; if(t<zb[0]) c=(zb[0]-t)/Z.s; else if(b>zb[1]) c=-(b-zb[1])/Z.s; if(c){ ZW.y+=c; fd.y0+=c; t+=c*Z.s; b+=c*Z.s; }
 var v=0; if(t<=zb[0]+4&&fd.cy<t+fh*0.5) v=-Math.min(22,4+Math.max(0,t+fh*0.5-fd.cy)/4); else if(b>=zb[1]-4&&fd.cy>b-fh*0.5) v=Math.min(22,4+Math.max(0,fd.cy-(b-fh*0.5))/4); if(!v) return;
 var m=scrollScore(v); if(m){ var dc=-m/Z.s; fd.y0+=dc; ZW.y+=dc; } }
function zwPick(){ var c=ZW.y+ZW.h/2, best=null, bd=1e9; MAP.systems.forEach(function(Y){ if(Y.bot<ZW.y||Y.top>ZW.y+ZW.h) return; var d=Math.abs((Y.top+Y.bot)/2-c); if(d<bd){ bd=d; best=Y; } }); return best||sysAt0(c); }
// appui long du stylet : la zone visée ne doit pas finir sous la loupe ; on place la loupe du côté libre plutôt que de faire défiler ce qu'on vise
// iOS peut ignorer le défilement tant que le stylet est posé : on réessaie au lever
window.addEventListener('pointerup',function(){ if(ZW.on&&ZW.reshow) setTimeout(function(){ ZW.reshow=false; zwShow(true); },50); },true);
function openZWAt(q){ toggleZW(true); if(!ZW.on) return; var Y=sysAt0(q[1]); if(!Y) return; zwFit(Y,q[0]-ZW.w*0.25); zwSide(); }
function zwSide(){ var t=zwScr(ZW.x,ZW.y)[1], b=t+ZW.h*Z.s, ov=function(){ var pr=ZW.pane.getBoundingClientRect(); return Math.max(0,Math.min(b,pr.bottom)-Math.max(t,pr.top)); }, o1=ov();
 if(o1<=8) return; ZW.pt=!ZW.pt; zwLayout(); if(ov()>=o1){ ZW.pt=!ZW.pt; zwLayout(); } else ZW.ptT=Date.now(); }
function zwNext(){ var cyc=ZW.y+ZW.h/2, nx=MAP.systems.filter(function(Y){ return Y.top+2*Y.sp>cyc+Y.sp; }).sort(function(a,b){ return a.top-b.top; })[0]; if(nx) zwFit(nx,null); else toast('Dernier système.',1200); }
function zwRender(){ var p=ZW.pane; if(!p||!p.isConnected) return; zwLayout(); var c=ZW.cv, W=p.clientWidth, H=p.clientHeight, dpr=Math.min(2,window.devicePixelRatio||1);
 if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){ c.width=Math.round(W*dpr); c.height=Math.round(H*dpr); }
 // la hauteur du cadre suit la portée, sa largeur suit les proportions du panneau
 var Y=MAP.systems[ZW.sys]; if(Y&&!ZW.fd){ ZW.h=zwK()*Y.sp; } ZW.w=ZW.h*W/Math.max(60,H);
 var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
 try{ var k=cv.width/cv.offsetWidth; x.drawImage(cv,(ZW.x-iSL())*k,(ZW.y-iST())*k,ZW.w*k,ZW.h*k,0,0,c.width,c.height); }catch(_){}
 var zm=(st.zwM||0.2)*100, zq=p.querySelector('.zwm'), zh=p.querySelector('.zwh'); zq.style.width=zm+'%'; zh.style.left=(100-zm)+'%';
 ZW.svg.setAttribute('viewBox',(ZW.x-iSL())+' '+(ZW.y-iST())+' '+ZW.w+' '+ZW.h);
 var Ys=ZW.fd?zwPick():MAP.systems[ZW.sys], lr=Ys&&sysLR(Ys);
 // le cadre bute sur les bords de la page, sans marge (comme Notability)
 var xb=zwXB(); if(ZW.w>=xb[1]-xb[0]) ZW.x=xb[0]; else ZW.x=Math.max(xb[0],Math.min(xb[1]-ZW.w,ZW.x));
 // repère bleu à gauche : la portée à laquelle s'accroche ce qu'on écrit (pendant le déplacement : celle qui sera choisie)
 if(Ys){ var t0=(Ys.top-ZW.y)/ZW.h, t1=(Ys.bot-ZW.y)/ZW.h; [ZW.frame.querySelector('.zws'),p.querySelector('.zws')].forEach(function(e){ if(!e) return; e.style.top=(Math.max(0,t0)*100)+'%'; e.style.height=(Math.max(0,Math.min(1,t1)-Math.max(0,t0))*100)+'%';
  // le trait est accroché au début de la portée (pas au bord du cadre) ; si le début est hors du cadre, il reste au bord gauche
  var fx=lr?Math.max(0,Math.min(0.97,(lr[0]-ZW.x)/ZW.w)):0; e.style.left=e===ZW.frame.querySelector('.zws')?'calc('+(fx*100)+'% - 9px)':'calc('+(fx*100)+'% - 8px)'; if(!fx) e.style.left=e===ZW.frame.querySelector('.zws')?'3px':'2px'; }); }
 var a=zwScr(ZW.x,ZW.y), fr=ZW.frame.style, fw=ZW.w*Z.s, fh=ZW.h*Z.s; fr.left=a[0]+'px'; fr.top=a[1]+'px'; fr.width=fw+'px'; fr.height=fh+'px';
 // le cadre passe sous les barres de Soundslice et sous la palette, comme la partition
 var zb=ZW.zb||[0,innerHeight], it=Math.max(0,zb[0]-6-a[1]), ib=Math.max(0,a[1]+fh-(zb[1]+6)), ty=it>0?it:-24, by=ib>0?fh-ib:fh+24;
 fr.clipPath=fr.webkitClipPath=(it||ib)?'polygon(-24px '+ty+'px,'+(fw+24)+'px '+ty+'px,'+(fw+24)+'px '+by+'px,-24px '+by+'px)':''; }
function toggleRuler(){ st.ruler=!st.ruler; if(st.ruler&&st.mode!=='ann') enterAnn(false); if(st.ruler){ RU.len=rulerLen(); if(RU.x>innerWidth||RU.y>innerHeight){ RU.x=innerWidth/2; RU.y=innerHeight*0.42; } } showRuler(); syncBar(); }
rulerEl.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); if(e.altKey){ rot={a0:RU.a,b0:Math.atan2(e.clientY-RU.y,e.clientX-RU.x)}; try{ rulerEl.setPointerCapture(e.pointerId); }catch(_){} return; } RP[e.pointerId]=[e.clientX,e.clientY]; if(e.pointerType!=='mouse') rTap={x:e.clientX,y:e.clientY,t:Date.now(),n:Object.keys(RP).length}; try{ rulerEl.setPointerCapture(e.pointerId); }catch(_){} startRg(); });
var rTap=null, rLast=0; // iPad / iPhone : double toucher sur la règle = +45° (iOS n'envoie pas de double-clic ici)
var rot=null;
rulerEl.addEventListener('pointermove',function(e){ if(rot){ e.preventDefault(); setAng(rot.a0+(Math.atan2(e.clientY-RU.y,e.clientX-RU.x)-rot.b0)*180/Math.PI); return; } if(!RP[e.pointerId]) return; e.preventDefault(); e.stopPropagation(); RP[e.pointerId]=[e.clientX,e.clientY]; moveRg(); });
['pointerup','pointercancel'].forEach(function(t){ rulerEl.addEventListener(t,function(e){ rot=null; if(!RP[e.pointerId]) return; delete RP[e.pointerId]; startRg();
  if(t==='pointerup'&&rTap&&rTap.n===1&&Date.now()-rTap.t<300&&Math.hypot(e.clientX-rTap.x,e.clientY-rTap.y)<10){ var now=Date.now(); if(now-rLast<380){ rLast=0; setAng((Math.round(RU.a/45)+1)*45); } else rLast=now; } rTap=null; }); });
['touchstart','touchmove','gesturestart'].forEach(function(t){ rulerEl.addEventListener(t,function(e){ if(e.cancelable) e.preventDefault(); e.stopPropagation(); if(t==='gesturestart') rg2=RU.a; },{passive:false}); });
var rg2=0; rulerEl.addEventListener('gesturechange',function(e){ e.preventDefault(); e.stopPropagation(); if(e.rotation!=null) setAng(rg2+e.rotation); },{passive:false}); // Safari Mac : rotation à deux doigts sur le pavé tactile
rulerEl.addEventListener('wheel',function(e){ e.preventDefault(); e.stopPropagation(); var d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX; setAng(RU.a+Math.max(-6,Math.min(6,d*0.15))); },{passive:false}); // molette ou deux doigts sur le pavé tactile : tourner
rulerEl.addEventListener('dblclick',function(e){ e.preventDefault(); e.stopPropagation(); setAng((Math.round(RU.a/45)+1)*45); }); // double-clic : +45°
function startRg(){ var k=Object.keys(RP); if(!k.length){ rg=null; return; } var a=RP[k[0]], b=RP[k[1]]||null;
 rg={x0:RU.x,y0:RU.y,a0:RU.a,c0:b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a.slice(),ang0:b?Math.atan2(b[1]-a[1],b[0]-a[0]):null}; }
function moveRg(){ if(!rg) return; var k=Object.keys(RP), a=RP[k[0]], b=RP[k[1]]||null; var c=b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a;
 RU.x=rg.x0+c[0]-rg.c0[0]; RU.y=rg.y0+c[1]-rg.c0[1];
 if(b&&rg.ang0!=null){ setAng(rg.a0+(Math.atan2(b[1]-a[1],b[0]-a[0])-rg.ang0)*180/Math.PI); return; }
 showRuler(); }
function rulerSnap(cx,cy){ if(!st.ruler||rulerEl.style.display!=='block') return null; var ar=RU.a*Math.PI/180, u=[Math.cos(ar),Math.sin(ar)], n=[-u[1],u[0]];
 for(var sg=-1;sg<=1;sg+=2){ var p0=[RU.x+n[0]*23*sg,RU.y+n[1]*23*sg], d=(cx-p0[0])*n[0]+(cy-p0[1])*n[1], al=(cx-RU.x)*u[0]+(cy-RU.y)*u[1];
  if(Math.abs(d)<28&&Math.abs(al)<RU.len/2+20) return {p0:p0,u:u}; } return null; }
function rproj(R,cx,cy){ var t=(cx-R.p0[0])*R.u[0]+(cy-R.p0[1])*R.u[1]; return [R.p0[0]+R.u[0]*t, R.p0[1]+R.u[1]*t]; }

/* ---------------- sélection (lasso libre ou rectangle, façon forScore) ---------------- */
var sel=[], selPoly=null, CLIP=null;
function inPoly(q,Pl){ var x=q[0], y=q[1], ins=false; for(var i=0,j=Pl.length-1;i<Pl.length;j=i++){ var xi=Pl[i][0], yi=Pl[i][1], xj=Pl[j][0], yj=Pl[j][1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) ins=!ins; } return ins; }
function selBoxOf(P){ var xs=P.map(function(q){ return q[0]; }), ys=P.map(function(q){ return q[1]; }); return Math.max(Math.max.apply(null,xs)-Math.min.apply(null,xs),Math.max.apply(null,ys)-Math.min.apply(null,ys)); }
function rectPoly(a,b){ var x0=Math.min(a[0],b[0]), x1=Math.max(a[0],b[0]), y0=Math.min(a[1],b[1]), y1=Math.max(a[1],b[1]); return [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]; }
function polyD(P){ return P.length?'M'+P.map(function(q){ return q[0].toFixed(1)+' '+q[1].toFixed(1); }).join(' L')+' Z':''; }
function selBox(){ var xs=[], ys=[]; (selPoly||[]).forEach(function(q){ xs.push(q[0]); ys.push(q[1]); });
 if(!xs.length) sel.forEach(function(id){ var G=geo[id]; if(!G) return; G.pts.forEach(function(q){ xs.push(q[0]); ys.push(q[1]); }); var r=G.r||0; if(r&&G.pts[0]){ xs.push(G.pts[0][0]-r,G.pts[0][0]+r); ys.push(G.pts[0][1]-r,G.pts[0][1]+r); } });
 if(!xs.length) return null; var m=6/Z.s; return [Math.min.apply(null,xs)-m,Math.min.apply(null,ys)-m,Math.max.apply(null,xs)+m,Math.max.apply(null,ys)+m]; }
function inSel(p){ if(selPoly) return inPoly(p,selPoly); var b=selBox(); return b&&p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3]; }
function selSVG(){ var w=(1.4/Z.s).toFixed(2), da=(6/Z.s).toFixed(1)+' '+(4/Z.s).toFixed(1);
 if(selPoly) return '<path data-sel="1" d="'+polyD(selPoly)+'" fill="#fff" fill-opacity=".55" stroke="#111" stroke-width="'+w+'" stroke-dasharray="'+da+'"/>';
 var b=selBox(); if(!b) return ''; return '<rect data-sel="1" x="'+b[0].toFixed(1)+'" y="'+b[1].toFixed(1)+'" width="'+(b[2]-b[0]).toFixed(1)+'" height="'+(b[3]-b[1]).toFixed(1)+'" fill="#fff" fill-opacity=".55" stroke="#111" stroke-width="'+w+'" stroke-dasharray="'+da+'"/>'; }
// le lasso découpe les traits : seule la partie entourée est sélectionnée, le reste reste en place
function lassoSelect(Pl){ var vis=visibleLayers(), out=[], ns=[], cut=false, T=Date.now();
 store.items.forEach(function(it){ var G=geo[it.id]; if(!G||!vis[it.layer]){ out.push(it); return; }
  if(!G.stroke){ if(G.pts.some(function(q){ return inPoly(q,Pl); })) ns.push(it.id); out.push(it); return; }
  var ins=[], outs=[], anyIn=false, anyOut=false;
  (G.segs||[G.pts]).forEach(function(S){ var D=dens(S,Math.max(0.5,1.5/Z.s)), run=[], st0=null;
   D.forEach(function(q){ var k=inPoly(q,Pl); if(k) anyIn=true; else anyOut=true; if(st0!==null&&k!==st0){ (st0?ins:outs).push(run); run=[run[run.length-1]]; } st0=k; run.push(q); });
   if(run.length) (st0?ins:outs).push(run); });
  if(!anyIn){ out.push(it); return; } if(!anyOut){ out.push(it); ns.push(it.id); return; }
  cut=true; var mk=function(P,selq){ if(P.length<2) return; var n={id:uid(),t:it.t,layer:it.layer,type:'stroke',c:it.c,w:it.w}; if(it.hl) n.hl=1; if(it.op!=null) n.op=it.op; if(classify(simplify(P),n)){ out.push(n); if(selq) ns.push(n.id); } };
  ins.forEach(function(P){ mk(P,true); }); outs.forEach(function(P){ mk(P,false); }); });
 if(cut){ push(); store.items=out; save(); } sel=ns; selPoly=ns.length?Pl:null; }
var SELI={pin:'<path d="M12 21l-3-8a4.5 4.5 0 1 1 6 0z"/><circle cx="12" cy="9.5" r="1.5"/>',mv:'<path d="M5 5l6 6M5 5v5M5 5h5M19 19l-6-6M19 19v-5M19 19h-5"/>',dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2M14 11v6M11 14h6"/>',
 copy:'<rect x="8" y="3" width="11" height="15" rx="2"/><path d="M5 7v12a2 2 0 0 0 2 2h9"/>',copyA:'<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/>',pasteA:'<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/>',back:'<path d="M20 5v6a3 3 0 0 1-3 3H5M9 10l-4 4 4 4"/>',cut:'<circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
 grp:'<rect x="3" y="3" width="18" height="18" rx="3" stroke-dasharray="3 2"/><path d="M8 15l3-7 2 4 3-2"/>',adj:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
function selScreen(){ var b=selBox(); if(!b) return null; var r=box.getBoundingClientRect(); return {l:(b[0]-iSL())*Z.s+r.left,t:(b[1]-iST())*Z.s+r.top,r:(b[2]-iSL())*Z.s+r.left,b:(b[3]-iST())*Z.s+r.top}; }
function placeSelPop(){ var P=pops.sel, q=selScreen(); P.style.transform=''; if(!q){ popTop(P); return; } var w=P.offsetWidth, h=P.offsetHeight, x=(q.l+q.r)/2-w/2, y=q.b+10;
 if(y+h>innerHeight-8) y=q.t-h-10; if(y<8) y=Math.min(innerHeight-h-8,Math.max(8,(q.t+q.b)/2-h/2)); P.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+'px'; P.style.top=y+'px'; }
function openSelPop(mode){ var P=pops.sel; P.className='ssa3pop ssa3selbar on';
 if(mode==='adj'){ var it0=store.items.filter(function(i){ return sel.indexOf(i.id)>=0; })[0], op0=Math.round(((it0&&it0.op!=null)?it0.op:1)*100);
  P.__orig={}; store.items.forEach(function(i){ if(sel.indexOf(i.id)>=0) P.__orig[i.id]={c:i.c,op:i.op}; }); P.__pushed=false;
  P.innerHTML='<div class="adj"><label>Teinte</label><input type="range" min="-180" max="180" value="0" data-k="h"><label>Saturation</label><input type="range" min="-100" max="100" value="0" data-k="s"><label>Brillance</label><input type="range" min="-100" max="100" value="0" data-k="v"><label>Opacité</label><input type="range" min="10" max="100" value="'+op0+'" data-k="o"></div><div class="sb"><button data-a="back" class="t">‹ Actions</button></div>'; placeSelPop(); return; }
 P.innerHTML='<div class="sb">'+([['dup','Dupliquer'],['copy','Copier','copyA'],['cut','Couper'],['adj','Régler couleur et opacité'],['grp','Grouper : garder la forme quand la mise en page change'],['pin','Épingler à… : touchez ensuite la note où accrocher'],['del','Supprimer (touchez ailleurs pour désélectionner)']]).map(function(q){ return '<button data-a="'+q[0]+'" title="'+q[1]+'"'+''+'><svg viewBox="0 0 24 24">'+SELI[q[2]||q[0]]+'</svg></button>'; }).join('')+'</div>'; placeSelPop(); }
function clearSel(){ sel=[]; selPoly=null; pops.sel.classList.remove('on'); }
function copySel(){ CLIP=[]; store.items.forEach(function(it){ if(sel.indexOf(it.id)<0) return; var G=geo[it.id]; if(!G) return; CLIP.push({it:JSON.parse(JSON.stringify(it)),segs:G.stroke?(G.segs||[G.pts]).map(function(S){ return S.slice(); }):null,pt:G.pts[0],b:it.type==='box'?[G.pts[1],G.pts[4]]:null}); }); }
function pasteAt(p){ if(!CLIP||!CLIP.length) return; var xs=[], ys=[]; CLIP.forEach(function(c){ (c.segs?[].concat.apply([],c.segs):[c.pt]).forEach(function(q){ xs.push(q[0]); ys.push(q[1]); }); });
 var dx=p[0]-(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2, dy=p[1]-(Math.min.apply(null,ys)+Math.max.apply(null,ys))/2, ns=[]; push();
 CLIP.forEach(function(c){ var it=c.it;
  if(c.segs){ c.segs.forEach(function(S){ var n={id:uid(),t:Date.now(),layer:store.active,type:'stroke',c:it.c,w:it.w}; if(it.hl) n.hl=1; if(it.op!=null) n.op=it.op; if(classify(S.map(function(q){ return [q[0]+dx,q[1]+dy]; }),n)){ store.items.push(n); ns.push(n.id); } }); }
  else if(c.b){ var a0=placeAt(c.b[0][0]+dx,c.b[0][1]+dy), a1=placeAt(c.b[1][0]+dx,c.b[1][1]+dy); if(a0&&a1){ var nb=Object.assign({},it,{id:uid(),layer:store.active,b0:a0,b1:a1}); store.items.push(nb); ns.push(nb.id); } }
  else { var a=placeAt(c.pt[0]+dx,c.pt[1]+dy); if(a){ var n2=Object.assign({},it,{id:uid(),layer:store.active}); delete n2.at; delete n2.pg; Object.assign(n2,a); store.items.push(n2); ns.push(n2.id); } } });
 save(); sel=ns; selPoly=null; draw(); if(sel.length) openSelPop(); }
var pasteBtn=null; function hidePaste(){ if(pasteBtn){ pasteBtn.remove(); pasteBtn=null; } }
// coller : après Copier ou Couper, entourer une zone vide (ou toucher la partition) avec l'outil de sélection
function showPaste(x,y,p){ hidePaste(); var fs=false; pasteBtn=document.createElement('div'); pasteBtn.className='ssa3pop ssa3selbar on';
 pasteBtn.innerHTML='<div class="sb"><button data-a="paste" title="Coller ici"><svg viewBox="0 0 24 24">'+SELI[fs?'copy':'pasteA']+'</svg>'+(fs?'':'<span class="lb">Coller</span>')+'</button><button data-a="no" title="Annuler"><svg viewBox="0 0 24 24">'+SELI[fs?'back':'x']+'</svg></button></div>'; document.body.appendChild(pasteBtn);
 var w=pasteBtn.offsetWidth, h=pasteBtn.offsetHeight; pasteBtn.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px'; pasteBtn.style.top=Math.max(8,Math.min(innerHeight-h-8,y+12))+'px';
 pasteBtn.addEventListener('pointerdown',function(ev){ ev.stopPropagation(); });
 pasteBtn.addEventListener('click',function(ev){ ev.stopPropagation(); var b=ev.target.closest('button'); if(!b) return; hidePaste(); draw(); if(b.dataset.a==='paste') pasteAt(p); }); }
pops.sel.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var a=b.dataset.a;
 if(a==='x'){ clearSel(); draw(); return; }
 if(a==='mv'){ toast('Faites glisser la sélection pour la déplacer.',1800); return; }
 if(a==='del'){ push(); store.items=store.items.filter(function(i){ return sel.indexOf(i.id)<0; }); save(); clearSel(); draw(); return; }
 if(a==='copy'){ copySel(); toast('Copié. Pour coller : entourez une zone vide (ou touchez la partition) avec l’outil Sélection.',3000); return; }
 if(a==='cut'){ copySel(); push(); store.items=store.items.filter(function(i){ return sel.indexOf(i.id)<0; }); save(); clearSel(); draw(); toast('Coupé. Pour coller : entourez une zone vide (ou touchez la partition) avec l’outil Sélection.',3000); return; }
 if(a==='pin'){ var ps=sel.filter(function(id){ var x=store.items.filter(function(i){ return i.id===id; })[0]; return x&&x.type==='stroke'; }); if(!ps.length){ toast('Épingler s’applique aux traits.',2000); return; } st.pinWait=ps; pops.sel.classList.remove('on'); toast('Touchez la note où accrocher l’annotation.',3000); return; }
 if(a==='adj'){ openSelPop('adj'); return; } if(a==='grp'){ toast(groupSel()?'Groupé : ces traits gardent leur forme et suivent la musique ensemble.':'Rien à grouper.',2400); openSelPop(); return; } if(a==='back'){ openSelPop(); return; }
 if(a==='dup'){ var F=firstSys(), off=(F?F.sp:8)*1.5; push(); sel=moveItems(sel,off,off,true); if(selPoly) selPoly=selPoly.map(function(q){ return [q[0]+off,q[1]+off]; }); save(); draw(); openSelPop(); } });
pops.sel.addEventListener('input',function(e){ var P=pops.sel, S=P.querySelectorAll('.adj input'); if(!S.length) return; if(!P.__pushed){ push(); P.__pushed=true; }
 var dh=+S[0].value, ds=+S[1].value/100, dv=+S[2].value/100, op=+S[3].value/100;
 store.items.forEach(function(i){ var o=P.__orig[i.id]; if(!o) return; var h=hex2hsv(o.c||'#000000'), s=ds>=0?h[1]+(1-h[1])*ds:h[1]*(1+ds), v=dv>=0?h[2]+(1-h[2])*dv:h[2]*(1+dv);
  i.c=hsv2hex(((h[0]+dh)%360+360)%360,Math.max(0,Math.min(1,s)),Math.max(0,Math.min(1,v))); i.op=op; }); save(); draw(); });
// choix du type de sélection (2ᵉ toucher sur l'outil)
pops.selmode=mkPop('ssa3selmode');
function renderSelMode(){ pops.selmode.innerHTML='<div class="ssa3pills">'+[['free','<svg viewBox="0 0 32 16"><path d="M5 8c0-3.5 5-5 11-5s11 1.5 11 4.5-4 5.5-11 5.5S5 11.5 5 8z" stroke-dasharray="2.6 2.4"/></svg>','Forme libre'],['rect','<svg class="sq" viewBox="0 0 26 18"><rect x="2" y="2" width="22" height="14" rx="1" stroke-dasharray="2.6 2.4"/></svg>','Dans un cadre']].map(function(q){ return '<button data-m="'+q[0]+'" class="pill'+((st.selMode||'free')===q[0]?' on':'')+'">'+q[1]+'<span class="pl">'+q[2]+'</span></button>'; }).join('')+'</div>'; }
pops.selmode.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; st.selMode=b.dataset.m; savePrefs(); closePops(); [].forEach.call(document.querySelectorAll('#ssa3sl'),function(e){ e.innerHTML=st.selMode==='rect'?'<rect x="4" y="6" width="16" height="12" rx="2" stroke-dasharray="3 2.5"/>':I.lasso; }); if(st.tool!=='select') setTool('select'); syncBar(); });
// déplace (ou copie) des annotations de dx, dy (coordonnées partition) ; elles se raccrochent à la musique à leur nouvelle place
function moveItems(ids,dx,dy,copy){ var out=[], nsel=[], MG={};
 store.items.forEach(function(it){ var G=geo[it.id]; if(ids.indexOf(it.id)<0||!G){ out.push(it); return; } if(copy) out.push(it);
  if(it.type==='stroke'&&(it.g||(it.an&&it.an.pin))){ var S0=(G.segs||[G.pts])[0].map(function(q){ return [q[0]+dx,q[1]+dy]; }); var ng=Object.assign({},it,{id:copy?uid():it.id}); var gk=(copy?'c':'')+(it.g||it.id); (MG[gk]=MG[gk]||{ids:[],P:[]}).ids.push(ng.id); MG[gk].P.push(S0); if(it.an&&it.an.pin&&!MG[gk].f){ var rp=resolve(it.an.at); if(rp) MG[gk].f=[rp[0]+dx,rp[1]+dy]; } out.push(ng); nsel.push(ng.id); return; }
  if(it.type==='stroke'){ (G.segs||[G.pts]).forEach(function(S){ var P2=S.map(function(q){ return [q[0]+dx,q[1]+dy]; }); if(P2.length<2) return; var n={id:uid(),t:it.t,layer:it.layer,type:'stroke',c:it.c,w:it.w}; if(it.hl) n.hl=1; if(it.op!=null) n.op=it.op; if(classify(P2,n)){ out.push(n); nsel.push(n.id); } }); }
  else if(it.type==='box'){ var c0=G.pts[1], c1=G.pts[4], a0=placeAt(c0[0]+dx,c0[1]+dy), a1=placeAt(c1[0]+dx,c1[1]+dy); if(!a0||!a1){ if(!copy) out.push(it); return; } var nb=Object.assign({},it,{id:copy?uid():it.id,b0:a0,b1:a1}); out.push(nb); nsel.push(nb.id); }
  else { var q=G.pts[0], a=placeAt(q[0]+dx,q[1]+dy); if(!a){ if(!copy) out.push(it); return; } var n2=Object.assign({},it,{id:copy?uid():it.id}); delete n2.at; delete n2.pg; Object.assign(n2,a); out.push(n2); nsel.push(n2.id); } });
 store.items=out; Object.keys(MG).forEach(function(k){ rigid(MG[k].ids,MG[k].P,MG[k].f); }); return nsel; }

/* ---------------- formes ---------------- */
function shapePts(k,a,b,sp){ var dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1, u=[dx/L,dy/L], n=[-u[1],u[0]], P=[];
 if(k==='line') P=[a,b];
 else if(k==='arrow'){ var h=Math.max(sp*1.1,L*0.12), c1=Math.cos(0.45), s1=Math.sin(0.45); var hl=[b[0]-h*(u[0]*c1-u[1]*s1),b[1]-h*(u[1]*c1+u[0]*s1)], hr=[b[0]-h*(u[0]*c1+u[1]*s1),b[1]-h*(u[1]*c1-u[0]*s1)]; P=[a,b,hl,b,hr]; }
 else if(k==='slur'||k==='slurU'||k==='slurD'){ var bow=Math.min(L*0.22,sp*3), up=n[1]<=0?n:[-n[0],-n[1]], nn=(k==='slurU'||(k==='slur'&&dx>=0))?up:[-up[0],-up[1]];
  var cpt=[(a[0]+b[0])/2+nn[0]*bow*2,(a[1]+b[1])/2+nn[1]*bow*2];
  for(var i=0;i<=24;i++){ var t=i/24, mt=1-t; P.push([mt*mt*a[0]+2*mt*t*cpt[0]+t*t*b[0], mt*mt*a[1]+2*mt*t*cpt[1]+t*t*b[1]]); } }
 else if(k==='cresc'||k==='decresc'){ var o=Math.max(sp*0.55,Math.min(sp*1.1,L*0.08)), tip=k==='cresc'?a:b, op=k==='cresc'?b:a; P=[[op[0]+n[0]*o,op[1]+n[1]*o],tip,[op[0]-n[0]*o,op[1]-n[1]*o]]; }
 else if(k==='rect') P=[a,[b[0],a[1]],b,[a[0],b[1]],a];
 else if(k==='brL'||k==='brR'){ var hk=Math.max(sp*0.7,Math.min(sp*1.5,L*0.12)), side=k==='brL'?1:-1; P=[[a[0]+hk*side,a[1]],a,[a[0],b[1]],[a[0]+hk*side,b[1]]]; } // crochet vertical, de a vers la hauteur de b
 else if(k==='ellipse'){ var cx=(a[0]+b[0])/2, cy=(a[1]+b[1])/2, rx=Math.abs(dx)/2, ry=Math.abs(dy)/2; for(var j=0;j<=48;j++){ var th=j/48*2*Math.PI; P.push([cx+rx*Math.cos(th),cy+ry*Math.sin(th)]); } }
 return /slur|ellipse/.test(k)?P:dens(P,Math.max(1,sp*0.4)); }
// une forme peut donner plusieurs traits (portée, barre de reprise) ou une surface (cache, plein)
function shapeParts(k,a,b,sp,w){ var o=shOpt(k), D=function(P){ return dens(P,Math.max(1,sp*0.4)); };
 if(k==='staff'){ o.n=Math.max(3,Math.min(12,o.n||5)); var dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1, n=[-dy/L,dx/L], N=o.n||5, out=[]; for(var i=0;i<N;i++){ var f=(i-(N-1)/2)*sp; out.push({P:D([[a[0]+n[0]*f,a[1]+n[1]*f],[b[0]+n[0]*f,b[1]+n[1]*f]]),w:Math.min(w,0.13)}); } var h=(N-1)/2*sp; [a,b].forEach(function(e){ out.push({P:D([[e[0]-n[0]*h,e[1]-n[1]*h],[e[0]+n[0]*h,e[1]+n[1]*h]]),w:Math.min(w,0.13)}); }); return out; }
 if(k==='repeat'){ var x=a[0], right=b[0]>=a[0], y0=Math.min(a[1],b[1]), y1=Math.max(a[1],b[1]), s2=sp;
  if(o.auto&&MAP){ var Y=sysAt(a[1]); if(Y){ var S=Y.staves.slice().sort(function(p,q){ return Math.abs((p.top+p.bot)/2-a[1])-Math.abs((q.top+q.bot)/2-a[1]); })[0]; if(S){ y0=S.top; y1=S.bot; s2=S.sp; } } } // hauteur de la portée la plus proche
  var ym=(y0+y1)/2, g=right?1:-1, xt=x+g*s2*0.6, xd=x+g*s2*1.15; // points du côté où le geste se termine
  return [{P:D([[x,y0],[x,y1]]),w:0.5},{P:D([[xt,y0],[xt,y1]]),w:0.13},{P:[[xd,ym-s2*0.5],[xd+0.01,ym-s2*0.5]],w:0.45},{P:[[xd,ym+s2*0.5],[xd+0.01,ym+s2*0.5]],w:0.45}]; }
 if(k==='white'||((k==='rect'||k==='ellipse')&&o.fill)) return [{box:k==='white'?'rect':k}];
 return [{P:shapePts(k,a,b,sp),w:w}]; }
function partsD(parts,a,b){ return parts.map(function(q){ if(q.box){ var x=Math.min(a[0],b[0]), y=Math.min(a[1],b[1]), W=Math.abs(b[0]-a[0]), H=Math.abs(b[1]-a[1]); return q.box==='ellipse'?'M'+(x).toFixed(1)+' '+(y+H/2).toFixed(1)+' a'+(W/2).toFixed(1)+' '+(H/2).toFixed(1)+' 0 1 0 '+W.toFixed(1)+' 0 a'+(W/2).toFixed(1)+' '+(H/2).toFixed(1)+' 0 1 0 '+(-W).toFixed(1)+' 0z':'M'+x+' '+y+'h'+W+'v'+H+'h'+(-W)+'z'; } return linD(q.P); }).join(' '); }
function linD(P){ return P.map(function(q,i){ return (i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1); }).join(' '); }

/* ---------------- outils ---------------- */
function ptXY(cx,cy){ var r=box.getBoundingClientRect(); return [(cx-r.left)/Z.s+iSL(), (cy-r.top)/Z.s+iST()]; }
function hitObj(p){ var best=null, bd=1e9; Object.keys(geo).forEach(function(id){ var G=geo[id]; if(G.stroke||!G.pts[0]) return; var d=Math.hypot(G.pts[0][0]-p[0],G.pts[0][1]-p[1]), rr=Math.max(14/Z.s,G.r||0); if(d<rr&&d<bd){ bd=d; best=id; } }); return best; }
function strokeEl(c,w,op,hl){ var el=document.createElementNS(NS,'path'); el.setAttribute('fill','none'); el.setAttribute('stroke',c); el.setAttribute('stroke-linecap','round'); el.setAttribute('stroke-linejoin','round');
 el.setAttribute('stroke-width',w); el.setAttribute('stroke-opacity',op); if(hl) el.style.mixBlendMode='multiply'; g.appendChild(el); return el; }
function spAt(y){ var Y=sysAt(y); return Y?Y.sp:(firstSys()?firstSys().sp:6); }
function startTool(e){
 if(!MAP||scanning){ toast('Patientez : la mise en page est en cours d\'analyse.',1500); return; }
 var p=pt(e);
 if(st.tool!=='eraser'&&st.tool!=='select'&&!layerReady(p)) return;
 if(st.tool==='eraser'){ cur={id:e.pointerId,er:true,r:erR()+(e.pointerType==='touch'?3:0),t0:Date.now()}; ring(e); eraseAt(p); return; }
 if(st.tool==='select'){ var b=sel.length&&selBox();
  if(b&&inSel(p)){ var gm=document.createElementNS(NS,'g'); g.appendChild(gm);
   [].slice.call(g.querySelectorAll('[data-id],[data-sel]')).forEach(function(el){ if(el.dataset.sel||sel.indexOf(el.dataset.id)>=0) gm.appendChild(el); });
   cur={id:e.pointerId,selmv:true,p0:p,dx:0,dy:0,gm:gm,pop:pops.sel.classList.contains('on')}; return; }
  var had=sel.length>0||!!pasteBtn; clearSel(); hidePaste(); draw(); var le=strokeEl('#111',1.4/Z.s,1,0); le.setAttribute('stroke-dasharray',(6/Z.s)+' '+(4/Z.s)); le.setAttribute('fill','#fff'); le.setAttribute('fill-opacity','.45'); cur={id:e.pointerId,lasso:true,had:had,rect:st.selMode==='rect',P:[p],a:p,el:le,ev0:{clientX:e.clientX,clientY:e.clientY}}; return; }
 if(st.tool==='text'||st.tool==='stamp'){ var hid=hitObj(p), hit0=hid&&store.items.filter(function(i){ return i.id===hid; })[0];
  if(hit0&&(hit0.type===(st.tool==='text'?'text':'stamp'))){ var gm2=document.createElementNS(NS,'g'); g.appendChild(gm2); [].slice.call(g.querySelectorAll('[data-id="'+hid+'"]')).forEach(function(el){ gm2.appendChild(el); });
   cur={id:e.pointerId,objmv:hid,p0:p,dx:0,dy:0,gm:gm2,it:hit0}; if(st.stLoupe&&hit0.type==='stamp') loupeOn(e.clientX,e.clientY); return; }
  var a=placeAt(p[0],p[1]); if(!a) return;
  if(st.tool==='text'){ openText(a); return; }
  push(); var nit=Object.assign({id:uid(),t:Date.now(),layer:store.active,type:'stamp',g:st.stamp[0],k:st.stamp[1],size:st.stampS,c:st.stampC},a); store.items.push(nit); save(); draw();
  if(st.stLoupe){ var gm3=document.createElementNS(NS,'g'); g.appendChild(gm3); [].slice.call(g.querySelectorAll('[data-id="'+nit.id+'"]')).forEach(function(el){ gm3.appendChild(el); });
   cur={id:e.pointerId,objmv:nit.id,p0:p,dx:0,dy:0,gm:gm3,it:nit,fresh:1}; loupeOn(e.clientX,e.clientY); }
  return; }
 if(st.tool==='shape'){ var sp0=spAt(p[1]), c0=shCol(st.shape), el0=strokeEl(c0,Math.max(0.6,st.shapeW*sp0),1,0); if(st.shape==='white'||shOpt(st.shape).fill){ el0.setAttribute('fill',c0); if(st.shape==='white'){ el0.setAttribute('stroke','#999'); el0.setAttribute('stroke-dasharray','4 3'); el0.setAttribute('stroke-width','1'); } }
  cur={id:e.pointerId,shape:st.shape,a:p,b:p,sp:sp0,c:c0,el:el0}; if(st.shLoupe) loupeOn(e.clientX,e.clientY); return; }
 // crayon / surligneur : préréglage choisi
 var pr0=curPreset(), sp=spAt(p[1]), prs=(e.pointerType==='pen'&&e.pressure>0)?(0.55+e.pressure*0.9):1, R=rulerSnap(e.clientX,e.clientY);
 if(R){ var q0=rproj(R,e.clientX,e.clientY); p=ptXY(q0[0],q0[1]); }
 var el=strokeEl(pr0.c,Math.max(0.6,pr0.w*sp*(pr0.hl?1:prs)),pr0.op,pr0.hl);
 cur={id:e.pointerId,P:[p],el:el,pre:pr0,prs:[prs],rul:R}; el.setAttribute('d',pathD(cur.P));
 // appui long du stylet sans bouger (hors loupe) : la loupe s'ouvre sur la portée visée
 if(e.pointerType==='pen'&&!ZW.on&&!R){ var c1=cur; c1.lp=setTimeout(function(){ if(cur!==c1) return; c1.lp=null; cancelCur(); draw(); openZWAt(p); },500); } }
function moveTool(e){
 if(cur.er){ ring(e); var evs0=e.getCoalescedEvents?e.getCoalescedEvents():[e]; (evs0.length?evs0:[e]).forEach(function(ev){ eraseAt(pt(ev)); }); return; }
 var q=pt(e);
 if(cur.selmv||cur.objmv){ cur.dx=q[0]-cur.p0[0]; cur.dy=q[1]-cur.p0[1]; cur.gm.setAttribute('transform','translate('+cur.dx.toFixed(1)+' '+cur.dy.toFixed(1)+')'); if(LP.on) loupeAt(e.clientX,e.clientY); return; }
 if(cur.lasso){ if(cur.rect){ cur.P=rectPoly(cur.a,q); } else { var l0=cur.P[cur.P.length-1]; if(Math.abs(q[0]-l0[0])+Math.abs(q[1]-l0[1])>=1.5/Z.s) cur.P.push(q); } cur.el.setAttribute('d',polyD(cur.P)); return; }
 if(cur.shape){ var A0=cur.a, dy0=q[1]-A0[1];
  // soufflets : toujours horizontaux, le doigt qui monte ou descend déplace tout le signe
  if(cur.shape==='cresc'||cur.shape==='decresc'){ cur.a2=[A0[0],q[1]]; cur.b=q; }
  // portée : tracée depuis son coin supérieur gauche (le premier point est la ligne du haut) ; toujours horizontale,
  // la ligne du bas suit le doigt : vers le bas la portée s'agrandit, vers le haut elle se réduit
  else if(cur.shape==='staff'){ var Nl=Math.max(3,Math.min(12,shOpt('staff').n||5)); cur.sp2=Math.max(cur.sp*0.3,cur.sp+dy0/(Nl-1)); var hm=A0[1]+cur.sp2*(Nl-1)/2; cur.a2=[A0[0],hm]; cur.b=[q[0],hm]; }
  else cur.b=q;
  var A1=cur.a2||A0; cur.el.setAttribute('d',partsD(shapeParts(cur.shape,A1,cur.b,cur.sp2||cur.sp,st.shapeW),A1,cur.b)); if(LP.on) loupeAt(e.clientX,e.clientY); return; }
 if(cur.lp&&Math.hypot(q[0]-cur.P[0][0],q[1]-cur.P[0][1])*Z.s>5){ clearTimeout(cur.lp); cur.lp=null; }
 if(cur.snap) return; // forme reconnue : le tracé ne bouge plus jusqu'au lever
 var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e]; if(!evs.length) evs=[e];
 evs.forEach(function(ev){ var s=cur.rul?rproj(cur.rul,ev.clientX,ev.clientY):[ev.clientX,ev.clientY], q2=ptXY(s[0],s[1]), l=cur.P[cur.P.length-1];
  if(Math.abs(q2[0]-l[0])+Math.abs(q2[1]-l[1])>=1/Z.s){ cur.P.push(q2); if(ev.pointerType==='pen'&&ev.pressure>0) cur.prs.push(0.55+ev.pressure*0.9); } });
 cur.el.setAttribute('d',cur.rul?linD(cur.P):pathD(cur.P));
 if(!cur.rul&&!cur.pre.hl){ var hp=cur.hp||cur.P[0]; if(Math.hypot(q[0]-hp[0],q[1]-hp[1])*Z.s>3){ cur.hp=q; clearTimeout(cur.ht); cur.ht=setTimeout(holdSnap,550); } } }
// forme propre : finir le tracé et garder le stylet (ou le doigt) immobile un instant, comme dans Notes d'Apple
function shapeItems(k,a,b,sp,col,w){ var T=Date.now(), add=[];
 shapeParts(k,a,b,sp,w).forEach(function(q){
  if(q.box){ var b0=placeAt(Math.min(a[0],b[0]),Math.min(a[1],b[1])), b1=placeAt(Math.max(a[0],b[0]),Math.max(a[1],b[1])); if(b0&&b1) add.push({id:uid(),t:T,layer:store.active,type:'box',sh:q.box,c:col,b0:b0,b1:b1}); return; }
  var it={id:uid(),t:T,layer:store.active,type:'stroke',c:col,w:r3(q.w),op:1}; if(classify(q.P,it)) add.push(it); });
 return add; }
function plen(P){ var L=0; for(var i=1;i<P.length;i++) L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); return L; }
function cdev(P,a,b){ var dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1; return P.map(function(p){ return ((p[0]-a[0])*dy-(p[1]-a[1])*dx)/d; }); } // écart signé à la corde
function straight(P,sp){ var a=P[0], b=P[P.length-1], d=Math.hypot(b[0]-a[0],b[1]-a[1]); if(d<1.2*sp) return false; var m=Math.max.apply(null,cdev(P,a,b).map(Math.abs)); return m<Math.max(0.07*d,0.35*sp)&&plen(P)<1.12*d; }
function vShape(a,apex,b,sp){ // deux branches depuis la pointe : soufflet < ou >
 var u=[a[0]-apex[0],a[1]-apex[1]], v=[b[0]-apex[0],b[1]-apex[1]], lu=Math.hypot(u[0],u[1]), lv=Math.hypot(v[0],v[1]); if(lu<2*sp||lv<2*sp||lu/lv>1.7||lv/lu>1.7) return null;
 var ang=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/lu/lv)))*180/Math.PI; if(ang<5||ang>70) return null;
 var bx=u[0]/lu+v[0]/lv, by=u[1]/lu+v[1]/lv; if(Math.abs(by)>0.5*Math.abs(bx)) return null; // soufflet couché
 var m=[(a[0]+b[0])/2,(a[1]+b[1])/2], L=Math.hypot(m[0]-apex[0],m[1]-apex[1]), dir=[(m[0]-apex[0])/L,(m[1]-apex[1])/L], op=[apex[0]+dir[0]*(lu+lv)/2,apex[1]+dir[1]*(lu+lv)/2];
 var hy=(apex[1]+op[1])/2, A=[apex[0],hy], O=[op[0],hy]; // un soufflet est toujours horizontal
 return bx>0?{k:'cresc',a:A,b:O}:{k:'decresc',a:O,b:A}; }
function recog(P,sp){ if(P.length<4) return null;
 var xs=P.map(function(p){ return p[0]; }), ys=P.map(function(p){ return p[1]; }), x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys), W=x1-x0, H=y1-y0, size=Math.max(W,H);
 if(size<1.5*sp) return null; // trop petit : une lettre, un chiffre, un point
 var a=P[0], b=P[P.length-1], d=Math.hypot(b[0]-a[0],b[1]-a[1]), L=plen(P);
 if(d<Math.max(0.3*size,0.8*sp)&&L>2.2*size&&W>0.8*sp&&H>0.8*sp){ // tracé fermé : ovale ou rectangle
  var cx=(x0+x1)/2, cy=(y0+y1)/2, rx=W/2, ry=H/2, ee=0, re=0;
  P.forEach(function(p){ ee+=Math.abs(Math.hypot((p[0]-cx)/rx,(p[1]-cy)/ry)-1); re+=Math.min(Math.abs(p[0]-x0)/W,Math.abs(p[0]-x1)/W,Math.abs(p[1]-y0)/H,Math.abs(p[1]-y1)/H); }); ee/=P.length; re/=P.length;
  if(ee<0.1&&ee<re*2.2) return {k:'ellipse',a:[x0,y0],b:[x1,y1]}; if(re<0.05) return {k:'rect',a:[x0,y0],b:[x1,y1]}; return null; }
 if(straight(P,sp)) return {k:'line',a:a,b:b};
 // pointe d'un soufflet tracé d'un seul trait
 var dv=cdev(P,a,b), ki=0; dv.forEach(function(v,i){ if(Math.abs(v)>Math.abs(dv[ki])) ki=i; });
 if(ki>1&&ki<P.length-2&&straight(P.slice(0,ki+1),sp)&&straight(P.slice(ki),sp)){ var V=vShape(a,P[ki],b,sp); if(V) return V; }
 // liaison : courbe d'un seul côté de la corde, plutôt couchée
 if(d>=2*sp&&Math.abs(b[1]-a[1])<0.7*Math.abs(b[0]-a[0])&&L<1.7*d){ var mx=0, opp=0; dv.forEach(function(v){ if(Math.abs(v)>Math.abs(mx)) mx=v; });
  dv.forEach(function(v){ if(v*mx<0&&Math.abs(v)>0.06*d) opp++; });
  if(!opp&&Math.abs(mx)>0.07*d&&Math.abs(mx)<0.6*d){ var l=a[0]<=b[0]?a:b, r=l===a?b:a, mid=P[Math.floor(P.length/2)], above=mid[1]<(a[1]+b[1])/2; return {k:above?'slurU':'slurD',a:l,b:r}; } }
 return null; }
function recog2(Q,P,sp){ // soufflet tracé en deux traits
 if(!straight(Q,sp)||!straight(P,sp)) return null; var qe=[Q[0],Q[Q.length-1]], pe=[P[0],P[P.length-1]], best=null;
 qe.forEach(function(q,i){ pe.forEach(function(p,j){ var dd=Math.hypot(q[0]-p[0],q[1]-p[1]); if(!best||dd<best.d) best={d:dd,i:i,j:j}; }); });
 if(best.d>1.3*sp) return null; var apex=[(qe[best.i][0]+pe[best.j][0])/2,(qe[best.i][1]+pe[best.j][1])/2]; return vShape(qe[1-best.i],apex,pe[1-best.j],sp); }
// ---- reconnaissance des nuances écrites ($P : nuage de points, ordre et sens des traits indifférents) ----
var DYN=[['p',0xE520],['pp',0xE52B],['mp',0xE52C],['mf',0xE52D],['f',0xE522],['ff',0xE52F],['sfz',0xE539],['fp',0xE534],['1','1','serif'],['2','2','serif'],['3','3','serif'],['4','4','serif'],['5','5','serif'],[',',0xE4CE]]; // nuances, doigtés, respiration
function dynGlyph(d){ return typeof d[1]==='number'?{g:String.fromCodePoint(d[1]),k:'m',size:2.8}:{g:d[1],k:d[2],size:2.0}; }
function arcP(cx,cy,rx,ry,a0,a1,n){ var o=[]; for(var i=0;i<=n;i++){ var t=(a0+(a1-a0)*i/n)*Math.PI/180; o.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t)]); } return o; }
var LETTERS={ // hauteur d'x = 1, ligne de base y = 1 ; plusieurs façons d'écrire chaque lettre
 p:[{w:0.8,s:[[[0.2,0],[0.08,0.85],[-0.05,1.7]],arcP(0.42,0.5,0.32,0.46,200,560,16)]}, // penché, jambe + panse
    {w:0.75,s:[[[0.1,0],[0.1,1.7]],arcP(0.4,0.48,0.3,0.42,180,540,16)]}, // droit
    {w:0.85,s:[[[-0.15,0.35],[0.12,0],[0.05,0.9],[0,1.7],[0.02,0.9]].concat(arcP(0.42,0.5,0.34,0.44,190,520,14))]}], // d'un seul trait avec attaque
 m:[{w:0.85,s:[[[0,1],[0.03,0.3],[0.1,0.08],[0.22,0.02],[0.3,0.12],[0.3,1],[0.31,0.3],[0.4,0.07],[0.53,0.02],[0.61,0.15],[0.62,0.7],[0.7,1],[0.8,0.95]]]},
    {w:0.8,s:[[[0,0],[0,1]],[[0,0.25],[0.12,0.02],[0.3,0.05],[0.36,0.3],[0.38,1]],[[0.38,0.25],[0.5,0.02],[0.68,0.05],[0.74,0.3],[0.76,1]]]}],
 f:[{w:0.65,s:[[[0.85,-0.8],[0.72,-0.98],[0.52,-0.92],[0.4,-0.55],[0.28,0.2],[0.14,1.05],[0,1.55],[-0.18,1.68],[-0.3,1.55]],[[-0.05,0.08],[0.62,0.08]]]}, // penché avec crochet et queue
    {w:0.6,s:[[[0.62,-0.85],[0.45,-1.0],[0.25,-0.9],[0.2,-0.5],[0.2,1]],[[-0.05,0.05],[0.5,0.05]]]}, // droit, d'imprimerie
    {w:0.7,s:[[[0.75,-0.7],[0.6,-1.0],[0.42,-0.8],[0.3,0.1],[0.18,1.2],[0.05,1.6],[-0.05,1.5],[0.1,1.1],[0.4,0.95]],[[0,0.1],[0.6,0.1]]]}, // cursive, boucle en bas
    {w:0.6,s:[[[0,1],[0.2,0.3],[0.38,-0.5],[0.45,-0.9],[0.36,-1.05],[0.24,-0.85],[0.24,0.2],[0.24,1.2],[0.26,1.6],[0.36,1.7],[0.46,1.5],[0.38,1.15],[0.24,0.95],[0.45,0.85],[0.65,0.8]]]}], // cursive française : boucle en haut et en bas, sans barre
 s:[{w:0.6,s:[[[0.55,0.12],[0.38,0],[0.15,0.08],[0.15,0.35],[0.42,0.55],[0.48,0.82],[0.28,1],[0.02,0.9]]]}],
 z:[{w:0.6,s:[[[0.02,0.05],[0.55,0.05],[0.02,1],[0.55,1],[0.62,1.25]]]}],
 // chiffres de doigté (hauteur 1) et virgule de respiration
 '1':[{w:0.4,s:[[[0.1,0.2],[0.35,0],[0.35,1]]]},{w:0.3,s:[[[0.2,0],[0.18,1]]]},{w:0.5,s:[[[0.1,0.2],[0.3,0],[0.3,1]],[[0.05,1],[0.5,1]]]}],
 '2':[{w:0.65,s:[[[0.05,0.25],[0.3,0],[0.6,0.15],[0.55,0.45],[0.05,1],[0.65,1]]]},{w:0.65,s:[[[0.05,0.2],[0.35,0],[0.6,0.2],[0.5,0.5],[0.1,0.95],[0.05,1],[0.65,0.95]]]}],
 '3':[{w:0.6,s:[[[0.05,0.1],[0.45,0],[0.55,0.25],[0.25,0.5],[0.58,0.72],[0.45,1],[0.03,0.9]]]},{w:0.6,s:[[[0.05,0.05],[0.55,0.05],[0.25,0.45],[0.58,0.65],[0.45,1],[0.03,0.9]]]}],
 '4':[{w:0.65,s:[[[0.45,0],[0,0.65],[0.65,0.65]],[[0.45,0.2],[0.45,1]]]},{w:0.65,s:[[[0.1,0],[0.05,0.6],[0.6,0.6]],[[0.5,0.2],[0.5,1]]]},{w:0.65,s:[[[0.1,0],[0.05,0.6],[0.55,0.6],[0.5,0],[0.5,1]]]}],
 '5':[{w:0.62,s:[[[0.6,0],[0.15,0],[0.1,0.45],[0.45,0.4],[0.62,0.65],[0.45,1],[0.05,0.9]]]},{w:0.62,s:[[[0.12,0],[0.08,0.45],[0.45,0.4],[0.62,0.65],[0.45,1],[0.05,0.9]],[[0.12,0],[0.6,0]]]}],
 ',':[{w:0.4,s:[arcP(0.25,0.18,0.14,0.16,0,360,10).concat([[0.36,0.3],[0.3,0.65],[0.12,0.95]])]},{w:0.35,s:[[[0.22,0],[0.36,0.12],[0.36,0.4],[0.25,0.7],[0.05,0.95]]]}]};
function wordVariants(w){ var acc=[{x:0,s:[]}]; w.split('').forEach(function(ch){ var n=[]; acc.forEach(function(A){ LETTERS[ch].forEach(function(L){ n.push({x:A.x+L.w+0.08,s:A.s.concat(L.s.map(function(S){ return S.map(function(p){ return [p[0]+A.x,p[1]]; }); }))}); }); }); acc=n; }); return acc.map(function(A){ return A.s; }); }
function wordStrokes(w){ return wordVariants(w)[0]; }
var PN=32;
function pCloud(strokes){ var pts=[]; strokes.forEach(function(S,id){ S.forEach(function(p){ pts.push({x:p[0],y:p[1],id:id}); }); }); if(pts.length<2) return null;
 var L=0; for(var i=1;i<pts.length;i++) if(pts[i].id===pts[i-1].id) L+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y); if(!L) return null;
 var I=L/(PN-1), D=0, out=[{x:pts[0].x,y:pts[0].y}];
 for(var j=1;j<pts.length;j++){ if(pts[j].id!==pts[j-1].id) continue; var a=pts[j-1], b=pts[j], d=Math.hypot(b.x-a.x,b.y-a.y);
  if(D+d>=I&&d>0){ var t=(I-D)/d, q={x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),id:a.id}; out.push({x:q.x,y:q.y}); pts.splice(j,0,q); D=0; } else D+=d; }
 while(out.length<PN) out.push({x:pts[pts.length-1].x,y:pts[pts.length-1].y}); out.length=PN;
 var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; out.forEach(function(p){ x0=Math.min(x0,p.x); y0=Math.min(y0,p.y); x1=Math.max(x1,p.x); y1=Math.max(y1,p.y); }); var sz=Math.max(x1-x0,y1-y0)||1, cx=0, cy=0;
 out.forEach(function(p){ p.x=(p.x-x0)/sz; p.y=(p.y-y0)/sz; cx+=p.x; cy+=p.y; }); cx/=PN; cy/=PN; out.forEach(function(p){ p.x-=cx; p.y-=cy; }); out.ar=(x1-x0)/((y1-y0)||1e-6); return out; }
// accélérations de $Q (Vatavu, Anthony, Wobbrock 2018) : table des plus proches voisins, borne inférieure, abandon précoce
var QM=24;
function qCell(p){ var gx=Math.max(0,Math.min(QM-1,Math.round((p.x+1)/2*(QM-1)))), gy=Math.max(0,Math.min(QM-1,Math.round((p.y+1)/2*(QM-1)))); return gx*QM+gy; }
function qLut(C){ if(C.lut) return C.lut; var L=new Int16Array(QM*QM); for(var gx=0;gx<QM;gx++) for(var gy=0;gy<QM;gy++){ var x=gx/(QM-1)*2-1, y=gy/(QM-1)*2-1, b=0, bd=1e9; for(var k=0;k<C.length;k++){ var d=(C[k].x-x)*(C[k].x-x)+(C[k].y-y)*(C[k].y-y); if(d<bd){ bd=d; b=k; } } L[gx*QM+gy]=b; } C.lut=L; return L; }
function qNN(A,B){ var L=qLut(B), o=new Float64Array(PN); for(var i=0;i<PN;i++){ var q=B[L[qCell(A[i])]]; o[i]=Math.hypot(A[i].x-q.x,A[i].y-q.y); } return o; }
function cdist(A,B,s,lim){ var m=new Uint8Array(PN), sum=0, i=s; do { var md=1e9, k=-1; for(var j=0;j<PN;j++){ if(m[j]) continue; var d=Math.hypot(A[i].x-B[j].x,A[i].y-B[j].y); if(d<md){ md=d; k=j; } } m[k]=1; sum+=(1-((i-s+PN)%PN)/PN)*md; if(sum>=lim) return sum; i=(i+1)%PN; } while(i!==s); return sum; }
function pMatch(A,B,lim){ var pen=1+1.5*Math.abs(Math.log(A.ar/B.ar)), best=(lim==null?1e9:lim/pen), step=Math.floor(Math.pow(PN,0.5)), nA=qNN(A,B), nB=qNN(B,A);
 for(var s=0;s<PN;s+=step){ var la=0, lb=0; for(var i=0;i<PN;i++){ var w=1-((i-s+PN)%PN)/PN; la+=w*nA[i]; lb+=w*nB[i]; }
  if(la<best) best=Math.min(best,cdist(A,B,s,best)); if(lb<best) best=Math.min(best,cdist(B,A,s,best)); }
 return best*pen; }
var DYNT=null; function dynTemplates(user){ var T=[]; DYN.forEach(function(d){ var U=user&&user[d[0]]||[]; U.forEach(function(S){ var c=pCloud(S); if(c) T.push({n:d[0],c:c,u:1}); }); if(!U.length) wordVariants(d[0]).forEach(function(S){ var c=pCloud(S); if(c) T.push({n:d[0],c:c}); }); }); return T; }
function dynRecog(strokes,T){ var C=pCloud(strokes); if(!C) return null; var M={}; var gb=1e9; T.forEach(function(t){ var d=pMatch(C,t.c,Math.min(M[t.n]?M[t.n].d:1e9,gb*1.2)); if(!M[t.n]||d<M[t.n].d) M[t.n]={n:t.n,d:d,u:t.u}; if(d<gb) gb=d; }); var L=Object.keys(M).map(function(k){ return M[k]; }).sort(function(a,b){ return a.d-b.d; }); if(!L.length) return null; var r=L[0]; r.d2=L[1]?L[1].d:1e9; return r; }
// ---- lecture lettre par lettre (écriture script : on lève le stylet entre les lettres) ----
var LV={ // variantes supplémentaires de lettres seules (hauteur d'x = 1, ligne de base y = 1)
 p:[{s:[[[0.1,0],[0.1,1.7]],arcP(0.38,0.45,0.28,0.42,270,630,14)]},{s:[[[0.15,0],[0,1.6]],arcP(0.4,0.5,0.32,0.45,180,500,14)]},{s:[[[0.1,1.7],[0.12,0]].concat(arcP(0.4,0.48,0.3,0.44,180,520,14))]}],
 f:[{s:[[[0.3,-1],[0.3,1.5]],[[0,0.05],[0.6,0.05]]]},{s:[[[0.7,-0.9],[0.5,-1.02],[0.35,-0.8],[0.3,0.3],[0.22,1.5]],[[0.02,0.05],[0.6,0.08]]]},{s:[[[0.75,-0.85],[0.55,-1],[0.4,-0.7],[0.25,0.5],[0.1,1.6],[-0.1,1.65]],[[0.05,0.1],[0.65,0.0]]]}],
 m:[{s:[[[0,0.2],[0.05,0],[0.05,1],[0.08,0.25],[0.2,0],[0.33,0.1],[0.35,1],[0.38,0.25],[0.5,0],[0.65,0.1],[0.68,1]]]},{s:[[[0,0],[0,1]],[[0,0.2],[0.15,0],[0.32,0.1],[0.34,1]],[[0.34,0.2],[0.5,0],[0.66,0.1],[0.68,1]]]}],
 s:[{s:[[[0.5,0.15],[0.3,0],[0.08,0.15],[0.25,0.45],[0.5,0.7],[0.35,1],[0.05,0.85]]]}],
 z:[{s:[[[0,0.02],[0.55,0.02],[0,1],[0.6,1]]]},{s:[[[0.05,0.1],[0.2,0],[0.55,0.05],[0.05,0.95],[0.35,1],[0.6,0.9]]]}]};
var LTT=null;
function letterTemplates(){ if(LTT) return LTT; LTT=[]; var sd=1; function rn(){ sd=(sd*16807)%2147483647; return sd/2147483647-0.5; }
 Object.keys(LETTERS).forEach(function(ch){ LETTERS[ch].concat(LV[ch]||[]).forEach(function(V){ for(var k=0;k<3;k++){ var sh=k?rn()*0.5:0, sx=k?1+rn()*0.3:1, sy=k?1+rn()*0.3:1; var c=pCloud(V.s.map(function(S){ return S.map(function(p){ return [(p[0]+sh*(1-p[1]))*sx,p[1]*sy]; }); })); if(c) LTT.push({n:ch,c:c}); } }); });
 return LTT; }
function sbox(S){ var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; S.forEach(function(p){ x0=Math.min(x0,p[0]); y0=Math.min(y0,p[1]); x1=Math.max(x1,p[0]); y1=Math.max(y1,p[1]); }); return [x0,y0,x1,y1]; }
function splitLetters(strokes){ var all=[].concat.apply([],strokes), B0=sbox(all), H=(B0[3]-B0[1])||1, ym=(B0[1]+B0[3])/2, sn=0, sw=0;
 strokes.forEach(function(P){ for(var i=1;i<P.length;i++){ var dx=P[i][0]-P[i-1][0], dy=P[i][1]-P[i-1][1], l=Math.hypot(dx,dy); if(Math.abs(dy)>2*Math.abs(dx)){ sn+=dx/dy*l; sw+=l; } } });
 var k=sw?Math.max(-0.7,Math.min(0.7,sn/sw)):0, D=strokes.map(function(P){ return P.map(function(p){ return [p[0]-k*(p[1]-ym),p[1]]; }); }); // écriture redressée
 var G=[], sec=[]; D.forEach(function(P,i){ var b=sbox(P); (b[3]-b[1]>=0.25*H?G:sec).push({S:[strokes[i]],D:[P],b:b}); });
 if(!G.length) return [{S:strokes,b:B0}];
 function touch(A,C){ var t=0.08*H; function near(X,Y){ for(var i=0;i<X.length;i++){ var P=X[i], E=[P[0],P[P.length-1]]; for(var e=0;e<2;e++) for(var j=0;j<Y.length;j++){ var Q=Y[j]; for(var c=0;c<Q.length;c++) if(Math.abs(E[e][0]-Q[c][0])<t&&Math.abs(E[e][1]-Q[c][1])<t) return true; } } return false; } return near(A.D,C.D)||near(C.D,A.D); } // un trait qui part d'un autre (bosses du m)
 var merged=true; while(merged){ merged=false; for(var i=0;i<G.length&&!merged;i++) for(var j=i+1;j<G.length&&!merged;j++){ var a=G[i].b, b=G[j].b, ov=Math.min(a[2],b[2])-Math.max(a[0],b[0]), nw=Math.max(1e-6,Math.min(a[2]-a[0],b[2]-b[0]));
  if(ov>0.5*nw||touch(G[i],G[j])){ G[i]={S:G[i].S.concat(G[j].S),D:G[i].D.concat(G[j].D),b:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]}; G.splice(j,1); merged=true; } } }
 sec.forEach(function(s2){ var cx=(s2.b[0]+s2.b[2])/2, best=null, bd=1e9; G.forEach(function(g2){ var d=Math.max(0,g2.b[0]-cx,cx-g2.b[2]); if(d<bd){ bd=d; best=g2; } }); best.S.push(s2.S[0]); best.D.push(s2.D[0]); best.b=[Math.min(best.b[0],s2.b[0]),Math.min(best.b[1],s2.b[1]),Math.max(best.b[2],s2.b[2]),Math.max(best.b[3],s2.b[3])]; }); // petits traits (barre du f…) : à la lettre la plus proche
 return G.sort(function(x,y){ return x.b[0]-y.b[0]; }); }
function pfFeat(S){ var B=sbox([].concat.apply([],S)), H=B[3]-B[1]||1, bar=false, loop=false, ly=0.5;
 S.forEach(function(P){ var b=sbox(P), w=b[2]-b[0], h=b[3]-b[1]; if(w>0.2*H&&w<1.1*H&&h<0.3*w) bar=true; // trait court et couché : la barre du f
  for(var i=0;i<P.length;i++){ var L=0; for(var j=i+1;j<P.length;j++){ L+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]); if(L>0.7*H&&Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1])<0.12*H){ loop=true; var yy=0; for(var q=i;q<=j;q++) yy+=P[q][1]; ly=(yy/(j-i+1)-B[1])/H; break; } } if(loop) break; } }); // le tracé revient sur lui-même : la panse du p
 return {bar:bar,loop:loop,ly:ly}; }
// chiffres et virgule : critères plus exigeants (une lettre ou une nuance mal découpée ne doit pas devenir un doigté)
function readLetter(S,only){ var C=pCloud(S); if(!C) return null; var M={}; var gb=1e9; letterTemplates().forEach(function(t){ if(only&&only.indexOf(t.n)<0) return; var d=pMatch(C,t.c,Math.min(M[t.n]||1e9,gb*1.45)); if(!M[t.n]||d<M[t.n]) M[t.n]=d; if(d<gb) gb=d; }); // au-delà, le modèle ne peut ni gagner ni changer la décision
 var L=Object.keys(M).sort(function(a,b){ return M[a]-M[b]; }), n=L[0], d=M[n], d2=M[L[1]];
 if((n==='p'||n==='f')&&(L[1]==='p'||L[1]==='f')){ var F=pfFeat(S), pl=F.loop&&F.ly<0.6; if(F.bar&&!pl){ n='f'; d=M.f; d2=M.p; } else if(pl&&!F.bar){ n='p'; d=M.p; d2=M.f; } else if(F.loop&&!pl&&!F.bar){ n='f'; d=M.f; d2=M.p; } else if(d2<d*1.15) return null; }
 var ok=(d<=1.35&&d2>=d*1.1)||(d<=1.9&&d2>=d*1.4); if('12345,'.indexOf(n)>=0) ok=(d<=1.15&&d2>=d*1.15)||(d<=1.6&&d2>=d*1.5); if((n==='f'||n==='p')&&d>1.0){ var F2=pfFeat(S); if(n==='f'&&!F2.bar&&!(F2.loop&&F2.ly>=0.6)) ok=false; if(n==='p'&&!(F2.loop&&F2.ly<0.6)) ok=false; } // un f a sa barre, un p sa panse (écarte 1, n…) // proche du modèle, ou nettement plus proche que de toute autre lettre
 return ok?{n:n,d:d}:null; }
// chiffres et virgule : seulement pour un signe isolé ; très petit : doigté ou respiration, pas une lettre
function readWord(strokes,sp){ var G=splitLetters(strokes); if(G.length>3) return null; var w='', dm=0, only=G.length>1?'pmfsz':null; if(!only){ var bb=G[0].b; if(sp&&bb[3]-bb[1]<1.2*sp) only='12345,'; else if(bb[2]-bb[0]>0.95*(bb[3]-bb[1])||G[0].S.length>2) only='pmfsz'; } for(var i=0;i<G.length;i++){ var r=readLetter(G[i].S,only); if(!r) return null; w+=r.n; dm=Math.max(dm,r.d); }
 return DYN.some(function(x){ return x[0]===w; })?{n:w,d:dm}:null; }
var dynMiss=0, dynHinted=0;
function userDyn(){ try{ return JSON.parse(localStorage.getItem('ssAnn3:dynT')||'{}'); }catch(e){ return {}; } }
function dynFor(strokes,sp){ var xs=[], ys=[]; strokes.forEach(function(S){ S.forEach(function(q){ xs.push(q[0]); ys.push(q[1]); }); }); var W=Math.max.apply(null,xs)-Math.min.apply(null,xs), H=Math.max.apply(null,ys)-Math.min.apply(null,ys);
 if(H<0.8*sp||H>7*sp||W>12*sp) return null; if(!DYNT) DYNT=dynTemplates(userDyn()); var U=DYNT.filter(function(t){ return t.u; }), r=null;
 if(U.length){ r=dynRecog(strokes,U); if(r&&(r.d>1.6||r.d2<r.d*1.05)) r=null; } // 1) votre écriture apprise
 if(!r) r=readWord(strokes,sp); // 2) lettre par lettre (écriture script)
 if(!r){ r=dynRecog(strokes,DYNT.filter(function(t){ return !t.u&&'12345,'.indexOf(t.n)<0; })); if(r&&(r.d>1.3||r.d2<r.d*1.12)) r=null; } // 3) mot entier (écriture liée)
 if(!r){ dynMiss=1; return null; } // en cas de doute, on ne transforme rien
 var g0=dynGlyph(DYN.filter(function(x){ return x[0]===r.n; })[0]); return {dyn:g0.g,dk:g0.k,dsz:g0.size,name:r.n,cx:(Math.max.apply(null,xs)+Math.min.apply(null,xs))/2,cy:(Math.max.apply(null,ys)+Math.min.apply(null,ys))/2}; }
function holdSnap(){ var c=cur; if(!c||!c.P||c.snap||c.rul||!c.pre||c.pre.hl||!MAP) return; var sp=spAt(c.P[0][1]), r=null, prev=[], prevIds=[];
 // traits proches écrits juste avant (5 s) : une nuance en script se fait en plusieurs gestes, avec des pauses
 var now=Date.now(); RECENT=RECENT.filter(function(R){ return now-R.t<5000&&geo[R.id]; });
 var xs=c.P.map(function(q){ return q[0]; }), ys=c.P.map(function(q){ return q[1]; }), cb=[Math.min.apply(null,xs),Math.min.apply(null,ys),Math.max.apply(null,xs),Math.max.apply(null,ys)], left=RECENT.filter(function(R){ return R.layer===store.active; }), grew=true;
 while(grew){ grew=false; left=left.filter(function(R){ var Q=(geo[R.id].segs||[geo[R.id].pts])[0], qx=Q.map(function(q){ return q[0]; }), qy=Q.map(function(q){ return q[1]; }), qb=[Math.min.apply(null,qx),Math.min.apply(null,qy),Math.max.apply(null,qx),Math.max.apply(null,qy)];
  var gx=Math.max(0,Math.max(cb[0],qb[0])-Math.min(cb[2],qb[2])), gy=Math.max(0,Math.max(cb[1],qb[1])-Math.min(cb[3],qb[3]));
  if(Math.hypot(gx,gy)>1.3*sp||Math.max(cb[2],qb[2])-Math.min(cb[0],qb[0])>12*sp) return true; prev.push(Q); prevIds.push(R.id); cb=[Math.min(cb[0],qb[0]),Math.min(cb[1],qb[1]),Math.max(cb[2],qb[2]),Math.max(cb[3],qb[3])]; grew=true; return false; }); }
 if(prev.length===1){ r=recog2(prev[0],c.P,sp); if(r) r.prev=prevIds[0]; }
 dynMiss=0; if(!r&&prev.length){ var ord=prevIds.map(function(id,k){ return k; }).sort(function(x,y){ return RECENT.findIndex(function(R){ return R.id===prevIds[x]; })-RECENT.findIndex(function(R){ return R.id===prevIds[y]; }); }); // du plus ancien au plus récent
  // on n'écarte que des traits plus anciens, séparés par une vraie pause
  var tt=ord.map(function(k){ var R=RECENT.filter(function(x){ return x.id===prevIds[k]; })[0]; return R?R.t:0; });
  for(var k0=0;k0<ord.length&&!r;k0++){ if(k0&&tt[k0]-tt[k0-1]<2000) continue; var sub=ord.slice(k0); r=dynFor(sub.map(function(k){ return prev[k]; }).concat([c.P]),sp); if(r) r.ids=sub.map(function(k){ return prevIds[k]; }); } } // tous les traits proches, puis sans les plus anciens
 if(!r) r=recog(c.P,sp);
 if(!r&&!prev.length) r=dynFor([c.P],sp); // traits écrits ensemble : reconnus ensemble ou pas du tout
 if(!r){ if(dynMiss&&!dynHinted&&!Object.keys(userDyn()).length){ dynHinted=1; toast('Nuance non reconnue. Pour une reconnaissance fiable, apprenez-lui votre écriture : menu … › Apprendre mes nuances.',4500); } dynMiss=0; return; } r.sp=sp; c.snap=r;
 if(r.dyn){ c.el.setAttribute('d',''); (r.ids||[]).forEach(function(id){ [].forEach.call(g.querySelectorAll('[data-id="'+id+'"]'),function(x){ x.style.opacity='0'; }); }); g.insertAdjacentHTML('beforeend',stampMarkup(r.dyn,r.dk,r.cx,r.cy,r.dsz*sp,c.pre.c,'data-pv="1"')); return; }
 c.el.setAttribute('d',partsD(shapeParts(r.k,r.a,r.b,sp,c.pre.w),r.a,r.b)); c.el.setAttribute('stroke-width',Math.max(0.6,c.pre.w*sp));
 if(r.prev){ var pe=g.querySelectorAll('[data-id="'+r.prev+'"]'); [].forEach.call(pe,function(x){ x.style.opacity='0.15'; }); } }
function endTool(){
 var c=cur; cur=null; if(c&&c.ht) clearTimeout(c.ht); if(c&&c.lp) clearTimeout(c.lp);
 if(c.er){ draw(); return; }
 if(c.lasso){ var Pl=c.P, ext=selBoxOf(Pl);
  var hasClip=CLIP&&CLIP.length, ctr=function(){ var xs=Pl.map(function(q){ return q[0]; }), ys=Pl.map(function(q){ return q[1]; }); return [(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2,(Math.min.apply(null,ys)+Math.max.apply(null,ys))/2]; },
   scr=function(q){ var r=box.getBoundingClientRect(); return [(q[0]-iSL())*Z.s+r.left,(q[1]-iST())*Z.s+r.top]; };
  // simple toucher : s'il y avait une sélection, elle disparaît et c'est tout ; sinon proposer de coller
  if(ext<6/Z.s){ draw(); if(hasClip&&!c.had) showPaste(c.ev0.clientX,c.ev0.clientY,c.a); return; }
  if(Pl.length>=3) lassoSelect(Pl); draw(); if(sel.length){ openSelPop(); return; }
  if(hasClip){ var m=ctr(), yb=Math.max.apply(null,Pl.map(function(q){ return q[1]; })), sb=scr([m[0],yb]); g.insertAdjacentHTML('beforeend','<path d="'+polyD(Pl)+'" fill="#fff" fill-opacity=".55" stroke="#111" stroke-width="'+(1.4/Z.s).toFixed(2)+'" stroke-dasharray="'+(6/Z.s).toFixed(1)+' '+(4/Z.s).toFixed(1)+'"/>'); showPaste(sb[0],sb[1],m); return; } // zone vide entourée : coller dedans (comme forScore)
  toast('Rien n\'est entouré.',1500); return; }
 if(c.selmv){ if(Math.hypot(c.dx,c.dy)>2/Z.s){ push(); sel=moveItems(sel,c.dx,c.dy,false); if(selPoly) selPoly=selPoly.map(function(q){ return [q[0]+c.dx,q[1]+c.dy]; }); save(); draw(); if(sel.length) openSelPop(); return; }
  draw(); openSelPop(); return; } // toucher dans la sélection : la barre d'actions reste affichée
 if(c.objmv){ loupeOff(); if(Math.hypot(c.dx,c.dy)>3/Z.s){ if(!c.fresh) push(); moveItems([c.objmv],c.dx,c.dy,false); save(); draw(); } else { draw(); if(c.it.type==='text') openText(null,c.it); } return; }
 if(c.shape){ loupeOff(); var ca=c.a2||c.a; if(Math.hypot(c.b[0]-ca[0],c.b[1]-ca[1])<4/Z.s){ draw(); return; } var add=shapeItems(c.shape,ca,c.b,c.sp2||c.sp,c.c,st.shapeW);
  if(add.length){ push(); add.forEach(function(it){ store.items.push(it); }); save(); } draw(); return; }
 if(c.snap&&c.snap.dyn){ var rd=c.snap, a3=placeAt(rd.cx,rd.cy); if(a3){ push(); if(rd.ids) store.items=store.items.filter(function(i){ return rd.ids.indexOf(i.id)<0; }); store.items.push(Object.assign({id:uid(),t:Date.now(),layer:store.active,type:'stamp',g:rd.dyn,k:rd.dk,size:rd.dsz,c:c.pre.c},a3)); lastInk=null; save(); } draw(); return; }
 if(c.snap){ var r=c.snap, add2=shapeItems(r.k,r.a,r.b,r.sp,c.pre.c,c.pre.w);
  if(add2.length){ push(); if(r.prev) store.items=store.items.filter(function(i){ return i.id!==r.prev; }); add2.forEach(function(it){ store.items.push(it); }); lastInk=null; save(); } draw(); return; }
 if(MAP){ var pr=c.pre, P2=c.rul?c.P:simplify(c.P), avg=c.prs.reduce(function(a,b){ return a+b; },0)/c.prs.length;
  if(c.rul&&P2.length>2) P2=dens([P2[0],P2[P2.length-1]],Math.max(1,spAt(P2[0][1])*0.4));
  var it2={id:uid(),t:Date.now(),layer:store.active,type:'stroke',c:pr.c,w:r3(pr.w*(pr.hl?1:avg)),op:pr.op}; if(pr.hl) it2.hl=1;
  if(classify(P2,it2)){ push(); store.items.push(it2); if(!c.rul){ inkGroup(it2,P2); if(!c.pre.hl){ RECENT.push({id:it2.id,t:Date.now(),layer:it2.layer}); if(RECENT.length>12) RECENT.shift(); } } save(); if(it2.an&&(it2.an.kind==='tip'||it2.an.kind==='pin')) showPin(it2.id,3000); if(it2.an&&it2.an.kind==='tip') offerFix(it2.id); } }
 draw(); }
// écriture en plusieurs traits (un « F », un « 2 » barré…) : les traits faits coup sur coup et à côté forment un groupe
// accroché à un seul point de la musique ; il garde sa forme quand la mise en page ou le zoom change
var lastInk=null, RECENT=[];
function rigid(ids,parts,force){ var xs=[], ys=[]; parts.forEach(function(P){ P.forEach(function(q){ xs.push(q[0]); ys.push(q[1]); }); });
 var its=ids.map(function(id){ return store.items.filter(function(x){ return x.id===id; })[0]; }), T=null, tw=-1, ti=null;
 if(force) T=force; else its.forEach(function(it,i){ if(T||!it||!it.an||it.an.ti==null||!parts[i]||!parts[i].length) return; ti=it.an.ti; tw=i; T=parts[i][ti<0?parts[i].length-1:0]; }); // une flèche du groupe : on s'accroche à sa pointe
 var cx=T?T[0]:(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2, cy=T?T[1]:(Math.min.apply(null,ys)+Math.max.apply(null,ys))/2, Yc=T?sysFor(cy,cy):(sysFor(Math.min.apply(null,ys),Math.max.apply(null,ys))||sysAt(cy)); if(!Yc) return false; var sp=Yc.sp, at=anchor(cx,cy,Yc); if(!at) return false; var g='g'+Date.now().toString(36);
 its.forEach(function(it,i){ if(!it) return; it.an={k:'pt',kind:force?'pin':(T?'tip':'note'),at:at,off:parts[i].map(function(p){ return [r3((p[0]-cx)/sp), r3((p[1]-cy)/sp)]; })}; if(force) it.an.pin=1; if(i===tw) it.an.ti=ti; if(ids.length>1) it.g=g; }); return true; }
function inkGroup(it,P){ var now=Date.now(), xs=P.map(function(q){ return q[0]; }), ys=P.map(function(q){ return q[1]; }), b=[Math.min.apply(null,xs),Math.min.apply(null,ys),Math.max.apply(null,xs),Math.max.apply(null,ys)], sp=spAt((b[1]+b[3])/2);
 var tp=!!(it.an&&it.an.ti!=null), L=lastInk; lastInk={ids:[it.id],P:[P],b:b,end:now,layer:it.layer,tip:tp};
 if(!L||it.hl||now-L.end>2200||L.layer!==it.layer) return;
 var u=[Math.min(L.b[0],b[0]),Math.min(L.b[1],b[1]),Math.max(L.b[2],b[2]),Math.max(L.b[3],b[3])], gapx=Math.max(0,Math.max(L.b[0],b[0])-Math.min(L.b[2],b[2])), gapy=Math.max(0,Math.max(L.b[1],b[1])-Math.min(L.b[3],b[3]));
 var lim=(L.tip||tp)?22:7; if(Math.hypot(gapx,gapy)>1.6*sp||(u[2]-u[0])>lim*sp||(u[3]-u[1])>lim*sp) return; // trop loin ou trop grand : ce n'est pas un même signe
 L.ids.push(it.id); L.P.push(P); L.b=u; L.end=now; L.tip=L.tip||tp; lastInk=L; rigid(L.ids,L.P); }
// épingle : montre (quelques secondes) le point de la musique où s'accroche une annotation ambiguë ; on peut la faire glisser
var PIN=null, pinDrag=null, pinT=null;
function showPin(id,ms){ PIN={id:id,until:Date.now()+ms}; clearTimeout(pinT); pinT=setTimeout(function(){ if(!pinDrag){ PIN=null; draw(); } },ms+30); draw(); }
function groupOf(it){ return it.g?store.items.filter(function(x){ return x.g===it.g&&x.type==='stroke'; }):[it]; }
function pinTo(it,p){ var G=groupOf(it), ids=[], parts=[]; G.forEach(function(x){ var g0=geo[x.id]; if(!g0) return; ids.push(x.id); parts.push((g0.segs||[g0.pts])[0]); }); if(!ids.length) return false; push(); var ok=rigid(ids,parts,p); save(); return ok; }
function pinSVG(){ if(!PIN||!MAP) return ''; var it=store.items.filter(function(x){ return x.id===PIN.id; })[0]; if(!it||!it.an||!it.an.at){ return ''; } var r=resolve(it.an.at); if(!r) return ''; var x=pinDrag?pinDrag.p[0]:r[0], y=pinDrag?pinDrag.p[1]:r[1], k=Math.max(5,r[2]*0.7);
 return '<g pointer-events="none"><path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(-k*0.55).toFixed(1)+' '+(-k*1.5).toFixed(1)+'a'+(k*0.75).toFixed(1)+' '+(k*0.75).toFixed(1)+' 0 1 1 '+(k*1.1).toFixed(1)+' 0z" fill="#ea6b24" stroke="#fff" stroke-width="1.5"/><circle cx="'+x.toFixed(1)+'" cy="'+(y-k*1.75).toFixed(1)+'" r="'+(k*0.3).toFixed(1)+'" fill="#fff"/></g>'; }
function onPin(p){ if(!PIN||!MAP) return null; var it=store.items.filter(function(x){ return x.id===PIN.id; })[0], r=it&&it.an&&resolve(it.an.at); if(!r) return null; var k=Math.max(5,r[2]*0.7);
 return Math.hypot(p[0]-r[0],p[1]-(r[1]-k*1.2))<Math.max(k*1.8,16/Z.s)?it:null; }
function groupSel(){ var ids=[], parts=[]; store.items.forEach(function(it){ if(sel.indexOf(it.id)<0||it.type!=='stroke') return; var G=geo[it.id]; if(!G) return; (G.segs||[G.pts]).forEach(function(S,k){ if(k===0){ ids.push(it.id); parts.push(S); } }); });
 if(ids.length<1) return false; push(); var ok=rigid(ids,parts); save(); draw(); return ok; }

function setTool(t){ if(t==='nav'){ exitAnn(true); return; } if(t!=='stamp') pops.stamp.classList.remove('on'); if(t!=='shape') pops.shape.classList.remove('on'); if(t!=='select'&&sel.length){ clearSel(); draw(); } st.tool=t; savePrefs(); if(st.mode!=='ann') enterAnn(false);
 if(!st.visible){ st.visible=true; box.style.display=''; } closePops(); syncBar(); }
var sess=null, autoT=null;
// ---- visite guidée (premier lancement) et astuces par outil : les gestes ne se devinent pas, on les montre ----
var TOUCH=window.matchMedia('(pointer:coarse)').matches;
function gestSVG(k){ var c='<circle r="7" fill="#62b9ec" fill-opacity=".85" stroke="#fff" stroke-width="2"', A=function(a,v,d){ return '<animate attributeName="'+a+'" values="'+v+'" dur="'+(d||'1.6s')+'" repeatCount="indefinite"/>'; };
 var s={tap:c+' cx="60" cy="40">'+A('r','6;10;6')+A('fill-opacity','.9;.3;.9')+'</circle>',
  dtap:c+' cx="60" cy="40">'+A('r','6;10;6;10;6','1.4s')+'</circle>',
  draw:'<path d="M20 55 Q45 10 60 40 T100 25" fill="none" stroke="#d7263d" stroke-width="3" stroke-linecap="round" stroke-dasharray="120" stroke-dashoffset="120">'+A('stroke-dashoffset','120;0;0','2s')+'</path>'+c+'>'+'<animateMotion dur="2s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.75;1" calcMode="linear" path="M20 55 Q45 10 60 40 T100 25"/></circle>',
  pinch:c+' cy="40">'+A('cx','52;30;52')+'</circle>'+c+' cy="40">'+A('cx','68;90;68')+'</circle>',
  pan2:c+' cy="35">'+A('cx','35;85;35','2s')+'</circle>'+c+' cy="50">'+A('cx','45;95;45','2s')+'</circle>',
  long:c+' cx="60" cy="40"/><circle cx="60" cy="40" r="10" fill="none" stroke="#62b9ec" stroke-width="2">'+A('r','10;22;10')+A('stroke-opacity','1;0;1')+'</circle>',
  swipe:c+' cy="40">'+A('cx','95;25;95')+'</circle>',
  drag:c+' cy="40">'+A('cx','30;90;30','2s')+'</circle>'}[k];
 return s?'<svg class="tg" viewBox="0 0 120 70">'+s+'</svg>':''; }
// mini-animations de la visite (à la manière des vidéos des gestes du trackpad d'Apple) : une portée, un doigt ou un stylet, et le résultat
function scene(k){ var D='3.2s', A=function(at,v,kt,d){ return '<animate attributeName="'+at+'" values="'+v+'"'+(kt?' keyTimes="'+kt+'"':'')+' dur="'+(d||D)+'" repeatCount="indefinite"/>'; },
 T=function(v,kt,d){ return '<animateTransform attributeName="transform" type="translate" values="'+v+'"'+(kt?' keyTimes="'+kt+'"':'')+' dur="'+(d||D)+'" repeatCount="indefinite"/>'; },
 staff='<g stroke="#9aa0a6" stroke-width="1">'+[40,48,56,64,72].map(function(y){ return '<line x1="14" y1="'+y+'" x2="226" y2="'+y+'"/>'; }).join('')+'</g>'+
  [[60,60],[100,52],[140,64],[180,48]].map(function(n){ return '<ellipse cx="'+n[0]+'" cy="'+n[1]+'" rx="5.5" ry="4" fill="#222" transform="rotate(-20 '+n[0]+' '+n[1]+')"/><line x1="'+(n[0]+5)+'" y1="'+n[1]+'" x2="'+(n[0]+5)+'" y2="'+(n[1]-24)+'" stroke="#222" stroke-width="1.4"/>'; }).join(''),
 F=function(x,y,extra){ return '<g><circle cx="'+x+'" cy="'+y+'" r="9" fill="#f2c9a8" stroke="#c89273" stroke-width="1.2" opacity=".95"/><circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="#62b9ec" stroke-width="2" opacity="0">'+A('opacity','0;0;.9;0','0;.3;.35;.6')+'</circle>'+(extra||'')+'</g>'; },
 PEN=function(path,d){ return '<g><path d="M0 0l-5-18 5-4 5 4z" fill="#555"/><path d="M-5-18l0-40 10 0 0 40z" fill="#e8e8e8" stroke="#999" stroke-width=".8"/><animateMotion path="'+path+'" dur="'+(d||D)+'" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.1;.7;1" calcMode="linear"/></g>'; },
 S='<svg class="tg sc" viewBox="0 0 240 110"><rect width="240" height="110" rx="10" fill="#fbfbf8"/>', E='</svg>', o='';
 if(k==='draw'||k==='hand'){ var cp='M128 52 C128 36,152 36,152 52 S128 70,124 58';
  o=staff+'<path d="'+cp+'" fill="none" stroke="#d7263d" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="90" stroke-dashoffset="90">'+A('stroke-dashoffset','90;90;0;0','0;.1;.7;1')+'</path>'+PEN(cp);
  if(k==='hand') o='<g>'+staff+T('0 0;0 0;-30 0;-30 0;0 0','0;.72;.85;.95;1')+'</g>'+'<path d="'+cp+'" fill="none" stroke="#d7263d" stroke-width="2.4" stroke-dasharray="90" stroke-dashoffset="90">'+A('stroke-dashoffset','90;90;0;0','0;.1;.7;1')+'</path>'+PEN(cp)+'<g opacity="0">'+A('opacity','0;0;1;1;0','0;.72;.75;.95;1')+F(200,90,T('0 0;0 0;-30 0;-30 0','0;.75;.92;1'))+'</g>'; }
 else if(k==='pinch'){ o='<g>'+staff+'<animateTransform attributeName="transform" type="scale" values="1;1;1.35;1.35;1" keyTimes="0;.2;.6;.85;1" dur="'+D+'" repeatCount="indefinite" additive="sum"/>'+T('0 0;0 0;-42 -20;-42 -20;0 0','0;.2;.6;.85;1')+'</g>'+F(110,80,T('0 0;0 0;-25 8;-25 8;0 0','0;.2;.6;.85;1'))+F(140,80,T('0 0;0 0;25 8;25 8;0 0','0;.2;.6;.85;1')); }
 else if(k==='stamp'){ o=staff+'<text x="112" y="96" font-family="soundslice,Bravura,serif" font-size="26" fill="#222" opacity="0">'+String.fromCodePoint(0xE520)+A('opacity','0;0;1;1;0','0;.45;.5;.9;1')+'</text>'+F(118,88,A('opacity','0;1;1;0;0','0;.1;.45;.55;1')); }
 else if(k==='shape'){ o=staff+'<path d="M62 30 Q120 4 178 26" fill="none" stroke="#222" stroke-width="2" stroke-dasharray="130" stroke-dashoffset="130">'+A('stroke-dashoffset','130;130;0;0','0;.15;.65;1')+'</path>'+F(62,30,T('0 0;0 0;116 -4;116 -4','0;.15;.65;1')); }
 else if(k==='text'){ o=staff+'<g opacity="0">'+A('opacity','0;0;1;1;0','0;.2;.25;.5;.55')+'<circle cx="150" cy="92" r="4" fill="#62b9ec"><animate attributeName="r" values="3;7;3" dur=".6s" repeatCount="indefinite"/></circle></g><text x="140" y="98" font-style="italic" font-family="Georgia,serif" font-size="15" fill="#1f5fd6" opacity="0">rit.'+A('opacity','0;0;1;1;0','0;.55;.6;.92;1')+'</text>'+F(150,92,A('opacity','0;1;1;0;0','0;.15;.25;.3;1')); }
 else if(k==='eraser'){ o=staff+'<path d="M40 86 L200 86" stroke="#d7263d" stroke-width="3" stroke-linecap="round"/><rect x="0" y="78" width="0" height="16" fill="#fbfbf8">'+A('x','100;100;100;100','0;.2;.7;1')+A('width','0;0;40;40;0','0;.2;.7;.95;1')+'</rect><circle cy="86" r="12" fill="none" stroke="#555" stroke-dasharray="3 2">'+A('cx','100;100;140;140','0;.2;.7;1')+'</circle>'; }
 else if(k==='select'){ var lp='M44 30 C90 14,150 18,158 42 S120 84,70 80 S30 50,44 30';
  o=staff+'<g>'+T('0 0;0 0;0 0;30 14;30 14;0 0','0;.1;.55;.75;.92;1')+'<path d="'+lp+'" fill="#fff" fill-opacity=".5" stroke="#111" stroke-dasharray="4 3" stroke-width="1.2" opacity="0">'+A('opacity','0;0;1;1;0','0;.5;.55;.92;1')+'</path><path d="M56 70 Q100 90 150 64" fill="none" stroke="#138a4a" stroke-width="2.4"/></g><path d="'+lp+'" fill="none" stroke="#111" stroke-dasharray="4 3" stroke-width="1.2" stroke-dashoffset="0" opacity="1">'+A('opacity','1;1;0;0','0;.5;.55;1')+'</path>'+PEN(lp,D); }
 else if(k==='ruler'){ o=staff+'<g><rect x="40" y="70" width="160" height="16" rx="3" fill="#cfd6dc" fill-opacity=".85" stroke="#8a949c"/><animateTransform attributeName="transform" type="rotate" values="0 120 78;0 120 78;-20 120 78;-20 120 78;0 120 78" keyTimes="0;.15;.45;.9;1" dur="'+D+'" repeatCount="indefinite"/></g><path d="M50 66 L190 15" stroke="#1f5fd6" stroke-width="2.4" stroke-dasharray="150" stroke-dashoffset="150">'+A('stroke-dashoffset','150;150;0;0','0;.5;.85;1')+'</path>'; }
 else if(k==='undo'){ o=staff+'<path d="M70 90 Q120 70 170 90" fill="none" stroke="#d7263d" stroke-width="2.4" opacity="1">'+A('opacity','1;1;0;0;1','0;.45;.5;.95;1')+'</path><path d="M196 20a12 12 0 1 0 4 10M196 12v8h8" fill="none" stroke="#62b9ec" stroke-width="2.4" stroke-linecap="round">'+A('opacity','.3;.3;1;.3','0;.4;.48;.6')+'</path>'; }
 else if(k==='layers'){ o='<g transform="translate(70 20)">'+[0,1,2].map(function(i){ return '<rect x="'+(i*14)+'" y="'+(i*10)+'" width="80" height="54" rx="6" fill="'+['#fff','#fff7d6','#e8f2fb'][i]+'" stroke="#9aa0a6"><animate attributeName="opacity" values="1;'+(i===1?'.3;.3;1':'1;1;1')+'" keyTimes="0;.3;.7;1" dur="'+D+'" repeatCount="indefinite"/></rect>'; }).join('')+'<path d="M40 60 q16 -14 32 0" fill="none" stroke="#d7263d" stroke-width="2"/></g>'; }
 else if(k==='presets'){ o=[['#d7263d',60],['#1f5fd6',100],['#138a4a',140],['#ffd400',180]].map(function(q){ return '<circle cx="'+q[1]+'" cy="40" r="15" fill="#e9e9e9" stroke="#bbb"/><line x1="'+(q[1]-7)+'" y1="47" x2="'+(q[1]+7)+'" y2="33" stroke="'+q[0]+'" stroke-width="3.5" stroke-linecap="round"/>'; }).join('')+'<g opacity="0">'+A('opacity','0;0;1;1;0','0;.45;.5;.9;1')+'<rect x="70" y="62" width="100" height="40" rx="8" fill="#2c2d2a"/><rect x="80" y="76" width="80" height="4" rx="2" fill="#62b9ec"/><circle cx="104" cy="78" r="5" fill="#fff"/><circle cx="90" cy="92" r="5" fill="#d7263d"/><circle cx="104" cy="92" r="5" fill="#1f5fd6"/><circle cx="118" cy="92" r="5" fill="#ffd400"/></g>'+F(100,42,A('opacity','1;1;1;0;0','0;.1;.4;.5;1')); }
 else if(k==='long'){ o='<g>'+[0,1,2].map(function(i){ return '<rect x="40" y="'+(18+i*28)+'" width="160" height="22" rx="5" fill="#fff" stroke="#c8c8c8"/>'; }).join('')+'</g><g>'+T('0 0;0 0;0 0;0 56;0 56','0;.2;.4;.8;1')+'<rect x="40" y="18" width="160" height="22" rx="5" fill="#e8f2fb" stroke="#62b9ec"/><text x="50" y="33" font-size="11" fill="#222">Professeur</text></g>'+F(120,29,T('0 0;0 0;0 0;0 56;0 56','0;.2;.4;.8;1')+'<circle cx="120" cy="29" r="9" fill="none" stroke="#62b9ec" stroke-width="2">'+A('r','9;9;20;9;9','0;.1;.3;.31;1')+A('opacity','0;0;1;0;0','0;.1;.3;.31;1')+'</circle>'); }
 else if(k==='grip'){ o=staff+'<g>'+T('0 0;0 0;0 -40;0 -40;0 0','0;.2;.6;.85;1')+'<rect x="14" y="86" width="212" height="18" rx="6" fill="#54574f"/><path d="M22 92h10M22 95h10M22 98h10" stroke="#fff"/></g>'+F(27,95,T('0 0;0 0;0 -40;0 -40;0 0','0;.2;.6;.85;1')); }
 else if(k==='done'){ o=staff+'<path d="M70 86 Q120 70 170 86" fill="none" stroke="#d7263d" stroke-width="2.4"/><rect x="186" y="80" width="30" height="24" rx="6" fill="#62b9ec"/><path d="M193 92l5 5 11-11" fill="none" stroke="#fff" stroke-width="2.4"/>'+F(201,92); }
 else o=staff+F(120,56);
 return S+o+E; }
// chaque étape : cible dans la barre (facultative), titre, texte tactile / souris, geste illustré
var TOUR=[
 {t:'Annoter la partition',x:'Une visite d’une minute pour découvrir les outils et les gestes. Vous pourrez la revoir à tout moment dans « … ».'},
 {k:'presets',sc:'presets',t:'Crayons et surligneurs',x:'Touchez un crayon pour écrire. Touchez-le une 2ᵉ fois pour régler sa couleur, sa taille et sa transparence. Appui long puis glisser : changer l’ordre. Le 1er crayon est celui du stylet quand la barre est fermée. Les flèches ‹ › signalent d’autres crayons : faites glisser la rangée.',g:'long'},
 {t:'Écrire',sc:'draw',x:'Un doigt ou le stylet écrit sur la partition. Avec l’Apple Pencil, il suffit de toucher la partition, même barre fermée : le 1ᵉʳ crayon est utilisé, et l’annotation s’enregistre seule après une courte pause. Forme propre : finissez une liaison, un soufflet, un trait, un ovale ou un rectangle en gardant le stylet immobile un instant.',m:'Cliquez et faites glisser pour écrire.',g:'draw'},
 {t:'Agrandir et se déplacer',sc:'pinch',x:'Deux doigts : pincez pour agrandir, faites glisser pour vous déplacer. Un petit toucher à deux doigts annule le dernier geste, à trois doigts il le rétablit.',m:'Pincez sur le pavé tactile, ou Ctrl + molette, pour agrandir.',g:'pinch'},
 {k:'hand',sc:'hand',t:'Stylet seul',x:'Dès que vous écrivez au stylet, la main barrée apparaît et s’active : seul le stylet écrit, un doigt fait défiler la partition et deux doigts zooment. Touchez la main pour écrire au doigt ; elle se réactive dès que vous reprenez le stylet.',g:'pan2'},
 {k:'stamp',tip:'stamp',sc:'stamp',t:'Tampons',x:'1ᵉʳ toucher : le dernier tampon choisi. 2ᵉ toucher : la palette (glissez vers la gauche ou la droite pour changer de collection). Le tampon se pose quand vous levez le doigt ; faites glisser un tampon posé pour le déplacer.',g:'tap'},
 {k:'shape',tip:'shape',sc:'shape',t:'Formes',x:'Tracez du point de départ au point d’arrivée : liaison, soufflet, portée, barre de reprise (les deux points se placent du côté où le geste se termine).',g:'drag'},
 {k:'text',tip:'text',sc:'text',t:'Texte',x:'Touchez la partition : un repère clignotant montre où le texte sera posé. Touchez un texte existant pour le modifier, faites-le glisser pour le déplacer.',g:'tap'},
 {k:'eraser',tip:'eraser',sc:'eraser',t:'Gomme',x:'Passez sur un trait pour n’en effacer que la partie touchée ; touchez un symbole ou un texte pour l’effacer. 2ᵉ toucher sur la gomme : sa taille.',c:'Appui long sur la gomme : effacer tout le calque.',g:'drag'},
 {k:'select',tip:'select',sc:'select',t:'Sélection',x:'Entourez des annotations : la boucle se ferme toute seule, et un trait qui dépasse est coupé au bord du lasso. 2ᵉ toucher sur l’outil : forme libre ou rectangle. Faites glisser la sélection pour la déplacer ; touchez-la pour afficher ou masquer ses actions (dupliquer, copier, couper, régler la couleur, supprimer) ; touchez ailleurs pour désélectionner. Pour coller après Copier ou Couper, entourez une zone vide (ou touchez la partition) : l’icône Coller apparaît.',g:'drag'},
 {k:'ruler',tip:'ruler',sc:'ruler',t:'Règle',x:'Faites-la glisser où vous voulez et tournez-la à deux doigts. Double toucher : elle pivote de 45° (0°, 45°, 90°…). En tournant, elle s’aimante sur ces angles ; l’angle s’affiche au centre. Tracez le long de son bord pour un trait droit.',m:'Faites-la glisser ; tournez-la avec la molette, deux doigts sur le pavé tactile ou Option + glisser. Double-clic : elle pivote de 45° (0°, 45°, 90°…). En tournant, elle s’aimante sur ces angles ; l’angle s’affiche au centre. Tracez le long de son bord pour un trait droit.',g:'pan2'},
 {k:'undo',sc:'undo',t:'Annuler',x:'Annule la dernière action. Rien n’est définitif : tout s’annule.',c:'Appui long : rétablir.',g:'tap'},
 {k:'layers',k2:'layersN',sc:'layers',tip:'layers',t:'Calques',x:'Séparez doigtés, respirations ou consignes du professeur. Dans la liste : appui long pour déplacer un calque, glisser vers la gauche pour le vider ou le supprimer.',g:'long'},
 {k:'grip',sc:'grip',t:'Déplacer la barre',x:'Faites glisser ≡ pour placer la barre près de la ligne que vous annotez.',w:1,g:'drag'},
 {k:'done',sc:'done',t:'Terminer',x:'✓ enregistre et revient à la lecture ; ✕ annule les changements de la séance. Vos annotations suivent la partition quand la mise en page change.',g:'tap'},
 {k:'more',t:'Revoir cette visite',x:'Elle est toujours dans « … » > Revoir la visite guidée. Bonne annotation !',g:'tap'}];
var TIPS={}; TOUR.forEach(function(s){ if(s.tip) TIPS[s.tip]=s; });
function stepText(s){ var c=bar.classList.contains('compact'); return (TOUCH||!s.m?s.x:s.m)+(c&&s.c?' '+s.c:''); }
function tgt(s){ var ids=[s.k,s.k2].filter(Boolean), el=null; ids.forEach(function(id){ if(el) return; var L=id==='presets'?(CTL.presets?[CTL.presets]:null):CTL[id]; if(L&&L[0]&&L[0].offsetParent) el=L[0]; }); return el; }
var tourEl=null;
function closeTour(done){ if(tourEl){ tourEl.remove(); tourEl=null; } if(done){ st.tourDone=1; savePrefs(); } }
function startTour(){ closeTour(); closePops(); hideTip(); startTour.busy=1; if(st.mode!=='ann') enterAnn(false); startTour.busy=0; var steps=TOUR.filter(function(s){ return !s.k||(tgt(s)&&!(s.w&&bar.classList.contains('compact'))); }), i=0;
 tourEl=document.createElement('div'); tourEl.id='ssa3tour'; tourEl.innerHTML='<div class="hole"></div><div class="bub"></div>'; document.body.appendChild(tourEl);
 var H=tourEl.firstChild, B=tourEl.lastChild;
 function show(){ var s=steps[i]; if(s.tip){ st.tips=st.tips||{}; st.tips[s.tip]=1; } var el=s.k&&tgt(s);
  if(el&&el.closest('div.bs')) el.scrollIntoView({inline:'center',block:'nearest'});
  B.innerHTML=scene(s.sc||s.g)+'<b>'+s.t+'</b><p>'+stepText(s)+'</p><div class="nav"><button data-a="skip">Passer</button><span>'+(i+1)+' / '+steps.length+'</span>'+(i?'<button data-a="prev">‹</button>':'')+'<button data-a="next" class="ok">'+(i===steps.length-1?'Terminer':'Suivant')+'</button></div>';
  setTimeout(function(){ var r=el&&el.getBoundingClientRect(), bw=B.offsetWidth, bh=B.offsetHeight;
   if(r){ H.style.display='block'; H.style.left=(r.left-6)+'px'; H.style.top=(r.top-6)+'px'; H.style.width=(r.width+12)+'px'; H.style.height=(r.height+12)+'px'; tourEl.classList.remove('dim');
    var y=r.top>innerHeight/2?r.top-bh-16:r.bottom+16; B.style.left=Math.max(8,Math.min(innerWidth-bw-8,r.left+r.width/2-bw/2))+'px'; B.style.top=Math.max(8,Math.min(innerHeight-bh-8,y))+'px'; }
   else { H.style.display='none'; tourEl.classList.add('dim'); B.style.left=Math.max(8,(innerWidth-bw)/2)+'px'; B.style.top=Math.max(8,(innerHeight-bh)/2)+'px'; } },60); }
 tourEl.addEventListener('pointerdown',function(e){ e.stopPropagation(); },true);
 tourEl.addEventListener('click',function(e){ e.stopPropagation(); var b=e.target.closest('button'), a=b?b.dataset.a:(e.target.closest('.bub')?null:'next'); if(!a) return;
  if(a==='skip'){ closeTour(true); return; } if(a==='prev'){ i=Math.max(0,i-1); show(); return; } if(i>=steps.length-1){ closeTour(true); return; } i++; show(); });
 show(); }
// astuce à la première utilisation d'un outil (bulle discrète au-dessus du bouton)
var tipEl=null, tipT=null;
function hideTip(){ clearTimeout(tipT); if(tipEl){ tipEl.remove(); tipEl=null; } }
function toolTip(id){ var s=TIPS[id==='layersN'?'layers':id]; if(!s||tourEl||st.mode!=='ann') return; st.tips=st.tips||{}; if(st.tips[s.tip]) return; st.tips[s.tip]=1; savePrefs();
 setTimeout(function(){ var el=tgt(s); if(!el) return; hideTip(); tipEl=document.createElement('div'); tipEl.className='ssa3tip';
  tipEl.innerHTML=scene(s.sc||s.g)+'<b>'+s.t+'</b><p>'+stepText(s)+'</p><div class="nav"><button data-a="tour">Visite complète</button><button data-a="ok" class="ok">Compris</button></div>'; document.body.appendChild(tipEl);
  var r=el.getBoundingClientRect(), bw=tipEl.offsetWidth, bh=tipEl.offsetHeight, y=r.top>innerHeight/2?r.top-bh-12:r.bottom+12;
  tipEl.style.left=Math.max(8,Math.min(innerWidth-bw-8,r.left+r.width/2-bw/2))+'px'; tipEl.style.top=Math.max(8,y)+'px';
  tipEl.addEventListener('pointerdown',function(e){ e.stopPropagation(); });
  tipEl.addEventListener('click',function(e){ e.stopPropagation(); var b=e.target.closest('button'); if(!b) return; hideTip(); if(b.dataset.a==='tour') startTour(); });
  tipT=setTimeout(hideTip,14000); },350); }
// à l'entrée en annotation : visite au tout premier lancement, proposition de la revoir après une longue absence
function onEnterTour(auto){ var now=Date.now(), last=st.lastAnn||0; st.lastAnn=now; savePrefs(); if(auto||startTour.busy) return;
 if(!st.tourDone){ setTimeout(startTour,450); return; }
 if(last&&now-last>45*864e5){ setTimeout(function(){ hideTip(); tipEl=document.createElement('div'); tipEl.className='ssa3tip';
  tipEl.innerHTML='<b>Content de vous revoir</b><p>Cela fait un moment. Revoir la visite guidée des outils et des gestes ?</p><div class="nav"><button data-a="no">Non merci</button><button data-a="tour" class="ok">Revoir</button></div>'; document.body.appendChild(tipEl);
  tipEl.style.left=Math.max(8,(innerWidth-tipEl.offsetWidth)/2)+'px'; tipEl.style.top=Math.max(8,(innerHeight-tipEl.offsetHeight)/2)+'px';
  tipEl.addEventListener('pointerdown',function(e){ e.stopPropagation(); });
  tipEl.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; hideTip(); if(b.dataset.a==='tour') startTour(); }); },500); } }
function enterAnn(auto){ if(st.hidden) return; if(st.mode==='ann'){ if(!auto&&st.auto){ st.auto=false; st.autoPrev=null; clearTimeout(autoT); bar.style.display=''; mini.style.display='none'; placeBar(); syncBar(); } return; }
 st.mode='ann'; st.auto=!!auto;
 if(auto){ st.autoPrev={tool:st.tool,preset:st.preset}; st.tool='draw'; if(st.presets[0]) st.preset=st.presets[0].id; } // stylet : 1er crayon, barre fermée (comme forScore)
 st.penSess=false; st.fingerDraw=false; sess=snap(); undoS=[]; redoS=[]; if(!st.visible){ st.visible=true; box.style.display=''; }
 if(!auto){ bar.style.display=''; mini.style.display='none'; } else setTimeout(layerHint,0); nl.style.cursor='crosshair'; placeBar(); showRuler(); syncBar(); [].forEach.call(bar.querySelectorAll('.strip,div.bs'),function(e){ if(e.__hint) e.__hint(); }); if(!auto&&st.tourDone) toast(st.penSess&&!st.fingerDraw?'Mode annotation : le stylet écrit, un doigt fait défiler, deux doigts agrandissent. ✓ pour terminer.':'Mode annotation : un doigt dessine, deux doigts agrandissent. ✓ pour terminer.',2500); onEnterTour(auto); }
function exitAnn(keep){ if(st.mode!=='ann') return; st.pinWait=null; if(ZW.on) toggleZW(false); closeTour(false); hideTip(); clearTimeout(autoT); cancelCur(); if(txtEd){ if(keep) commitText(); else closeText(); } if(!keep&&sess) restoreSnap(sess);
 sess=null; undoS=[]; redoS=[]; st.mode='read'; st.auto=false; if(st.autoPrev){ st.tool=st.autoPrev.tool; st.preset=st.autoPrev.preset; st.autoPrev=null; } Object.keys(P).forEach(function(k){ delete P[k]; }); gest=null; pan=null; pend=null;
 setZ(1,0,0); clearSel(); pops.stamp.classList.remove('on'); pops.shape.classList.remove('on'); showRuler(); draw(); nl.style.cursor=''; bar.style.display='none'; mini.style.display=st.hidden?'none':'flex'; placeMini(); closePops(); syncBar(); }
// ✕ : comme forScore, « Êtes-vous sûr ? » avec « Toujours » (ne plus demander), « Ne pas enregistrer », « Continuer »
pops.cancel=mkPop('ssa3cancel');
// choisir LA mise en page figée de la partition : sauts de portée de l'auteur (tenus par Soundslice) ou lignes actuelles
pops.fixq=mkPop('ssa3fixq'); var fixCB=null;
// message avec boutons (en bas, au-dessus du lecteur)
var actEl=document.createElement('div'); actEl.id='ssa3act'; document.body.appendChild(actEl); var actT=null;
function actToast(m,acts,ms){ clearTimeout(actT); actEl.innerHTML='<span></span>'+acts.map(function(a,i){ return '<button data-i="'+i+'"'+(i===0?' class="pri"':'')+'>'+esc(a[0])+'</button>'; }).join(''); actEl.firstChild.textContent=m; actEl.style.display='flex';
 // au-dessus de la barre d'annotation (ou du lecteur), centré sur elle
 var q=bar.offsetParent?bar.getBoundingClientRect():null, ft=document.querySelector('footer.controlbar'), fb=ft?ft.getBoundingClientRect().top:innerHeight; actEl.style.bottom=(innerHeight-(q&&q.top>innerHeight/2?q.top:fb)+10)+'px'; actEl.style.left=(q?q.left+q.width/2:innerWidth/2)+'px';
 actEl.onclick=function(e){ var b=e.target.closest('button'); if(!b) return; actEl.style.display='none'; clearTimeout(actT); var f=acts[+b.dataset.i][1]; if(f) f(); };
 actT=setTimeout(function(){ actEl.style.display='none'; },ms||9000); }
// comme dans le premier prototype : un trait qui relie deux lignes d'un calque libre sera déplacé au prochain changement
// de mise en page ; on propose de le ranger (avec sa pointe de flèche dessinée juste avant ou après) dans un calque figé
// effacer le trait (et sa pointe), passer à la mise en page voulue, puis on retrace dans le calque figé
function redrawIn(id,go){ push(); var ids=companions(id), F; store.items=store.items.filter(function(x){ return ids.indexOf(x.id)<0; }); F=fixLayer(); store.active=F.id; save(); draw();
 go(function(){ renderLayers(); syncBar(); toast('Retracez votre annotation : elle ira dans « '+F.name+' ».',6000); }); }
// ranger tout de suite l'annotation (chaque point accroché à sa mesure, dans la mise en page affichée), puis figer la mise en page choisie
function fixWith(id,mode){ push(); var keep=store.fix; store.fix={mode:mode,starts:null}; toFixed(id,true); store.fix=keep; makeFix(mode); }
function offerFix(id){ var it=store.items.filter(function(x){ return x.id===id; })[0]; if(!it) return; var A=[];
 // la partition a déjà sa mise en page figée : on range simplement l'annotation dans le calque figé
 if(store.fix&&fixOk()){
  actToast('Ce trait relie deux lignes : il se déplacera si la mise en page change. L’enregistrer dans le calque figé ('+fixModeName()+') ?',[['Figer',function(){ toFixed(id); }],['Laisser libre',null]],10000); return; }
 var nf=store.items.filter(function(x){ var L=layerById(x.layer); return L&&L.fix; }).length, rep=store.fix&&nf?' Elle remplacera la mise en page figée actuelle ('+fixModeName()+') : '+nf+' annotation'+(nf>1?'s':'')+' figée'+(nf>1?'s':'')+' risque'+(nf>1?'nt':'')+' de ne plus tomber juste.':'';
 // option 1 : garder la mise en page affichée (zoom et largeur notés, repris quand on revient au calque figé)
 A.push(['Conserver ma mise en page',function(){ fixWith(id,'custom'); }]);
 // option 2 : sauts de portée de l'auteur ; les lignes changent, donc on confirme puis on fait retracer
 if(hasAuthorBreaks()) A.push(['Mise en page de l’auteur',function(){ setTimeout(function(){ actToast('Utiliser la mise en page de l’auteur ? Les lignes vont changer : il faudra redessiner votre annotation dans le calque figé.'+rep,[['OK',function(){ redrawIn(id,function(k){ makeFix('author',k); }); }],['Annuler',function(){ offerFix(id); }]],14000); },50); }]);
 A.push(['Laisser libre',null]);
 actToast('Ce trait relie deux lignes. Pour qu’il ne bouge plus, figez la mise en page (une seule par partition) : un calque figé l’enregistre.'+rep,A,14000); }
// compagnons : traits du même calque dessinés à moins de 15 s et qui le touchent presque (pointe de flèche)
function companions(id){ var it=store.items.filter(function(x){ return x.id===id; })[0], G0=geo[id], ids=[id]; if(!it) return ids;
 store.items.forEach(function(x){ if(x.id===id||x.layer!==it.layer||x.type!=='stroke'||!x.t||Math.abs(x.t-it.t)>15000) return; var g2=geo[x.id]; if(!g2||!G0) return; var sp=8; var R0=resolve((it.an&&it.an.at)||null); if(R0) sp=R0[2];
  if(g2.pts.some(function(p){ return G0.pts.some(function(q){ return Math.hypot(p[0]-q[0],p[1]-q[1])<2.5*sp; }); })) ids.push(x.id); });
 return ids; }
function fixLayer(){ var F=store.layers.filter(function(l){ return l.fix; })[0]; if(!F){ F={id:'l'+Date.now().toString(36),name:'Calque figé',visible:true,fix:1}; store.layers.push(F); normLayers(); } F.visible=true; return F; }
function toFixed(id,noPush){ var it=store.items.filter(function(x){ return x.id===id; })[0]; if(!it) return;
 if(!store.fix){ askFix(function(){ setTimeout(function(){ toFixed(id); },400); }); return; }
 if(!noPush) push(); var F=fixLayer(), ids=companions(id);
 var n=0; ids.forEach(function(k){ var x=store.items.filter(function(y){ return y.id===k; })[0], gx=geo[k]; if(!x||!gx) return; var P=gx.pts.map(function(q){ return [q[0],q[1]]; }); x.layer=F.id; if(classify(P,x)) n++; });
 save(); draw(); renderLayers(); syncBar(); layerToast(n>1?n+' traits rangés dans « '+F.name+' »':'Trait rangé dans « '+F.name+' »'); }
function askFix(cb,change){ fixCB=cb; var has=hasAuthorBreaks(), nf=store.items.filter(function(it){ var L=layerById(it.layer); return L&&L.fix; }).length;
 pops.fixq.innerHTML='<div class="fh">Figer la mise en page</div><p>Une partition n’a qu’<b>une seule</b> mise en page figée : tous les calques figés la partagent. Les calques libres continuent de suivre la musique.</p>'+
  (change&&nf?'<p class="fw">'+nf+' annotation'+(nf>1?'s':'')+' figée'+(nf>1?'s':'')+' risque'+(nf>1?'nt':'')+' de ne plus tomber juste.</p>':'')+
  '<button data-a="author"'+(has?'':' disabled')+'><b>Sauts de portée de l’auteur</b><small>'+(has?'Les mêmes lignes sur tous les appareils, tenues par Soundslice.':'Cette partition n’a pas de sauts de portée.')+'</small></button>'+
  '<button data-a="custom"><b>Mise en page actuelle</b><small>Les lignes telles qu’elles sont à l’écran. Le favori fixe la largeur des lignes dans les réglages du lecteur (« Adapté à l’écran » se décoche) : les mêmes lignes sur tous les appareils, la partition est réduite sur un écran plus étroit.</small></button>'+
  '<button data-a="no" class="fn">Annuler</button>';
 var an=bar; ['layers','layersN','title','layerChip'].some(function(k){ return (CTL[k]||[]).some(function(x){ if(x.offsetParent){ an=x; return true; } }); }); openPop(pops.fixq,an); }
pops.fixq.addEventListener('click',function(e){ var x=e.target.closest('button'); if(!x||x.disabled) return; var a=x.dataset.a; closePops(); if(a==='no') return;
 if(!MAP){ toast('Relevé de la partition en cours : réessayez dans un instant.'); return; }
 push(); var cb=fixCB; fixCB=null; makeFix(a,cb); });
function makeFix(a,cb){ var done=function(){ save(); draw(); renderLayers(); syncBar(); toast('Mise en page figée : '+fixModeName()+'.',3500); if(cb) cb(); };
 if(a==='author'){ var s0=sig(); rsbSet(true,function(ch){ store.fix=ch?{mode:'author',starts:null,pend:s0,t:Date.now()}:{mode:'author',starts:curStarts()}; done(); }); }
 else { var s1=sig(), F={mode:'custom'}; customSet(F,function(ch){ F.starts=ch?null:curStarts(); if(ch){ F.pend=s1; F.t=Date.now(); } store.fix=F; done(); }); } }
// on remet toujours les réglages mémorisés (zoom, largeur, « Adapté à l'écran » ou sauts de l'auteur) sans attendre le relevé
// de la mise en page, qui peut être en cours ; rien ne bouge s'ils sont déjà en place
function restoreFix(cb){ var F=store.fix; if(!F){ if(cb) cb(); return; }
 var k=function(ch){ if(ch) toast('Retour à la mise en page figée ('+fixModeName()+').',3000); save(); setTimeout(function(){ renderLayers(); syncBar(); },1500); if(cb) cb(); };
 if(F.mode==='author') rsbSet(true,k); else customSet(F,k); }
function hasAuthorBreaks(){ var r=rsbBox(); return !!r&&!!r.closest('label')&&getComputedStyle(r.closest('label')).display!=='none'; }
function cancelAnn(b){ if(!sess||snap()===sess||st.noAsk||!b){ exitAnn(false); return; }
 pops.cancel.innerHTML='<div class="cq">Êtes-vous sûr ?</div><label class="ca"><span>Toujours</span><input type="checkbox"><i></i></label><button data-a="drop" class="cd">Ne pas enregistrer</button><button data-a="keep" class="cc">Continuer</button>'; openPop(pops.cancel,b); }
pops.cancel.addEventListener('click',function(e){ var x=e.target.closest('button'); if(!x) return; var al=pops.cancel.querySelector('input').checked; closePops();
 if(x.dataset.a==='drop'){ if(al){ st.noAsk=1; savePrefs(); } exitAnn(false); } });
function handIco(){ return '<svg class="i" viewBox="0 0 24 24"><path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v6M17 10.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L4.3 15.6a1.6 1.6 0 0 1 2.6-1.8L8 15"/>'+(st.fingerDraw?'':'<path d="M3 3l18 18"/>')+'</svg>'; }
function syncBar(){ try{ zwBtnState(); }catch(_){} if(!CTL) return; HINTS.forEach(function(f){ setTimeout(f,0); }); (CTL.hand||[]).forEach(function(b){ b.style.display=st.penSess?'':'none'; b.innerHTML=handIco(); b.title=st.fingerDraw?'Le doigt écrit. Touchez pour réserver l’écriture au stylet.':'Stylet seul : le doigt fait défiler et zoome. Touchez pour écrire aussi au doigt.'; b.setAttribute('aria-pressed',st.fingerDraw?'false':'true'); });
 var pr=function(id,on){ (CTL[id]||[]).forEach(function(b){ b.setAttribute('aria-pressed',!!on); }); };
 ['stamp','shape','select','text','eraser'].forEach(function(k){ pr(k,st.tool===k); }); pr('ruler',st.ruler); pr('zoomwin',ZW.on); pr('anch',st.anch);
 if(CTL.presets) [].forEach.call(CTL.presets.children,function(b){ b.setAttribute('aria-pressed',st.tool==='draw'&&b.dataset.id===st.preset); });
 (CTL.undo||[]).forEach(function(b){ b.disabled=!undoS.length; }); (CTL.redo||[]).forEach(function(b){ b.disabled=!redoS.length; });
 syncMini(); var L=store.layers.filter(function(l){ return l.id===store.active; })[0], ln=null; var lc=layerCol(L); bar.style.setProperty('--lcol',lc); [].forEach.call(document.querySelectorAll('#ssa3 .ssa3ln'),function(e){ e.textContent=''; e.classList.add('dot'); e.style.setProperty('background',lc,'important'); e.parentNode.parentNode.title='Calque actif : '+(L?L.name:'')+' ('+store.layers.length+' calques)'; }); [].forEach.call(document.querySelectorAll('#ssa3 .lyn'),function(e){ e.textContent=L?L.name:''; });
 [].forEach.call(document.querySelectorAll('#ssa3 .lch'),function(e){ var nm=L?L.name:''; e.querySelector('.lcn').textContent=nm; e.querySelector('.lcd').style.background=layerCol(L); if(e.__ln!==undefined&&e.__ln!==nm){ e.classList.remove('lpulse'); void e.offsetWidth; e.classList.add('lpulse'); } e.__ln=nm; });
 var se=document.getElementById('ssa3st'); if(se) se.innerHTML=stampPreview(st.stamp,'currentColor').replace('width="44" height="34" viewBox="0 0 44 34"','viewBox="5 3 34 28"'); // dans le bouton : signe recadré, plus grand
 var tt=document.getElementById('ssa3tt'); if(tt){ var fz=frozen(), fo=fz&&fixOk(); tt.innerHTML=esc(docTitle())+' <span class="tln">·<i class="lcd" style="background:'+lc+'"></i>'+esc(L?L.name:'')+'</span><span class="tmode'+(fz?(fo?' fx':' fxw'):'')+'" title="'+(fz?(fo?'Mise en page figée ('+fixModeName()+')':'Mise en page figée ('+fixModeName()+') : la partition affichée a d’autres lignes, les calques figés sont masqués'):'Mise en page libre : les annotations suivent la musique quand la mise en page change')+'"><svg viewBox="0 0 24 24">'+(fz?FIXI.lock:FIXI.flow)+'</svg>'+(fz?(fo?'Figée':'Figée · masquée'):'Libre')+'</span>'; }
 var sh=document.getElementById('ssa3sh'); if(sh) sh.innerHTML=SHI[st.shape];
 if(CTL.info) CTL.info.textContent=scanning?'Recalage…':(MAP?'':'Analyse…');
 var s=document.getElementById('ssa3stats'); if(s&&MAP) s.textContent=MAP.ms.length+' mesures sur '+MAP.systems.length+' lignes'+(MAP.stats?' · relevé en '+(MAP.stats.t/1000).toFixed(1)+' s':' · mise en page mémorisée')+' · version '+BUILD; }

/* ---------------- annuler / rétablir ---------------- */
var undoS=[], redoS=[];
function push(){ undoS.push(JSON.stringify({items:store.items,layers:store.layers,active:store.active})); if(undoS.length>80) undoS.shift(); redoS=[]; }
function restoreSnap(s){ var o=JSON.parse(s); store.items=o.items; store.layers=o.layers; store.active=o.active; save(); draw(); }
function snap(){ return JSON.stringify({items:store.items,layers:store.layers,active:store.active}); }
function doUndo(){ if(!undoS.length) return; redoS.push(snap()); restoreSnap(undoS.pop()); }
function doRedo(){ if(!redoS.length) return; undoS.push(snap()); restoreSnap(redoS.pop()); }

/* ---------------- suivi du défilement et des changements de mise en page ---------------- */
var lastSig='', lastSL=-1, lastST=-1, sigT=null, pending=false;
function relayout(force){
 var s=sig(); if(scanning){ pending=true; return; }
 if(!force&&maps[s]){ MAP=maps[s]; KV=MAP.KV||1; KH=MAP.KH||1; draw(); return; }
 if(!force&&mcache[s]){ var M=unpack(mcache[s],s); busy(true);
  verify(M).then(function(ok){ busy(false); if(sig()!==s){ relayout(); return; }
   if(ok){ maps[s]=M; MAP=M; draw(); } else { delete mcache[s]; saveMaps(); doScan(s); } }); return; }
 doScan(s); }
function doScan(s){ MAP=null; draw(); scan().then(function(M){ if(M&&M.sig===sig()){ MAP=M; } draw(); if(pending){ pending=false; if(sig()!==s) relayout(); } }); }
function place(){
 box.style.left=cv.offsetLeft+'px'; box.style.top=cv.offsetTop+'px'; box.style.width=cv.offsetWidth+'px'; box.style.height=cv.offsetHeight+'px';
 var isl=iSL(), ist=iST(); if(isl!==lastSL||ist!==lastST){ lastSL=isl; lastST=ist; g.setAttribute('transform','translate('+(-lastSL)+' '+(-lastST)+')'); }
 if(scanning) return;
 var s=sig();
 if(s!==lastSig){ lastSig=s; clearTimeout(sigT);
  if(maps[s]){ MAP=maps[s]; KV=MAP.KV||1; KH=MAP.KH||1; draw(); }
  else { if(MAP&&MAP.sig!==s){ MAP=null; draw(); } sigT=setTimeout(function(){ if(sig()===s&&!scanning) relayout(); },400); } } }

/* ---------------- saisie (façon forScore) ----------------
   Mode lecture : la partition réagit normalement ; le stylet démarre l'annotation (annotation instantanée),
   l'appui long du doigt aussi. Mode annotation : un doigt (ou stylet, souris) dessine, deux doigts font
   une loupe (agrandissement visuel : Soundslice ne recalcule pas sa mise en page), double-tap = taille normale. */
var nl=cv.parentElement; // .notationland : image, cadre de mesure, tête de lecture et notre calque
var Z={s:1,x:0,y:0};
function setZ(s,x,y){ var W=nl.offsetWidth, H=nl.offsetHeight; s=Math.max(1,Math.min(6,s));
 x=Math.min(0,Math.max(W-s*W,x)); y=Math.min(0,Math.max(H-s*H,y)); if(s<1.001){ s=1; x=0; y=0; }
 Z={s:s,x:x,y:y}; nl.style.transformOrigin='0 0'; nl.style.transform=s===1?'':'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+s.toFixed(4)+')'; }
function origin(){ var r=nl.getBoundingClientRect(); return [r.left-Z.x, r.top-Z.y]; }
function zoomAt(cx,cy,s){ var O=origin(), qx=(cx-O[0]-Z.x)/Z.s, qy=(cy-O[1]-Z.y)/Z.s; setZ(s,cx-O[0]-s*qx,cy-O[1]-s*qy); }
function animZ(s,x,y){ var a=Object.assign({},Z), t0=performance.now();
 (function f(){ var k=Math.min(1,(performance.now()-t0)/180), e=k*(2-k); setZ(a.s+(s-a.s)*e,a.x+(x-a.x)*e,a.y+(y-a.y)*e); if(k<1) requestAnimationFrame(f); })(); }

var cur=null, P={}, gest=null, pan=null, pend=null, mine={}, lp=null, lastTap=null;
function pt(e){ var r=box.getBoundingClientRect(); return [(e.clientX-r.left)/Z.s+iSL(), (e.clientY-r.top)/Z.s+iST()]; }
function hit(p){ var best=null, bd=1e9;
 Object.keys(geo).forEach(function(id){ var G=geo[id], rad=Math.max(10/Z.s,G.r||0);
  G.pts.forEach(function(q){ var d=Math.hypot(q[0]-p[0],q[1]-p[1]); if(d<rad&&d<bd){ bd=d; best=id; } }); });
 return best; }
function dens(P,step){ var out=[]; for(var i=0;i<P.length;i++){ if(i){ var a=P[i-1], b=P[i], d=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.floor(d/step); for(var k=1;k<n;k++) out.push([a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]); } out.push(P[i]); } return out; }
// gomme : symboles et textes disparaissent en entier ; les traits ne perdent que la partie touchée (comme forScore)
function eraseAt(p){ var rad=(cur&&cur.r||10)/Z.s, changed=false, rep={};
 Object.keys(geo).forEach(function(id){ var G=geo[id];
  if(!G.stroke){ var rr=Math.max(rad,G.r||0); if(G.pts.some(function(q){ return Math.hypot(q[0]-p[0],q[1]-p[1])<rr; })) rep[id]=[]; return; }
  // gomme « Entier » : tout le trait touché disparaît
  if(st.erW){ if(G.segs.some(function(S){ return dens(S,Math.max(0.5,rad/3)).some(function(q){ return Math.hypot(q[0]-p[0],q[1]-p[1])<rad; }); })) rep[id]=[]; return; }
  var hitOne=false, pieces=[];
  G.segs.forEach(function(S){ var D=dens(S,Math.max(0.5,rad/3)), cur2=[];
   D.forEach(function(q){ if(Math.hypot(q[0]-p[0],q[1]-p[1])<rad){ hitOne=true; if(cur2.length) pieces.push(cur2); cur2=[]; } else cur2.push(q); });
   if(cur2.length) pieces.push(cur2); });
  if(hitOne) rep[id]=pieces; });
 var ids=Object.keys(rep); if(!ids.length) return;
 if(!cur.erased){ push(); cur.erased=1; }
 var out=[]; store.items.forEach(function(it){ if(!rep[it.id]){ out.push(it); return; }
  rep[it.id].forEach(function(P){ if(P.length<2) return; var L=0; for(var i=1;i<P.length;i++) L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); if(L<rad*0.6) return;
   var n={id:uid(),t:it.t,layer:it.layer,type:'stroke',c:it.c,w:it.w}; if(it.hl) n.hl=1; if(it.op!=null) n.op=it.op; if(classify(simplify(P),n)) out.push(n); }); });
 store.items=out; save(); draw(); }
var ERAD=[7,13,22]; function erR(){ var v=st.erS; return v==null?13:(v<=2&&v===Math.round(v)?ERAD[v]:v); } // rayon de la gomme à l'écran (px), selon la taille choisie
var ringEl=document.createElement('div'); ringEl.id='ssa3ring'; document.body.appendChild(ringEl);
function ring(e,off){ if(off||!e){ ringEl.style.display='none'; return; } var r=(cur&&cur.r)||erR(); ringEl.style.width=ringEl.style.height=(2*r)+'px'; ringEl.style.left=(e.clientX-r)+'px'; ringEl.style.top=(e.clientY-r)+'px'; ringEl.style.display='block'; }
var txtEd=null;
function openText(a,item){ if(txtEd){ if(txtEd.inp.value.trim()||txtEd.edit) commitText(); else closeText(); }
 if(item){ a=item.pg?{pg:item.pg}:{at:item.at}; }
 var q=placePoint(a); if(!q) return; var c=item?item.c:inkColor(), size=item?item.size:SIZES.text[st.textS], fs=size*q[2], sp=q[2];
 var mk=document.createElementNS(NS,'g'); mk.setAttribute('pointer-events','none');
 mk.innerHTML='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+sp+'" fill="'+c+'" fill-opacity=".3" stroke="'+c+'" stroke-width="1.5"><animate attributeName="r" values="'+(sp*0.5)+';'+(sp*2.2)+';'+(sp*0.5)+'" dur="1.1s" repeatCount="indefinite"/><animate attributeName="fill-opacity" values=".4;.05;.4" dur="1.1s" repeatCount="indefinite"/></circle>'+
  '<line x1="'+q[0].toFixed(1)+'" y1="'+(q[1]-fs*0.9).toFixed(1)+'" x2="'+q[0].toFixed(1)+'" y2="'+(q[1]+fs*0.2).toFixed(1)+'" stroke="'+c+'" stroke-width="1.5"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></line>'+
  '<text x="'+q[0].toFixed(1)+'" y="'+q[1].toFixed(1)+'" font-size="'+fs.toFixed(1)+'" fill="'+c+'" font-family="system-ui,-apple-system,sans-serif" font-weight="700"></text>';
 g.appendChild(mk);
 var P=pops.text, CL=[];
 // couleurs proposées : celles des stylos de la palette (sans les surligneurs), plus la couleur du texte si elle n'y est pas
 st.presets.forEach(function(q){ if(!q.hl&&CL.indexOf(q.c)<0) CL.push(q.c); }); var near=function(a,b){ var A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16); return Math.abs((A>>16)-(B>>16))+Math.abs((A>>8&255)-(B>>8&255))+Math.abs((A&255)-(B&255))<60; };
 COLORS.forEach(function(k){ if(CL.length<5&&k[1]!=='#ffd400'&&!CL.some(function(x){ return near(x,k[1]); })) CL.push(k[1]); }); if(CL.indexOf(c)<0) CL.unshift(c);
 // barre de saisie posée au-dessus du clavier, comme dans Notability : texte, ✕ ✓ (mêmes couleurs que la barre), puis la mise en forme
 P.innerHTML='<input type="text" class="tin" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" aria-label="Texte">'+
  '<div class="tbar"><div class="tfmt"><span class="tprev"></span><span class="tsz"><button data-a="sm" title="Plus petit">−</button><b class="tszv"></b><button data-a="sp" title="Plus grand">+</button></span><span class="tsep"></span><button data-a="b" class="tb" title="Gras"><b>B</b></button><button data-a="i" class="tb" title="Italique"><i>I</i></button><button data-a="u" class="tb" title="Souligné"><u>U</u></button><span class="tsep"></span><span class="tbr"></span>'+'<span class="tcs"></span>'+
  '</div><div class="tact"><span class="tsep2"></span>'+(item?'<button data-a="del" class="tdel" title="Supprimer ce texte"><svg class="i" viewBox="0 0 24 24">'+I.clear+'</svg></button>':'')+'<button data-a="x" class="tko" title="Annuler"><svg class="i" viewBox="0 0 24 24">'+I.close+'</svg></button><button data-a="ok" class="tok" title="Poser le texte"><svg class="i" viewBox="0 0 24 24">'+I.ok+'</svg></button></div></div>';
 var inp=P.querySelector('input'); txtEd={a:a,c:c,size:size,mk:mk,inp:inp,q:q,edit:item&&item.id,b:item?item.b!==false:true,i:!!(item&&item.i),u:!!(item&&item.u)}; if(item){ inp.value=item.text; mk.querySelector('text').textContent=item.text; draw(); }
 var T=mk.querySelector('text'), caret=function(){ var l=mk.querySelector('line'), w=T.getComputedTextLength?T.getComputedTextLength():0; l.setAttribute('x1',(q[0]+w+1).toFixed(1)); l.setAttribute('x2',(q[0]+w+1).toFixed(1)); };
 var fmt=function(){ var E=txtEd; T.setAttribute('font-size',(E.size*sp).toFixed(1)); T.setAttribute('fill',E.c); T.setAttribute('font-weight',E.b?700:400); T.setAttribute('font-style',E.i?'italic':'normal'); T.setAttribute('text-decoration',E.u?'underline':'none');
  P.querySelector('.tszv').textContent=Math.round(E.size*10); [['b','b'],['i','i'],['u','u']].forEach(function(k){ P.querySelector('[data-a="'+k[0]+'"]').classList.toggle('on',!!E[k[1]]); });
  [].forEach.call(P.querySelectorAll('.tc'),function(x){ x.classList.toggle('on',x.dataset.c===E.c); }); caret(); };
 // couleurs du texte = les stylos de la palette, avec les mêmes gestes : appui long puis glisser = ordre ; 2e toucher = réglage du stylo ; + = nouveau stylo
 var renderTC=function(){ var box=P.querySelector('.tcs'); if(!box) return; var E=txtEd; if(E.pid){ var pp=st.presets.filter(function(q){ return q.id===E.pid; })[0]; if(pp) E.c=pp.c; }
  box.innerHTML=st.presets.map(function(q){ return '<button data-c="'+q.c+'" data-id="'+q.id+'" class="tc pre" title="Couleur (appui long : changer l’ordre ; toucher à nouveau : régler)">'+presetSVG(q)+'</button>'; }).join('')+
   '<button class="tc tcadd" data-a="cadd" title="Nouveau stylo"><svg class="i" viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button>';
  if(!box.__dnd){ box.__dnd=1; presetDnD(box); } fmt(); };
 txtEd.rc=renderTC;

 inp.addEventListener('input',function(){ T.textContent=inp.value; P.querySelector('.tprev').textContent=inp.value||'…'; caret(); });
 inp.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.key==='Enter'){ e.preventDefault(); commitText(); } else if(e.key==='Escape'){ e.preventDefault(); closeText(); } });
 // les boutons de mise en forme ne doivent pas fermer le clavier
 P.onpointerdown=function(e){ if(e.target.closest('button')) e.preventDefault(); };
 P.onmousedown=function(e){ if(e.target.closest('button')) e.preventDefault(); };
 // iOS : la fin du toucher sur un bouton retirerait le focus du texte (le clavier se replierait) ; on l'empêche et on déclenche l'action nous-mêmes
 P.ontouchend=function(e){ if(!e.target.closest('button')) return; e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); };

 P.onclick=function(e){ var b=e.target.closest('button'); if(!b){ try{ inp.focus(); }catch(_){} return; } var A=b.dataset.a, E=txtEd;
  var bx=P.querySelector('.tcs'); if(bx&&bx.__dragged&&Date.now()-bx.__dragged<400) return;
  if(A==='cadd'){ var np=Object.assign({},curPreset(),{id:'p'+Date.now().toString(36)}); np.hl=false; st.presets.splice(st.presets.indexOf(curPreset())+1,0,np); st.preset=np.id; savePrefs(); renderStrip(); E.pid=np.id; renderTC(); renderPreset(); openPop(pops.preset,P.querySelector('[data-id="'+np.id+'"]')||b); return; }
  if(b.dataset.id){ if(E.pid===b.dataset.id&&E.c===b.dataset.c){ st.preset=b.dataset.id; renderPreset(); if(pops.preset.classList.contains('on')) closePops(); else openPop(pops.preset,b); return; }
   E.pid=b.dataset.id; E.c=b.dataset.c; fmt(); try{ inp.focus(); }catch(_){} return; }
  if(A==='sm'||A==='sp'){ E.size=Math.max(1,Math.min(6,Math.round((E.size+(A==='sp'?0.2:-0.2))*10)/10)); fmt(); try{ inp.focus(); }catch(_){} return; }
  if(A==='b'||A==='i'||A==='u'){ E[A]=!E[A]; fmt(); try{ inp.focus(); }catch(_){} return; }
  if(A==='ok') commitText(); else if(A==='del'){ inp.value=''; commitText(); } else closeText(); };
 var pm=st.presets.filter(function(q){ return q.c===c; })[0]; if(pm) txtEd.pid=pm.id; renderTC(); P.style.left='0'; P.style.transform='none'; P.classList.add('on'); placeText();
 try{ inp.focus(); }catch(e){} setTimeout(function(){ if(txtEd&&txtEd.inp===inp){ inp.focus(); placeText(); } },80); setTimeout(placeText,450); } // focus immédiat : iOS n'ouvre le clavier que pendant le geste
// la barre de saisie se pose juste au-dessus du clavier virtuel (ou au-dessus de la palette s'il n'y a pas de clavier)
// hauteur d'écran hors saisie, pour reconnaître le clavier virtuel
var maxIH=innerHeight; window.addEventListener('resize',function(){ if(!txtEd) maxIH=innerHeight; });
function placeText(){ var P=pops.text; if(!txtEd||!P.classList.contains('on')) return; var vv=window.visualViewport, bot=vv?vv.offsetTop+vv.height:innerHeight;
 // clavier virtuel ouvert : la palette d'annotation se cache le temps de la saisie (une seule barre visible, celle du texte)
 // clavier ouvert ? on compare à la hauteur d'écran d'avant la saisie (l'iPad rétrécit parfois toute la page quand le clavier sort)
 var kb=!!vv&&document.activeElement===txtEd.inp&&(vv.height<maxIH-120||innerHeight<maxIH-120);
 // pendant la saisie, la barre d'annotation se cache : la barre de texte prend sa place (iPad, iPhone et Mac)
 document.documentElement.classList.toggle('ssa3typing',true);
 var L=0, Rr=0;
 P.style.setProperty('left',L+'px','important'); P.style.setProperty('right',Rr+'px','important');
 // toujours juste au-dessus du lecteur Soundslice quand il est visible (il remonte au-dessus du clavier sur iPad)
 // clavier ouvert : iOS fait glisser la page vers le haut ; la barre, elle, reste collée au clavier
 var sb=sc.getBoundingClientRect().bottom; if(!kb&&sb>0&&sb<bot) bot=sb;
 
 P.style.top=Math.max(0,bot-P.offsetHeight)+'px'; P.style.bottom='auto';
 // le point d'écriture caché par le clavier ou la barre : la partition remonte pour le montrer
 var E=txtEd; if(E.q){ var y=zwScr(E.q[0],E.q[1])[1], lim=bot-P.offsetHeight-24, top=Math.max(0,sc.getBoundingClientRect().top)+E.size*E.q[2]*Z.s+8;
  // bas du morceau : un espace vide est ajouté sous la partition le temps de la saisie ; seule la partition remonte, la page et les barres ne bougent pas
  if(y>lim&&!E.pad){ var pd=document.createElement('div'), pos=getComputedStyle(sc).position!=='static'; pd.className='ssa3pad'; pd.style.cssText=(pos?'position:absolute;left:0;top:'+sc.scrollHeight+'px;':'')+'width:1px;height:'+innerHeight+'px;pointer-events:none;visibility:hidden'; sc.appendChild(pd); E.pad=pd; }
  if(y>lim){ sc.scrollTop+=(y-Math.max(top,lim-40))/(KV*Z.s||1); y=zwScr(E.q[0],E.q[1])[1]; }
  // si la partition ne peut vraiment pas remonter : on montre le texte tapé dans la barre
  P.classList.toggle('hid',y>lim+4); } }
if(window.visualViewport){ visualViewport.addEventListener('resize',placeText); visualViewport.addEventListener('scroll',placeText); }
function commitText(){ if(!txtEd) return; var t=txtEd.inp.value.trim(), ed=txtEd.edit;
 var E=txtEd, sty=function(o){ o.size=E.size; o.c=E.c; if(E.b) delete o.b; else o.b=false; if(E.i) o.i=1; else delete o.i; if(E.u) o.u=1; else delete o.u; return o; };
 if(ed){ var it0=store.items.filter(function(i){ return i.id===ed; })[0]; if(it0){ push(); if(t){ it0.text=t; sty(it0); } else store.items=store.items.filter(function(i){ return i.id!==ed; }); save(); } }
 else if(t){ push(); var dn=TXTDYN[t.toLowerCase().replace(/\s+/g,'')];
  if(dn) store.items.push(Object.assign({id:uid(),t:Date.now(),layer:store.active,type:'stamp',g:String.fromCodePoint(dn),k:'m',size:2.8,c:txtEd.c},txtEd.a));
  else store.items.push(sty(Object.assign({id:uid(),t:Date.now(),layer:store.active,type:'text',text:t},txtEd.a))); save(); } closeText(); draw(); }
// une nuance tapée ou écrite avec Scribble dans l'outil Texte devient le vrai signe
var TXTDYN={ppp:0xE52A,pp:0xE52B,p:0xE520,mp:0xE52C,mf:0xE52D,f:0xE522,ff:0xE52F,fff:0xE530,fp:0xE534,sf:0xE536,sfz:0xE539,sfp:0xE537,fz:0xE535,rfz:0xE53C};
function closeText(){ document.documentElement.classList.remove('ssa3typing'); if(txtEd&&txtEd.pan&&window.scrollY) setTimeout(function(){ window.scrollTo(0,0); },250); if(!txtEd) return; var ed=txtEd.edit; if(txtEd.pad&&txtEd.pad.parentNode) txtEd.pad.parentNode.removeChild(txtEd.pad); if(txtEd.mk.parentNode) txtEd.mk.parentNode.removeChild(txtEd.mk); pops.text.classList.remove('on'); try{ txtEd.inp.blur(); }catch(e){} txtEd=null; if(ed) draw(); }
// ---- loupe de placement des tampons (façon Piascore, en plus simple) ----
var LP={on:false,el:null,cv:null,tg:null};
function lpD(){ return st.lpD||140; } function lpM(){ return st.lpM||2; } function lpG(){ return st.lpG!=null?st.lpG:45; }
function loupeOn(x,y){ try{ loupeOn0(x,y); }catch(err){ LP.on=false; if(LP.el) LP.el.style.display='none'; } }
function loupeOn0(x,y){ if(!LP.el){ LP.el=document.createElement('div'); LP.el.id='ssa3loupe';
  LP.el.innerHTML='<canvas></canvas><svg xmlns="http://www.w3.org/2000/svg"><g><use href="#ssa3g"/></g></svg><i class="lx"></i><i class="ly"></i>'; document.body.appendChild(LP.el);
  LP.cv=LP.el.querySelector('canvas'); LP.tg=LP.el.querySelector('svg g'); }
 var D=lpD(), dpr=window.devicePixelRatio||1; LP.cv.width=Math.round(D*dpr); LP.cv.height=Math.round(D*dpr);
 [LP.el,LP.cv,LP.el.querySelector('svg')].forEach(function(el){ el.style.width=D+'px'; el.style.height=D+'px'; });
 var c=D/2, h=Math.round(D*0.08); LP.el.querySelector('.lx').style.cssText='left:'+(c-h)+'px;top:'+(c-0.5)+'px;width:'+(2*h)+'px;height:1px'; LP.el.querySelector('.ly').style.cssText='left:'+(c-0.5)+'px;top:'+(c-h)+'px;width:1px;height:'+(2*h)+'px';
 LP.el.style.display='block'; LP.on=true; loupeAt(x,y); }
function loupeOff(){ if(LP.el) LP.el.style.display='none'; LP.on=false; }
function loupeAt(x,y){ try{ loupeAt0(x,y); }catch(err){} }
function loupeAt0(x,y){ if(!LP.on) return; var D=lpD(), R2=D/2, M=lpM(), G=lpG(), dpr=window.devicePixelRatio||1;
 // juste au-dessus du doigt (à la distance réglée) ; près du haut de l'écran, à côté
 var lx=x, ly=y-R2-G; if(ly-R2<6){ ly=y; lx=x+(x<innerWidth/2?1:-1)*(R2+G+20); }
 LP.el.style.left=(lx-R2)+'px'; LP.el.style.top=(ly-R2)+'px';
 var ctx=LP.cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle='#fff'; ctx.fillRect(0,0,D,D);
 // gravure de Soundslice : on recopie la zone visée de ses images, agrandie
 var sx0=x-R2/M, sy0=y-R2/M, sw=D/M;
 [].forEach.call(cv.parentElement.querySelectorAll('canvas'),function(c){ if(!c.width||!c.offsetWidth) return; var r=c.getBoundingClientRect(); if(!r.width||!r.height) return;
  var ix0=Math.max(sx0,r.left), iy0=Math.max(sy0,r.top), ix1=Math.min(sx0+sw,r.right), iy1=Math.min(sy0+sw,r.bottom); if(ix1<=ix0||iy1<=iy0) return;
  var kx=c.width/r.width, ky=c.height/r.height;
  try{ ctx.drawImage(c,(ix0-r.left)*kx,(iy0-r.top)*ky,(ix1-ix0)*kx,(iy1-iy0)*ky,(ix0-sx0)*M,(iy0-sy0)*M,(ix1-ix0)*M,(iy1-iy0)*M); }catch(_){} });
 // nos annotations (dont le tampon qui bouge) : le calque SVG réutilisé tel quel, agrandi autour du même point
 var br=box.getBoundingClientRect(), k=(box.offsetWidth?br.width/box.offsetWidth:1)*M;
 LP.tg.setAttribute('transform','translate('+(R2+(br.left-x)*M).toFixed(1)+' '+(R2+(br.top-y)*M).toFixed(1)+') scale('+k.toFixed(4)+')'); }
function placeAt(x,y){ var F=firstSys(); if(F&&y<F.top-2.5*F.sp&&!zwSys(y)) return {pg:[r3((x-centerX())/F.sp), r3((y-F.top)/F.sp)]}; var Y=sysAt(y); return Y?{at:anchor(x,y,Y)}:null; }
// calque actif invisible : ce qu'on ajouterait n'apparaîtrait pas
function layerReady(p){ var L=layerById(store.active); if(!L) return true;
 if((st.tool==='stamp'||st.tool==='text')&&hitObj(p)) return true;
 if(!L.visible){ L.visible=true; save(); draw(); renderLayers(); syncBar(); toast('Le calque « '+L.name+' » était masqué : il est de nouveau affiché.',2500); return true; }
 if(L.fix&&!fixOk()){ var free=store.layers.filter(function(l){ return !l.fix; })[0];
  var A=[['Rétablir sa mise en page',function(){ restoreFix(); }]];
  if(free) A.push(['Utiliser « '+free.name+' »',function(){ store.active=free.id; free.visible=true; save(); draw(); renderLayers(); syncBar(); toast('Calque actif : « '+free.name+' ».',1800); }]);
  A.push(['Annuler',null]);
  actToast('Le calque actif « '+L.name+' » est figé et masqué : la mise en page a changé, ce que vous ajoutez n’apparaîtrait pas.',A,10000); return false; }
 return true; }
function cancelCur(){ loupeOff(); if(cur&&cur.fresh&&cur.objmv){ var fid=cur.objmv; store.items=store.items.filter(function(i){ return i.id!==fid; }); if(undoS.length) undoS.pop(); save(); } if(cur&&cur.ht) clearTimeout(cur.ht); if(cur&&cur.lp) clearTimeout(cur.lp); var gm=cur&&cur.gm; if(cur&&cur.el&&cur.el.parentNode) cur.el.parentNode.removeChild(cur.el); cur=null; if(gm) draw(); }

function simplify(P){ if(P.length<3) return P; var out=[P[0]]; for(var i=1;i<P.length-1;i++){ var l=out[out.length-1]; if(Math.hypot(P[i][0]-l[0],P[i][1]-l[1])>=1.5/Z.s) out.push(P[i]); } out.push(P[P.length-1]); return out; }

// loupe à deux doigts
function two(){ var ids=Object.keys(P); return ids.length>=2?[P[ids[0]],P[ids[1]]]:null; }
function startGest(){ var t=two(); if(!t) return; var O=origin(); stopInertia();
 gest={t0:Date.now(),mv:0,n:2,s0:Z.s,x0:Z.x,y0:Z.y,c0:[(t[0][0]+t[1][0])/2,(t[0][1]+t[1][1])/2],d0:Math.max(20,Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1])),O:O,st0:sc.scrollTop,sl0:sc.scrollLeft,mode:null,hist:[]}; }
// deux doigts : on décide d'abord s'il s'agit de faire défiler ou de pincer, puis on s'y tient
// (un léger écart des doigts pendant le défilement ne zoome plus)
function doGest(){ var t=two(); if(!t||!gest) return; var c=[(t[0][0]+t[1][0])/2,(t[0][1]+t[1][1])/2], d=Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1]);
 var cm=Math.hypot(c[0]-gest.c0[0],c[1]-gest.c0[1]), r=d/gest.d0;
 gest.mv=Math.max(gest.mv,cm,Math.abs(d-gest.d0));
 if(!gest.mode){ if(Math.abs(r-1)>0.18&&Math.abs(d-gest.d0)>Math.max(24,cm*1.2)) gest.mode='zoom'; else if(cm>10) gest.mode='pan'; else return;
  if(gest.mode==='zoom'){ gest.c0=c; gest.d0=Math.max(20,d); gest.s0=Z.s; gest.x0=Z.x; gest.y0=Z.y; return; } }
 if(gest.mode==='pan'){ var now=performance.now(); gest.hist.push([now,c[0],c[1]]); while(gest.hist.length>6||(gest.hist.length>2&&now-gest.hist[0][0]>100)) gest.hist.shift();
  gest.tc=c; if(!gest.raf) gest.raf=requestAnimationFrame(gestFrame); return; }
 var s=Math.max(1,Math.min(6,gest.s0*d/gest.d0)), qx=(gest.c0[0]-gest.O[0]-gest.x0)/gest.s0, qy=(gest.c0[1]-gest.O[1]-gest.y0)/gest.s0;
 setZ(s,c[0]-gest.O[0]-s*qx,c[1]-gest.O[1]-s*qy); }
// défilement appliqué une fois par image, pour rester fluide
function gestFrame(){ var G=gest; if(!G) return; G.raf=0; var c=G.tc; if(!c) return; var dx=c[0]-G.c0[0], dy=c[1]-G.c0[1];
 if(G.s0>1) setZ(G.s0,G.x0+dx,G.y0+dy); else { sc.scrollTop=G.st0-dy/KV; sc.scrollLeft=G.sl0-dx/KH; } }
var INR=null;
function stopInertia(){ if(INR){ cancelAnimationFrame(INR.raf); INR=null; } }
// au lâcher, la partition continue sur sa lancée puis ralentit, comme le défilement d'iOS
function startInertia(vx,vy){ stopInertia(); if(Math.hypot(vx,vy)<0.15) return; var last=performance.now(); INR={vx:vx,vy:vy,raf:0};
 var f=function(){ if(!INR) return; var now=performance.now(), dt=Math.min(40,now-last); last=now; var k=Math.pow(0.995,dt);
  INR.vx*=k; INR.vy*=k; var dx=INR.vx*dt, dy=INR.vy*dt;
  if(Z.s>1) setZ(Z.s,Z.x+dx,Z.y+dy); else { var t0=sc.scrollTop, l0=sc.scrollLeft; sc.scrollTop-=dy/KV; sc.scrollLeft-=dx/KH; if(sc.scrollTop===t0) INR.vy=0; if(sc.scrollLeft===l0) INR.vx=0; }
  if(Math.hypot(INR.vx,INR.vy)<0.02){ INR=null; return; } INR.raf=requestAnimationFrame(f); };
 INR.raf=requestAnimationFrame(f); }
function endGest(){ var G=gest; gest=null; if(G&&G.raf){ cancelAnimationFrame(G.raf); }
 if(G&&G.mode==='pan'&&G.tc){ var dx=G.tc[0]-G.c0[0], dy=G.tc[1]-G.c0[1]; if(G.s0>1) setZ(G.s0,G.x0+dx,G.y0+dy); else { sc.scrollTop=G.st0-dy/KV; sc.scrollLeft=G.sl0-dx/KH; }
  var H=G.hist; if(H.length>=2&&performance.now()-H[H.length-1][0]<80){ var a=H[0], b=H[H.length-1], dt=Math.max(8,b[0]-a[0]); startInertia((b[1]-a[1])/dt,(b[2]-a[2])/dt); } }
 if(Z.s<1.08) animZ(1,0,0); }
function doPan(e){ var dx=e.clientX-pan.x, dy=e.clientY-pan.y; pan.x=e.clientX; pan.y=e.clientY;
 if(Z.s>1) setZ(Z.s,Z.x+dx,Z.y+dy); else { sc.scrollTop-=dy/KV; sc.scrollLeft-=dx/KH; } }
function tapAt(x,y){ var n=Date.now();
 if(lastTap&&n-lastTap.t<350&&Math.hypot(x-lastTap.x,y-lastTap.y)<40){ lastTap=null; if(Z.s>1) animZ(1,0,0); else { var O=origin(); var s=2.5, qx=x-O[0], qy=y-O[1]; animZ(s,x-O[0]-s*qx,y-O[1]-s*qy); } return; }
 lastTap={t:n,x:x,y:y}; }

function ours(e){ var t=e.target; return !!(t&&t.closest&&t.closest('#ssa3,#ssa3mini,.ssa3pop,.ssa3ruler,#ssa3zw,#ssa3zwf')); }
function onScore(e){ return e.isTrusted&&!api.dead&&!st.hidden&&nl.contains(e.target)&&!ours(e); }
function swallow(e){ if(e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
function autoLater(){ clearTimeout(autoT); if(ZW.on) return; if(st.mode==='ann'&&st.auto) autoT=setTimeout(function(){ if(st.auto&&!cur) exitAnn(true); },3500); }

// ---- sélecteur de couleur façon forScore : Grille / Spectre / Curseurs, pipette, couleurs enregistrées ----
function hsl2hex(h,s,l){ s/=100; l/=100; var a=s*Math.min(l,1-l); function f(n){ var k=(n+h/30)%12, c=l-a*Math.max(-1,Math.min(k-3,9-k,1)); return ('0'+Math.round(c*255).toString(16)).slice(-2); } return '#'+f(0)+f(8)+f(4); }
var GRID=(function(){ var H=[200,215,235,262,290,325,352,12,28,42,54,78], out=[], r, i;
 out.push([0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){ var v=Math.round(255-i*255/11); return '#'+[v,v,v].map(function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); }));
 for(r=0;r<9;r++) out.push(H.map(function(h){ return hsl2hex(h,r<2?100:92,14+r*9); })); return out; })();
pops.color=mkPop('ssa3color');
var CP={cb:null,c:'#000000',tab:'grid',anchor:null};
function colorPick(anchor,cur,cb){ CP.cb=cb; CP.c=cur||'#000000'; CP.anchor=anchor; renderCP(); var P=pops.color; P.classList.add('on');
 var r=anchor.getBoundingClientRect(), w=P.offsetWidth, h=P.offsetHeight, x=r.left+r.width/2-w/2, y=r.bottom+8; if(y+h>innerHeight-4) y=r.top-h-8; if(y<4) y=Math.max(4,(innerHeight-h)/2);
 P.style.left=Math.max(4,Math.min(innerWidth-w-4,x))+'px'; P.style.top=y+'px'; }
function setCP(c,re){ CP.c=c; if(CP.cb) CP.cb(c); var s=pops.color.querySelector('.cpcur'); if(s) s.style.background=c; if(re) renderCP(); else syncCP(); }
function rgbOf(c){ return [1,3,5].map(function(i){ return parseInt(c.substr(i,2),16); }); }
function hexOf(r,g,b){ return '#'+[r,g,b].map(function(v){ return ('0'+Math.max(0,Math.min(255,Math.round(v))).toString(16)).slice(-2); }).join(''); }
function syncCP(){ var P=pops.color, c=CP.c, v=rgbOf(c);
 [].forEach.call(P.querySelectorAll('.cpg button'),function(b){ b.classList.toggle('on',b.dataset.c===c); });
 [].forEach.call(P.querySelectorAll('.cpsl input'),function(s,i){ if(document.activeElement!==s) s.value=v[i]; var a=v.slice(), z=v.slice(); a[i]=0; z[i]=255; s.style.background='linear-gradient(90deg,'+hexOf(a[0],a[1],a[2])+','+hexOf(z[0],z[1],z[2])+')'; var n=s.parentNode.querySelector('.n'); if(n) n.textContent=v[i]; });
 var hx=P.querySelector('.cphex'); if(hx&&document.activeElement!==hx) hx.value=c.slice(1).toUpperCase();
 [].forEach.call(P.querySelectorAll('.cpfav button[data-c]'),function(b){ b.classList.toggle('on',b.dataset.c===c); }); }
function renderCP(){ var P=pops.color, t=CP.tab; P.className='ssa3pop ssa3cp'+(P.classList.contains('on')?' on':'');
 P.innerHTML='<div class="cph"><button data-a="eye" class="cpe" title="Pipette : prendre une couleur sur la partition"><svg viewBox="0 0 24 24"><path d="M14.5 4.5l5 5M17 2.5a2.1 2.1 0 0 1 3 3l-2.5 2.5-3-3zM14.5 5.5l-9 9V18h3.5l9-9"/></svg></button><span>Couleurs</span><button data-a="x" class="x" title="Fermer">✕</button></div>'+
  '<div class="cpseg">'+[['grid','Grille'],['spec','Spectre'],['sl','Curseurs']].map(function(q){ return '<button data-t="'+q[0]+'" class="'+(t===q[0]?'on':'')+'">'+q[1]+'</button>'; }).join('')+'</div>'+
  (t==='grid'?'<div class="cpg">'+GRID.map(function(row){ return row.map(function(c){ return '<button data-c="'+c+'" style="background:'+c+'"></button>'; }).join(''); }).join('')+'</div>':
   t==='spec'?'<canvas class="cps" width="560" height="360"></canvas>':
   '<div class="cpsl">'+['Rouge','Vert','Bleu'].map(function(n){ return '<div class="bl">'+n+'</div><div class="row"><input type="range" min="0" max="255"><span class="n"></span></div>'; }).join('')+'<div class="row cphx"><span class="bl" style="flex:1">Hex #</span><input class="cphex" maxlength="6" spellcheck="false" autocapitalize="characters"></div></div>')+
  '<div class="cpfoot"><span class="cpcur" style="background:'+CP.c+'"></span><div class="cpfav">'+st.favC.map(function(c,i){ return '<button data-c="'+c+'" data-f="'+i+'" style="background:'+c+'"></button>'; }).join('')+'<button data-a="add" class="add" title="Enregistrer la couleur (appui long sur une couleur enregistrée : la retirer)">+</button></div></div>';
 if(t==='spec') drawSpec(); syncCP(); }
function drawSpec(){ var C=pops.color.querySelector('.cps'), x=C.getContext('2d'), W=C.width, H=C.height, g=x.createLinearGradient(0,0,W,0);
 for(var i=0;i<=12;i++) g.addColorStop(i/12,'hsl('+i*30+',100%,50%)'); x.fillStyle=g; x.fillRect(0,0,W,H);
 var v=x.createLinearGradient(0,0,0,H); v.addColorStop(0,'#fff'); v.addColorStop(0.08,'rgba(255,255,255,1)'); v.addColorStop(0.5,'rgba(255,255,255,0)'); v.addColorStop(0.5,'rgba(0,0,0,0)'); v.addColorStop(1,'#000'); x.fillStyle=v; x.fillRect(0,0,W,H); }
pops.color.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var P=pops.color;
 if(P.__lp&&Date.now()-P.__lp<500) return;
 if(b.dataset.t){ CP.tab=b.dataset.t; st.cpTab=CP.tab; savePrefs(); renderCP(); return; }
 if(b.dataset.c){ setCP(b.dataset.c); return; }
 var a=b.dataset.a; if(a==='x'){ P.classList.remove('on'); return; }
 if(a==='add'){ if(st.favC.indexOf(CP.c)<0){ st.favC.push(CP.c); if(st.favC.length>16) st.favC.shift(); savePrefs(); renderCP(); } return; }
 if(a==='eye') eyeDrop(); });
(function(){ var T=null; pops.color.addEventListener('pointerdown',function(e){ var b=e.target.closest('.cpfav button[data-f]'); clearTimeout(T); if(!b) return; T=setTimeout(function(){ st.favC.splice(+b.dataset.f,1); savePrefs(); pops.color.__lp=Date.now(); renderCP(); },600); });
 pops.color.addEventListener('pointerup',function(){ clearTimeout(T); }); pops.color.addEventListener('pointercancel',function(){ clearTimeout(T); });
 pops.color.addEventListener('contextmenu',function(e){ if(e.target.closest('.cpfav')) e.preventDefault(); }); })();
(function(){ var drag=false; function pick(e){ var C=pops.color.querySelector('.cps'); if(!C) return; var r=C.getBoundingClientRect(), x=Math.max(0,Math.min(C.width-1,(e.clientX-r.left)*C.width/r.width)), y=Math.max(0,Math.min(C.height-1,(e.clientY-r.top)*C.height/r.height)), d=C.getContext('2d').getImageData(x|0,y|0,1,1).data; setCP(hexOf(d[0],d[1],d[2])); }
 pops.color.addEventListener('pointerdown',function(e){ if(e.target.classList.contains('cps')){ drag=true; try{ e.target.setPointerCapture(e.pointerId); }catch(_){} pick(e); } });
 pops.color.addEventListener('pointermove',function(e){ if(drag) pick(e); });
 pops.color.addEventListener('pointerup',function(){ drag=false; }); pops.color.addEventListener('pointercancel',function(){ drag=false; }); })();
pops.color.addEventListener('input',function(e){ var t=e.target;
 if(t.classList.contains('cphex')){ var v=t.value.replace(/[^0-9a-f]/gi,''); if(v.length===3) v=v.replace(/./g,'$&$&'); if(v.length===6) setCP('#'+v.toLowerCase()); return; }
 var S=pops.color.querySelectorAll('.cpsl input[type=range]'); if(S.length){ setCP(hexOf(+S[0].value,+S[1].value,+S[2].value)); } });
// pipette : outil du navigateur s'il existe (Chrome, Brave, Edge sur ordinateur) ; sinon toucher une annotation ou la partition
var pickCB=null;
function eyeDrop(){ var P=pops.color, cb=function(c){ P.classList.add('on'); if(c) setCP(c,true); };
 if(window.EyeDropper){ P.classList.remove('on'); new EyeDropper().open().then(function(r){ cb(r.sRGBHex.length===7?r.sRGBHex.toLowerCase():null); },function(){ cb(null); }); return; }
 P.classList.remove('on'); pickCB=cb; if(typeof toast==='function') toast('Touchez une couleur sur la partition'); }
function pickAt(e){ var id=hit(pt(e)), it=id&&store.items.filter(function(i){ return i.id===id; })[0]; if(it&&it.c) return it.c;
 try{ var r=cv.getBoundingClientRect(), d=cv.getContext('2d').getImageData((e.clientX-r.left)*cv.width/r.width|0,(e.clientY-r.top)*cv.height/r.height|0,1,1).data; return d[3]<10?'#ffffff':hexOf(d[0],d[1],d[2]); }catch(_){ return null; } }
// barre au second plan mais rien de Soundslice par-dessus : le toucher la ramène devant, sans dessiner ni agir sur la partition
var eatT=0;
window.addEventListener('pointerdown',function(e){ var x=e.clientX, y=e.clientY;
 [bar,mini].some(function(el){ if(!el.classList.contains('ssa3back')||el.style.display==='none'||!el.offsetWidth) return false; var r=el.getBoundingClientRect(); if(x<r.left||x>r.right||y<r.top||y>r.bottom) return false;
  var top=document.elementFromPoint(x,y); if(!top||!(el.contains(top)||top.closest('.scrollland'))) return false; bar.classList.remove('ssa3back'); mini.classList.remove('ssa3back');
  if(!el.contains(top)){ e.preventDefault(); e.stopImmediatePropagation(); eatT=Date.now()+600; } return true; }); },true);
['touchstart','touchend','mousedown','mouseup','click'].forEach(function(t){ window.addEventListener(t,function(e){ if(Date.now()<eatT&&!ours(e)){ if(e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); } },{capture:true,passive:false}); });
window.addEventListener('pointerdown',function(e){ if(!pickCB||!e.isTrusted||e.target.closest('.ssa3pop,#ssa3')) return; swallow(e); var cb=pickCB; pickCB=null; var c=pickAt(e);
 var stop=function(ev){ swallow(ev); }; window.addEventListener('click',stop,true); window.addEventListener('pointerup',stop,true); setTimeout(function(){ window.removeEventListener('click',stop,true); window.removeEventListener('pointerup',stop,true); },500); cb(c); },true);
window.addEventListener('pointerdown',function(e){
 if(!onScore(e)) return; stopInertia();
 if(st.mode!=='ann'){
  if(e.pointerType==='pen'&&st.instant){ enterAnn(true); }
  else { if(false&&e.pointerType==='touch'&&!lp){ lp={id:e.pointerId,x:e.clientX,y:e.clientY,t:setTimeout(function(){ var id=lp&&lp.id; lp=null; enterAnn(false); if(id!=null) mine[id]='ign'; },600)}; } return; }
 }
 if(st.pinWait&&MAP){ swallow(e); mine[e.pointerId]='ign'; var pw=st.pinWait, pp=pt(e), ids=[], parts=[]; st.pinWait=null;
  pw.forEach(function(id){ var g0=geo[id]; if(!g0) return; ids.push(id); parts.push((g0.segs||[g0.pts])[0]); });
  if(ids.length){ push(); rigid(ids,parts,pp); save(); showPin(ids[0],2500); if(sel.length) openSelPop(); toast('Épinglé : l’annotation suit cette note.',1800); } return; }
 if(PIN&&MAP){ var pi=onPin(pt(e)); if(pi){ swallow(e); clearTimeout(autoT); clearTimeout(pinT); mine[e.pointerId]=1; pinDrag={id:e.pointerId,it:pi,p:pt(e)}; draw(); return; } }
 if(st.auto&&e.pointerType==='touch'){ if(cur){ swallow(e); mine[e.pointerId]='ign'; return; } exitAnn(true); return; } // barre fermée : le doigt valide tout de suite et rend la main à Soundslice (défilement, pincement = vrai zoom de mise en page)
 swallow(e); closePops(); clearTimeout(autoT);
 if(e.pointerType==='pen'){ if(!st.penSess||st.fingerDraw){ st.penSess=true; st.fingerDraw=false; syncBar(); } mine[e.pointerId]=1; cancelCur(); startTool(e); return; } // stylet : la main barrée apparaît et s'active
 if(e.pointerType!=='touch'){ mine[e.pointerId]=1; startTool(e); return; }
 mine[e.pointerId]=1; P[e.pointerId]=[e.clientX,e.clientY]; var n=Object.keys(P).length;
 if(n===2){ if(cur&&cur.id!=null&&P[cur.id]){ if(cur.er){ if(cur.erased&&Date.now()-cur.t0<350&&undoS.length){ restoreSnap(undoS.pop()); } cur=null; ring(null,true); } else cancelCur(); } pend=null; pan=null; startGest(); return; }
 if(n>2){ if(gest) gest.n=Math.max(gest.n,n); return; }
if(st.penSess&&!st.fingerDraw){ pend=null; pan={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now(),m:0}; return; } // stylet seul (main barrée) : un doigt fait défiler, deux doigts zooment
 if(st.tool==='eraser'){ startTool(e); return; } // gomme : un doigt gomme tout de suite (forScore)
 if(MAP&&!scanning){ var p1=pt(e), bx=st.tool==='select'&&sel.length&&selBox();
  if(((st.tool==='stamp'||st.tool==='text')&&hitObj(p1))||(bx&&p1[0]>=bx[0]&&p1[0]<=bx[2]&&p1[1]>=bx[1]&&p1[1]<=bx[3])){ startTool(e); return; } } // toucher un symbole, un texte ou la sélection : on le fait glisser
 // tampon ou forme avec loupe : la loupe apparaît dès que le doigt se pose (deux doigts pour faire défiler)
 if(((st.tool==='stamp'&&st.stLoupe)||(st.tool==='shape'&&st.shLoupe))&&MAP&&!scanning){ startTool(e); return; }
 pend={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now(),ev:e}; // doigt : on attend de savoir si c'est un trait, un tap ou un geste à deux doigts
},true);
window.addEventListener('pointermove',function(e){
 if(!cur&&e.pointerType!=='touch'){ if(st.mode==='ann'&&st.tool==='eraser'&&onScore(e)) ring(e); else if(ringEl.style.display==='block') ring(null,true); } // cercle de gomme au survol (souris, stylet)
 if(lp&&e.pointerId===lp.id&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>8){ clearTimeout(lp.t); lp=null; }
 var m=mine[e.pointerId]; if(!m||!e.isTrusted) return; swallow(e); if(m==='ign') return;
 if(pinDrag&&pinDrag.id===e.pointerId){ pinDrag.p=pt(e); draw(); return; }
 if(P[e.pointerId]) P[e.pointerId]=[e.clientX,e.clientY];
 if(gest){ doGest(); return; }
 if(pan&&pan.id===e.pointerId){ pan.m+=Math.abs(e.clientX-pan.x)+Math.abs(e.clientY-pan.y); doPan(e); return; }
 if(pend&&pend.id===e.pointerId){ var mv=Math.hypot(e.clientX-pend.x,e.clientY-pend.y);
  if(st.tool==='stamp'||st.tool==='text'){ if(mv<10) return; pan={id:e.pointerId,x:pend.x,y:pend.y,t:pend.t,m:99}; pend=null; doPan(e); return; } // symbole, texte : glisser un doigt fait défiler
  if(mv<5&&Date.now()-pend.t<120) return; var ev=pend.ev; pend=null; startTool(ev); }
 if(cur&&cur.id===e.pointerId) moveTool(e);
},true);
function up(e){
 if(lp&&e.pointerId===lp.id){ clearTimeout(lp.t); lp=null; }
 var m=mine[e.pointerId]; if(!m||!e.isTrusted) return; swallow(e); delete mine[e.pointerId];
 var wasTouch=!!P[e.pointerId]; delete P[e.pointerId];
 if(m==='ign') return;
 if(pinDrag&&pinDrag.id===e.pointerId){ var pd=pinDrag; pinDrag=null; if(e.type==='pointerup') pinTo(pd.it,pd.p); showPin(pd.it.id,1500); autoLater(); return; }
 if(gest){ if(Object.keys(P).length<2){ var tp2=gest.mv<12&&Date.now()-gest.t0<350, n3=gest.n>=3; endGest(); if(tp2){ if(n3){ if(redoS.length){ doRedo(); toast('Rétabli',900); } } else if(undoS.length){ doUndo(); toast('Annulé',900); } else toast('Rien à annuler',900); } Object.keys(P).forEach(function(k){ mine[k]='ign'; delete P[k]; }); } return; }
 if(pan&&pan.id===e.pointerId){ if(pan.m<8&&Date.now()-pan.t<300) tapAt(e.clientX,e.clientY); pan=null; return; }
 if(pend&&pend.id===e.pointerId){ var pe=pend.ev; pend=null; if(e.type!=='pointerup') return;
  if(st.tool==='stamp'||st.tool==='text'){ startTool(pe); return; } // posé au moment où le doigt se lève
  // lasso : un toucher au doigt hors de la sélection la fait disparaître
  if(st.tool==='select'&&(sel.length||pasteBtn)){ clearSel(); hidePaste(); draw(); return; }
  tapAt(e.clientX,e.clientY); return; }
 if(cur&&cur.id===e.pointerId){ if(cur.er) ring(null,true); if(e.type==='pointercancel'&&!cur.er) cancelCur(); else endTool(); }
 if(e.pointerType==='pen') autoLater();
 if(txtEd){ var ti=txtEd.inp; setTimeout(function(){ if(txtEd&&txtEd.inp===ti) ti.focus(); },60); }
}
window.addEventListener('pointerup',up,true); window.addEventListener('pointercancel',up,true);
// en mode annotation, Soundslice ne reçoit plus rien sur la partition (sauf nos propres touches de relevé, non « isTrusted »)
['mousedown','mousemove','mouseup','click','dblclick','contextmenu'].forEach(function(t){
 window.addEventListener(t,function(e){ if(st.mode==='ann'&&onScore(e)) swallow(e); },true); });
['touchstart','touchmove','touchend'].forEach(function(t){
 window.addEventListener(t,function(e){ if(!onScore(e)) return;
  var sty=e.touches&&e.touches[0]&&e.touches[0].touchType==='stylus'||e.changedTouches&&e.changedTouches[0]&&e.changedTouches[0].touchType==='stylus';
  if(st.mode==='ann'||(sty&&st.instant)) swallow(e); },{capture:true,passive:false}); });
['gesturestart','gesturechange','gestureend'].forEach(function(t){
 window.addEventListener(t,function(e){ if(st.mode==='ann'&&onScore(e)) swallow(e); },{capture:true,passive:false}); });
// ordinateur : pincer sur le pavé tactile (ou Ctrl + molette) = loupe
window.addEventListener('wheel',function(e){ if(st.mode==='ann'&&st.auto&&!cur&&onScore(e)){ exitAnn(true); return; } if(st.mode!=='ann'||!onScore(e)||!e.ctrlKey) return; swallow(e); zoomAt(e.clientX,e.clientY,Z.s*Math.exp(-e.deltaY*0.01)); },{capture:true,passive:false});
document.addEventListener('pointerdown',function(e){ if(ours(e)&&e.target.closest('#ssa3')){ st.auto=false; clearTimeout(autoT); } },true);
document.addEventListener('keydown',function(e){ if(!api||api.dead||st.hidden) return; var t=e.target; if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
 var k=e.key.toLowerCase();
 if(st.mode==='ann'&&(e.metaKey||e.ctrlKey)&&k==='z'){ e.preventDefault(); e.stopPropagation(); if(e.shiftKey) doRedo(); else doUndo(); return; }
 if(e.metaKey||e.ctrlKey||e.altKey) return;
 var map={e:'eraser',t:'text',y:'stamp',f:'shape',l:'select'};
 if(map[k]){ setTool(map[k]); if(map[k]==='stamp') openStampPanel(); if(map[k]==='shape') openShapePanel(); e.stopPropagation(); }
 else if(k==='p'||k==='s'){ var hlw=k==='s', pp=st.presets.filter(function(q){ return !!q.hl===hlw; }); if(pp.length){ var cp=curPreset(); st.preset=(!!cp.hl===hlw?cp:pp[0]).id; } setTool('draw'); e.stopPropagation(); }
 else if(k==='r'){ toggleRuler(); e.stopPropagation(); }
 else if(k==='a'&&st.mode==='ann'){ st.anch=!st.anch; draw(); e.stopPropagation(); }
 else if((k==='escape'||k==='m')&&st.mode==='ann'){ exitAnn(true); e.stopPropagation(); }
 else if(k==='0'&&st.mode==='ann'){ animZ(1,0,0); e.stopPropagation(); } },true);

var BUILD='__BUILD__';
var api={dead:false, version:3, build:BUILD, map:function(){ return MAP; }, scan:function(){ return scan(); }, store:function(){ return store; }, sig:sig,
 relayout:relayout, zoomAt:function(x,y,k){ zoomAt(x,y,k); return Z; }, mode:function(){ return st.mode; }, rsnap:function(x,y){ return [rulerSnap(x,y),RU,st.ruler,rulerEl.style.display]; }, stavesIn:stavesIn, probe:probe, trace:function(){ return TRACE; }, errors:function(){ return ERR; },
 toggle:function(){ if(!st.hidden){ exitAnn(true); st.hidden=true; mini.style.display='none'; box.style.display='none'; closePops(); showRuler(); } else { st.hidden=false; box.style.display=st.visible?'':'none'; mini.style.display='flex'; } }};
window.__ssAnn3=api;
if(['draw','eraser','text','stamp','shape','select'].indexOf(st.tool)<0) st.tool='draw';
if(!SHI[st.shape]||st.shape==='slur') st.shape='slurU';
buildBar(); if(compactMQ.addEventListener) compactMQ.addEventListener('change',function(){ buildBar(); }); window.addEventListener('resize',function(){ placeBar(); RU.len=rulerLen(); showRuler(); });
st.hidden=false; bar.style.display='none'; mini.style.display='flex'; place2(); placeMini(); syncBar();
(function loop(){ if(!api.dead){ place(); requestAnimationFrame(loop); } })();
})();
