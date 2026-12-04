/** Estado compartilhado de movimento: correr (Shift ou botão) e pular (J ou botão). Vale em qualquer ambiente. */
export const moveFlags = { run: false, jump: false, camYaw: Math.atan2(17, 29) };

/** Gira a câmera aérea 45° (1 = para a esquerda, -1 = para a direita). */
export function turnCamera(dir: 1 | -1) {
  moveFlags.camYaw += (dir * Math.PI) / 4;
}
export const RUN_MULT = 1.75;
export const JUMP_V = 7.2;
export const GRAVITY = 22;

/** Física simples do pulo; devolve a altura atual. */
export function stepJump(st: { y: number; v: number }, dt: number): number {
  if (moveFlags.jump) {
    moveFlags.jump = false;
    if (st.y <= 0.001) st.v = JUMP_V;
  }
  if (st.y > 0 || st.v > 0) {
    st.v -= GRAVITY * dt;
    st.y = Math.max(0, st.y + st.v * dt);
    if (st.y === 0) st.v = 0;
  }
  return st.y;
}

/** Trata Shift (correr) e J (pular) a partir do conjunto de teclas pressionadas. */
export function isRunning(keys: Set<string>) {
  return moveFlags.run || keys.has('shift');
}
