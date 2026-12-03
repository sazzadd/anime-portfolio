"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { PortfolioProject, SiteSettings } from "@/lib/content";
import { projectProofs, stackLayers } from "@/lib/content";

type Props = { projects: PortfolioProject[]; settings: SiteSettings };
type ThemeName = "blood" | "aged" | "indigo" | "moss";
const themes: { id: ThemeName; label: string; color: string }[] = [
  { id: "blood", label: "Blood", color: "#ae101e" },
  { id: "aged", label: "Aged", color: "#8e2819" },
  { id: "indigo", label: "Indigo", color: "#1e40a8" },
  { id: "moss", label: "Moss", color: "#335f3c" },
];
const japaneseChapters: Record<string, string> = {
  "01": "第一章", "02": "第二章", "03": "第三章", "04": "第四章",
  "05": "第五章", "06": "第六章", "07": "第七章", "08": "第八章",
};

function ChapterLabel({ number, title }: { number: string; title: string }) {
  return <div className="chapter-label"><span>{number}</span><i />{title}<b className="chapter-kanji" aria-hidden="true">{japaneseChapters[number]}</b></div>;
}

function ThemeAndMotion({ motionOn, setMotionOn }: { motionOn: boolean; setMotionOn: (value: boolean) => void }) {
  const [theme, setTheme] = useState<ThemeName>("blood");
  useEffect(() => {
    const saved = localStorage.getItem("sazzad-theme") as ThemeName | null;
    if (saved && themes.some((item) => item.id === saved)) setTheme(saved);
    const savedMotion = localStorage.getItem("sazzad-motion");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMotionOn(savedMotion ? savedMotion === "on" : !reduced);
  }, [setMotionOn]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("sazzad-theme", theme);
  }, [theme]);
  const toggleMotion = () => {
    const next = !motionOn;
    setMotionOn(next);
    localStorage.setItem("sazzad-motion", next ? "on" : "off");
  };
  return (
    <div className="header-tools">
      <div className="theme-picker" role="group" aria-label="Choose theme">
        {themes.map((item) => (
          <button key={item.id} type="button" className={`theme-dot ${theme === item.id ? "is-active" : ""}`} style={{ "--dot": item.color } as CSSProperties} onClick={() => setTheme(item.id)} aria-label={`${item.label} theme`} aria-pressed={theme === item.id} title={item.label} />
        ))}
      </div>
      <button className="motion-toggle" type="button" onClick={toggleMotion} aria-pressed={motionOn}>
        <span className="status-dot" /> Motion {motionOn ? "On" : "Off"}
      </button>
    </div>
  );
}

function IntroLoader({ enabled, displayName }: { enabled: boolean; displayName: string }) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!enabled || sessionStorage.getItem("sazzad-intro-seen")) { setVisible(false); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const next = Math.min(100, Math.round(((now - start) / 1350) * 100));
      setProgress(next);
      if (next >= 100) {
        sessionStorage.setItem("sazzad-intro-seen", "1");
        window.setTimeout(() => setVisible(false), 230);
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [enabled]);
  if (!visible) return null;
  return <div className="intro-loader" aria-label="Loading portfolio"><div className="loader-top"><span>SA / VOL. 01</span><span>Dhaka · Bangladesh</span></div><div className="loader-center"><p>Preparing the page</p><strong>INKING PAGE <span>01</span>…</strong><div className="loader-bar"><i style={{ width: `${progress}%` }} /></div><div className="loader-bottom"><span>{displayName.toUpperCase()}</span><span>{String(progress).padStart(2, "0")}%</span></div></div><span className="loader-kanji">第一章</span></div>;
}

function MotionEngine({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? "on" : "off";
    if (!enabled) return;
    let cancelled = false;
    let lenis: import("lenis").default | null = null;
    let ticker: ((time: number) => void) | null = null;
    void (async () => {
      const [{ default: Lenis }, gsapModule, triggerModule] = await Promise.all([
        import("lenis"), import("gsap"), import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      const gsap = gsapModule.gsap;
      const ScrollTrigger = triggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      lenis = new Lenis({ duration: 1.12, smoothWheel: true, wheelMultiplier: 0.9 });
      lenis.on("scroll", ScrollTrigger.update);
      ticker = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll<HTMLElement>(".reveal").forEach((element) => {
        gsap.fromTo(element, { autoAlpha: 0, y: 28 }, {
          autoAlpha: 1, y: 0, duration: 0.75, ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        });
      });
      gsap.fromTo(".hero-title .hero-word", { yPercent: 115, rotate: 2 }, {
        yPercent: 0, rotate: 0, duration: 1.05, stagger: 0.12, ease: "power4.out", delay: 0.15,
      });
      ScrollTrigger.refresh();
    })();
    return () => {
      cancelled = true;
      if (ticker) {
        import("gsap").then(({ gsap }) => gsap.ticker.remove(ticker!));
      }
      lenis?.destroy();
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => ScrollTrigger.getAll().forEach((item) => item.kill()));
    };
  }, [enabled]);
  return null;
}

