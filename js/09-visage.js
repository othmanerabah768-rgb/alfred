/* Alfred : dessin original (majordome aux cheveux argentés, barbe courte, lunettes rondes, gilet vert et cravate laiton). */
let _alN=0;
function alfSvg(mood,o){o=o||{};const k='af'+(++_alN),M=mood||'calme';
const eye=M==='dodo'?'<path d="M39 53q4.500 3.500 9 0M64 53q4.500 3.500 9 0" fill="none" stroke="#3a2a22" stroke-width="2.200" stroke-linecap="round"/>'
:M==='rire'?'<path d="M39 54q4.500-5 9 0M64 54q4.500-5 9 0" fill="none" stroke="#3a2a22" stroke-width="2.400" stroke-linecap="round"/>'
:'<g class="afe"><ellipse cx="'+(M==='pense'?45:43.5)+'" cy="'+(M==='pense'?51:53)+'" rx="2.700" ry="3.300" fill="#3a2a22"/><ellipse cx="'+(M==='pense'?70:68.5)+'" cy="'+(M==='pense'?51:53)+'" rx="2.700" ry="3.300" fill="#3a2a22"/><circle cx="'+(M==='pense'?46:44.5)+'" cy="'+(M==='pense'?50:51.800)+'" r=".9" fill="#fff"/><circle cx="'+(M==='pense'?71:69.5)+'" cy="'+(M==='pense'?50:51.800)+'" r=".9" fill="#fff"/></g>';
const br={calme:'M37 44q6-3.500 12-1M63 43q6-2.500 12 1',rire:'M37 42q6-4 12-1.500M63 40.500q6-2.500 12 1.500',pense:'M37 44q6-2 12 0M63 39q6-4 12 0',inquiet:'M37 45.500q6-3.500 12-5M63 40.500q6 1.500 12 5',dodo:'M37 45q6-2.500 12-.5M63 44.500q6-2 12 .5'}[M]||'M37 44q6-3.500 12-1M63 43q6-2.500 12 1';
const mo={calme:'M50 73.500q6 3.600 12 0',rire:'M48.500 72.500q7.500 8 15 0z',pense:'M51.500 74.500h8',inquiet:'M51 76q5-3 10 0',dodo:'M52 74q4 2 8 0'}[M]||'M50 73.500q6 3.600 12 0';
return '<svg viewBox="0 0 112 112" class="afsv m-'+M+'" role="img" aria-label="Alfred"><defs><linearGradient id="'+k+'s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eebf98"/><stop offset="1" stop-color="#d79d74"/></linearGradient><linearGradient id="'+k+'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f3ee"/><stop offset="1" stop-color="#bfc3c1"/></linearGradient><linearGradient id="'+k+'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f33"/><stop offset="1" stop-color="#15181b"/></linearGradient></defs>'
/* veste, gilet, chemise, cravate */
+'<path d="M8 112c1-16 14-22 32-26h32c18 4 31 10 32 26z" fill="url(#'+k+'c)"/><path d="M42 86l14 26 14-26z" fill="#1f5c47"/><path d="M44 84l12 17 12-17z" fill="#fbf8f0"/><path d="M42 85l-8 5 13 22h7z" fill="#383d42"/><path d="M70 85l8 5-13 22h-7z" fill="#383d42"/>'
+'<path d="M52 90.500h8l-1.500 5 3 12-5.500 4.500-5.500-4.500 3-12z" fill="#d8b25c"/><path d="M53.500 96h5M52 102h8" stroke="#a87f2f" stroke-width="1"/><path d="M80 101l9-2.500v3.500z" fill="#fbf8f0"/>'
/* cou, oreilles, tête */
+'<path d="M47 76h18v9q-9 8-18 0z" fill="#c98e66"/><ellipse cx="29.500" cy="55" rx="4.500" ry="6.500" fill="#dda57c"/><ellipse cx="82.500" cy="55" rx="4.500" ry="6.500" fill="#d79d74"/><path d="M31 46c0-19 11-28 25-28s25 9 25 28v12c0 17-12 28-25 28S31 75 31 58z" fill="url(#'+k+'s)"/>'
/* barbe */
+'<path d="M30.500 56c2 5 5 8 9 9.500 5-3.500 11-3 16.500-.3 5.500-2.700 11.500-3.200 16.500.3 4-1.500 7-4.500 9-9.500 1.500 20-9 33.500-25.500 33.500S29 76 30.500 56z" fill="url(#'+k+'h)"/><path d="M44 70.500q6-5 12-2.500 6-2.500 12 2.500-6 2-12 .5-6 1.500-12-.5z" fill="#fdfcf8"/>'
+'<path d="'+mo+'" fill="'+(M==='rire'?'#7c2f28':'none')+'" stroke="#8a4a3a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
/* cheveux peignés en arrière */
+'<path d="M29 52c-4-22 8-38 28-38 19 0 30 14 26 38-2-8-4-14-8-18-9 3-22 2-31-4-6 5-12 11-15 22z" fill="url(#'+k+'h)"/><path d="M45 29c8 5 19 6 28 4M41 24c9-6 22-7 31-1" fill="none" stroke="#aeb3b1" stroke-width="1.300" stroke-linecap="round"/>'
+'<path d="'+br+'" fill="none" stroke="#dcdcd6" stroke-width="3.200" stroke-linecap="round"/><path d="M56 55q-3.500 6-1 8.500h3" fill="none" stroke="#b97d57" stroke-width="1.800" stroke-linecap="round"/>'
+eye+'<g fill="#fff" fill-opacity=".1" stroke="#c99a3e" stroke-width="1.700"><circle cx="43.500" cy="53" r="8.300"/><circle cx="68.500" cy="53" r="8.300"/><path d="M51.800 52q4.200-2.500 8.400 0M35.200 52l-4-1M76.800 52l4-1" fill="none"/></g></svg>'.replace(/(\d)\.(\d)00\b/g,'$1.$2')}
const alfFace=(mood,cls)=>{const s=el('span','alf '+(cls||''));s.innerHTML=alfSvg(mood);return s};
