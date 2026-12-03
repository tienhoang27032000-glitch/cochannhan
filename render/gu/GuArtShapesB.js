(function (global) {
"use strict";
function _buildShapeMarkup(sp) {
const hit=global.VanCoGuArtData&&global.VanCoGuArtData._buildShapeMarkupA(sp);
if (hit!==null&&hit!==undefined) return hit;
const {shape,c1,c2,c3,glow,accent}=sp;
switch (shape) {
case "bone_lance":
return `<g>
  <circle cx="32" cy="32" r="25" fill="url(#aura)"/>
  <polygon points="32,7 41,28 36,53 32,57 28,53 23,28" fill="url(#body)" stroke="${c3}" stroke-width="1.4"/>
  <path d="M24 27 Q32 32 40 27 M26 36 Q32 40 38 36 M28 45 Q32 48 36 45" stroke="${c3}" stroke-width="1.4" fill="none"/>
  <polygon points="32,11 36,24 32,27 28,24" fill="url(#core)"/>
  <path d="M23 31 L14 39 L26 42 M41 31 L50 39 L38 42" fill="url(#wing)" stroke="${glow}" stroke-width="1"/>
</g>`;
case "skull_chalice":
return `<g>
  <circle cx="32" cy="33" r="25" fill="url(#aura)"/>
  <path d="M17 20 C17 11 47 11 47 20 C47 33 41 39 36 42 L36 49 L44 53 L20 53 L28 49 L28 42 C23 39 17 33 17 20 Z" fill="url(#body)" stroke="${glow}" stroke-width="1.45"/>
  <ellipse cx="32" cy="19" rx="13" ry="4.5" fill="url(#core)" stroke="#fff" stroke-width="1"/>
  <circle cx="26.5" cy="30" r="3.2" fill="#12060a" stroke="${accent}" stroke-width="0.8"/>
  <circle cx="37.5" cy="30" r="3.2" fill="#12060a" stroke="${accent}" stroke-width="0.8"/>
  <circle cx="26.5" cy="30" r="1.2" fill="${glow}" filter="url(#softGlow)"/><circle cx="37.5" cy="30" r="1.2" fill="${glow}" filter="url(#softGlow)"/>
  <path d="M29 37 L32 34 L35 37" stroke="#12060a" stroke-width="1.4" fill="none"/>
</g>`;
case "blood_drop":
return `<g>
  <circle cx="32" cy="33" r="25" fill="url(#aura)"/>
  <path d="M32 8 C44 24 49 34 47 44 C45 53 39 57 32 57 C25 57 19 53 17 44 C15 34 20 24 32 8 Z" fill="url(#body)" stroke="${glow}" stroke-width="1.5"/>
  <ellipse cx="26" cy="37" rx="3.5" ry="7.5" fill="url(#shellSpec)" transform="rotate(-12 26 37)"/>
  <circle cx="32" cy="40" r="5" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "ghost_blossom":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <g fill="url(#body)" stroke="${glow}" stroke-width="1.2">
    <ellipse cx="32" cy="18" rx="7" ry="11"/>
    <ellipse cx="45" cy="28" rx="11" ry="7" transform="rotate(-18 45 28)"/>
    <ellipse cx="40" cy="44" rx="7" ry="11" transform="rotate(-35 40 44)"/>
    <ellipse cx="24" cy="44" rx="7" ry="11" transform="rotate(35 24 44)"/>
    <ellipse cx="19" cy="28" rx="11" ry="7" transform="rotate(18 19 28)"/>
  </g>
  <circle cx="32" cy="32" r="9" fill="url(#bodyDark)" stroke="#fff" stroke-width="1.2"/>
  <circle cx="28.5" cy="30.5" r="2" fill="${glow}" filter="url(#softGlow)"/><circle cx="35.5" cy="30.5" r="2" fill="${glow}" filter="url(#softGlow)"/>
  <path d="M28 36 Q32 39 36 36" stroke="${accent}" stroke-width="1.4" fill="none"/>
</g>`;
case "shadow_mantis":
return `<g>
  <circle cx="32" cy="32" r="25" fill="url(#aura)"/>
  <path d="M26 25 L10 13 L14 32 L26 33 Z M38 25 L54 13 L50 32 L38 33 Z" fill="url(#body)" stroke="${glow}" stroke-width="1.35"/>
  <ellipse cx="32" cy="37" rx="7.5" ry="15" fill="url(#bodyDark)" stroke="${accent}" stroke-width="1.3"/>
  <polygon points="32,14 40,22 32,28 24,22" fill="url(#body)" stroke="${glow}" stroke-width="1.2"/>
  <circle cx="27.5" cy="21" r="2.2" fill="url(#core)" filter="url(#softGlow)"/><circle cx="36.5" cy="21" r="2.2" fill="url(#core)" filter="url(#softGlow)"/>
  <path d="M29 15 L23 8 M35 15 L41 8" stroke="${glow}" stroke-width="1.2" stroke-linecap="round"/>
</g>`;
case "wolf_spirit":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <polygon points="18,12 27,23 16,28" fill="url(#body)" stroke="${glow}" stroke-width="1.2"/>
  <polygon points="46,12 37,23 48,28" fill="url(#body)" stroke="${glow}" stroke-width="1.2"/>
  <polygon points="32,16 46,27 42,46 32,54 22,46 18,27" fill="url(#body)" stroke="${glow}" stroke-width="1.45"/>
  <polygon points="32,22 40,30 37,43 32,48 27,43 24,30" fill="url(#wing)" opacity="0.82"/>
  <polygon points="23,31 29,33 25,36" fill="url(#core)" filter="url(#softGlow)"/>
  <polygon points="41,31 35,33 39,36" fill="url(#core)" filter="url(#softGlow)"/>
  <polygon points="32,42 35,45 32,48 29,45" fill="${c3}"/>
</g>`;
case "koi_fish":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <path d="M16 42 C16 24 27 14 41 18 C50 21 52 33 43 41 C36 47 26 48 16 42 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.4"/>
  <path d="M16 42 L7 51 L13 40 L8 32 Z" fill="url(#wing)" stroke="${glow}" stroke-width="1.1"/>
  <path d="M32 16 C37 10 44 10 43 17 M34 45 C39 51 45 50 43 43" fill="url(#wing)" stroke="${glow}" stroke-width="1"/>
  <path d="M25 27 Q31 23 36 28 M23 34 Q30 31 36 36" stroke="#fff" stroke-width="1.1" fill="none" opacity="0.72"/>
  <circle cx="44" cy="26.5" r="2.2" fill="#141920" stroke="#fff" stroke-width="0.7"/>
  <circle cx="31" cy="32" r="3.4" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "cauldron_gu":
return `<g>
  <circle cx="32" cy="34" r="25" fill="url(#aura)"/>
  <path d="M22 46 L18 55 M42 46 L46 55 M32 48 L32 55" stroke="url(#metalGold)" stroke-width="3" stroke-linecap="round"/>
  <path d="M17 26 C14 39 20 50 32 50 C44 50 50 39 47 26 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.6"/>
  <ellipse cx="32" cy="26" rx="16" ry="5" fill="url(#bodyDark)" stroke="url(#metalGold)" stroke-width="1.5"/>
  <ellipse cx="32" cy="26" rx="11.5" ry="3" fill="url(#core)" filter="url(#softGlow)"/>
  <path d="M16 25 C10 22 10 31 16 30 M48 25 C54 22 54 31 48 30" fill="none" stroke="url(#metalGold)" stroke-width="2"/>
  <path d="M29 22 C28 14 32 9 32 9 C32 9 36 14 35 22 Z" fill="url(#core)" opacity="0.9"/>
</g>`;
case "opera_mask":
return `<g>
  <circle cx="32" cy="32" r="25" fill="url(#aura)"/>
  <path d="M16 21 C16 11 48 11 48 21 C49 38 41 52 32 55 C23 52 15 38 16 21 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.6"/>
  <path d="M19 25 Q26 21 31 27 M45 25 Q38 21 33 27" stroke="${c3}" stroke-width="2.2" fill="none"/>
  <ellipse cx="25.5" cy="30" rx="3.4" ry="2.2" fill="#121622" stroke="#fff" stroke-width="0.8"/>
  <ellipse cx="38.5" cy="30" rx="3.4" ry="2.2" fill="#121622" stroke="#fff" stroke-width="0.8"/>
  <circle cx="32" cy="20" r="3" fill="url(#core)" filter="url(#softGlow)"/>
  <path d="M25 42 Q32 48 39 42" stroke="${accent}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</g>`;
case "astrolabe":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <circle cx="32" cy="32" r="20" fill="none" stroke="url(#metalGold)" stroke-width="2.1"/>
  <ellipse cx="32" cy="32" rx="20" ry="8.5" fill="none" stroke="${glow}" stroke-width="1.4" transform="rotate(35 32 32)"/>
  <ellipse cx="32" cy="32" rx="20" ry="8.5" fill="none" stroke="${accent}" stroke-width="1.4" transform="rotate(-35 32 32)"/>
  <circle cx="32" cy="32" r="7.5" fill="url(#core)" filter="url(#softGlow)" stroke="#fff" stroke-width="1.1"/>
  <circle cx="32" cy="12" r="2.2" fill="#fff"/><circle cx="32" cy="52" r="2.2" fill="#fff"/>
  <circle cx="12" cy="32" r="2.2" fill="#fff"/><circle cx="52" cy="32" r="2.2" fill="#fff"/>
</g>`;
case "crystal_spider":
return `<g>
  <circle cx="32" cy="33" r="25" fill="url(#aura)"/>
  <g stroke="${glow}" stroke-width="1.7" fill="none" stroke-linecap="round">
    <path d="M24 27 L11 16 L8 25 M23 32 L8 31 L6 40 M24 38 L10 44 L11 53 M27 43 L18 54"/>
    <path d="M40 27 L53 16 L56 25 M41 32 L56 31 L58 40 M40 38 L54 44 L53 53 M37 43 L46 54"/>
  </g>
  <polygon points="32,24 41,34 38,49 32,54 26,49 23,34" fill="url(#body)" stroke="#fff" stroke-width="1.35"/>
  <polygon points="32,14 38,22 32,27 26,22" fill="url(#bodyDark)" stroke="${glow}" stroke-width="1.2"/>
  <circle cx="29.5" cy="19.5" r="1.6" fill="url(#core)"/><circle cx="34.5" cy="19.5" r="1.6" fill="url(#core)"/>
  <polygon points="32,32 36,38 32,44 28,38" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "taiji_embryo":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <circle cx="32" cy="32" r="20" fill="url(#body)" stroke="url(#metalGold)" stroke-width="2"/>
  <path d="M32 12 A20 20 0 0 1 32 52 A10 10 0 0 1 32 32 A10 10 0 0 0 32 12 Z" fill="url(#bodyDark)" opacity="0.92"/>
  <circle cx="32" cy="22" r="3.6" fill="url(#core)" filter="url(#softGlow)"/>
  <circle cx="32" cy="42" r="3.6" fill="url(#metalGold)"/>
</g>`;
case "crystal_heart":
return `<g>
  <circle cx="32" cy="33" r="26" fill="url(#aura)"/>
  <polygon points="32,54 13,32 18,16 32,23 46,16 51,32" fill="url(#body)" stroke="#fff" stroke-width="1.5"/>
  <polygon points="32,50 18,32 22,20 32,26 42,20 46,32" fill="url(#wing)" opacity="0.85"/>
  <polygon points="32,27 38,34 32,45 26,34" fill="url(#core)" filter="url(#softGlow)" stroke="#fff" stroke-width="0.9"/>
</g>`;
case "hourglass_gu":
return `<g>
  <circle cx="32" cy="32" r="25" fill="url(#aura)"/>
  <rect x="16" y="10" width="32" height="4.5" rx="2" fill="url(#metalGold)" stroke="#fff" stroke-width="0.8"/>
  <rect x="16" y="49.5" width="32" height="4.5" rx="2" fill="url(#metalGold)" stroke="#fff" stroke-width="0.8"/>
  <path d="M20 14.5 L44 14.5 L34.5 32 L44 49.5 L20 49.5 L29.5 32 Z" fill="url(#body)" stroke="#fff" stroke-width="1.35"/>
  <polygon points="24,18 40,18 32,29" fill="url(#core)" filter="url(#softGlow)"/>
  <polygon points="23,47 41,47 32,37" fill="url(#metalGold)"/>
  <line x1="32" y1="30" x2="32" y2="41" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 2"/>
</g>`;
case "mountain_titan":
return `<g>
  <circle cx="32" cy="34" r="25" fill="url(#aura)"/>
  <polygon points="8,49 23,19 36,49" fill="url(#wing)" stroke="${c3}" stroke-width="1.2"/>
  <polygon points="28,49 42,21 56,49" fill="url(#wing)" stroke="${c3}" stroke-width="1.2"/>
  <polygon points="17,51 32,10 47,51" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.6"/>
  <polygon points="32,10 38,26 32,22 26,26" fill="url(#core)" filter="url(#softGlow)"/>
  <path d="M12 51 L52 51" stroke="url(#metalGold)" stroke-width="2.6" stroke-linecap="round"/>
</g>`;
case "eye_orb":
return `<g>
  <circle cx="32" cy="32" r="25" fill="url(#aura)"/>
  <path d="M7 32 Q32 8 57 32 Q32 56 7 32 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.6"/>
  <circle cx="32" cy="32" r="11.5" fill="url(#wing)" stroke="#fff" stroke-width="1.3"/>
  <circle cx="32" cy="32" r="5.5" fill="#0d111a" stroke="${glow}" stroke-width="1"/>
  <circle cx="28.5" cy="28.5" r="2.6" fill="#fff" filter="url(#softGlow)"/>
</g>`;
case "vortex_pearl":
return `<g>
  <circle cx="32" cy="32" r="25" fill="url(#aura)"/>
  <circle cx="32" cy="32" r="19" fill="none" stroke="url(#body)" stroke-width="3" stroke-dasharray="15 6"/>
  <circle cx="32" cy="32" r="13.5" fill="none" stroke="${accent}" stroke-width="2.2" stroke-dasharray="10 5"/>
  <circle cx="32" cy="32" r="8.8" fill="url(#core)" filter="url(#softGlow)" stroke="#fff" stroke-width="1.4"/>
  <circle cx="29" cy="29" r="2.6" fill="#fff"/>
</g>`;
case "fate_spider":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <g stroke="#fff" stroke-width="1.4" opacity="0.88">
    <line x1="32" y1="6" x2="32" y2="58"/><line x1="6" y1="32" x2="58" y2="32"/>
    <line x1="12" y1="12" x2="52" y2="52"/><line x1="52" y1="12" x2="12" y2="52"/>
  </g>
  <polygon points="32,11 47,24 42,45 22,45 17,24" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.7"/>
  <circle cx="32" cy="30" r="7.5" fill="url(#core)" filter="url(#softGlow)" stroke="#fff" stroke-width="1.3"/>
  <path d="M21 38 L32 32 L45 36" stroke="${c3}" stroke-width="1.6" fill="none"/>
</g>`;
case "jade_centipede":
return `<g>
  <circle cx="32" cy="32" r="25" fill="url(#aura)"/>
  <path d="M16 48 C10 38 14 26 24 26 C34 26 32 38 42 38 C50 38 52 24 46 16" fill="none" stroke="url(#body)" stroke-width="7.2" stroke-linecap="round"/>
  <path d="M16 48 C10 38 14 26 24 26 C34 26 32 38 42 38 C50 38 52 24 46 16" fill="none" stroke="${glow}" stroke-width="1.6" stroke-dasharray="2.5 4.5"/>
  <circle cx="46" cy="16" r="5.5" fill="url(#bodyDark)" stroke="${glow}" stroke-width="1.3"/>
  <circle cx="44" cy="14.5" r="1.5" fill="#fff"/><circle cx="48" cy="14.5" r="1.5" fill="#fff"/>
  <path d="M44 11 L40 6 M48 11 L52 6" stroke="url(#metalGold)" stroke-width="1.4" stroke-linecap="round"/>
</g>`;
case "spirit_crane":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <path d="M32 31 C20 14 6 17 8 29 C11 36 22 36 32 33 Z" fill="url(#wing)" stroke="#fff" stroke-width="1.3"/>
  <path d="M32 31 C44 14 58 17 56 29 C53 36 42 36 32 33 Z" fill="url(#wing)" stroke="#fff" stroke-width="1.3"/>
  <path d="M32 10 L35 23 L32 52 L29 23 Z" fill="url(#body)" stroke="${glow}" stroke-width="1.2"/>
  <circle cx="32" cy="14" r="3.4" fill="#fff" stroke="${accent}" stroke-width="0.9"/>
  <circle cx="32" cy="13" r="1.5" fill="#ff4d4d"/>
  <polygon points="32,7 34,12 30,12" fill="url(#metalGold)"/>
</g>`;
case "golden_toad":
return `<g>
  <circle cx="32" cy="34" r="25" fill="url(#aura)"/>
  <ellipse cx="32" cy="40" rx="17" ry="12.5" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.6"/>
  <ellipse cx="32" cy="27" rx="12" ry="8.5" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.4"/>
  <circle cx="23.5" cy="21" r="4.2" fill="url(#core)" stroke="url(#metalGold)" stroke-width="1.1"/>
  <circle cx="40.5" cy="21" r="4.2" fill="url(#core)" stroke="url(#metalGold)" stroke-width="1.1"/>
  <circle cx="23.5" cy="21" r="1.7" fill="#181c24"/><circle cx="40.5" cy="21" r="1.7" fill="#181c24"/>
  <circle cx="32" cy="39" r="5" fill="url(#core)" filter="url(#softGlow)" stroke="#fff" stroke-width="0.9"/>
</g>`;
case "emerald_turtle":
return `<g>
  <circle cx="32" cy="33" r="25" fill="url(#aura)"/>
  <ellipse cx="19" cy="24" rx="4.5" ry="3" fill="url(#bodyDark)" transform="rotate(-35 19 24)"/>
  <ellipse cx="45" cy="24" rx="4.5" ry="3" fill="url(#bodyDark)" transform="rotate(35 45 24)"/>
  <ellipse cx="19" cy="45" rx="4.5" ry="3" fill="url(#bodyDark)" transform="rotate(35 19 45)"/>
  <ellipse cx="45" cy="45" rx="4.5" ry="3" fill="url(#bodyDark)" transform="rotate(-35 45 45)"/>
  <circle cx="32" cy="14" r="4.8" fill="url(#body)" stroke="${glow}" stroke-width="1.1"/>
  <ellipse cx="32" cy="35" rx="15" ry="17" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.7"/>
  <polygon points="32,23 41,30 41,40 32,47 23,40 23,30" fill="url(#wing)" stroke="${glow}" stroke-width="1.1"/>
  <circle cx="32" cy="35" r="4.2" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "celestial_deer":
return `<g>
  <circle cx="32" cy="33" r="26" fill="url(#aura)"/>
  <path d="M27 20 Q20 11 14 13 M21 15 L19 8 M37 20 Q44 11 50 13 M43 15 L45 8" stroke="url(#metalGold)" stroke-width="1.9" fill="none" stroke-linecap="round"/>
  <polygon points="32,17 42,27 38,48 32,54 26,48 22,27" fill="url(#body)" stroke="#fff" stroke-width="1.4"/>
  <circle cx="27.5" cy="31" r="2" fill="url(#core)"/><circle cx="36.5" cy="31" r="2" fill="url(#core)"/>
  <circle cx="32" cy="24" r="3.4" fill="url(#core)" filter="url(#softGlow)" stroke="url(#metalGold)" stroke-width="0.9"/>
</g>`;
case "nine_tail_fox":
return `<g>
  <circle cx="32" cy="33" r="26" fill="url(#aura)"/>
  <g fill="url(#wing)" stroke="${glow}" stroke-width="1">
    <path d="M32 40 C16 36 8 24 14 14 C20 20 26 28 32 36 Z"/>
    <path d="M32 40 C48 36 56 24 50 14 C44 20 38 28 32 36 Z"/>
    <path d="M32 42 C14 48 12 56 22 54 C27 52 30 47 32 42 Z"/>
    <path d="M32 42 C50 48 52 56 42 54 C37 52 34 47 32 42 Z"/>
  </g>
  <polygon points="23,14 29,24 20,27" fill="url(#body)" stroke="#fff" stroke-width="1.1"/>
  <polygon points="41,14 35,24 44,27" fill="url(#body)" stroke="#fff" stroke-width="1.1"/>
  <polygon points="32,21 43,31 38,44 32,49 26,44 21,31" fill="url(#body)" stroke="#fff" stroke-width="1.35"/>
  <circle cx="28" cy="33" r="2" fill="url(#core)" filter="url(#softGlow)"/><circle cx="36" cy="33" r="2" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "jade_gourd":
return `<g>
  <circle cx="32" cy="33" r="25" fill="url(#aura)"/>
  <rect x="28.5" y="9" width="7" height="5" rx="1.5" fill="url(#metalGold)" stroke="#fff" stroke-width="0.8"/>
  <circle cx="32" cy="22" r="9.5" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.5"/>
  <circle cx="32" cy="41.5" r="14" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.6"/>
  <path d="M23 30 Q32 34 41 30" stroke="#ff5252" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="32" cy="42" r="5" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "dao_mirror":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <polygon points="32,8 49,15 56,32 49,49 32,56 15,49 8,32 15,15" fill="url(#bodyDark)" stroke="url(#metalGold)" stroke-width="2"/>
  <circle cx="32" cy="32" r="15.5" fill="url(#body)" stroke="#fff" stroke-width="1.4"/>
  <path d="M23 24 L37 19 M21 31 L42 23" stroke="#fff" stroke-width="1.6" opacity="0.6" stroke-linecap="round"/>
  <circle cx="32" cy="32" r="5.5" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "spirit_pagoda":
return `<g>
  <circle cx="32" cy="34" r="25" fill="url(#aura)"/>
  <path d="M14 51 L50 51 L46 42 L18 42 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.4"/>
  <path d="M12 42 Q32 34 52 42 Z" fill="url(#metalGold)"/>
  <path d="M19 36 L45 36 L42 28 L22 28 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.3"/>
  <path d="M16 28 Q32 20 48 28 Z" fill="url(#metalGold)"/>
  <path d="M24 22 L40 22 L36 14 L28 14 Z" fill="url(#body)" stroke="#fff" stroke-width="1.2"/>
  <polygon points="32,6 36,15 28,15" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "soul_lantern":
return `<g>
  <circle cx="32" cy="33" r="25" fill="url(#aura)"/>
  <path d="M26 12 L38 12 L36 17 L28 17 Z" fill="url(#metalGold)"/>
  <path d="M20 22 C16 33 20 44 26 47 L38 47 C44 44 48 33 44 22 C40 17 24 17 20 22 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.5"/>
  <ellipse cx="32" cy="33" rx="6.5" ry="9" fill="url(#core)" filter="url(#softGlow)"/>
  <path d="M28 48 L26 56 M32 48 L32 57 M36 48 L38 56" stroke="${accent}" stroke-width="1.6" stroke-linecap="round"/>
</g>`;
case "thunder_qilin":
return `<g>
  <circle cx="32" cy="33" r="26" fill="url(#aura)"/>
  <path d="M27 18 L22 8 M37 18 L42 8" stroke="url(#metalGold)" stroke-width="2" stroke-linecap="round"/>
  <polygon points="32,15 47,26 44,45 32,54 20,45 17,26" fill="url(#body)" stroke="#fff" stroke-width="1.5"/>
  <path d="M22 26 Q32 32 42 26 M21 36 Q32 42 43 36" stroke="url(#metalGold)" stroke-width="1.3" fill="none"/>
  <circle cx="26.5" cy="28" r="2.3" fill="url(#core)" filter="url(#softGlow)"/><circle cx="37.5" cy="28" r="2.3" fill="url(#core)" filter="url(#softGlow)"/>
  <polygon points="32,34 37,42 32,48 27,42" fill="url(#core)"/>
</g>`;
case "blood_bat":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <path d="M30 30 C18 14 5 18 7 34 C12 31 15 36 18 39 C22 35 26 37 30 34 Z" fill="url(#body)" stroke="${glow}" stroke-width="1.3"/>
  <path d="M34 30 C46 14 59 18 57 34 C52 31 49 36 46 39 C42 35 38 37 34 34 Z" fill="url(#body)" stroke="${glow}" stroke-width="1.3"/>
  <ellipse cx="32" cy="34" rx="5.5" ry="11.5" fill="url(#bodyDark)" stroke="${accent}" stroke-width="1.2"/>
  <polygon points="28,23 26,16 31,21" fill="url(#body)"/><polygon points="36,23 38,16 33,21" fill="url(#body)"/>
  <circle cx="30" cy="27" r="1.7" fill="url(#core)" filter="url(#softGlow)"/><circle cx="34" cy="27" r="1.7" fill="url(#core)" filter="url(#softGlow)"/>
</g>`;
case "void_serpent":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <path d="M20 50 C10 40 12 20 26 14 C40 8 54 20 50 36 C46 50 28 52 24 40 C21 31 30 24 38 28" fill="none" stroke="url(#body)" stroke-width="6.5" stroke-linecap="round"/>
  <polygon points="36,24 46,27 40,35 34,31" fill="url(#bodyDark)" stroke="${glow}" stroke-width="1.3"/>
  <circle cx="40.5" cy="28.5" r="2" fill="url(#core)" filter="url(#softGlow)"/>
  <circle cx="31" cy="33" r="4.5" fill="url(#core)" opacity="0.85"/>
</g>`;
case "crimson_crab":
return `<g>
  <circle cx="32" cy="34" r="25" fill="url(#aura)"/>
  <path d="M21 26 C11 19 9 11 17 11 C19 15 18 19 23 21 M43 26 C53 19 55 11 47 11 C45 15 46 19 41 21" fill="none" stroke="url(#body)" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="32" cy="37" rx="16" ry="12.5" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.6"/>
  <polygon points="32,27 40,36 32,45 24,36" fill="url(#core)" filter="url(#softGlow)" stroke="#fff" stroke-width="0.9"/>
  <circle cx="26" cy="28" r="2" fill="#fff"/><circle cx="38" cy="28" r="2" fill="#fff"/>
</g>`;
case "star_compass":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <circle cx="32" cy="32" r="19" fill="url(#bodyDark)" stroke="url(#metalGold)" stroke-width="2.1"/>
  <circle cx="32" cy="32" r="14" fill="none" stroke="${glow}" stroke-width="1" stroke-dasharray="3 3"/>
  <polygon points="32,10 36,28 54,32 36,36 32,54 28,36 10,32 28,28" fill="url(#body)" stroke="#fff" stroke-width="1.1"/>
  <circle cx="32" cy="32" r="5" fill="url(#core)" filter="url(#softGlow)" stroke="url(#metalGold)" stroke-width="1"/>
</g>`;
case "sun_crow":
return `<g>
  <circle cx="32" cy="32" r="26" fill="url(#aura)"/>
  <circle cx="32" cy="32" r="18" fill="url(#core)" opacity="0.28"/>
  <path d="M31 30 C18 13 5 16 8 30 C12 37 22 36 31 33 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.3"/>
  <path d="M33 30 C46 13 59 16 56 30 C52 37 42 36 33 33 Z" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.3"/>
  <path d="M32 14 L37 28 L32 50 L27 28 Z" fill="url(#bodyDark)" stroke="${glow}" stroke-width="1.2"/>
  <circle cx="32" cy="25" r="4.2" fill="url(#core)" filter="url(#softGlow)" stroke="#fff" stroke-width="0.9"/>
  <polygon points="32,9 35,16 29,16" fill="url(#metalGold)"/>
</g>`;
default:
return `<g>
  <circle cx="32" cy="32" r="24" fill="url(#aura)"/>
  <ellipse cx="32" cy="33" rx="13.5" ry="16.5" fill="url(#body)" stroke="url(#metalGold)" stroke-width="1.5"/>
  <circle cx="32" cy="32" r="5" fill="url(#core)" filter="url(#softGlow)"/>
  <circle cx="27.5" cy="23" r="2.1" fill="${glow}"/><circle cx="36.5" cy="23" r="2.1" fill="${glow}"/>
</g>`;
}
}
function _buildDetailOverlay(detail,glow,accent,c1,c2) {
if (detail==="stars") {
return `<g fill="${glow}" filter="url(#softGlow)" opacity="0.92">
  <path d="M13 13 L14.5 16.5 L18 18 L14.5 19.5 L13 23 L11.5 19.5 L8 18 L11.5 16.5 Z"/>
  <path d="M51 42 L52.2 44.8 L55 46 L52.2 47.2 L51 50 L49.8 47.2 L47 46 L49.8 44.8 Z"/>
  <circle cx="49" cy="15" r="1.4"/>
</g>`;
}
if (detail==="crown") {
return `<path d="M22 12.5 L25.5 5.5 L32 10 L38.5 5.5 L42 12.5 Z" fill="url(#metalGold)" stroke="#fff" stroke-width="0.9" filter="url(#softGlow)"/>`;
}
if (detail==="flames") {
return `<g filter="url(#softGlow)" opacity="0.9">
  <path d="M13 21 C11 16 14 12 14 12 C14 12 17 16 15 21 Z" fill="${glow}"/>
  <path d="M50 19 C48 14 51 10 51 10 C51 10 54 14 52 19 Z" fill="${accent}"/>
  <circle cx="51" cy="46" r="1.8" fill="${glow}"/>
</g>`;
}
if (detail==="frost") {
return `<g stroke="#fff" stroke-width="1.2" opacity="0.9" filter="url(#softGlow)">
  <path d="M12 12 L18 18 M18 12 L12 18 M15 10.5 L15 19.5"/>
  <path d="M47 46 L53 52 M53 46 L47 52"/>
</g>`;
}
if (detail==="lightning") {
return `<g stroke="${glow}" stroke-width="1.6" fill="none" filter="url(#softGlow)">
  <path d="M50 10 L44 19 L49 19 L44 28"/>
  <path d="M14 40 L19 46 L15 47 L18 53"/>
</g>`;
}
if (detail==="blood") {
return `<g opacity="0.9" filter="url(#softGlow)">
  <path d="M13 42 C16 46 16 50 13 50 C10 50 10 46 13 42 Z" fill="#ff3b30"/>
  <path d="M51 14 C53.5 18 53.5 21 51 21 C48.5 21 48.5 18 51 14 Z" fill="#ff6b6b"/>
</g>`;
}
if (detail==="poison") {
return `<g fill="#7ef7c4" opacity="0.88" filter="url(#softGlow)">
  <circle cx="13" cy="20" r="2.3"/><circle cx="51" cy="45" r="2.1"/><circle cx="49" cy="18" r="1.5"/>
</g>`;
}
if (detail==="chains") {
return `<path d="M12 49 Q32 58 52 49" stroke="url(#metalGold)" stroke-width="2.1" stroke-dasharray="4 2.5" fill="none"/>`;
}
if (detail==="runes") {
return `<g stroke="${glow}" stroke-width="1" opacity="0.72" fill="none">
  <circle cx="14" cy="16" r="2.5"/><circle cx="50" cy="48" r="2.5"/>
  <path d="M48 13 L53 18 M53 13 L48 18"/>
</g>`;
}
if (detail==="petals") {
return `<g fill="${glow}" opacity="0.85">
  <ellipse cx="13" cy="17" rx="3" ry="1.6" transform="rotate(-30 13 17)"/>
  <ellipse cx="51" cy="46" rx="3" ry="1.6" transform="rotate(25 51 46)"/>
  <circle cx="50" cy="16" r="1.4" fill="${accent}"/>
</g>`;
}
if (detail==="veins") {
return `<g stroke="${glow}" stroke-width="1.1" opacity="0.78" fill="none">
  <path d="M10 17 Q16 14 20 18"/><path d="M54 47 Q48 50 44 46"/>
</g>`;
}
if (detail==="wings2") {
return `<g stroke="#fff" stroke-width="1.2" opacity="0.78" fill="none">
  <path d="M9 14 Q15 11 20 16"/><path d="M55 14 Q49 11 44 16"/>
</g>`;
}
if (detail==="horns") {
return `<g fill="url(#metalGold)" opacity="0.9">
  <polygon points="12,14 16,12 14,17"/><polygon points="52,14 48,12 50,17"/>
</g>`;
}
if (detail==="halos") {
return `<circle cx="32" cy="32" r="24" fill="none" stroke="${glow}" stroke-width="1.1" stroke-dasharray="2 4" opacity="0.82" filter="url(#softGlow)"/>`;
}
return "";
}

function _buildRankFrame(rank,c2,accent) {
const r=Number(rank)||1;
if (r>=9) {
return `<g>
  <circle cx="32" cy="32" r="30.2" fill="none" stroke="url(#metalGold)" stroke-width="2" opacity="0.95"/>
  <circle cx="32" cy="32" r="27.2" fill="none" stroke="#fff7c2" stroke-width="1" stroke-dasharray="5 3" opacity="0.88"/>
  <g fill="url(#metalGold)" filter="url(#softGlow)">
    <polygon points="32,0.5 34.5,5.5 29.5,5.5"/><polygon points="32,63.5 34.5,58.5 29.5,58.5"/>
    <polygon points="0.5,32 5.5,34.5 5.5,29.5"/><polygon points="63.5,32 58.5,34.5 58.5,29.5"/>
    <circle cx="10.5" cy="10.5" r="2"/><circle cx="53.5" cy="10.5" r="2"/>
    <circle cx="10.5" cy="53.5" r="2"/><circle cx="53.5" cy="53.5" r="2"/>
  </g>
</g>`;
}
if (r>=8) {
return `<g>
  <circle cx="32" cy="32" r="30" fill="none" stroke="#85d7ff" stroke-width="1.8" opacity="0.92"/>
  <circle cx="32" cy="32" r="27" fill="none" stroke="url(#metalGold)" stroke-width="1" stroke-dasharray="6 3" opacity="0.78"/>
  <g fill="#ffd700">
    <circle cx="32" cy="2" r="1.8"/><circle cx="32" cy="62" r="1.8"/>
    <circle cx="2" cy="32" r="1.8"/><circle cx="62" cy="32" r="1.8"/>
  </g>
</g>`;
}
if (r>=6) {
const ringCol=r===7?"#ff6b6b" :"#4cd964";
return `<g>
  <circle cx="32" cy="32" r="30" fill="none" stroke="${ringCol}" stroke-width="1.6" opacity="0.88"/>
  <circle cx="32" cy="32" r="27.2" fill="none" stroke="#fff" stroke-width="0.7" stroke-dasharray="7 4" opacity="0.58"/>
</g>`;
}
if (r>=4) {
const col=r===5?"#ffd700" :"#d4af37";
return `<circle cx="32" cy="32" r="29.6" fill="none" stroke="${col}" stroke-width="1.35" opacity="0.72"/>`;
}
const mCol=r===3?"#7ef7c4" :(r===2?"#a8c4d9" :"#8c7856");
return `<circle cx="32" cy="32" r="29.6" fill="none" stroke="${mCol}" stroke-width="1.15" opacity="0.58"/>`;
}

Object.assign(global.VanCoGuArtData,{_buildShapeMarkup,_buildDetailOverlay,_buildRankFrame});
})(window);
