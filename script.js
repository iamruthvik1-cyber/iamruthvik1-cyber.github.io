/* ==========================================================================
   PROJECT SOURCE CODES & ASCII BLUEPRINTS
   ========================================================================== */
const PROJECT_SOURCES = {
  "nextflow-annotation": {
    tag: "01 // BIOINFORMATICS WORKFLOW",
    title: "Kingdom-Aware Eukaryote & Fungal Genome Annotation Pipeline",
    repo: "https://github.com/iamruthvik1-cyber",
    filename: "main.nf (Nextflow DSL2)",
    asciiFilename: "pipeline_topology.ascii",
    source: `#!/usr/bin/env nextflow
nextflow.enable.dsl = 2

/*
 * Kingdom-Aware Eukaryotic & Fungal Annotation Pipeline
 * BNSB Lab, IIT Hyderabad — Nextflow / nf-core DSL2
 */

params.fasta   = "data/genomes/*.fa"
params.kingdom = "eukaryote" // "prokaryote" | "eukaryote" | "fungal"
params.outdir  = "results"

process CLASSIFY_AND_MASK {
    container 'quay.io/biocontainers/repeatmasker:4.1.5--pl5321hdfd78af_0'
    input:  path genome
    output: tuple val(genome.baseName), path("*.masked.fa")
    script:
    """
    RepeatMasker -pa \${task.cpus} -species fungi -xsmall \${genome}
    mv \${genome}.masked \${genome.baseName}.masked.fa
    """
}

process ANNOTATE_PROKARYOTE {
    container 'quay.io/biocontainers/prokka:1.14.6--pl5321hdfd78af_4'
    input:  tuple val(sample), path(masked_fa)
    output: path("\${sample}_prokka/*")
    script:
    """
    prokka --outdir \${sample}_prokka --prefix \${sample} --cpus \${task.cpus} \${masked_fa}
    """
}

process ANNOTATE_EUKARYOTE {
    container 'quay.io/biocontainers/funannotate:1.8.15--pyhdfd78af_0'
    input:  tuple val(sample), path(masked_fa)
    output: path("\${sample}_funannotate/*")
    script:
    """
    funannotate predict \\
        -i \${masked_fa} \\
        -o \${sample}_funannotate \\
        -s "\${sample}" \\
        --augustus_species generic \\
        --cpus \${task.cpus}
    """
}

workflow {
    genomes_ch = Channel.fromPath(params.fasta, checkIfExists: true)
    masked_ch  = CLASSIFY_AND_MASK(genomes_ch)

    if (params.kingdom == "prokaryote") {
        ANNOTATE_PROKARYOTE(masked_ch)
    } else {
        ANNOTATE_EUKARYOTE(masked_ch)
    }
}`
  },

  "cancer-gem": {
    tag: "02 // CANCER SYSTEMS BIOLOGY",
    title: "Context-Specific Cancer Metabolic Vulnerability Mapping",
    repo: "https://github.com/iamruthvik1-cyber",
    filename: "fba_essentiality_benchmark.py",
    asciiFilename: "fba_benchmark_flow.ascii",
    source: `"""
Context-Specific Cancer Metabolic Vulnerability Mapping
Disease Biology Lab — Human1 GEM + DepMap CRISPR Benchmark
"""

import cobra
import pandas as pd
from sklearn.metrics import roc_auc_score, average_precision_score

def load_context_gem(model_path: str, active_genes: set[str]) -> cobra.Model:
    """Constrain Human1 GEM using DepMap subtype expression."""
    model = cobra.io.read_sbml_model(model_path)
    for gene in model.genes:
        if gene.id not in active_genes:
            for rxn in gene.reactions:
                rxn.bounds = (0.0, 0.0)
    return model

def simulate_gene_knockouts(model: cobra.Model, target_genes: list[str]) -> pd.DataFrame:
    """Run in silico single-gene knockouts via Flux Balance Analysis (FBA)."""
    wt_growth = model.slim_optimize()
    records = []

    for gene_id in target_genes:
        with model:
            if gene_id in model.genes:
                model.genes.get_by_id(gene_id).knock_out()
            ko_growth = model.slim_optimize()
            essentiality = 1.0 - (ko_growth / wt_growth if wt_growth > 0 else 0.0)
            records.append({"gene": gene_id, "pred_essentiality": essentiality})

    return pd.DataFrame(records)

def benchmark_against_crispr(pred_df: pd.DataFrame, crispr_df: pd.DataFrame) -> dict:
    """Evaluate FBA predictions against DepMap CRISPR dependency ground truth."""
    merged = pred_df.merge(crispr_df, on="gene")
    y_true = (merged["chronos_score"] < -0.5).astype(int)
    y_score = merged["pred_essentiality"]

    return {
        "auroc": roc_auc_score(y_true, y_score),
        "auprc": average_precision_score(y_true, y_score),
    }`
  },

  "coral-reef": {
    tag: "03 // FULL-STACK & GEOSPATIAL ML",
    title: "Compound Coral-Reef Vulnerability & Early-Warning System",
    repo: "https://github.com/iamruthvik1-cyber/coral-reef-vulnerability-system",
    filename: "reef_risk_model.py",
    asciiFilename: "reef_gis_stack.ascii",
    source: `"""
Compound Coral-Reef Vulnerability & Early-Warning System
PyQGIS Spatial Feature Extraction + Random Forest Risk Classifier
Repo: github.com/iamruthvik1-cyber/coral-reef-vulnerability-system
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score

FEATURES = [
    "sst_anomaly_c",
    "degree_heating_weeks",
    "hydrodynamic_stress_idx",
    "benthic_cover_pct",
    "turbidity_kd490",
]

def train_vulnerability_model(dataset_csv: str) -> RandomForestClassifier:
    df = pd.read_csv(dataset_csv).dropna(subset=FEATURES + ["bleaching_risk"])
    X = df[FEATURES]
    y = df["bleaching_risk"]

    clf = RandomForestClassifier(
        n_estimators=300,
        max_depth=10,
        class_weight="balanced",
        random_state=42,
    )

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    f1_scores = cross_val_score(clf, X, y, cv=cv, scoring="f1_weighted")
    print(f"5-Fold Weighted F1: {np.mean(f1_scores):.3f}")

    clf.fit(X, y)
    return clf`
  },

  "bnsb-web": {
    tag: "04 // SCIENTIFIC WEB ENGINEERING",
    title: "BNSB Lab Website — Biological Networks & Systems Biology Lab",
    repo: "https://github.com/iamruthvik1-cyber/BNSB-Lab-Website-",
    filename: "network_hero_config.js",
    asciiFilename: "bnsb_portal.ascii",
    source: `/**
 * BNSB Lab Portal — IIT Hyderabad
 * Official Website for Dr. Abhishek Subramanian's Lab
 * Repo: github.com/iamruthvik1-cyber/BNSB-Lab-Website-
 */

export const LAB_RESEARCH_THEMES = [
  {
    id: "metabolic-networks",
    title: "Genome-Scale Metabolic Modelling",
    focus: "Constraint-based FBA & tissue-specific GEM reconstruction",
    tools: ["COBRApy", "Human1", "MATLAB"],
  },
  {
    id: "annotation-pipelines",
    title: "Reproducible Bioinformatics Workflows",
    focus: "Kingdom-aware eukaryotic & fungal genome annotation",
    tools: ["Nextflow DSL2", "nf-core", "Funannotate"],
  },
  {
    id: "regulatory-graphs",
    title: "Biological Network Visualization",
    focus: "Systems-level inference of gene & metabolic interactions",
    tools: ["Python", "NetworkX", "Cytoscape"],
  },
];`
  },

  "whole-brain": {
    tag: "05 // COMPUTATIONAL NEUROSCIENCE",
    title: "Whole-Brain Emulation (WBE) & Spiking Connectome Simulation",
    repo: "https://github.com/iamruthvik1-cyber",
    filename: "wbe_connectome_sim.py",
    asciiFilename: "connectome_wbe.ascii",
    source: `"""
Whole-Brain Emulation (WBE) & Spiking Connectome Simulation
Leaky Integrate-and-Fire (LIF) Population Dynamics over Connectome Matrix W
"""

import numpy as np

def simulate_connectome(
    W: np.ndarray,
    steps: int = 1000,
    dt: float = 0.5,
    tau_m: float = 20.0,
    v_rest: float = -65.0,
    v_thresh: float = -50.0,
    v_reset: float = -70.0,
    i_ext: float = 1.8,
) -> np.ndarray:
    """Simulate whole-network spiking activity across N connectome nodes."""
    n_neurons = W.shape[0]
    v = np.full(n_neurons, v_rest, dtype=np.float64)
    spikes_history = np.zeros((steps, n_neurons), dtype=np.uint8)
    s_prev = np.zeros(n_neurons, dtype=np.float64)

    for t in range(steps):
        i_syn = W @ s_prev
        dv = (-(v - v_rest) + i_syn + i_ext) * (dt / tau_m)
        v += dv

        fired = v >= v_thresh
        spikes_history[t, fired] = 1
        v[fired] = v_reset
        s_prev = fired.astype(np.float64)

    return spikes_history`
  }
};

