(() => {
  'use strict';
  const canvas = document.getElementById('lens');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  // Filter the broad spectral caustics at a lower resolution, retaining the
  // fine specular edges at the display's native resolution.
  const glow = document.createElement('canvas');
  const haze = glow.getContext('2d');
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, hypot, min, max } = Math;
  const clamp = n => max(0, min(1, n));

  // Each rim has its own silhouette. The four columns are horizontal inset,
  // height, lateral travel and vertical travel as fractions of the artboard.
  const left = [
    [.55,-.055,0,0], [.32,.009,.06,.018], [.168,.042,.036,.03],
    [.065,.158,.035,.029], [.124,.246,.045,.035], [.048,.37,.032,.039],
    [.068,.508,.027,.035], [.157,.615,.034,.033], [.249,.715,.039,.04],
    [.255,.891,.026,.036], [.305,1.08,.041,0]
  ];
  const right = [
    [.56,-.048,0,0], [.347,.008,.051,.024], [.242,.052,.045,.035],
    [.18,.208,.047,.048], [.116,.325,.038,.04], [.067,.486,.035,.043],
    [.078,.6,.038,.039], [.135,.74,.042,.031], [.163,.879,.048,.034],
    [.222,1.08,.04,0]
  ];
  let width, height, unit, portrait, time = 0;
  const mouse = { x: -2, y: -2, amount: 0, target: 0, tx: -2, ty: -2 };

  // Sample the moving spline once and use its normal for all glass layers.
  function rim(knots, side) {
    const phase = time * .49 + side * 2.7;
    const points = knots.map(([x, y, dx, dy], i) => {
      x += dx * (.72 * sin(phase + i * 1.49) + .28 * sin(i * 2.45 - phase * 1.32));
      y += dy * sin(i * 1.72 - phase * .92);
      const vertical = clamp((y + .01) * 8);
      x *= 1 - portrait * vertical * (.50 + .09 * clamp((y - .38) * 3));
      if (side) x = 1 - x;
      const vx = mouse.x - x, vy = mouse.y - y;
      const pull = mouse.amount * .18 * Math.exp(-12 * (vx * vx + vy * vy));
      return [(x + vx * pull)*width, (y + vy * pull)*height];
    });
    const result = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[max(0, i - 1)], b = points[i], c = points[i+1], d = points[min(i+2, points.length-1)];
      for (let j = 0; j < 20; j++) {
        const u = j/20, v = u*u, k = u*v;
        const f = (v - .5*(u+k)), g = 1 + 1.5*k - 2.5*v, h = .5*u + 2*v - 1.5*k, l = .5*(k-v);
        result.push({x:a[0]*f+b[0]*g+c[0]*h+d[0]*l, y:a[1]*f+b[1]*g+c[1]*h+d[1]*l});
      }
    }
    let distance = 0;
    result.forEach((p, i) => {
      const a = result[max(0,i-1)], b = result[min(i+1,result.length-1)];
      const dx = b.x-a.x, dy = b.y-a.y;
      distance += hypot(p.x-a.x, p.y-a.y);
      const z = distance / unit;
      const s = sin(z * .013 - phase), t = cos(z * .027 + phase * 1.2);
      const normal = (side ? 1 : -1) * unit / max(.01,hypot(dx,dy));
      p.nx = normal * dy;
      p.ny = -normal * dx;
      p.depth = 7.8 + 5.8*s + 2.98*t + 1.85*sin(.038*z+phase);
      p.split = 2.3 + 2.9*sin(.015*z - phase * 1.07) + 1.36*t;
      p.echo = 10 + 21*cos(.012*z + phase) + 12*sin(.016*z + 2*phase);
    });
    return result;
  }

  function trace(points, thickness = 0, disperse = 0, echo = 0) {
    const path = new Path2D();
    for (const p of points) {
      const offset = p.depth*thickness + p.split*disperse + p.echo*echo;
      path.lineTo(p.x+p.nx*offset, p.y+p.ny*offset);
    }
    return path;
  }

  function stroke(path, ink, size, opacity, layer = ctx) {
    layer.strokeStyle = ink;
    layer.lineWidth = size*unit;
    layer.globalAlpha = opacity;
    layer.stroke(path);
  }

  function glint({x,y}, radius, color, opacity) {
    const r = radius * unit;
    const light = ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0, '#fff');
    light.addColorStop(.14, color+'cf');
    light.addColorStop(.36, color+'48');
    light.addColorStop(1, color+'00');
    ctx.globalAlpha = opacity;
    ctx.fillStyle = light;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }

  function glass(points, side) {
    const phase = side * 2.57 + time * .39;
    function paint(color, variation = 0, strength = 1) {
      const gradient = ctx.createLinearGradient(0,0,0,height);
      for (let i = 0; i <= 32; i++) {
        const y = i / 32;
        const shine = .54 + .34*sin(y*16 + phase + variation) + .28*cos(y*29-phase*1.6+variation);
        const dim = clamp((1-y)*4.5) * (1-portrait*.62*clamp((y-.63)*6));
        const alpha = Math.round(255 * clamp(shine*strength) * dim * dim);
        gradient.addColorStop(y, color+alpha.toString(16).padStart(2,'0'));
      }
      return gradient;
    }
    const white = paint('#fff7ec', 0, 1.28);
    const silver = paint('#dfedff', 2.9, 1.25);
    const midnight = paint('#060722', .7, 1.32);
    const outer = trace(points, 1.02);
    const inner = trace(points,-.7);
    const spine = trace(points);
    haze.globalCompositeOperation = 'source-over';
    stroke(outer, midnight, 19, .19, haze);
    stroke(spine, midnight, 13, .61, haze);
    stroke(spine, midnight, 5, .46, haze);

    haze.globalCompositeOperation = 'lighter';
    // The two faces split light in opposite orders. Reflections at grazing
    // angles separate further, leaving a dark, transparent channel between.
    const bands = ['#ff0461','#ff9005','#baff00','#02facc','#174bff','#ab1bff'];
    bands.forEach((hex, i) => {
      const ink = paint(hex, i*.25 + .81 + side * 1.6, .94);
      const outside = trace(points,1,(i-1)*.73);
      const inside = trace(points,-.74,(i-4)*.47);
      stroke(outside, ink, 24, .028, haze);
      stroke(outside, ink, 11, .112, haze);
      stroke(outside, ink, 5.5, .32, haze);
      stroke(inside, ink, 12, .041, haze);
      stroke(inside, ink, 4, .26, haze);
    });
    stroke(spine, paint('#fca74d', 2.1), 10, .29, haze);
    stroke(spine, white, 23, .094, haze);
    stroke(outer, silver, 9, .18, haze);
    stroke(outer, silver, 3.5, .22);
    stroke(outer, silver, 1.25, .65);
    stroke(inner, white, 13, .095);
    stroke(inner, white, 5.5, .172);
    stroke(inner, white, 2.5, .44);
    stroke(inner, white, 1.1, .96);
    const reflection = trace(points,.34,.21,.43);
    stroke(reflection,silver,6,.19);
    stroke(reflection,white,1.1,.75);
    stroke(trace(points,.19,.31,.33), silver,.86,.42);
    const ripple = trace(points,1.21,1.2,.93);
    stroke(ripple, silver, 8,.068);
    stroke(ripple, silver, 2,.17);
    stroke(ripple, silver, .85,.48);

    for (let i = 0; i < 3; i++) {
      const f = .244 + .26*i + .065 * sin(phase*1.7+i*2.2);
      const index = (points.length-1)*f;
      const k = Math.floor(index);
      const a = points[k], b = points[k+1];
      const p = {x:a.x+(b.x-a.x)*(index-k), y:a.y+(b.y-a.y)*(index-k)};
      const alpha = .59 + .34 * sin(phase*2.29+i*4.5);
      glint(p,34, i===1 ? '#9ee9ff' : '#ffb37f', alpha*.65);
      glint(p,14, '#fff5d1', alpha);
    }
  }

  // A faint reflection from the opposite lip, brightest away from the face.
  function caustic() {
    const arc = new Path2D();
    const y = (.677 + .022*sin(time*.51))*height;
    arc.moveTo(-.04*width, y-.14*height);
    arc.bezierCurveTo(.19*width,y-.08*height,.09*width,y-.05*height,.31*width,y+.043*height);
    arc.bezierCurveTo(.55*width,y+.125*height,.63*width,y-.046*height,.83*width,y-.014*height);
    arc.quadraticCurveTo(.97*width,y+.012*height,width*1.04,y-.21*height);
    const reflection = ctx.createLinearGradient(0,0,width,0);
    ['#fff6f835','#edf6ff64','#e2eaff14','#feecff52','#fff6f81c','#fff6f846','#fff6f808']
      .forEach((color, i) => reflection.addColorStop(i/6,color));
    stroke(arc,reflection,18,.062);
    stroke(arc,reflection,10,.17);
    stroke(arc,reflection,6,.21);
    stroke(arc,reflection,3,.25);
    stroke(arc,reflection,1.25,.32);
  }

  function draw() {
    ctx.clearRect(0,0,width,height);
    haze.clearRect(0,0,width,height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = ctx.lineCap = haze.lineJoin = haze.lineCap = 'round';
    glass(rim(left,0),0);
    glass(rim(right,1),1);
    if (portrait < .62) caustic();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(glow,0,0,width,height);
  }

  let frame = 0, last = 0, visible = true;
  function tick(now) {
    frame = 0;
    if (last && now-last < 1000/48 - 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const dt = last ? min(.08, (now-last) / 1000) : 0;
    last = now;
    time += dt;
    const ease = 1-Math.exp(-dt*4);
    mouse.x += (mouse.tx-mouse.x)*ease;
    mouse.y += (mouse.ty-mouse.y)*ease;
    mouse.amount += (mouse.target-mouse.amount)*ease;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function playback() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    if (!visible || document.hidden || !width || !height || motion.matches ||
        root.matches('.project-viewer-open,[data-still]')) return;
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (width && height) {
      const ratio = min(2, window.devicePixelRatio || 1, Math.sqrt(2400000 / (width * height)));
      canvas.width = Math.round(width*ratio);
      canvas.height = Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      unit = max(.6,min(height/600,width/940));
      glow.width = Math.round(width / (unit*2.9));
      glow.height = Math.round(height / (unit*2.9));
      haze.setTransform(glow.width/width,0,0,glow.height/height,0,0);
      portrait = clamp((1.48-width/height)*1.55);
      draw();
    }
    playback();
  }
  const surface = canvas.closest('#home') || canvas.parentElement;
  surface.addEventListener('pointermove', e => {
    if (!frame || e.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX-box.left)/box.width;
    mouse.ty = (e.clientY-box.top)/box.height;
    if (!mouse.amount) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.target = 1;
  }, {passive:true});
  surface.addEventListener('pointerleave', () => { mouse.target = 0; });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(canvas);
  new MutationObserver(playback).observe(root,{attributes:true,attributeFilter:['class','data-still']});
  document.addEventListener('visibilitychange',playback);
  motion.addEventListener('change',playback);
  resize();
})();
