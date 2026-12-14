import { useEffect, useRef, useState } from "react";

const BRAND_ACCENTS = {
  ibm: "#7dd3fc",
  deloitte: "#86efac",
  accenture: "#c084fc",
  siemens: "#5eead4",
  "siemens healthineers": "#5eead4",
  oracle: "#fca5a5",
  kpmg: "#93c5fd",
  sap: "#7dd3fc",
  cisco: "#67e8f9",
  "red hat": "#fca5a5",
  mongodb: "#86efac",
  dell: "#93c5fd",
  "dell technologies": "#93c5fd",
  cognizant: "#93c5fd",
  capgemini: "#7dd3fc",
  ltimindtree: "#a5b4fc",
  ey: "#fde047",
  "mu sigma": "#fda4af",
  epsilon: "#c4b5fd",
  amagi: "#fdba74",
  "amagi labs": "#fdba74",
  anko: "#f9a8d4",
  festo: "#7dd3fc",
  "samsung r&d": "#93c5fd",
  hcltech: "#7dd3fc",
  "tech mahindra": "#fca5a5",
  "iisc (research)": "#fde68a",
};

function getRecruiterColor(name, index) {
  const key = String(name || "").trim().toLowerCase();
  if (BRAND_ACCENTS[key]) return BRAND_ACCENTS[key];
  const cycle = ["#ffffff", "#fde68a", "#fbbf24", "#e2e8f0"];
  return cycle[index % cycle.length];
}

function getShortLabel(name) {
  const map = {
    "Siemens Healthineers": "SIEMENS",
    "Dell Technologies": "DELL",
    "Samsung R&D": "SAMSUNG",
    "Tech Mahindra": "TechM",
    "IISc (Research)": "IISc",
    "Amagi Labs": "amagi",
  };
  return map[name] || name;
}