/* ==========================================================================
   DOM READY
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initCustomCursor();
  initStrangerThingsIntro();
  initThemeToggle();
  initVanta();
  initLenisAndGSAP();
  initMicroInteractions();
  initMobileDrawer();
  initScrollSpy();
  initAsciiCopyButtons();
  initCodeModal();
  initContactCopy();
});

/* ==========================================================================
   1. CUSTOM CURSOR (GPU-composited, zero-flicker)
   ========================================================================== */
function initCustomCursor() {
  const cur = document.getElementById("cur");
  const ring = document.getElementById("cur-ring");
  if (!cur || !ring) return;

  const supportsHover = window.matchMedia("(hover: hover)").matches;
  if (!supportsHover) return;

  const interactiveSelector = "a, button, .contact-card, .code-trigger, input, textarea";
  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let hasMoved = false;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!hasMoved) {
      hasMoved = true;
      ringX = mouseX;
      ringY = mouseY;
      document.body.classList.add("has-custom-cursor");
      cur.classList.add("visible");
      ring.classList.add("visible");
    }

    cur.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

    const isInteractive = Boolean(e.target && e.target.closest && e.target.closest(interactiveSelector));
    cur.classList.toggle("curbig", isInteractive);
    ring.classList.toggle("curbig", isInteractive);
  }, { passive: true });

  document.documentElement.addEventListener("mouseleave", () => {
    cur.classList.remove("visible");
    ring.classList.remove("visible");
  });

  document.documentElement.addEventListener("mouseenter", () => {
    if (hasMoved) {
      cur.classList.add("visible");
      ring.classList.add("visible");
    }
  });

  function animateRing() {
    if (hasMoved) {
      ringX += (mouseX - ringX) * 0.24;
      ringY += (mouseY - ringY) * 0.24;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    }
    requestAnimationFrame(animateRing);
  }
  animateRing();
}

