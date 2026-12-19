/* The eight avatars: line drawings in a -60..60 box, drawn in currentColor. */
(function (root) {
  'use strict';
  const D = '<circle cx="X" cy="Y" r="2.8" fill="currentColor" stroke="none"/>';
  const dot = (x, y) => D.replace('X', x).replace('Y', y);
  const A = [
    { id: 'porcupine', name: 'Porcupine', color: '#d9a066', svg:
      '<path d="M-44 22 Q-50 -30 0 -34 Q44 -34 46 10 Q48 26 30 26 L-34 26 Q-44 26 -44 22Z"/>' +
      '<path d="M-38 -10 L-54 -24 M-30 -22 L-40 -42 M-16 -30 L-20 -52 M0 -34 L2 -56 M16 -32 L22 -52 M30 -26 L42 -44 M-44 6 L-60 0"/>' +
      dot(22, -6) + '<circle cx="47" cy="6" r="3.5" fill="currentColor" stroke="none"/>' +
      '<path d="M24 10 Q32 16 40 12"/><path d="M-22 26 L-22 34 M18 26 L18 34"/>' },
    { id: 'snowman', name: 'Snowman', color: '#dfeaf7', svg:
      '<circle cx="0" cy="18" r="30"/><circle cx="0" cy="-26" r="20"/>' +
      '<path d="M-22 -44 L22 -44 M-13 -44 L-13 -66 L13 -66 L13 -44"/>' +
      dot(-7, -30) + dot(7, -30) +
      '<path d="M0 -24 L16 -21 L0 -19"/><path d="M-8 -14 Q0 -9 8 -14"/>' +
      '<path d="M-18 -6 Q0 2 18 -6 M10 -3 L14 12"/>' + dot(0, 12) + dot(0, 26) +
      '<path d="M-28 10 L-46 -6 M28 10 L46 -6"/>' },
    { id: 'pizza', name: 'Pizza', color: '#f2b134', svg:
      '<path d="M-40 -36 L0 50 L40 -36"/><path d="M-46 -34 Q0 -58 46 -34 Q48 -26 40 -24 Q0 -44 -40 -24 Q-48 -26 -46 -34Z"/>' +
      dot(-10, -10) + dot(10, -10) +
      '<path d="M-8 0 Q0 7 8 0"/><circle cx="-18" cy="-22" r="5"/><circle cx="14" cy="16" r="5"/><circle cx="-4" cy="30" r="4"/><circle cx="22" cy="-24" r="4"/>' },
    { id: 'beaver', name: 'Beaver', color: '#c98552', svg:
      '<path d="M26 30 Q52 40 50 16 Q48 0 34 8"/>' +
      '<circle cx="-18" cy="-36" r="8"/><circle cx="18" cy="-36" r="8"/>' +
      '<ellipse cx="0" cy="-4" rx="32" ry="34"/>' +
      dot(-11, -14) + dot(11, -14) +
      '<ellipse cx="0" cy="-2" rx="6" ry="4" fill="currentColor" stroke="none"/>' +
      '<path d="M-8 4 Q0 10 8 4"/><path d="M-5 8 L-5 18 L5 18 L5 8 M0 9 L0 18"/>' },
    { id: 'moon', name: 'Moon', color: '#f3e3a1', svg:
      /* outer circle r=48 at the origin; the bite is a circle r=40 centered at (22,-10) */
      '<path d="M 7.7 -47.4 A 48 48 0 1 0 40.8 25.3 A 40 40 0 1 1 7.7 -47.4 Z"/>' +
      dot(-26, -6) + '<path d="M-36 -16 Q-30 -20 -22 -17"/><path d="M-34 8 Q-26 15 -18 9"/>' +
      '<path d="M40 -44 L43 -37 L50 -35 L43 -32 L40 -25 L37 -32 L30 -35 L37 -37Z"/>' },
    { id: 'banana', name: 'Banana', color: '#f7d84a', svg:
      '<path d="M-38 -34 Q-60 24 -6 44 Q34 56 56 20 Q46 12 36 16 Q10 26 -6 12 Q-20 0 -20 -32 Z"/>' +
      '<path d="M-38 -34 L-38 -46 L-26 -46 L-20 -32"/><path d="M56 20 L60 22"/>' +
      dot(-34, 6) + dot(-20, 18) + '<path d="M-36 20 Q-30 30 -18 30"/>' },
    { id: 'duck', name: 'Duck', color: '#9ad3c2', svg:
      '<path d="M-30 12 Q-34 42 -2 44 L24 44 Q46 42 48 18 Q50 6 56 2 Q42 2 34 10 Q28 14 16 12 L-10 12"/>' +
      '<circle cx="-14" cy="-16" r="22"/>' +
      '<path d="M-34 -14 Q-56 -18 -58 -8 Q-56 -2 -34 -6"/><path d="M-36 -10 L-54 -10"/>' +
      dot(-20, -22) +
      '<path d="M0 24 Q14 34 28 22"/>' +
      '<path d="M-12 -38 Q-8 -48 -2 -42"/>' },
    { id: 'flower', name: 'Flower', color: '#f29bb8', svg:
      '<path d="M0 22 L0 54 M0 40 Q-18 28 -26 36 Q-14 46 0 42"/>' +
      '<circle cx="0" cy="-36" r="13"/><circle cx="27" cy="-14" r="13"/><circle cx="20" cy="16" r="13"/><circle cx="-20" cy="16" r="13"/><circle cx="-27" cy="-14" r="13"/>' +
      '<circle cx="0" cy="-6" r="20" fill="var(--av-bg, #111)"/>' +
      dot(-7, -10) + dot(7, -10) + '<path d="M-7 0 Q0 6 7 0"/>' },
  ];
  function avatarSVG(id, opts) {
    opts = opts || {};
    const a = A.find(x => x.id === id); if (!a) return '';
    const w = opts.stroke || 3;
    return '<svg class="avatar" viewBox="-64 -64 128 128" style="color:' + (opts.color || a.color) +
      '" aria-label="' + a.name + '"><g fill="none" stroke="currentColor" stroke-width="' + w +
      '" stroke-linecap="round" stroke-linejoin="round">' + a.svg + '</g></svg>';
  }
  root.AVATARS = A;
  root.avatarSVG = avatarSVG;
})(typeof window !== 'undefined' ? window : globalThis);
