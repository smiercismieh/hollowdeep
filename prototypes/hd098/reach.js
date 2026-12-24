// HD-098: how often a foe reaches a STANDING player in each layout (today's four and the mockup's six). The foes have no pathfinding, only wall sliding,
// so a long wall is a free hiding place. Usage: node prototypes/hd098/reach.js [page.html] [kind]   (default: the built mockup in Claude outputs)
const path = require('path'), ROOT = path.join(__dirname, '..', '..'), PAGE = path.resolve(process.argv[2] || path.join(ROOT, 'Claude outputs', 'hd098-makieta1.html'));
const { chromium } = require(path.join(ROOT, 'node_modules', 'playwright'));
(async () => { const b = await chromium.launch(), page = await b.newPage(); page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.goto('file://' + PAGE); await page.waitForTimeout(500);
  if (process.argv[3]) await page.evaluate(k => { for (const l of __HD098.LAYOUTS) l.o = __HD098.rectsOf(l, k); }, process.argv[3]);   // round 3: footprints of kind B / C / D
  const out = await page.evaluate(`(() => {
    HD.setManual(true); HD.setWeapon('blade'); HD.newRun(44); G.state='play'; HD.setGod(true); G.biome=1; G.biomeCleared=2; HD.enterRoom({kind:'combat',reward:'boon'}); HD.step(30); G.spawns.length=0; G.enemies.length=0;
    const set = o => { const obs=o.map(r=>({...r,glyph:0})); G.arena={template:'t',obstacles:obs,rects:WALL_RECTS.concat(obs)}; };
    const res=[], all=OBSTACLE_TEMPLATES.map(t=>['today '+t.name,t.rects]).concat(__HD098.LAYOUTS.map(l=>['new '+l.name,l.o]));
    for (const [name,o] of all) { set(o); const row={name};
      // tightest gap between footprints and to walls
      let gap=1e9; const q=o.map(r=>[r.x,r.y,r.x+r.w,r.y+r.h]); q.forEach((a,i)=>{ gap=Math.min(gap,a[0]-40,1240-a[2],a[1]-64,656-a[3]); q.forEach((c,j)=>{ if(j>i){ const dx=Math.max(0,c[0]-a[2],a[0]-c[2]),dy=Math.max(0,c[1]-a[3],a[1]-c[3]); gap=Math.min(gap,Math.hypot(dx,dy)); } }); }); row.gap=Math.round(gap);
      const l=__HD098.LAYOUTS.find(l=>'new '+l.name===name); if(l){ row.ventHit=l.v.filter(v=>o.some(r=>v[0]+42>r.x&&v[0]-42<r.x+r.w&&v[1]+25>r.y&&v[1]-25<r.y+r.h)).length; row.ventEntry=l.v.filter(v=>Math.hypot(v[0]-640,v[1]-610)<130).length; }
      for (const type of ['husk','brute']) { let n=0,slow=0,never=0,sum=0; const sp=CONFIG.enemies[type].speed,R=CONFIG.enemies[type].radius;
        for(let px=120;px<=1160;px+=130) for(let py=120;py<=610;py+=98) { if(!circleFree(px,py,15,2)) continue; const p=G.player; p.x=p.px=px;p.y=p.py=py;p.vx=p.vy=0;
          for(const [ex,ey] of [[110,130],[640,130],[1170,130],[110,590],[1170,590],[640,590]]) { if(Math.hypot(ex-px,ey-py)<260||!circleFree(ex,ey,R,2)) continue;
            G.enemies.length=0; const e=makeEnemy(type,ex,ey); e.age=5; e.cd=99; G.enemies.push(e); const d0=Math.hypot(ex-px,ey-py)-110, ideal=d0/sp; let t=0; const cap=ideal*1.5+6; 
            while(t<cap){ updateEnemy(e,1/60); e.cd=99; t+=1/60; if(Math.hypot(e.x-px,e.y-py)<110+R&&hasLoS(e.x,e.y,px,py)) break; }
            n++; if(t>=cap) never++; else if(t>ideal+2) slow++; sum+=Math.min(t,cap)-ideal; } }
        row[type]=\`n \${n} slow \${(100*slow/n).toFixed(1)}% never \${(100*never/n).toFixed(1)}% extra \${(sum/n).toFixed(2)}s\`; }
      res.push(row); } return res; })()`);
  console.table(out); await b.close(); })();
