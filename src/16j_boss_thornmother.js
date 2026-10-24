// =====================================================================================
// §16j THE THORNMOTHER — Rootbound Vault boss: AI, her parts, telegraphs (side-view art: 16l, 16s)
// (numbers in CONFIG.thorn and CONFIG.enemies.thornroot / broodpod / thornpetal).
// 0.97.04 rebuild: her verb is targets and priorities.
//  F1 Rooted: three Anchor Roots hold her (bark ×0.35). The root you cut answers with a fan of root
//     lines at you. All three cut = Uprooted (×2 window), then they grow back in another layout.
//  F2 Mother: she walks on her roots, lashes up close and lobs Brood Pods that hatch into Sporecaps
//     unless you break them; her own root lines crush pods too.
//  F3 Heart Bloom: she plants and charges a pollen burst; break the 4 petals = Heart Bared (×1.5),
//     otherwise a wave runs to the walls and only a dash through it saves you.
// Parts are enemies with def.part (killEnemy: no Embers / heal / on-kill), pinned in place.
// =====================================================================================
const THORN_ARENA = { name: 'The Root Heart', rects: [
  { x: 230, y: 250, w: 46, h: 110 }, { x: 1004, y: 250, w: 46, h: 110 },
  { x: 560, y: 520, w: 160, h: 34 } ] };
