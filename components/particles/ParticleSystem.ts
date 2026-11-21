import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  FloatType,
  HalfFloatType,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import { palette } from "@/lib/tokens";
import { DISK, FRONT_LAYER, HOLE } from "@/lib/world";
import curlLib from "@/shaders/lib/curl.glsl";
import noiseLib from "@/shaders/lib/noise.glsl";
import particlesFragment from "@/shaders/particles.frag.glsl";
import particlesVertex from "@/shaders/particles.vert.glsl";
import quadVertex from "@/shaders/quad.vert.glsl";
import simulationFragment from "@/shaders/simulation.frag.glsl";

export interface StepParams {
  time: number;
  delta: number;
  assemble: number;
  orbMix: number;
  attract: number;
  curl: number;
  pulse: number;
  burst: number;
  pointerStrength: number;
  flash: number;
  form: number;
  focus: number;
  radius: number;
  synapse: number;
  /** 0..1: how far the field has collapsed into the accretion disk. */
  disk: number;
  /** Pulses on the filaments (render only); off while the disk is forming. */
  filamentPulse: number;
  fade: number;
  pixelRatio: number;
}

const dataTexture = (data: Float32Array, size: number) => {
  const texture = new DataTexture(data, size, size, RGBAFormat, FloatType);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.needsUpdate = true;
  return texture;
};

/**
 * GPGPU particle field. Positions live in a float texture and are advanced
 * by a fragment shader (ping-pong between two render targets), so the CPU
 * never touches individual particles. One draw call renders all of them.
 */
export class ParticleSystem {
  readonly points: Points;
  readonly count: number;
  readonly rayOrigin = new Vector3();
  readonly rayDir = new Vector3(0, 0, -1);

  private readonly size: number;
  private readonly targets: [WebGLRenderTarget, WebGLRenderTarget];
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly simulation: ShaderMaterial;
  private readonly material: ShaderMaterial;
  private readonly geometry = new BufferGeometry();
  private readonly origin: DataTexture;
  private readonly orb: DataTexture;
  private readonly synapse: DataTexture;
  private readonly disk: DataTexture;
  private name: DataTexture | null = null;
  private current = 0;
  private pixelRatio = 1;
  private needsSnap = true;