export default function RecruiterSphere({ recruiters = [] }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [hoveredItem, setHoveredItem] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const list =
      Array.isArray(recruiters) && recruiters.length > 0
        ? recruiters
        : [{ name: "IBM" }, { name: "Deloitte" }, { name: "Accenture" }];

    // Distribute company labels evenly across a 3D Fibonacci sphere to prevent overlap
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const nodes = list.map((rec, i) => {
      const y = 1 - (i / Math.max(list.length - 1, 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const label = getShortLabel(rec.name);
      return {
        fullName: rec.name,
        sector: rec.sector || "Recruiting Partner",
        label,
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        color: getRecruiterColor(rec.name, i),
        baseFontSize: label.length <= 5 ? 18 : label.length <= 9 ? 15.5 : 13.5,
        screenX: 0,
        screenY: 0,
        scale: 1,
        depth: 0,
      };
    });

    // Subtle surface grid dots forming the globe mesh
    const surfaceDots = [];
    const latSteps = 18;
    const lonSteps = 34;
    for (let lat = 1; lat < latSteps; lat++) {
      const phi = (lat / latSteps) * Math.PI;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      for (let lon = 0; lon < lonSteps; lon++) {
        const theta = (lon / lonSteps) * Math.PI * 2;
        surfaceDots.push({
          x: sinPhi * Math.cos(theta),
          y: cosPhi,
          z: sinPhi * Math.sin(theta),
        });
      }
    }

    // Ambient golden dust particles around the sphere
    const ambientParticles = Array.from({ length: 42 }, (_, idx) => {
      const angle = (idx / 42) * Math.PI * 2;
      const dist = 1.12 + (idx % 7) * 0.065;
      return {
        angle,
        dist,
        yOffset: Math.sin(idx * 1.7) * 0.68,
        size: 1 + (idx % 3) * 0.65,
        speed: 0.002 + (idx % 5) * 0.0007,
        alpha: 0.25 + (idx % 4) * 0.14,
      };
    });

    let rotY = 0.4;
    let rotX = -0.14;
    let velY = prefersReducedMotion ? 0 : 0.0036;
    let velX = 0;
    let targetVelY = velY;
    let targetVelX = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let isPointerInside = false;
    let activeHoverName = null;
    let orbitPhase = 0;
    let animFrameId = 0;
    let width = 0;
    let height = 0;

    function resize() {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(280, rect.width);
      height = Math.max(300, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    function handlePointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      isPointerInside = true;

      if (!prefersReducedMotion) {
        const normX = (pointerX / width - 0.5) * 2;
        const normY = (pointerY / height - 0.5) * 2;
        targetVelY = normX * 0.011;
        targetVelX = -normY * 0.006;
      }
    }

    function handlePointerLeave() {
      isPointerInside = false;
      pointerX = -9999;
      pointerY = -9999;
      targetVelY = prefersReducedMotion ? 0 : 0.0036;
      targetVelX = 0;
      if (activeHoverName !== null) {
        activeHoverName = null;
        setHoveredItem(null);
      }
    }

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);

    function rotatePoint(px, py, pz, ax, ay) {
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = px * cosY - pz * sinY;
      const z1 = pz * cosY + px * sinY;

      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = py * cosX - z1 * sinX;
      const z2 = z1 * cosX + py * sinX;

      return { x: x1, y: y2, z: z2 };
    }

    function drawOrbitalRing(cx, cy, radius, tiltX, tiltZ, phase, backHalf) {
      const steps = 110;
      const rx = radius * 1.34;
      const ry = radius * 0.34;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltZ);

      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const x = Math.cos(t) * rx;
        const rawY = Math.sin(t) * ry;
        const z = Math.sin(t) * Math.cos(tiltX);
        const isBack = z < 0;

        if (isBack === backHalf) {
          if (!started) {
            ctx.moveTo(x, rawY);
            started = true;
          } else {
            ctx.lineTo(x, rawY);
          }
        } else {
          started = false;
        }
      }

      ctx.strokeStyle = backHalf
        ? "rgba(251, 191, 36, 0.18)"
        : "rgba(253, 230, 138, 0.62)";
      ctx.lineWidth = backHalf ? 1 : 1.55;
      ctx.shadowColor = "rgba(251, 191, 36, 0.55)";
      ctx.shadowBlur = backHalf ? 0 : 10;
      ctx.stroke();

      // Glowing comet spark traveling along the ring
      const sparkZ = Math.sin(phase) * Math.cos(tiltX);
      if ((sparkZ < 0) === backHalf) {
        const sx = Math.cos(phase) * rx;
        const sy = Math.sin(phase) * ry;
        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, 11);
        grad.addColorStop(0, "rgba(255, 251, 235, 1)");
        grad.addColorStop(0.35, "rgba(251, 191, 36, 0.85)");
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, 11, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.48;
      const radius = Math.min(width, height) * 0.34;
      const fov = radius * 2.75;

      // Soft golden radial core glow behind the sphere
      const coreGlow = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.08,
        cx,
        cy,
        radius * 1.48,
      );
      coreGlow.addColorStop(0, "rgba(251, 191, 36, 0.16)");
      coreGlow.addColorStop(0.52, "rgba(217, 119, 6, 0.06)");
      coreGlow.addColorStop(1, "rgba(7, 25, 54, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Ground golden reflection ellipse beneath the sphere
      const floorY = cy + radius * 1.16;
      const floorGlow = ctx.createRadialGradient(
        cx,
        floorY,
        2,
        cx,
        floorY,
        radius * 1.15,
      );
      floorGlow.addColorStop(0, "rgba(253, 224, 71, 0.38)");
      floorGlow.addColorStop(0.45, "rgba(245, 158, 11, 0.12)");
      floorGlow.addColorStop(1, "rgba(7, 25, 54, 0)");
      ctx.save();
      ctx.translate(cx, floorY);
      ctx.scale(1, 0.2);
      ctx.fillStyle = floorGlow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Back halves of golden orbital rings
      drawOrbitalRing(cx, cy, radius, 0.4, -0.34, orbitPhase, true);
      drawOrbitalRing(cx, cy, radius * 0.94, -0.35, 0.42, -orbitPhase * 0.8 + 2.1, true);

      // Subtle rim outline of the globe
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.18)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Dotted golden globe wireframe points
      for (let i = 0; i < surfaceDots.length; i++) {
        const d = surfaceDots[i];
        const p = rotatePoint(d.x, d.y, d.z, rotX, rotY);
        const scale = fov / (fov - p.z * radius);
        const sx = cx + p.x * radius * scale;
        const sy = cy + p.y * radius * scale;
        const alpha = p.z > 0 ? 0.14 + p.z * 0.28 : 0.04;
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.z > 0 ? 1.15 : 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating golden dust particles
      for (let i = 0; i < ambientParticles.length; i++) {
        const pt = ambientParticles[i];
        const a = pt.angle + orbitPhase * (i % 2 === 0 ? 0.35 : -0.25);
        const px = cx + Math.cos(a) * radius * pt.dist;
        const py = cy + pt.yOffset * radius + Math.sin(a * 1.5) * 10;
        ctx.fillStyle = `rgba(253, 230, 138, ${pt.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project 3D recruiter nodes and sort back-to-front (painter's algorithm)
      const projected = nodes.map((node) => {
        const p = rotatePoint(node.x, node.y, node.z, rotX, rotY);
        const scale = fov / (fov - p.z * radius);
        return {
          ...node,
          screenX: cx + p.x * radius * scale,
          screenY: cy + p.y * radius * scale,
          scale,
          depth: p.z,
        };
      });

      projected.sort((a, b) => a.depth - b.depth);

      // Detect hovered word (only among front-facing nodes)
      let foundHover = null;
      if (isPointerInside) {
        for (let i = projected.length - 1; i >= 0; i--) {
          const item = projected[i];
          if (item.depth < -0.12) continue;
          const hitW = Math.max(46, item.label.length * item.baseFontSize * 0.36);
          const hitH = item.baseFontSize * 0.95;
          if (
            Math.abs(pointerX - item.screenX) <= hitW &&
            Math.abs(pointerY - item.screenY) <= hitH
          ) {
            foundHover = item;
            break;
          }
        }
      }

      const nextHoverName = foundHover ? foundHover.fullName : null;
      if (nextHoverName !== activeHoverName) {
        activeHoverName = nextHoverName;
        setHoveredItem(
          foundHover
            ? {
                name: foundHover.fullName,
                sector: foundHover.sector,
                x: foundHover.screenX,
                y: foundHover.screenY,
              }
            : null,
        );
        canvas.style.cursor = foundHover ? "pointer" : "grab";
      }

      // Render company wordmarks along the spherical surface
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < projected.length; i++) {
        const item = projected[i];
        const isHovered = activeHoverName === item.fullName;
        // Depth factor from 0 (far back) to 1 (closest to viewer)
        const frontRatio = (item.depth + 1) * 0.5;
        const opacity = isHovered
          ? 1
          : Math.max(0.16, Math.pow(frontRatio, 1.45) * 0.98);
        const fontSize =
          item.baseFontSize *
          (0.68 + frontRatio * 0.56) *
          (isHovered ? 1.22 : 1);

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.font = `800 ${fontSize.toFixed(1)}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;

        if (isHovered || frontRatio > 0.72) {
          ctx.shadowColor = isHovered
            ? "rgba(251, 191, 36, 0.95)"
            : "rgba(7, 25, 54, 0.9)";
          ctx.shadowBlur = isHovered ? 18 : 8;
        }

        ctx.fillStyle = isHovered ? "#fef08a" : item.color;
        ctx.fillText(item.label, item.screenX, item.screenY);
        ctx.restore();
      }

      // Front halves of golden orbital rings (wrapping around the sphere)
      drawOrbitalRing(cx, cy, radius, 0.4, -0.34, orbitPhase, false);
      drawOrbitalRing(cx, cy, radius * 0.94, -0.35, 0.42, -orbitPhase * 0.8 + 2.1, false);

      // Slow down rotation slightly while inspecting a hovered company
      const slowFactor = foundHover ? 0.22 : 1;
      velY += (targetVelY * slowFactor - velY) * 0.06;
      velX += (targetVelX * slowFactor - velX) * 0.06;

      if (!prefersReducedMotion) {
        rotY += velY;
        rotX = Math.max(-0.48, Math.min(0.48, rotX + velX));
        orbitPhase += 0.014;
      }

      animFrameId = window.requestAnimationFrame(render);
    }

    animFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animFrameId);
      ro.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [recruiters]);

  return (
    <div
      ref={containerRef}
      className="pl-sphere-shell"
      aria-label="Interactive 3D Recruiting Partners Word Sphere">
      <canvas ref={canvasRef} className="pl-sphere-canvas" />

      {hoveredItem && (
        <div
          className="pl-sphere-tooltip"
          style={{
            left: `${Math.min(Math.max(hoveredItem.x, 95), 390)}px`,
            top: `${Math.max(hoveredItem.y - 44, 14)}px`,
          }}>
          <strong>{hoveredItem.name}</strong>
          <span>{hoveredItem.sector}</span>
        </div>
      )}
    </div>
  );
}