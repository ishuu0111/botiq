"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Eye, RotateCw, Sparkles, Wifi } from "lucide-react";

const SILK_SWATCHES = [
  { name: "Bridal Crimson", hex: "#8b1e3f", zari: "#f5d77f", pallu: "#b82952" },
  { name: "Peacock Teal", hex: "#0f4c45", zari: "#f3dc8a", pallu: "#186b61" },
  { name: "Marigold Silk", hex: "#b86b11", zari: "#fff0b3", pallu: "#d9861c" },
  { name: "Royal Magenta", hex: "#7a1b5c", zari: "#f7df94", pallu: "#9c2877" },
];

type CameraPreset = "full" | "back" | "closeup";

export function AtelierHeroCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [swatchIdx, setSwatchIdx] = useState(0);
  const [liteMode, setLiteMode] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [preset, setPreset] = useState<CameraPreset>("full");

  const swatchRef = useRef(SILK_SWATCHES[0]);
  const autoSpinRef = useRef(true);
  const targetRotYRef = useRef(Math.PI * 0.88);
  const targetCamZRef = useRef(5.1);
  const targetCamYRef = useRef(0.3);

  useEffect(() => {
    swatchRef.current = SILK_SWATCHES[swatchIdx];
  }, [swatchIdx]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    if (preset === "full") {
      targetCamZRef.current = 5.1;
      targetCamYRef.current = 0.3;
    } else if (preset === "back") {
      autoSpinRef.current = false;
      setAutoSpin(false);
      targetRotYRef.current = Math.PI;
      targetCamZRef.current = 4.3;
      targetCamYRef.current = 0.4;
    } else if (preset === "closeup") {
      autoSpinRef.current = false;
      setAutoSpin(false);
      targetRotYRef.current = Math.PI * 0.92;
      targetCamZRef.current = 3.1;
      targetCamYRef.current = 0.48;
    }
  }, [preset]);

  useEffect(() => {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (nav.connection?.saveData || nav.connection?.effectiveType === "2g") {
      setLiteMode(true);
    }
  }, []);

  useEffect(() => {
    if (liteMode || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 380;
    const height = container.clientHeight || 460;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setLiteMode(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 5.1);

    // Bright sunlit luxury boutique lighting
    const ambient = new THREE.AmbientLight(0xfffaf0, 1.35);
    scene.add(ambient);

    const sunKey = new THREE.DirectionalLight(0xfff3d6, 2.4);
    sunKey.position.set(3.5, 5, 4.5);
    scene.add(sunKey);

    const goldRim = new THREE.DirectionalLight(0xffd27d, 1.6);
    goldRim.position.set(-4, 3, -2);
    scene.add(goldRim);

    const warmBounce = new THREE.PointLight(0xffe6b3, 1.1, 12);
    warmBounce.position.set(0, -1.8, 3);
    scene.add(warmBounce);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Pedestal Base (Marble + Brushed Brass)
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a437,
      metalness: 0.85,
      roughness: 0.22,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      color: 0xfbf6ec,
      roughness: 0.25,
      metalness: 0.05,
    });

    const marbleBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 0.16, 48), marbleMat);
    marbleBase.position.y = -1.72;
    stageGroup.add(marbleBase);

    const brassTrim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.025, 16, 60), brassMat);
    brassTrim.position.y = -1.64;
    brassTrim.rotation.x = Math.PI / 2;
    stageGroup.add(brassTrim);

    const standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.12, 24), brassMat);
    standRod.position.y = -1.1;
    stageGroup.add(standRod);

    // Sculpted Silk Blouse Torso
    const torsoPoints = [
      new THREE.Vector2(0.01, -0.58),
      new THREE.Vector2(0.43, -0.55),
      new THREE.Vector2(0.40, -0.22),
      new THREE.Vector2(0.57, 0.16),
      new THREE.Vector2(0.54, 0.49),
      new THREE.Vector2(0.32, 0.72),
      new THREE.Vector2(0.16, 0.82),
      new THREE.Vector2(0.15, 0.98),
      new THREE.Vector2(0.01, 1.02),
    ];
    const silkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(swatchRef.current.hex),
      roughness: 0.36,
      metalness: 0.2,
    });
    const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPoints, 48), silkMat);
    torsoMesh.scale.set(1.06, 1.0, 0.78);
    stageGroup.add(torsoMesh);

    // Elbow Sleeves + Golden Zari Borders
    const sleeveGeo = new THREE.CylinderGeometry(0.17, 0.14, 0.56, 28);
    const leftSleeve = new THREE.Mesh(sleeveGeo, silkMat);
    leftSleeve.position.set(-0.66, 0.34, 0);
    leftSleeve.rotation.z = 0.48;
    stageGroup.add(leftSleeve);

    const rightSleeve = new THREE.Mesh(sleeveGeo, silkMat);
    rightSleeve.position.set(0.66, 0.34, 0);
    rightSleeve.rotation.z = -0.48;
    stageGroup.add(rightSleeve);

    const zariMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(swatchRef.current.zari),
      metalness: 0.88,
      roughness: 0.18,
    });

    const leftBorder = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.026, 16, 36), zariMat);
    leftBorder.position.set(-0.78, 0.11, 0);
    leftBorder.rotation.x = Math.PI / 2;
    leftBorder.rotation.y = -0.48;
    stageGroup.add(leftBorder);

    const rightBorder = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.026, 16, 36), zariMat);
    rightBorder.position.set(0.78, 0.11, 0);
    rightBorder.rotation.x = Math.PI / 2;
    rightBorder.rotation.y = 0.48;
    stageGroup.add(rightBorder);

    const waistZari = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.024, 16, 48), zariMat);
    waistZari.position.set(0, -0.52, 0);
    waistZari.rotation.x = Math.PI / 2;
    waistZari.scale.set(1.06, 0.78, 1);
    stageGroup.add(waistZari);

    // Flowing 3D Silk Saree Pallu Drape over Left Shoulder
    const palluMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(swatchRef.current.pallu),
      roughness: 0.32,
      metalness: 0.25,
    });
    const palluCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, -0.52, 0.25),
      new THREE.Vector3(0.18, 0.05, 0.44),
      new THREE.Vector3(-0.22, 0.65, 0.34),
      new THREE.Vector3(-0.32, 0.76, -0.18),
      new THREE.Vector3(-0.42, 0.02, -0.45),
      new THREE.Vector3(-0.55, -0.95, -0.52),
    ]);
    const palluMesh = new THREE.Mesh(new THREE.TubeGeometry(palluCurve, 48, 0.09, 14, false), palluMat);
    palluMesh.scale.set(1.2, 1, 0.55);
    stageGroup.add(palluMesh);

    // Back-Neck Deep U Maggam Work + Pearl Drops
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.68, -0.30),
      new THREE.Vector3(-0.21, 0.28, -0.42),
      new THREE.Vector3(0, 0.12, -0.45),
      new THREE.Vector3(0.21, 0.28, -0.42),
      new THREE.Vector3(0.24, 0.68, -0.30),
    ]);
    const neckEmbroidery = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 44, 0.026, 12, false), zariMat);
    stageGroup.add(neckEmbroidery);

    // Pearl beads along back neckline
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xfffdf8,
      roughness: 0.15,
      metalness: 0.1,
    });
    const pearlPoints = neckCurve.getPoints(14);
    pearlPoints.forEach((pt) => {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), pearlMat);
      pearl.position.copy(pt);
      pearl.position.z -= 0.02;
      stageGroup.add(pearl);
    });

    // Floating 3D Embroidery Hoop & Animated Golden Needle
    const hoopGroup = new THREE.Group();
    hoopGroup.position.set(1.22, 0.42, 0.35);
    hoopGroup.rotation.y = -0.45;
    hoopGroup.rotation.x = 0.2;
    stageGroup.add(hoopGroup);

    const hoopRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.028, 16, 48), brassMat);
    hoopGroup.add(hoopRing);

    const hoopCloth = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 36),
      new THREE.MeshStandardMaterial({ color: 0xfbf3e4, side: THREE.DoubleSide, roughness: 0.5 })
    );
    hoopGroup.add(hoopCloth);

    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.28, 12), zariMat);
    needle.position.set(0.05, 0.08, 0.12);
    needle.rotation.z = -0.6;
    hoopGroup.add(needle);

    // Floating 3D Pearls & Zari Sparks around the studio
    const floatGroup = new THREE.Group();
    scene.add(floatGroup);
    const sparkCount = width < 640 ? 28 : 48;
    const sparks: { mesh: THREE.Mesh; angle: number; radius: number; y: number; speed: number }[] = [];

    for (let i = 0; i < sparkCount; i++) {
      const isPearl = i % 2 === 0;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(isPearl ? 0.028 : 0.022, 10, 10),
        isPearl ? pearlMat : zariMat
      );
      const angle = (i / sparkCount) * Math.PI * 4;
      const radius = 1.25 + (i % 5) * 0.16;
      const y = -1.1 + (i / sparkCount) * 2.4;
      mesh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      floatGroup.add(mesh);
      sparks.push({ mesh, angle, radius, y, speed: 0.25 + (i % 4) * 0.08 });
    }

    // Pointer Drag Orbit
    let isDragging = false;
    let prevX = 0;
    let manualRotY = Math.PI * 0.88;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      autoSpinRef.current = false;
      setAutoSpin(false);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const delta = e.clientX - prevX;
      prevX = e.clientX;
      manualRotY += delta * 0.012;
      targetRotYRef.current = manualRotY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      silkMat.color.lerp(new THREE.Color(swatchRef.current.hex), 0.08);
      palluMat.color.lerp(new THREE.Color(swatchRef.current.pallu), 0.08);
      zariMat.color.lerp(new THREE.Color(swatchRef.current.zari), 0.08);

      // Smooth Camera Transitions
      camera.position.z += (targetCamZRef.current - camera.position.z) * 0.07;
      camera.position.y += (targetCamYRef.current - camera.position.y) * 0.07;

      if (autoSpinRef.current) {
        stageGroup.rotation.y += 0.0055;
        manualRotY = stageGroup.rotation.y;
      } else {
        stageGroup.rotation.y += (targetRotYRef.current - stageGroup.rotation.y) * 0.08;
      }

      stageGroup.position.y = Math.sin(t * 1.4) * 0.04;
      hoopGroup.position.y = 0.42 + Math.cos(t * 1.8) * 0.07;
      needle.position.z = 0.1 + Math.sin(t * 3.6) * 0.06;

      for (const s of sparks) {
        const a = s.angle + t * s.speed;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          s.y + Math.sin(t * 1.4 + s.angle) * 0.07,
          Math.sin(a) * s.radius
        );
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [liteMode]);

  const activeSwatch = SILK_SWATCHES[swatchIdx];

  return (
    <div className="relative w-full rounded-3xl brass-border-strong bg-gradient-to-b from-[#fffdf9] via-[#fbf2e2] to-[#f2e2c4] overflow-hidden shadow-[0_24px_60px_-15px_rgba(104,18,45,0.2)]">
      {/* Top Studio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#b8860b]/25 bg-white/80 backdrop-blur-sm">
        <span className="text-xs uppercase tracking-[0.18em] text-[#68122d] font-semibold">
          {liteMode ? "Fast 2.5D View" : "3D Bridal & Silk Studio"}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {!liteMode && (
            <>
              <button
                type="button"
                onClick={() => setPreset("full")}
                className={`px-2.5 py-1 text-xs rounded-full border transition cursor-pointer ${
                  preset === "full"
                    ? "bg-[#68122d] text-white border-[#68122d]"
                    : "border-[#b8860b]/35 text-[#4a3c31] hover:bg-[#f6efe2]"
                }`}
              >
                Full View
              </button>
              <button
                type="button"
                onClick={() => setPreset("back")}
                className={`px-2.5 py-1 text-xs rounded-full border transition cursor-pointer ${
                  preset === "back"
                    ? "bg-[#68122d] text-white border-[#68122d]"
                    : "border-[#b8860b]/35 text-[#4a3c31] hover:bg-[#f6efe2]"
                }`}
              >
                Back Neck
              </button>
              <button
                type="button"
                onClick={() => setPreset("closeup")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border transition cursor-pointer ${
                  preset === "closeup"
                    ? "bg-[#68122d] text-white border-[#68122d]"
                    : "border-[#b8860b]/35 text-[#4a3c31] hover:bg-[#f6efe2]"
                }`}
              >
                <Eye className="w-3 h-3" />
                Zoom
              </button>
              <button
                type="button"
                onClick={() => setAutoSpin((s) => !s)}
                className="p-1.5 rounded-full border border-[#b8860b]/40 text-[#8b1e3f] hover:bg-[#f6efe2] transition cursor-pointer"
                title="Spin 360°"
              >
                <RotateCw
                  className={`w-3.5 h-3.5 ${autoSpin ? "animate-spin" : ""}`}
                  style={{ animationDuration: "6s" }}
                />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setLiteMode((m) => !m)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border border-[#b8860b]/30 text-[#5e5045] hover:text-[#1f1712] transition cursor-pointer"
          >
            <Wifi className="w-3 h-3" />
            {liteMode ? "3D View" : "Lite"}
          </button>
        </div>
      </div>

      {/* 3D Canvas OR Lite Fallback */}
      {liteMode ? (
        <div className="relative h-[390px] sm:h-[450px] flex flex-col items-center justify-center p-6 text-center">
          <div
            className="w-44 h-56 rounded-t-full rounded-b-2xl border-2 border-[#b8860b] shadow-xl flex flex-col items-center justify-center transition-colors duration-500 animate-float-slow"
            style={{ backgroundColor: activeSwatch.hex }}
          >
            <div className="w-24 h-24 rounded-b-full border-b-4 border-x-4 border-[#f5d77f] -mt-6 flex items-end justify-center pb-2">
              <Sparkles className="w-5 h-5 text-[#f5d77f]" />
            </div>
            <p className="mt-5 text-xs uppercase tracking-[0.2em] text-[#f5d77f]">
              Sonia Botiq Silk
            </p>
            <p className="text-[11px] text-white/90 mt-1">{activeSwatch.name}</p>
          </div>
          <p className="mt-4 text-xs text-[#5e5045]">
            Fast 2.5D mode active for low mobile data.
          </p>
        </div>
      ) : (
        <div className="relative h-[390px] sm:h-[450px] w-full cursor-grab active:cursor-grabbing">
          <div ref={mountRef} className="w-full h-full" />
          <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center">
            <span className="inline-block rounded-full bg-white/85 backdrop-blur-sm px-3.5 py-1 text-[11px] text-[#4a3c31] font-medium border border-[#b8860b]/30 shadow-sm">
              Drag to turn 360° • Tap Zoom to see Maggam pearls
            </span>
          </div>
        </div>
      )}

      {/* Silk Colour Swatches */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-[#b8860b]/25 bg-white/85">
        <span className="text-xs font-medium text-[#5e5045]">Try Silk Colour:</span>
        <div className="flex items-center gap-2">
          {SILK_SWATCHES.map((sw, idx) => (
            <button
              key={sw.name}
              type="button"
              onClick={() => setSwatchIdx(idx)}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs border transition cursor-pointer ${
                swatchIdx === idx
                  ? "border-[#8b1e3f] bg-[#8b1e3f]/10 text-[#68122d] font-semibold"
                  : "border-[#d8cbb8] text-[#5e5045] hover:border-[#b8860b]"
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-black/20"
                style={{ backgroundColor: sw.hex }}
              />
              <span className="hidden sm:inline">{sw.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