// Where a root line from (x, y) along a stops (walls and stone stop it).
function rootLength(x, y, a, r0, len) {
  const sx = x + Math.cos(a) * r0, sy = y + Math.sin(a) * r0;
  return r0 + len * raycastT(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
}
// A root line from (ox, oy) along a, from r0 to len, width w.
function inLane(ox, oy, a, r0, len, w, px, py, pad) {
  const rx = px - ox, ry = py - oy, ca = Math.cos(a), sa = Math.sin(a);
  const along = rx * ca + ry * sa, perp = Math.abs(-rx * sa + ry * ca);
  return along > r0 - pad && along < len + pad && perp < w / 2 + pad;
}
function inRootLine(e, ln, px, py, pad) { return inLane(e.x, e.y, ln.a, e.r * 0.6, ln.len, CONFIG.thorn.roots.width, px, py, pad); }
const thornUses = (e, atk) => CONFIG.thorn[atk].phases.includes(e.phase);
const thornParts = type => G.enemies.filter(o => o.type === type && !o.dead);
// The lash: a wedge in front of her.
function inLash(e, px, py, pad) {
  const L = CONFIG.thorn.lash, d = dist(px, py, e.x, e.y);
  return d < L.reach + pad && Math.abs(angDiff(e.lashA, Math.atan2(py - e.y, px - e.x))) < L.arcDeg * Math.PI / 360 + pad / Math.max(d, 40);
}
// A free spot for a part (inside the floor, off the stone).
function thornSpot(x, y, r) {
  const F = FLOOR, ok = (a, b) => a > F.x0 + r + 6 && a < F.x1 - r - 6 && b > F.y0 + r + 6 && b < F.y1 - r - 6 && circleFree(a, b, r, 4);
  if (ok(x, y)) return { x, y };
  for (let ring = 1; ring < 8; ring++) for (let k = 0; k < 12; k++) {
    const a = k / 12 * TAU, tx = x + Math.cos(a) * ring * 14, ty = y + Math.sin(a) * ring * 14;
    if (ok(tx, ty)) return { x: tx, y: ty };
  }
  return { x: clamp(x, F.x0 + r + 6, F.x1 - r - 6), y: clamp(y, F.y0 + r + 6, F.y1 - r - 6) };
}
function thornWither(type) { for (const o of thornParts(type)) { o.withered = true; killEnemy(o, -Math.PI / 2); } }

ENEMY_DEFS.thorn = {
  cfg: CONFIG.thorn, color: '#7fe0a0', name: 'The Thornmother', boss: true,
  spawn: [640, 320], title: ['The Thornmother', 'Cut her roots'],
  phaseBanners: [['The Mother Walks', 'Her brood takes root'], ['Heart Bloom', 'Break the petals before it bursts']],
  deathBanner: ['The Thornmother Withers', 'The way up is open'], roarColor: '#7fe0a0', arena: () => THORN_ARENA,
  vulnLabel: e => (e.state === 'bared' ? 'HEART BARED' : 'UPROOTED'),
  armorLabel: e => (e.phase === 1 ? 'BARK  ·  CUT HER ROOTS' : 'CHARGING  ·  BREAK THE PETALS'),   // 0.97.58: ×N in the badge
  vulnTime: e => (e.state === 'uprooted' ? CONFIG.thorn.anchors.uprootedTime : e.state === 'bared' ? CONFIG.thorn.bloom.baredTime : 0),
  flavor: 'Every root in the Vault leads back to her.',
  init(e) {
    const T = CONFIG.thorn;
    e.state = 'intro'; e.t = 0; e.phase = 1; e.untargetable = true; e.face = Math.PI / 2;
    e.cds = { roots: 1.5, ring: 0, seeds: 2.5, lash: 0, pods: 0, bloom: 0 };
    e.idleT = 0.8; e.lines = []; e.vuln = T.bark; e.wave = 0; e.layout = 0; e.charge = null; e.lashA = 0;
    e.needAnchors = true;   // planted on the first update (the boss is pushed into G.enemies after init)
  },
  onPhase(e, next) {
    const T = CONFIG.thorn;
    e.lines = []; e.charge = null; e.needAnchors = false;
    thornWither('thornroot'); thornWither('thornpetal');
    if (next === 2) { e.vuln = 1; e.cds.pods = T.pods.first + T.phaseTransition; }
    if (next === 3) { e.vuln = 1; thornWither('broodpod'); e.cds.bloom = T.bloom.first + T.phaseTransition; e.cds.pods = 99; }
  },
  plantAnchors(e) {
    const T = CONFIG.thorn, L = T.anchors.layouts[e.layout % T.anchors.layouts.length], R = CONFIG.enemies.thornroot.radius;
    e.layout++;
    for (const [x, y] of L) { const s = thornSpot(x, y, R), a = makeEnemy('thornroot', s.x, s.y); a.px = a.x; a.py = a.y; G.enemies.push(a); }
    e.vuln = T.bark;
  },
  // called by the parts
  onAnchorCut(e) {
    if (e.phase !== 1 || e.state === 'intro' || e.state === 'transition' || e.state === 'uproot' || e.state === 'uprooted') return;
    if (thornParts('thornroot').length) return;
    e.lines = []; e.state = 'uproot'; e.t = 0; e.vx = e.vy = 0;
    shake(0.6); Sfx.play('bossRoar'); ringFx(e.x, e.y, e.r, 220, 0.5, '#c8a070', 10);
    for (let i = 0; i < 30; i++) addP({ type: 'dot', x: e.x + fxRand(-40, 40), y: e.y + fxRand(-20, 20), vx: fxRand(-240, 240), vy: fxRand(-340, -80), life: 0.8, size: 4, color: '#4a3826', drag: 1.5, grav: 380 });
  },
  onPetalBroken(e) {
    if (!e.charge || e.state === 'transition' || thornParts('thornpetal').length) return;
    const T = CONFIG.thorn.bloom;
    e.charge = null; e.lines = []; e.state = 'bared'; e.t = 0; e.vuln = T.baredMult; e.vx = e.vy = 0;
    shake(0.6); Sfx.play('bossRoar'); ringFx(e.x, e.y, e.r, 200, 0.5, '#ffe9a8', 10);
  },
  update(e, dt) {
    const T = this.cfg, p = G.player, ph = e.phase - 1;
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx);
    for (const k in e.cds) e.cds[k] = Math.max(0, e.cds[k] - dt);
    if (e.needAnchors) { e.needAnchors = false; this.plantAnchors(e); }
    const walking = e.phase >= 2 && e.state === 'idle' && !e.charge;
    e.wantsMove = false;
    if (!walking) brake(e, dt, 10);
    if (e.state !== 'intro' && e.state !== 'transition') checkBossPhase(e);
    // Heart Bloom: the charge runs on its own clock; when it fills, the burst interrupts whatever she does
    if (e.charge && e.state !== 'transition') {
      e.charge.t += dt;
      if (e.charge.t >= T.bloom.charge) {
        const B = T.bloom; e.charge = null; e.lines = []; e.state = 'burst'; e.t = 0; e.vuln = 1;
        thornWither('thornpetal');
        const far = Math.max(...[[FLOOR.x0, FLOOR.y0], [FLOOR.x1, FLOOR.y0], [FLOOR.x0, FLOOR.y1], [FLOOR.x1, FLOOR.y1]].map(([x, y]) => dist(x, y, e.x, e.y)));
        G.rings.push({ src: 'The Thornmother: pollen burst', kind: 'pollen', x: e.x, y: e.y, r: e.r * 0.8, speed: B.waveSpeed, maxR: far + 40, thick: B.waveThick, dmg: B.waveDamage, hit: false });
        shake(0.8); Sfx.play('boom'); ringFx(e.x, e.y, e.r, 260, 0.5, '#f4e27a', 12);
      }
    }
    const idleNext = (s) => { e.state = 'idle'; e.t = 0; e.idleT = bossT(e, s === undefined ? G.rng.range(T.idleTime[0], T.idleTime[1]) : s); };
    const aimLines = (base) => {
      const n = T.roots.count[ph];
      e.lines = [];
      for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * T.roots.spread; e.lines.push({ a, len: rootLength(e.x, e.y, a, e.r * 0.6, T.roots.length) }); }
    };
    switch (e.state) {
      case 'intro':
        if (e.t >= T.introTime) { e.state = 'idle'; e.t = 0; e.untargetable = false; }
        break;
      case 'transition':
        if (e.t >= T.phaseTransition) { e.state = 'idle'; e.t = 0; e.untargetable = false; e.idleT = 0.4; }
        break;
      case 'recover':
        if (e.t >= e.recoverT) idleNext(bossT(e, 0.4));
        break;
      case 'idle': {
        e.face = turnToward(e.face, toP, T.turnRate * dt);
        if (walking) {   // she drags herself after you on her roots
          const inw = d > T.walk.keep + 20 ? 1 : 0;
          e.wantsMove = inw > 0;
          steer(e, dx / d * inw, dy / d * inw, T.walk.speed * bossK(e), dt, T.walk.accel);
        }
        e.idleT -= dt;
        if (e.idleT > 0) break;
        // phase mechanics come first (they run on phase clocks; the call waits for a free moment)
        if (thornUses(e, 'bloom') && !e.charge && e.cds.bloom <= 0) {
          const B = T.bloom, R = CONFIG.enemies.thornpetal.radius;
          e.charge = { t: 0 }; e.vuln = B.bodyMult; e.vx = e.vy = 0;
          for (const a of [-0.35, Math.PI + 0.35, Math.PI / 2 - 0.5, Math.PI / 2 + 0.5].slice(0, B.petals)) {   // beside her and in front (side view: never hidden behind her body)
            const s = thornSpot(e.x + Math.cos(a) * B.petalDist, e.y + Math.sin(a) * B.petalDist * 0.85, R), pt = makeEnemy('thornpetal', s.x, s.y);
            pt.px = pt.x; pt.py = pt.y; pt.ang = a; G.enemies.push(pt);
          }
          Sfx.play('bossGrowl'); shake(0.3); idleNext(0.6);
          break;
        }
        if (thornUses(e, 'pods') && e.cds.pods <= 0 && thornParts('broodpod').length + countType('sporecap') + G.spawns.filter(s => s.type === 'sporecap').length < T.pods.cap) {
          e.cds.pods = T.pods.every; e.state = 'pods_w'; e.t = 0; e.podsLeft = T.pods.count; e.podT = 0; e.vx = e.vy = 0; Sfx.play('bossGrowl');
          break;
        }
        const opts = [], ok = n => e.cds[n] <= 0 && thornUses(e, n), lastW = n => (e.lastAtk === n ? 0.35 : 1);
        if (ok('ring') && d < e.r + T.ring.trigger) opts.push(['ring', 8]);
        if (ok('lash') && !e.charge && d < T.lash.trigger) opts.push(['lash', 4 * lastW('lash')]);
        if (ok('roots')) opts.push(['roots', 3 * lastW('roots')]);
        if (ok('seeds') && T.seeds.count[ph] > 0) opts.push(['seeds', (d > 240 ? 2.6 : 1.4) * lastW('seeds')]);
        if (!opts.length) { e.idleT = 0.25; break; }
        const a = G.rng.weighted(opts);
        e.cds[a] = T[a].cooldown / bossK(e); e.lastAtk = a; e.t = 0; e.vx = e.vy = 0;
        if (a === 'roots') { aimLines(toP); e.wave = 0; e.state = 'roots_w'; Sfx.play('bruteWindup'); }
        else if (a === 'ring') { e.state = 'ring_w'; Sfx.play('bruteWindup'); }
        else if (a === 'seeds') { e.state = 'seeds_w'; e.seedsLeft = T.seeds.count[ph]; e.seedT = 0; Sfx.play('bossGrowl'); }
        else if (a === 'lash') { e.state = 'lash_w'; e.lashA = toP; Sfx.play('bruteWindup'); }
        break;
      }
      case 'roots_w':   // dashed lines grow along the floor; roots erupt along them
        if (e.t >= bossT(e, T.roots.windup)) {
          e.state = 'roots_a'; e.t = 0; Sfx.play('slam'); shake(0.35);
          for (const pod of thornParts('broodpod')) if (e.lines.some(ln => inRootLine(e, ln, pod.x, pod.y, pod.r * 0.6))) { pod.crushed = true; killEnemy(pod, -Math.PI / 2); }   // her own roots crush the brood
        }
        break;
      case 'roots_a':
        if (!p.dead && !p.dash) for (const ln of e.lines) if (inRootLine(e, ln, p.x, p.y, CONFIG.player.hurtRadius * 0.6)) { G.hurtSrc = 'The Thornmother: roots'; hurtGround(T.roots.damage, e.x + Math.cos(ln.a) * e.r, e.y + Math.sin(ln.a) * e.r); break; }
        if (e.t >= T.roots.active) {
          if (T.roots.secondWave[ph] && e.wave === 0) { e.wave = 1; aimLines(toP + T.roots.spread / 2); e.state = 'roots_w'; e.t = 0; }
          else { e.lines = []; idleNext(); }
        }
        break;
      case 'ring_w':
        if (e.t >= bossT(e, T.ring.windup)) {
          if (!p.dead && d < T.ring.radius + CONFIG.player.hurtRadius) { G.hurtSrc = 'The Thornmother: thorn ring'; if (hurtGround(T.ring.damage, e.x, e.y)) { p.kvx += dx / d * T.ring.knockback; p.kvy += dy / d * T.ring.knockback; } }
          ringFx(e.x, e.y, e.r, T.ring.radius * 1.1, 0.4, '#9fe0a0', 12); depthBurst(e.x, e.y, T.ring.radius * 0.6, '160,255,170', '#cfe8a0'); Sfx.play('boom'); shake(0.45);
          idleNext(0.9);
        }
        break;
      case 'lash_w': {   // the vine draws back; the wedge fills; it stops tracking you just before the crack
        const W = bossT(e, T.lash.windup);
        if (e.t < W - T.lash.lockTime) e.lashA = turnToward(e.lashA, toP, 2.4 * dt);
        e.face = e.lashA;
        if (e.t >= W) {
          e.state = 'lash'; e.t = 0; Sfx.play('slam'); shake(0.35);
          if (!p.dead && !p.dash && inLash(e, p.x, p.y, CONFIG.player.hurtRadius * 0.6)) { G.hurtSrc = 'The Thornmother: lash'; if (hurtPlayer(T.lash.damage, e.x, e.y)) { p.kvx += dx / d * T.lash.knockback; p.kvy += dy / d * T.lash.knockback; } }
          sparks(e.x + Math.cos(e.lashA) * T.lash.reach * 0.7, e.y + Math.sin(e.lashA) * T.lash.reach * 0.7, e.lashA, 1.4, 12, 380, '#d8f0a0', 0.3, 2.5);
        }
        break;
      }
      case 'lash':
        if (e.t >= T.lash.active) { e.state = 'recover'; e.t = 0; e.recoverT = bossT(e, T.lash.recovery); }
        break;
      case 'seeds_w':
        e.face = turnToward(e.face, toP, T.turnRate * dt);
        if (e.t >= bossT(e, T.seeds.windup)) {
          e.seedT -= dt;
          if (e.seedT <= 0 && e.seedsLeft > 0) {
            e.seedT = T.seeds.interval; e.seedsLeft--;
            let tx = p.x, ty = p.y;
            if (e.seedsLeft < T.seeds.count[ph] - 1) {   // the first pod goes where you stand, the rest around you
              for (let k = 0; k < 8; k++) {
                const a = G.rng.range(0, TAU), r = G.rng.range(40, T.seeds.spread);
                tx = clamp(p.x + Math.cos(a) * r, FLOOR.x0 + 20, FLOOR.x1 - 20); ty = clamp(p.y + Math.sin(a) * r, FLOOR.y0 + 20, FLOOR.y1 - 20);
                if (!pointInRects(tx, ty) && dist(tx, ty, e.x, e.y) > e.r + 30) break;
              }
            }
            const ls = lobStart(e);
            G.hazards.push({ src: 'The Thornmother: seeds', x: tx, y: ty, r: T.seeds.radius, t: 0, delay: T.seeds.flight, dmg: T.seeds.damage, done: false, kind: 'lob', look: 'seed',
              sx: ls.sx, sy: ls.sy, h0: ls.h0, arc: T.seeds.arc, pool: { kind: 'spore', r: T.seeds.cloud.r, life: T.seeds.cloud.life, dmg: T.seeds.cloud.dmg } });
            Sfx.play('lob');
          }
          if (e.seedsLeft <= 0) idleNext();
        }
        break;
      case 'pods_w':   // brood pods arc out of the flower; each lands, roots and starts to grow
        e.face = turnToward(e.face, toP, T.turnRate * dt);
        if (e.t >= bossT(e, T.pods.windup)) {
          e.podT -= dt;
          if (e.podT <= 0 && e.podsLeft > 0) {
            e.podT = 0.22; e.podsLeft--;
            const P = T.pods, side = e.podsLeft % 2 ? 1 : -1, R = CONFIG.enemies.broodpod.radius;
            let tx = 0, ty = 0;
            for (let k = 0; k < 10; k++) {   // to your sides, away from her: you have to go and get them
              const a = toP + side * G.rng.range(0.5, 1.3), r = G.rng.range(P.minDist, P.maxDist);
              tx = clamp(e.x + Math.cos(a) * r, FLOOR.x0 + 40, FLOOR.x1 - 40); ty = clamp(e.y + Math.sin(a) * r, FLOOR.y0 + 40, FLOOR.y1 - 40);
              if (circleFree(tx, ty, R, 6) && dist(tx, ty, p.x, p.y) > 60) break;
            }
            const s = thornSpot(tx, ty, R), ls = lobStart(e);
            G.hazards.push({ src: 'The Thornmother: brood pod', x: s.x, y: s.y, r: P.lobRadius, t: 0, delay: P.flight, dmg: P.lobDamage, done: false, kind: 'lob', look: 'seed',
              sx: ls.sx, sy: ls.sy, h0: ls.h0, arc: P.arc, pod: true, onLand: h => { const pd = makeEnemy('broodpod', h.x, h.y); pd.px = pd.x; pd.py = pd.y; G.enemies.push(pd); } });
            Sfx.play('lob');
          }
          if (e.podsLeft <= 0) idleNext(0.6);
        }
        break;
      case 'uproot':   // torn out of the floor: she topples
        if (e.t >= T.anchors.uproot) { e.state = 'uprooted'; e.t = 0; e.vuln = T.anchors.uprootedMult; }
        break;
      case 'uprooted':   // the earned window: she lies there, open
        if (e.t >= T.anchors.uprootedTime) {
          e.state = 'reroot'; e.t = 0; e.vuln = 1;
          this.plantAnchors(e); e.vuln = 1;   // the new roots sprout (untouchable) while she digs back in
          Sfx.play('slam'); shake(0.4);
        }
        break;
      case 'reroot':
        if (e.t >= T.anchors.reroot) { e.vuln = T.bark; idleNext(0.5); }
        break;
      case 'burst':
        if (e.t >= T.bloom.burst) { e.cds.bloom = T.bloom.gap; idleNext(0.3); }
        break;
      case 'bared':   // petals torn off: the heart lies open, she reels
        if (e.t >= T.bloom.baredTime) { e.vuln = 1; e.cds.bloom = T.bloom.gap; idleNext(0.3); }
        break;
    }
  },
  drawTelegraphs(e, alpha) {
    const T = this.cfg, x = e.x, y = e.y, st = e.state;
    ctx.save();
    ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip();
    // her parts on the floor: veins from the roots to her, the pods' growth dials, the petals' stalks
    for (const o of G.enemies) {
      if (o.dead) continue;
      if (o.type === 'thornroot') drawRootVein(e, o);
      else if (o.type === 'broodpod') drawPodDial(o);
      else if (o.type === 'thornpetal') drawPetalStalk(e, o);
    }
    for (const o of G.enemies) if (o.type === 'thornroot' && !o.dead && o.reply && o.reply.lines) drawRootLanes(o, o.reply.lines, o.reply.t - o.def.cfg.reply.delay, bossT(e, o.def.cfg.reply.windup), o.def.cfg.reply.active, CONFIG.thorn.roots.width, o.r * 0.6);
    if (st === 'roots_w' || st === 'roots_a') drawRootLanes(e, e.lines, st === 'roots_w' ? e.t : bossT(e, T.roots.windup) + e.t, bossT(e, T.roots.windup), T.roots.active, T.roots.width, e.r * 0.6);
    else if (st === 'ring_w') {
      const k = clamp(e.t / bossT(e, T.ring.windup), 0, 1);
      circlePath(ctx, x, y, T.ring.radius); ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
      circlePath(ctx, x, y, e.r + (T.ring.radius - e.r) * k); ctx.fillStyle = 'rgba(255,90,120,0.2)'; ctx.fill();
      depthCircle(x, y, T.ring.radius, '255,60,95', k);
    } else if (st === 'lash_w' || st === 'lash') {
      const L = T.lash, W = bossT(e, L.windup), k = st === 'lash' ? 1 : clamp(e.t / W, 0, 1), half = L.arcDeg * Math.PI / 360, locked = st === 'lash' || e.t >= W - L.lockTime;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, L.reach, e.lashA - half, e.lashA + half); ctx.closePath();
      ctx.fillStyle = `rgba(255,45,85,${st === 'lash' ? 0.3 : 0.07 + 0.12 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${locked ? 0.95 : 0.5})`; ctx.lineWidth = locked ? 3 : 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, e.r + (L.reach - e.r) * k, e.lashA - half, e.lashA + half); ctx.closePath(); ctx.fillStyle = 'rgba(255,90,120,0.2)'; ctx.fill();
      depthRim(x, y, L.reach, e.lashA - half, e.lashA + half, '255,60,95', k);
    }
    if (e.charge) {   // the burst will reach the walls: a pale ring at the walls shows it, filling with the charge
      const k = clamp(e.charge.t / T.bloom.charge, 0, 1), pulse = 0.5 + 0.5 * Math.sin(AT * (6 + 10 * k));
      circlePath(ctx, x, y, e.r + 40 + 30 * k); ctx.strokeStyle = `rgba(244,226,122,${0.35 + 0.4 * pulse * k})`; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.lineDashOffset = -AT * 40; ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, 160 + 120 * k, '244,226,122', 0.12 + 0.2 * k * pulse); ctx.restore();
    }
    ctx.restore();
  },
  // HUD under the boss bar: her roots (phase 1) or petals and the pollen charge (phase 3)
  subBar(e, y) {
    if (e.phase === 1 && e.state !== 'transition') {
      const n = thornParts('thornroot').filter(o => o.state !== 'sprout').length, sprouting = e.state === 'reroot' || e.state === 'intro';
      const label = e.state === 'uprooted' || e.state === 'uproot' ? 'UPROOTED' : sprouting ? 'ROOTS GROWING' : 'ROOTS';
      thornPips(y, 3, sprouting ? 0 : n, label, sprouting || e.state === 'uprooted' ? '' : 'CUT THEM: SHE FALLS', COLORS.thornroot);
    } else if (e.phase === 3 && e.charge) {
      const n = thornParts('thornpetal').length, k = clamp(e.charge.t / CONFIG.thorn.bloom.charge, 0, 1), w = 230, x = 640 - 175, h = 8;   // one row: pollen gauge, then the petals
      roundRectPath(ctx, x - 2, y - 2, w + 4, h + 4, 4); ctx.fillStyle = 'rgba(6,10,16,0.85)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(244,226,122,0.55)'; ctx.stroke();
      if (k > 0) { roundRectPath(ctx, x, y, w * k, h, 3); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#8a9a2a'); g.addColorStop(1, k > 0.8 ? `rgba(255,250,200,${0.75 + 0.25 * Math.sin(AT * 16)})` : '#f4e27a'); ctx.fillStyle = g; ctx.fill(); }
      text('POLLEN', x - 8, y + h / 2 + 3, 9, '#f4e27a', 'right', '800');
      thornPips(y, CONFIG.thorn.bloom.petals, n, 'PETALS', '', COLORS.thornpetal, 640 + 140);
    }
  },
};

