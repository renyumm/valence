export const MCP_APPS_PROTOCOL_VERSION = '2026-01-26';
export const WORKBENCH_HOST_PROTOCOL = 2;

export function resolveHostOrigin(root = globalThis) {
  if (!root.window || root.window.parent === root.window) return null;
  const referrer = root.document?.referrer;
  if (referrer) {
    try {
      const url = new root.URL(referrer);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin;
      if (url.protocol === 'valence-app:' && url.host === 'app' && !url.username && !url.password) {
        return 'valence-app://app';
      }
    } catch {
      return null;
    }
    return null;
  }
  const ancestors = root.location?.ancestorOrigins;
  return ancestors?.length === 1 && ancestors[0] === 'valence-app://app' ? ancestors[0] : null;
}

export function applyHostStyleVariables(variables, target = globalThis.document?.documentElement) {
  if (!target || !variables || typeof variables !== 'object') return;
  for (const [key, value] of Object.entries(variables)) {
    if (typeof key === 'string' && key.startsWith('--') && typeof value === 'string') {
      target.style.setProperty(key, value);
    }
  }
}

function abortError() {
  return new DOMException('Request aborted', 'AbortError');
}

function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function retryRead(read, { signal, attempts = 3, sleep = delay } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    if (signal?.aborted) throw abortError();
    try {
      return await read();
    } catch (error) {
      const status = Number(error?.statusCode ?? error?.status ?? error?.data?.status);
      if (signal?.aborted || error?.name === 'AbortError' || ![429, 502, 503, 504].includes(status) || attempt + 1 >= attempts) {
        throw error;
      }
      const retryAfter = Number(error?.retryAfter ?? error?.data?.retryAfter);
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter * 1000, 60000)
        : Math.min(1000 * (2 ** attempt), 8000);
      await sleep(waitMs, signal);
    }
  }
}

export function pageImageUrl(resource, root = globalThis) {
  const blob = resource?.blob;
  if (!(blob instanceof Blob) || blob.type !== 'image/png' || !blob.size || blob.size > 4 * 1024 * 1024) {
    throw new Error('Invalid PNG page resource.');
  }
  return root.URL.createObjectURL(blob);
}

/**
 * Ergonomic MCP Apps (SEP-1865) client over Valence's hardened MessageChannel handshake.
 * Mirrors `@modelcontextprotocol/ext-apps` App lifecycle while keeping zero external runtime deps.
 */
export class WorkbenchMcpApp {
  constructor({ packageId, name, version = '1.0.0', timeoutMs = 45000, root = globalThis } = {}) {
    if (!packageId || typeof packageId !== 'string') throw new Error('packageId is required');
    this.packageId = packageId;
    this.appInfo = { name: name || packageId, version };
    this.timeoutMs = timeoutMs;
    this.root = root;
    this.port = null;
    this.connected = false;
    this.disposed = false;
    this.active = true;
    this.sequence = 0;
    this.pending = new Map();
    this.hostContext = null;
    this.hostCapabilities = null;
    this.hostInfo = null;
    this.resizeCleanup = null;

    // Lifecycle callbacks (register before calling connect())
    this.ontoolinput = null;
    this.ontoolresult = null;
    this.onhostcontextchanged = null;
    this.onvisibilitychanged = null;
    this.onclose = null;

    this._onWindowMessage = null;
    this._onPageHide = null;
  }

  getHostContext() {
    return this.hostContext;
  }

  getHostCapabilities() {
    return this.hostCapabilities;
  }