function CustomCursor({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!enabled || !finePointer) { document.documentElement.classList.remove("cursor-enabled"); return; }
    document.documentElement.classList.add("cursor-enabled");
    const cursor = document.querySelector<HTMLElement>(".custom-cursor");
    if (!cursor) return;
    let raf = 0;
    let x = -100, y = -100, targetX = -100, targetY = -100, hasMoved = false;
    const move = (event: PointerEvent) => {
      targetX = event.clientX; targetY = event.clientY;
      if (!hasMoved) {
        hasMoved = true; x = targetX; y = targetY;
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        return;
      }
      if (!raf) {
        const follow = () => {
          x += (targetX - x) * 0.24;
          y += (targetY - y) * 0.24;
          cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.2) raf = requestAnimationFrame(follow);
          else raf = 0;
        };
        raf = requestAnimationFrame(follow);
      }
    };
    const enter = (event: Event) => {
      const target = event.target as HTMLElement;
      const interactive = target.closest<HTMLElement>("a, button, input, textarea");
      if (!interactive) return;
      const label = interactive.dataset.cursorLabel || "";
      cursor.classList.add("is-hovering");
      cursor.classList.toggle("has-label", Boolean(label));
      cursor.dataset.label = label;
    };
    const leave = (event: Event) => {
      const target = event.target as HTMLElement;
      const next = (event as PointerEvent).relatedTarget as HTMLElement | null;
      if (next && target.contains(next)) return;
      cursor.classList.remove("is-hovering");
      cursor.classList.remove("has-label");
      cursor.dataset.label = "";
    };
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerover", enter);
    document.addEventListener("pointerout", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", enter);
      document.removeEventListener("pointerout", leave);
      document.documentElement.classList.remove("cursor-enabled");
      cancelAnimationFrame(raf);
    };
  }, [enabled]);
  return <div className="custom-cursor" aria-hidden="true"><i /></div>;
}

