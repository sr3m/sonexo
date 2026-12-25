const glyphs={
 cast:'<path d="M3 8V5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-6M3 11a9 9 0 0 1 9 9M3 15a5 5 0 0 1 5 5"/><circle cx="3.5" cy="19.5" r="1.3" fill="currentColor" stroke="none"/>',
 film:'<rect x="2.2" y="4" width="19.6" height="16" rx="4"/><path d="m10 8.6 5.5 3.4-5.5 3.4Z" stroke="none" fill="currentColor"/>',
 whatsapp:'<path d="M4.1 17.2 2.7 22l5-1.4a9.6 9.6 0 1 0-3.6-3.4Z"/><path stroke="none" fill="currentColor" d="M8.5 6.8c-.6 0-1.7 1.2-1.7 2.4 0 2.4 3.8 7.6 8 7.8 1.2 0 2.6-.9 2.6-2.1 0-.4-2.8-1.8-3-1.6l-1.2 1.2c-1.9-.9-3-2-3.9-3.6l1-1.4-.9-2.4Z"/>',
 socialX:'<path d="M3 3h5.3L21 21h-5.3ZM3 21l7.2-8.3M13.7 8.9 19.7 3"/>',
 facebook:'<path stroke="none" fill="currentColor" d="M14 22v-9h3l.5-3.6H14V7c0-1 .4-1.8 1.9-1.8H18V2.1L15 2c-3.2 0-5 1.9-5 5v2.4H7V13h3v9Z"/>',
 tiktok:'<path stroke-width="3.2" d="M13.5 3v13a4.8 4.8 0 1 1-5.3-4.8M13.5 3a7.4 7.4 0 0 0 7 6"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.5" cy="6.6" r="1.15" fill="currentColor" stroke="none"/>',
 heart:'<path d="M12 21 3.6 12.5C-1.2 7.3 6.1-.1 12 6.1 17.9-.1 25.2 7.3 20.4 12.5Z"/>',
 myOrbit:'<circle cx="11.5" cy="7.3" r="3.4"/><path d="M5.7 16.8c.3-2.6 2.7-4.3 5.8-4.3 2.2 0 3.9.7 5 2.2"/><path d="M5.2 11.1c-2.9 2.8-4.2 5.8-3 7.8 1.7 2.8 7.3 2.2 13-1.2S23.4 10 22 7.6c-.7-1.1-2.4-1.5-4.1-1.4" stroke-width="1.5"/><circle cx="20.4" cy="13.4" r="1.95" stroke="none" fill="currentColor"/>',
 detach:'<rect x="2" y="7" width="15" height="14" rx="2"/><path d="M13 3h8v8M21 3 10 14"/>',
 soundcloud:'<path stroke-width="1.6" d="M1 14v2m2.7-4v5m2.7-7v7.5M9 8v9.5"/><path stroke="none" fill="currentColor" d="M11 18V6.4A6.2 6.2 0 0 1 20 11a3.55 3.55 0 1 1 0 7Z"/>',
 edit:'<path d="m4 15-1 6 6-1L21 8l-5-5L4 15zm9-9 5 5"/>',
 muted:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12"/>',
 share:'<path d="M12 15V3m0 0L7 8m5-5 5 5M7 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/>',
 lyrics:'<rect x="3" y="3" width="18" height="15" rx="4"/><path d="M7 8h10M7 12h6M8 18v3l4-3"/>',
 artists:'<circle cx="10" cy="8" r="3.7"/><path d="M3 20v-1a7 5.5 0 0 1 14 0v1M17 5a3.5 3.5 0 0 1 0 6.5M19 15q3 1 3 5"/>',
 genres:'<path d="M4 9v6m4-10v14m4-16v18m4-14v10m4-7v4"/>',
 restore:'<path d="M3 5v5h5M3 10a9 9 0 1 1 2 8"/>',
 youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/>',
 sparkles:'<path d="M10 4c.9 6.2 2.6 8 8 9-5.4 1-7.1 2.8-8 9-.9-6.2-2.6-8-8-9 5.4-1 7.1-2.8 8-9ZM18 2v6m-3-3h6"/>',
 more:'<g fill="currentColor" stroke="none"><circle cx="4.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19.5" cy="12" r="2"/></g>',
 palette:'<path d="M12 2a10 10 0 1 0 0 20c1.8 0 2.6-1.9 1.6-3.3-1-1.5 0-3.7 2-3.7H18a4 4 0 0 0 4-4c0-5-4.8-9-10-9Z"/><g fill="currentColor" stroke="none"><circle cx="6.5" cy="12" r="1.3"/><circle cx="9" cy="7.5" r="1.3"/><circle cx="14" cy="6.8" r="1.3"/><circle cx="17.8" cy="10.2" r="1.3"/></g>',
 rotate:'<ellipse cx="12" cy="12" rx="10" ry="4.6"/><ellipse cx="12" cy="12" rx="4.6" ry="10" transform="rotate(25 12 12)"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
 account:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1"/>',
 infinity:'<path d="M12 12c-2.4-3.5-3.8-5.4-6-5.4-5.85 0-5.85 10.8 0 10.8 4 0 8-10.8 12-10.8 5.85 0 5.85 10.8 0 10.8-2.2 0-3.6-1.9-6-5.4Z" stroke-width="2"/>',
 compare:'<path d="M3 7h17l-4-4M21 17H4l4 4"/>',
 spotify:'<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path stroke="#121214" d="M6 9Q12 7 18 10M7 12Q12 10.5 17 13M8 15Q12 14 16 16"/>',
 appleMusic:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#fa3455" stroke="none"/><path d="M9 16V8l8-1.6V14M9 10l8-1.6" stroke="#fff"/><g stroke="none" fill="#fff"><ellipse cx="7.5" cy="16.4" rx="2.3" ry="2"/><ellipse cx="15.5" cy="14.6" rx="2.3" ry="2"/></g>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10"/>',
 mix:'<path d="M3 5h17M3 11h10M3 17h7M18 13v8m-4-4h8"/>',
 queue:'<path d="M3 5h18M3 11h9M3 17h7"/><path d="M16 11l6 4.5-6 4.5Z" fill="currentColor"/>',
 skip:'<path d="M5 5 15 12 5 19Z" fill="currentColor"/><path d="M18.5 5v14" stroke-width="2.5"/>',
 skipBack:'<path d="M19 5 9 12 19 19Z" fill="currentColor"/><path d="M5.5 5v14" stroke-width="2.5"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 star:'<path d="M12 2.2 15 8.6 22 9.5 16.9 14.3 18.2 21.5 12 18 5.8 21.5 7.1 14.3 2 9.5 9 8.6Z" fill="currentColor"/>',
 play:'<path d="M7 4.5 20 12 7 19.5Z" fill="currentColor"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
 music:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="18" rx="3.1" ry="2.65"/><ellipse cx="18" cy="16" rx="3.1" ry="2.65"/>',
 disc:'<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="2.45"/><path d="M6.1 12a6 6 0 0 1 6-6m5.8 6a6 6 0 0 1-6 6"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>', bookmark:'<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17l-6.5 4Z"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3.02 3.02 0 0 1 5.84-.91c.6 1.48-.23 2.74-1.48 3.52-.91.56-1.36 1.07-1.36 2.14M12 17v.2"/>',
 history:'<path d="M3 5v5h5M3 10a9.2 9.2 0 1 1 1.7 7.4M12 7v5l3.4 2"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',
 focus:'<circle cx="12" cy="12" r="7.3"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',shrink:'<path d="M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5"/>',
 affinityPath:'<circle cx="4.5" cy="5" r="2.9"/><circle cx="17.5" cy="10.5" r="3.8"/><circle cx="6.5" cy="19" r="2.9"/><path d="M7.17 6.13 14 9.02M14.49 12.82 8.8 17.23"/>',
 shuffle:'<path d="M3 6h2c5.7 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c1.8 0 3.2-1.2 4.4-3m5-6C16 6.6 16 6 18 6h3m-3-3 3 3-3 3"/>',
 prev:'<path d="m14.5 6-6 6 6 6"/>',next:'<path d="m9.5 6 6 6-6 6"/>',
 list:'<path d="M3 5h17M3 11h9M3 17h6M17 17V9l4 1.2"/><ellipse cx="14.6" cy="18.25" rx="2.4" ry="2.25"/>',
 mouse:'<rect x="5.25" y="2" width="13.5" height="20" rx="6.75"/><path d="M12 6v4"/>',
 map:'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="20" cy="7" r="2"/><circle cx="6" cy="20" r="2"/><path d="m6.5 6.5 3.4 3.4m4.8.7 3.5-2.5M10 14.5l-2.8 3.8"/>',
 tune:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
 earth:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4" ry="9.4"/><path d="M3 12h18"/>',
 ok:'<path d="m4 12 5 5L20 6"/>'
};
// Claves canónicas de genreNetwork. Cada trazo cabe en 24 × 24 y sirve
// tanto para el SVG del mapa como para Path2D en la imagen compartida.
const genrePaths={
 // Familias
 'pop':'M12 2l3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4L7 14.4l-5-5 7-1Z', // Estrella de escenario
 'rock':'M14 2 4 14h7l-1 8 10-13h-7Z', // Rayo de amplificador
 'alternative':'M3 12h3c6 0 5-7 11-7h4m-3-3 3 3-3 3M6 12c6 0 5 7 11 7h4m-3-3 3 3-3 3', // Caminos divergentes
 'dance':'M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM3 7l5 3 8-2 4-5M12 9l-2 6-6 6m6-6 7-1 2 7', // Figura de baile
 'musica brasilena':'M3 12a9 4 0 1 1 18 0 9 4 0 1 1-18 0ZM3 12v5a9 4 0 0 0 18 0v-5M7 16v4m10-4v4M12 2v3M5 4l1.5 2M19 4l-1.5 2', // Pandeiro
 'musica latina':'M4 11C0 6 5 1 9 4c2 2 1 7-2 9Zm1-3 3-2M7 13l5 8M20 11c4-5-1-10-5-7-2 2-1 7 2 9Zm-1-3-3-2M17 13l-3 5', // Maracas
 'electronica':'M6 6h12v12H6zM10 10h4v4h-4zM9 3v3m6-3v3m-6 12v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3', // Chip de sonido
 'r b':'M3 15v-3a9 9 0 0 1 18 0v3M3 13q0-1 2-1h2v9H5q-2 0-2-2zM21 13q0-1-2-1h-2v9h2q2 0 2-2z', // Auriculares de estudio
 'hip hop':'M19.5 4.5a5 5 0 1 1-7 7 5 5 0 0 1 7-7ZM10.8 9 3 19l2 2 10-7.8M13 4l7 7M8 14l2 2', // Micrófono de mano
 'jazz':'M3 6q5-6 8 0l5 11q1.4 2 2-1l-1-4-3-2 8-3-1.5 4.5L22 16a5 5 0 0 1-9.5 3L8 7M8 10l3-1m-1.5 5 3-1M11 18l3-1', // Saxofón curvo
 'country':'M3 12q1 2 4 2l2-9q1-2 3 0 2-2 3 0l2 9q3 0 4-2 2 7-9 7T3 12ZM7 14h10M8 11h8', // Sombrero vaquero
 'folk':'M11 21Q9 11 20 3M12 17C2 17 2 7 4 4c7 1 11 4 9 10M12 14Q11 3 21 3q1 9-9 11M7 9l4 6', // Brote de dos hojas
 'reggae':'M3 14h18M6 14a6 6 0 0 1 12 0M12 3v2m-8 2 2 2m14-2-2 2M3 18q2-2 5 0t5 0 5 0 3 0', // Sol sobre olas
 'blues':'M3 10 19 4l2 10-16 6ZM4 15l16-6M8 14l.5 2m3-3 .5 2m3-3 .5 2', // Armónica
 'musica clasica':'M5 3q4 0 2 5c-5 9-2 13 5 13s10-4 5-13q-2-5 2-5M7 7h10M9 8l-1 8m4-8v10m3-10 1 8', // Lira de concierto
 'flamenco':'M12 21 2 10q10-12 20 0ZM5 8l7 13 7-13M10 6l2 15 2-15M8 17q4-3 8 0', // Abanico
 'musica navidena':'M4 17q2-2 2-7a6 6 0 0 1 12 0q0 5 2 7ZM10 20q2 3 4 0M12 2v2M9 10q0-2 2-3', // Campana festiva
 // Pop
 'synth pop':'M2 5h20v14H2zM7 5v14m5-14v14m5-14v14M6 6v6h2V6m8 0v6h2V6', // Teclado de sintetizador
 'indie pop':'M12 7C8 1 3 6 7 10c-8 0-6 8 0 6-1 7 6 7 6 1 4 6 10 0 5-4 7-2 3-9-2-6 1-6-6-6-4 0ZM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z', // Flor de seis pétalos
 'dance pop':'M10 5q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8ZM18 2v6m-3-3h6m-2 12v4m-2-2h4', // Destellos de pista
 'electropop':'M12 2q3 7 10 10-7 3-10 10Q9 15 2 12 9 9 12 2ZM2 12h6l2-3 3 6 2-3h7', // Pulso en rombo
 'pop psicodelico':'M2 12Q12-3 22 12 12 27 2 12ZM16 12a4 4 0 1 1-4-4q4 0 3 4-1 3-4 1', // Ojo en espiral
 'k pop':'M8 12 4 6l5 1 3-4 3 4 5-1-4 6ZM8 15h8l-2 6h-4ZM12 8v1', // Corona luminosa
 'j pop':'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM10 3q6 3 3 8t-6 1q-2-4 2-4M15 15l6 6', // Piruleta espiral
 'dream pop':'M19 16A9 9 0 0 1 10 4a9 9 0 1 0 9 12ZM17 2l1.2 4L22 7l-3.8 1.2L17 12l-1.2-3.8L12 7l3.8-1Z', // Luna y lucero
 'chamber pop':'M4 19V9h16v10ZM8 9V5h8v4M3 19h18M8 19v-5a4 4 0 0 1 8 0v5M12 5V2', // Sala de cámara
 // Rock
 'rock alternativo':'M12 3q11 0 9 6c-1 5-6 12-9 12S4 14 3 9q-2-6 9-6ZM8 8q3-2 7-1', // Púa de guitarra
 'punk':'M3 13 5 6l5 5 3-8 3 8 5-5-1 10-9 5-7-4ZM8 15l1 1m7-2-1 1', // Cresta de puntas
 'metal':'M4 3q3 8 8 4 5 4 8-4 1 9-3 11v5l-5 3-5-3v-5Q3 12 4 3Zm4 9 2 1m6-1-2 1m-4 5v2m4-2v2', // Máscara con cuernos
 'pop rock':'M10 3 3 14h6l-2 7 8-11H9ZM18 3v5m-2.5-2.5h5M18 14v6m-3-3h6', // Rayo con destellos
 'blues rock':'M3 6h18v14H3ZM3 10h18M6 8h.1m3 0h.1m3 0h.1M6 16q2-5 6-1t6-1M9 6V3h6v3', // Amplificador de válvulas
 'rock psicodelico':'M21 12a9 9 0 1 1-9-9q8 0 8 8t-8 7q-6 0-6-6t6-5q4 0 4 4t-4 3q-2 0-1-3', // Remolino
 'art rock':'M12 3C0 3 0 21 12 21q4 0 2-4t4-4q6 0 2-6-3-4-8-4ZM7 13h.3m1-5h.3m4-1h.3m4 2h.3', // Paleta de pintor
 'rock and roll':'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 12a6 6 0 0 1 6-6m6 6a6 6 0 0 1-6 6', // Disco de vinilo
 'indie rock':'M4 6h16v15H4ZM9 6V3h6v3M4 10h16M15 15.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 8h.1m3 0h.1', // Amplificador portátil
 'britpop':'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM11 12h2', // Diana concéntrica
 'shoegaze':'M7 3h10l3 18H4zM9 8h.3m5 0h.3M7 12h10m-5 3v3m-1.5-1.5h3', // Pedal de efectos
 'grunge':'M5 3 2 9l4 2v10h12V11l4-2-3-6-4-1q-3 5-6 0ZM7 10h10M7 15h10M10 7v14m4-14v14', // Camisa de cuadros
 'post rock':'M2 19 9 6l6 13Zm10-8 4-7 6 15h-7M6 12l3 1 2-2', // Crescendo de montañas
 'post grunge':'M3 7h18v11H3zM7 7V4h10v3M6 21h12M5 13h4l2-3 2 6 2-3h4', // Pulso amplificado
 'lo fi':'M3 5h18v14H3ZM8 9a2 2 0 1 1 0 4 2 2 0 1 1 0-4Zm8 0a2 2 0 1 1 0 4 2 2 0 1 1 0-4ZM8 13h8M6 19l2-3h8l2 3', // Casete
 'garage rock revival':'M3 21V8l9-5 9 5v13ZM7 21V10h10v11M8 14h8m-8 4h8', // Garaje de ensayo
 'post britpop':'M4 21h16M8 21V7l4-5 4 5v14M8 8h8m-8 8h8m-4-6v2l2 1', // Torre con reloj
 'rockabilly':'M4 15h16q2-7-4-7l-3-4H8L5 9q-4 1-1 6ZM6 15a2 2 0 1 0 4 0m4 0a2 2 0 1 0 4 0M6 9h10M10 5v4M2 20h12', // Coche clásico
 'hardcore punk':'M4 20 20 4M4 4l16 16M4 4l4 1-3 3ZM20 4l-4 1 3 3ZM4 20l4-1-3-3ZM20 20l-4-1 3-3Z', // Flechas cruzadas
 'pop punk':'M12 21 4 13C-3 6 6 0 12 7c6-7 15-1 8 6ZM13 7l-4 5h5l-3 5', // Corazón eléctrico
 'post punk':'M2 16h4V8h4v8h4V8h4v8h4M4 4h16M4 20h16', // Onda cuadrada
 'post hardcore':'M3 12h4l3-9 4 18 3-9h4M3 7h2m14 10h2', // Golpe de señal
 'new wave':'M2 10q5-10 10 0t10 0M2 16q5-10 10 0t10 0', // Onda doble
 'post punk revival':'M4 8a9 9 0 1 1 0 8M4 3v5h5M5 14h4v-4h5v4h4', // Onda que vuelve
 'heavy metal':'M4 4h16l-3 6H7Zm6 6v4l-3 5h10l-3-5v-4M5 20h14M2 6l2 4h3', // Yunque
 'post metal':'M3 20 12 3l9 17ZM8 20l4-8 4 8M3 16h18', // Triángulos superpuestos
 // Música latina
 'musica tropical':'M10 20q6-6 2-13M12 7Q6 3 2 11q5-3 10-4Q4 8 4 15q3-4 8-8 4 1 8 7 1-7-8-7 6-1 10 1-4-6-10-1-1-5-5-5M3 21q8-3 18 0', // Palmera
 'musica urbana':'M3 21V9h6v12m0-18h7v18m0-10h5v10M2 21h20M12 6h1m-1 4h1m-1 4h1M6 13v2m12-1v2', // Silueta de la ciudad
 'pop latino':'M15 3l2 5 5 .5-4 3.5 1 5-4-3-5 3 1-5-4-3.5 5-.5ZM3 14l3-2m-4 7 6-4m-1 6 2-1.5', // Estrella fugaz
 'rock latino':'M4 21 8 9l3 3 6-9-1 8 5-3-7 13ZM9 17l3-2-1 4', // Rayo en llamas
 'regional mexicano':'M3 13q9 4 18 0 1 7-9 7T3 13ZM7 14l3-9q2-3 4 0l3 9M9 10l2 2 2-2 2 2', // Sombrero de ala ancha
 'bachata':'M12 9C8 6 7 9 7 11c-7 0-5 12 2 10 2 0 3-2 4-5q5 0 2-4ZM12 9l7-7 3 3-7 7M8 14a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M5.5 16l2 2M16 3l1 1m3 3 1 1', // Guitarra de bachata
 'merengue':'M3 5h4v14H3ZM17 5h4v14h-4ZM7 6l3-2 2 2 2-2 3 2m-10 12 3 2 2-2 2 2 3-2M10 4v16m2-14v12m2-14v16M3 9h3m-3 4h3', // Acordeón
 'salsa':'M2 12h9v7H3zM13 10h9l-1 7h-8ZM6 12v4m11-6v4M3 3l6 6m11-6-5 4M11 14h2m-1 1v6', // Timbales y baquetas
 'cumbia':'M4 8q8-5 16 0l-3 11q-5 3-10 0ZM4 8q8 5 16 0M6 10l4 9 2-8 3 8 3-9M8 3l7 5', // Tambor con amarres
 'son cubano':'M5 3l16 15-2 3L3 6ZM14 8l5-5 2 3-5 5M9 14l-6 5 2 2 6-5', // Claves cruzadas
 'bachata urbana':'M12 9C8 6 7 9 7 11c-7 0-5 12 2 10 2 0 3-2 4-5q5 0 2-4ZM12 9l7-7 3 3-7 7M8 15h2M3 8V5m3 1V2m13 18v-3m3 3v-6', // Guitarra y barras
 'bachata romantica':'M12 21 4 13C-3 6 6 0 12 7c6-7 15-1 8 6ZM14 9v5a2 2 0 1 1-2-2h2l2-2', // Nota en un corazón
 'regueton':'M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM9 13a3 3 0 1 1 6 0 3 3 0 1 1-6 0M7 20l-2 2m12-2 2 2M8 5V2h8v3', // Bombo
 'dembow dominicano':'M3 4h18v16H3Zm0 5h18M7 6.5h.1m3 0h.1M7 12v5m5-5v2m5-2v5M5 15h4m6 0h4', // Caja de ritmos
 'trap latino':'M3 5h18l-9 16ZM8 9h8l-4 6ZM12 2v3M2 13l3 1m17-1-3 1', // Triángulo con acentos
 'pop tropical':'M2 15h20M5 15a7 7 0 0 1 14 0M12 2v3M3 6l2 2m16-2-2 2M5 19h14m-11 3h8', // Sol sobre el horizonte
 'corridos':'M4 5q4-3 8 0 4-3 8 0v15q-4-3-8 0-4-3-8 0ZM12 5v15M7 9h2m-2 4h2m6-4h2m-2 4h2', // Libro de relatos
 'banda':'M9 3h13q-4 4-4 8v5a6 6 0 0 1-12 0V9a2 2 0 0 1 4 0v7a2 2 0 0 0 4 0v-5q0-4-5-8ZM14 11h4M6 11H2M2 9v4', // Tuba
 'mariachi':'M17 5 7 16M11 8q-4-2-4 3 0 2-3 3-4 4 2 7 4 2 5-4 1-2 3-2 5-1 2-5ZM17 4l2-2 2 2-2 2ZM8 5l12 12', // Violín con arco
 // Electrónica
 'house':'M3 11 12 3l9 8m-16-1v11h14V10M10 21v-7h4v7', // Casa
 'techno':'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z', // Matriz de pads
 'trance':'M12 2 22 12 12 22 2 12ZM12 7l5 5-5 5-5-5ZM2 12h5m10 0h5', // Túnel de rombos
 'ambient':'M6 18a4 4 0 1 1 0-8 6 6 0 0 1 12-1 4.5 4.5 0 1 1 0 9ZM6 21h10', // Nube suspendida
 'drum and bass':'M2 10q6-3 12 0v8q-6 4-12 0ZM2 10q6 4 12 0M2 11l4 8 4-7 4 6M3 3l8 5M17 5h5v15h-5zM19 9h1m-1 6h1', // Caja y altavoz
 'dubstep':'M2 7h5v10h5V7h5v10h5M2 12h2m16 0h2M9.5 3v3m5 12v3', // Bajo a saltos
 'deep house':'M3 10 12 3l9 7m-16-1v8m14-8v8M2 19q2-3 5 0t5 0 5 0 5 0M12 9v6m-3-3 3 3 3-3', // Casa junto al agua
 'french house':'M12 2q-1 12-8 19h4a4 4 0 0 1 8 0h4Q13 14 12 2ZM8 13h8M10 8h4', // Torre parisina
 'tech house':'M3 10 12 3l9 7m-16-1v12h14V9M9 11v7m6-7v7m-8-5h4m2 3h4', // Casa con faders
 // R&B
 'soul':'M12 21 4 13C-3 6 6 0 12 7c6-7 15-1 8 6ZM5 12h4l2-3 2 6 2-3h4', // Corazón con latido
 'funk':'M10 8 7 9l1 3q-7-1-5 6t9 2q2-2 1-5l3 1 1-3-3-2 7-7-2-2-7 7ZM7 15l3 3m-1-5 3 3M15 4l2 2', // Bajo eléctrico
 'disco':'M12 2v3m8 8a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM4 13h16M6 9h12M6 17h12M12 5q-6 8 0 16 6-8 0-16ZM20 2v4m-2-2h4', // Bola de espejos
 'r b alternativo':'M3 14V9q9-13 18 0v5M3 12h4v8H3zM17 12h4v8h-4zM10 15l2-6 2 6', // Auriculares y pulso
 'neo soul':'M12 21Q-1 12 5 8q3-2 7 2 4-4 7-2 6 4-7 13ZM12 10Q9 2 4 3q0 5 8 7 0-7 7-7-1 5-7 7Z', // Corazón que brota
 'post disco':'M17 13a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM3 13h14m-7-7q-5 7 0 14 5-7 0-14Zm6-3 5 4-2 8', // Esfera y brazo de tocadiscos
 'nu disco':'M14 5a8 8 0 1 0 5 7M3 13h16M11 5q-6 8 0 16 5-5 2-10M18 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z', // Bola con destello
 // Hip hop y reggae
 'trap':'M12 3 2 21h20ZM12 10l-4 7h8ZM4 8h2m12 0h2', // Triángulo de graves
 'boom bap':'M2 8h20v12H2zM7 8V4h10v4M9 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm11 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM12 12v4', // Radiocasete
 'hip hop alternativo':'M8 3h8q3 0 3 3v6a7 7 0 0 1-14 0V6q0-3 3-3ZM5 8h5M5 12h5m4-4h5m-5 4h5m-7 7v3m-4 0h8', // Micrófono de estudio
 'dancehall':'M5 3h11v18H5zM8 15a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0ZM9 7h3m7 2q3 3 0 6', // Equipo de sonido
 'dub':'M3 12q3-9 6 0t6 0 6 0M3 18q3-5 6 0t6 0 6 0M4 5h2m6 0h2m5 0h1', // Eco de ondas
 // Country y folk
 'country pop':'M3 13q9 4 18 0 0 6-9 6t-9-6ZM7 14l2-9 3 2 3-2 2 9M12 9v4m-2-2h4', // Sombrero con brillo
 'country rock':'M6 3h9l-1 9q9 2 7 8H5v-7L6 3ZM6 17h14M11 5 8 10h4l-2 4', // Bota con rayo
 'honky tonk':'M4 4h16v10H4zM2 14h20v5H2zM5 19v3m14-3v3M7 8h10m-9 6v3m4-3v3m4-3v3', // Piano de bar
 'bluegrass':'M15 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM9 15 19 3l2 2-8 10M6 15l3 3M16 4l1 1m2 3 1 1', // Banjo
 'indie folk':'M4 21 17 7M7 17Q1 6 20 3q1 14-13 14ZM9 13v-3m3 0h4', // Hoja con nervaduras
 'folk rock':'M5 20Q-1 7 20 3q1 17-15 17ZM15 7l-6 6h5l-9 7', // Hoja con rayo
 // Jazz y música clásica
 'bebop':'M2 10h12l7-5v14l-7-5H2ZM6 10V6m4 4V6m4 4V6M5 6h2m2 0h2m2 0h2M5 14q4 8 9 0', // Trompeta
 'jazz fusion':'M3 5q6-4 8 3l4 9q3 3 3-2l-3-3 6-2v7q-2 8-8 3L8 8M3 14h3l2-3 2 7h2', // Saxo y señal
 'jazz latino':'M2 7h10l-2 13H4ZM2 10h10M14 5l6 4m-6 1 7-6M15 14h7v5h-7z', // Conga y campana
 'barroco':'M12 21V6q0-5 5-3t0 6q-3 0-1-3M12 13Q8 5 4 9t2 6q3 0 1-3M12 19q3-7 9-6-1 7-9 6ZM7 21h10', // Adorno en volutas
 'romanticismo':'M4 18Q-1 6 18 3q-1 11-14 15Zm-2 4L13 9M10 21h12M16 17q-6-5-2-6l2 1q5-4 5 1Z', // Pluma y corazón
 'minimalismo':'M4 5v14M9 5v14m6-14v14m5-14v14', // Cuatro trazos
 // Etiquetas adicionales de grabaciones, fuera del árbol editorial.
 'metalcore':'M13 2q-7 5-5 10l-3-3q-4 5 0 10t12 1q8-6 0-14l-1 5q-4-4-3-9ZM9 20l3-6 3 6', // Llama
 'metal alternativo':'M4 5 12 2l8 3v7l-8 10-8-10ZM7 12l3-5 2 9 3-9 2 5', // Escudo de metal
 'afrobeats':'M4 6q8-4 16 0l-6 9 3 6H7l3-6ZM4 6q8 5 16 0m-10 9h4M9 9l3 5 3-5', // Tambor de copa
};
// Las etiquetas externas desconocidas comparten una nota musical.
// Nunca interpolar el texto de un catálogo en un trazado SVG.
const genrePath=key=>Object.hasOwn(genrePaths,key)?genrePaths[key]:
 'M10 17V6l10-3v11M10 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0';
function ic(id,genreKey){
 const shape=id==='genres'&&genreKey?'<path d="'+genrePath(genreKey)+'"/>':glyphs[id];
 return '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">'+shape+'</svg>';
}
export {ic,genrePath};
