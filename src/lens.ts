import { renderView } from './rain.ts'
import * as T from 'three'
import { indirect, projection, volume, gather } from './radiance.ts'

// Screen-space effects use the resolved linear scene. Apply the display transform once, at the very end.
export const scan = { value: 2 }
const vertexShader = `
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const shared = `
varying vec2 v;
uniform sampler2D lightMapHDR,zBuffer;
uniform vec2 pixel;
uniform vec3 sun;
uniform float late;
uniform vec2 clipRange;
float distanceAt(vec2 p){
  float z=texture2D(zBuffer,p).x;
  return clipRange.x*clipRange.y/(clipRange.y-z*(clipRange.y-clipRange.x));
}
`
const scatter =
  shared +
  projection +
  volume +
  `
void main(){
  vec3 glow=vec3(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec3 c=texture2D(lightMapHDR,v+vec2(float(x),float(y))*pixel*1.45).rgb;
    float l=max(max(c.r,c.g),c.b);
    glow+=min(c,vec3(7.))*smoothstep(.77,2.,l);
  }
  gl_FragColor=vec4(glow/9.,airLight());
}
`
const blur = `
varying vec2 v;
uniform sampler2D src;
uniform vec2 axis;
void main(){
 vec4 c=texture2D(src,v)*.227027;
 c+=(texture2D(src,v+axis*1.384615)+texture2D(src,v-axis*1.384615))*.316216;
 c+=(texture2D(src,v+axis*3.230769)+texture2D(src,v-axis*3.230769))*.070270;
 gl_FragColor=c;
}
`
const finish =
  shared +
  projection +
  gather +
  `
