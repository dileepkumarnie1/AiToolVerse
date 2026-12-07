import type { CreateEffect } from '../backdrop';

// Sunlit water: light bent by a moving surface draws a bright net over a pale shade (Refract's own material).
// A WebGL fragment shader at half resolution; the soft net needs no more. Colours: --caustic-shade, --caustic-net.
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform float t;uniform vec4 a;uniform vec4 b;
void main(){vec2 p=mod(gl_FragCoord.xy/r.y*4.4,6.28318)-250.;vec2 i=p;float c=1.;
for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));
c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}
c=1.17-pow(c/4.,1.4);float v=clamp(pow(abs(c),8.),0.,1.);vec4 o=mix(a,b,v);gl_FragColor=vec4(o.rgb*o.a,o.a);}`;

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

export const create: CreateEffect = (canvas) => {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  const [uR, uT, uA, uB] = [u('r'), u('t'), u('a'), u('b')];
  // No graphics chip (the browser draws WebGL in software): show the still frame rather than tie up the processor.
  // Chrome and Safari mask RENDERER ("WebKit WebGL") and give the real name through the debug extension.
  let renderer = String(gl.getParameter(gl.RENDERER));
  const info = /^webkit webgl$/i.test(renderer) && gl.getExtension('WEBGL_debug_renderer_info');
  if (info) renderer = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const software = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
  return {
    scale: 0.4,
    still: software,
    resize() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uR, canvas.width, canvas.height);
    },
    colors(read) {
      gl.uniform4f(uA, ...rgba(read('--caustic-shade')));
      gl.uniform4f(uB, ...rgba(read('--caustic-net')));
    },
    frame(time) {
      gl.uniform1f(uT, time * 0.35 + 23);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
};
