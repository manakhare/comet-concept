import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { MODEL_URL } from '../data/products'

export const SHOE_URL = MODEL_URL

type Prepared = { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial; scale: number }

const prepared = new WeakMap<object, Prepared>()

/**
 * Pull the single mesh out of a GLB and normalise it once per file: centred, length along X,
 * normals present, scaled so the shoe is 1 unit long. Different generators (Meshy, SAM 3, ...)
 * export with different axes, so this keeps every model interchangeable.
 */
function usePreparedShoe(url: string): Prepared {
  const gltf = useGLTF(url, false) // no Draco: its decoder would come from a third-party CDN
  return useMemo(() => {
    const hit = prepared.get(gltf)
    if (hit) return hit
    let mesh: THREE.Mesh | undefined
    gltf.scene.traverse((o) => {
      if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh
    })
    if (!mesh) throw new Error('Shoe model has no mesh')
    const geometry = mesh.geometry
    if (!geometry.attributes.normal) geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    let size = geometry.boundingBox!.getSize(new THREE.Vector3())
    if (size.z > size.x) {
      geometry.rotateY(Math.PI / 2)
      geometry.computeBoundingBox()
      size = geometry.boundingBox!.getSize(new THREE.Vector3())
    }
    const center = geometry.boundingBox!.getCenter(new THREE.Vector3())
    geometry.translate(-center.x, -center.y, -center.z)
    let material = mesh.material as THREE.MeshStandardMaterial
    if (!(material as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
      // Unlit exports: give them a standard material so they sit in the same lighting.
      material = new THREE.MeshStandardMaterial({ map: (material as unknown as THREE.MeshBasicMaterial).map, roughness: 0.8 })
    }
    material.side = THREE.FrontSide
    // Keeps fabric and mesh crisp on surfaces that curve away from the camera.
    for (const map of [material.map, material.normalMap, material.roughnessMap]) {
      if (map) map.anisotropy = 8
    }
    // glTF treats a material with no metalness map as solid metal; these shoes are fabric and rubber.
    if (!material.metalnessMap) {
      material.metalness = 0
      material.roughness = 0.8
    }
    const result = { geometry, material, scale: 1 / size.x }
    prepared.set(gltf, result)
    return result
  }, [gltf])
}

const materialCache = new Map<string, THREE.MeshStandardMaterial>()

/**
 * A recoloured copy of the base material. Hue/saturation are uniforms and all copies
 * share one shader program (same cache key), so six colourways cost one compile.
 */
function getVariantMaterial(base: THREE.MeshStandardMaterial, hue: number, sat: number) {
  const key = `${base.uuid}:${hue}:${sat}`
  let m = materialCache.get(key)
  if (m) return m
  m = base.clone()
  if (hue === 0 && sat === 1) {
    materialCache.set(key, m)
    return m
  }
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uHue = { value: hue / 360 }
    shader.uniforms.uSat = { value: sat }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uHue;
        uniform float uSat;
        // Explicit branches: the branchless one-liner miscompiles on some ANGLE/D3D drivers.
        vec3 rgb2hsv(vec3 c) {
          float mx = max(c.r, max(c.g, c.b));
          float mn = min(c.r, min(c.g, c.b));
          float d = mx - mn;
          float h = 0.0;
          if (d > 1e-5) {
            if (mx == c.r) h = mod((c.g - c.b) / d, 6.0);
            else if (mx == c.g) h = (c.b - c.r) / d + 2.0;
            else h = (c.r - c.g) / d + 4.0;
            h /= 6.0;
          }
          return vec3(h, mx > 0.0 ? d / mx : 0.0, mx);
        }
        vec3 hsv2rgb(vec3 c) {
          vec3 p = abs(fract(c.xxx + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0);
          return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Shift hue in (approximate) sRGB space so the degrees match a colour picker.
        vec3 hsv = rgb2hsv(pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2)));
        hsv.x = fract(hsv.x + uHue);
        // Saturated panels take the new colour; pale mesh and laces are muted towards cream/white
        // so they don't pick up a loud tint.
        hsv.y = clamp(hsv.y * mix(0.35, uSat, smoothstep(0.18, 0.45, hsv.y)), 0.0, 1.0);
        diffuseColor.rgb = pow(hsv2rgb(hsv), vec3(2.2));`,
      )
  }
  m.customProgramCacheKey = () => 'comet-hue'
  materialCache.set(key, m)
  return m
}

type ShoeProps = ThreeElements['group'] & { url?: string; hue?: number; sat?: number; size?: number; yaw?: number }

/** The shoe, `size` units long, centred on the origin. */
export function Shoe({ url = MODEL_URL, hue = 0, sat = 1, size = 1, yaw = 0, ...props }: ShoeProps) {
  const { geometry, material, scale } = usePreparedShoe(url)
  const variant = useMemo(() => getVariantMaterial(material, hue, sat), [material, hue, sat])
  return (
    <group {...props}>
      <mesh geometry={geometry} material={variant} scale={scale * size} rotation-y={yaw} />
    </group>
  )
}

export const preloadShoe = (url = MODEL_URL) => useGLTF.preload(url, false)
