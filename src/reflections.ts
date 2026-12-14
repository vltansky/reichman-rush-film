import * as T from 'three'

// The capture excludes dynamic actors so a reflection never freezes a pedestrian in place.
// During capture the materials sample an empty cube to avoid a framebuffer feedback loop.
export function courtyard(renderer: T.WebGLRenderer, scene: T.Scene, size: number) {
  const target = new T.WebGLCubeRenderTarget(size, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })
  const camera = new T.CubeCamera(0.3, 360, target)
  camera.position.set(0, 3.8, 7)
  // Sun and scenery are fixed across all six faces. Restore shadow updates before actors enter the scene.
  const { shadowMap } = renderer
  const { autoUpdate, needsUpdate } = shadowMap
  shadowMap.autoUpdate = false
  shadowMap.needsUpdate = true
  try {
    camera.update(renderer, scene)
    return target.texture
  } catch (error) {
    target.dispose()
    throw error
  } finally {
    shadowMap.autoUpdate = autoUpdate
    shadowMap.needsUpdate = needsUpdate
  }
}

export function windows(panes: T.MeshStandardMaterial[]) {
  const reflection = { value: null as T.CubeTexture | null }
  const late = { value: 0 }
  for (const [i, material] of panes.entries()) {
    material.metalness = 0.19
    material.roughness = 0.185
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { courtyard: reflection, late, variant: { value: i } })
      // The uniform is shared by every variant, even those first compiled during capture.
      shader.fragmentShader =
        'uniform samplerCube courtyard;uniform float late,variant;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
       vec3 viewDir=normalize(vViewPosition);
       vec3 r=inverseTransformDirection(reflect(-viewDir,normal),viewMatrix);
       vec2 uv=vMapUv;
       vec2 frame=min(uv,1.-uv);
       float pane=smoothstep(.008,.021,min(frame.x,frame.y));
       r.xz+=.005*sin(uv.x*6.28+variant);
       r.y+=.008*cos(uv.y*6.28-variant);
       vec3 reflected=textureCube(courtyard,r,2.35).rgb;
       float fresnel=pow(1.-abs(dot(viewDir,normal)),3.);
       vec2 room=(uv-.5)*.68+.5+r.xy*.21;
       float lights=step(.955,fract(room.y*5.))*step(.23,fract(room.x*2.))*step(fract(room.x*2.),.78)*step(.56,room.y);
       vec3 interior=outgoingLight*.65+vec3(1.,.75,.42)*lights*(.1+late*.4);
       vec3 reflection=reflected*mix(vec3(.48,.69,.79),vec3(.19,.13,.22),late);
       outgoingLight=mix(outgoingLight,mix(interior,reflection,.41+.47*fresnel),pane);
       #include <opaque_fragment>`,
        )
    }
  }
  return { reflection, late }
}
