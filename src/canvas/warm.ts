import { HalfFloatType, Scene, WebGLRenderTarget, type Camera, type WebGLRenderer } from 'three';

/** Programs that never appear in the visible scene, such as the particle simulation's. */
export const offstage = new Scene();

/**
 * Compiles every shader off the main thread. A program drawn into a texture is not the same as the
 * one drawn on screen, so each has to be prepared for the place where it will be used.
 */
export async function compileAhead(
  gl: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  /** The scene goes through the effects first, so it too is drawn into a texture. */
  composed: boolean,
) {
  // Without this extension there is no background to compile in, and three would warn about it.
  if (!gl.getContext().getExtension('KHR_parallel_shader_compile')) return;
  const texture = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
  const before = gl.getRenderTarget();
  gl.setRenderTarget(texture);
  const jobs = [gl.compileAsync(offstage, camera)];
  if (composed) jobs.push(gl.compileAsync(scene, camera));
  gl.setRenderTarget(before);
  if (!composed) jobs.push(gl.compileAsync(scene, camera));
  await Promise.allSettled(jobs);
  texture.dispose();
}
