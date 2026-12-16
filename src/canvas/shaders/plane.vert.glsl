uniform float uBend;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 p = position;
  // Cloth on a rail: the middle lags behind while the track moves. The mesh is 1 × 1, z is in px.
  p.z += sin(uv.x * 3.14159) * -abs(uBend) * 260.0;
  p.x += sin(uv.y * 3.14159) * uBend * 0.06;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