// A row of pips under the boss bar (alive parts lit).
function thornPips(y, total, lit, label, hint, color, cx = 640) {
  const gap = 22, x0 = cx - (total - 1) * gap / 2;
  text(label, x0 - 18, y + 7, 9, color, 'right', '800');
  for (let i = 0; i < total; i++) {
    const on = i < lit;
    circlePath(ctx, x0 + i * gap, y + 4, 6); ctx.fillStyle = on ? color : 'rgba(10,8,14,0.85)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = on ? 'rgba(255,255,255,0.7)' : 'rgba(150,140,170,0.5)'; ctx.stroke();
  }
  if (hint) text(hint, x0 + (total - 1) * gap + 18, y + 7, 9, 'rgba(230,230,200,0.6)', 'left', '800');
}
// Dashed lanes that fill from the origin outwards; then thorny roots break out along them.
function drawRootLanes(o, lines, t, windup, active, w, r0) {
  if (t < 0) return;
  const st = t < windup ? 'w' : 'a', k = clamp(t / windup, 0, 1);
  for (const ln of lines) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(ln.a);
    const L = ln.len;
    if (st === 'w') {
      roundRectPath(ctx, r0, -w / 2, L - r0, w, w / 2);
      ctx.fillStyle = `rgba(255,45,85,${0.07 + 0.1 * k})`; ctx.fill();
      ctx.setLineDash([10, 8]); ctx.lineDashOffset = -AT * 70; ctx.strokeStyle = `rgba(255,60,95,${0.45 + 0.5 * k})`; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
      roundRectPath(ctx, r0, -w * 0.3, Math.max(w, (L - r0) * k), w * 0.6, w * 0.3); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
    } else {
      const fade = Math.max(0, 1 - (t - windup) / active * 0.6);
      for (let s = r0 + 10; s < L; s += 22) {
        const j = Math.sin(s * 0.37 + ln.a * 5) * 5, hgt = (12 + 7 * Math.sin(s * 0.9)) * fade * 1.6;
        ctx.beginPath(); ctx.moveTo(s - 9, j + 4); ctx.lineTo(s, j - hgt); ctx.lineTo(s + 9, j + 4); ctx.closePath();
        ctx.fillStyle = '#3a5a32'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = COLORS.outline; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s - 2, j - hgt * 0.4); ctx.lineTo(s + 4, j - hgt * 0.75); ctx.strokeStyle = '#d7f0b0'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.strokeStyle = `rgba(255,60,95,${0.5 * fade})`; ctx.lineWidth = 2; roundRectPath(ctx, r0, -w / 2, L - r0, w, w / 2); ctx.stroke();
    }
    ctx.restore();
  }
}
// A glowing vein in the floor from an Anchor Root to her: pulses travel inward.
function drawRootVein(e, o) {
  const sprout = o.state === 'sprout' ? clamp(o.t / CONFIG.thorn.anchors.sprout, 0, 1) : 1, len = dist(o.x, o.y, e.x, e.y), a = Math.atan2(e.y - o.y, e.x - o.x);
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(a);
  const L = Math.max(0, len - e.r * 0.7) * sprout;
  ctx.lineCap = 'round';
  ctx.beginPath(); for (let s = 0; s <= L; s += 12) { const j = Math.sin(s * 0.05 + o.id) * 7; s === 0 ? ctx.moveTo(s, j) : ctx.lineTo(s, j); }
  ctx.strokeStyle = 'rgba(30,20,10,0.75)'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,163,90,0.55)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {   // sap pulses running to her
    const u = (AT * 0.6 + i / 3 + o.id * 0.13) % 1, s = u * L, j = Math.sin(s * 0.05 + o.id) * 7;
    glow(s, j, 12, '232,214,120', 0.5 * (1 - Math.abs(u - 0.5)));
  }
  ctx.restore();
  // the root's own ground mark
  circlePath(ctx, 0, 0, o.r + 10); ctx.fillStyle = 'rgba(201,163,90,0.14)'; ctx.fill();
  ctx.setLineDash([6, 5]); ctx.lineDashOffset = AT * 20; ctx.strokeStyle = `rgba(232,214,120,${0.35 + 0.3 * sprout})`; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
