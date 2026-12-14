import { PlaneGeometry } from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { buildings } from './src/campus.ts'
export function flagGlass(scene, width) {
  const [x, z, w, d] = buildings.find((b) => b[4] === 'Tiomkin Economics')
  // The game samples its central courtyard. This film pass reflects the moving
  // cloth in the glass where the real avenue meets the Psychology wing.
  const mirror = new Reflector(new PlaneGeometry(d, 10.24), {
    textureWidth: Math.min(2304, width),
    textureHeight: Math.round((Math.min(2304, width) * 27) / 64),
    multisample: 0,
    clipBias: 0.0001,
  })
  mirror.rotation.y = Math.PI / 2
  mirror.position.set(x + w / 2 + 0.118, 5.46, z)
  const mat = mirror.material
  mat.transparent = true
  mat.depthWrite = false
  mat.vertexShader = `
 uniform mat4 textureMatrix;
 varying vec4 reflection;
 varying vec2 p;
 void main(){
 p=uv;
 reflection=textureMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
  mat.fragmentShader = `
 uniform sampler2D tDiffuse;
 varying vec4 reflection;
 varying vec2 p;
 void main(){
 float y=p.y*10.24+.34;
 if(y>3.61&&y<4.17)discard;
 float pane=fract(p.x*26.);
 if(pane<.026||pane>.974)discard;
 vec2 uv=reflection.xy/reflection.w;
 uv.x+=.0017*sin(pane*5.+floor(p.x*26.));
 uv.y+=.0009*cos(p.y*11.+floor(p.x*26.));
 vec3 c=texture2D(tDiffuse,uv).rgb;
 vec3 tint=y>4.?vec3(.48,.7,.91):vec3(.81,.83,.78);
 gl_FragColor=vec4(c*tint+.026,y>4.?.49:.37);
 }`
  mirror.visible = false
  scene.add(mirror)
  return mirror
}
