// GPU time of a frame where the browser exposes it (EXT_disjoint_timer_query_webgl2), one frame in twenty.
// Reported by getStats().gpuMs only; null = not available. Nothing depends on it.
export function createGpuTimer(renderer, every = 20) {
  const gl = renderer.getContext(); const ext = gl.getExtension?.('EXT_disjoint_timer_query_webgl2') || null;
  let query = null, open = false, n = 0, ms = null;
  const drop = () => { if (query) gl.deleteQuery(query); query = null; };
  return {
    get ms() { return ms; },
    begin() {
      if (!ext || gl.isContextLost()) return;
      if (query) {
        if (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return;
        if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) { const v = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6; ms = ms === null ? v : ms + (v - ms) * 0.3; }
        drop();
      }
      if (n++ % every) return;
      query = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, query); open = true;
    },
    end() { if (open) { gl.endQuery(ext.TIME_ELAPSED_EXT); open = false; } },
    dispose() { drop(); },
  };
}
