// The approved H.264 clip is opaque. Keep RGB on the products and key only
// the white paper. Fine ink surrounded by paper needs light ink on dark pages.
export function composite(video: HTMLVideoElement, canvas: HTMLCanvasElement, fail: () => void) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false,
    premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('Video compositing unavailable');
  const program = gl.createProgram()!;
  function shader(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec2 a;
    varying vec2 uv;
    void main() {
      uv = vec2(a.x, -a.y) * 0.5 + 0.5;
      gl_Position = vec4(a, 0., 1.);
    }`);
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D frame;
    float paper(vec2 p) {
      return smoothstep(.941, .992, dot(texture2D(frame,p).rgb, vec3(.299,.587,.114)));
    }
    void main() {
      vec3 rgb = texture2D(frame, uv).rgb;
      float grey = dot(rgb,vec3(.299,.587,.114));
      vec2 d = vec2(3./780., 3./854.);
      float thin = max(paper(uv+vec2(d.x,0.))*paper(uv-vec2(d.x,0.)),
                       paper(uv+vec2(0.,d.y))*paper(uv-vec2(0.,d.y)));
      thin = max(thin,step(.79,uv.y));
      float product = 1.-smoothstep(.94,.978,grey);
      float ink = clamp((.977-grey)*1.42,0.,1.);
      gl_FragColor = vec4(mix(rgb,vec3(.98),thin), mix(product,ink,thin));
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Shader unavailable');
  gl.useProgram(program);
  const verts = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, verts);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program,'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  let id = 0;
  const callbacks = typeof video.requestVideoFrameCallback === 'function';
  function cancel() {
    if (id) {
      if (callbacks) video.cancelVideoFrameCallback(id);
      else cancelAnimationFrame(id);
      id = 0;
    }
  }
  function paint() {
    if (video.readyState < 2 || document.hidden) return;
    try {
      gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,video);
      gl!.drawArrays(gl!.TRIANGLES,0,3);
    } catch { fail(); }
  }
  function schedule() {
    if (id || video.paused || document.hidden) return;
    id = callbacks ? video.requestVideoFrameCallback(draw) : requestAnimationFrame(draw);
  }
  function draw() { id = 0; paint(); schedule(); }
  function refresh() { paint(); schedule(); }
  canvas.addEventListener('webglcontextlost',fail);
  video.addEventListener('playing',refresh);
  video.addEventListener('seeked',refresh);
  video.addEventListener('loadeddata',refresh);
  video.addEventListener('pause',cancel);
  refresh();
  return () => {
    cancel();
    canvas.removeEventListener('webglcontextlost',fail);
    video.removeEventListener('playing',refresh);
    video.removeEventListener('seeked',refresh);
    video.removeEventListener('loadeddata',refresh);
    video.removeEventListener('pause',cancel);
    gl.deleteTexture(texture);
    gl.deleteBuffer(verts);
    gl.deleteProgram(program);
  };
}
