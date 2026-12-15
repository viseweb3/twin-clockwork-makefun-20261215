// Four hand-painted scenes. Each painter draws the original picture, and
// when `changed` is true it applies that scene's hidden differences.
// Difference hotspots live beside the painter that creates them, in the
// same 560x420 picture space, so a marker always lands on its change.

import {
  rr, fillRR, circle, ring, line, poly, gradient, glow, text, star,
  gear, leaf, flower, bird, lampPost, windowPane,
} from "./art.js";

export const PICTURE_W = 560;
export const PICTURE_H = 420;

function clockFace(ctx, x, y, r, hourAngle, minuteAngle) {
  circle(ctx, x, y, r + 9, "#6b4423");
  circle(ctx, x, y, r, "#f7ecd2");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx,
      x + Math.sin(a) * (r - (big ? 13 : 8)), y - Math.cos(a) * (r - (big ? 13 : 8)),
      x + Math.sin(a) * (r - 3), y - Math.cos(a) * (r - 3),
      "#4a3220", big ? 4 : 2);
  }
  line(ctx, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, "#26313f", 7);
  line(ctx, x, y, x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78, "#26313f", 5);
  circle(ctx, x, y, 6, "#c0392b");
}

function paintWorkshop(ctx, changed) {
  gradient(ctx, 0, 0, 560, 420, [[0, "#3d2c4e"], [0.72, "#5a3d55"], [1, "#2c1e33"]]);
  // floorboards and rug
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(0, 336, 560, 84);
  for (let x = 0; x < 560; x += 56) line(ctx, x, 336, x - 18, 420, "#3a2718", 3);
  ctx.beginPath();
  ctx.ellipse(280, 386, 190, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#8e3b4f";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(280, 386, 150, 21, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#c96f4a";
  ctx.fill();

  // arched window with the night outside
  fillRR(ctx, 36, 42, 118, 168, 52, "#2c1e33");
  fillRR(ctx, 46, 52, 98, 148, 44, "#1d2f52");
  circle(ctx, 116, 92, 17, "#f2e3b3");
  if (changed) circle(ctx, 108, 86, 15, "#1d2f52"); // crescent moon
  star(ctx, 70, 78, 6, "#ffe9a8");
  star(ctx, 86, 128, 5, "#ffe9a8");
  if (!changed) star(ctx, 128, 148, 6, "#ffe9a8");
  line(ctx, 95, 52, 95, 200, "#2c1e33", 6);
  line(ctx, 46, 128, 144, 128, "#2c1e33", 6);
  // plant on the sill
  poly(ctx, [[66, 214], [124, 214], [116, 240], [74, 240]], "#b4552d");
  leaf(ctx, 95, 214, 44, -2.2, "#3f7d4e");
  leaf(ctx, 95, 214, 50, -1.55, "#4c945e");
  leaf(ctx, 95, 214, 42, -0.9, "#3f7d4e");
  flower(ctx, 95, 176, 9, changed ? "#7fb3e0" : "#e56b8c", "#ffd166");

  // the great clock: hands tell a different time in the twin picture
  clockFace(ctx, 280, 128, 74,
    changed ? (9.7 / 12) * Math.PI * 2 : (4.15 / 12) * Math.PI * 2,
    changed ? (42 / 60) * Math.PI * 2 : (9 / 60) * Math.PI * 2);
  // pendulum case
  fillRR(ctx, 252, 212, 56, 104, 8, "#6b4423");
  fillRR(ctx, 260, 220, 40, 88, 6, "#2c1e33");
  const swing = changed ? 16 : -16;
  line(ctx, 280, 224, 280 + swing, 292, "#c9a227", 4);
  circle(ctx, 280 + swing, 298, 13, "#e8c766");

  // gears on the wall, one changes metal
  gear(ctx, 196, 84, 27, 9, "#c9a227", "#3d2c4e", 0.3);
  gear(ctx, 374, 78, 22, 8, changed ? "#7fb3e0" : "#b87333", "#3d2c4e", 0.9);
  gear(ctx, 408, 132, 16, 8, "#c9a227", "#3d2c4e", 0.1);

  // shelf of jars and books
  fillRR(ctx, 404, 196, 132, 10, 3, "#6b4423");
  const jarColors = ["#7fb3e0", "#e56b8c", "#8fd0a0"];
  jarColors.forEach((c, i) => {
    const x = 420 + i * 38;
    fillRR(ctx, x, 162, 28, 34, 7, c);
    fillRR(ctx, x + 4, 154, 20, 9, 3, "#4a3220");
  });
  if (!changed) circle(ctx, 434, 179, 6, "#ffffff");
  fillRR(ctx, 404, 282, 132, 10, 3, "#6b4423");
  const bookColors = changed
    ? ["#8e3b4f", "#33506e", "#c96f4a", "#3f7d4e"]
    : ["#8e3b4f", "#33506e", "#c96f4a", "#3f7d4e", "#7d5ba6"];
  bookColors.forEach((c, i) => fillRR(ctx, 412 + i * 24, 238, 19, 44, 3, c));

  // workbench with teapot, cup and tools
  fillRR(ctx, 150, 308, 260, 16, 4, "#6b4423");
  fillRR(ctx, 166, 324, 14, 44, 3, "#4a3220");
  fillRR(ctx, 380, 324, 14, 44, 3, "#4a3220");
  ctx.beginPath();
  ctx.ellipse(212, 292, 30, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#33506e";
  ctx.fill();
  poly(ctx, [[238, 286], [262, 274], [240, 300]], "#33506e");
  circle(ctx, 212, 272, 7, "#26313f");
  fillRR(ctx, 292, 290, 34, 18, 4, "#f7ecd2");
  ring(ctx, 332, 299, 8, "#f7ecd2", 4);
  if (!changed) {
    line(ctx, 302, 282, 298, 266, "rgba(255,255,255,0.75)", 3);
    line(ctx, 316, 282, 320, 266, "rgba(255,255,255,0.75)", 3);
  }
  gear(ctx, 362, 296, 13, 8, "#b87333", "#5a3d55", 0.5);
  // hanging key
  line(ctx, 470, 96, 470, 122, "#c9a227", 3);
  ring(ctx, 470, 134, 11, "#e8c766", 5);
  line(ctx, 470, 145, 470, 170, "#e8c766", 6);
  line(ctx, 470, 160, 484, 160, "#e8c766", 5);
  if (!changed) line(ctx, 470, 170, 482, 170, "#e8c766", 5);

  // the workshop cat, bow in one picture only
  ctx.beginPath();
  ctx.ellipse(112, 372, 42, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#e8913a";
  ctx.fill();
  circle(ctx, 146, 350, 20, "#e8913a");
  poly(ctx, [[132, 338], [136, 318], [148, 334]], "#e8913a");
  poly(ctx, [[152, 334], [164, 320], [166, 340]], "#e8913a");
  circle(ctx, 140, 348, 3, "#26313f");
  circle(ctx, 156, 348, 3, "#26313f");
  line(ctx, 72, 378, 44, 352, "#e8913a", 9);
  if (changed) {
    poly(ctx, [[146, 366], [128, 356], [130, 376]], "#c0392b");
    poly(ctx, [[146, 366], [164, 356], [162, 376]], "#c0392b");
    circle(ctx, 146, 366, 5, "#8e2434");
  }
  text(ctx, "TICK · TOCK · TEA", 280, 34, 19, "#f2e3b3");
}

function paintGreenhouse(ctx, changed) {
  gradient(ctx, 0, 0, 560, 420, [[0, "#f7b267"], [0.55, "#f4845f"], [1, "#7d4a63"]]);
  circle(ctx, 468, 74, 34, changed ? "#f2e3b3" : "#ffe3a3");
  if (changed) circle(ctx, 454, 64, 30, "#f7b267");
  // glasshouse frame
  poly(ctx, [[70, 150], [280, 52], [490, 150], [490, 392], [70, 392]], "rgba(190,230,220,0.30)");
  line(ctx, 70, 150, 280, 52, "#2e4a3e", 8);
  line(ctx, 280, 52, 490, 150, "#2e4a3e", 8);
  line(ctx, 70, 150, 70, 392, "#2e4a3e", 8);
  line(ctx, 490, 150, 490, 392, "#2e4a3e", 8);
  line(ctx, 70, 392, 490, 392, "#2e4a3e", 8);
  for (const x of [140, 210, 280, 350, 420]) line(ctx, x, x === 280 ? 52 : 118, x, 392, "rgba(46,74,62,0.65)", 4);
  line(ctx, 70, 250, 490, 250, "rgba(46,74,62,0.65)", 4);
  // ground
  ctx.fillStyle = "#3c5a44";
  ctx.fillRect(0, 392, 560, 28);
  poly(ctx, [[238, 420], [322, 420], [296, 392], [264, 392]], "#c9b18c");

  // big monstera-style plant, left
  poly(ctx, [[96, 330], [168, 330], [156, 392], [108, 392]], "#b4552d");
  fillRR(ctx, 92, 318, 80, 16, 4, "#8e3f20");
  for (const [len, ang] of [[96, -2.35], [118, -1.85], [124, -1.35], [96, -0.8]]) {
    leaf(ctx, 132, 322, len, ang, "#2f7d4f");
  }
  flower(ctx, 84, 238, 10, "#e56b8c", "#ffd166");
  if (!changed) flower(ctx, 196, 214, 9, "#f2e3b3", "#e8913a");

  // tomato vine on a trellis, right
  line(ctx, 428, 392, 428, 196, "#6b4423", 6);
  line(ctx, 486, 392, 486, 196, "#6b4423", 6);
  for (const y of [236, 286, 336]) line(ctx, 428, y, 486, y, "#6b4423", 4);
  leaf(ctx, 440, 300, 52, -0.6, "#3f945e");
  leaf(ctx, 478, 262, 48, -2.5, "#2f7d4f");
  leaf(ctx, 446, 224, 44, -1.1, "#3f945e");
  circle(ctx, 448, 318, 13, "#d64541");
  circle(ctx, 474, 282, 12, changed ? "#8fd0a0" : "#d64541");
  circle(ctx, 456, 244, 11, "#d64541");

  // centre bench of seedlings
  fillRR(ctx, 196, 330, 168, 14, 4, "#6b4423");
  fillRR(ctx, 210, 344, 12, 48, 3, "#4a3220");
  fillRR(ctx, 338, 344, 12, 48, 3, "#4a3220");
  const pots = changed ? [214, 262, 310] : [214, 246, 278, 310];
  for (const x of pots) {
    poly(ctx, [[x, 306], [x + 28, 306], [x + 23, 330], [x + 5, 330]], "#c96f4a");
    leaf(ctx, x + 14, 306, 30, -2.2, "#4c945e");
    leaf(ctx, x + 14, 306, 34, -1.5, "#3f7d4e");
    leaf(ctx, x + 14, 306, 28, -0.85, "#4c945e");
  }
  // watering can, recoloured in the twin
  ctx.beginPath();
  ctx.ellipse(392, 368, 30, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = changed ? "#c0392b" : "#33506e";
  ctx.fill();
  poly(ctx, [[366, 360], [332, 338], [340, 328], [372, 348]], changed ? "#c0392b" : "#33506e");
  ring(ctx, 398, 344, 15, changed ? "#c0392b" : "#33506e", 6);
  // hanging lanterns, one goes dark
  for (const [x, lit] of [[168, true], [280, !changed], [392, true]]) {
    line(ctx, x, x === 280 ? 60 : 104, x, 140, "#2e4a3e", 3);
    if (lit) glow(ctx, x, 158, 46, "rgba(255,210,110,0.6)");
    fillRR(ctx, x - 13, 140, 26, 34, 8, lit ? "#ffd166" : "#8fa3b5");
    fillRR(ctx, x - 16, 134, 32, 8, 3, "#2e4a3e");
  }
  // butterflies and a bird on the roof beam
  const butterfly = (x, y, c) => {
    ctx.beginPath(); ctx.ellipse(x - 9, y, 10, 6, -0.6, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 9, y, 10, 6, 0.6, 0, Math.PI * 2); ctx.fill();
    line(ctx, x, y - 7, x, y + 8, "#26313f", 3);
  };
  butterfly(238, 196, "#7fb3e0");
  if (!changed) butterfly(330, 176, "#e56b8c");
  bird(ctx, 356, 128, 0.85, "#33506e", "#7fb3e0");
  if (changed) bird(ctx, 118, 158, 0.7, "#8e3b4f", "#e56b8c");
  fillRR(ctx, 214, 230, 132, 36, 6, "#2e4a3e");
  fillRR(ctx, 218, 234, 124, 28, 4, "#f7ecd2");
  text(ctx, changed ? "GROW SLOW" : "GROW SLOWLY", 280, 249, 16, "#2e4a3e");
}

function paintHarbour(ctx, changed) {
  gradient(ctx, 0, 0, 560, 300, [[0, "#a8d8ea"], [1, "#f7e8c3"]]);
  circle(ctx, 76, 66, 30, "#ffd166");
  glow(ctx, 76, 66, 90, "rgba(255,209,102,0.45)");
  // sea and quay
  ctx.fillStyle = "#3e7ca6";
  ctx.fillRect(0, 292, 560, 128);
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % 540 + 10;
    const y = 308 + ((i * 37) % 96);
    line(ctx, x, y, x + 26, y, "rgba(255,255,255,0.55)", 3);
  }
  ctx.fillStyle = "#9c8465";
  ctx.fillRect(0, 276, 560, 22);

  // bakery building
  fillRR(ctx, 300, 108, 220, 172, 6, "#f2e3c9");
  poly(ctx, [[288, 112], [410, 58], [532, 112]], "#b4552d");
  // striped awning, stripes swap colour
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = (i % 2 === 0) !== changed ? "#c0392b" : "#f7ecd2";
    ctx.fillRect(312 + i * 24, 168, 24, 30);
  }
  poly(ctx, [[306, 168], [514, 168], [500, 198], [320, 198]], "rgba(0,0,0,0.08)");
  windowPane(ctx, 326, 214, 62, 52, true);
  fillRR(ctx, 430, 206, 58, 74, 6, "#6b4423");
  circle(ctx, 478, 244, 5, "#e8c766");
  windowPane(ctx, 324, 116, 44, 38, changed);
  text(ctx, "MORNING CRUMB", 448, 136, 20, "#6b4423");
  // bread loaves in the window
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(342 + i * 18, 252, 10, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#d99a4e";
    ctx.fill();
  }
  // crates of apples by the door
  fillRR(ctx, 496, 248, 48, 32, 4, "#8a6238");
  for (let i = 0; i < 4; i++) circle(ctx, 506 + i * 11, 246, 7, changed ? "#8fd0a0" : "#d64541");

  // lighthouse on the point
  poly(ctx, [[36, 280], [58, 140], [86, 140], [104, 280]], "#f7ecd2");
  poly(ctx, [[44, 226], [98, 226], [102, 258], [40, 258]], "#c0392b");
  poly(ctx, [[52, 172], [90, 172], [94, 200], [48, 200]], "#c0392b");
  fillRR(ctx, 54, 112, 36, 30, 4, "#26313f");
  circle(ctx, 72, 127, 10, changed ? "#8fa3b5" : "#ffd166");
  if (!changed) {
    glow(ctx, 72, 127, 70, "rgba(255,209,102,0.55)");
    poly(ctx, [[82, 120], [196, 96], [196, 150], [82, 136]], "rgba(255,227,163,0.35)");
  }
  poly(ctx, [[48, 112], [96, 112], [72, 88]], "#26313f");

  // fishing boat, sail recoloured
  poly(ctx, [[150, 348], [268, 348], [244, 382], [172, 382]], "#8e3b4f");
  fillRR(ctx, 150, 340, 118, 10, 3, "#6b4423");
  line(ctx, 208, 342, 208, 238, "#4a3220", 6);
  poly(ctx, [[214, 246], [214, 336], [262, 336]], changed ? "#7fb3e0" : "#f7ecd2");
  poly(ctx, [[202, 258], [202, 336], [164, 336]], "#e8dcc0");
  poly(ctx, [[208, 238], [236, 246], [208, 256]], changed ? "#f7ecd2" : "#c0392b");
  circle(ctx, 190, 364, 7, "#f7ecd2");
  circle(ctx, 218, 364, 7, "#f7ecd2");
  if (!changed) circle(ctx, 246, 364, 7, "#f7ecd2");

  // gulls
  const gull = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x - 12 * s, y, 12 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.strokeStyle = "#33506e";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 12 * s, y, 12 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  };
  gull(180, 84, 1);
  gull(248, 60, 0.8);
  if (!changed) gull(150, 132, 0.9);
  // harbour cat on a barrel
  fillRR(ctx, 120, 232, 40, 48, 8, "#8a6238");
  line(ctx, 120, 248, 160, 248, "#6b4423", 4);
  line(ctx, 120, 266, 160, 266, "#6b4423", 4);
  ctx.beginPath();
  ctx.ellipse(140, 222, 20, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#26313f";
  ctx.fill();
  circle(ctx, 156, 210, 11, "#26313f");
  poly(ctx, [[148, 203], [150, 190], [158, 200]], "#26313f");
  poly(ctx, [[160, 200], [168, 190], [169, 204]], "#26313f");
  circle(ctx, 153, 209, 2, "#ffd166");
  circle(ctx, 161, 209, 2, "#ffd166");
  if (changed) ring(ctx, 156, 219, 8, "#e56b8c", 4);
  lampPost(ctx, 282, 282, 84, false);
}

function paintObservatory(ctx, changed) {
  gradient(ctx, 0, 0, 560, 420, [[0, "#101b33"], [0.7, "#1d2f52"], [1, "#2c3e63"]]);
  // starfield, a few stars move house
  const stars = [[40, 50], [110, 96], [170, 40], [238, 78], [320, 36], [402, 66], [486, 44], [528, 110], [66, 160], [470, 150]];
  stars.forEach(([x, y], i) => star(ctx, x, y, i % 3 === 0 ? 6 : 4, "#ffe9a8"));
  star(ctx, 356, 118, 7, "#ffffff");
  // moon, phase changes
  circle(ctx, 92, 78, 32, "#f2e3b3");
  if (changed) circle(ctx, 110, 68, 28, "#14223f");
  circle(ctx, 80, 88, 6, "#e0cf9e");
  circle(ctx, 100, 62, 4, "#e0cf9e");
  // ringed planet
  circle(ctx, 462, 92, 24, changed ? "#e56b8c" : "#e8a13a");
  ctx.beginPath();
  ctx.ellipse(462, 92, 46, 13, -0.35, 0, Math.PI * 2);
  ctx.strokeStyle = "#f2e3b3";
  ctx.lineWidth = 6;
  ctx.stroke();
  // comet in one picture only
  if (!changed) {
    line(ctx, 250, 150, 316, 104, "rgba(168,216,234,0.8)", 5);
    line(ctx, 258, 162, 322, 116, "rgba(168,216,234,0.45)", 4);
    circle(ctx, 322, 108, 8, "#ffffff");
    glow(ctx, 322, 108, 40, "rgba(168,216,234,0.6)");
  }

  // hill and observatory
  ctx.beginPath();
  ctx.ellipse(280, 470, 380, 110, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#22331f";
  ctx.fill();
  fillRR(ctx, 176, 252, 208, 140, 8, "#e8dcc0");
  // dome with an open slit
  ctx.beginPath();
  ctx.arc(280, 256, 104, Math.PI, 0);
  ctx.fillStyle = "#33506e";
  ctx.fill();
  poly(ctx, [[262, 256], [292, 158], [322, 166], [306, 256]], "#101b33");
  // telescope poking out, repainted in the twin
  ctx.save();
  ctx.translate(300, 214);
  ctx.rotate(changed ? -0.32 : -0.62);
  fillRR(ctx, -14, -96, 30, 104, 10, changed ? "#c0392b" : "#c9a227");
  fillRR(ctx, -18, -108, 38, 18, 6, "#26313f");
  fillRR(ctx, -8, 4, 18, 26, 5, "#26313f");
  ctx.restore();
  windowPane(ctx, 206, 292, 46, 56, true);
  windowPane(ctx, 316, 292, 46, 56, changed);
  fillRR(ctx, 262, 316, 38, 76, 14, "#6b4423");
  circle(ctx, 292, 356, 4, "#e8c766");
  text(ctx, "STARGAZER HILL", 280, 276, 16, "#4a3220");

  // path of stepping stones, one stone goes missing
  const stones = changed ? [[280, 404], [262, 420]] : [[280, 400], [266, 414], [286, 426]];
  for (const [x, y] of stones) {
    ctx.beginPath();
    ctx.ellipse(x, y, 20, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#8fa3b5";
    ctx.fill();
  }
  // pine trees and an owl
  const pine = (x, y, s) => {
    fillRR(ctx, x - 5 * s, y - 26 * s, 10 * s, 28 * s, 3, "#4a3220");
    poly(ctx, [[x - 34 * s, y - 20 * s], [x + 34 * s, y - 20 * s], [x, y - 84 * s]], "#2f5d3e");
    poly(ctx, [[x - 26 * s, y - 58 * s], [x + 26 * s, y - 58 * s], [x, y - 112 * s]], "#3f7d4e");
  };
  pine(92, 398, 1);
  pine(472, 402, 1.15);
  pine(140, 410, 0.75);
  // owl on the left pine, eyes open or shut
  ctx.beginPath();
  ctx.ellipse(92, 300, 17, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#8a6238";
  ctx.fill();
  circle(ctx, 85, 292, 7, "#f7ecd2");
  circle(ctx, 99, 292, 7, "#f7ecd2");
  if (changed) {
    line(ctx, 80, 292, 90, 292, "#26313f", 3);
    line(ctx, 94, 292, 104, 292, "#26313f", 3);
  } else {
    circle(ctx, 85, 292, 3, "#26313f");
    circle(ctx, 99, 292, 3, "#26313f");
  }
  poly(ctx, [[88, 300], [96, 300], [92, 307]], "#e8a13a");
  // star chart on an easel
  poly(ctx, [[408, 392], [428, 322], [448, 392]], "#6b4423");
  fillRR(ctx, 398, 300, 62, 52, 4, "#f7ecd2");
  star(ctx, 416, 318, 6, "#33506e");
  star(ctx, 442, 332, 5, "#33506e");
  line(ctx, 416, 318, 442, 332, "#33506e", 2);
  if (!changed) star(ctx, 424, 342, 5, "#c0392b");
  lampPost(ctx, 160, 398, 76, true);
  flower(ctx, 500, 388, 8, changed ? "#7fb3e0" : "#e56b8c", "#ffd166");
  flower(ctx, 52, 396, 7, "#f2e3b3", "#e8913a");
}

export const SCENES = [
  {
    id: "workshop",
    title: "The Clockmaker's Workshop",
    subtitle: "Tea is poured, the cat is innocent, and time itself is lying.",
    seconds: 150,
    paint: paintWorkshop,
    differences: [
      { x: 116, y: 92, r: 34, label: "The moon turned crescent" },
      { x: 128, y: 148, r: 30, label: "A window star vanished" },
      { x: 95, y: 176, r: 32, label: "The sill flower changed colour" },
      { x: 280, y: 128, r: 62, label: "The great clock tells another time" },
      { x: 374, y: 78, r: 40, label: "A brass gear turned blue" },
      { x: 434, y: 179, r: 30, label: "The blue jar lost its shine" },
      { x: 516, y: 260, r: 34, label: "A purple book left the shelf" },
      { x: 309, y: 280, r: 36, label: "The tea stopped steaming" },
      { x: 476, y: 156, r: 34, label: "The hanging key lost a tooth" },
      { x: 146, y: 366, r: 36, label: "The cat gained a red bow" },
    ],
  },
  {
    id: "greenhouse",
    title: "Greenhouse at Dusk",
    subtitle: "Everything is growing — including the list of things that moved.",
    seconds: 140,
    paint: paintGreenhouse,
    differences: [
      { x: 468, y: 74, r: 46, label: "The sun became a crescent moon" },
      { x: 196, y: 214, r: 32, label: "A pale flower disappeared" },
      { x: 474, y: 282, r: 32, label: "A tomato is still green" },
      { x: 262, y: 318, r: 36, label: "A seedling pot went missing" },
      { x: 392, y: 362, r: 48, label: "The watering can turned red" },
      { x: 280, y: 156, r: 38, label: "The middle lantern went dark" },
      { x: 330, y: 176, r: 32, label: "A pink butterfly fluttered off" },
      { x: 118, y: 158, r: 40, label: "A second bird arrived" },
      { x: 280, y: 248, r: 52, label: "The sign lost two letters" },
    ],
  },
  {
    id: "harbour",
    title: "Harbour Bakery, First Light",
    subtitle: "Warm bread, cold sea, and a lighthouse with a secret.",
    seconds: 130,
    paint: paintHarbour,
    differences: [
      { x: 410, y: 183, r: 62, label: "The awning stripes swapped" },
      { x: 346, y: 135, r: 40, label: "The upstairs window lit up" },
      { x: 522, y: 246, r: 36, label: "The apples turned green" },
      { x: 72, y: 127, r: 48, label: "The lighthouse lamp went out" },
      { x: 238, y: 292, r: 52, label: "The big sail turned blue" },
      { x: 222, y: 246, r: 34, label: "The pennant changed colour" },
      { x: 246, y: 364, r: 30, label: "A porthole vanished" },
      { x: 150, y: 132, r: 38, label: "A gull flew away" },
      { x: 156, y: 219, r: 32, label: "The harbour cat got a collar" },
    ],
  },
  {
    id: "observatory",
    title: "Stargazer Hill Observatory",
    subtitle: "The telescope is aimed, the owl is watching, the sky is edited.",
    seconds: 120,
    paint: paintObservatory,
    differences: [
      { x: 92, y: 78, r: 48, label: "The moon changed phase" },
      { x: 462, y: 92, r: 54, label: "The ringed planet turned pink" },
      { x: 296, y: 122, r: 42, label: "The comet disappeared" },
      { x: 322, y: 182, r: 46, label: "The telescope swung and reddened" },
      { x: 339, y: 320, r: 44, label: "A window went dark" },
      { x: 286, y: 420, r: 36, label: "A stepping stone is missing" },
      { x: 92, y: 296, r: 38, label: "The owl fell asleep" },
      { x: 424, y: 342, r: 32, label: "A red star left the chart" },
      { x: 500, y: 388, r: 30, label: "The hill flower changed colour" },
    ],
  },
];
