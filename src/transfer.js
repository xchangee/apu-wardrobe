// Same-origin data only. Fetches are bounded and a bad response never
// becomes catalogue markup. The hash covers the bytes before decompression.
export async function download({url, size, sha256}, progress = () => {}) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    let timeout;
    const reset = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => controller.abort(), 30000);
    };
    reset();
    try {
      const options = {
        credentials: 'omit', mode: 'same-origin', signal: controller.signal,
        cache: attempt ? 'reload' : 'default', referrerPolicy: 'no-referrer'
      };
      // Subresource integrity checks the complete body. Prefer a streaming
      // progress indicator on secure contexts where SubtleCrypto is present.
      if (!crypto.subtle) options.integrity = 'sha256-' + sha256;
      const response = await fetch(url, options);
      if (!response.ok) throw Error('HTTP ' + response.status + ' ' + url);
      const bytes = new Uint8Array(size);
      const reader = response.body.getReader();
      let offset = 0;
      for (;;) {
        const {value, done} = await reader.read();
        if (done) break;
        reset();
        bytes.set(value, offset);
        offset += value.length;
        progress(offset);
      }
      if (offset !== size) throw Error('Incomplete file: ' + url);
      if (crypto.subtle) {
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        if (btoa(String.fromCharCode(...new Uint8Array(digest))) !== sha256) {
          throw Error('Hash mismatch: ' + url);
        }
      }
      return bytes;
    } catch (error) {
      lastError = error;
      controller.abort();
      if (attempt < 2) await new Promise(done => setTimeout(done, 400 * (attempt + 1)));
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError;
}