  constructor(
    size: number,
    origin: Float32Array,
    orb: Float32Array,
    synapse: Float32Array,
    disk: Float32Array,
    burstCentre: [number, number, number],
  ) {
    this.size = size;
    this.count = size * size;
    this.origin = dataTexture(origin, size);
    this.orb = dataTexture(orb, size);
    this.synapse = dataTexture(synapse, size);
    this.disk = dataTexture(disk, size);

    const makeTarget = () =>
      new WebGLRenderTarget(size, size, {
        format: RGBAFormat,
        type: FloatType,
        minFilter: NearestFilter,
        magFilter: NearestFilter,
        depthBuffer: false,
        stencilBuffer: false,
      });
    this.targets = [makeTarget(), makeTarget()];

    this.simulation = new ShaderMaterial({
      vertexShader: quadVertex,
      fragmentShader: `${noiseLib}\n${curlLib}\n${simulationFragment}`,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uPos: { value: null },
        uOrigin: { value: this.origin },
        uName: { value: this.origin },
        uOrb: { value: this.orb },
        uSynapse: { value: this.synapse },
        uSynapseMix: { value: 0 },
        uDisk: { value: this.disk },
        uDiskMix: { value: 0 },
        uHole: { value: new Vector3(...HOLE) },
        uDiskTilt: { value: DISK.tilt },
        uTime: { value: 0 },
        uDelta: { value: 0 },
        uAssemble: { value: 0 },
        uOrbMix: { value: 0 },
        uAttract: { value: 0 },
        uCurl: { value: 0 },
        uPulse: { value: 0 },
        uBurst: { value: 0 },
        uBurstCentre: { value: new Vector3(...burstCentre) },
        uSnap: { value: 0 },
        uRayOrigin: { value: this.rayOrigin },
        uRayDir: { value: this.rayDir },
        uPointerStrength: { value: 0 },
        uPointerRadius: { value: 0.55 },
      },
    });
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.simulation);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);

    const refs = new Float32Array(this.count * 2);
    for (let i = 0; i < this.count; i++) {
      refs[i * 2] = ((i % size) + 0.5) / size;
      refs[i * 2 + 1] = (Math.floor(i / size) + 0.5) / size;
    }
    this.geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.count * 3), 3));
    this.geometry.setAttribute("aRef", new BufferAttribute(refs, 2));

    this.material = new ShaderMaterial({
      vertexShader: `${noiseLib}\n${particlesVertex}`,
      fragmentShader: particlesFragment,
      transparent: true,
      // Tested against depth (never written) so the hole hides the far side of its disk.
      depthTest: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uPos: { value: null },
        uSize: { value: 10 },
        uTime: { value: 0 },
        uForm: { value: 0 },
        uFocus: { value: 6.5 },
        uRadius: { value: 1.7 },
        uSynapse: { value: this.synapse },
        uSynapseMix: { value: 0 },
        uDisk: { value: this.disk },
        uDiskMix: { value: 0 },
        uDiskRange: { value: new Vector2(DISK.inner, DISK.outer) },
        uFrontOnly: { value: 0 },
        uHoleViewZ: { value: 0 },
        uPixelRatio: { value: 1 },
        uFlash: { value: 0 },
        uFade: { value: 1 },
        uColor: { value: new Color(palette.text) },
        uAccent: { value: new Color(palette.accent) },
        uGlow: { value: new Color(palette.glow) },
      },
    });

    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 10;
    this.points.userData.system = this;
    // Also drawn in the pass that puts the near half of the disk over the hole.
    this.points.layers.enable(FRONT_LAYER);
    const hole = new Vector3();
    this.points.onBeforeRender = (_renderer, _scene, camera) => {
      const front = camera.layers.mask === 1 << FRONT_LAYER;
      this.material.uniforms.uFrontOnly.value = front ? 1 : 0;
      // The front pass draws at half resolution: points keep their size on screen.
      this.material.uniforms.uPixelRatio.value = this.pixelRatio * (front ? 0.5 : 1);
      this.material.uniforms.uHoleViewZ.value = hole.set(...HOLE).applyMatrix4(camera.matrixWorldInverse).z;
    };
  }

  /** Half-float targets where full float cannot be rendered to (older mobile). */
  configure(gl: WebGLRenderer) {
    const canFloat = gl.capabilities.isWebGL2 && gl.extensions.has("EXT_color_buffer_float");
    for (const target of this.targets) target.texture.type = canFloat ? FloatType : HalfFloatType;
    gl.compile(this.scene, this.camera);
  }

  /** The next step jumps every particle to its current target. */
  snap() {
    this.needsSnap = true;
  }

  setName(data: Float32Array) {
    this.name?.dispose();
    this.name = dataTexture(data, this.size);
    this.simulation.uniforms.uName.value = this.name;
  }

  step(gl: WebGLRenderer, p: StepParams) {
    const read = this.targets[this.current];
    const write = this.targets[1 - this.current];
    const u = this.simulation.uniforms;
    u.uPos.value = read.texture;
    u.uTime.value = p.time;
    u.uDelta.value = p.delta;
    u.uAssemble.value = p.assemble;
    u.uOrbMix.value = p.orbMix;
    u.uSynapseMix.value = p.synapse;
    u.uDiskMix.value = p.disk;
    u.uAttract.value = p.attract;
    u.uCurl.value = p.curl;
    u.uPulse.value = p.pulse;
    u.uBurst.value = p.burst;
    u.uPointerStrength.value = p.pointerStrength;
    u.uSnap.value = this.needsSnap ? 1 : 0;
    this.needsSnap = false;

    const previous = gl.getRenderTarget();
    gl.setRenderTarget(write);
    gl.render(this.scene, this.camera);
    gl.setRenderTarget(previous);
    this.current = 1 - this.current;

    const m = this.material.uniforms;
    m.uPos.value = write.texture;
    m.uFlash.value = p.flash;
    m.uTime.value = p.time;
    m.uForm.value = p.form;
    m.uFocus.value = p.focus;
    m.uRadius.value = p.radius;
    m.uSynapseMix.value = p.filamentPulse;
    m.uDiskMix.value = p.disk;
    m.uFade.value = p.fade;
    m.uPixelRatio.value = p.pixelRatio;
    this.pixelRatio = p.pixelRatio;
  }

  dispose() {
    for (const target of this.targets) target.dispose();
    this.origin.dispose();
    this.orb.dispose();
    this.synapse.dispose();
    this.disk.dispose();
    this.name?.dispose();
    this.name = null;
    this.simulation.uniforms.uName.value = this.origin;
    this.geometry.dispose();
    this.quad.geometry.dispose();
    this.simulation.dispose();
    this.material.dispose();
    // Anything disposed is re-uploaded on next use, but positions are gone.
    this.needsSnap = true;
  }
}