uniform sampler2D mist;
uniform float focus;
uniform float fidelity;
uniform float interior, scan;
void main(){
 vec3 c=texture2D(lightMapHDR,v).rgb;
 vec3 center=pos(v);
 vec3 light=vec3(0.);
 if(fidelity>.5) light=bounce(-center.z);
 if(-center.z<6. && focus>0.)light*=.44;
 vec3 nearColor=.25*(texture2D(lightMapHDR,v+vec2(pixel.x,0.)).rgb+texture2D(lightMapHDR,v-vec2(pixel.x,0.)).rgb+
 texture2D(lightMapHDR,v+vec2(0.,pixel.y)).rgb+texture2D(lightMapHDR,v-vec2(0.,pixel.y)).rgb);
 // Keep detail on cloth and paving, but avoid sharpening high-contrast edges on leaves and hair.
 float edge=length(c-nearColor)/(.13+length(c));
 c+=clamp((c-nearColor)*mix(.29,-.19,smoothstep(.14,.61,edge)),-c*.17,c*.19);
 if(focus>0.){
   // A depth-aware aperture avoids pulling defocused background over the subject's outline.
   float depth=-center.z;
   float radius=min(16.,max(0.,abs(1.-focus/depth)-.061)*.0046/(pixel.y*field));
   if(radius>.6){
    vec3 sum=c;
    float total=1.;
    vec2 dir=vec2(1.,0.);
    for(int i=0;i<32;i++){
     vec2 tap=v+pixel*dir*radius*sqrt((float(i)+.5)/32.);
     float tapZ=distanceAt(tap);
     float weight=smoothstep(.035,.16,abs(1.-focus/tapZ));
     sum+=texture2D(lightMapHDR,tap).rgb*weight;
     total+=weight;
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    }
    c=sum/total;
    light*=1.-smoothstep(0.,4.,radius);
   }
 }
 c+=c*min(light,vec3(0.))+min(vec3(.64),sqrt(max(c,vec3(0.))))*max(light,vec3(0.));
 vec4 haze=texture2D(mist,v);
 vec2 toSun=(sun.xy-v)*vec2(aspect,1.);
 float d=length(toSun);
 float disc=0.;
 if(sun.z>0. && d<.19){
   vec2 delta=vec2(3.)*pixel;
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)
     disc+=step(.999997,texture2D(zBuffer,sun.xy+vec2(float(i),float(j))*delta).r);
   float a=atan(toSun.y,toSun.x);
   float rays=pow(abs(cos(6.*a)),34.)*exp(-d*16.);
   disc*=sun.z*(.29*rays+1.2*exp(-d*41.))*(1.-smoothstep(.12,.19,d))/9.;
 }
 c+=haze.rgb*mix(.123,.19,late)+vec3(1.,.634,.308)*(haze.a+disc);
 float lum=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(lum),c,1.08);
 c*=mix(vec3(.92,1.027,1.115),vec3(1.07,1.,.91),smoothstep(.045,.66,lum));
 vec2 screen=v-.5;
 c*=1.-mix(.54,.76,interior)*dot(screen,screen);
 // Gentle cool fill in the toe keeps silhouettes legible against a low sun.
 c+=vec3(.004,.006,.011)*(1.-smoothstep(.01,.125,lum));
 c*=mix(1.0,1.17,late);
 gl_FragColor=vec4(max(c,vec3(0.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
 gl_FragColor.rgb=gl_FragColor.rgb*.992+.006+grain*.007;
 // Derive contours in camera space so the study stays registered as the view tilts.
 if(scan<1.1){
   vec2 d=vec2(.00071,0.);
   float e=max(abs(distanceAt(v+d)-distanceAt(v-d)),abs(distanceAt(v+d.yx)-distanceAt(v-d.yx)));
   float edge=smoothstep(.001,.015,e/distanceAt(v));
   vec2 grid=abs(fract(v*vec2(32.,13.5))-.5);
   vec3 plan=vec3(.024,.063,.102)+.23*gl_FragColor.rgb+vec3(.39,.84,.68)*edge+.065*smoothstep(.483,.5,max(grid.x,grid.y));
   gl_FragColor.rgb=mix(gl_FragColor.rgb,plan,smoothstep(scan-.035,scan+.035,v.x));
   gl_FragColor.rgb+=vec3(.49,.96,.58)*exp(-240.*abs(v.x-scan));
 }
}
`

export function lens(renderer: T.WebGLRenderer, phone = false) {
  const gl = renderer.getContext() as WebGL2RenderingContext
  let firstFrame = true
  function draw(scene: T.Scene, camera: T.PerspectiveCamera) {
    renderView(renderer, scene, camera)
    if (firstFrame) {
      renderer.info.programs?.forEach((program) => program.getUniforms())
      firstFrame = false
    }
  }
  // Limited mobile drivers can draw directly without requiring renderable half floats.
  if (!renderer.extensions.has('EXT_color_buffer_float')) return draw
  const supported = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) as Int32Array
  const samples = !phone && (supported[0] ?? 0) >= 4 ? 4 : 0
  const target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1), type: T.HalfFloatType, samples })
  const a = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false })
  const b = a.clone()
  const gi = a.clone()
  gi.texture.magFilter = gi.texture.minFilter = T.NearestFilter
  const pixel = new T.Vector2(),
    sun = new T.Vector3(),
    size = new T.Vector2()
  const uniforms = {
    scan,
    lightMapHDR: { value: target.texture },
    zBuffer: { value: target.depthTexture },
    sunDepth: { value: null as T.DepthTexture | null },
    viewToShadow: { value: new T.Matrix4() },
    keyDirection: { value: new T.Vector3() },
    daylight: { value: 0 },
    interior: { value: 0 },
    bounced: { value: gi.texture },
    bouncePixel: { value: new T.Vector2() },
    mist: { value: a.texture },
    pixel: { value: pixel },
    sun: { value: sun },
    aspect: { value: 1 },
    field: { value: 1 },
    late: { value: 0 },
    focus: { value: 0 },
    fidelity: { value: 1 },
    clipRange: { value: new T.Vector2() },
  }
  const material = (fragmentShader: string, more = {}) =>
    new T.ShaderMaterial({
      defines: { AIR_TAPS: phone ? 16 : 40, GI_TAPS: phone ? 12 : 22 },
      vertexShader,
      fragmentShader,
      uniforms: { ...uniforms, ...more },
      depthTest: false,
      depthWrite: false,
    })
  const transfer = material(shared + projection + indirect),
    extract = material(scatter),
    final = material(finish)
  const x = new T.Vector2(),
    y = new T.Vector2()
  const across = material(blur, { axis: { value: x }, src: { value: a.texture } })
  const down = material(blur, { axis: { value: y }, src: { value: b.texture } })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), final)
  quad.frustumCulled = false
  const fixed = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  function pass(shader: T.ShaderMaterial, dest: T.WebGLRenderTarget | null) {
    quad.material = shader
    renderer.setRenderTarget(dest)
    renderer.render(quad, fixed)
  }
  const dir = new T.Vector3(),
    sunDirection = new T.Vector3()
  return (scene: T.Scene, cam: T.PerspectiveCamera, key: T.DirectionalLight, night: number, focus = 0, inside = false) => {
    uniforms.clipRange.value.set(cam.near, cam.far)
    uniforms.interior.value = +inside
    uniforms.daylight.value = T.MathUtils.smoothstep(key.intensity, 0.35, 7.6)
    sunDirection.subVectors(key.position, key.target.position).normalize()
    renderer.getDrawingBufferSize(size)
    const w = size.x,
      h = size.y
    target.setSize(w, h)
    const scale = phone ? 3 : 2
    gi.setSize(Math.ceil(w / scale), Math.ceil(h / scale))
    uniforms.bouncePixel.value.set(1 / gi.width, 1 / gi.height)
    a.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    b.setSize(a.width, a.height)
    pixel.set(1 / w, 1 / h)
    x.set(1.05 / a.width, 0)
    y.set(0, 1.05 / a.height)
    uniforms.focus.value = focus
    uniforms.field.value = 2 * Math.tan((cam.fov * Math.PI) / 360)
    uniforms.aspect.value = cam.aspect
    uniforms.late.value = night
    uniforms.fidelity.value = renderer.getPixelRatio() >= 0.8 || focus > 0 ? 1 : 0
    renderer.setRenderTarget(target)
    draw(scene, cam)
    // The shadow pass updates these during render, including on the first frame after a room switch.
    uniforms.sunDepth.value = key.shadow.map!.depthTexture
    uniforms.viewToShadow.value.multiplyMatrices(key.shadow.matrix, cam.matrixWorld)
    uniforms.keyDirection.value.copy(sunDirection).transformDirection(cam.matrixWorldInverse)
    cam.getWorldDirection(dir)
    sun.copy(cam.position).addScaledVector(sunDirection, 200).project(cam)
    const inView = 1 - T.MathUtils.smoothstep(Math.max(Math.abs(sun.x), Math.abs(sun.y)), 0.97, 1.24)
    sun.set(
      sun.x * 0.5 + 0.5,
      sun.y * 0.5 + 0.5,
      !inside && dir.dot(sunDirection) > 0.2 ? inView * uniforms.daylight.value : 0,
    )
    if (uniforms.fidelity.value) pass(transfer, gi)
    pass(extract, a)
    pass(across, b)
    pass(down, a)
    pass(final, null)
  }
}
