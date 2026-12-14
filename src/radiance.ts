// The main pass supplies linear scene radiance and perspective depth. Keep this work at
// reduced resolution so a moving camera doesn't need temporal history or motion vectors.
export const projection = `
uniform float field,aspect;
vec3 eyeRay(vec2 uv){return vec3((uv-.5)*vec2(aspect,1.)*field,-1.);}
vec3 pos(vec2 uv){return eyeRay(uv)*distanceAt(uv);}
float noise(){return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));}
`

export const indirect = `
void main(){
  vec3 p=pos(v);
  float depth=-p.z;
  if(depth>40.){gl_FragColor=vec4(0.,0.,0.,depth);return;}
  // A one-sided derivative avoids constructing normals across a silhouette.
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec3 a=pos(v+dx)-p,b=p-pos(v-dx);
  vec3 c=pos(v+dy)-p,d=p-pos(v-dy);
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float phase=noise();
  vec2 dir=vec2(cos(phase*6.283),sin(phase*6.283));
  vec2 radius=vec2(1./aspect,1.)*min(.24,2.75/(depth*field));
  float occlusion=0.;
  vec3 flux=vec3(0.);
  for(int i=0;i<GI_TAPS;i++){
    float t=(float(i)+.5+phase*.45)/float(GI_TAPS);
    vec2 q=v+dir*radius*(.02+.98*t*t);
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))continue;
    vec3 delta=pos(q)-p;
    float r2=dot(delta,delta);
    if(r2>12.25)continue;
    float cosine=max(0.,dot(n,delta)*inversesqrt(r2+.0001)-.075);
    if(cosine==0.)continue;
    occlusion+=cosine/(1.+8.*r2);
    // Bound specular hot spots and attenuate very near taps that see the receiving surface itself.
    vec3 emitter=min(texture2D(lightMapHDR,q).rgb,vec3(1.85));
    flux+=emitter*cosine*smoothstep(.001,.025,r2)/(1.+.62*r2);
  }
  vec3 transport=(flux*3.1-vec3(occlusion)*1.75)/float(GI_TAPS);
  gl_FragColor=vec4(clamp(transport,vec3(-.56),vec3(.85))*(1.-smoothstep(23.,40.,depth)),depth);
}
`

export const gather = `
uniform sampler2D bounced;
uniform vec2 bouncePixel;
vec3 bounce(float depth){
  if(depth>=40.)return vec3(0.);
  vec3 flux=vec3(0.);
  float sum=.001;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec4 tap=texture2D(bounced,v+vec2(float(x),float(y))*bouncePixel);
    float delta=(tap.a-depth)/(.028+.014*depth);
    float weight=1./((1.+float(x*x+y*y))*(1.+delta*delta));
    flux+=tap.rgb*weight;
    sum+=weight;
  }
  return flux/sum;
}
`

export const volume = `
uniform highp sampler2DShadow sunDepth;
uniform mat4 viewToShadow;
uniform vec3 keyDirection;
uniform float interior,daylight;
float airLight(){
  if(daylight<=.001)return 0.;
  vec3 ray=normalize(eyeRay(v));
  float range=mix(34.,15.,interior);
  float travel=min(range,distanceAt(v)/-ray.z);
  float stride=travel/float(AIR_TAPS);
  // Integrate only to the first visible surface. A shaded camera can still see a beam
  // crossing the room, even with the sun completely outside the viewport.
  vec3 stepUV=(viewToShadow*vec4(ray*stride,0.)).xyz;
  vec3 probe=viewToShadow[3].xyz+stepUV*noise();
  float sum=0.;
  for(int i=0;i<AIR_TAPS;i++){
    vec3 edge=min(probe,1.-probe);
    float inside=smoothstep(0.,.04,min(min(edge.x,edge.y),edge.z));
    sum+=texture(sunDepth,probe)*inside;
    probe+=stepUV;
  }
  float forward=max(0.,dot(ray,keyDirection));
  float phase=mix(.00042+.0045*pow(forward,8.)+.022*pow(forward,90.),.006+.044*pow(forward,6.),interior);
  return daylight*sum*stride*phase;
}
`
