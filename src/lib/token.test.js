import { Buffer } from 'node:buffer';
import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { base64url, decodePayload, issueToken, tokenLengths } from './token.js';

describe('token', () => {
  it('firma HS256 verificable', async () => {
    const t = await issueToken({});
    const esperada = createHmac('sha256', 'hablamos')
      .update(t.header + '.' + t.payload)
      .digest('base64url');
    expect(t.signed).toBe(true);
    expect(t.signature).toBe(esperada);
    expect(t.raw).toBe(`${t.header}.${t.payload}.${t.signature}`);
    expect(JSON.parse(Buffer.from(t.header, 'base64url').toString())).toEqual({
      alg: 'HS256',
      typ: 'JWT',
    });
  });

  it('base64url sin + / = en las tres partes', async () => {
    const t = await issueToken({});
    for (const parte of [t.header, t.payload, t.signature]) {
      expect(parte).toMatch(/^[A-Za-z0-9_-]+$/);
    }
    const todos = new Uint8Array(256).map((_, i) => i);
    expect(base64url(todos)).toBe(Buffer.from(todos).toString('base64url'));
  });

  it('UTF-8 ida y vuelta', async () => {
    const claims = { name: '«Mieres» · ñ á' };
    const t = await issueToken({ claims });
    expect(decodePayload(t.raw).name).toBe('«Mieres» · ñ á');
  });

  it('iat/exp', async () => {
    const t = await issueToken({ now: 1_800_000_000_000 });
    expect(t.claims.iat).toBe(1800000000);
    expect(t.claims.exp).toBe(1800003600);
    expect(decodePayload(t.raw)).toEqual(t.claims);
  });

  it('tokenLengths coincide con el token emitido', async () => {
    const t = await issueToken({});
    expect(tokenLengths()).toEqual({
      header: t.header.length,
      payload: t.payload.length,
      signature: t.signature.length,
    });
  });

  it('sin subtle', async () => {
    const t = await issueToken({ subtle: undefined });
    expect(t.signed).toBe(false);
    expect(t.signature).toHaveLength(43);
    expect(t.signature).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('subtle que lanza no rompe', async () => {
    const subtle = { importKey: () => Promise.reject(new Error('x')) };
    const t = await issueToken({ subtle });
    expect(t.signed).toBe(false);
    expect(t.signature).toHaveLength(43);
  });
});
