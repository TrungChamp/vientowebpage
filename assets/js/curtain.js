// The wind, made visible: a sheer curtain blowing in front of the Viento name.
// Draws one still frame for visitors who prefer reduced motion.
// Without WebGL the page simply shows the sea.
(function () {
  "use strict";
  var canvas = document.querySelector("[data-curtain]");
  if (!canvas) return;
  var gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return;

  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = gl.getExtension("OES_element_index_uint");
  var ROWS = fine ? 100 : 80, COLS = fine ? 1000 : 700;

  // The cloth itself: q.x runs across the fabric, q.y from the rail to the hem
  var cloth = [
    "precision highp float;",
    "uniform float t, aspect, gust;",
    "uniform vec4 c;",                      // left edge, width, reach of the wind, seed
    "vec3 cloth(vec2 q){",
    "  float u=q.x, v=q.y, s=c.w;",
    "  float w=v*v*(1.7-.7*v);",
    "  float breath=.62+.20*sin(t*.38+s)+.12*sin(t*.61+s*2.)+gust;",
    "  float sway=c.z*w*breath*(.35+.95*u);",
    "  float wave=v*.085*sin(t*.85-v*4.2+u*4.5+s);",
    "  float ph=u*88.+1.9*sin(u*11.+s)+1.3*sin(u*23.+s*3.)+v*2.2*sin(u*7.+t*.33+s)+v*v*1.2*sin(t*.5-v*3.+u*13.);",
    "  float amp=(.017+.027*v)*(.80+.50*sin(u*17.+s*2.+v*1.4));",
    "  float swell=.30*w*sin(t*.45+u*3.2-v*2.4+s)+.045*v*sin(t*.8-v*7.+u*9.);",
    "  float z=swell+amp*(sin(ph)+.22*sin(ph*2.+u*31.));",
    "  float x=c.x+c.y*u*(1.+.28*w)+sway+wave+c.y*.0025*cos(ph*2.+.7);",
    "  float y=1.06-2.16*v+.42*w*abs(sway)+.03*v*sin(u*9.-t*.7+s)+.30*amp*smoothstep(.90,1.,v)*sin(ph);",
    "  float d=1./(1.-swell*.3);",
    "  return vec3(x*d,(y-.1)*d+.1,z);",
    "}"
  ].join("\n");

  // Slides each column of points along with its fold, so folds stay crisp
  var vertex = cloth + [
    "",
    "attribute vec2 a; varying vec2 uv; varying float across;",
    "void main(){",
    "  float u=a.x, v=a.y, s=c.w;",
    "  for(int i=0;i<4;i++) u=a.x-(v*2.2*sin(u*7.+t*.33+s)+v*v*1.2*sin(t*.5-v*3.+u*13.))/88.;",
    "  uv=vec2(u,v); across=a.x;",
    "  vec3 p=cloth(uv);",
    "  gl_Position=vec4(p.x/aspect,p.y,0.,1.);",
    "}"
  ].join("\n");

  var fragment = cloth + [
    "",
    "varying vec2 uv; varying float across;",
    "void main(){",
    "  vec3 p=cloth(uv);",
    "  vec3 N=normalize(cross(cloth(uv+vec2(.0008,0.))-p,cloth(uv+vec2(0.,.004))-p));",
    "  if(N.z<0.) N=-N;",
    "  float hem=smoothstep(.966,.969,uv.y);",
    // Seen edge-on, sheer fabric is denser: that is what draws the folds
    "  float a=1.-pow(mix(.72,.50,hem),1./(.20+.80*N.z));",
    // Light comes through from the sea side, low and from the right
    "  float side=.5+.5*dot(N,normalize(vec3(.92,.25,.12)));",
    "  vec3 shade=vec3(.60,.665,.715), light=vec3(1.,.985,.955);",
    "  vec3 col=mix(shade,light,smoothstep(.10,.98,side));",
    "  col*=.96+.14*smoothstep(-.22,.25,p.z);",
    "  a*=smoothstep(0.,.003,across)*smoothstep(1.,.997,across);",
    "  gl_FragColor=vec4(min(col,1.)*a,a);",
    "}"
  ].join("\n");

  function compile(type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    console.warn("Curtain:", gl.getShaderInfoLog(shader));
    return null;
  }

  var vs = compile(gl.VERTEX_SHADER, vertex);
  var fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  var program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  var points = new Float32Array((ROWS + 1) * (COLS + 1) * 2), i = 0, r, k;
  for (r = 0; r <= ROWS; r++) {
    for (k = 0; k <= COLS; k++) { points[i++] = k / COLS; points[i++] = r / ROWS; }
  }
  var faces = new (fine ? Uint32Array : Uint16Array)(ROWS * COLS * 6);
  for (r = 0, i = 0; r < ROWS; r++) {
    for (k = 0; k < COLS; k++) {
      var p = r * (COLS + 1) + k, q = p + COLS + 1;
      faces.set([p, p + 1, q, q, p + 1, q + 1], i);
      i += 6;
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  var place = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  var u = {};
  ["t", "aspect", "gust", "c"].forEach(function (name) { u[name] = gl.getUniformLocation(program, name); });

  // Moving the pointer quickly stirs the air a little
  var gust = 0, push = 0, lastX = null;
  window.addEventListener("pointermove", function (event) {
    if (lastX !== null) push += (event.clientX - lastX) / window.innerWidth * 0.5;
    push = Math.max(-0.3, Math.min(0.3, push));
    lastX = event.clientX;
  }, { passive: true });

  var detail = 2, slow = 0;
  function render(time) {
    // Drawn larger than shown where possible, to keep the edges smooth
    var scale = Math.min((window.devicePixelRatio || 1) * 1.5, detail);
    var w = Math.max(1, Math.round(canvas.clientWidth * scale));
    var h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    var aspect = w / h, tall = aspect < 1;
    gl.uniform1f(u.t, time);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform1f(u.gust, gust);
    // Left curtain takes the wind; the right one barely stirs
    gl.uniform4f(u.c, -aspect - 0.14, tall ? 0.30 : 0.56, tall ? 0.36 : 0.92, 2.2);
    gl.drawElements(gl.TRIANGLES, faces.length, fine ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
    gl.uniform4f(u.c, -aspect - 0.12, tall ? 0.36 : 0.80, tall ? 0.52 : 1.35, 0.4);
    gl.drawElements(gl.TRIANGLES, faces.length, fine ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
    gl.uniform4f(u.c, aspect - (tall ? 0.04 : 0.28), tall ? 0.30 : 0.55, tall ? 0.05 : 0.12, 3.1);
    gl.drawElements(gl.TRIANGLES, faces.length, fine ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
  }

  var frame = 0, clock = 3, last = 0;
  function loop(now) {
    var dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    clock += dt;
    // On slower devices, trade a little sharpness for smooth movement
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 20 && detail > 0.8) { detail *= 0.75; slow = 0; }
    gust += (push - gust) * dt * 1.2;
    push *= 1 - dt * 0.7;
    render(clock);
    frame = window.requestAnimationFrame(loop);
  }
  function stop() { window.cancelAnimationFrame(frame); frame = 0; }
  function start() {
    if (still.matches) { stop(); render(clock); return; }
    if (!frame) { last = performance.now(); frame = window.requestAnimationFrame(loop); }
  }

  canvas.addEventListener("webglcontextlost", stop);
  window.addEventListener("resize", function () { if (still.matches) render(clock); });
  if (still.addEventListener) still.addEventListener("change", start);

  // Only moves while it is on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) start(); else stop();
    }).observe(canvas);
  } else {
    start();
  }
})();