/* ==========================================================================
   1b. STRANGER THINGS NAME INTRO + REPLAY
   ========================================================================== */
function initStrangerThingsIntro() {
  const stage = document.getElementById("heroNameStage");
  const replayBtn = document.getElementById("replayIntroBtn");
  if (!stage) return;

  let doneTimer = null;

  function playIntro() {
    clearTimeout(doneTimer);
    stage.classList.remove("st-playing", "st-done");
    void stage.offsetWidth; // force reflow for clean replay
    stage.classList.add("st-playing");
    doneTimer = setTimeout(() => {
      stage.classList.remove("st-playing");
      stage.classList.add("st-done");
    }, 2600);
  }

  playIntro();
  replayBtn?.addEventListener("click", playIntro);
}

/* ==========================================================================
   2. THEME TOGGLE (Dark: halilcolak / Light: chernobayv)
   ========================================================================== */
function initThemeToggle() {
  const root = document.documentElement;
  const desktopBtn = document.getElementById("themeToggle");
  const topBtn = document.getElementById("themeToggleTop");
  const mobileBtn = document.getElementById("themeToggleMobile");
  const label = document.getElementById("themeLabel");
  const topLabel = document.getElementById("themeLabelTop");

  let saved = null;
  try {
    saved = localStorage.getItem("rj-portfolio-theme");
  } catch {}

  if (saved === "light" || saved === "dark") {
    root.setAttribute("data-theme", saved);
  } else {
    root.setAttribute("data-theme", "light");
  }
  updateThemeLabel();

  function toggleTheme() {
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("rj-portfolio-theme", next);
    } catch {}
    updateThemeLabel();
    initVanta();
  }

  function updateThemeLabel() {
    const isLight = root.getAttribute("data-theme") === "light";
    const nextText = isLight ? "dark mode" : "light mode";
    if (label) label.textContent = nextText;
    if (topLabel) topLabel.textContent = nextText;
  }

  desktopBtn?.addEventListener("click", toggleTheme);
  topBtn?.addEventListener("click", toggleTheme);
  mobileBtn?.addEventListener("click", toggleTheme);
}

/* ==========================================================================
   3. MOBILE DRAWER
   ========================================================================== */
function initMobileDrawer() {
  const menuBtn = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  if (!menuBtn || !drawer) return;

  menuBtn.addEventListener("click", () => {
    const isOpen = drawer.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.textContent = isOpen ? "close" : "menu";
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      drawer.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.textContent = "menu";
    });
  });
}

/* ==========================================================================
   4. SCROLL-SPY SIDENAV
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".sidenav-links .nav-link");
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.section === id);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* ==========================================================================
   5. INLINE ASCII COPY BUTTONS
   ========================================================================== */