function HeroDotField({ enabled }: { enabled: boolean }) {
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const field = fieldRef.current;
    const trail = trailRef.current;
    const hero = field?.closest<HTMLElement>(".hero");
    const gl = field?.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    const trailContext = trail?.getContext("2d");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!field || !trail || !hero || !gl || !trailContext || !enabled || !finePointer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const vertex = `attribute vec2 aPos; void main(){ gl_Position=vec4(aPos,0.0,1.0); }`;
    const fragment = `
      precision highp float;
      uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uMouseStr;
      uniform vec3 uInk; uniform float uCell; uniform float uMobile;
      float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y); }
      float fbm(vec2 p){ float a=0.5,s=0.0; for(int j=0;j<5;j++){ s+=a*noise(p); p=p*2.03+vec2(17.3,9.1); a*=0.5; } return s; }
      void main(){
        vec2 frag=gl_FragCoord.xy; float aspect=uRes.x/uRes.y; float ang=0.44;
        float c=cos(ang),s=sin(ang); vec2 g=vec2(c*frag.x-s*frag.y,s*frag.x+c*frag.y)/uCell;
        vec2 cell=floor(g)+0.5; vec2 cpx=vec2(c*cell.x+s*cell.y,-s*cell.x+c*cell.y)*uCell;
        vec2 cuv=cpx/uRes; vec2 p=vec2(cuv.x*aspect,cuv.y);
        // Keep the printed dot cloud anchored to hero coordinates; the hero
        // carries it out of view naturally when the page scrolls.
        vec2 q=p*1.45+vec2(3.7,8.2);
        float warp=fbm(q*1.6+vec2(2.3,0.0)); float cloud=fbm(q+warp*1.35);
        float d=smoothstep(0.40,0.80,cloud);
        float top=1.0-smoothstep(0.84,0.93,cuv.y);
        float wide=smoothstep(0.30,0.98,cuv.x)*smoothstep(0.28,0.80,cuv.y)*top;
        float narrow=smoothstep(0.58,0.80,cuv.y)*(0.6+0.4*cuv.x)*top;
        d*=mix(wide,narrow,uMobile);
        float md=length((cpx-uMouse)/uRes.y); d+=uMouseStr*exp(-md*md*46.0); d=clamp(d,0.0,1.0);
        float radius=sqrt(d)*0.66; float dist=length(g-cell); float aa=1.3/uCell;
        float alpha=(1.0-smoothstep(radius-aa,radius+aa,dist))*step(0.015,d);
        gl_FragColor=vec4(uInk*alpha,alpha);
      }`;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertex);
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uRes = uniform("uRes"), uTime = uniform("uTime"), uMouse = uniform("uMouse"), uStrength = uniform("uMouseStr"), uInk = uniform("uInk"), uCell = uniform("uCell"), uMobile = uniform("uMobile");
    let ratio = 1, viewWidth = 1, viewHeight = 1, frame = 0, lastDraw = 0;
    let pointerX = -9999, pointerY = -9999, clientX = -9999, clientY = -9999;
    let mouseX = -9999, mouseY = -9999, pointerInside = false, strength = 0, targetStrength = 0;
    let inkRgb = [15, 15, 15];
    const readInk = () => {
      const color = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
      const hex = color.match(/^#([\da-f]{6})$/i)?.[1];
      const rgb = hex
        ? [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]
        : color.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [17, 16, 15];
      inkRgb = rgb;
      gl.uniform3f(uInk, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    };
    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      viewWidth = Math.max(1, hero.clientWidth);
      viewHeight = Math.max(1, hero.clientHeight);
      const width = Math.max(1, Math.floor(viewWidth * ratio));
      const height = Math.max(1, Math.floor(viewHeight * ratio));
      field.width = trail.width = width; field.height = trail.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uCell, (viewWidth < 768 ? 7 : 9) * ratio);
      gl.uniform1f(uMobile, Number(viewWidth < 768));
      trailContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const updatePointerPosition = () => {
      const bounds = hero.getBoundingClientRect();
      pointerX = clientX - bounds.left;
      pointerY = clientY - bounds.top;
      pointerInside = clientX >= bounds.left && clientX <= bounds.right && clientY >= bounds.top && clientY <= bounds.bottom;
    };
    resize(); readInk();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (document.hidden || now - lastDraw < 32) return;
      lastDraw = now;
      targetStrength = pointerInside ? 0.85 : 0;
      mouseX = pointerX; mouseY = pointerY;
      strength += (targetStrength - strength) * 0.06;
      gl.uniform1f(uTime, now / 1000);
      gl.uniform2f(uMouse, mouseX * ratio, field.height - mouseY * ratio);
      gl.uniform1f(uStrength, strength);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);

      const t = performance.now();
      points = points.filter((point) => t - point.t < 420);
      trailContext.clearRect(0, 0, viewWidth, viewHeight);
      trailContext.lineCap = "round";
      for (let i = 1; i < points.length; i += 1) {
        const before = points[i - 1], point = points[i];
        const age = (t - point.t) / 420;
        const width = (1 - age) * (9 - 0.11 * Math.min(Math.hypot(point.x - before.x, point.y - before.y), 60));
        if (width <= 0.2) continue;
        trailContext.strokeStyle = `rgba(${inkRgb[0]},${inkRgb[1]},${inkRgb[2]},${0.5 * (1 - age)})`;
        trailContext.lineWidth = width;
        trailContext.beginPath(); trailContext.moveTo(before.x, before.y); trailContext.lineTo(point.x, point.y); trailContext.stroke();
      }
      if (points.length < 2 && strength < 0.008) { trailContext.clearRect(0, 0, viewWidth, viewHeight); }
    };
    let points: { x: number; y: number; t: number }[] = [];
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clientX = event.clientX; clientY = event.clientY;
      updatePointerPosition();
      if (pointerInside) {
        points.push({ x: pointerX, y: pointerY, t: performance.now() });
        if (points.length > 60) points.shift();
      }
    };
    const onScroll = () => { updatePointerPosition(); };
    const inkObserver = new MutationObserver(readInk);
    inkObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame); inkObserver.disconnect();
      window.removeEventListener("pointermove", onPointer); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", resize);
      gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); if (buffer) gl.deleteBuffer(buffer);
      gl.clear(gl.COLOR_BUFFER_BIT); trailContext.clearRect(0, 0, viewWidth, viewHeight);
    };
  }, [enabled]);

  return <><canvas ref={fieldRef} className="hero-dot-field" aria-hidden="true" /><canvas ref={trailRef} className="hero-ink-trail" aria-hidden="true" /></>;
}

