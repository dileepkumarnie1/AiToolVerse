// Sunlit water background: a still picture of light through a water surface, drawn once by a small WebGL shader
// into the canvas behind the top of the page (.bg-water in Base.astro). It never animates. It is redrawn only
// when the canvas changes size or the light/dark look changes, so the cost is one short draw, and nothing is
// downloaded beyond this script. Without WebGL or JavaScript the page simply has its plain background.
// Colours come from --water-shade and --water-light (src/styles/backgrounds.css).
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform vec4 a;uniform vec4 b;
void main(){vec2 p=mod(gl_FragCoord.xy/r.y*4.4,6.28318)-250.;vec2 i=p;float c=1.;
for(int n=0;n<4;n++){float s=27.2*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));
c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}
c=1.17-pow(c/4.,1.4);float v=clamp(pow(abs(c),8.),0.,1.);vec4 o=mix(a,b,v);gl_FragColor=vec4(o.rgb*o.a,o.a);}`;

// The soft pattern needs no more than 40% of the screen's resolution; the browser scales it up smoothly.
const SCALE = 0.4;

// The build minifies colours, so a token may arrive as #rrggbbaa (or #rgb, #rgba, #rrggbb) as well as rgb().
const rgba = (color: string): [number, number, number, number] => {
  let hex = color.startsWith('#') ? color.slice(1) : '';
  if (hex.length === 3 || hex.length === 4) hex = [...hex].map((c) => c + c).join('');
  if (hex.length === 6 || hex.length === 8) {
    const n = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
    return [n(0), n(2), n(4), hex.length === 8 ? n(6) : 1];
  }
  const m = color.match(/[\d.]+%?/g) ?? [];
  const v = (i: number, max: number) => (m[i]?.endsWith('%') ? parseFloat(m[i]) / 100 : parseFloat(m[i] ?? '0') / max);
  return [v(0, 255), v(1, 255), v(2, 255), m[3] === undefined ? 1 : v(3, 1)];
};

export function drawWater(canvas: HTMLCanvasElement) {
  const root = document.documentElement;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const [uR, uA, uB] = ['r', 'a', 'b'].map((name) => gl.getUniformLocation(program, name));

  let width = 0;
  let height = 0;
  const draw = () => {
    if (!width || !height || gl.isContextLost()) return;
    canvas.width = Math.round(width * SCALE);
    canvas.height = Math.round(height * SCALE);
    const css = getComputedStyle(root);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform4f(uA, ...rgba(css.getPropertyValue('--water-shade').trim()));
    gl.uniform4f(uB, ...rgba(css.getPropertyValue('--water-light').trim()));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    root.dataset.water = 'drawn';
  };

  new ResizeObserver(([entry]) => {
    const box = entry.contentRect;
    // Phones resize the canvas slightly as the address bar hides; only redraw for a real change.
    if (Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 40) return;
    width = box.width;
    height = box.height;
    draw();
  }).observe(canvas);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}
