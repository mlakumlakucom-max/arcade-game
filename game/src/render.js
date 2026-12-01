// Everything the eye sees: the night garden, the moth, the bats and webs,
// the HUD (score on top, wings in a corner, night number, quota bar), and
// the title, pause and game-over screens. All art is drawn on canvas.
import { BAT, FIELD, MOTH, ORB } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStar(ctx, x, y, r, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawGarden(ctx, world, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#1a1446');
  sky.addColorStop(1, '#2a1a4d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Moon with a soft halo.
  const moonX = FIELD.width - 150;
  const moonY = 92;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 120);
  halo.addColorStop(0, 'rgba(255, 240, 180, 0.35)');
  halo.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 130, moonY - 130, 260, 260);
  ctx.fillStyle = '#ffedb0';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 190, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(moonX - 14, moonY - 8, 9, 0, Math.PI * 2);
  ctx.arc(moonX + 12, moonY + 12, 6, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars.
  for (let i = 0; i < 60; i += 1) {
    const sx = ((i * 173) % FIELD.width) + 20;
    const sy = ((i * 97) % 300) + 16;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + i * 1.7));
    drawStar(ctx, sx, sy, 1.6, '#ffffff', tw * 0.8);
  }

  // Rolling hills at the bottom.
  ctx.fillStyle = '#141b2e';
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height - 120);
  ctx.quadraticCurveTo(320, FIELD.height - 200, 640, FIELD.height - 120);
  ctx.quadraticCurveTo(960, FIELD.height - 60, FIELD.width, FIELD.height - 140);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();

  // Fireflies drifting over the grass.
  for (let i = 0; i < 12; i += 1) {
    const fx = ((i * 211 + time * 12) % (FIELD.width + 40)) - 20;
    const fy = FIELD.height - 90 - ((i * 53) % 110) + Math.sin(time * 0.9 + i) * 10;
    drawStar(ctx, fx, fy, 2.4, '#c9f27a', 0.4 + 0.5 * Math.abs(Math.sin(time * 2 + i * 2)));
  }

  // Flowers along the grass, swaying and glowing softly.
  for (const flower of world.flowers) {
    const sway = Math.sin(time * 1.2 + flower.phase) * 4;
    ctx.strokeStyle = '#3f7d4e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(flower.x, FIELD.height - 8);
    ctx.quadraticCurveTo(flower.x + sway, flower.y + 16, flower.x + sway, flower.y);
    ctx.stroke();
    ctx.fillStyle = flower.color;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2 + flower.phase * 0.2;
      ctx.beginPath();
      ctx.arc(flower.x + sway + Math.cos(a) * flower.size * 0.55, flower.y + Math.sin(a) * flower.size * 0.55, flower.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(flower.x + sway, flower.y, flower.size * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOrb(ctx, orb, time) {
  const fading = orb.age > orb.life - 2.5;
  const blink = fading ? (Math.sin(time * 14) > 0 ? 1 : 0.35) : 1;
  ctx.globalAlpha = blink;
  const glow = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, orb.radius * 2.6);
  glow.addColorStop(0, orb.hue);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = blink * 0.45;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, orb.radius * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = blink;
  ctx.fillStyle = orb.hue;
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(orb.x - 4, orb.y - 5, orb.radius * 0.32, 0, Math.PI * 2);
  ctx.fill();
  if (orb.kind === 'moonpetal') {
    ctx.strokeStyle = '#fff7cc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.radius + 5 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7a5c00';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', orb.x, orb.y + 1);
  }
  ctx.globalAlpha = 1;
}

function drawBat(ctx, bat) {
  const flap = Math.sin(bat.flap) * 0.9;
  const dir = bat.vx > 0 ? 1 : -1;
  ctx.save();
  ctx.translate(bat.x, bat.y);
  ctx.scale(dir, 1);
  ctx.fillStyle = '#3b2d5c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-26, -22 - flap * 16, -48, -6 - flap * 22);
  ctx.quadraticCurveTo(-24, 4, -12, 2);
  ctx.quadraticCurveTo(-6, 10, 0, 4);
  ctx.quadraticCurveTo(6, 10, 12, 2);
  ctx.quadraticCurveTo(24, 4, 48, -6 - flap * 22);
  ctx.quadraticCurveTo(26, -22 - flap * 16, 0, 0);
  ctx.fill();
  ctx.fillStyle = '#241a3d';
  ctx.beginPath();
  ctx.arc(14, -4, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a3d';
  ctx.beginPath();
  ctx.moveTo(8, -12);
  ctx.lineTo(11, -22);
  ctx.lineTo(15, -12);
  ctx.closePath();
  ctx.moveTo(15, -12);
  ctx.lineTo(19, -21);
  ctx.lineTo(22, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff5d5d';
  ctx.beginPath();
  ctx.arc(17, -5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWeb(ctx, web, time) {
  const sway = Math.sin(web.sway) * 6;
  ctx.strokeStyle = 'rgba(220, 230, 255, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(web.x - 40, 56);
  ctx.lineTo(web.x + sway, web.y);
  ctx.moveTo(web.x + 40, 56);
  ctx.lineTo(web.x + sway, web.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220, 230, 255, 0.55)';
  for (let ring = 1; ring <= 3; ring += 1) {
    ctx.beginPath();
    ctx.arc(web.x + sway, web.y, (web.radius / 3) * ring, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let spoke = 0; spoke < 8; spoke += 1) {
    const a = (spoke / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(web.x + sway, web.y);
    ctx.lineTo(web.x + sway + Math.cos(a) * web.radius, web.y + Math.sin(a) * web.radius);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath();
  ctx.arc(web.x + sway - 8, web.y + 6, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawPower(ctx, power) {
  const y = power.y + Math.sin(power.bob) * 5;
  const colors = { lantern: '#ffd166', moonbeam: '#9db8ff', dewdrop: '#7bdff2' };
  const color = colors[power.kind];
  const glow = ctx.createRadialGradient(power.x, y, 2, power.x, y, 34);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(power.x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(power.x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14213d';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(power.kind === 'lantern' ? '◉' : power.kind === 'moonbeam' ? '☾' : '+', power.x, y + 1);
  ctx.fillStyle = '#ffffff';
  ctx.font = '11px sans-serif';
  ctx.fillText(power.kind.toUpperCase(), power.x, y + 30);
}

function drawMoth(ctx, moth, time) {
  const blink = time < moth.invulnerableUntil && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(moth.x, moth.y);
  if (blink) ctx.globalAlpha = 0.35;
  // Glow.
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 64);
  glow.addColorStop(0, 'rgba(255, 240, 160, 0.5)');
  glow.addColorStop(1, 'rgba(255, 240, 160, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.fill();
  // Wings, flapping.
  const flap = Math.sin(moth.wingPhase) * 0.55;
  ctx.fillStyle = '#ffd166';
  ctx.save();
  ctx.rotate(-0.5 - flap);
  ctx.beginPath();
  ctx.ellipse(-14, -12, 20, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.5 + flap);
  ctx.beginPath();
  ctx.ellipse(14, -12, 20, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Lower wings.
  ctx.fillStyle = '#ff9f5a';
  ctx.beginPath();
  ctx.ellipse(-12, 10, 13, 8, -0.5, 0, Math.PI * 2);
  ctx.ellipse(12, 10, 13, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Body and head.
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath();
  ctx.ellipse(0, 2, 8, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -14, 7, 0, Math.PI * 2);
  ctx.fill();
  // Antennae.
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, -19);
  ctx.quadraticCurveTo(-10, -30, -14, -32);
  ctx.moveTo(3, -19);
  ctx.quadraticCurveTo(10, -30, 14, -32);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(-3, -15, 2, 0, Math.PI * 2);
  ctx.arc(3, -15, 2, 0, Math.PI * 2);
  ctx.fill();
  // Lantern ring while the magnet lasts.
  if (time < moth.lanternUntil) {
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  // Top bar: night on the left, score in the centre, wings on the right.
  ctx.fillStyle = 'rgba(10, 12, 34, 0.55)';
  roundRect(ctx, 12, 10, FIELD.width - 24, 72, 12);
  ctx.fill();

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`NIGHT ${world.night}`, 30, 32);
  ctx.fillStyle = '#c9c9ff';
  ctx.font = '15px sans-serif';
  ctx.fillText(`quota ${world.collected}/${world.quota} nectar`, 30, 58);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCORE ${world.score}`, FIELD.width / 2, 30);
  // Quota progress bar under the score, combo text beneath it.
  const barW = 220;
  const barX = FIELD.width / 2 - barW / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, barX, 44, barW, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#90f1a5';
  roundRect(ctx, barX, 44, barW * Math.min(1, world.collected / world.quota), 8, 4);
  ctx.fill();
  if (world.combo > 1) {
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, FIELD.width / 2, 68);
  }

  // Wings in the top-right corner.
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#c9c9ff';
  ctx.fillText('WINGS', FIELD.width - 34, 26);
  for (let i = 0; i < MOTH.maxWings; i += 1) {
    const x = FIELD.width - 44 - i * 30;
    const y = 50;
    ctx.fillStyle = i < world.wings ? '#ff5d8f' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 12, x, y - 4);
    ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }
  ctx.textAlign = 'left';
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of world.floaters) {
    ctx.globalAlpha = 1 - f.age / f.life;
    ctx.fillStyle = f.color;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawOverlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(8, 10, 30, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, FIELD.width / 2, FIELD.height / 2 - 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, FIELD.width / 2, FIELD.height / 2 - 40 + i * 36);
  });
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, world, screen, time) {
  drawGarden(ctx, world, time);
  for (const web of world.webs) drawWeb(ctx, web, time);
  for (const orb of world.orbs) drawOrb(ctx, orb, time);
  for (const power of world.powers) drawPower(ctx, power);
  for (const bat of world.bats) drawBat(ctx, bat);
  drawMoth(ctx, world.moth, time);
  drawParticles(ctx, world);

  if (world.dawnFlash > 0) {
    ctx.fillStyle = `rgba(255, 230, 150, ${world.dawnFlash * 0.45})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  if (world.hurtFlash > 0) {
    ctx.fillStyle = `rgba(255, 40, 80, ${world.hurtFlash * 0.5})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSE) drawHud(ctx, world);

  if (screen === SCREEN_TITLE) {
    drawOverlay(ctx, 'GLOWMOTH', [
      'A little moth, a whole night garden.',
      'Eat the nectar. Dodge the bats. Mind the webs.',
      'Golden moonpetals are worth 100 — they bloom beside bats.',
      '',
      'WASD / arrows to fly  ·  hold mouse to steer',
      'Chain nectar for a combo up to x8  ·  P pause  ·  M mute',
      '',
      'Press ENTER or click to start',
    ], '#ffd166');
  } else if (screen === SCREEN_PAUSE) {
    drawOverlay(ctx, 'PAUSED', ['Press P to keep flying'], '#9db8ff');
  } else if (screen === SCREEN_OVER) {
    drawOverlay(ctx, 'GAME OVER', [
      `FINAL SCORE  ${world.score}`,
      `Nights survived  ${world.night - 1}   ·   Nectar eaten  ${world.eaten}`,
      `Best combo  x${world.bestCombo}   ·   Near misses  ${world.nearMisses}`,
      '',
      'Press ENTER or R to fly again',
    ], '#ff5d8f');
  }
}
