uniform vec3 uBone;
uniform vec3 uSignal;
varying float vAlpha;
varying float vHeat;
varying float vStage;
varying vec3 vDress;

void main() {
  gl_FragColor = vec4(mix(mix(uBone, vDress, vStage), uSignal, vHeat), vAlpha);
  #include <colorspace_fragment>
}