  async connect() {
    if (this.connected) return { hostContext: this.hostContext, hostCapabilities: this.hostCapabilities };
    if (this.disposed) throw new Error('Workbench connection is closed.');

    const win = this.root.window || this.root;
    const hash = String(win.location?.hash || '').replace(/^#/, '');
    const fragment = new URLSearchParams(hash);
    const nonce = fragment.get('nonce');
    const generation = fragment.get('generation');
    const origin = resolveHostOrigin(this.root);

    if (!win.parent || win.parent === win || !origin || !nonce || !generation) {
      throw new Error('Missing host handshake parameters. Open this widget inside a Valence host.');
    }

    await new Promise((resolve, reject) => {
      const handshakeTimer = setTimeout(() => {
        cleanupWindowListener();
        reject(new Error('Timed out waiting for host MessageChannel handshake.'));
      }, 10000);

      const cleanupWindowListener = () => {
        clearTimeout(handshakeTimer);
        if (this._onWindowMessage) {
          win.removeEventListener('message', this._onWindowMessage);
          this._onWindowMessage = null;
        }
      };

      this._onWindowMessage = (event) => {
        if (this.disposed || this.port || event.source !== win.parent || event.origin !== origin) return;
        const value = event.data;
        if (value?.kind !== 'valence:workbench-connect'
          || value.protocolVersion !== WORKBENCH_HOST_PROTOCOL
          || value.packageId !== this.packageId
          || value.generation !== generation
          || !event.ports?.length) {
          return;
        }
        cleanupWindowListener();
        this.port = event.ports[0];
        this.port.onmessage = (msgEvent) => this._handlePortMessage(msgEvent.data);
        this.port.start();
        this.port.postMessage({
          kind: 'valence:host-ready',
          protocolVersion: WORKBENCH_HOST_PROTOCOL,
          packageId: this.packageId,
          nonce,
          generation,
        });
        resolve();
      };

      this._onPageHide = () => this.close('Page closed.');
      win.addEventListener('message', this._onWindowMessage);
      win.addEventListener('pagehide', this._onPageHide, { once: true });
      win.parent.postMessage({
        kind: 'valence:workbench-ready',
        protocolVersion: WORKBENCH_HOST_PROTOCOL,
        packageId: this.packageId,
        nonce,
        generation,
      }, origin);
    });

    const initResult = await this.request('ui/initialize', {
      protocolVersion: MCP_APPS_PROTOCOL_VERSION,
      appInfo: this.appInfo,
      appCapabilities: {},
    });

    this.hostInfo = initResult?.hostInfo || null;
    this.hostCapabilities = initResult?.hostCapabilities || {};
    this.hostContext = initResult?.hostContext || null;
    if (this.hostContext?.styles?.variables) {
      applyHostStyleVariables(this.hostContext.styles.variables, this.root.document?.documentElement);
    }
    this.connected = true;
    this.notify('ui/notifications/initialized', {});
    return initResult;
  }

  _handlePortMessage(message) {
    if (!message || typeof message !== 'object') return;
    if (message.kind === 'valence:host-visibility' && message.protocolVersion === WORKBENCH_HOST_PROTOCOL) {
      this.active = Boolean(message.active);
      this.onvisibilitychanged?.(this.active);
      return;
    }
    if (message.jsonrpc !== '2.0') return;
    if (message.id !== undefined && message.id !== null && !message.method) {
      const pending = this.pending.get(String(message.id));
      if (!pending) return;
      this.pending.delete(String(message.id));
      clearTimeout(pending.timer);
      if (message.error) {
        const err = new Error(message.error.message || 'Operation did not complete.');
        err.rpcCode = message.error.code;
        err.code = message.error.data?.code;
        err.status = message.error.data?.status;
        err.data = message.error.data;
        pending.reject(err);
      } else {
        pending.resolve(message.result);
      }
      return;
    }
    if (message.method === 'ui/notifications/tool-input') {
      this.ontoolinput?.(message.params || {});
    } else if (message.method === 'ui/notifications/tool-result') {
      this.ontoolresult?.(message.params || {});
    } else if (message.method === 'ui/notifications/host-context-changed') {
      const nextCtx = message.params || {};
      this.hostContext = { ...(this.hostContext || {}), ...nextCtx };
      if (nextCtx.styles?.variables) {
        applyHostStyleVariables(nextCtx.styles.variables, this.root.document?.documentElement);
      }
      this.onhostcontextchanged?.(this.hostContext);
    }
  }

  request(method, params = {}, timeoutMs = this.timeoutMs) {
    if (this.disposed || !this.port) return Promise.reject(new Error('Workbench connection is not ready.'));
    const id = `m-${++this.sequence}`;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error('Request timed out.'));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.port.postMessage({ jsonrpc: '2.0', id, method, params });
    });
  }

  notify(method, params = {}) {
    if (this.disposed || !this.port) return;
    this.port.postMessage({ jsonrpc: '2.0', method, params });
  }

  callServerTool({ name, arguments: args = {} }) {
    return this.request('tools/call', { name, arguments: args });
  }

  sendMessage(text) {
    return this.request('ui/message', { role: 'user', content: [{ type: 'text', text: String(text || '') }] });
  }

  openLink(url) {
    return this.request('ui/open-link', { url: String(url || '') });
  }

  openWorkbench(params = {}) {
    return this.request('valence/open-workbench', params);
  }

  callHost(action, payload = {}) {
    return this.request('valence/host-call', { action, payload });
  }

  reportSize(height) {
    const measured = typeof height === 'number' && Number.isFinite(height)
      ? height
      : Math.ceil(this.root.document?.documentElement?.scrollHeight || this.root.document?.body?.scrollHeight || 0);
    if (measured > 0) {
      this.notify('ui/notifications/size-change', { height: measured });
    }
  }

  autoResize(element = this.root.document?.body) {
    if (this.resizeCleanup) this.resizeCleanup();
    if (!element) return () => {};
    let frameId = null;
    let lastHeight = 0;
    const measure = () => {
      frameId = null;
      if (this.disposed || !this.connected) return;
      const rectHeight = Math.ceil(element.getBoundingClientRect?.().height || 0);
      const scrollHeight = Math.ceil(element.scrollHeight || 0);
      const next = Math.max(rectHeight, scrollHeight);
      if (next > 0 && Math.abs(next - lastHeight) >= 2) {
        lastHeight = next;
        this.reportSize(next);
      }
    };
    const schedule = () => {
      if (frameId !== null) return;
      const raf = this.root.requestAnimationFrame || ((cb) => setTimeout(cb, 16));
      frameId = raf(measure);
    };
    const resizeObserver = typeof this.root.ResizeObserver === 'function' ? new this.root.ResizeObserver(schedule) : null;
    resizeObserver?.observe(element);
    const mutationObserver = typeof this.root.MutationObserver === 'function' ? new this.root.MutationObserver(schedule) : null;
    mutationObserver?.observe(element, { childList: true, subtree: true, attributes: true });
    schedule();
    const stop = () => {
      if (frameId !== null && typeof this.root.cancelAnimationFrame === 'function') {
        this.root.cancelAnimationFrame(frameId);
      }
      frameId = null;
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
    this.resizeCleanup = stop;
    return stop;
  }

  close(reason = 'Connection closed.') {
    if (this.disposed) return;
    this.disposed = true;
    this.connected = false;
    if (this.resizeCleanup) {
      this.resizeCleanup();
      this.resizeCleanup = null;
    }
    for (const item of this.pending.values()) {
      clearTimeout(item.timer);
      item.reject(new Error(reason));
    }
    this.pending.clear();
    this.port?.close();
    this.port = null;
    this.onclose?.(reason);
  }
}
