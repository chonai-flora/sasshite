export const readJson = async (body: ReadableStream<Uint8Array> | null, limit: number): Promise<unknown> => {
  if (!body) throw new Error('missing body');
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const chunks: string[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw new Error('body too large');
      chunks.push(decoder.decode(value, { stream: true }));
    }
    return JSON.parse(chunks.join('') + decoder.decode());
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
};
