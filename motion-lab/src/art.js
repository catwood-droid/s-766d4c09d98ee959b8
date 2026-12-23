const icons={focus:'M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',clock:'M3 12a9 9 0 1 0 3-6L3 9M3 4v5h5M12 7v5l3 2',settings:'M4 7h16M4 17h16M7 4v6M16 14v6',sliders:'M3 5h18M3 12h18M3 19h18M8 3v4M16 10v4M10 17v4',camera:'M3 6h4l2-2h6l2 2h4v14H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',shield:'M12 2l8 3v6q0 7-8 11Q4 18 4 11V5zM8 11l3 3 5-5',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',upload:'M12 16V3M7 8l5-5 5 5M4 15v5h16v-5',wave:'M2 13h5l3-9 4 16 3-10 2 3h3',play:'M7 4l13 8-13 8z',back:'M5 5v14M19 5L8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z'}
export const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
export function hero(){
 const ring=(x,r,fill,line,width=1)=>'<ellipse cx="'+x+'" cy="120" rx="'+r*.82+'" ry="'+r+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+width+'"/>'
 const disc=x=>'<g>'+ring(x-18,87,'#151b22','#68747e')+'<path d="M'+(x-18)+' 33h18v174h-18Z" fill="url(#rim)"/>'+ring(x-6,87,'none','#637582')+ring(x,87,'url(#plate)','#a5b1bd')+ring(x,82,'none','#35404a',2)+ring(x,76,'none','#141a20',4)+ring(x,69,'none','#52606c')+ring(x,47,'#1c242c','#070a0f',3)+ring(x,42,'url(#rim)','#6e7881')+ring(x,38,'url(#plate)','#191f24')+ring(x,24,'url(#steel)','#131921',3)+'</g>'
 return `<svg viewBox="0 0 520 244" aria-hidden="true" class="heroArt">
 <defs><linearGradient id="rim" x2="0" y2="1"><stop stop-color="#8895a2"/><stop offset=".16" stop-color="#323e4a"/><stop offset=".6" stop-color="#131b25"/><stop offset="1" stop-color="#06090d"/></linearGradient>
 <linearGradient id="plate" x2=".47" y2="1"><stop stop-color="#536170"/><stop offset=".45" stop-color="#262f39"/><stop offset="1" stop-color="#0b0e14"/></linearGradient>
 <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#25313d"/><stop offset=".22" stop-color="#a8bbc9"/><stop offset=".32" stop-color="#e5eef4"/><stop offset=".48" stop-color="#72828d"/><stop offset=".8" stop-color="#19242f"/><stop offset="1" stop-color="#8293a2"/></linearGradient>
 <linearGradient id="fade"><stop stop-color="#181d24" stop-opacity="0"/><stop offset=".6" stop-color="#181d24" stop-opacity="1"/></linearGradient>
 <path id="stamp" d="M239 120a47 57 0 0 1 94 0"/>
 </defs>
 <ellipse cx="263" cy="222" rx="119" ry="8" fill="#05070b" opacity=".55"/>
 <g transform="rotate(-10 260 120)">
 <path d="M34 112H259v16H34z" fill="url(#steel)"/><path d="M31 112h117v16H31z" fill="url(#fade)"/>
 ${disc(225)}${disc(255)}${disc(285)}
 <text font-size="10" font-weight="800" fill="#a9b4bf" letter-spacing="2.7"><textPath href="#stamp" startOffset="50%" text-anchor="middle">MOTION LAB</textPath></text>
 <path d="M285 103h112v34H285a12 17 0 0 1 0-34" fill="url(#steel)"/>
 ${Array.from({length:22},(_,i)=>ring(301+i*4,17,'none','#09162144',.6)).join('')}
 ${ring(398,17,'#111823','#b7c6cf',2)}${ring(398,12,'#080d13','#465262')}
 </g>
 <g fill="none" stroke="#b9f759" stroke-width="1.6"><path d="M372 85V70h15m12 0h15v15m0 21v15h-15m-12 0h-15v-15"/><circle cx="395" cy="96" r="4" fill="#b9f759"/>
 <path d="M395 96C407 130 443 145 438 208" stroke-dasharray="4 4" opacity=".7"/><circle cx="438" cy="208" r="4"/>
 <path d="M131 65H95V97m0 61v32h36m282-155h34v29" opacity=".55"/>
 </g></svg>`
}
