import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useLocation } from 'react-router-dom';
import { useCursor } from '../context/CursorContext';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uCursor;
  uniform float uAudio;
  uniform float uLightMode;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    vec2 cursorOffset = uCursor * vec2(0.12, -0.12);
    float t = uTime * 0.12;

    float n1 = noise(p * 1.4 + vec2(t, -t * 0.6) + cursorOffset);
    float n2 = noise(p * 2.1 - vec2(t * 0.8, t * 0.5) - cursorOffset * 0.7);
    float blend = smoothstep(0.15, 0.85, n1 * 0.6 + n2 * 0.4);

    vec3 mesh = mix(uColor1, uColor2, blend);
    mesh = mix(mesh, uColor3, smoothstep(0.25, 0.9, n2) * (0.45 + uAudio * 0.2));

    float spot = exp(-length(p - cursorOffset * 2.0) * 1.65);
    float ambient = smoothstep(1.35, 0.1, length(p - vec2(0.0, 0.15)));

    vec3 darkBase = vec3(0.024, 0.024, 0.032) + mesh * (0.14 * ambient + 0.11 * spot + uAudio * 0.07);
    vec3 lightBase = vec3(0.96, 0.96, 0.97) - (1.0 - mesh) * (0.04 * ambient + 0.035 * spot);

    vec3 color = mix(darkBase, lightBase, uLightMode);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const ROUTE_PALETTES = {
  '/': {
    c1: new THREE.Color('#14532d'),
    c2: new THREE.Color('#0f3d3e'),
    c3: new THREE.Color('#1db954'),
  },
  '/explore': {
    c1: new THREE.Color('#1e293b'),
    c2: new THREE.Color('#0f4c5c'),
    c3: new THREE.Color('#1db954'),
  },
  '/liked': {
    c1: new THREE.Color('#3b1236'),
    c2: new THREE.Color('#1f1638'),
    c3: new THREE.Color('#db2777'),
  },
  '/studio': {
    c1: new THREE.Color('#1c1938'),
    c2: new THREE.Color('#0f3b2c'),
    c3: new THREE.Color('#6366f1'),
  },
  '/auth': {
    c1: new THREE.Color('#103824'),
    c2: new THREE.Color('#111827'),
    c3: new THREE.Color('#1db954'),
  },
};

export default function SonicScene3D() {
  const containerRef = useRef(null);
  const { cursorRef } = useCursor();
  const { audioDataRef } = usePlayer();
  const { mode, accent } = useTheme();
  const location = useLocation();
  const routeRef = useRef(location.pathname);
  const modeRef = useRef(mode);
  const accentRef = useRef(accent.hex);

  useEffect(() => {
    routeRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    accentRef.current = accent.hex;
  }, [accent.hex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uCursor: { value: new THREE.Vector2(0, 0) },
      uAudio: { value: 0 },
      uLightMode: { value: modeRef.current === 'light' ? 1 : 0 },
      uColor1: { value: new THREE.Color('#14532d') },
      uColor2: { value: new THREE.Color('#0f3d3e') },
      uColor3: { value: new THREE.Color(accentRef.current) },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let rafId;
    const accentTarget = new THREE.Color();

    const animate = () => {
      uniforms.uTime.value = clock.getElapsedTime();
      const cursor = cursorRef.current;
      const audio = audioDataRef.current;

      uniforms.uCursor.value.x += (cursor.nx - uniforms.uCursor.value.x) * 0.05;
      uniforms.uCursor.value.y += (cursor.ny - uniforms.uCursor.value.y) * 0.05;
      uniforms.uAudio.value += (audio.overall - uniforms.uAudio.value) * 0.08;

      const targetLight = modeRef.current === 'light' ? 1.0 : 0.0;
      uniforms.uLightMode.value += (targetLight - uniforms.uLightMode.value) * 0.08;

      const path = routeRef.current;
      const key = path.startsWith('/album') || path.startsWith('/playlist')
        ? '/explore'
        : ROUTE_PALETTES[path]
          ? path
          : '/';
      const pal = ROUTE_PALETTES[key] || ROUTE_PALETTES['/'];

      uniforms.uColor1.value.lerp(pal.c1, 0.03);
      uniforms.uColor2.value.lerp(pal.c2, 0.03);
      accentTarget.set(accentRef.current);
      uniforms.uColor3.value.lerp(accentTarget, 0.04);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [cursorRef, audioDataRef]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