function initAsciiCopyButtons() {
  document.querySelectorAll("[data-copy-ascii]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-copy-ascii");
      const pre = document.getElementById(`ascii-${id}`);
      if (!pre) return;

      await copyText(pre.textContent || "");
      showToast("ASCII blueprint copied to clipboard");
    });
  });

  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const el = document.getElementById(targetId);
      if (!el) return;

      await copyText(el.textContent || "");
      showToast("IG ASCII art copied to clipboard");
    });
  });

  document.querySelectorAll("[data-copy-file]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const filePath = btn.getAttribute("data-copy-file");
      if (!filePath) return;
      try {
        const res = await fetch(filePath);
        const text = await res.text();
        await copyText(text);
        showToast("Source code copied to clipboard");
      } catch {
        showToast("Open via local server / GitHub Pages to copy file source");
      }
    });
  });
}

/* ==========================================================================
   6. INTERACTIVE ASCII & SOURCE CODE MODAL
   ========================================================================== */
function initCodeModal() {
  const modal = document.getElementById("codeModal");
  const closeBtn = document.getElementById("closeModalBtn");
  const tagEl = document.getElementById("modalTag");
  const titleEl = document.getElementById("modalTitle");
  const filenameEl = document.getElementById("modalFilename");
  const contentEl = document.getElementById("modalCodeContent");
  const repoLinkEl = document.getElementById("modalRepoLink");
  const copyBtn = document.getElementById("copyModalCodeBtn");
  const tabs = document.querySelectorAll(".modal-tab");

  if (!modal) return;

  let activeProjectKey = null;
  let activeTab = "source";

  function renderModalContent() {
    if (!activeProjectKey) return;
    const data = PROJECT_SOURCES[activeProjectKey];
    if (!data) return;

    tagEl.textContent = data.tag;
    titleEl.textContent = data.title;
    repoLinkEl.href = data.repo;

    if (activeTab === "source") {
      filenameEl.textContent = data.filename;
      contentEl.textContent = data.source;
    } else {
      filenameEl.textContent = data.asciiFilename;
      const asciiEl = document.getElementById(`ascii-${activeProjectKey}`);
      contentEl.textContent = asciiEl ? asciiEl.textContent : "";
    }
  }

  function openModal(projectKey) {
    if (!PROJECT_SOURCES[projectKey]) return;
    activeProjectKey = projectKey;
    activeTab = "source";

    tabs.forEach((t) => {
      const isSource = t.dataset.tab === "source";
      t.classList.toggle("active", isSource);
      t.setAttribute("aria-selected", String(isSource));
    });

    renderModalContent();
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.getAttribute("data-open-modal"));
    });
  });

  document.querySelectorAll("[data-open-file]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const filePath = btn.getAttribute("data-open-file");
      const fileTitle = btn.getAttribute("data-file-title") || "ASCII Artwork Source";
      if (!filePath) return;

      activeProjectKey = null;
      tagEl.textContent = "ASCII // SOURCE CODE";
      titleEl.textContent = fileTitle;
      filenameEl.textContent = filePath.replace("./ascii/", "");
      repoLinkEl.href = filePath;
      repoLinkEl.textContent = "open live ↗";

      tabs.forEach((t) => {
        const isSource = t.dataset.tab === "source";
        t.classList.toggle("active", isSource);
        t.setAttribute("aria-selected", String(isSource));
      });

      contentEl.textContent = "Loading source code...";
      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      try {
        const res = await fetch(filePath);
        const text = await res.text();
        contentEl.textContent = text;
      } catch {
        contentEl.textContent =
          `/* Unable to fetch ${filePath} over file:// due to browser CORS.\n` +
          ` * Host on GitHub Pages or run: python3 -m http.server 8080\n` +
          ` * Or click "open live ↗" / "download .html" directly. */`;
      }
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTab = tab.dataset.tab || "source";
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderModalContent();
    });
  });

  copyBtn?.addEventListener("click", async () => {
    await copyText(contentEl.textContent || "");
    showToast(activeTab === "source" ? "Source code copied" : "ASCII blueprint copied");
  });

  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}

/* ==========================================================================
   7. CONTACT HANDLE COPY & TOAST
   ========================================================================== */
