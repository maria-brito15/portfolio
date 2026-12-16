uniform float uDelta;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 offset = texture2D(tOffset, uv).xyz + texture2D(tVelocity, uv).xyz * uDelta;
  gl_FragColor = vec4(offset, 1.0);
}
