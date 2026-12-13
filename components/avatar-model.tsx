"use client";

import { useEffect, useRef, useState } from 'react';
import type { Group, Material, Mesh, Texture, WebGLRenderer } from 'three';
import type { Language } from '@/lib/project-translations';
import { createAvatarMotion } from '@/lib/avatar-motion';
import './avatar-model.css';

const copy = {
    en: {
        label: 'YUSON 3D avatar. Drag or use the arrow keys to rotate. Home resets the view. Space pauses automatic rotation.',
        loading: 'Loading 3D model', error: 'The 3D model could not load.', retry: 'Try again',
    },
    zh: {
        label: '永聪的 3D 头像。拖动或使用方向键旋转，Home 键复位，空格键暂停自动旋转。',
        loading: '正在载入 3D 模型', error: '3D 模型暂时无法显示。', retry: '重新加载',
    },
} as const;

// Dispose shared textures only once, including GLTFLoader's ImageBitmaps.
function disposeModel(model: Group) {
    const geometries = new Set<Mesh['geometry']>();
    const materials = new Set<Material>();
    const textures = new Set<Texture>();
    model.traverse(object => {
        if (!(object as Mesh).isMesh) return;
        const mesh = object as Mesh;
        geometries.add(mesh.geometry);
        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
            materials.add(material);
            for (const value of Object.values(material)) {
                if ((value as Texture | null)?.isTexture) textures.add(value as Texture);
            }
        }
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    textures.forEach(texture => {
        texture.dispose();
        const image = texture.source.data;
        if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close();
    });
}

export function AvatarModel({ language, preview = false }: { language: Language; preview?: boolean }) {
    const hostRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
    const [attempt, setAttempt] = useState(0);
    const t = copy[language];

    useEffect(() => {
        const host = hostRef.current;
        const canvas = canvasRef.current;
        if (!host || !canvas) return;
        let disposed = false;
        let renderer: WebGLRenderer | undefined;
        let model: Group | undefined;
        let stop = () => {};
        const abort = new AbortController();

        async function start() {
            // Loading this leaf never adds the renderer to the homepage's initial bundle.
            const [THREE, { GLTFLoader }, { OrbitControls }, { RoomEnvironment }, { MeshoptDecoder }] = await Promise.all([
                import('three'),
                import('three/addons/loaders/GLTFLoader.js'),
                import('three/addons/controls/OrbitControls.js'),
                import('three/addons/environments/RoomEnvironment.js'),
                import('three/addons/libs/meshopt_decoder.module.js'),
            ]);
            if (disposed) return;
            renderer = new THREE.WebGLRenderer({ canvas: canvas!, alpha: true, antialias: true, powerPreference: 'default' });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
            renderer.setClearColor(0xffffff, 0);
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.15;
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
            const room = new RoomEnvironment();
            const pmrem = new THREE.PMREMGenerator(renderer);
            const environment = pmrem.fromScene(room, 0.04);
            scene.environment = environment.texture;
            scene.environmentIntensity = 0.85;
            room.dispose();
            pmrem.dispose();
            const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
            keyLight.position.set(3, 4, 5);
            scene.add(keyLight, new THREE.HemisphereLight(0xffffff, 0x9b9b9b, 1.5));

            const controls = new OrbitControls(camera, canvas!);
            controls.enabled = !preview;
            controls.enablePan = false;
            controls.enableZoom = false;
            controls.rotateSpeed = 0.5;
            controls.minPolarAngle = Math.PI * 0.23;
            controls.maxPolarAngle = Math.PI * 0.73;
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
            const motion = createAvatarMotion(preview || reducedMotion.matches);
            controls.enableDamping = !preview && !reducedMotion.matches;
            controls.dampingFactor = 0.065;
            // A horizontal swipe rotates; a vertical gesture can still scroll About.
            canvas!.style.touchAction = 'pan-y pinch-zoom';
            let frame = 0;
            let visible = true;
            let ready = false;
            let needsRender = true;
            let lastReadout = 0;
            const draw = (now: number) => {
                frame = 0;
                if (disposed || !visible || document.hidden || !ready) return;
                const step = motion.tick(now);
                controls.dampingFactor = step.damping;
                controls.autoRotate = step.autoRotate;
                controls.autoRotateSpeed = step.speed;
                const changed = controls.update(step.delta);
                if (changed || needsRender) renderer!.render(scene, camera);
                needsRender = false;
                if (host!.dataset.motion !== step.mode) host!.dataset.motion = step.mode;
                if (now - lastReadout > 100) {
                    canvas!.dataset.view = `${controls.getAzimuthalAngle().toFixed(3)},${controls.getPolarAngle().toFixed(3)}`;
                    lastReadout = now;
                }
                if (step.keepAlive || (changed && controls.enableDamping)) invalidate();
            };
            function invalidate() {
                if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(draw);
            }
            const resize = () => {
                const { width, height } = host!.getBoundingClientRect();
                if (!width || !height) return;
                renderer!.setSize(width, height, false);
                camera.aspect = width / height;
                camera.updateProjectionMatrix();
                needsRender = true;
                invalidate();
            };
            const resizeObserver = new ResizeObserver(resize);
            resizeObserver.observe(host!);
            const visibilityObserver = new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                motion.suspend(!visible || document.hidden);
                invalidate();
            });
            visibilityObserver.observe(host!);
            const onMotion = () => {
                controls.enableDamping = !preview && !reducedMotion.matches;
                motion.reduce(preview || reducedMotion.matches);
                controls.autoRotate = false;
                invalidate();
            };
            const onVisibility = () => {
                motion.suspend(!visible || document.hidden);
                invalidate();
            };
            const onStart = () => {
                motion.begin();
                controls.autoRotate = false;
                invalidate();
            };
            const onEnd = () => { motion.end(performance.now()); invalidate(); };
            const onKey = (event: KeyboardEvent) => {
                if (!ready) return;
                const key = event.code === 'Space' || event.key === 'Space' || event.key === 'Spacebar' ? ' ' : event.key;
                const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'Escape', ' '];
                if (!keys.includes(key)) return;
                event.preventDefault();
                if (key === ' ') { motion.togglePause(); invalidate(); return; }
                motion.hold(performance.now());
                controls.autoRotate = false;
                if (event.key === 'Home' || event.key === 'Escape') controls.reset();
                else {
                    const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
                    if (event.key === 'ArrowLeft') spherical.theta -= 0.18;
                    if (event.key === 'ArrowRight') spherical.theta += 0.18;
                    if (event.key === 'ArrowUp') spherical.phi -= 0.12;
                    if (event.key === 'ArrowDown') spherical.phi += 0.12;
                    spherical.phi = THREE.MathUtils.clamp(spherical.phi, controls.minPolarAngle, controls.maxPolarAngle);
                    camera.position.setFromSpherical(spherical).add(controls.target);
                    controls.update();
                }
                invalidate();
            };
            const reset = () => { motion.hold(performance.now()); controls.autoRotate = false; controls.reset(); invalidate(); };
            const onContextLost = (event: Event) => {
                event.preventDefault();
                if (!disposed) setState('error');
            };
            controls.addEventListener('change', invalidate);
            controls.addEventListener('start', onStart);
            controls.addEventListener('end', onEnd);
            reducedMotion.addEventListener('change', onMotion);
            document.addEventListener('visibilitychange', onVisibility);
            if (!preview) {
                canvas!.addEventListener('keydown', onKey);
                canvas!.addEventListener('dblclick', reset);
            }
            canvas!.addEventListener('webglcontextlost', onContextLost);
            let resourcesDisposed = false;
            stop = () => {
                if (resourcesDisposed) return;
                resourcesDisposed = true;
                cancelAnimationFrame(frame);
                resizeObserver.disconnect();
                visibilityObserver.disconnect();
                controls.removeEventListener('change', invalidate);
                controls.removeEventListener('start', onStart);
                controls.removeEventListener('end', onEnd);
                controls.dispose();
                reducedMotion.removeEventListener('change', onMotion);
                document.removeEventListener('visibilitychange', onVisibility);
                canvas!.removeEventListener('keydown', onKey);
                canvas!.removeEventListener('dblclick', reset);
                canvas!.removeEventListener('webglcontextlost', onContextLost);
                environment.dispose();
            };

            const modelUrl = '/models/yuson-avatar.glb';
            const urls = import.meta.env.MODE === 'edgeone-pages' ? [`${modelUrl}.part0`, `${modelUrl}.part1`] : [modelUrl];
            const parts = await Promise.all(urls.map(async url => {
                const response = await fetch(url, { signal: abort.signal });
                if (!response.ok) throw new Error(`Avatar HTTP ${response.status}`);
                return response.blob();
            }));
            const bytes = await new Blob(parts).arrayBuffer();
            if (disposed) return;
            const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes, '/models/');
            if (disposed) { disposeModel(gltf.scene); return; }
            model = gltf.scene;
            // Respect the orientation stored in the GLB. Fit the complete supplied model.
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            model.position.sub(center);
            scene.add(model);
            const radius = size.length() / 2;
            const distance = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.08;
            camera.position.set(distance * 0.06, distance * 0.025, distance);
            camera.near = radius / 100;
            camera.far = distance + radius * 10;
            camera.updateProjectionMatrix();
            controls.target.set(0, 0, 0);
            controls.update();
            controls.saveState();
            ready = true;
            resize();
            // Render the first frame before removing the loading state.
            renderer.render(scene, camera);
            canvas!.dataset.view = `${controls.getAzimuthalAngle().toFixed(3)},${controls.getPolarAngle().toFixed(3)}`;
            setState('ready');
        }

        start().catch(error => {
            if (disposed || abort.signal.aborted) return;
            console.warn('Unable to display the About avatar.', error);
            stop();
            if (model) { disposeModel(model); model = undefined; }
            renderer?.dispose();
            renderer?.forceContextLoss();
            setState('error');
        });
        return () => {
            disposed = true;
            abort.abort();
            stop();
            if (model) disposeModel(model);
            renderer?.dispose();
            renderer?.forceContextLoss();
        };
    }, [attempt, preview]);

    return <div ref={hostRef} className="avatar-model" data-state={state} data-preview={preview || undefined} aria-hidden={preview || undefined}>
        <canvas ref={canvasRef} role={preview ? undefined : 'img'} aria-label={preview ? undefined : t.label}
            tabIndex={preview ? undefined : state === 'ready' ? 0 : -1} aria-keyshortcuts={preview ? undefined : 'ArrowLeft ArrowRight ArrowUp ArrowDown Home Escape Space'}/>
        {!preview && state === 'loading' && <span className="avatar-model-status" role="status">{t.loading}</span>}
        {!preview && state === 'error' && <div className="avatar-model-status" role="status"><span>{t.error}</span><button type="button" onClick={() => { setState('loading'); setAttempt(value => value + 1); }}>{t.retry}</button></div>}
    </div>;
}