// The pod's growth dial on the floor: a ring that fills clockwise; full = it hatches.
function drawPodDial(o) {
  const k = clamp(o.t / o.def.cfg.grow, 0, 1), R = o.r + 14, late = k > 0.75;
  circlePath(ctx, o.x, o.y, R); ctx.fillStyle = `rgba(176,216,106,${0.08 + 0.1 * k})`; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,30,10,0.7)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(o.x, o.y, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.lineWidth = 4;
  ctx.strokeStyle = late ? `rgba(255,${120 + 80 * Math.sin(AT * 14) | 0},110,0.95)` : 'rgba(200,240,120,0.9)'; ctx.stroke();
  depthRim(o.x, o.y, R, -Math.PI / 2, -Math.PI / 2 + TAU * k, late ? '255,120,110' : '200,240,120', k, false);
}
// A petal's stalk back to her heart.
function drawPetalStalk(e, o) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.quadraticCurveTo((e.x + o.x) / 2, (e.y + o.y) / 2 + 12, o.x, o.y);
  ctx.strokeStyle = 'rgba(40,60,30,0.9)'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#4f7a3e'; ctx.lineWidth = 5; ctx.stroke();
  circlePath(ctx, o.x, o.y, o.r + 8); ctx.fillStyle = 'rgba(240,138,172,0.16)'; ctx.fill();
  ctx.strokeStyle = 'rgba(244,180,200,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

