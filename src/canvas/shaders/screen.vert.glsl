// Full-screen quad; vPos is in CSS px from the centre.
varying vec2 vPos;
uniform vec2 uView;

void main() {
  vPos = position.xy * uView;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}