function HeroArtwork({ enabled }: { enabled: boolean }) {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const hero = layer?.closest<HTMLElement>(".hero");
    const image = layer?.querySelector<HTMLElement>(".hero-artwork-drift");
    if (!layer || !hero || !image) return;

    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      image.style.transform = "translate3d(0, 0, 0) scale(1.06)";
      return;
    }

    let pointerX = -1;
    let pointerY = -1;
    let frame = 0;
    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const paint = () => {
      frame = 0;
      const bounds = hero.getBoundingClientRect();
      const inside = hasFinePointer && pointerX >= bounds.left && pointerX <= bounds.right && pointerY >= bounds.top && pointerY <= bounds.bottom;
      const x = inside ? ((pointerX - bounds.left) / bounds.width - 0.5) * 22 : 0;
      const pointerYShift = inside ? ((pointerY - bounds.top) / bounds.height - 0.5) * 16 : 0;
      const progress = (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height);
      const scrollY = (progress - 0.5) * -48;
      image.style.transform = `translate3d(${x.toFixed(1)}px, ${(pointerYShift + scrollY).toFixed(1)}px, 0) scale(1.06)`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const onPointerMove = (event: PointerEvent) => { pointerX = event.clientX; pointerY = event.clientY; schedule(); };
    const onPointerLeave = () => { pointerX = -1; pointerY = -1; schedule(); };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    hero.addEventListener("pointerleave", onPointerLeave);
    schedule();
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      hero.removeEventListener("pointerleave", onPointerLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return (
    <div ref={layerRef} className="hero-character-art" aria-hidden="true">
      <svg className="hero-svg-filters" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <filter id="hero-water-wave" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.014" numOctaves="2" seed="4" result="waterNoise">
            <animate attributeName="baseFrequency" values="0.009 0.014;0.014 0.009;0.009 0.014" dur="8s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="waterNoise" scale="3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="hero-artwork-drift">
        <Image src="/images/sazzad-hero-character.png" alt="" fill priority sizes="(max-width: 620px) 95vw, (max-width: 900px) 78vw, 68vw" quality={90} />
      </div>
    </div>
  );
}

function PageViewCounter() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const globalWindow = window as typeof window & { __sazzadLastView?: string };
    const pagePath = pathname || "/";
    if (globalWindow.__sazzadLastView === pagePath) return;
    globalWindow.__sazzadLastView = pagePath;
    void fetch("/api/analytics/page-view", { method: "POST", keepalive: true }).catch(() => undefined);
  }, [pathname]);
  return null;
}

function ProjectArt({ project, index }: { project: PortfolioProject; index: number }) {
  return (
    <div className={`project-art art-${index + 1}`} role="img" aria-label={`${project.title} project artwork`}>
      <div className="art-grain" />
      {index === 0 ? <div className="edu-window"><span className="window-dots">● ● ●</span><b>STUDY / ROOM</b><i>Good work is shared.</i><div className="edu-lines"><span /><span /><span /></div><strong>EDU<br />COLLAB</strong></div> : null}
      {index === 1 ? <><div className="car-stamp">01 / BOOKING</div><svg className="car-svg" viewBox="0 0 480 190" aria-hidden="true"><path d="M57 127h36l30-58q8-15 27-15h151q18 0 30 16l38 57h39q14 0 14 14v18H45v-17q0-15 12-15Z" fill="none" stroke="currentColor" strokeWidth="7"/><path d="m139 71-24 53h243l-34-52q-6-9-19-9H158q-13 0-19 8Z" fill="none" stroke="currentColor" strokeWidth="5"/><circle cx="123" cy="159" r="23" fill="var(--paper)" stroke="currentColor" strokeWidth="7"/><circle cx="341" cy="159" r="23" fill="var(--paper)" stroke="currentColor" strokeWidth="7"/></svg><b className="car-title">CAR<br />RENTAL</b></> : null}
      {index === 2 ? <div className="game-card"><span>REVIEW / 03</span><strong>CHILL<br />GAMER</strong><i>★★★★★</i><small>PLAY · RATE · REPEAT</small></div> : null}
      {index > 2 ? <div className="generic-project-art"><span>BUILD NOTE / {String(index + 1).padStart(2, "0")}</span><strong>{project.title}</strong><i>{project.category}</i></div> : null}
      <span className="art-index">{String(index + 1).padStart(2, "0")}</span>
      {project.cover_url ? <img className="project-cover" src={project.cover_url} alt={`${project.title} cover`} /> : null}
    </div>
  );
}

