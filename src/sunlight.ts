import { clock, wet } from './day.ts'
import * as T from 'three'
import { surface } from './assets.ts'

const sunDirection = new T.Vector3(-0.19, 0.172, -1).normalize()
export function atmosphere(scene: T.Scene, renderer: T.WebGLRenderer, phone = false) {
  const day = surface('kloofendal_48d_partly_cloudy_puresky'),
    evening = surface('rosendal_park_sunset_puresky')
  // Three filters an environment into a half-float atlas, even for a JPEG input.
  // Direct rendering keeps the sky and hemisphere light without that allocation.
  if (renderer.extensions.has('EXT_color_buffer_float')) {
    const reflection = day.clone()
    reflection.mapping = T.EquirectangularReflectionMapping
    scene.environment = reflection
  }
  scene.fog = new T.FogExp2(0xe8cfaf, 0.00625)
  const sun = new T.DirectionalLight(0xffca8d, 3.18),
    ambient = new T.HemisphereLight(0xc2dcff, 0xb68d78, 1.04)
  sun.castShadow = true
  const span = phone ? 20 : 35
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.4, far: 265 })
  const size = phone ? 1536 : 3072
  sun.shadow.mapSize.set(size, size)
  sun.shadow.normalBias = 0.031
  sun.shadow.bias = -0.00011
  sun.shadow.radius = 2.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  scene.add(sun, sun.target, ambient)
  const sky = new T.Mesh(
    new T.SphereGeometry(440, 48, 26),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        clock,
        wet,
        solar: { value: sunDirection },
        midnight: { value: 0 },
        night: { value: 0 },
        atmosphere: { value: day },
        dusk: { value: evening },
      },
      vertexShader:
        'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform vec3 solar;uniform float midnight,night,clock,wet;uniform sampler2D atmosphere,dusk;
 void main(){
   vec3 p=normalize(v);
   float u=atan(p.z,p.x)*.159155+.5;
   float h=asin(max(0.,p.y))*.31831;
   vec3 blue=texture2D(atmosphere,vec2(fract(u+.06+clock*.00065),.5+h)).rgb;
   vec3 pink=texture2D(dusk,vec2(fract(u+.442+clock*.00038),.5+h)).rgb;
   float radius=distance(p,solar);
   vec3 clear=blue*vec3(.54,1.04,1.22)+vec3(1.,.515,.18)*(2.7*exp(-radius*8.)+.66*exp(-h*23.));
   clear+=vec3(19.,10.,4.)*(1.-smoothstep(.016,.018,radius))+vec3(.9,.38,.1)*exp(-radius*34.);
   vec3 late=vec3(.006,.012,.046)+pink*vec3(1.52,.44,.295)*.44+blue*.035;
   vec3 stars=floor(p*410.);
   float s=fract(sin(dot(stars,vec3(15.17,89.31,59.74)))*45131.);
   float moon=distance(p,normalize(vec3(.29,.26,-1.)));
   vec3 sky=mix(mix(clear,late,night),vec3(.009,.019,.068)+blue*.033+vec3(.032,.038,.09)*exp(-h*22.)+
   smoothstep(.9991,1.,s)*smoothstep(.035,.11,p.y)*.9+vec3(.74,.89,1.)*(1.-smoothstep(.018,.019,moon)+.13*exp(-moon*14.)),midnight);
   gl_FragColor=vec4(mix(sky,(vec3(.38,.49,.65)*(.4+blue.r))*(1.-night*.86),wet*.84),1.);
   #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  const update = (cam: T.Camera, n: number, dark = 0, dawn = 0, noon = 0) => {
    const rain = wet.value
    sky.material.uniforms.midnight.value = dark
    sunDirection.set(-0.19 + 0.34 * n + 0.44 * dawn, 0.172 - 0.124 * n + 0.8 * noon, -1).normalize()
    sky.position.copy(cam.position)
    sky.material.uniforms.night.value = n
    // A localized shadow camera resolves small moving features without a campus-sized depth map.
    const x = Math.round(cam.position.x / 2) * 2,
      z = Math.round(cam.position.z / 2) * 2
    sun.target.position.set(x, 0, z)
    sun.position.copy(sun.target.position).addScaledVector(sunDirection, 128)
    sun.intensity = (8.4 - 8.15 * n) * (1 - 0.91 * rain)
    sun.color
      .set(0xffca8d)
      .lerp(new T.Color(0xff9781), Math.max(dawn, n))
      .lerp(new T.Color(0xfff3de), noon)
      .lerp(new T.Color(0x849dff), dark)
    ambient.intensity = 0.79 - 0.35 * dark + 0.56 * rain * (1 - n)
    ambient.color.set(0xc2dcff).lerp(new T.Color(0x939edc), n)
    ambient.groundColor.set(0xe9b98d).lerp(new T.Color(0x896888), n)
    scene.fog!.color.set(0xdeba98).lerp(new T.Color(0x644173), n)
    scene.fog!.color.lerp(new T.Color(0x15244c), dark).lerp(new T.Color(0xa7bed0).lerp(new T.Color(0x25395a), n), rain)
    ;(scene.fog as T.FogExp2).density = 0.0049 + 0.012 * rain
    scene.environmentIntensity = 0.32 - 0.15 * n - 0.08 * dark
  }
  return { update, sun }
}

// Three caches the last vertex layout on each depth material. Separate the opaque layouts
// once, leaving cutouts, displaced surfaces and custom shadows under Three's own handling.
export function prepareShadows(scene: T.Scene) {
  const solid = new T.MeshDepthMaterial()
  const colored = new T.MeshDepthMaterial()
  const skin = new T.MeshDepthMaterial()
  scene.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh) || !mesh.castShadow || mesh.customDepthMaterial) return
    const mat = mesh.material
    if (Array.isArray(mat) || mat.alphaTest || mat.alphaToCoverage || mat.displacementMap || mat.clipShadows) return
    if (mesh instanceof T.InstancedMesh) mesh.customDepthMaterial = mesh.instanceColor ? colored : solid
    else if (mesh instanceof T.SkinnedMesh) mesh.customDepthMaterial = skin
  })
}
