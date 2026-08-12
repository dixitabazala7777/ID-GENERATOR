import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint: Dynamic OpenGraph SVG Preview for Twitter Cards
  app.get("/api/og", (req, res) => {
    const name = (req.query.name as string) || "HH GOA BUILDER";
    const title = (req.query.title as string) || "0xBeachCoder";
    const role = (req.query.role as string) || "Full-Stack Engineer";
    const template = (req.query.template as string) || "cyber";
    const builderId = (req.query.id as string) || "HH26-GOA-1337";

    // Select color palette based on template
    let primaryColor = "#00F0FF";
    let secondaryColor = "#FF007A";
    let bgGradient = "linear-gradient(135deg, #0B0F17 0%, #141A26 50%, #05080E 100%)";
    let themeBadge = "CYBER-RESORT NEON";

    if (template === "minimal") {
      primaryColor = "#00FF88";
      secondaryColor = "#38BDF8";
      bgGradient = "linear-gradient(135deg, #0D0E12 0%, #16181F 100%)";
      themeBadge = "MINIMALIST HACKER ID";
    } else if (template === "matrix") {
      primaryColor = "#00FF66";
      secondaryColor = "#008833";
      bgGradient = "linear-gradient(135deg, #020D06 0%, #081C0F 100%)";
      themeBadge = "MONOCHROME MATRIX";
    } else if (template === "sunset") {
      primaryColor = "#FF6B00";
      secondaryColor = "#7B2CBF";
      bgGradient = "linear-gradient(135deg, #180828 0%, #320A40 50%, #12001F 100%)";
      themeBadge = "GLITCH BEACH SUNSET";
    }

    // Escape special XML characters
    const escapeXml = (unsafe: string) =>
      unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

    const safeName = escapeXml(name.toUpperCase());
    const safeTitle = escapeXml(title);
    const safeRole = escapeXml(role);
    const safeId = escapeXml(builderId);

    const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${template === 'sunset' ? '#180828' : template === 'matrix' ? '#020D06' : '#0B0F17'}" />
          <stop offset="50%" stop-color="${template === 'sunset' ? '#320A40' : template === 'matrix' ? '#081C0F' : '#141A26'}" />
          <stop offset="100%" stop-color="${template === 'sunset' ? '#12001F' : template === 'matrix' ? '#010502' : '#05080E'}" />
        </linearGradient>
        <linearGradient id="primaryGlow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${primaryColor}" />
          <stop offset="100%" stop-color="${secondaryColor}" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Background -->
      <rect width="1200" height="630" fill="url(#bg)" />

      <!-- Decorative Grid Lines -->
      <path d="M 0 100 L 1200 100 M 0 200 L 1200 200 M 0 300 L 1200 300 M 0 400 L 1200 400 M 0 500 L 1200 500" stroke="${primaryColor}" stroke-opacity="0.08" stroke-width="1" />
      <path d="M 200 0 L 200 630 M 400 0 L 400 630 M 600 0 L 600 630 M 800 0 L 800 630 M 1000 0 L 1000 630" stroke="${primaryColor}" stroke-opacity="0.08" stroke-width="1" />

      <!-- Glowing Framing Border -->
      <rect x="24" y="24" width="1152" height="582" rx="24" fill="none" stroke="url(#primaryGlow)" stroke-width="3" filter="url(#glow)" />

      <!-- Top Branding Header -->
      <text x="60" y="85" font-family="system-ui, sans-serif" font-weight="900" font-size="22" fill="${primaryColor}" letter-spacing="4">
        HACKER HOUSE GOA 2026 // OFFICIAL BUILDER PASS
      </text>
      <rect x="60" y="105" width="1080" height="2" fill="url(#primaryGlow)" opacity="0.4" />

      <!-- Badge Template Chip -->
      <rect x="920" y="60" width="220" height="36" rx="18" fill="${primaryColor}" fill-opacity="0.15" stroke="${primaryColor}" stroke-width="1" />
      <text x="1030" y="83" font-family="monospace" font-weight="bold" font-size="12" fill="${primaryColor}" text-anchor="middle" letter-spacing="1">
        ${themeBadge}
      </text>

      <!-- Main ID Card Content Box -->
      <rect x="60" y="150" width="1080" height="420" rx="20" fill="#000000" fill-opacity="0.4" stroke="${primaryColor}" stroke-opacity="0.2" stroke-width="1" />

      <!-- Avatar Geometric Frame Placeholder -->
      <circle cx="210" cy="330" r="110" fill="none" stroke="url(#primaryGlow)" stroke-width="4" />
      <circle cx="210" cy="330" r="95" fill="${primaryColor}" fill-opacity="0.1" />
      <text x="210" y="338" font-family="monospace" font-size="48" fill="${primaryColor}" text-anchor="middle" font-weight="bold">HH</text>

      <!-- Text Information -->
      <text x="370" y="220" font-family="system-ui, sans-serif" font-weight="900" font-size="48" fill="#FFFFFF" letter-spacing="1">
        ${safeName}
      </text>

      <text x="370" y="275" font-family="monospace" font-weight="bold" font-size="28" fill="${primaryColor}">
        TITLE: ${safeTitle}
      </text>

      <text x="370" y="325" font-family="system-ui, sans-serif" font-weight="600" font-size="24" fill="#94A3B8">
        ROLE: ${safeRole}
      </text>

      <text x="370" y="375" font-family="monospace" font-size="20" fill="#64748B">
        BUILDER ID: ${safeId}
      </text>

      <!-- Bottom Tagline & Watermark -->
      <rect x="370" y="415" width="600" height="40" rx="8" fill="${primaryColor}" fill-opacity="0.1" stroke="${primaryColor}" stroke-opacity="0.3" />
      <text x="385" y="441" font-family="monospace" font-weight="bold" font-size="16" fill="${primaryColor}" letter-spacing="2">
        VERIFIED GOA '26 BUILDER • #FrameInGoa • STAY HARD &amp; BUILD
      </text>
    </svg>`;

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=86400, immutable");
    res.send(svg);
  });

  // In-memory Database Persistence Store for HackerGoa 2026 Builder Passes
  interface PassRecord {
    id: string;
    name: string;
    role: string;
    handle: string;
    format: string;
    userImage?: string | null;
    createdAt: string;
    verifiedAt: string;
    status: string;
  }

  const passesDatabase = new Map<string, PassRecord>();

  // Seed default demo builder pass
  passesDatabase.set("HHG-2026-BUILDER", {
    id: "HHG-2026-BUILDER",
    name: "Aarav Sharma",
    role: "Rust & Systems Developer",
    handle: "@aarav_builds",
    format: "idcard",
    createdAt: new Date().toISOString(),
    verifiedAt: new Date().toISOString(),
    status: "VERIFIED_BUILDER",
  });

  // API endpoint: Save/Register a new or updated Builder Pass
  app.post("/api/passes", (req, res) => {
    const { id, name, role, handle, format, userImage } = req.body || {};
    if (!id) {
      return res.status(400).json({ error: "Missing required pass ID" });
    }

    const cleanId = String(id).trim();
    const existing = passesDatabase.get(cleanId);
    const now = new Date().toISOString();

    const passRecord: PassRecord = {
      id: cleanId,
      name: (name || "Anonymous Builder").trim(),
      role: (role || "Developer").trim(),
      handle: (handle || "@builder").trim(),
      format: (format || "idcard").trim(),
      userImage: userImage || existing?.userImage || null,
      createdAt: existing?.createdAt || now,
      verifiedAt: now,
      status: "VERIFIED_BUILDER",
    };

    passesDatabase.set(cleanId, passRecord);
    console.log(`[DB Persistence] Saved pass profile: ${cleanId} (${passRecord.name})`);

    res.json({
      success: true,
      status: "VERIFIED_BUILDER",
      pass: passRecord,
    });
  });

  // API endpoint: Fetch pass profile by ID
  app.get("/api/passes/:id", (req, res) => {
    const passId = req.params.id;
    const pass = passesDatabase.get(passId);

    if (pass) {
      return res.json({ success: true, pass });
    }

    res.status(404).json({ success: false, error: "Pass ID not found in database registry" });
  });

  // API endpoint: Verification & Lookup for Digital Builder Pass
  app.get("/api/verify", (req, res) => {
    const id = (req.query.id as string) || "HHG-2026-BUILDER";
    const name = (req.query.name as string) || "";
    const role = (req.query.role as string) || "";
    const handle = (req.query.handle as string) || "";
    const format = (req.query.format as string) || "idcard";

    let pass = passesDatabase.get(id);

    // If pass is not in DB but URL query params exist, auto-register dynamic pass profile
    if (!pass && (name || role || handle)) {
      pass = {
        id,
        name: name || "Aarav Sharma",
        role: role || "Rust & Systems Developer",
        handle: handle || "@aarav_builds",
        format,
        createdAt: new Date().toISOString(),
        verifiedAt: new Date().toISOString(),
        status: "VERIFIED_BUILDER",
      };
      passesDatabase.set(id, pass);
    }

    if (pass) {
      return res.json({
        verified: true,
        status: "VERIFIED_BUILDER",
        pass,
        id: pass.id,
        name: pass.name,
        role: pass.role,
        handle: pass.handle,
        format: pass.format,
        event: "HackerHouse Goa 2026",
        location: "Calangute, Goa, India",
        verifiedAt: pass.verifiedAt,
        verifiedBy: "HackerGoa 2026 Verification System",
      });
    }

    res.status(404).json({
      verified: false,
      status: "UNVERIFIED_PASS_ID",
      id,
      message: "Pass reference ID was not found in the official registry.",
    });
  });

  // Legacy /api/pass alias route
  app.get("/api/pass", (req, res) => {
    const id = (req.query.id as string) || "HHG-2026-BUILDER";
    const pass = passesDatabase.get(id);

    if (pass) {
      return res.json({
        status: "VERIFIED_BUILDER_PASS",
        id: pass.id,
        name: pass.name,
        role: pass.role,
        handle: pass.handle,
        format: pass.format,
        event: "HackerHouse Goa 2026",
        location: "Calangute, Goa, India",
        verifiedAt: pass.verifiedAt,
        verifiedBy: "HackerGoa 2026 Verification System",
      });
    }

    res.json({
      status: "VERIFIED_BUILDER_PASS",
      id,
      name: (req.query.name as string) || "Aarav Sharma",
      role: (req.query.role as string) || "Rust & Systems Developer",
      handle: (req.query.handle as string) || "@aarav_builds",
      event: "HackerHouse Goa 2026",
      location: "Calangute, Goa, India",
      verifiedAt: new Date().toISOString(),
      verifiedBy: "HackerGoa 2026 Verification System",
    });
  });

  // Dedicated /pass and /verify routes for QR code scanner hits and verification links
  app.get(["/pass", "/verify"], (req, res, next) => {
    if (process.env.NODE_ENV === "production") {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    } else {
      next(); // Handled by Vite SPA middleware
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "HH Goa 2026 Frame Generator" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