function initContactCopy() {
  const btn = document.getElementById("copyHandleBtn");
  const status = document.getElementById("copyHandleStatus");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    await copyText("iamruthvik1-cyber");
    if (status) status.textContent = "Copied: iamruthvik1-cyber ✓";
    showToast("GitHub handle copied: iamruthvik1-cyber");
    setTimeout(() => {
      if (status) status.textContent = "Click to copy GitHub handle";
    }, 2500);
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

/* ==========================================================================
   8. VANTA.JS 3D BIOLOGICAL / NEURAL NETWORK BACKGROUND
   ========================================================================== */
let vantaEffect = null;

function initVanta() {
  const el = document.getElementById("vanta-bg");
  if (!el || typeof window.VANTA === "undefined" || !window.VANTA.NET) return;

  if (vantaEffect) {
    vantaEffect.destroy();
    vantaEffect = null;
  }

  const isLight = document.documentElement.getAttribute("data-theme") === "light";

  try {
    vantaEffect = window.VANTA.NET({
      el,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      scale: 1.0,
      scaleMobile: 1.0,
      color: isLight ? 0xea580c : 0xf97316,
      backgroundColor: isLight ? 0xffffff : 0x09090b,
      points: 9.0,
      maxDistance: 21.0,
      spacing: 18.0,
    });
  } catch {
    // Gracefully skip if WebGL is unavailable
  }
}

/* ==========================================================================
   9. LENIS INERTIAL SCROLL + GSAP SCROLLTRIGGER CHOREOGRAPHY
   ========================================================================== */
function initLenisAndGSAP() {
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";

  if (hasGSAP && hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  let lenis = null;
  if (hasLenis) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    if (hasGSAP && hasScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // Smooth anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -20 });
        }
      });
    });
  }

  if (!hasGSAP || !hasScrollTrigger) return;
  const { gsap } = window;

  // Top Scroll Progress Hairline
  const progressBar = document.getElementById("scrollProgress");
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.25,
      },
    });
  }

  // Choreographed Section Headers
  gsap.utils.toArray(".section-head").forEach((head) => {
    gsap.from(head, {
      y: 26,
      opacity: 0,
      duration: 0.75,
      ease: "power3.out",
      scrollTrigger: {
        trigger: head,
        start: "top 86%",
        once: true,
      },
    });
  });

  // Staggered Cards (Projects, IG ASCII Artworks, Experience, Expertise)
  const revealGroups = [".project-card", ".ig-card", ".exp-item", ".expertise-card", ".stack-row"];
  revealGroups.forEach((selector) => {
    const items = gsap.utils.toArray(selector);
    if (!items.length) return;

    items.forEach((item, idx) => {
      gsap.from(item, {
        y: 28,
        opacity: 0,
        duration: 0.7,
        delay: (idx % 3) * 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: item,
          start: "top 88%",
          once: true,
        },
      });
    });
  });
}

/* ==========================================================================
   10. UNDERRATED MICRO-UI: MAGNETIC BUTTONS, 3D SPOTLIGHT TILT & SCRAMBLE
   ========================================================================== */
function initMicroInteractions() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";

  // 1. Radial Spotlight & Subtle 3D Tilt on Cards
  if (isFinePointer) {
    document.querySelectorAll(".project-card, .ig-card, .expertise-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);

        if (hasGSAP && !card.classList.contains("expertise-card")) {
          const rx = ((y - rect.height / 2) / rect.height) * -3.5;
          const ry = ((x - rect.width / 2) / rect.width) * 3.5;
          window.gsap.to(card, {
            rotateX: rx,
            rotateY: ry,
            transformPerspective: 900,
            duration: 0.35,
            ease: "power2.out",
          });
        }
      });

      card.addEventListener("mouseleave", () => {
        if (hasGSAP && !card.classList.contains("expertise-card")) {
          window.gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.55,
            ease: "power3.out",
          });
        }
      });
    });

    // 2. Magnetic Pull on Primary CTAs & Theme Pill
    if (hasGSAP) {
      document.querySelectorAll(".btn-primary, .theme-pill-top").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
          window.gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: "power2.out" });
        });
        btn.addEventListener("mouseleave", () => {
          window.gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" });
        });
      });
    }
  }

  // 3. Monospace Kinetic Scramble on Sidenav Links
  const glyphs = "abcdefghijklmnopqrstuvwxyz0123456789/_";
  document.querySelectorAll(".sidenav-links .nav-link").forEach((link) => {
    const original = link.textContent.trim();
    let frame = null;

    link.addEventListener("mouseenter", () => {
      let iter = 0;
      clearInterval(frame);
      frame = setInterval(() => {
        link.textContent = original
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < iter) return original[i];
            return glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join("");
        iter += 0.6;
        if (iter >= original.length) {
          clearInterval(frame);
          link.textContent = original;
        }
      }, 24);
    });
  });
}
