"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// Fragment shader: determines the colour of every pixel.
const fragmentShader = `
  varying vec2 vUv;

  // Receives elapsed time from JavaScript.
  uniform float u_time;
  uniform vec2 u_mouse;

  void main() {
    vec2 uv = vUv;

    // Base colours for the dark teal and green background.
    vec3 darkColor = vec3(0.005, 0.025, 0.03);
    vec3 greenColor = vec3(0.015, 0.45, 0.28);

    // Create a wave that changes over time.
    float wave = sin(
      uv.x * 5.0 +
      u_time * 0.9 +
      sin(uv.y * 4.0 + u_time * 0.45) * 0.7
    );

    // Convert the wave into a smooth light intensity.
    float glow = smoothstep(-0.5, 0.8, wave);

    // Convert mouse coordinates from -1..1 to 0..1.
    vec2 mouseUv = u_mouse * 0.5 + 0.5;

    // Calculate how close each pixel is to the mouse.
    float mouseDistance = distance(uv, mouseUv);

    // Create a soft glow around the mouse position.
    float mouseGlow = exp(-mouseDistance * 5.0);

    // Combine the background gradient with the moving light.
    vec3 color = mix(darkColor, greenColor, uv.x);
    color += vec3(0.0, 0.12, 0.08) * glow;
    color += vec3(0.0, 0.08, 0.12) * mouseGlow;

    gl_FragColor = vec4(color, 1.0);
  }
`;

// Vertex shader: passes the plane's UV coordinates to the fragment shader.
const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function AuroraPlane() {
  const { viewport } = useThree();

  // Reference to the shader material so we can update its uniforms.
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // Update shader time on every rendered frame.
  useFrame(({ clock, pointer }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.u_time.value = clock.elapsedTime;
      materialRef.current.uniforms.u_mouse.value.set(pointer.x, pointer.y);
    }
  });

  return (
    <mesh scale={[viewport.width / 2, viewport.height / 2, 1]}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          u_time: { value: 0 },
          u_mouse: { value: new THREE.Vector2(0, 0) },
        }}
      />
    </mesh>
  );
}

export default function AuroraCanvas() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    setReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1], zoom: 1 }}
      dpr={[1, 1.5]}
      frameloop={reducedMotion || !isVisible ? "demand" : "always"}
    >
      <AuroraPlane />
    </Canvas>
  );
}
