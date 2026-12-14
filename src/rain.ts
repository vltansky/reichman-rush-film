import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { clock, wet, breeze } from './day.ts'
import { surface } from './assets.ts'

type Reflection = { mirror: Reflector; capture: (renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) => void }
const reflections = new WeakMap<T.Scene, Reflection>()

// Render both cameras at the same Three.js render depth. A nested render rebuilds light bindings
// for every lit material and updates the same animated skeletons twice.
export function renderView(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
  const reflection = reflections.get(scene)
  if (!reflection?.mirror.visible) return renderer.render(scene, camera)
  const { mirror, capture } = reflection
  const { shadowMap, xr } = renderer
  const { autoUpdate, needsUpdate } = shadowMap
  const update = scene.matrixWorldAutoUpdate
  const enabled = xr.enabled
  const target = renderer.getRenderTarget()
  if (update) scene.updateMatrixWorld()
  camera.updateMatrixWorld()
  scene.matrixWorldAutoUpdate = false
  // The first pass refreshes the sun's atlas for both views. Restore renderer ownership
  // before post-processing or visiting an indoor scene, including on a failed capture.
  shadowMap.autoUpdate = false
  shadowMap.needsUpdate = autoUpdate || needsUpdate
  try {
    capture(renderer, scene, camera)
    renderer.render(scene, camera)
  } finally {
    mirror.visible = true
    xr.enabled = enabled
    if (renderer.getRenderTarget() !== target) renderer.setRenderTarget(target)
    scene.matrixWorldAutoUpdate = update
    shadowMap.autoUpdate = autoUpdate
    shadowMap.needsUpdate = needsUpdate
  }
}

export function showers(scene: T.Scene, mask: T.Texture, hdr: boolean) {
  // Reflect only wet paving. The low-resolution offscreen pass shares the main shadow atlas.
  const mirror = new Reflector(new T.PlaneGeometry(320, 320), {
    textureWidth: 768,
    textureHeight: 480,
    multisample: 0,
    clipBias: 0.0002,
  })
  // Reflector uses a half-float target by default, even when the main camera renders directly.
  if (!hdr) mirror.getRenderTarget().texture.type = T.UnsignedByteType
  // Reflector consumes only the first three arguments of the mesh hook. Keep its camera and clip-plane math.
  reflections.set(scene, { mirror, capture: mirror.onBeforeRender.bind(mirror) as Reflection['capture'] })
  mirror.onBeforeRender = () => {}
  mirror.rotation.x = -Math.PI / 2
  mirror.position.y = 0.008
  const mat = mirror.material as T.ShaderMaterial
  mat.transparent = true
  mat.depthWrite = false
  Object.assign(mat.uniforms, {
    wet,
    clock,
    zone: { value: mask },
    stoneMap: { value: surface('rectangular_paving-nor_gl') },
    noiseMap: { value: surface('asphalt_02-Diffuse') },
  })
  mat.vertexShader = `uniform mat4 textureMatrix;
  varying vec4 reflected;varying vec2 tile;
  void main(){tile=uv;reflected=textureMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
  mat.fragmentShader = `uniform sampler2D zone,tDiffuse,stoneMap,noiseMap;
  uniform float wet,clock;varying vec4 reflected;varying vec2 tile;
  void main(){
    vec3 m=texture2D(zone,tile).rgb;
    if(m.g-m.r>.018) discard;
    float water=smoothstep(.045,.14,texture2D(noiseMap,tile*14.).r);
    vec2 normal=texture2D(stoneMap,tile*68.).xy-.5;
    vec2 sq=tile*1720.;
    float age=fract(clock*1.94+fract(sin(dot(floor(sq),vec2(13.3,87.2)))*281.42));
    vec2 local=fract(sq)-.5;float r=length(local)-age*.41;
    float ripple=exp(-abs(r)*67.)*(1.-age)*water;
    vec2 uv=reflected.xy/reflected.w+normal*(.049-.028*water)+ripple*.075*local;
    vec3 c=texture2D(tDiffuse,uv).rgb;
    gl_FragColor=vec4(c+vec3(.39,.47,.54)*ripple,wet*(.13+.34*water+ripple*.3));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
  mirror.visible = false
  mirror.renderOrder = -2
  scene.add(mirror)
  const pos = new Float32Array(2000 * 6)
  for (let i = 0; i < pos.length; i += 6) {
    const x = Math.random() * 26 - 13,
      y = Math.random() * 12,
      z = Math.random() * 26 - 13
    pos.set([x, y, z, x, y, z], i)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  const rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xc6dbf6, transparent: true, depthWrite: false }))
  rain.frustumCulled = false
  rain.material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { clock, breeze })
    s.vertexShader =
      'uniform float clock,breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    vec3 transformed=position;
    float speed=9.+2.*sin(position.x*35.);
    transformed.y=mod(position.y-clock*speed,12.)+float(gl_VertexID%2)*(.088+.048*sin(position.z*8.));
    transformed.x=mod(position.x+13.+clock,26.)-13.-transformed.y*.153*breeze;`,
      )
  }
  scene.add(rain)
  return (cam: T.Camera, reduced: boolean) => {
    mirror.visible = wet.value > 0.015
    rain.visible = mirror.visible && !reduced
    rain.material.opacity = 0.194 * wet.value
    rain.position.set(cam.position.x, 0, cam.position.z)
  }
}
export function sway(mat: T.MeshStandardMaterial, palm = false) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { breeze, clock })
    s.vertexShader =
      'uniform float breeze,clock;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   #ifdef USE_INSTANCING
   float phase=dot(instanceMatrix[3].xz,vec2(.36,.18));
   float swing=sin(phase-clock*2.5)+.29*sin(phase*2.1-clock*5.2+position.z*5.);
   transformed.x+=swing*breeze*${palm ? 'position.z*position.z*.052' : '(.022+position.y*.036)'};
   transformed.y+=swing*breeze*${palm ? 'position.z*.018' : '.009'};
   #endif`,
      )
  }
  mat.customProgramCacheKey = () => (palm ? 'wind-palm' : 'wind-canopy')
}
