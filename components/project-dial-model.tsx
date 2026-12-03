"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';

export type ProjectDialHandle = {
  rotateBy: (dx: number, dy: number) => void;
  setPosition: (position: number) => void;
  setTilt: (x: number, y: number) => void;
};

export function ProjectDialModel({ ref }: { ref: Ref<ProjectDialHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const orbit = useRef({ x: 0, y: 0 });
  const fallback = useRef<HTMLSpanElement>(null);
  const position = useRef(0);
  const tilt = useRef({ x: 0, y: 0 });
  const redraw = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  useImperativeHandle(ref, () => ({
    rotateBy(dx, dy) {
      orbit.current.y += dx * 0.023;
      orbit.current.x += dy * 0.023;
      fallback.current?.style.setProperty('--dial-y', orbit.current.y + 'rad');
      fallback.current?.style.setProperty('--dial-x', orbit.current.x + 'rad');
      redraw.current?.();
    },
    setPosition(value) {
      position.current = value;
      redraw.current?.();
    },
    setTilt(x, y) {
      tilt.current = { x, y };
      redraw.current?.();
    },
  }), []);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const contrast = window.matchMedia('(forced-colors: active)');
    if (contrast.matches) return;
    let stopped = false;
    let cleanup: (() => void) | undefined;

    const start = () => Promise.all([import('three'), import('three/addons/geometries/RoundedBoxGeometry.js'), import('three/addons/environments/RoomEnvironment.js')]).then(([THREE, { RoundedBoxGeometry }, { RoomEnvironment }]) => {
      if (stopped) return;

      const renderer = new THREE.WebGLRenderer({ canvas: element, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      const fitCanvas = () => {
        const size = Math.max(1, element.parentElement?.clientWidth || 72);
        renderer.setSize(size, size, false);
      };
      const resize = new ResizeObserver(fitCanvas);
      fitCanvas();
      resize.observe(element.parentElement!);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
      camera.position.z = 5.45;
      const studio = new RoomEnvironment();
      const generator = new THREE.PMREMGenerator(renderer);
      const reflections = generator.fromScene(studio, 0.04);
      scene.environment = reflections.texture;
      studio.dispose();
      generator.dispose();
      const dial = new THREE.Group();
      scene.add(dial);

      const glass = new THREE.MeshPhysicalMaterial({
        color: 0xdad9e4, transparent: true, opacity: 0.085, roughness: 0.12,
        metalness: 0, clearcoat: 1, ior: 1.49, envMapIntensity: 1.2,
        side: THREE.DoubleSide, depthWrite: false,
      });
      const shell = new THREE.Mesh(new RoundedBoxGeometry(1.94, 1.94, 1.94, 4, 0.085), glass);
      shell.renderOrder = 1;
      const shaft = new THREE.CylinderGeometry(0.19, 0.19, 1.52, 40);
      const graphite = new THREE.MeshStandardMaterial({ color: 0x303035, metalness: 0.67, roughness: 0.28 });
      const axes = [new THREE.Mesh(shaft, graphite), new THREE.Mesh(shaft, graphite), new THREE.Mesh(shaft, graphite)];
      axes[1].rotation.z = Math.PI / 2;
      axes[2].rotation.x = Math.PI / 2;
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 20), graphite);
      // An inset face marker makes the orientation legible even head-on.
      const marker = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.055),
        new THREE.MeshBasicMaterial({ color: 0xe5e94d }));
      marker.position.set(0.69, -0.70, 0.972);
      dial.add(shell, hub, marker, ...axes);

      const key = new THREE.DirectionalLight(0xfffbf6, 3.8);
      key.position.set(-3, 4, 4);
      const rim = new THREE.DirectionalLight(0xe3edff, 2.1);
      rim.position.set(3, -2, 1);
      scene.add(key, rim, new THREE.HemisphereLight(0xf5f7ff, 0x777e8d, 1.15));

      let frame = 0;
      let lastFrame = 0;
      let idleAngle = 0;
      const render = (now: number, immediate = false) => {
        frame = 0;
        const reduced = motion.matches;
        const travel = reduced ? 0 : position.current;
        const pointer = tilt.current;
        const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.04) : 1 / 60;
        if (!reduced) idleAngle += dt * 0.44;
        const targetX = Math.sin(idleAngle * 0.65) * 0.35 + orbit.current.x - 0.45 + Math.sin(travel * 0.018) * 0.27 + (reduced ? 0 : pointer.y * 0.30);
        const targetY = idleAngle + orbit.current.y - 0.58 + Math.sin(travel * 0.016) * 1.02 + (reduced ? 0 : pointer.x * 0.33);
        const targetZ = 0.34 - travel * 0.008;
        const amount = immediate || reduced ? 1 : 1 - Math.exp(-18 * dt);
        dial.rotation.x += (targetX - dial.rotation.x) * amount;
        dial.rotation.y += (targetY - dial.rotation.y) * amount;
        dial.rotation.z += (targetZ - dial.rotation.z) * amount;
        renderer.render(scene, camera);
        if (!reduced) {
          lastFrame = now;
          schedule();
        } else lastFrame = 0;
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
      const onContextLost = () => { redraw.current = null; cancelAnimationFrame(frame); setReady(false); };
      const onContextRestored = () => { redraw.current = schedule; render(performance.now(), true); setReady(true); };
      cleanup = () => {
        redraw.current = null;
        cancelAnimationFrame(frame);
        motion.removeEventListener('change', schedule);
        element.removeEventListener('webglcontextlost', onContextLost);
        element.removeEventListener('webglcontextrestored', onContextRestored);
        shell.geometry.dispose();
        hub.geometry.dispose();
        shaft.dispose();
        glass.dispose();
        graphite.dispose();
        marker.geometry.dispose();
        marker.material.dispose();
        reflections.dispose();
        resize.disconnect();
        renderer.dispose();
      };
      redraw.current = schedule;
      motion.addEventListener('change', schedule);
      element.addEventListener('webglcontextlost', onContextLost);
      element.addEventListener('webglcontextrestored', onContextRestored);
      render(performance.now(), true);
      setReady(true);
    }).catch(() => { cleanup?.(); cleanup = undefined; });

    const root = document.documentElement;
    let panelTransition: MutationObserver | undefined;
    if (root.dataset.routeMotion === 'project-panel-enter') {
      // Use the dock's existing fallback while the incoming page is captured.
      panelTransition = new MutationObserver(() => {
        if (root.dataset.routeMotion === 'project-panel-enter') return;
        panelTransition?.disconnect();
        void start();
      });
      panelTransition.observe(root, { attributes: true, attributeFilter: ['data-route-motion'] });
    } else {
      void start();
    }

    return () => {
      stopped = true;
      panelTransition?.disconnect();
      cleanup?.();
    };
  }, []);

  return <span className="reference-project-dial" data-ready={ready} aria-hidden="true">
    <span ref={fallback} className="reference-project-dial-fallback">{[0,1,2,3,4,5].map(side => <i key={side}/>)}<span className="reference-project-dial-axle"/></span>
    <canvas ref={canvas}/>
  </span>;
}