function ProjectCard({ project, index }: { project: PortfolioProject; index: number }) {
  const details = project.details?.slice(0, 2) ?? [];
  const content = <>
    <ProjectArt project={project} index={index} />
    <div className="project-card-copy">
      <div className="project-kicker"><span>{String(index + 1).padStart(2, "0")} / {project.category}</span><span className="project-badge">Selected build</span></div>
      <h3>{project.title}</h3>
      <p className="project-summary">{project.summary}</p>
      <div className="project-detail-lines">{details.map((detail) => <p className="project-detail-line" key={detail}>{detail}</p>)}</div>
      <div className="tag-list">{project.stack.slice(0, 5).map((tag) => <span key={tag}>{tag}</span>)}</div>
      {(project.live_url || project.github_url) ? <div className="project-links">{project.live_url ? <a href={project.live_url} target="_blank" rel="noreferrer">Live site</a> : null}{project.github_url ? <a href={project.github_url} target="_blank" rel="noreferrer">Source code</a> : null}</div> : null}
    </div>
  </>;
  return (
    <article id={project.slug} className={`project-card project-card-${index + 1} reveal`}>
      <div className="project-card-static">{content}</div>
    </article>
  );
}

function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    }).catch(() => null);
    const result = await response?.json().catch(() => ({}));
    if (response?.ok) { formElement.reset(); setState("sent"); }
    else { setError(result?.error || "Message could not be sent. Please email me directly."); setState("error"); }
  }
  return (
    <form className="contact-form" onSubmit={submit}>
      <label>Name<input required name="name" minLength={2} maxLength={120} autoComplete="name" placeholder="Your name" /></label>
      <label>Email<input required type="email" name="email" maxLength={254} autoComplete="email" placeholder="you@example.com" /></label>
      <label>What are you building?<textarea required name="message" minLength={10} maxLength={5000} rows={4} placeholder="A few lines about the idea…" /></label>
      <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} name="website" autoComplete="off" /></label>
      <div className="form-bottom"><button className="parallelogram-button" disabled={state === "sending"} type="submit">{state === "sending" ? "SENDING…" : "SEND A NOTE"}</button><span aria-live="polite">{state === "sent" ? "Message saved — thank you." : state === "error" ? error : "Replies go to your email."}</span></div>
    </form>
  );
}

