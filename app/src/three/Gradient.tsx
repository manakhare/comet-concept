import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { pointer, prefersReducedMotion } from '../lib/pointer'

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Full-screen quad drawn at the far plane: no camera maths, never culled.
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

// Two drifting colour blobs plus one that trails the cursor, with fine grain to avoid banding.
const fragment = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uCursor;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uAspect;
  varying vec2 vUv;

  float blob(vec2 p, vec2 c, float r) {
    float d = distance(p, c);
    return smoothstep(r, 0.0, d);
  }

  void main() {
    vec2 p = vUv;
    p.x *= uAspect;
    float t = uTime * 0.12;

    vec2 a = vec2(0.22 + 0.12 * sin(t * 1.3), 0.72 + 0.12 * cos(t * 1.1));
    vec2 b = vec2(0.82 + 0.10 * cos(t * 0.9), 0.24 + 0.14 * sin(t * 1.4));
    a.x *= uAspect;
    b.x *= uAspect;
    vec2 m = uMouse;
    m.x *= uAspect;

    vec3 col = uBase;
    col = mix(col, uA, blob(p, a, 0.85) * 0.9);
    col = mix(col, uB, blob(p, b, 0.75) * 0.8);
    col = mix(col, uCursor, pow(blob(p, m, 0.6), 1.4) * 0.85);

    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.025;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

type Palette = readonly [string, string, string, string]

/**
 * Cursor-reactive gradient that lives inside the same WebGL canvas as the shoe —
 * one extra draw call, no second canvas, no CSS filters. Colours ease towards
 * a new palette when it changes.
 */
export function Gradient({ palette, follow = 0.06 }: { palette: Palette; follow?: number }) {
  const size = useThree((s) => s.size)
  const target = useRef(palette.map((c) => new THREE.Color(c)))

  const uniforms = useMemo(
    () => ({
      uBase: { value: new THREE.Color(palette[0]) },
      uA: { value: new THREE.Color(palette[1]) },
      uB: { value: new THREE.Color(palette[2]) },
      uCursor: { value: new THREE.Color(palette[3]) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uTime: { value: 0 },
      uAspect: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    target.current = palette.map((c) => new THREE.Color(c))
  }, [palette])

  useEffect(() => {
    uniforms.uAspect.value = size.width / Math.max(size.height, 1)
  }, [size, uniforms])

  useFrame((state, dt) => {
    const k = 1 - Math.pow(1 - follow, dt * 60)
    // Map the window pointer into this canvas, so it works for split layouts too.
    const rect = state.gl.domElement.getBoundingClientRect()
    const u = (pointer.u * window.innerWidth - rect.left) / rect.width
    const v = (pointer.v * window.innerHeight - (window.innerHeight - rect.bottom)) / rect.height
    uniforms.uMouse.value.x += (u - uniforms.uMouse.value.x) * k
    uniforms.uMouse.value.y += (v - uniforms.uMouse.value.y) * k
    if (!prefersReducedMotion) uniforms.uTime.value += dt
    const [b, a, bb, c] = target.current
    uniforms.uBase.value.lerp(b, k)
    uniforms.uA.value.lerp(a, k)
    uniforms.uB.value.lerp(bb, k)
    uniforms.uCursor.value.lerp(c, k)
  })

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  )
}
