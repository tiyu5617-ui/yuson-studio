import {
  ACESFilmicToneMapping, Box3, DirectionalLight, Group, HemisphereLight,
  Material, Mesh, PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, Texture, Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type EntryAvatar = { readyAt: number; settle: () => Promise<void> };

function disposeModel(model: Group) {
  const materials = new Set<Material>();
  const geometries = new Set<Mesh['geometry']>();
  const textures = new Set<Texture>();
  model.traverse(object => {
    if (!(object as Mesh).isMesh) return;
    const { geometry, material } = object as Mesh;
    geometries.add(geometry);
    for (const item of Array.isArray(material) ? material : [material]) materials.add(item);
  });
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if ((value as Texture | null)?.isTexture) textures.add(value as Texture);
    }
    material.dispose();
  }
  for (const texture of textures) {
    const image = texture.source.data;
    if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close();
    texture.dispose();
  }
  for (const geometry of geometries) geometry.dispose();
}

export async function createEntryAvatar(canvas: HTMLCanvasElement, bytes: ArrayBuffer, signal: AbortSignal): Promise<EntryAvatar | null> {
  signal.throwIfAborted();
  const { scene: model } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes, '');
  if (signal.aborted) {
    disposeModel(model);
    return null;
  }

  let renderer: WebGLRenderer | undefined;
  let environment: ReturnType<PMREMGenerator['fromScene']> | undefined;
  let observer: ResizeObserver | undefined;
  let frame = 0;
  let disposed = false;
  let resolveSettle: (() => void) | undefined;
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    signal.removeEventListener('abort', dispose);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    delete canvas.dataset.ready;
    disposeModel(model);
    environment?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    resolveSettle?.();
  }

  function onContextLost(event: Event) {
    event.preventDefault();
    dispose();
  }

  try {
    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, 0.01, 100);
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const room = new RoomEnvironment();
    const pmrem = new PMREMGenerator(renderer);
    try {
      environment = pmrem.fromScene(room, 0.04);
      scene.environment = environment.texture;
      scene.environmentIntensity = .85;
    } finally {
      room.dispose();
      pmrem.dispose();
    }
    const key = new DirectionalLight(0xffffff, 2.5);
    key.position.set(3, 4, 5);
    scene.add(key, new HemisphereLight(0xffffff, 0x9b9b9b, 1.5));

    const bounds = new Box3().setFromObject(model);
    const radius = bounds.getSize(new Vector3()).length() / 2;
    model.position.sub(bounds.getCenter(new Vector3()));
    const pivot = new Group();
    pivot.add(model);
    scene.add(pivot);
    const distance = radius / Math.sin(camera.fov * Math.PI / 360) * 1.08;
    camera.position.set(distance * .06, distance * .025, distance);
    camera.lookAt(0, 0, 0);

    const startingAngle = -.63;
    const spinSpeed = .95;
    const settleDuration = 320;
    const turn = Math.PI * 2;
    let settle: { start: number; angle: number; target: number } | undefined;

    function draw() { renderer?.render(scene, camera); }
    function resize() {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      renderer?.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      draw();
    }
    function rotate(now: number) {
      if (disposed) return;
      if (!settle) {
        pivot.rotation.y = startingAngle + (now - readyAt) / 1000 * spinSpeed;
      } else {
        const progress = Math.max(0, Math.min((now - settle.start) / settleDuration, 1));
        const hold = 1 - progress;
        const velocity = spinSpeed * settleDuration / 1000;
        pivot.rotation.y = settle.target + (settle.angle - settle.target) * hold * hold * (1 + 2 * progress)
          + velocity * progress * hold * hold;
        if (progress === 1) {
          draw();
          resolveSettle?.();
          return;
        }
      }
      draw();
      frame = requestAnimationFrame(rotate);
    }
    pivot.rotation.y = startingAngle;
    resize();
    const readyAt = performance.now();
    observer = new ResizeObserver(resize);
    observer.observe(canvas);
    signal.addEventListener('abort', dispose, { once: true });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.dataset.ready = '';
    frame = requestAnimationFrame(rotate);

    return {
      readyAt,
      settle: () => {
        if (disposed || document.hidden) return Promise.resolve();
        const angle = pivot.rotation.y;
        const front = .16;
        settle = { start: performance.now(), angle, target: front + Math.round((angle - front) / turn) * turn };
        return new Promise<void>(resolve => { resolveSettle = resolve; });
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
