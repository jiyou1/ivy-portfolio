import * as THREE from "three";

// The koi footer study's styled pond, fitted to a Playground tile.
export function mountKoiPond(canvas, pointerTarget, setReady) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  } catch {
    return;
  }

  renderer.setClearColor(0x000000, 0);

  var PAGE = new THREE.Vector3(28 / 255, 36 / 255, 54 / 255);     // the page's slate navy
  var DEEP = new THREE.Vector3(17 / 255, 23 / 255, 44 / 255);     // deep dusty-blue pond water
  var uTime = { value: 0 };

  var W = 1, H = 1;                       // layout size in CSS pixels; the scene is drawn in these units, y down
  var scene = new THREE.Scene();
  var camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);
  var quality = 1.5;                      // most pixels drawn per screen pixel; steps down if frames run late
  var tick = 0;

  function material(opts, blending) {
    opts.transparent = true;
    opts.depthTest = false;
    opts.depthWrite = false;
    opts.blending = blending || THREE.AdditiveBlending;
    opts.side = THREE.DoubleSide;
    opts.extensions = { derivatives: true };
    return new THREE.ShaderMaterial(opts);
  }
  function v3(a) { return { value: new THREE.Vector3(a[0], a[1], a[2]) }; }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rnd = mulberry32(88);
  var NOISE = [
    'float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }',
    'float vnoise(vec2 p){',
    '  vec2 i = floor(p), f = fract(p);',
    '  f = f*f*(3.0 - 2.0*f);',
    '  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}'
  ].join('\n');

  /* ------------------------------------------------------------------ *
   * Water: sunlight rippling on the surface, and ring ripples.
   * ------------------------------------------------------------------ */
  var RIPPLES = 6;
  var ripples = [];
  for (var r = 0; r < RIPPLES; r++) ripples.push({ v: new THREE.Vector4(0, 0, 0, 0), born: -100, strength: 0 });
  var nextRipple = 0;
  function addRipple(x, y, strength) {
    var slot = ripples[nextRipple];
    nextRipple = (nextRipple + 1) % RIPPLES;
    slot.v.x = x;
    slot.v.y = y;
    slot.born = uTime.value;
    slot.strength = strength;
  }
  var waterMat = material({
    uniforms: { uTime: uTime, uRes: { value: new THREE.Vector2(1, 1) }, uRip: { value: ripples.map(function (s) { return s.v; }) } },
    vertexShader: 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: [
      'uniform float uTime;',
      'uniform vec2 uRes;',
      'uniform vec4 uRip[' + RIPPLES + '];',
      'varying vec2 vUv;',
      'float net(vec2 p, float t){',          // a wandering net of thin bright lines
      '  float m = 1.0;',
      '  vec2 q = p;',
      '  for (int i = 0; i < 3; i++) {',
      '    float fi = float(i);',
      '    q += 0.55*vec2(sin(q.y*1.3 + t*0.35 + fi*1.7), cos(q.x*1.1 - t*0.28 + fi*2.3));',
      '    m = min(m, abs(sin(q.x*1.6 + q.y*1.1 + t*0.22 + fi)));',
      '  }',
      '  return pow(1.0 - m, 10.0);',
      '}',
      'void main(){',
      '  vec2 px = vec2(vUv.x, 1.0 - vUv.y)*uRes;',
      '  float ring = 0.0;',
      '  for (int i = 0; i < ' + RIPPLES + '; i++) {',
      '    vec4 r = uRip[i];',
      '    if (r.w > 0.0) {',
      '      float d = length(px - r.xy);',
      '      float rad = 14.0 + r.z*42.0;',
      '      ring += (exp(-pow((d - rad)/2.4, 2.0)) + 0.5*exp(-pow((d - rad*0.6)/2.0, 2.0)))*r.w;',
      '    }',
      '  }',
      '  vec3 col;',
      '  float mask = smoothstep(0.12, 0.55, px.y/uRes.y);',
      '  vec2 p = px/135.0;',
      '  float c = net(p, uTime)*0.65 + net(p*1.9 + 7.0, uTime*1.3)*0.25;',
      '  vec3 shimmer = mix(vec3(0.48, 0.84, 0.95), vec3(0.74, 0.66, 1.0), 0.5 + 0.5*sin(p.x*0.8 + p.y*0.5 + uTime*0.1)); col = shimmer*c*0.15*mask + vec3(0.78, 0.84, 1.0)*ring*0.22;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  var water = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), waterMat);
  water.frustumCulled = false;
  /* The water is the costliest thing to draw and the softest thing to look
     at, so it gets its own half-size picture, redrawn every other frame. */
  var waterScene = new THREE.Scene();
  waterScene.add(water);
  var rtWater = new THREE.WebGLRenderTarget(8, 8, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false });

  /* ------------------------------------------------------------------ *
   * Koi model, seen from above. All measurements are fractions of the
   * fish's length, nose (0) to the tips of the tail fin (1).
   * ------------------------------------------------------------------ */
  function profile(table) {               // a smooth curve through a list of [position, value]
    return function (s) {
      var n = table.length;
      if (s <= table[0][0]) return table[0][1];
      if (s >= table[n - 1][0]) return table[n - 1][1];
      var i = 0;
      while (s > table[i + 1][0]) i++;
      var p0 = table[Math.max(0, i - 1)], p1 = table[i], p2 = table[i + 1], p3 = table[Math.min(n - 1, i + 2)];
      var t = (s - p1[0]) / (p2[0] - p1[0]);
      var m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * (p2[0] - p1[0]);
      var m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
      var t2 = t * t, t3 = t2 * t;
      return Math.max(0, (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2);
    };
  }
  var BODY_END = 0.667, TAIL_START = 0.625;
  /* Half the body's width: a rounded snout, broad shoulders just behind the
     gills, then a long taper to the narrow stalk that carries the tail. */
  var bodyHalf = profile([[0, 0], [0.004, 0.017], [0.012, 0.029], [0.03, 0.045], [0.06, 0.063], [0.10, 0.079], [0.18, 0.094], [0.28, 0.100], [0.38, 0.096], [0.48, 0.080], [0.56, 0.057], [0.62, 0.036], [BODY_END, 0.027]]);
  /* The tail fin: its outer edge fans out, and from 84% back a notch opens
     down the middle, leaving two lobes. */
  var tailOuter = profile([[TAIL_START, 0.032], [BODY_END, 0.030], [0.72, 0.058], [0.78, 0.100], [0.84, 0.138], [0.90, 0.168], [0.96, 0.184], [1.0, 0.170]]);
  var tailInner = profile([[TAIL_START, 0], [0.84, 0], [0.875, 0.020], [0.92, 0.072], [0.96, 0.122], [1.0, 0.168]]);
  function finHalf(t) { return Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.85); }   // a rounded paddle, 0..1 along the fin

  var CHAIN = 24;                         // links in the spine
  var PART = { body: 0, tail: 1, fin: 2, dorsal: 3, barbel: 4, eye: 5 };

  /* Walks the whole fish in a fixed order. On the first walk it records the
     mesh; on every later walk it only moves the points. */
  function Writer() {
    this.pos = []; this.uv = []; this.part = []; this.index = [];
    this.count = 0; this.buffer = null;
  }
  Writer.prototype.vert = function (x, y, u, v, fan, part) {
    var i = this.count++;
    if (this.buffer) { this.buffer[i * 3] = x; this.buffer[i * 3 + 1] = y; }
    else { this.pos.push(x, y, 0); this.uv.push(u, v, fan); this.part.push(part); }
    return i;
  };
  Writer.prototype.quad = function (a, b, c, d) {
    if (!this.buffer) this.index.push(a, b, c, a, c, d);
  };

  function shapeKoi(f, time, w) {
    var L = f.L, P = f.pts, C = f.cen, i, s;
    /* 1. The swimming wave: each link is pushed sideways, a little at the
          head and a lot at the tail, and the push travels backward. */
    for (i = 0; i <= CHAIN; i++) {
      s = i / CHAIN;
      var a = P[Math.max(0, i - 1)], b = P[Math.min(CHAIN, i + 1)];
      var dx = a[0] - b[0], dy = a[1] - b[1], dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var off = L * (0.003 + 0.046 * s * s) * Math.sin(6.5 * s - f.phase);
      C[i][0] = P[i][0] - dy / dl * off;
      C[i][1] = P[i][1] + dx / dl * off;
    }
    for (i = 0; i <= CHAIN; i++) {         // forward direction at each link
      var p = C[Math.max(0, i - 1)], q = C[Math.min(CHAIN, i + 1)];
      var tx = p[0] - q[0], ty = p[1] - q[1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
      C[i][2] = tx / tl;
      C[i][3] = ty / tl;
    }
    var at = f.at;
    function spine(sv) {                  // point and direction anywhere along the spine
      var x = Math.min(CHAIN - 0.0001, Math.max(0, sv * CHAIN)), k = Math.floor(x), fr = x - k;
      var c0 = C[k], c1 = C[k + 1];
      at.x = c0[0] + (c1[0] - c0[0]) * fr;
      at.y = c0[1] + (c1[1] - c0[1]) * fr;
      var ux = c0[2] + (c1[2] - c0[2]) * fr, uy = c0[3] + (c1[3] - c0[3]) * fr, ul = Math.sqrt(ux * ux + uy * uy) || 1;
      at.tx = ux / ul; at.ty = uy / ul;
      at.nx = -at.ty; at.ny = at.tx;
      return at;
    }
    var k, j, row, prev;

    /* 2. Paired fins: a paddle hinged on the side of the body, swept back,
          sculling slowly. Drawn first so the body sits over their roots. */
    function fin(where, side, sweep, len, wide, bend) {
      var A = spine(where), hw = L * bodyHalf(where) * 0.86;
      var hx = A.x + A.nx * hw * side, hy = A.y + A.ny * hw * side;
      var bx = -A.tx, by = -A.ty, ox = A.nx * side, oy = A.ny * side;
      prev = null;
      for (var m = 0; m <= 14; m++) {
        var t = m / 14, ang = sweep - bend * t;                // the tip trails back a little
        var dxx = bx * Math.cos(ang) + ox * Math.sin(ang), dyy = by * Math.cos(ang) + oy * Math.sin(ang);
        var cx = hx + dxx * len * L * t, cy = hy + dyy * len * L * t;
        var half = wide * L * finHalf(t);
        row = [];
        for (var c = 0; c <= 4; c++) {                         // columns across, so the rays fan evenly
          var across = c / 2 - 1;
          row.push(w.vert(cx - dyy * half * across, cy + dxx * half * across, t, across, across, PART.fin));
          if (prev && c) w.quad(prev[c - 1], prev[c], row[c], row[c - 1]);
        }
        prev = row;
      }
    }
    var scull = Math.sin(time * 1.5 + f.seed) * 0.16;
    for (j = -1; j <= 1; j += 2) {
      fin(0.205, j, 1.02 + scull * j, 0.165, 0.050, 0.35);     // pectoral
      fin(0.470, j, 0.62 + scull * 0.4, 0.085, 0.027, 0.20);   // pelvic
    }

    /* 3. Tail fin: two lobes, each a strip from its outer edge to the notch. */
    var NT = 28;
    for (j = -1; j <= 1; j += 2) {
      prev = null;
      for (k = 0; k <= NT; k++) {
        s = TAIL_START + (1 - TAIL_START) * k / NT;
        var T = spine(s), out = L * tailOuter(s), inn = L * tailInner(s);
        var open = Math.min(1, inn / (L * 0.03));
        row = [];
        for (var c2 = 0; c2 <= 6; c2++) {
          var fr2 = c2 / 6, lat = (inn + (out - inn) * fr2) * j;
          row.push(w.vert(T.x + T.nx * lat, T.y + T.ny * lat, k / NT, -open + (1 + open) * fr2, Math.abs(lat) / out, PART.tail));
          if (prev && c2) w.quad(prev[c2 - 1], prev[c2], row[c2], row[c2 - 1]);
        }
        prev = row;
      }
    }

    /* 4. Body: cross-sections from nose to tail stalk, closer together at
          the nose so the snout comes out round. */
    var NB = 36;
    prev = null;
    for (k = 0; k <= NB; k++) {
      s = BODY_END * Math.pow(k / NB, 1.7);
      var B = spine(s), hw2 = L * bodyHalf(s);
      row = [
        w.vert(B.x - B.nx * hw2, B.y - B.ny * hw2, s, -1, 0, PART.body),
        w.vert(B.x, B.y, s, 0, 0, PART.body),
        w.vert(B.x + B.nx * hw2, B.y + B.ny * hw2, s, 1, 0, PART.body)
      ];
      if (prev) { w.quad(prev[0], prev[1], row[1], row[0]); w.quad(prev[1], prev[2], row[2], row[1]); }
      prev = row;
    }

    /* 5. Dorsal fin: from above it is a narrow ridge down the back, leaning
          a little to whichever side the body is bending away from. */
    prev = null;
    for (k = 0; k <= 10; k++) {
      s = 0.30 + 0.29 * k / 10;
      var D = spine(s), lean = L * 0.010 * Math.sin(6.5 * s - f.phase - 0.8), dh = L * 0.0055 * Math.sin(Math.PI * k / 10) + L * 0.0012;
      var d0 = w.vert(D.x + D.nx * (lean - dh), D.y + D.ny * (lean - dh), k / 10, -1, 0, PART.dorsal);
      var d1 = w.vert(D.x + D.nx * (lean + dh), D.y + D.ny * (lean + dh), k / 10, 1, 0, PART.dorsal);
      if (prev) w.quad(prev[0], prev[1], d1, d0);
      prev = [d0, d1];
    }

    /* 6. Eyes, and the barbels at the corners of the mouth that mark a koi. */
    for (j = -1; j <= 1; j += 2) {
      var E = spine(0.085), eo = L * bodyHalf(0.085) * 0.78, er = L * 0.0085;
      var ex = E.x + E.nx * eo * j, ey = E.y + E.ny * eo * j;
      var e0 = w.vert(ex - er, ey - er, -1, -1, 0, PART.eye), e1 = w.vert(ex + er, ey - er, 1, -1, 0, PART.eye);
      var e2 = w.vert(ex + er, ey + er, 1, 1, 0, PART.eye), e3 = w.vert(ex - er, ey + er, -1, 1, 0, PART.eye);
      w.quad(e0, e1, e2, e3);

      var M = spine(0.018), mo = L * bodyHalf(0.018) * 0.9, mx = M.x + M.nx * mo * j, my = M.y + M.ny * mo * j;
      prev = null;
      for (k = 0; k <= 5; k++) {
        var bt = k / 5, bang = 1.25 - 0.55 * bt + 0.12 * Math.sin(time * 1.1 + f.seed + j);
        var bdx = -M.tx * Math.cos(bang) + M.nx * j * Math.sin(bang), bdy = -M.ty * Math.cos(bang) + M.ny * j * Math.sin(bang);
        var bx2 = mx + bdx * L * 0.05 * bt, by2 = my + bdy * L * 0.05 * bt, bh = L * 0.0032 * (1 - bt * 0.6);
        var b0 = w.vert(bx2 - bdy * bh, by2 + bdx * bh, bt, -1, 0, PART.barbel);
        var b1 = w.vert(bx2 + bdy * bh, by2 - bdx * bh, bt, 1, 0, PART.barbel);
        if (prev) w.quad(prev[0], prev[1], b1, b0);
        prev = [b0, b1];
      }
    }
  }

  var KOI_VERT = [
    'attribute vec3 aUv;',
    'attribute float aPart;',
    'varying vec3 vUv;',
    'varying float vPart;',
    'void main(){',
    '  vUv = aUv;',
    '  vPart = aPart;',
    '  gl_Position = projectionMatrix*modelViewMatrix*vec4(position.xy, 0.0, 1.0);',
    '}'
  ].join('\n');
  var KOI_FRAG = [
    'uniform vec3 uBase;',        // skin
    'uniform vec3 uMark;',        // the colour of its patches
    'uniform vec3 uFin;',
    'uniform float uCover;',      // how much of the skin the patches cover, 0..1
    'uniform float uSpots;',      // black spots, as on a sanke
    'uniform float uNet;',        // a net of coloured scale edges, as on an ochiba
    'uniform float uSeed;',
    'uniform float uDepth;',      // 0 at the surface, 1 deep
    'uniform float uAlpha;',
    'varying vec3 vUv;',
    'varying float vPart;',
    NOISE,
    'void main(){',
    '  float av = abs(vUv.y);',
    '  float fw = fwidth(vUv.y);',
    '  float edge = smoothstep(1.0 - fw*2.4, 1.0 - fw*0.8, av);',     // an outline about 1.5 pixels wide
    '  float s = vUv.x/' + BODY_END.toFixed(3) + ';',
    '  float stalk = 1.0 - smoothstep(0.90, 1.0, s);',
    '  float grow = vPart > 0.5 && vPart < 1.5 ? smoothstep(0.0, 0.16, vUv.x) : 1.0;',                 // the body thins out into the tail
    '  float gill = 1.0 - smoothstep(0.0, fwidth(vUv.x)*1.6, abs(vUv.x - (0.165 - 0.035*av*av)));',
    '  gill *= smoothstep(0.30, 0.50, av)*(1.0 - edge);',
    '  vec3 col;',
    '  if (vPart < 0.5) {',
    /* skin and markings */
    '    vec2 q = vec2(s*3.3, vUv.y*1.1) + uSeed;',
    '    float n = vnoise(q)*0.66 + vnoise(q*2.3 + 5.1)*0.34;',
    '    float mark = smoothstep(1.0 - uCover - 0.02, 1.0 - uCover + 0.02, n*1.25 - 0.12);',
    '    vec3 skin = mix(uBase, uMark, mark);',
    '    float sc = abs(sin(vUv.x*140.0 + vUv.y*5.5))*abs(sin(vUv.x*140.0 - vUv.y*5.5));',
    '    float line = (1.0 - smoothstep(0.0, 0.22, sc))*smoothstep(0.24, 0.36, s);',   // the edges of the scales
    '    skin = mix(skin, uMark, uNet*line);',
    '    float ink = uSpots*smoothstep(0.69, 0.73, vnoise(vec2(s*8.5, vUv.y*2.7) + uSeed*1.7));',
    '    skin = mix(skin, vec3(0.20, 0.22, 0.42), 0.85*ink);',
    /* a rounded back: lit along the top, falling away at the flanks */
    '    float back = sqrt(max(0.0, 1.0 - av*av));',
    '    float sheen = exp(-pow((vUv.y + 0.28)/0.20, 2.0))*smoothstep(0.08, 0.25, s)*(1.0 - smoothstep(0.65, 1.0, s));',
    '    vec3 pearl = mix(vec3(0.62, 0.90, 1.0), vec3(0.84, 0.74, 1.0), 0.5 + 0.5*sin(s*5.0 + uSeed));',   // cyan to lavender along the rim
    '    col = skin*(0.16 + 0.50*back)*(1.0 - line*0.14*(1.0 - uNet)) + mix(skin, pearl, 0.55)*(edge*0.55 + smoothstep(0.55, 1.0, av)*0.16) + vec3(1.0, 0.97, 0.90)*sheen*0.14*(1.0 - ink);',
    '    col *= (1.0 - gill*0.30)*stalk;',
    '  } else if (vPart < 2.5) {',
    /* tail and paired fins: thin and see-through, with rays */
    '    float k = vPart < 1.5 ? 26.0 : 5.5;',
    '    float rays = smoothstep(0.50, 1.0, abs(sin(vUv.z*k)));',
    '    float root = 1.0 - smoothstep(0.0, 0.55, vUv.x);',
    '    col = mix(uFin, vec3(0.74, 0.84, 1.0), 0.45)*(0.05 + root*0.18 + rays*0.10 + edge*0.40)*grow;',
    '  } else if (vPart < 3.5) {',
    '    col = uFin*0.40;',
    '  } else if (vPart < 4.5) {',
    '    col = uFin*0.45;',
    '  } else {',
    '    col = vec3(1.0)*(1.0 - smoothstep(0.5, 1.0, length(vUv.xy)))*0.10;',
    '  }',
    /* deeper fish are dimmer and bluer */
    '  col = mix(col, col*vec3(0.66, 0.72, 1.0), uDepth)*(1.0 - 0.45*uDepth);',
    '  gl_FragColor = vec4(col*uAlpha, 1.0);',
    '}'
  ].join('\n');

  var WHITE = [1.0, 0.95, 0.90], RED = [1.0, 0.44, 0.24], GOLD = [1.0, 0.76, 0.40];
  /* The fish, after the photograph: one large white, red-and-white kohaku,
     a golden one, a sanke with black spots, and a muted grey-and-gold one. */
  var KOI = [
    { L: 340, base: WHITE, mark: [1.0, 0.86, 0.60], cover: 0.16, fin: WHITE, depth: 0.12 },
    { L: 250, base: WHITE, mark: RED, cover: 0.52, fin: WHITE, depth: 0.0 },
    { L: 225, base: GOLD, mark: [1.0, 0.76, 0.30], cover: 0.35, fin: [1.0, 0.74, 0.40], depth: 0.08 },
    { L: 200, base: WHITE, mark: RED, cover: 0.42, spots: 1, fin: WHITE, depth: 0.30 },
    { L: 170, base: [0.50, 0.54, 0.76], mark: [1.0, 0.82, 0.48], cover: 0.0, net: 0.85, fin: [0.80, 0.72, 0.56], depth: 0.50 },
    { L: 185, base: WHITE, mark: RED, cover: 0.68, fin: [1.0, 0.88, 0.80], depth: 0.18 },
    { L: 150, base: [1.0, 0.52, 0.32], mark: RED, cover: 0.4, fin: [1.0, 0.62, 0.38], depth: 0.40 }
  ];

  function makeKoi(k, speed) {
    var f = {
      base: k.L, L: k.L, v: speed,
      pts: [], cen: [], at: {},
      x: 0, y: 0, h: 0, turn: 0, boost: 0,
      seed: rnd() * 10, phase: rnd() * 6.28, lastRipple: -10, placed: false,
      ring: 0.4 + rnd() * 0.62, dir: 1
    };
    for (var i = 0; i <= CHAIN; i++) { f.pts.push([0, 0]); f.cen.push([0, 0, 1, 0]); }
    var w = new Writer();
    shapeKoi(f, 0, w);
    var geo = new THREE.BufferGeometry();
    f.position = new THREE.BufferAttribute(new Float32Array(w.pos), 3);
    f.position.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', f.position);
    geo.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(w.uv), 3));
    geo.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(w.part), 1));
    geo.setIndex(w.index);
    f.writer = w;
    w.buffer = f.position.array;
    f.mat = material({
      uniforms: {
        uBase: v3(k.base), uMark: v3(k.mark), uFin: v3(k.fin), uCover: { value: k.cover },
        uSpots: { value: k.spots || 0 }, uNet: { value: k.net || 0 }, uSeed: { value: 2.3 + rnd() * 40 },
        uDepth: { value: k.depth }, uAlpha: { value: 1 }
      },
      vertexShader: KOI_VERT,
      fragmentShader: KOI_FRAG
    });
    f.mesh = new THREE.Mesh(geo, f.mat);
    f.mesh.frustumCulled = false;
    f.mesh.renderOrder = 1;
    scene.add(f.mesh);
    return f;
  }
  function straighten(f) {                 // lay the spine out straight behind the head
    for (var i = 0; i <= CHAIN; i++) {
      f.pts[i][0] = f.x - Math.cos(f.h) * f.L * i / CHAIN;
      f.pts[i][1] = f.y - Math.sin(f.h) * f.L * i / CHAIN;
    }
  }
  function follow(f) {                     // the head leads; every link follows the one in front
    var seg = f.L / CHAIN;
    f.pts[0][0] = f.x; f.pts[0][1] = f.y;
    for (var i = 1; i <= CHAIN; i++) {
      var a = f.pts[i - 1], b = f.pts[i];
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
      b[0] = a[0] + dx / d * seg;
      b[1] = a[1] + dy / d * seg;
    }
  }
  function redraw(f, time) {
    f.writer.count = 0;
    shapeKoi(f, time, f.writer);
    f.position.needsUpdate = true;
  }

  var fishes = KOI.map(function (k, i) {
    var f = makeKoi(k, 15 + rnd() * 9 + (340 - k.L) * 0.03);
    f.dir = (i === 3 || i === 5) ? -1 : 1;          // most drift one way round, two the other
    return f;
  });

  /* ------------------------------------------------------------------ *
   * Waterlilies: pads and a few blooms, all in one mesh. Each is a square
   * that the fragment shader turns into a notched pad or rings of petals.
   * ------------------------------------------------------------------ */
  var padMat = material({
    uniforms: { uTime: uTime },
    vertexShader: [
      'uniform float uTime;',
      'attribute vec2 aCorner;',
      'attribute vec4 aParam;',               // radius, turn, random, kind (0 pad, 1 bloom)
      'varying vec2 vC;',                     // position on the pad
      'varying vec2 vS;',                     // the same, as it sits on screen
      'varying vec2 vW;',                     // position in the pond
      'varying vec4 vP;',
      'void main(){',
      '  float a = aParam.y + 0.05*sin(uTime*0.23 + aParam.z*20.0);',
      '  vec2 c = vec2(cos(a)*aCorner.x - sin(a)*aCorner.y, sin(a)*aCorner.x + cos(a)*aCorner.y);',
      '  vec2 drift = 3.0*vec2(sin(uTime*0.31 + aParam.z*40.0), cos(uTime*0.27 + aParam.z*31.0));',
      '  vC = aCorner;',
      '  vS = c;',
      '  vP = aParam;',
      '  vW = position.xy + drift + c*aParam.x;',
      '  gl_Position = projectionMatrix*modelViewMatrix*vec4(vW, 0.0, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform float uTime;',
      'varying vec2 vC;',
      'varying vec2 vS;',
      'varying vec2 vW;',
      'varying vec4 vP;',
      NOISE,
      'void main(){',
      '  float r = length(vC);',
      '  float ang = atan(vC.y, vC.x);',
      '  float px = fwidth(r);',                                       // one pixel, in pad units
      '  vec3 col = vec3(0.0);',
      '  float alpha = 0.0;',
      '  if (vP.w < 0.5) {',
      '    float old = step(0.80, vP.z);',                            // a few leaves are past their best
      '    float rag = old*0.07*(vnoise(vec2(ang*5.0, vP.z*30.0)) - 0.5);',
      '    float edgeR = 0.93 + 0.03*sin(ang*6.0 + vP.z*20.0) + rag;', // a slightly wavy rim
      '    float cut = abs(ang) - 0.19*(1.0 - 0.35*r);',              // the notch every lily pad has
      '    float inside = (1.0 - smoothstep(edgeR - px, edgeR, r))*smoothstep(0.0, px*1.5/max(r, 0.05), cut);',
      '    float rim = smoothstep(edgeR - px*2.6, edgeR - px, r);',
      '    float cutEdge = 1.0 - smoothstep(0.0, px*2.4/max(r, 0.05), cut);',
      '    float veins = smoothstep(0.985, 1.0, abs(cos(ang*5.5)))*smoothstep(0.10, 0.4, r);',
      '    vec3 g = mix(vec3(0.24, 0.56, 0.32), vec3(0.46, 0.80, 0.46), fract(vP.z*7.3));',
      '    g = mix(g, vec3(0.68, 0.88, 0.52), smoothstep(0.55, 1.0, fract(vP.z*3.1))*0.55);',
      '    float yellowing = old*smoothstep(0.30, 0.95, r + 0.5*(vnoise(vC*3.0 + vP.z*9.0) - 0.5));',
      '    g = mix(g, vec3(0.94, 0.84, 0.54), yellowing*0.75);',
      '    float spot = old*smoothstep(0.70, 0.78, vnoise(vC*5.0 + vP.z*17.0));',
      '    g = mix(g, vec3(0.62, 0.48, 0.44), spot*0.5);',
      '    float sun = 0.55 + 0.45*smoothstep(0.25, 0.75, vnoise(vW*0.007 + uTime*0.03));',   // dappled light
      '    vec2 gp = vS - vec2(-0.26, -0.32);',
      '    float gloss = exp(-dot(gp, gp)/0.11)*(0.6 + 0.4*sun);',                             // a soft shine toward the sun
      '    float glassRim = smoothstep(edgeR - 0.20, edgeR, r);',
      '    col = g*sun*(0.50 + 0.30*(1.0 - r) + glassRim*0.34)*(1.0 + veins*0.55) + vec3(1.0, 0.97, 0.92)*gloss*0.22 + vec3(0.76, 1.0, 0.80)*max(rim, cutEdge)*0.50;',
      '    alpha = inside*0.60;',
      '  } else {',
      '    for (int k = 0; k < 3; k++) {',                            // three rings of pointed petals
      '      float fk = float(k);',
      '      float R = 0.95 - fk*0.27;',
      '      float n = 9.0 - fk;',
      '      float rho = R*(1.0 - 0.46*pow(abs(sin(n*0.5*(ang + fk*0.45 + vP.z*3.0))), 1.3));',
      '      float inside = 1.0 - smoothstep(rho - px, rho, r);',
      '      float tip = smoothstep(rho - 0.34, rho, r);',
      '      vec3 petal = mix(vec3(1.0, 0.46, 0.72), vec3(1.0, 0.80, 0.90), fk*0.5)*(0.50 + 0.50*tip) + vec3(1.0, 0.94, 0.98)*smoothstep(rho - px*2.4, rho, r)*0.35;',
      '      col = mix(col, petal, inside);',
      '      alpha = max(alpha, inside*0.80);',
      '    }',
      '    float heart = 1.0 - smoothstep(0.09, 0.14, r);',
      '    col = mix(col, vec3(1.0, 0.82, 0.36), heart); alpha = max(alpha, heart);',
      '  }',
      '  gl_FragColor = vec4(col, alpha);',
      '}'
    ].join('\n')
  }, THREE.NormalBlending);
  var pads = new THREE.Mesh(new THREE.BufferGeometry(), padMat);
  pads.frustumCulled = false;
  pads.renderOrder = 2;
  scene.add(pads);
  var padSpots = [];                        // pad centres, for the ambient ripples

  function buildPads() {
    var pr = mulberry32(412);
    var unit = Math.max(0.62, Math.min(1.15, W / 1300));
    var items = [], blooms = [];
    padSpots = [];
    /* The pads frame open water. Clusters list x, y, pad count, bloom count, and spread. */
    var clusters = W < 640
      ? [[0.12, 0.46, 5, 1, 0.8], [0.92, 0.38, 4, 1, 0.8]]
      : [[0.07, 0.62, 9, 1, 1.0], [0.25, 0.37, 4, 1, 0.7], [0.93, 0.42, 9, 2, 1.0], [0.70, 0.33, 3, 0, 0.6], [0.36, 0.93, 4, 0, 0.8]];
    clusters.forEach(function (c) {
      var cx = c[0] * W, cy = c[1] * H, first = padSpots.length;
      for (var i = 0; i < c[2]; i++) {
        var ang = pr() * Math.PI * 2, dist = (i === 0 ? 0 : 50 + pr() * 120) * unit * c[4];
        var rad = (28 + pr() * 46) * unit;
        var x = cx + Math.cos(ang) * dist * 1.25, y = cy + Math.sin(ang) * dist * 0.9;
        items.push([x, y, rad, pr() * Math.PI * 2, pr(), 0]);
        padSpots.push([x, y, rad]);
      }
      for (var b = 0; b < c[3]; b++) {
        var spot = padSpots[first + b * 3], ba = pr() * Math.PI * 2;
        blooms.push([spot[0] + Math.cos(ba) * spot[2] * 0.7, spot[1] + Math.sin(ba) * spot[2] * 0.7, (34 + pr() * 12) * unit, pr() * 6.28, pr(), 1]);
      }
    });
    items = items.concat(blooms);           // blooms sit on top of every pad
    var pos = [], corner = [], param = [], index = [];
    items.forEach(function (it, n) {
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
        pos.push(it[0], it[1], 0);
        corner.push(c[0], c[1]);
        param.push(it[2], it[3], it[4], it[5]);
      });
      index.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3);
    });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('aCorner', new THREE.BufferAttribute(new Float32Array(corner), 2));
    geo.setAttribute('aParam', new THREE.BufferAttribute(new Float32Array(param), 4));
    geo.setIndex(index);
    pads.geometry.dispose();
    pads.geometry = geo;
  }

  /* ------------------------------------------------------------------ *
   * Finish: a soft glow at two sizes and a tone curve, the same chain as
   * the lily, laid over water that deepens to blue-black.
   * ------------------------------------------------------------------ */
  var postScene = new THREE.Scene();
  var postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  var postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
  postQuad.frustumCulled = false;
  postScene.add(postQuad);
  var POST_VERT = 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  var HDR = renderer.capabilities.isWebGL2 && !!renderer.extensions.get('EXT_color_buffer_float');
  var rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: HDR ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, stencilBuffer: false };
  var rtFull = new THREE.WebGLRenderTarget(8, 8, rtOpts);
  var rtA = new THREE.WebGLRenderTarget(8, 8, rtOpts);
  var rtB = new THREE.WebGLRenderTarget(8, 8, rtOpts);
  var rtC = new THREE.WebGLRenderTarget(8, 8, rtOpts);
  var rtD = new THREE.WebGLRenderTarget(8, 8, rtOpts);
  function postMaterial(uniforms, body) {
    return new THREE.ShaderMaterial({ uniforms: uniforms, depthTest: false, depthWrite: false, vertexShader: POST_VERT, fragmentShader: body.join('\n') });
  }
  var downMat = postMaterial({ tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } }, [
    'uniform sampler2D tSrc;',
    'uniform vec2 uTexel;',
    'varying vec2 vUv;',
    'void main(){',
    '  vec3 c = texture2D(tSrc, vUv + uTexel*vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, -1.0)).rgb',
    '         + texture2D(tSrc, vUv + uTexel*vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, 1.0)).rgb;',
    '  gl_FragColor = vec4(c*0.25, 1.0);',
    '}'
  ]);
  var blurMat = postMaterial({ tSrc: { value: null }, uDir: { value: new THREE.Vector2() } }, [
    'uniform sampler2D tSrc;',
    'uniform vec2 uDir;',
    'varying vec2 vUv;',
    'void main(){',
    '  vec3 c = texture2D(tSrc, vUv).rgb*0.227;',
    '  c += (texture2D(tSrc, vUv + uDir*1.385).rgb + texture2D(tSrc, vUv - uDir*1.385).rgb)*0.316;',
    '  c += (texture2D(tSrc, vUv + uDir*3.231).rgb + texture2D(tSrc, vUv - uDir*3.231).rgb)*0.070;',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'
  ]);
  var compMat = postMaterial({
    tScene: { value: rtFull.texture },
    tGlow: { value: rtA.texture },
    tWide: { value: rtD.texture },
    tWater: { value: rtWater.texture },
    uPage: { value: PAGE },
    uDeep: { value: DEEP }
  }, [
    'uniform sampler2D tScene;',
    'uniform sampler2D tGlow;',
    'uniform sampler2D tWide;',
    'uniform sampler2D tWater;',
    'uniform vec3 uPage;',
    'uniform vec3 uDeep;',
    'varying vec2 vUv;',
    'void main(){',
    '  vec4 sc = texture2D(tScene, vUv);',
    '  vec3 c = sc.rgb + texture2D(tWater, vUv).rgb*(1.0 - 0.45*min(sc.a, 1.0));',
    '  c += texture2D(tGlow, vUv).rgb*0.30 + texture2D(tWide, vUv).rgb*0.42;',
    '  float m = max(c.r, max(c.g, c.b));',
    '  c *= (1.0 - exp(-m*1.7))/max(m, 0.0001);',
    '  vec3 ground = mix(uPage, uDeep, smoothstep(0.0, 0.72, 1.0 - vUv.y));',
    '  gl_FragColor = vec4(ground + clamp(c, 0.0, 1.0), 1.0);',
    '}'
  ]);

  var bufW = 1, bufH = 1, pondTop = 0, pondBot = 1, active = fishes.length;
  var pool = { x: 0, y: 0, a: 1, b: 1 };       // the open water the koi circle in
  function layout() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const previousWidth = W;
    const previousHeight = H;
    // Keep the pond's proportions as the tile moves between bento sizes.
    const scale = Math.max(1, 560 / width, 280 / height);
    W = width * scale;
    H = height * scale;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality));
    renderer.setSize(width, height, false);
    var size = renderer.getDrawingBufferSize(new THREE.Vector2());
    bufW = size.x; bufH = size.y;
    rtFull.setSize(bufW, bufH);
    var qw = Math.max(2, Math.round(bufW / 4)), qh = Math.max(2, Math.round(bufH / 4));
    rtA.setSize(qw, qh);
    rtB.setSize(qw, qh);
    rtC.setSize(Math.max(2, Math.round(qw / 2)), Math.max(2, Math.round(qh / 2)));
    rtD.setSize(rtC.width, rtC.height);
    rtWater.setSize(Math.ceil(bufW / 2), Math.ceil(bufH / 2));
    tick = 0;

    camera.left = 0; camera.right = W; camera.top = 0; camera.bottom = H;
    camera.updateProjectionMatrix();
    waterMat.uniforms.uRes.value.set(W, H);

    pondTop = H * 0.10;
    pondBot = H * 0.90;
    pool.x = W * 0.49;
    pool.y = (pondTop + pondBot) * 0.5 + H * 0.02;
    pool.a = W * 0.33;
    pool.b = (pondBot - pondTop) * 0.36;
    var unit = Math.max(0.31, Math.min(0.8, Math.min(W / 950, H / 520)));
    active = W < 640 ? 5 : fishes.length;      // smaller screens get smaller and fewer koi
    fishes.forEach(function (f, i) {
      f.mesh.visible = i < active;
      f.L = f.base * unit;
      if (!f.placed) {                         // start spread around the pool, already circling
        var th = i / active * Math.PI * 2 + rnd() * 0.6;
        f.x = pool.x + Math.cos(th) * pool.a * f.ring;
        f.y = pool.y + Math.sin(th) * pool.b * f.ring;
        f.h = Math.atan2(Math.cos(th) * pool.b * f.dir, -Math.sin(th) * pool.a * f.dir);
        f.placed = true;
      } else {
        f.x *= W / previousWidth;
        f.y *= H / previousHeight;
      }
      f.x = Math.max(20, Math.min(W - 20, f.x));
      f.y = Math.max(pondTop + 20, Math.min(pondBot - 20, f.y));
      straighten(f);
    });
    buildPads();
  }

  function angleTo(target, from) {
    return Math.atan2(Math.sin(target - from), Math.cos(target - from));
  }
  function swim(dt, time) {
    var reach = Math.min(160, Math.min(W, H) * 0.32);
    var cursorOn = time < cursor.until;
    for (var i = 0; i < active; i++) {
      var f = fishes[i];
      /* an unhurried wander */
      var turn = 0.16 * Math.sin(time * 0.11 + f.seed * 3.1) + 0.11 * Math.sin(time * 0.27 + f.seed * 7.7);
      /* a loose circle around the open water: follow the ring, and ease
         back toward it when it drifts too far in or out */
      var qx = (f.x - pool.x) / pool.a, qy = (f.y - pool.y) / pool.b, rho = Math.sqrt(qx * qx + qy * qy);
      if (rho > 0.04) {
        var th = Math.atan2(qy, qx);
        var tx = -Math.sin(th) * pool.a * f.dir, ty = Math.cos(th) * pool.b * f.dir, tl = Math.sqrt(tx * tx + ty * ty);
        var ox = Math.cos(th) * pool.a, oy = Math.sin(th) * pool.b, ol = Math.sqrt(ox * ox + oy * oy);
        var want = f.ring + 0.14 * Math.sin(time * 0.045 + f.seed), pull = Math.max(-1, Math.min(1, (want - rho) * 1.7));
        turn += 0.55 * angleTo(Math.atan2(ty / tl + oy / ol * pull, tx / tl + ox / ol * pull), f.h);
      }
      /* turn back from the edges of the pond */
      var away = 0;
      away = Math.max(0, 1 - (f.y - pondTop) / (H * 0.18));        if (away > 0) turn += 1.2 * away * angleTo(Math.cos(f.h) >= 0 ? 0.5 : Math.PI - 0.5, f.h);
      away = Math.max(0, 1 - (pondBot - f.y) / (H * 0.18));        if (away > 0) turn += 1.2 * away * angleTo(Math.cos(f.h) >= 0 ? -0.5 : Math.PI + 0.5, f.h);
      away = Math.max(0, 1 - f.x / (W * 0.12));                    if (away > 0) turn += 1.2 * away * angleTo(Math.sin(f.h) >= 0 ? 0.5 : -0.5, f.h);
      away = Math.max(0, 1 - (W - f.x) / (W * 0.12));              if (away > 0) turn += 1.2 * away * angleTo(Math.sin(f.h) >= 0 ? Math.PI - 0.5 : Math.PI + 0.5, f.h);
      /* give each other room */
      for (var j = 0; j < active; j++) {
        if (j === i) continue;
        var g = fishes[j], gx = g.pts[8][0], gy = g.pts[8][1];
        var dx = f.x - gx, dy = f.y - gy, d = Math.sqrt(dx * dx + dy * dy), room = (f.L + g.L) * 0.36;
        if (d < room && d > 1) turn += 0.6 * (1 - d / room) * angleTo(Math.atan2(dy, dx), f.h);
      }
      /* swim away from the cursor */
      if (cursorOn) {
        var mx = f.pts[6][0], my = f.pts[6][1];
        var cx = mx - cursor.x, cy = my - cursor.y, cd = Math.sqrt(cx * cx + cy * cy);
        if (cd < reach) {
          var fear = 1 - cd / reach;
          turn += 2.4 * fear * angleTo(Math.atan2(cy, cx), f.h);
          f.boost = Math.max(f.boost, fear);
          if (fear > 0.45 && time - f.lastRipple > 2.6) { addRipple(mx, my, 0.8); f.lastRipple = time; }
        }
      }
      turn = Math.max(-1.1, Math.min(1.1, turn));           // a koi cannot spin on the spot
      f.turn += (turn - f.turn) * Math.min(1, dt * 2.2);
      f.h += f.turn * dt;
      f.boost *= Math.exp(-dt * 0.9);
      var v = f.v * (1 + 1.4 * f.boost);
      f.x += Math.cos(f.h) * v * dt;
      f.y += Math.sin(f.h) * v * dt;
      follow(f);
      f.phase += dt * (1.3 + v / f.L * 9.0);
      f.mat.uniforms.uAlpha.value = Math.max(0, Math.min(1, (f.y - pondTop + 60) / 140));   // fades out where the pond does
      redraw(f, time);
    }
  }
  function pass(mat, target) {
    postQuad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(postScene, postCam);
  }
  function draw() {
    for (var i = 0; i < RIPPLES; i++) {
      var age = uTime.value - ripples[i].born;
      ripples[i].v.z = age;
      ripples[i].v.w = age < 3.6 ? ripples[i].strength * Math.max(0, 1 - age / 3.6) : 0;
    }
    if (tick++ % 2 === 0) {
      renderer.setRenderTarget(rtWater);
      renderer.render(waterScene, postCam);
    }
    renderer.setRenderTarget(rtFull);
    renderer.render(scene, camera);
    downMat.uniforms.tSrc.value = rtFull.texture; downMat.uniforms.uTexel.value.set(1 / bufW, 1 / bufH); pass(downMat, rtA);
    blurMat.uniforms.tSrc.value = rtA.texture; blurMat.uniforms.uDir.value.set(1 / rtA.width, 0); pass(blurMat, rtB);
    blurMat.uniforms.tSrc.value = rtB.texture; blurMat.uniforms.uDir.value.set(0, 1 / rtA.height); pass(blurMat, rtA);
    blurMat.uniforms.tSrc.value = rtA.texture; blurMat.uniforms.uDir.value.set(1 / rtC.width, 0); pass(blurMat, rtC);
    blurMat.uniforms.tSrc.value = rtC.texture; blurMat.uniforms.uDir.value.set(0, 1 / rtC.height); pass(blurMat, rtD);
    pass(compMat, null);
  }

  const cursor = { x: 0, y: 0, until: -1 };
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let pointerTime = -Infinity;

  function pointAt(event) {
    if (motion.matches || event.timeStamp - pointerTime < 32) return;
    pointerTime = event.timeStamp;
    const box = canvas.getBoundingClientRect();
    cursor.x = ((event.clientX - box.left) / box.width) * W;
    cursor.y = ((event.clientY - box.top) / box.height) * H;
    cursor.until = event.pointerType === "mouse" ? Infinity : uTime.value + 1.6;
  }

  function clearPointer() {
    cursor.until = -1;
  }

  let frameId = 0;
  let lastFrame = 0;
  let lateFrames = 0;
  let nextAmbient = 2;
  let onScreen = false;
  let contextLost = false;

  function drawStill() {
    tick = 0;
    swim(0, uTime.value);
    draw();
  }

  function frame(now) {
    frameId = requestAnimationFrame(frame);
    const raw = (now - lastFrame) / 1000;
    if (raw < 1 / 64) return;
    lastFrame = now;
    if (raw <= 0.25) lateFrames = raw > 0.024 ? lateFrames + 1 : Math.max(0, lateFrames - 2);
    if (lateFrames > 80 && quality > 1) {
      quality = Math.max(1, quality - 0.25);
      lateFrames = 0;
      layout();
    }
    const dt = Math.min(raw, 0.05);
    uTime.value += dt;
    swim(dt, uTime.value);
    if (uTime.value > nextAmbient && padSpots.length) {
      const [x, y, radius] = padSpots[Math.floor(Math.random() * padSpots.length)];
      addRipple(x + (Math.random() - 0.5) * radius * 2.4, y + (Math.random() - 0.5) * radius * 2.4, 0.45);
      nextAmbient = uTime.value + 3 + Math.random() * 4;
    }
    draw();
  }

  function syncPlayback() {
    if (onScreen && !document.hidden && !motion.matches && !contextLost) {
      if (frameId) return;
      lastFrame = performance.now();
      frameId = requestAnimationFrame(frame);
    } else if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      clearPointer();
    }
  }

  function resize() {
    if (contextLost) return;
    layout();
    drawStill();
  }

  function loseContext(event) {
    event.preventDefault();
    contextLost = true;
    syncPlayback();
    setReady(false);
  }

  function restoreContext() {
    contextLost = false;
    resize();
    syncPlayback();
    setReady(true);
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncPlayback();
  });

  resize();
  setReady(true);
  resizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  motion.addEventListener("change", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
  pointerTarget.addEventListener("pointermove", pointAt, { passive: true });
  pointerTarget.addEventListener("pointerdown", pointAt, { passive: true });
  pointerTarget.addEventListener("pointerleave", clearPointer);
  canvas.addEventListener("webglcontextlost", loseContext);
  canvas.addEventListener("webglcontextrestored", restoreContext);

  return () => {
    cancelAnimationFrame(frameId);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    motion.removeEventListener("change", syncPlayback);
    document.removeEventListener("visibilitychange", syncPlayback);
    pointerTarget.removeEventListener("pointermove", pointAt);
    pointerTarget.removeEventListener("pointerdown", pointAt);
    pointerTarget.removeEventListener("pointerleave", clearPointer);
    canvas.removeEventListener("webglcontextlost", loseContext);
    canvas.removeEventListener("webglcontextrestored", restoreContext);
    fishes.forEach(({ mesh }) => {
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    for (const mesh of [pads, water, postQuad]) mesh.geometry.dispose();
    for (const material of [padMat, waterMat, downMat, blurMat, compMat]) material.dispose();
    for (const target of [rtFull, rtA, rtB, rtC, rtD, rtWater]) target.dispose();
    renderer.dispose();
  };
}
