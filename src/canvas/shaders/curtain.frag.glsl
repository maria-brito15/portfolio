// Velvet house curtain in two halves, with gold trim and a scalloped valance.
// uClosed: 1 shut, 0 gone.
uniform vec2 uView;
uniform float uClosed;
uniform float uTime;
uniform float uAlpha;
uniform vec3 uGold;
varying vec2 vPos;

const vec3 VELVET = vec3(0.42, 0.006, 0.03);

vec3 velvet(float wave, float foot, float pool) {
  float fold = 0.5 + 0.5 * sin(wave);
  fold = mix(fold, fold * fold, 0.6);
  vec3 color = VELVET * (0.09 + fold * (0.28 + foot * 0.95 + pool * 0.6));
  return color + vec3(1.0, 0.3, 0.2) * foot * pow(fold, 3.0) * 0.08;
}

// Twisted fringe.
vec3 trim(float along) {
  return uGold * (0.3 + 0.55 * pow(abs(sin(along * 0.55)), 2.0));
}

void main() {
  if (uClosed <= 0.001) discard;
  bool small = uView.x < 768.0;
  float x = abs(vPos.x) / (uView.x * 0.5);
  float y = vPos.y / uView.y + 0.5;
  float foot = exp(-y * 3.2);
  float pool = exp(-dot(vPos, vPos) / (uView.y * uView.y * 0.22));

  // Valance: swags along the top, flown out with the last of the curtain.
  float swags = small ? 4.0 : 9.0;
  float s = fract((vPos.x / uView.x + 0.5) * swags);
  float drop = uView.y * (small ? 0.045 : 0.065) * (1.0 + 0.75 * sin(s * 3.14159));
  drop *= smoothstep(0.0, 0.1, uClosed);
  float below = uView.y * 0.5 - vPos.y - drop;
  if (below < 0.0) {
    vec3 cloth = velvet(abs(s - 0.5) * 11.0 * (1.0 + below / drop) + below * 0.09, 0.28, 0.25);
    vec3 color = below > -6.0 ? trim(vPos.x) : cloth;
    gl_FragColor = vec4(color, uAlpha);
    #include <colorspace_fragment>
    return;
  }

  // 0 at the centre line, 1 at the wings; the cloth bunches up as it opens.
  float swag = (1.0 - uClosed) * uClosed * 0.5 * sin(y * 3.14159);
  float edge = 1.0 - uClosed * 1.04 + swag * 0.4;
  if (x < edge) discard;
  float cloth = (x - edge) / max(uClosed, 0.05);
  float wave = cloth * (small ? 26.0 : 58.0) + sin(y * 5.0 + uTime * 0.8 + cloth * 6.0) * 0.35;
  vec3 color = velvet(wave, foot, pool);
  // Shade under the valance, gold along the hem and the leading edge.
  color *= mix(0.45, 1.0, smoothstep(0.0, uView.y * 0.05, below));
  if ((x - edge) * uView.x * 0.5 < 5.0) color = trim(vPos.y);
  gl_FragColor = vec4(color, uAlpha);
  #include <colorspace_fragment>
}
