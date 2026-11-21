import {
  type Camera,
  type Color,
  DepthTexture,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  RGBFormat,
  Scene,
  type ShaderMaterial,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import { shafts as shaftTokens } from "@/lib/motion";
import { FRONT_LAYER } from "@/lib/world";
import { LAYERS } from "./glowLayer";
import { makeHazeNoise } from "./hazeNoise";
import {
  type FinishParams,
  type HazeLight,
  type Lens,
  makeBloom,
  makeDof,
  makeFinal,
  makeHaze,
  makePrefilter,
  makeShafts,
  makeTent,
  writeFinish,
  writeFocus,
  writeHaze,
} from "./screenMaterials";

const BLOOM_SCALE = 0.25;

const target = () =>
  new WebGLRenderTarget(2, 2, {
    type: HalfFloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
  });

/** Everything the pass owns, so it can be disposed as one resource. */
export class ScreenResources {
  /** One depth buffer for both drawings of the world: the glow is hidden behind the solids. */
  private readonly depth = new DepthTexture(2, 2);
  readonly solid = new WebGLRenderTarget(2, 2, { type: HalfFloatType, samples: 2, depthTexture: this.depth });
  private readonly glow = new WebGLRenderTarget(2, 2, { type: HalfFloatType, depthTexture: this.depth });
  /** The near half of the disk, drawn again so it can go over the hole's shadow. */
  private readonly front = target();
  private readonly dofA = target();
  private readonly dofB = target();
  private readonly hazeTarget = target();
  private readonly bloomA = target();
  private readonly bloomB = target();
  private readonly shaftTarget = target();
  private readonly noise = makeHazeNoise();
  private readonly bloom = makeBloom();
  private readonly prefilter = makePrefilter(this.solid.texture, this.depth);
  private readonly dof = makeDof(this.dofA.texture);
  private readonly tent = makeTent(this.dofB.texture);
  private readonly haze = makeHaze(this.depth, this.noise);
  private readonly shafts = makeShafts(this.bloomA.texture);
  private readonly final = makeFinal({
    scene: this.solid.texture,
    glow: this.glow.texture,
    depth: this.depth,
    dof: this.dofA.texture,
    haze: this.hazeTarget.texture,
    shafts: this.shaftTarget.texture,
    bloom: this.bloomA.texture,
    front: this.front.texture,
  });
  private readonly quad = new Mesh(new PlaneGeometry(2, 2), this.final);
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor() {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    ScreenResources.compact(this.glow, true);
  }

  /**
   * Neither layer needs alpha, so where it is not multisampled a layer is
   * stored as three small floats (4 bytes a pixel) instead of four half
   * floats (8): at retina size that halves the memory traffic of the two
   * largest buffers, which is most of what the split costs.
   */
  private static compact(target: WebGLRenderTarget, on: boolean) {
    target.texture.format = on ? RGBFormat : RGBAFormat;
    target.texture.internalFormat = on ? "R11F_G11F_B10F" : null;
  }

  resize(width: number, height: number, pixelRatio: number, low: boolean) {
    // At a high pixel ratio the extra pixels already smooth the edges, so
    // multisampling would cost bandwidth for nothing. The low tier draws
    // off-screen only for the portal, the black hole and the jump, and
    // cannot afford it there either.
    const samples = pixelRatio >= 1.5 || low ? 0 : 2;
    const resized = this.solid.width !== width || this.solid.height !== height;
    if (this.solid.samples === samples && !resized) return;
    // Both drawings share the depth texture, so both are rebuilt together.
    this.solid.dispose();
    this.glow.dispose();
    this.solid.samples = samples;
    ScreenResources.compact(this.solid, samples === 0);
    if (!resized) return;
    this.solid.setSize(width, height);
    this.glow.setSize(width, height);
    // The disk's near half is glow: half size is enough. Depth of field and
    // haze are soft by nature: half the size in CSS pixels, so a retina
    // screen does not pay four times over for the same blur.
    this.front.setSize(Math.max(2, Math.round(width / 2)), Math.max(2, Math.round(height / 2)));
    const soft = 0.5 / Math.max(1, pixelRatio);
    const sw = Math.max(2, Math.round(width * soft));
    const sh = Math.max(2, Math.round(height * soft));
    for (const t of [this.dofA, this.dofB, this.hazeTarget]) t.setSize(sw, sh);
    this.prefilter.uniforms.uOffset.value.set(0.25 / sw, 0.25 / sh);
    this.tent.uniforms.uTexel.value.set(1 / sw, 1 / sh);
    const w = Math.max(2, Math.round(width * BLOOM_SCALE));
    const h = Math.max(2, Math.round(height * BLOOM_SCALE));
    for (const t of [this.bloomA, this.bloomB, this.shaftTarget]) t.setSize(w, h);
    this.final.uniforms.uTexel.value.set(1 / width, 1 / height);
  }

  private pass(gl: WebGLRenderer, material: ShaderMaterial, output: WebGLRenderTarget | null) {
    this.quad.material = material;
    gl.setRenderTarget(output);
    gl.render(this.scene, this.camera);
  }

  /**
   * Draws the world. Split: the solids first, writing depth, then the glow
   * layer into its own target over the same depth (cleared to black but not
   * cleared of depth), so it is hidden behind solids and can be kept sharp.
   */
  renderWorld(gl: WebGLRenderer, scene: Scene, camera: Camera, split: boolean) {
    const mask = camera.layers.mask;
    camera.layers.mask = split ? LAYERS.solid : LAYERS.all;
    gl.setRenderTarget(this.solid);
    gl.render(scene, camera);
    if (split) {
      // A colour background would clear the shared depth with it.
      const background = scene.background;
      const autoClear = gl.autoClear;
      scene.background = null;
      camera.layers.mask = LAYERS.glow;
      gl.setRenderTarget(this.glow);
      gl.setClearColor(0x000000, 0);
      gl.clear(true, false, false);
      gl.autoClear = false;
      gl.render(scene, camera);
      gl.autoClear = autoClear;
      scene.background = background;
    }
    camera.layers.mask = mask;
    this.final.uniforms.uGlowOn.value = split ? 1 : 0;
    this.bloom.uniforms.uGlowOn.value = split ? 1 : 0;
  }

  /**
   * Depth of field on the solid layer: prefilter to the reduced size, gather,
   * smooth. Not run: the final pass shows the solids sharp.
   */
  renderFocus(gl: WebGLRenderer, camera: Camera, lens: Lens) {
    const aspect = this.solid.width / this.solid.height;
    writeFocus(this.prefilter, camera, lens, aspect);
    writeFocus(this.final, camera, lens, aspect);
    this.prefilter.uniforms.uTexel.value.set(1 / this.solid.width, 1 / this.solid.height);
    this.pass(gl, this.prefilter, this.dofA);
    this.dof.uniforms.uAspect.value = aspect;
    this.dof.uniforms.uTexel.value.set(1 / this.dofA.width, 1 / this.dofA.height);
    this.pass(gl, this.dof, this.dofB);
    this.pass(gl, this.tent, this.dofA);
    this.final.uniforms.uDofOn.value = 1;
  }

  /** Lit air, at the reduced size. */
  renderHaze(gl: WebGLRenderer, camera: Camera, lights: HazeLight[], ambient: Color, drift: number, inside: number) {
    writeHaze(this.haze, camera, lights, ambient, drift, inside);
    this.pass(gl, this.haze, this.hazeTarget);
    this.final.uniforms.uHazeOn.value = 1;
  }

  /**
   * Draws only what is on the front layer (the disk, which then keeps just
   * its near half) onto black. The lens pass adds it over the hole's shadow.
   */
  renderFront(gl: WebGLRenderer, scene: Scene, camera: Camera) {
    const mask = camera.layers.mask;
    const background = scene.background;
    camera.layers.set(FRONT_LAYER);
    scene.background = null;
    gl.setRenderTarget(this.front);
    gl.setClearColor(0x000000, 1);
    gl.render(scene, camera);
    camera.layers.mask = mask;
    scene.background = background;
    this.final.uniforms.uFront.value = 1;
  }

  /** Bright pass, light shafts from it if a source is in view, then two rounds of blur (the second wider). */
  renderBloom(gl: WebGLRenderer, shafts: { x: number; y: number; radius: number } | null) {
    const u = this.bloom.uniforms;
    u.uMode.value = 0;
    u.tInput.value = this.solid.texture;
    u.tGlow.value = this.glow.texture;
    u.uTexel.value.set(1 / this.solid.width, 1 / this.solid.height);
    this.pass(gl, this.bloom, this.bloomA);

    if (shafts) {
      const s = this.shafts.uniforms;
      s.uCenter.value.set(shafts.x, shafts.y);
      s.uRadius.value = shafts.radius;
      s.uAspect.value = this.solid.width / this.solid.height;
      s.uDecay.value = shaftTokens.decay;
      s.uSpread.value = shaftTokens.spread;
      this.pass(gl, this.shafts, this.shaftTarget);
    }

    u.uMode.value = 1;
    u.uTexel.value.set(1 / this.bloomA.width, 1 / this.bloomA.height);
    for (const spread of [1, 2.2]) {
      u.tInput.value = this.bloomA.texture;
      u.uDirection.value.set(spread, 0);
      this.pass(gl, this.bloom, this.bloomB);
      u.tInput.value = this.bloomB.texture;
      u.uDirection.value.set(0, spread);
      this.pass(gl, this.bloom, this.bloomA);
    }
  }

  renderFinal(gl: WebGLRenderer, p: FinishParams, bloomOn: boolean) {
    writeFinish(this.final, p, bloomOn);
    this.pass(gl, this.final, null);
    // Each layer is switched on again by the pass that draws it next frame.
    this.final.uniforms.uDofOn.value = 0;
    this.final.uniforms.uHazeOn.value = 0;
  }

  dispose() {
    this.solid.dispose();
    this.glow.dispose();
    this.depth.dispose();
    for (const t of [this.front, this.dofA, this.dofB, this.hazeTarget, this.bloomA, this.bloomB, this.shaftTarget]) {
      t.dispose();
    }
    this.noise.dispose();
    for (const m of [this.bloom, this.prefilter, this.dof, this.tent, this.haze, this.shafts, this.final]) m.dispose();
    this.quad.geometry.dispose();
  }
}
