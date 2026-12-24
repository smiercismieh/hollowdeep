// =====================================================================================
// §13e NET (HD-099, prototype, branch only): a direct link between two browsers (WebRTC), found by a room code.
// Nothing here runs until a player opens or joins a co-op room: the game makes no connection on its own.
//   the room code   five letters; both browsers meet at the free PeerJS broker (one WebSocket, plain JSON), swap one offer and one answer,
//                   then leave it. Nothing of the game goes through it. A STUN server tells each browser its public address.
//   two channels    `fast` (unordered, never resent: state and input, the next one replaces a lost one) and `safe` (ordered, always arrives)
// Known limit: no relay (TURN), so some pairs of networks can't link (published estimates: about 1 in 5).
// =====================================================================================
CONFIG.net = {
  broker: 'wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.4', idPrefix: 'hollowdeep-coop-',
  ice: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }],
  letters: 'ABCDEFGHJKMNPQRSTUVWXYZ', codeLen: 5, gather: 2500, timeout: 20000, silence: 6000,
};
const Net = {
  role: null, code: '', status: '', error: '', linked: false, rtt: 0, onMsg: null, onOpen: null, onClose: null,
  pc: null, fast: null, safe: null, ws: null, beat: 0, gen: 0, heard: 0, sent: 0, got: 0, bytes: 0, big: 0, snapBytes: 0, snapMax: 0,
  sim: null,   // tests: { ms, jitter, loss } delays and drops what is SENT from this side
  on() { return !!this.role && this.linked; },
  fail(msg) { const was = this.linked, cb = this.onClose; this.close(); this.error = msg; if (was && cb) cb(msg); },
  close() {
    this.gen++; clearInterval(this.beat); clearInterval(this.pinger);
    for (const k of ['fast', 'safe', 'pc', 'ws']) { const o = this[k]; this[k] = null; if (o) { o.onclose = o.onmessage = o.onerror = o.onopen = null; try { o.close(); } catch (e) { /* already closed */ } } }
    this.role = null; this.linked = false; this.status = ''; this.code = '';
  },
  // --- the link itself (no broker: the tests use these three directly) ---
  peer() {
    const pc = this.pc = new RTCPeerConnection({ iceServers: this.noIce ? [] : CONFIG.net.ice }), gen = this.gen;
    pc.onconnectionstatechange = () => { if (gen === this.gen && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) this.fail(this.linked ? 'The connection was lost.' : 'These two networks could not be linked directly.'); };
    return pc;
  },
  wire(ch) {
    this[ch.label] = ch; ch.binaryType = 'arraybuffer'; const gen = this.gen;
    ch.onmessage = e => { if (gen === this.gen) this.take(e.data); };
    ch.onclose = () => { if (gen === this.gen) this.fail('Your partner left.'); };
    ch.onopen = () => {
      if (gen !== this.gen || !this.fast || !this.safe || this.fast.readyState !== 'open' || this.safe.readyState !== 'open') return;
      this.linked = true; this.status = 'Connected'; this.heard = performance.now(); clearTimeout(this.timer); this.leaveBroker();
      this.pinger = setInterval(() => { this.send({ k: 'ping', t: performance.now() }); if (performance.now() - this.heard > CONFIG.net.silence) this.fail('The connection was lost.'); }, 500);
      if (this.onOpen) this.onOpen();
    };
  },
  gathered(pc) {   // one message with every address, no trickle
    return new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, CONFIG.net.gather); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
  },
  async offer() {
    this.role = 'guest'; const pc = this.peer();
    this.wire(pc.createDataChannel('fast', { ordered: false, maxRetransmits: 0 })); this.wire(pc.createDataChannel('safe'));
    await pc.setLocalDescription(await pc.createOffer()); await this.gathered(pc);
    return { type: 'offer', sdp: pc.localDescription.sdp };
  },
  async answer(offer) {
    this.role = 'host'; const pc = this.peer(); pc.ondatachannel = e => this.wire(e.channel);
    await pc.setRemoteDescription(offer); await pc.setLocalDescription(await pc.createAnswer()); await this.gathered(pc);
    return { type: 'answer', sdp: pc.localDescription.sdp };
  },
  async accept(answer) { await this.pc.setRemoteDescription(answer); },
  // --- the meeting place ---
  broker(id, onOpen, onMsg) {
    const gen = this.gen, tok = Math.random().toString(36).slice(2, 12);
    let ws; try { ws = this.ws = new WebSocket(`${CONFIG.net.broker}&id=${encodeURIComponent(id)}&token=${tok}`); } catch (e) { this.fail('The meeting server could not be reached.'); return; }
    ws.onmessage = e => { if (gen !== this.gen) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.type === 'OPEN') onOpen(); else onMsg(m); };
    ws.onerror = ws.onclose = () => { if (gen === this.gen && !this.linked && this.ws === ws) this.fail('The meeting server could not be reached.'); };
    this.beat = setInterval(() => { if (ws.readyState === 1) ws.send('{"type":"HEARTBEAT"}'); }, 5000);
  },
  tell(type, dst, desc) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ type, dst, payload: { sdp: desc, type: 'data', connectionId: 'dc_' + this.code, label: 'hd', serialization: 'raw', reliable: true } })); },
  leaveBroker() { clearInterval(this.beat); const ws = this.ws; this.ws = null; if (ws) { ws.onclose = ws.onerror = ws.onmessage = null; try { ws.close(); } catch (e) { /* closed */ } } },
  host() {
    this.close(); this.error = ''; this.role = 'host'; const L = CONFIG.net.letters, r = crypto.getRandomValues(new Uint32Array(CONFIG.net.codeLen));
    this.code = Array.from(r, v => L[v % L.length]).join(''); this.status = 'Opening the room...'; let busy = false;
    this.broker(CONFIG.net.idPrefix + this.code, () => { this.status = 'Give this code to your partner. Waiting for them to join...'; }, async m => {
      if (m.type === 'ID-TAKEN') { this.host(); return; }
      if (m.type !== 'OFFER' || busy || !m.payload || !m.payload.sdp) return;
      busy = true; this.status = 'Your partner is here. Linking...';
      try { const a = await this.answer(m.payload.sdp); this.tell('ANSWER', m.src, a); this.arm(); } catch (e) { this.fail('The link could not be set up.'); }
    });
  },
  join(code) {
    this.close(); this.error = ''; this.role = 'guest'; this.code = code; this.status = 'Looking for the room...';
    this.broker(CONFIG.net.idPrefix + 'g' + Math.random().toString(36).slice(2, 12), async () => {
      try { this.tell('OFFER', CONFIG.net.idPrefix + code, await this.offer()); this.status = 'Linking...'; this.arm(); } catch (e) { this.fail('The link could not be set up.'); }
    }, m => {
      if (m.type === 'ANSWER' && m.payload && m.payload.sdp) this.accept(m.payload.sdp).catch(() => this.fail('The link could not be set up.'));
      else if (m.type === 'EXPIRE' || m.type === 'LEAVE') this.fail('No open room with this code.');
    });
  },
  arm() { clearTimeout(this.timer); const gen = this.gen; this.timer = setTimeout(() => { if (gen === this.gen && !this.linked) this.fail('No link after 20 s. Check the code; some networks cannot be linked directly.'); }, CONFIG.net.timeout); },
  // --- messages ---
  send(m, safe) {
    const ch = safe ? this.safe : this.fast; if (!ch || ch.readyState !== 'open') return;
    if (!safe && ch.bufferedAmount > 200000) return;   // a clogged line: skip this one, the next is newer
    const str = JSON.stringify(m);
    if (m.k === 's' && typeof CompressionStream === 'function') {   // the state: about a quarter of the size, so it fits in one or two packets
      const gen = this.gen; new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer().then(b => { if (gen === this.gen) this.put(ch, b, b.byteLength, safe); }).catch(() => {});
    } else this.put(ch, str, str.length, safe);
  },
  put(ch, s, size, safe) {
    this.sent++; this.bytes += size; if (!safe && size > 1500) this.big++; if (typeof s !== 'string') { this.snapBytes += size; this.snapMax = Math.max(this.snapMax, size); }
    const S = this.sim, go = () => { if (ch.readyState === 'open') try { ch.send(s); } catch (e) { /* closing */ } };
    if (!S) { go(); return; }
    if (!safe && Math.random() < (S.loss || 0)) return;
    let at = performance.now() + S.ms + Math.random() * (S.jitter || 0); if (safe) at = this.safeAt = Math.max(at, this.safeAt || 0);
    setTimeout(go, at - performance.now());
  },
  take(data) {
    if (data instanceof ArrayBuffer) { const gen = this.gen; new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text().then(t => { if (gen === this.gen) this.take(t); }).catch(() => {}); return; }
    let m; try { m = JSON.parse(data); } catch (e) { return; }
    this.got++; this.heard = performance.now();
    if (m.k === 'ping') this.send({ k: 'pong', t: m.t });
    else if (m.k === 'pong') { const r = performance.now() - m.t; this.rtt = this.rtt ? this.rtt + (r - this.rtt) * 0.2 : r; }
    else if (this.onMsg) this.onMsg(m);
  },
};