export default function PortfolioExperience({ projects, settings }: Props) {
  const [motionOn, setMotionOn] = useState(true);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const safeProjects = useMemo(() => projects.filter((item) => item.published !== false), [projects]);
  const nameParts = settings.displayName.trim().split(/\s+/);
  const firstName = nameParts[0] || "Sazzad";
  const restOfName = nameParts.slice(1).join(" ") || "Hossain";
  const surnameParts = restOfName.split(" ");
  const brandName = settings.displayName.toUpperCase().replace(/\s+/g, " / ");
  const introParts = settings.heroIntro.split(" — ");
  useEffect(() => {
    const updateHeader = () => setHeaderScrolled(window.scrollY > 8);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);
  return (
    <>
      <IntroLoader enabled={motionOn} displayName={settings.displayName} />
      <MotionEngine enabled={motionOn} />
      <CustomCursor enabled={motionOn} />
      <PageViewCounter />
      <header className={`site-header${headerScrolled ? " is-scrolled" : ""}`}>
        <a className="brand" href="#top" aria-label={`${settings.displayName} home`}><span className="brand-mark">SA</span><span>{brandName}</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#work"><span>02</span> Work</a><a href="#stack"><span>03</span> Stack</a><a href="#about"><span>04</span> About</a><a href="#contact"><span>08</span> Contact</a>
        </nav>
        <ThemeAndMotion motionOn={motionOn} setMotionOn={setMotionOn} />
      </header>
      <main id="top" className="font-body text-ink">
        <section className="hero section-paper" data-chapter="01">
          <HeroDotField enabled={motionOn} />
          <HeroArtwork enabled={motionOn} />
          <div className="hero-topline"><ChapterLabel number="01" title="THE OPENING" /><span className="hero-meta">{settings.heroLine}</span></div>
          <div className="hero-copy">
            <div className="hero-name-wrap">
              <span className="hero-red-stroke" aria-hidden="true" />
              <h1 className="hero-title"><span className="hero-word">{firstName}</span><span className="hero-word hero-outline">{restOfName}</span></h1>
            </div>
            <div className="hero-bottom">
              <div className="hero-intro"><p>{introParts.length > 1 ? <>{introParts[0]}<br /><em>{introParts.slice(1).join(" — ")}</em></> : settings.heroIntro}</p><div className="hero-actions"><a className="parallelogram-button hero-primary-button" href="#work" data-cursor-label="VIEW">VIEW THE WORK <span aria-hidden="true">→</span></a><a className="parallelogram-button hero-secondary-button" href="#contact" data-cursor-label="CONTACT">START A PROJECT</a></div></div>
              <div className="hero-facts"><div><span>ROLE</span><b>Frontend Developer</b></div><div><span>BASE</span><b>Dhaka, Bangladesh</b></div><div><span>FOCUS</span><b>React · Responsive UI · Product flows</b></div><div><span>STATUS</span><b className="status-copy"><i />{settings.availability}</b></div></div>
              <div className="hero-seal"><span>SA</span><small>VOL. 01<br />2026</small></div>
            </div>
          </div>
        </section>
        <div className="marquee-band" aria-label="Frontend development · React · thoughtful interfaces"><div className="marquee-track">{Array.from({ length: 4 }, (_, i) => <span key={i}>FRONTEND DEVELOPMENT <b>✦</b> REACT INTERFACES <b>✦</b> MADE WITH CARE <b>✦</b> DHAKA, BANGLADESH <b>✦</b></span>)}</div></div>

        <section id="work" className="work-section section-paper chapter-section" data-chapter="02">
          <div className="section-head"><div><ChapterLabel number="02" title="PROJECT ARCHIVE" /><h2>THINGS I <em>BUILT</em></h2><p className="section-intro">Projects shaped around clear interfaces, practical features, and useful details.</p></div><span className="ghost-number">02</span></div>
          <div className="projects-grid">{safeProjects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}</div>
          <div className="project-shelf"><div className="shelf-heading"><span>NOTES FROM THIS VOLUME</span><i /></div><div className="shelf-list">{safeProjects.map((project, index) => <a href={`#${project.slug}`} key={project.slug}><small>{String(index + 1).padStart(2, "0")}</small><strong>{project.title}</strong><span>{project.category}</span><b>VIEW</b></a>)}</div><div className="book-spines" aria-hidden="true"><span>EDU COLLAB</span><span>CAR RENTAL</span><span>CHILL GAMER</span></div></div>
        </section>

        <div className="marquee-band marquee-band-dark" aria-label="Build · learn · refine · ship"><div className="marquee-track reverse">{Array.from({ length: 4 }, (_, i) => <span key={i}>BUILD <b>✦</b> LEARN <b>✦</b> REFINE <b>✦</b> SHIP <b>✦</b> BUILD WITH PURPOSE <b>✦</b></span>)}</div></div>

        <section id="stack" className="stack-section chapter-section" data-chapter="03">
          <div className="stack-heading"><div><ChapterLabel number="03" title="TOOLS & PRACTICE" /><h2>THE <em>TOOLKIT</em></h2><p>Tools I use to turn a useful idea into a working interface.</p></div><span className="ghost-number">03</span></div>
          <div className="stack-rows">{stackLayers.map((layer, index) => <div className={`stack-row ${index === stackLayers.length - 1 ? "stack-row-accent" : ""}`} key={layer.name}><div className="stack-row-title"><span>{String(index + 1).padStart(2, "0")} / {layer.name.toUpperCase()}</span><h3>{layer.name}</h3><i>{layer.note}</i></div><div className="stack-row-tags">{layer.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><small className="stack-side-note">{["WHAT I WRITE", "WHAT PEOPLE TOUCH", "WHAT CONNECTS", "WHAT REMEMBERS", "HOW I WORK", "WHAT SHIPS"][index]}</small></div>)}</div>
        </section>

        <section id="about" className="about-section section-paper chapter-section" data-chapter="04">
          <div className="section-head"><div><ChapterLabel number="04" title="THE PERSON BEHIND THE PIXELS" /><h2>THE <em>MAKER</em></h2></div><span className="ghost-number">04</span></div>
          <div className="about-grid">
            <div className="about-card about-origin reveal"><div className="origin-art"><span>ঢাকা</span><svg viewBox="0 0 600 250" aria-hidden="true"><path d="M0 206 78 144l32 23 80-84 51 42 64-77 77 100 55-36 80 88 83-62v112H0Z" fill="currentColor"/><path d="M0 213h600M45 190v-42m28 42v-67m81 68v-98m77 98v-56m117 56v-112m64 111v-42m95 44v-74" stroke="var(--paper)" strokeWidth="4" opacity=".45"/></svg><small>BASED IN DHAKA, BANGLADESH</small></div><div className="about-card-copy"><span>01 / ORIGIN</span><h3>From an idea<br />to an interface.</h3><p>Frontend developer focused on making digital products feel clear, useful, and considered.</p></div></div>
            <div className="about-quote reveal"><span>“</span><blockquote>Good interfaces make the next step feel <em>obvious.</em></blockquote><p>My aim is to build the kind of experience people can understand, trust, and move through with ease.</p><small>{settings.displayName.toUpperCase()} · FRONTEND DEVELOPER</small></div>
            <div className="about-principles reveal"><span>02 / HOW I THINK</span><h3>Build to be used.</h3><p>I enjoy problem-solving, performance work, and learning new patterns. I bring an eye for detail to the small moments that make a product feel finished.</p><div className="principle-stamps"><b>CLARITY</b><b>CARE</b><b>CRAFT</b></div></div>
            <div className="about-languages reveal"><span>03 / LANGUAGES</span><div><strong>বাংলা</strong><small>Native</small></div><div><strong>English</strong><small>Conversational</small></div><i>Words that connect.</i></div>
          </div>
        </section>

        <section className="journey-section section-paper chapter-section" data-chapter="05">
          <div className="section-head"><div><ChapterLabel number="05" title="EDUCATION & PRACTICE" /><h2>ON THE <em>PATH</em></h2></div><span className="ghost-number">05</span></div>
          <div className="journey-list">
            <article className="journey-item reveal"><div className="journey-mark">01</div><div className="journey-main"><span>EDUCATION / MAY 2024</span><h3>B.Sc. Computer Science & Engineering</h3><p>Atish Dipankar University of Science & Technology</p><div className="journey-tags"><span>CGPA 3.2</span><span>COMPUTER SCIENCE</span></div></div><div className="journey-aside">ACADEMIC FOUNDATION<br />DHAKA, BANGLADESH</div></article>
            <article className="journey-item reveal"><div className="journey-mark">02</div><div className="journey-main"><span>PROJECT PRACTICE / INDEPENDENT BUILDS</span><h3>Learning through making</h3><p>Built learning, booking, and review experiences while sharpening frontend and full-stack skills.</p><div className="journey-tags"><span>EDU COLLAB</span><span>CAR RENTAL</span><span>CHILL GAMER</span></div></div><div className="journey-aside">PLAN · BUILD<br />REFINE · SHIP</div></article>
          </div>
        </section>

        <div className="ink-break" aria-hidden="true"><div className="ink-break-art"><svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMid slice"><path d="M0 240c124-72 170-65 289-14 95 41 148-97 251-72 76 18 97 83 193 30 132-74 176-10 267 22 136 48 235-76 440-110v204H0Z" fill="currentColor"/><path d="M0 230c98-22 149-120 241-126 63-4 80 87 149 66 62-19 97-118 180-116 70 2 92 88 159 82 76-7 125-84 204-68 69 14 96 82 157 83 80 2 128-92 224-98 56-4 82 28 126 36" fill="none" stroke="var(--paper)" strokeWidth="4" opacity=".8"/><circle cx="890" cy="95" r="44" fill="none" stroke="var(--paper)" strokeWidth="7"/><circle cx="890" cy="95" r="18" fill="var(--accent)"/></svg></div><div className="ink-break-caption">A GOOD IDEA DESERVES A CLEAR WAY THROUGH <b>✦</b> BUILT WITH CARE <b>✦</b> MADE TO BE USED</div></div>

        <section className="proof-section section-paper chapter-section" data-chapter="06">
          <div className="section-head"><div><ChapterLabel number="06" title="DETAILS IN THE BUILD" /><h2>PROOF IN <em>PRACTICE</em></h2><p className="section-intro">Small, specific choices from the projects that taught me the most.</p></div><span className="ghost-number">06</span></div>
          <div className="proof-grid">{projectProofs.map((proof) => <article className="proof-card reveal" key={proof.number}><div className="receipt-top"><span>BUILD NOTE / {proof.number}</span><span>SA — FIELD LOG</span></div><div className="proof-rule" /><small>{proof.project}</small><h3>{proof.title}</h3><p>{proof.text}</p><div className="proof-stamp">BUILT<br />WITH CARE</div><div className="receipt-bottom"><span>FRONTEND PRACTICE</span><span>VOL. 01</span></div></article>)}</div>
        </section>

        <div className="marquee-band marquee-band-red"><div className="marquee-track">{Array.from({ length: 4 }, (_, i) => <span key={i}>RESPONSIVE BUILDS <b>✦</b> USEFUL INTERACTIONS <b>✦</b> OPEN TO OPPORTUNITIES <b>✦</b></span>)}</div></div>

        <section id="services" className="services-section chapter-section" data-chapter="07">
          <div className="services-heading"><div><ChapterLabel number="07" title="WAYS I CAN HELP" /><h2>LET’S MAKE<br /><em>IT WORK.</em></h2><p>Frontend work grounded in clear user flows and a thoughtful finish.</p></div><span className="ghost-number">07</span><div className="services-seal"><span>READY</span><b>TO<br />BUILD</b><small>FRONTEND / PRODUCT UI</small></div></div>
          <div className="service-list">
            <article className="service-row reveal"><small>01</small><h3>Frontend development</h3><p>Responsive pages and product interfaces with React, HTML, CSS, and JavaScript.</p><span>REACT · HTML · CSS</span></article>
            <article className="service-row reveal"><small>02</small><h3>Product UI</h3><p>Thoughtful screens for onboarding, search, learning, booking, and review flows.</p><span>UI SYSTEMS · RESPONSIVE DESIGN</span></article>
            <article className="service-row reveal"><small>03</small><h3>Full-stack foundations</h3><p>Connect frontend experiences to APIs, authentication, and data layers.</p><span>NODE.JS · EXPRESS · MONGODB</span></article>
          </div>
          <a className="parallelogram-button dark-button" href="#contact">TELL ME ABOUT YOUR PROJECT</a>
        </section>

        <section id="contact" className="contact-section chapter-section" data-chapter="08">
          <div className="contact-background-art" aria-hidden="true"><svg viewBox="0 0 800 600"><path d="M469 48c-42 7-78 46-81 94-61-24-105 7-112 67-5 43 16 87 4 132-12 45-52 91-96 129 63-2 107-17 152-56-3 58-27 104-62 150 83-28 141-91 161-172 29 59 84 95 151 102-42-46-65-94-67-146 36 44 82 66 145 68-48-49-68-98-72-149-5-51 11-113-23-156-24-30-61-42-100-29Z" fill="currentColor"/></svg></div>
          <div className="contact-heading"><ChapterLabel number="08" title="GET IN TOUCH" /><h2>WHAT ARE YOU<br /><em>THINKING UP?</em></h2><p>Have an idea on your mind? Tell me what you’re trying to make and what would help it work well.</p><span className="ghost-number">08</span></div>
          <div className="contact-grid"><div className="contact-copy"><span>WRITE TO</span><a className="contact-email" href={`mailto:${settings.email}`}>{settings.email}</a><p>Based in Dhaka, Bangladesh<br /><a href="tel:+8801705799384">+880 1705-799384</a><br />{settings.availability}</p><div className="social-links"><a href="https://github.com/sazzadd" target="_blank" rel="noreferrer"><small>GITHUB</small><b>SAZZADD</b></a><a href="https://www.linkedin.com/in/sazzadador" target="_blank" rel="noreferrer"><small>LINKEDIN</small><b>SAZZADADOR</b></a></div></div><ContactForm /></div>
        </section>

        <footer className="book-footer"><div className="footer-top"><span className="footer-kanji">完</span><strong>VOL. 01 / COMPLETE</strong><div className="book-cover" aria-label="Volume one book cover"><span>SA / 01</span><b>{firstName}<br />{surnameParts[0]}{surnameParts.length > 1 ? <><br /><em>{surnameParts.slice(1).join(" ")}</em></> : null}</b><small>FRONTEND DEVELOPER</small><i>DHAKA · BANGLADESH</i></div></div><div className="footer-meta"><span>{settings.displayName.toUpperCase()}</span><span>FRONTEND DEVELOPER · DHAKA</span><span>© {new Date().getFullYear()} / ALL RIGHTS RESERVED</span><a href="#top">BACK TO THE OPENING</a></div></footer>
      </main>
    </>
  );
}
