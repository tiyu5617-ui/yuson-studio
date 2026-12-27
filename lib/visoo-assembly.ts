import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

// Linear HDR softboxes, dark flags and a curved white sweep. Three prefilters
// this environment for each roughness level, including during the approach.
function studio() {
  const w = 512, h = 256;
  const pixels = new Uint16Array(w*h*4);
  for (let j=0; j<h; j++) {
    const y = (j+.5)/h;
    for (let i=0; i<w; i++) {
      const x = (i+.5)/w;
      const panel = (u:number,v:number,a:number,b:number) =>
        Math.exp(-(((x-u)/a)**6 + ((y-v)/b)**6));
      const base = .018 + .78*panel(.5,.16,.64,.19) + .48*panel(.5,.9,.6,.16);
      const key = 3.1*panel(.64,.69,.145,.16);
      const edge = 3.4*panel(.91,.56,.04,.32) + 2*panel(.28,.52,.19,.055);
      const fill = 1.2*panel(.81,.39,.12,.07) + 2*panel(.54,.46,.028,.2);
      const c = base+key+edge+fill;
      pixels.set([T.DataUtils.toHalfFloat(c+.12*key),T.DataUtils.toHalfFloat(c),
        T.DataUtils.toHalfFloat(c+.07*edge),15360],4*(j*w+i));
    }
  }
  const map = new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  map.mapping = T.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}

// Sample a small aperture only on the temples. Each sample shifts in
// proportion to distance behind the hinge, leaving the front plane sharp.
function softenTemples(mesh:T.Mesh, samples:number) {
  const copies = new T.InstancedMesh(mesh.geometry,mesh.material,samples);
  const point = new T.Matrix4();
  for (let i=0; i<samples; i++) {
    const theta = i*2.399963;
    const radius = Math.sqrt(-2*Math.log((i+.5)/samples))*.67;
    point.identity();
    point.elements[8] = radius*Math.cos(theta)/115;
    point.elements[9] = radius*Math.sin(theta)/115;
    point.elements[12] = 26*point.elements[8];
    point.elements[13] = 26*point.elements[9];
    copies.setMatrixAt(i,point);
  }
  copies.renderOrder = -1;
  copies.frustumCulled = false;
  mesh.parent!.add(copies);
  mesh.parent!.remove(mesh);
}

function surface(shader:T.WebGLProgramParametersWithUniforms, lighting:string) {
  shader.vertexShader = 'varying vec3 localP, localN;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\n localP = position; localN = normal;');
  shader.fragmentShader = 'varying vec3 localP, localN;\n' + shader.fragmentShader.replace(
    '#include <opaque_fragment>', lighting + '\n#include <opaque_fragment>');
}

function finishes(samples:number) {
  const metal = (color:number, metalness:number, roughness:number) =>
    new T.MeshStandardMaterial({color,metalness,roughness});
  const glass = (color:number,opacity:number,roughness:number) =>
    new T.MeshPhysicalMaterial({color,transparent:true,opacity,roughness,depthWrite:false,
      ior:1.48, specularIntensity:1, envMapIntensity:1.15});
  const lens = glass(0xb6cacf,.46,.115);
  lens.onBeforeCompile = shader => surface(shader, `
    vec3 ray = inverseTransformDirection(refract(-normalize(vViewPosition), normal, 1.0/1.48), viewMatrix);
    vec3 transmitted = textureCubeUV(envMap,ray,.16).rgb;
    float sweep = .35-.016*localP.x-.043*localP.y+.98*(normal.y+.66)+.75*normal.x;
    outgoingLight = outgoingLight*.24 + transmitted*vec3(.2,.24,.28)
      + vec3(.64,.628,.613)*smoothstep(-.03,1.24,sweep);
  `);
  const shell = metal(0xc2cbc7,.42,.39);
  shell.onBeforeCompile = shader => surface(shader, `
    float edge = smoothstep(.08,.94,dot(normal,normalize(vViewPosition)));
    float side = smoothstep(-.8,.58,normal.x);
    outgoingLight *= mix(.27,.90,edge)*mix(1.1,.44,side) + .06;
  `);
  const silver = metal(0xc7d3d0,.94,.31);
  silver.onBeforeCompile = shader => surface(shader, `
    vec3 r = reflect(-normalize(vViewPosition),normal);
    float warm = smoothstep(-45.,35.,vViewPosition.x);
    float strip = smoothstep(-.45,.95,-r.x + .26*r.y);
    float flag = smoothstep(.2,1.,-r.z - .32*r.y);
    vec2 radial = vec2(abs(localP.x)-37.,localP.y+5.);
    vec2 facing = vec2(sign(localP.x)*localN.x,localN.y);
    float rim = smoothstep(12.,17.,length(radial))*(1.-smoothstep(31.,36.,length(radial)));
    float inner = -dot(radial/max(.001,length(radial)),facing);
    float recess = rim*smoothstep(-.26,1.,inner);
    float bounce = smoothstep(-.25,.94,localN.z);
    float key = exp(-pow(abs((localP.x+23.)/20.),2.));
    vec3 softbox = vec3(1.,.87,.815)*strip*(.1+warm*.70);
    outgoingLight = (outgoingLight*(1.-.76*flag) + softbox*.67) * pow(1.-.73*recess,2.)
      + vec3(1.,.88,.83)*key*(.068+.255*bounce) + vec3(.038,.044,.042);
  `);
  const windowGlass = glass(0x323639,.76,.105);
  windowGlass.onBeforeCompile = shader => surface(shader, `
    vec2 p = vec2(abs(localP.x)-2.8,localP.y)/4.2;
    float d = length(p);
    float ring = exp(-pow(abs(d-.71)*11.,2.));
    float pupil = 1.-smoothstep(.22,.7,d);
    vec2 glint = p + normal.xy*.24 - vec2(.21,.13);
    float highlight = exp(-dot(glint,glint)*18.);
    float reflection = smoothstep(-.14,.1,p.x+p.y+normal.x*.5)*max(0.,1.-d*.8);
    outgoingLight = outgoingLight*.26 + vec3(.05+.046*ring-.039*pupil)
      + vec3(.148,.14,.13)*reflection + vec3(.14,.15,.17)*highlight;
  `);
  const temple = glass(0x112628,.92/samples,.22);
  temple.blending = T.CustomBlending;
  temple.blendSrc = T.SrcAlphaFactor;
  temple.blendDst = T.OneFactor;
  temple.blendSrcAlpha = T.OneFactor;
  temple.blendDstAlpha = T.OneFactor;
  return {
    lens, shell, silver, satin:metal(0xbac4c1,.52,.34),
    temple, pad:glass(0x546868,.72,.12),
    print:metal(0x474b4b,.2,.48), black:metal(0x101115,.1,.34),
    optics:metal(0x222530,.54,.16), window:windowGlass,
    led:new T.MeshStandardMaterial({color:0xe1fff9, emissive:0xbbfff4,emissiveIntensity:1.1}),
  };
}

