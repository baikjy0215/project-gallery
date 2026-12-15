import * as T from 'three'

const vertexShader = `
  uniform float t;
  varying vec2 st;
  varying float swell;
  void main(){
    st=uv;
    vec3 pos=position;
    float d=max(0.,.665-uv.y);
    swell=sin(uv.y*58.+sin(uv.x*14.+t)*.8+t*2.)
      +.56*sin(uv.x*34.+uv.y*103.+1.5*t)
      +.26*sin(uv.x*58.-uv.y*121.-t*2.2);
    pos.y+=swell*.026*d*smoothstep(0.,.06,uv.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`

const fragmentShader = `
  uniform sampler2D sky;
  uniform float t;
  uniform float joy;
  varying vec2 st;
  varying float swell;
  float hash(vec2 p) {
    vec3 p3 = fract(p.xyx * .1031);
    p3 += dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
       mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
  }
  void main(){
    vec2 uv=st;
    vec3 bg=texture2D(sky,vec2(uv.x,.274+(uv.y-.685)*1.55)).rgb;
    bg+=joy*vec3(.055,.018,-.046);
    float depth=.685-uv.y;
    if(depth<0.) {gl_FragColor=vec4(bg,1.);return;}
    float x=uv.x;
    // Compress the ripples towards the horizon.
    vec2 q=vec2(x*8.,-log(depth+.085)*16.);
    float n=noise(q*vec2(1.6,1.)+vec2(-.38,.94)*t);
    float m=noise(q*vec2(5.,3.2)+vec2(.9,1.7)*t+2.*n);
    float r=noise(q*vec2(11.,6.)+vec2(.75,2.)*t+3.*m);
    float h=.44*n+.36*m+.20*r+.068*swell;
    vec3 deep=mix(vec3(.035,.21,.41),vec3(.015,.56,.66),smoothstep(.04,.46,depth));
    vec3 water=mix(deep,vec3(.33,.90,.83),smoothstep(.25,.87,h));
    water+=vec3(.11,.16,.13)*smoothstep(.68,.76,h);
    // Sun path, broken into moving highlights.
    float path=abs(x-.718+(n-.5)*depth*.42);
    float glow=exp(-path*5./(.24+depth*2.));
    float glint=smoothstep(.72,.865,.35*n+.35*m+.30*r+glow*.15);
    water=mix(water,vec3(1.,.61,.24),min(.95,glow*(.46+m*.65)));
    water+=glint*vec3(1.,.83,.59)*(.55+glow*.92);
    water+=vec3(.45,.18,.06)*exp(-path*27.)*(1.+joy);
    // Shallow diagonal beach, froth and a slower receding wet band.
    float beach=.19-.385*x+.026*sin(12.*x+t*.7)+.035*sin(1.6*t+x*7.);
    float shore=uv.y-beach+.033*(m-.5)+.01*swell;
    float grain=hash(floor(uv*vec2(950.,700.)));
    vec3 sand=mix(vec3(.99,.78,.54),vec3(.72,.44,.28),smoothstep(-.09,.01,shore));
    sand+=.09*(grain-.5)+.04*n;
    water=mix(sand,water,smoothstep(-.005,.13,shore));
    float edge=abs(shore+.006);
    float foam=1.-smoothstep(.003,.019+max(0.,m-.48)*.09,edge);
    foam+=smoothstep(.71,.84,m*.6+r*.4)*exp(-edge*13.)*1.7;
    water=mix(water,vec3(1.,.99,.92),clamp(foam,0.,1.));
    float rocks=.025+.102*(1.-smoothstep(0.,.36,x));
    vec3 col=mix(bg,water,smoothstep(rocks-.022,rocks+.066,depth));
    gl_FragColor=vec4(col,1.);
  }`

