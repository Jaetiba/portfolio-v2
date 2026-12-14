const fragment = `precision highp float;
uniform sampler2D photo;
uniform vec2 size, cursor;
uniform float uCellSize, uReveal;
float bayer(vec2 p) {
  vec2 v=mod(floor(p),2.);
  return 2.*abs(v.x-v.y)+v.y;
}
void main() {
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  vec2 cell=floor(p/uCellSize);
  float threshold=(4.*bayer(cell)+bayer(cell*.5)+.5)/16.;
  vec3 sampleColor=texture2D(photo,(cell+.5)*uCellSize/size).rgb;
  vec3 weights=vec3(.2126,.7152,.0722);
  float luma=dot(sampleColor,weights);
  vec3 night=vec3(30.,30.,30.)/255.;
  vec3 stone=vec3(239.,238.,235.)/255.;
  vec3 printColor=mix(night,stone,step(threshold,luma));
  float distanceFromCursor=distance(p,cursor)/length(size);
  float lens=smoothstep(distanceFromCursor,distanceFromCursor+.14,uReveal*1.15);
  float tone=dot(texture2D(photo,p/size).rgb,weights);
  gl_FragColor=vec4(mix(printColor,mix(night,stone,tone),lens),1.);
}`;

export function renderer(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [
      gl.VERTEX_SHADER,
      "attribute vec2 pos; void main(){gl_Position=vec4(pos,0.,1.);}",
    ],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const pos = gl.getAttribLocation(program, "pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const size = uniform("size"),
    cell = uniform("uCellSize"),
    cursor = uniform("cursor"),
    amount = uniform("uReveal");
  return {
    draw(x: number, y: number, reveal: number) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(size, w, h);
      gl.uniform1f(cell, window.innerWidth < 760 ? 2 : 3);
      gl.uniform2f(cursor, x * w, y * h);
      gl.uniform1f(amount, reveal);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
