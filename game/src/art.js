// Small canvas painting helpers shared by every scene.
// All coordinates are in a scene's own 560x420 picture space.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function gradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function text(ctx, str, x, y, size, color, align = "center", weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function star(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function gear(ctx, x, y, r, teeth, color, holeColor, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.42);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = holeColor;
  ctx.fill();
  ctx.restore();
}

export function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function flower(ctx, x, y, r, petal, center) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, petal);
  }
  circle(ctx, x, y, r * 0.62, center);
}

export function bird(ctx, x, y, s, body, wing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 12, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  circle(ctx, 15, -9, 8, body);
  poly(ctx, [[22, -10], [32, -7], [22, -4]], "#e8a13a");
  ctx.beginPath();
  ctx.ellipse(-3, -2, 11, 6, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = wing;
  ctx.fill();
  circle(ctx, 17, -11, 2, "#1c2430");
  poly(ctx, [[-16, 2], [-30, -4], [-27, 8]], wing);
  ctx.restore();
}

export function lampPost(ctx, x, y, h, lit) {
  line(ctx, x, y, x, y - h, "#26313f", 6);
  fillRR(ctx, x - 13, y - h - 30, 26, 34, 5, "#26313f");
  if (lit) {
    glow(ctx, x, y - h - 13, 62, "rgba(255,196,86,0.55)");
    circle(ctx, x, y - h - 13, 9, "#ffd98a");
  } else {
    circle(ctx, x, y - h - 13, 9, "#8fa3b5");
  }
  poly(ctx, [[x - 18, y - h - 30], [x + 18, y - h - 30], [x, y - h - 46]], "#26313f");
}

export function windowPane(ctx, x, y, w, h, lit, frame = "#4a3220") {
  fillRR(ctx, x - 5, y - 5, w + 10, h + 10, 6, frame);
  fillRR(ctx, x, y, w, h, 3, lit ? "#ffd98a" : "#33506e");
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 0.9, "rgba(255,190,80,0.35)");
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 4);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 4);
}
