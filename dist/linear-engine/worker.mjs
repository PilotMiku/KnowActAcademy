import './wasm_exec.mjs';

async function start() {
  const go = new globalThis.Go();
  const response = await fetch(new URL('./engine.wasm', import.meta.url));
  if (!response.ok) throw new Error('引擎资源加载失败');
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject);
  void go.run(instance);
  return globalThis.zhixingLinearPractice;
}

let engine;
self.onmessage = async ({ data, ports: [port] }) => {
  try {
    engine ??= start();
    const run = await engine;
    port.postMessage(JSON.parse(run(JSON.stringify(data))));
  } catch {
    port.postMessage({ unavailable: true });
  } finally {
    port.close();
  }
};