// --- her parts ------------------------------------------------------------------------------
const thornPin = e => { e.x = e.hx; e.y = e.hy; e.vx = e.vy = e.kvx = e.kvy = 0; };
// Anchor Root: a knot of root torn up through the floor, a sap bulb glowing in it.
ENEMY_DEFS.thornroot = {
  cfg: CONFIG.enemies.thornroot, color: COLORS.thornroot, name: 'Anchor Root', part: true,
  hitTint: () => COLORS.thornPart,
  flavor: 'Her roots go down through the whole Vault. Three of them hold her up.',
  init(e) { e.state = 'sprout'; e.t = 0; e.untargetable = true; e.hx = e.x; e.hy = e.y; e.replyCd = 0; e.reply = null; },
  update(e, dt) {
    thornPin(e); e.wantsMove = false;
    e.replyCd = Math.max(0, e.replyCd - dt);
    if (e.state === 'sprout') {
      if (e.t >= CONFIG.thorn.anchors.sprout) { e.state = 'live'; e.t = 0; e.untargetable = false; shake(0.15); }
      return;
    }
    const R = this.cfg.reply, boss = bossOf(), p = G.player;
    if (!e.reply || !boss) return;
    const r = e.reply, W = bossT(boss, R.windup); r.t += dt;
    if (!r.lines && r.t >= R.delay) {   // aim locks when the lanes appear
      const base = Math.atan2(p.y - e.y, p.x - e.x);
      r.lines = [];
      for (let i = 0; i < R.count; i++) { const a = base + (i - (R.count - 1) / 2) * R.spread; r.lines.push({ a, len: rootLength(e.x, e.y, a, e.r * 0.6, R.length) }); }
      Sfx.play('bruteWindup');
    }
    if (r.lines && r.t >= R.delay + W) {
      if (!r.erupted) { r.erupted = true; Sfx.play('slam'); shake(0.25); }
      if (!p.dead && !p.dash) for (const ln of r.lines) if (inLane(e.x, e.y, ln.a, e.r * 0.6, ln.len, CONFIG.thorn.roots.width, p.x, p.y, CONFIG.player.hurtRadius * 0.6)) { G.hurtSrc = 'The Thornmother: root reply'; hurtGround(R.damage, e.x, e.y); break; }
      if (r.t >= R.delay + W + R.active) { e.reply = null; e.replyCd = R.cooldown; }
    }
  },
  onDamage(e, dmg, o, kind) {   // the root you cut answers (Burn ticks do not count: cutting does)
    if (kind === 'burn' || e.reply || e.replyCd > 0 || e.state !== 'live') return;
    const boss = bossOf(); if (!boss || boss.phase !== 1 || boss.state === 'uprooted' || boss.state === 'uproot') return;
    e.reply = { t: 0 };
  },
  onDeath(e) { const b = bossOf(); if (b && b.type === 'thorn') b.def.onAnchorCut(b); },
};
// Brood Pod: a seed pod rooted in the floor; it hatches a Sporecap when its dial fills.
ENEMY_DEFS.broodpod = {
  cfg: CONFIG.enemies.broodpod, color: COLORS.broodpod, name: 'Brood Pod', part: true, ghost: true,
  hitTint: () => COLORS.thornPart,
  flavor: 'Something is already moving inside.',
  init(e) { e.state = 'grow'; e.t = 0; e.hx = e.x; e.hy = e.y; },
  update(e) {
    thornPin(e); e.wantsMove = false;
    if (e.t >= this.cfg.grow) {
      e.withered = true; e.dead = true; G.corpses.push({ e, t: 0, life: 0.25 });
      G.spawns.push({ type: 'sporecap', x: e.x, y: e.y, t: 0, dur: 0.25 }); RunLog.ev('hatched:broodpod');
      Sfx.play('summon'); dots(e.x, e.y, 14, 160, '#b0d86a', 0.5, 3, 40);
    }
  },
};
// Heart Petal: one of the four great petals she spreads on the floor to charge the burst.
ENEMY_DEFS.thornpetal = {
  cfg: CONFIG.enemies.thornpetal, color: COLORS.thornpetal, name: 'Heart Petal', part: true, ghost: true,
  hitTint: () => COLORS.thornPart,
  flavor: 'The pollen gathers in the petals before it bursts.',
  init(e) { e.state = 'live'; e.t = 0; e.hx = e.x; e.hy = e.y; e.ang = 0; },
  update(e) { thornPin(e); e.wantsMove = false; },
  onDeath(e) { const b = bossOf(); if (b && b.type === 'thorn') b.def.onPetalBroken(b); },
};