const smooth = (t:number,a:number,b:number) => T.MathUtils.smootherstep(t,a,b);
const playbackRate = 5 / 6; // Stretch the full assembly and handoff from 2.62s to 3.14s.

export async function assemble(host:HTMLElement, image:HTMLImageElement, data:ArrayBuffer,
  canvas:HTMLCanvasElement, context:WebGL2RenderingContext,
  signal:AbortSignal, ready:(start:(fromFilm:boolean)=>void)=>void, finish:()=>void) {
  const {scene:rig} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,'');
  if (signal.aborted) return;
  const parts = ['Left','Right'].map(key => {
    const node = rig.getObjectByName(key)!;
    return {node, socket:node.position.clone()};
  });
  const light = navigator.hardwareConcurrency <= 4 || innerWidth < 600;
  const samples = light ? 7 : 11;
  const materials = finishes(samples);
  const temples:T.Mesh[] = [];
  rig.traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return;
    const old = mesh.material;
    mesh.material = materials[old.name as keyof typeof materials];
    if (mesh.material === materials.temple) temples.push(mesh);
    old.dispose();
  });
  temples.forEach(mesh => softenTemples(mesh,samples));
  const scene = new T.Scene();
  scene.environment = studio();
  scene.environmentIntensity = .85;
  scene.add(rig);
  function lamp(color:number,intensity:number,x:number,y:number,z:number) {
    const source = new T.DirectionalLight(color,intensity);
    source.position.set(x,y,z);
    scene.add(source);
  }
  lamp(0xfff8ef,1.28,-3,5,4);
  lamp(0xd9f2ff,.55,4,1,2);
  lamp(0xf4fffc,1.6,1,3,-4);

  const camera = new T.PerspectiveCamera(30,1,100,30000);
  const approach = new T.Vector3();
  const inverse = new T.Quaternion();
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true});
  let raf = 0, last = 0, elapsed = 0, dirty = true;
  let slowFrames = 0, constrained = false;
  let width = 0, height = 0, unit = 0, portrait = 0, center = 0;
  const resize = new ResizeObserver(() => { dirty = true; });
  function dispose() {
    cancelAnimationFrame(raf);
    resize.disconnect();
    document.removeEventListener('visibilitychange',visibility);
    canvas.removeEventListener('webglcontextlost',finish);
    canvas.remove();
    host.style.removeProperty('isolation');
    image.style.removeProperty('opacity');
    rig.traverse(mesh => {
      if (mesh instanceof T.Mesh) mesh.geometry.dispose();
      if (mesh instanceof T.InstancedMesh) mesh.dispose();
    });
    Object.values(materials).forEach(material => material.dispose());
    scene.environment?.dispose();
    renderer.dispose();
  }
  signal.addEventListener('abort',dispose,{once:true});
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = .94;
  canvas.setAttribute('aria-hidden','true');
  host.style.isolation = 'isolate';
  canvas.style.cssText = 'position:absolute;pointer-events:none;left:50%;transform:translateX(-50%);mix-blend-mode:plus-lighter';
  canvas.addEventListener('webglcontextlost',finish);
  host.appendChild(canvas);
  resize.observe(host);
  resize.observe(document.documentElement);

  function layout() {
    const rect = image.getBoundingClientRect();
    center = rect.top + rect.height/2;
    height = 2*Math.max(center,innerHeight-center);
    unit = rect.width/168.3;
    width = Math.min(innerWidth,rect.width*2.12);
    portrait = 1-smooth(innerWidth/innerHeight,.55,1.45);
    camera.aspect = width/height;
    const dpr = Math.min(constrained ? 1 : light ? 1.8 : T.MathUtils.clamp(devicePixelRatio,2,2.25),
      Math.sqrt((light?1250000:3600000)/(width*height)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(width,height);
    canvas.style.top = (host.clientHeight-height)/2+'px';
    dirty = false;
  }

  function draw(t:number) {
    if (dirty) layout();
    // Dolly back into the near-parallel perspective of the original WebP.
    const settle = smooth(t,1.48,2.51);
    const distance = 1/T.MathUtils.lerp(1/(620-portrait*160),1/24000,settle);
    camera.position.z = distance;
    camera.near = distance*.5;
    camera.far = distance+900;
    camera.fov = 360/Math.PI*Math.atan(height/(2*unit*distance));
    camera.updateProjectionMatrix();
    const rise = 1-smooth(t,.02,1.54);
    const far = 1-smooth(t,.08,1.67);
    const depth = (390+portrait*105)*far;
    const drift = 1-smooth(t,1.05,2.52);
    rig.position.set((-33+portrait*22)*rise,
      -25.25 + (center/unit+72)*(1+depth/distance)*rise + 13*drift,
      -depth+8*drift);
    rig.rotation.set(.729-.49*(1-smooth(t,.23,1.69))-.105*drift,
      -.54*(1-smooth(t,.1,1.91))+.085*drift,
      .235*(1-smooth(t,.32,1.65))-.043*drift,'ZXY');

    inverse.copy(rig.quaternion).invert();
    parts.forEach(({node,socket},i) => {
      const side = i*2-1;
      const time = t-i*.054;
      const arc = 1-smooth(time,.54,1.58);
      const turn = 1-smooth(time,.68,1.54);
      const dock = 1-smooth(time,1.36,1.795);
      node.position.copy(socket);
      // Approach along the open face of the curved mounting rail. All offsets
      // become exactly zero at contact, then the rig carries the whole product.
      node.position.x += side*5*dock;
      node.position.z += 26*dock;
      // Begin independently below the viewport, on the camera side of the frame.
      // Convert to moving rig coordinates before blending into the socket path.
      const z = 62 + portrait*36;
      const projection = 1-z/distance;
      approach.set(side*(140-portrait*99)*projection,
        -((innerHeight-center)/unit+30)*projection,z);
      approach.sub(rig.position).applyQuaternion(inverse);
      node.position.lerp(approach,arc);
      node.rotation.set(-.72*turn,side*.78*turn,side*.51*turn);
    });
    renderer.render(scene,camera);
    const blend = smooth(t,2.29,2.62);
    image.style.opacity = String(blend);
    canvas.style.opacity = String(1-blend);
    if (t>=2.62) finish();
  }

  function tick(now:number) {
    if (signal.aborted || document.hidden) return;
    if (last) {
      const delta = now-last;
      elapsed += delta/1000;
      slowFrames = delta > 42 ? slowFrames+1 : 0;
      if (!constrained && slowFrames >= 4) {
        constrained = true;
        dirty = true;
      }
    }
    last = now;
    try { draw(elapsed * playbackRate); } catch { finish(); }
    if (!signal.aborted) raf = requestAnimationFrame(tick);
  }
  function visibility() {
    cancelAnimationFrame(raf);
    last = 0;
    if (!document.hidden) raf = requestAnimationFrame(tick);
  }
  if (document.documentElement.hasAttribute('data-iris')) {
    // At t=0 the front frame is above the viewport. Submit its shaders
    // and buffers now too, so the first visible frame pays no setup cost.
    const culled: T.Mesh[] = [];
    rig.traverse(mesh => {
      if (mesh instanceof T.Mesh && mesh.frustumCulled) {
        culled.push(mesh);
        mesh.frustumCulled = false;
      }
    });
    await renderer.compileAsync(scene,camera);
    if (signal.aborted) return;
    draw(0);
    culled.forEach(mesh => { mesh.frustumCulled = true; });
  } else draw(0);
  ready(fromFilm => {
    // The start of the flight is entirely outside the viewport. Cue it
    // just before the first visible movement, with the original speed.
    if (fromFilm) elapsed = .56;
    document.addEventListener('visibilitychange',visibility);
    visibility();
  });
}
