"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const artwork = "/glass-curve-original.webp";

// Fixed UVs preserve the original photographed detail as a dense mesh bends.
// This is image-mesh animation, not an optical simulation of new viewpoints.
const vertexShader = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec2 p = position.xy;
    float radius = length(p);
    float angle = atan(p.y, p.x);
    float rim = smoothstep(.40, .57, radius) * (1. - smoothstep(.93, 1.04, radius));
    float lower = 1. - smoothstep(-.52, .12, p.y);
    float breathe = sin(uTime * .42);
    float unfurl = sin(uTime * .63);
    float counter = sin(uTime * .21);
    vec2 radial = p / max(radius, .001);
    vec2 tangent = vec2(-radial.y, radial.x);
    vec2 foldPosition = (p - vec2(-.46, -.30)) / vec2(.48, .44);
    float fold = exp(-dot(foldPosition, foldPosition) * 1.5);
    vec2 displacement = radial * rim * (.004 * breathe + .012 * lower * unfurl);
    displacement += tangent * rim * lower * .009 * counter;
    displacement += vec2(.010 * counter, .039 * breathe) * fold;
    displacement.y -= .014 * unfurl * rim * lower;
    displacement.x += .004 * sin(angle * 2.) * breathe * rim;
    // The two tapered tips and the image boundary remain anchored.
    float tipAnchor = smoothstep(.04, .26, distance(p, vec2(.55, .50)));
    float frameAnchor = 1. - smoothstep(.91, .995, max(abs(p.x), abs(p.y)));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p + displacement * tipAnchor * frameAnchor, 0., 1.);
  }
`;

const fragmentShader = `
  uniform sampler2D uArtwork;
  varying vec2 vUv;
  void main() {
    vec3 glass = texture2D(uArtwork, vUv).rgb;
    float edge = 1. - smoothstep(.97, 1., max(abs(vUv.x - .5), abs(vUv.y - .5)) * 2.);
    vec3 background = vec3(.0012141, .0009106, .0018212);
    float glassPresence = smoothstep(.0004, .008, max(glass.r, max(glass.g, glass.b)));
    gl_FragColor = vec4(mix(background, glass, edge * glassPresence), 1.);
    #include <colorspace_fragment>
  }
`;

export default function GlassSculpture() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let disposed = false;
    const cleanups: (() => void)[] = [];
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const cleanup of cleanups.reverse()) {
        try { cleanup(); } catch { /* Release every resource after context loss. */ }
      }
      cleanups.length = 0;
    };

    void import("three").then(async (THREE) => {
      const host = hostRef.current;
      if (!host || cancelled) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      cleanups.push(() => renderer.domElement.remove());
      cleanups.push(() => renderer.dispose());
      cleanups.push(() => renderer.setAnimationLoop(null));
      renderer.setClearColor(0x040306, 1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);

      const texture = await new THREE.TextureLoader().loadAsync(artwork);
      if (cancelled || disposed) { texture.dispose(); return; }
      cleanups.push(() => texture.dispose());
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10);
      camera.position.z = 2;
      const geometry = new THREE.PlaneGeometry(2, 2, 160, 160);
      cleanups.push(() => geometry.dispose());
      const uniforms = { uArtwork: { value: texture }, uTime: { value: 0 } };
      const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false });
      cleanups.push(() => material.dispose());
      scene.add(new THREE.Mesh(geometry, material));

      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let contextLost = false;
      let elapsed = 0;
      let previous: number | null = null;
      const showFallback = () => { dispose(); if (!cancelled) setReady(false); };
      const draw = () => {
        if (disposed || contextLost) return false;
        try {
          uniforms.uTime.value = elapsed;
          renderer.render(scene, camera);
          return true;
        } catch { showFallback(); return false; }
      };
      const advance = (now: number) => {
        if (disposed || contextLost) return;
        if (previous !== null) elapsed += Math.max(0, Math.min((now - previous) / 1000, .05));
        previous = now;
        draw();
      };
      const syncAnimation = () => {
        if (disposed) return;
        previous = null;
        renderer.setAnimationLoop(null);
        if (contextLost) return;
        if (!motion.matches && !document.hidden) renderer.setAnimationLoop(advance);
        else draw();
      };
      const resize = () => {
        if (disposed || contextLost) return;
        try {
          const { width, height } = host.getBoundingClientRect();
          if (!width || !height) return;
          const pixelRatio = Math.min(Math.max(window.devicePixelRatio, 1.5), 2);
          if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
          renderer.setSize(width, height, false);
          if (draw()) setReady(true);
        } catch { showFallback(); }
      };
      const onContextLost = (event: Event) => {
        event.preventDefault();
        if (disposed) return;
        contextLost = true;
        previous = null;
        renderer.setAnimationLoop(null);
        setReady(false);
      };
      const onContextRestored = () => {
        if (disposed || cancelled) return;
        texture.needsUpdate = true;
        contextLost = false;
        resize();
        syncAnimation();
      };
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);
      cleanups.push(() => renderer.domElement.removeEventListener("webglcontextlost", onContextLost));
      renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
      cleanups.push(() => renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored));
      const observer = new ResizeObserver(resize);
      cleanups.push(() => observer.disconnect());
      observer.observe(host);
      motion.addEventListener("change", syncAnimation);
      cleanups.push(() => motion.removeEventListener("change", syncAnimation));
      document.addEventListener("visibilitychange", syncAnimation);
      cleanups.push(() => document.removeEventListener("visibilitychange", syncAnimation));
      resize();
      syncAnimation();
    }).catch(() => {
      dispose();
      if (!cancelled) setReady(false);
    });

    return () => { cancelled = true; dispose(); };
  }, []);

  return (
    <div className="mm-glass-renderer" ref={hostRef} data-renderer={ready ? "webgl" : "static"}>
      {!ready && <Image className="mm-glass-fallback" src={artwork} alt="" fill sizes="(max-width: 800px) 94vw, 640px" priority unoptimized />}
    </div>
  );
}
