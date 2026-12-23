// The wind, made visible: a sheet of silk moving behind the Viento wordmark.
// Falls back to assets/img/silk.jpg without WebGL or with reduced motion.
(function () {
  "use strict";
  var canvas = document.querySelector("[data-silk]");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return;

  var vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var fragment = [
    "precision highp float;",
    "uniform vec2 r;uniform float t;uniform vec2 m;",
    // Folds run with the wind: v is the position across the cloth, bent by slow swells
    "float h(vec2 p){",
    "  float x=p.x-t*.10;",
    "  float v=p.y+.34*sin(x*.85+.6)+.13*sin(x*1.9+p.y*1.2-t*.16)+.05*sin(x*3.7-p.y*2.+t*.2);",
    "  float w=1.+.38*sin(x*.6+1.2);",
    "  float a=sin(v*4.2*w+.9*sin(x*.7-t*.12));",
    "  float b=sin(v*9.5*w+1.5*sin(x*1.1+t*.14)+1.);",
    "  float c=sin(v*21.*w+2.1*sin(x*1.5-t*.17));",
    "  float k=.5+.5*sin(x*.9+v*1.7+t*.1);",
    "  return a*.30+b*.115*mix(.35,1.,k)+c*.026*k;",
    "}",
    "float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",
    "void main(){",
    "  vec2 uv=gl_FragCoord.xy/r;",
    "  vec2 p=(gl_FragCoord.xy-.5*r)/min(r.y,r.x*1.25)*1.7;",
    "  p=mat2(.955,-.296,.296,.955)*p+m*.10;",
    "  float e=.004;float z=h(p);",
    "  vec3 N=normalize(vec3((z-h(p+vec2(e,0.)))/e,(z-h(p+vec2(0.,e)))/e,1.25));",
    "  vec3 L=normalize(vec3(.30,.62,.72));",
    "  vec3 H=normalize(L+vec3(0.,0.,1.));",
    "  float d=clamp(dot(N,L),0.,1.);",
    "  float g=clamp(dot(N,H),0.,1.);",
    "  vec3 deep=vec3(.030,.098,.120);vec3 mid=vec3(.085,.265,.305);",
    "  vec3 sheen=vec3(.62,.62,.54);vec3 gold=vec3(.93,.77,.52);",
    "  vec3 c=mix(deep,mid,d*d);",
    "  c+=sheen*pow(g,9.)*.20;",
    "  c+=gold*pow(g,42.)*.72*(.35+.65*smoothstep(.1,.95,uv.x));",
    "  c*=mix(.55,1.1,smoothstep(-.4,.35,z));",
    "  c*=mix(.62,1.,smoothstep(0.,.5,uv.y));",
    "  c+=(n(gl_FragCoord.xy)-.5)*.014;",
    "  gl_FragColor=vec4(c,1.);",
    "}"
  ].join("\n");

  function compile(type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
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

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  var uSize = gl.getUniformLocation(program, "r");
  var uTime = gl.getUniformLocation(program, "t");
  var uDrift = gl.getUniformLocation(program, "m");

  function resize() {
    // Silk is soft, so a reduced resolution looks the same and saves battery
    var scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.8;
    var w = Math.max(1, Math.round(canvas.clientWidth * scale));
    var h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  // The cloth leans gently toward the pointer
  var target = [0, 0], drift = [0, 0];
  window.addEventListener("pointermove", function (event) {
    target = [event.clientX / window.innerWidth - 0.5, 0.5 - event.clientY / window.innerHeight];
  }, { passive: true });

  var frame = 0, clock = 14, last = 0;
  function draw(now) {
    clock += Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    drift[0] += (target[0] - drift[0]) * 0.02;
    drift[1] += (target[1] - drift[1]) * 0.02;
    resize();
    gl.uniform2f(uSize, canvas.width, canvas.height);
    gl.uniform1f(uTime, clock);
    gl.uniform2f(uDrift, drift[0], drift[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.classList.add("is-live");
    frame = window.requestAnimationFrame(draw);
  }

  function start() { if (!frame) { last = performance.now(); frame = window.requestAnimationFrame(draw); } }
  function stop() { window.cancelAnimationFrame(frame); frame = 0; }

  canvas.addEventListener("webglcontextlost", function () { stop(); canvas.classList.remove("is-live"); });

  // Only animate while the hero is on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }).observe(canvas);
  } else {
    start();
  }
})();
