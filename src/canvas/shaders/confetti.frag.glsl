varying vec3 vColor;
varying float vSpin;
varying float vFlip;
varying float vFade;

void main() {
  vec2 p = gl_PointCoord - 0.5;
  p = mat2(cos(vSpin), -sin(vSpin), sin(vSpin), cos(vSpin)) * p;
  // A paper rectangle turning over as it falls.
  if (abs(p.x) > 0.2 || abs(p.y) > 0.34 * max(vFlip, 0.12)) discard;
  gl_FragColor = vec4(vColor * (0.45 + 0.65 * vFlip), vFade);
  #include <colorspace_fragment>
}
