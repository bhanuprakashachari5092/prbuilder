import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { MotionValue } from 'motion/react'

export interface HeroSceneProps {
  /** Hero scroll progress, 0 to 1. Drives the orbit of the resume and portfolio. */
  progress: MotionValue<number>
  resumeSrc: string
  portfolioSrc: string
  /** 'side' leaves the left half clear for the headline, 'center' fills its own block. */
  layout: 'side' | 'center'
  onReady: () => void
  onFail: () => void
  onSelect: (target: 'resume' | 'portfolio') => void
}

const BLUE = '#2563eb'
const CYAN = '#5ad1ff'
const CORAL = '#ff7a66'
const NAVY = '#14214f'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 4)

/** Extruded outline, centred on its own origin. */
function extrude(points: [number, number][], depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 3,
  })
  geometry.center()
  return geometry
}

/**
 * Real-time WebGL hero: a resume sheet and a portfolio window that trade places
 * as the page scrolls, with career objects orbiting them.
 */
const HeroScene: React.FC<HeroSceneProps> = (props) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const propsRef = useRef(props)
  const { layout, resumeSrc, portfolioSrc } = props

  useEffect(() => {
    propsRef.current = props
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      propsRef.current.onFail()
      return
    }

    const compact = layout === 'center'
    let ratio = Math.min(window.devicePixelRatio, 1.5)
    renderer.setPixelRatio(ratio)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.domElement.style.display = 'block'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60)
    camera.position.z = 13

    const pmrem = new THREE.PMREMGenerator(renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = environment.texture
    scene.environmentIntensity = 0.75

    const key = new THREE.DirectionalLight('#ffffff', 2)
    key.position.set(-4, 6, 8)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.radius = 6
    key.shadow.bias = -0.0008
    key.shadow.normalBias = 0.03
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 })
    scene.add(key)

    const world = new THREE.Group()
    scene.add(world)

    const glossy = (color: string) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.24 })
    const blue = glossy(BLUE)
    const cyan = glossy(CYAN)
    const coral = glossy(CORAL)
    const navy = glossy(NAVY)
    const white = glossy('#ffffff')

    const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material) => {
      const mesh = new THREE.Mesh(geometry, material)
      mesh.castShadow = true
      parent.add(mesh)
      return mesh
    }

    // --- Resume sheet and portfolio window ---------------------------------
    const loader = new THREE.TextureLoader()
    const card = (src: string, w: number, h: number, d: number, frame: THREE.Material, inset: number) => {
      const group = new THREE.Group()
      const body = add(group, new RoundedBoxGeometry(w, h, d, 5, Math.min(0.1, d / 2)), frame)
      body.receiveShadow = true
      const map = loader.load(src, () => {
        loaded += 1
      }, undefined, () => propsRef.current.onFail())
      map.colorSpace = THREE.SRGBColorSpace
      map.anisotropy = 4
      // Mostly self-lit so the page stays readable, while still catching shadows.
      const face = new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: '#ffffff',
        emissiveIntensity: 0.62,
        color: '#8c8c8c',
        roughness: 1,
        envMapIntensity: 0.25,
      })
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w - inset, h - inset), face)
      front.position.z = d / 2 + 0.004
      front.receiveShadow = true
      const back = front.clone()
      back.rotation.y = Math.PI
      back.position.z = -front.position.z
      group.add(front, back)
      world.add(group)
      return group
    }
    let loaded = 0
    const resume = card(resumeSrc, 2.6, 3.6, 0.1, white, 0.1)
    const portfolio = card(portfolioSrc, 4.3, 3.21, 0.16, navy, 0.12)
    resume.userData.target = 'resume'
    portfolio.userData.target = 'portfolio'

    // --- Orbiting objects ---------------------------------------------------
    const orbiters: { object: THREE.Group; angle: number; radius: number; y: number; spin: number }[] = []
    const orbit = (angle: number, radius: number, y: number, spin: number) => {
      const object = new THREE.Group()
      world.add(object)
      orbiters.push({ object, angle, radius, y, spin })
      return object
    }

    // Globe: the published site
    const globe = orbit(0.5, 3.5, 1.75, 0.5)
    add(globe, new THREE.SphereGeometry(0.44, 40, 28), blue)
    for (let i = 0; i < 3; i++) {
      add(globe, new THREE.TorusGeometry(0.452, 0.014, 8, 56), cyan).rotation.y = (i * Math.PI) / 3
    }
    for (const y of [-0.2, 0, 0.2]) {
      const ring = add(globe, new THREE.TorusGeometry(Math.sqrt(0.452 ** 2 - y * y), 0.014, 8, 56), cyan)
      ring.rotation.x = Math.PI / 2
      ring.position.y = y
    }

    // Approval badge
    const badge = orbit(2.5, 3.3, 1.95, 0)
    add(badge, new THREE.CylinderGeometry(0.42, 0.42, 0.14, 48), coral).rotation.x = Math.PI / 2
    const tick = add(
      badge,
      extrude([[-0.22, 0.01], [-0.14, 0.09], [-0.05, 0], [0.15, 0.2], [0.23, 0.12], [-0.05, -0.16]], 0.05),
      white,
    )
    tick.position.z = 0.1

    // Code brackets: </>
    const code = orbit(4.1, 3.2, -1.75, 0)
    const chevron: [number, number][] = [[0.12, 0.3], [0.22, 0.2], [0.02, 0], [0.22, -0.2], [0.12, -0.3], [-0.18, 0]]
    add(code, extrude(chevron, 0.1), cyan).position.x = -0.42
    const right = add(code, extrude(chevron, 0.1), cyan)
    right.position.x = 0.42
    right.rotation.z = Math.PI
    const slash = add(code, new RoundedBoxGeometry(0.11, 0.74, 0.15, 3, 0.04), blue)
    slash.rotation.z = -0.32

    // Pencil: editing
    const pencil = orbit(5.5, 3.4, -1.5, 0.25)
    const barrel = new THREE.Group()
    barrel.rotation.z = -0.7
    pencil.add(barrel)
    add(barrel, new THREE.CylinderGeometry(0.12, 0.12, 1, 6), coral)
    add(barrel, new THREE.CylinderGeometry(0.125, 0.125, 0.14, 24), white).position.y = 0.55
    add(barrel, new THREE.CylinderGeometry(0.11, 0.11, 0.12, 24), navy).position.y = 0.67
    const tip = add(barrel, new THREE.ConeGeometry(0.12, 0.28, 6), white)
    tip.rotation.x = Math.PI
    tip.position.y = -0.64

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.012, 8, 160),
      new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.28 }),
    )
    halo.rotation.set(Math.PI / 2 - 0.22, 0, 0)
    world.add(halo)

    // --- Layout -------------------------------------------------------------
    let baseX = 0
    let baseScale = 1
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host
      if (!w || !h) return
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
      const viewW = viewH * camera.aspect
      baseX = compact ? 0 : viewW * 0.235
      baseScale = Math.min((viewW * (compact ? 1 : 0.5)) / 8, (viewH * 0.94) / 5.6, 1.15)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    resize()

    // --- Interaction --------------------------------------------------------
    const pointer = new THREE.Vector2()
    const eased = new THREE.Vector2()
    const raycaster = new THREE.Raycaster()
    const pick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((event.clientX - rect.left) / rect.width) * 2 - 1,
          -((event.clientY - rect.top) / rect.height) * 2 + 1,
        ),
        camera,
      )
      const hit = raycaster.intersectObjects([resume, portfolio], true)[0]
      return hit?.object.parent?.userData.target as 'resume' | 'portfolio' | undefined
    }
    let hovered: string | undefined
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1)
    }
    const onHover = (event: PointerEvent) => {
      hovered = pick(event)
      renderer.domElement.style.cursor = hovered ? 'pointer' : ''
    }
    const onLeave = () => {
      hovered = undefined
    }
    const onClick = (event: MouseEvent) => {
      const target = pick(event)
      if (target) propsRef.current.onSelect(target)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    renderer.domElement.addEventListener('pointermove', onHover)
    renderer.domElement.addEventListener('pointerleave', onLeave)
    renderer.domElement.addEventListener('click', onClick)

    // --- Frame loop: runs only while the hero is on screen --------------------
    let elapsed = 0
    let last = 0
    let ready = false
    let turn = 0
    const lift = { resume: 0, portfolio: 0 }

    // Lowers the resolution on slower machines. If that does not help, the frame rate is
    // capped by the screen or battery saver, so full sharpness comes back.
    let samples = 0
    let sampled = 0
    let previous = Infinity
    let settled = false
    const adapt = (gap: number) => {
      if (settled || elapsed < 1.5 || gap > 0.25) return
      samples += 1
      sampled += gap
      if (samples < 45) return
      const average = sampled / samples
      samples = 0
      sampled = 0
      if (average > previous * 0.9) {
        ratio /= 0.8
        settled = true
      } else if (average > 1 / 48 && ratio > 0.8) {
        previous = average
        ratio *= 0.8
      } else {
        settled = true
        return
      }
      renderer.setPixelRatio(ratio)
    }

    const frame = (now: number) => {
      const gap = last ? (now - last) / 1000 : 0
      const dt = Math.min(0.05, gap)
      last = now
      adapt(gap)
      if (loaded < 2) return
      elapsed += dt

      const follow = 1 - Math.exp(-dt * 6)
      eased.lerp(pointer, follow)
      turn += (clamp01(propsRef.current.progress.get()) - turn) * follow
      lift.resume += ((hovered === 'resume' ? 1 : 0) - lift.resume) * follow
      lift.portfolio += ((hovered === 'portfolio' ? 1 : 0) - lift.portfolio) * follow

      const intro = easeOut(elapsed / 1.6)
      const swing = turn * Math.PI
      const bob = Math.sin(elapsed * 1.1) * 0.07

      world.position.set(baseX, bob - (1 - intro) * 1.2, 0)
      world.scale.setScalar(baseScale * (0.6 + 0.4 * intro))
      world.rotation.set(eased.y * 0.14 + 0.04, eased.x * 0.3 - (1 - intro) * 2.2, 0)

      // The two pages sit on opposite sides of a ring. Half a turn swaps which leads.
      const place = (object: THREE.Group, angle: number, tilt: number, raise: number) => {
        const front = Math.cos(angle)
        object.position.set(Math.sin(angle) * 1.55, front * -0.28, front * 1.05 + raise * 0.4)
        object.rotation.set(-0.05, Math.sin(angle) * -0.34, tilt)
      }
      place(resume, 0.95 + swing, -0.06 + Math.sin(elapsed * 0.9) * 0.012, lift.resume)
      place(portfolio, 0.95 + Math.PI + swing, 0.05 + Math.sin(elapsed * 0.8 + 1) * 0.012, lift.portfolio)

      for (const o of orbiters) {
        const a = o.angle + elapsed * 0.12 + swing * 0.9
        const pop = easeOut((elapsed - 0.7) / 1.2)
        o.object.position.set(
          Math.cos(a) * o.radius,
          o.y + Math.sin(elapsed * 1.3 + o.angle * 3) * 0.12,
          Math.sin(a) * 1.5 + 0.5,
        )
        o.object.scale.setScalar(Math.max(0.001, pop))
        o.object.rotation.y = o.spin ? elapsed * o.spin : Math.sin(elapsed * 0.9 + o.angle) * 0.5
      }

      renderer.render(scene, camera)
      if (!ready) {
        ready = true
        propsRef.current.onReady()
      }
    }

    let visible = false
    let compiled = false
    let disposed = false
    const run = () => {
      last = 0
      renderer.setAnimationLoop(visible && compiled ? frame : null)
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    visibility.observe(host)
    // Prepares shaders in the background, so the first frame does not freeze the page.
    renderer.compileAsync(scene, camera).then(() => {
      if (disposed) return
      compiled = true
      run()
    }, () => propsRef.current.onFail())

    const onLost = () => propsRef.current.onFail()
    renderer.domElement.addEventListener('webglcontextlost', onLost)

    return () => {
      disposed = true
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      window.removeEventListener('pointermove', onPointerMove)
      visibility.disconnect()
      resizeObserver.disconnect()
      renderer.setAnimationLoop(null)
      scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return
        node.geometry.dispose()
        const material = node.material as THREE.MeshStandardMaterial
        material.map?.dispose()
        material.dispose()
      })
      environment.dispose()
      pmrem.dispose()
      key.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [layout, resumeSrc, portfolioSrc])

  return <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />
}

export default HeroScene