function boatModel() {
  const boat = new T.Group()
  function piece(points: number[][], color: string, z: number, depth = 0.025) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
    const geometry = new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.008,
      bevelSize: 0.004,
      bevelSegments: 2,
    })
    const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.88 }))
    mesh.position.z = z
    boat.add(mesh)
  }
  piece(
    [
      [-0.48, 0.13],
      [0.46, 0.12],
      [0.34, 0.005],
      [-0.33, 0],
    ],
    '#844323',
    0,
    0.11,
  )
  piece(
    [
      [-0.5, 0.16],
      [0.47, 0.15],
      [0.46, 0.113],
      [-0.47, 0.105],
    ],
    '#efab56',
    0.12,
  )
  piece(
    [
      [-0.01, 0.14],
      [0.005, 1.19],
      [0.025, 1.19],
      [0.02, 0.14],
    ],
    '#835238',
    0.05,
  )
  piece(
    [
      [0.01, 1.17],
      [-0.18, 1.12],
      [0.01, 1.07],
    ],
    '#ff5b22',
    0.045,
  )
  // Billowed canvas with a raised seam along the trailing edge.
  for (const sign of [-1, 1]) {
    const sail = new T.PlaneGeometry(1, 1, 16, 18)
    const pos = sail.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + 0.5,
        v = pos.getY(i) + 0.5
      pos.setXYZ(
        i,
        sign * (0.04 + u * (1 - v) * (sign > 0 ? 0.37 : 0.46)),
        0.22 + v * (sign > 0 ? 0.71 : 0.85) + u * 0.036 * (1 - v),
        0.07 + Math.sin(u * Math.PI) * (1 - v) * 0.16,
      )
    }
    sail.computeVertexNormals()
    boat.add(
      new T.Mesh(
        sail,
        new T.MeshStandardMaterial({ side: T.DoubleSide, color: sign > 0 ? '#ffe4aa' : '#fff9df' }),
      ),
    )
  }
  return boat
}

export async function cove() {
  const sky = await new T.TextureLoader().loadAsync(import.meta.env.BASE_URL + 'cove.webp')
  const scene = new T.Scene()
  const offset = new T.Vector2()
  const velocity = new T.Vector2()
  let lastTime = 0
  const uniforms = {
    sky: { value: sky },
    t: { value: 0 },
    joy: { value: 0 },
  }
  const mat = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms })
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2, 150, 128), mat))
  const boat = boatModel()
  const sun = new T.DirectionalLight(0xffe8bf, 2.8)
  sun.position.set(-3, 4, 2)
  scene.add(boat, sun, new T.HemisphereLight(0xfff6e7, 0xffbf90, 1.7))
  return {
    scene,
    update(t: number, aspect: number, active: boolean, _pointer: T.Vector3, target: T.Vector3) {
      uniforms.t.value = t
      uniforms.joy.value += 0.08 * (Number(active) - uniforms.joy.value)
      // Keep the hull and mast on the same slow swell, with a smaller cross wave.
      const swell = 1.16 * t + 0.18 * Math.sin(0.29 * t)
      const crossWave = 1.83 * t + 0.6
      const x = 0.79 + 0.016 * Math.sin(0.24 * t) + 0.003 * Math.cos(swell)
      const y = 0.155 + 0.011 * Math.sin(swell) + 0.0025 * Math.sin(crossWave)

      // Repel from the sail's current centre. The mooring pulls the boat back
      // when the pointer moves away. Small substeps keep the spring stable.
      const elapsed = Math.min(t - lastTime, 0.08)
      lastTime = t
      const steps = Math.ceil(elapsed * 120)
      for (let i = 0; i < steps; i++) {
        const dt = elapsed / steps
        const dx = x + offset.x - target.x
        const dy = (y + offset.y - target.y) / aspect + 0.084
        const distance = Math.hypot(dx, dy)
        // A broad, soft centre avoids a hard reversal as the cursor crosses the mast.
        const force = target.z * 3.4 * (1 - T.MathUtils.smoothstep(distance, 0.04, 0.31))
        const push = force / Math.hypot(distance, 0.075)
        const damping = Math.exp(-6.7 * dt)
        velocity.x = (velocity.x + (dx * push - 12.25 * offset.x) * dt) * damping
        velocity.y = (velocity.y + (dy * push * aspect - 12.25 * offset.y) * dt) * damping
        offset.addScaledVector(velocity, dt)
      }
      // Soft limits keep the hull clear of the invite, horizon and frame.
      const drift = offset.x < 0 ? (aspect < 1.25 ? 0.036 : 0.092) : 0.078
      boat.position.set(
        x + drift * Math.tanh(offset.x / drift),
        y + 0.15 * Math.tanh(offset.y / 0.15),
        0.3,
      )
      boat.scale.set(0.19, 0.19 * aspect, 0.19)
      boat.rotation.set(
        0.08 + 0.013 * Math.sin(crossWave - 0.4),
        0.18 + 0.10 * Math.sin(t * 0.27),
        0.031 * Math.cos(swell - 0.32) - 0.042 - 0.04 * velocity.x,
      )
      return '' as const
    },
  }
}
