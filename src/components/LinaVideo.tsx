import { useEffect, useRef, useState } from 'react';
import { useSpeech } from './Common';
import LinaImg from './LinaImg';

/**
 * Lina em vídeo com fundo transparente.
 * O arquivo .mp4 é "empilhado": a metade de cima é a imagem e a de baixo é a transparência (alfa).
 * Um shader WebGL junta as duas no navegador — funciona em qualquer navegador (inclusive iPhone),
 * sem som. O vídeo anda enquanto a voz da Lina toca e volta ao primeiro quadro quando ela para.
 */
export const LINA_CLIPS = {
  /** meio corpo, gesticulando (aulas da Biblioteca) */
  aula: { src: '/lina/lina-aula.mp4', w: 420, h: 400, fallback: '/lina/lina2.png' },
  /** meio corpo, falando (videoaulas) — recorte limpo do vídeo de fundo verde */
  busto: { src: '/lina/lina-busto.mp4', w: 340, h: 400, fallback: '/lina/lina2.png' },
  /** corpo inteiro, falando (telas iniciais) */
  inteira: { src: '/lina/lina-inteira.mp4', w: 300, h: 636, fallback: '/lina/poster.png' },
  /** corpo inteiro, caminhando — recorte do vídeo de fundo branco */
  caminhando: { src: '/lina/lina-caminhando.mp4', w: 376, h: 640, fallback: '/lina/poster.png' },
} as const;
export type LinaClip = keyof typeof LINA_CLIPS;

const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)/2.,(1.-p.y)/2.);gl_Position=vec4(p,0.,1.);}';
const FS = 'precision mediump float;varying vec2 uv;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(uv.x,uv.y*.5)).rgb;float a=texture2D(t,vec2(uv.x,.5+uv.y*.5)).r;gl_FragColor=vec4(min(c,vec3(a)),a);}';

function setupGL(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.clearColor(0, 0, 0, 0);
  return gl;
}

export default function LinaVideo({ clip = 'aula', className = '', talking, alt = 'Lina' }: { clip?: LinaClip; className?: string; talking?: boolean; alt?: string }) {
  const c = LINA_CLIPS[clip];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const speaking = useSpeech((s) => s.speaking && !s.paused && s.who === 'lina');
  const on = talking ?? speaking;

  useEffect(() => {
    const canvas = canvasRef.current, video = videoRef.current;
    if (!canvas || !video) return;
    const gl = setupGL(canvas);
    if (!gl) { setFailed(true); return; }
    let raf = 0, alive = true;
    const draw = () => {
      if (!alive) return;
      if (video.readyState >= 2) {
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } catch { setFailed(true); return; }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const onErr = () => setFailed(true);
    video.addEventListener('error', onErr);
    return () => { alive = false; cancelAnimationFrame(raf); video.removeEventListener('error', onErr); };
  }, []);

  // anda enquanto ela fala; parada, volta ao primeiro quadro (boca fechada)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (on) { void v.play().catch(() => undefined); }
    else { v.pause(); try { v.currentTime = 0; } catch { /* ainda carregando */ } }
  }, [on]);

  if (failed) return <LinaImg src={c.fallback} alt={alt} className={className} talking={talking} />;
  return (
    <span className={`lina-video ${on ? 'talking' : ''} ${className}`} role="img" aria-label={alt} style={{ aspectRatio: `${c.w} / ${c.h}` }}>
      <canvas ref={canvasRef} width={c.w} height={c.h} />
      <video ref={videoRef} src={c.src} muted playsInline loop preload="auto" crossOrigin="anonymous" onLoadedData={(e) => { try { e.currentTarget.currentTime = 0; } catch { /* */ } }} />
    </span>
  );
}
