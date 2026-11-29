import type { Block } from '../types';
import { sha256 } from './sha256';

export const blockHash = (b: Omit<Block, 'hash'>) => sha256(`${b.index}|${b.timestamp}|${b.day}|${b.data}|${b.prevHash}`);

export function genesis(): Block {
  const b = { index: 0, timestamp: 0, day: 0, data: 'Bloco gênese do registro educativo do Invest World', prevHash: '0'.repeat(64) };
  return { ...b, hash: blockHash(b) };
}

export function appendBlock(chain: Block[], data: string, day: number): Block[] {
  const prev = chain[chain.length - 1] ?? genesis();
  const base = { index: prev.index + 1, timestamp: Date.now(), day, data, prevHash: prev.hash };
  const next = [...(chain.length ? chain : [prev]), { ...base, hash: blockHash(base) }];
  return next.length > 80 ? [next[0], ...next.slice(next.length - 79)] : next;
}

/** Valida a cadeia e retorna o índice do primeiro bloco inválido (ou -1). */
export function validateChain(chain: Block[]): number {
  for (let i = 0; i < chain.length; i++) {
    const b = chain[i];
    const { hash, ...rest } = b;
    if (blockHash(rest) !== hash) return i;
    if (i > 0 && b.prevHash !== chain[i - 1].hash) return i;
  }
  return -1;
}
