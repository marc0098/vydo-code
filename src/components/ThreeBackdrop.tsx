'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function createBarShape(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
): THREE.Shape {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const nx = (-dy / len) * (thickness / 2)
  const ny = (dx / len) * (thickness / 2)

  const shape = new THREE.Shape()
  shape.moveTo(x1 + nx, y1 + ny)
  shape.lineTo(x2 + nx, y2 + ny)
  shape.lineTo(x2 - nx, y2 - ny)
  shape.lineTo(x1 - nx, y1 - ny)
  shape.closePath()
  return shape
}

function createCodeLogoGroup(): {
  group: THREE.Group
  geometries: THREE.BufferGeometry[]
  materials: THREE.Material[]
} {
  const group = new THREE.Group()
  const geometries: THREE.BufferGeometry[] = []

  const fillMaterial = new THREE.MeshBasicMaterial({
    color: 0x4f6bff,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  })

  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0x4f6bff,
    transparent: true,
    opacity: 0.3,
  })

  const slashEdgeMaterial = new THREE.LineBasicMaterial({
    color: 0xd8f852,
    transparent: true,
    opacity: 0.45,
  })

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
  }

  const thickness = 0.22
  const parts: Array<{ shape: THREE.Shape; isSlash?: boolean }> = [
    // Left "<"
    { shape: createBarShape(-1.95, 0, -1.0, 0.72, thickness) },
    { shape: createBarShape(-1.95, 0, -1.0, -0.72, thickness) },
    // Center "/"
    { shape: createBarShape(-0.34, -0.92, 0.34, 0.92, thickness), isSlash: true },
    // Right ">"
    { shape: createBarShape(1.95, 0, 1.0, 0.72, thickness) },
    { shape: createBarShape(1.95, 0, 1.0, -0.72, thickness) },
  ]

  for (const part of parts) {
    const geo = new THREE.ExtrudeGeometry(part.shape, extrudeSettings)
    geo.translate(0, 0, -0.12)
    geometries.push(geo)

    const mesh = new THREE.Mesh(geo, fillMaterial)
    group.add(mesh)

    const edgesGeo = new THREE.EdgesGeometry(geo, 22)
    geometries.push(edgesGeo)
    const edges = new THREE.LineSegments(
      edgesGeo,
      part.isSlash ? slashEdgeMaterial : edgeMaterial,
    )
    group.add(edges)
  }

  return {
    group,
    geometries,
    materials: [fillMaterial, edgeMaterial, slashEdgeMaterial],
  }
}

export function ThreeBackdrop() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    )
    camera.position.z = 6.5

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: false,
        })
      } catch {
        return
      }
    }

    let isMobile = window.innerWidth < 768
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    container.appendChild(renderer.domElement)

    // 3D </> Vydo Code Logo
    const {
      group: logoGroup,
      geometries: logoGeometries,
      materials: logoMaterials,
    } = createCodeLogoGroup()
    logoGroup.position.set(isMobile ? 0.75 : 2.4, isMobile ? 0.25 : 0.15, -1.6)
    logoGroup.scale.setScalar(isMobile ? 0.68 : 1.05)
    scene.add(logoGroup)

    // Floating 3D particle field
    const particleCount = 180
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const palette = [
      new THREE.Color(0x4f6bff),
      new THREE.Color(0xd8f852),
      new THREE.Color(0x94a3b8),
    ]

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 16
      positions[i3 + 1] = (Math.random() - 0.5) * 14
      positions[i3 + 2] = (Math.random() - 0.5) * 8 - 1

      const color = palette[i % palette.length]
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b
    }

    const particlesGeo = new THREE.BufferGeometry()
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particlesMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    })
    const particles = new THREE.Points(particlesGeo, particlesMat)
    scene.add(particles)

    let targetMouseX = 0
    let targetMouseY = 0
    let currentMouseX = 0
    let currentMouseY = 0
    let targetScroll = window.scrollY
    let currentScroll = window.scrollY

    const onPointerMove = (event: PointerEvent) => {
      targetMouseX = (event.clientX / window.innerWidth - 0.5) * 2
      targetMouseY = (event.clientY / window.innerHeight - 0.5) * 2
    }

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (!touch) return
      targetMouseX = (touch.clientX / window.innerWidth - 0.5) * 2
      targetMouseY = (touch.clientY / window.innerHeight - 0.5) * 2
    }

    const onScroll = () => {
      targetScroll = window.scrollY
    }

    const onResize = () => {
      isMobile = window.innerWidth < 768
      logoGroup.scale.setScalar(isMobile ? 0.68 : 1.05)
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)

    let animationFrameId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      const elapsed = clock.getElapsedTime()

      currentMouseX += (targetMouseX - currentMouseX) * 0.04
      currentMouseY += (targetMouseY - currentMouseY) * 0.04
      currentScroll += (targetScroll - currentScroll) * 0.06

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      )
      const scrollProgress = currentScroll / maxScroll

      // Scroll-driven 3D </> rotation + subtle ambient float
      const startX = isMobile ? 0.75 : 2.4
      const travelX = isMobile ? 1.5 : 4.4
      logoGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.25 + scrollProgress * Math.PI * 1.6
      logoGroup.rotation.x = Math.cos(elapsed * 0.35) * 0.12 + scrollProgress * 0.45
      logoGroup.position.x = startX - scrollProgress * travelX
      logoGroup.position.y =
        (isMobile ? 0.25 : 0.15) + Math.sin(elapsed * 0.7) * 0.12 - scrollProgress * 0.55

      particles.rotation.y = elapsed * 0.025 + currentMouseX * 0.08
      particles.rotation.x = currentMouseY * 0.06 + scrollProgress * 0.5

      camera.position.x = currentMouseX * 0.25
      camera.position.y = -currentMouseY * 0.2

      renderer.render(scene, camera)
      animationFrameId = window.requestAnimationFrame(animate)
    }

    animationFrameId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)

      for (const geo of logoGeometries) {
        geo.dispose()
      }
      for (const mat of logoMaterials) {
        mat.dispose()
      }
      particlesGeo.dispose()
      particlesMat.dispose()
      renderer.dispose()

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={containerRef} className="three-backdrop" aria-hidden="true" />
}
