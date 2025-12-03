import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertTimeEntrySchema, updateTimeEntrySchema, insertBreakSchema, updateBreakSchema } from "@shared/schema";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import createMemoryStore from "memorystore";
import { z } from "zod";

const MemoryStore = createMemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Session configuration
  const isProduction = process.env.NODE_ENV === "production";
  
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "kintai-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      store: new MemoryStore({
        checkPeriod: 86400000, // 24h
      }),
      cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
        secure: isProduction, // Use secure cookies in production
        sameSite: isProduction ? "none" : "lax", // Required for cross-site cookies
        httpOnly: true,
      },
      proxy: isProduction, // Trust the reverse proxy in production
    })
  );
  
  // Trust proxy for secure cookies in production
  if (isProduction) {
    app.set("trust proxy", 1);
  }

  app.use(passport.initialize());
  app.use(passport.session());

  // Passport configuration
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || user.password !== password) {
          return done(null, false, { message: "Invalid credentials" });
        }
        return done(null, user);
      } catch (err) {
        console.error("Authentication error:", err);
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Registration code for security
  const REGISTRATION_CODE = "2025TimeCard";

  // Auth routes
  app.post("/api/register", async (req, res) => {
    console.log("[REGISTER] Attempt with body keys:", Object.keys(req.body));
    
    try {
      const { registrationCode, ...userData } = req.body;
      
      // Validate registration code
      if (!registrationCode) {
        console.log("[REGISTER] Missing registration code");
        return res.status(403).json({ message: "Registration code is required" });
      }
      
      if (registrationCode !== REGISTRATION_CODE) {
        console.log("[REGISTER] Invalid registration code provided:", registrationCode);
        return res.status(403).json({ message: "Invalid registration code. Please check and try again." });
      }
      
      console.log("[REGISTER] Registration code valid, checking user data");

      // Validate required fields
      if (!userData.username || !userData.password || !userData.name) {
        console.log("[REGISTER] Missing required fields:", { 
          hasUsername: !!userData.username, 
          hasPassword: !!userData.password, 
          hasName: !!userData.name 
        });
        return res.status(400).json({ message: "Username, password, and name are required" });
      }

      const data = insertUserSchema.parse(userData);
      
      console.log("[REGISTER] Checking if username exists:", data.username);
      const existing = await storage.getUserByUsername(data.username);
      if (existing) {
        console.log("[REGISTER] Username already exists:", data.username);
        return res.status(400).json({ message: "This username is already taken. Please choose a different one." });
      }

      console.log("[REGISTER] Creating new user:", data.username);
      const user = await storage.createUser(data);
      console.log("[REGISTER] User created successfully:", user.id);
      
      req.login(user, (err) => {
        if (err) {
          console.error("[REGISTER] Login after registration failed:", err);
          return res.status(500).json({ message: "Account created but login failed. Please try logging in." });
        }
        console.log("[REGISTER] User logged in successfully");
        res.json({ user: { id: user.id, username: user.username, name: user.name, role: user.role } });
      });
    } catch (error: any) {
      console.error("[REGISTER] Error:", error?.message || error);
      console.error("[REGISTER] Stack:", error?.stack);
      
      if (error instanceof z.ZodError) {
        const fieldErrors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({ message: `Invalid input: ${fieldErrors}` });
      }
      
      // Check for database errors
      if (error?.code === '23505') {
        return res.status(400).json({ message: "This username is already taken." });
      }
      
      res.status(500).json({ message: `Registration failed: ${error?.message || 'Unknown error'}` });
    }
  });

  app.post("/api/login", (req, res, next) => {
    console.log("[LOGIN] Attempt for username:", req.body?.username);
    
    if (!req.body?.username || !req.body?.password) {
      console.log("[LOGIN] Missing credentials");
      return res.status(400).json({ message: "Username and password are required" });
    }
    
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        console.error("[LOGIN] Authentication error:", err?.message || err);
        return res.status(500).json({ message: `Authentication error: ${err?.message || 'Database connection issue'}` });
      }
      if (!user) {
        console.log("[LOGIN] Invalid credentials for:", req.body?.username);
        return res.status(401).json({ message: "Invalid username or password" });
      }
      req.login(user, (loginErr) => {
        if (loginErr) {
          console.error("[LOGIN] Session creation failed:", loginErr);
          return res.status(500).json({ message: "Login failed: Could not create session" });
        }
        console.log("[LOGIN] Success for user:", user.id);
        res.json({ user: { id: user.id, username: user.username, name: user.name, role: user.role } });
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/user", requireAuth, (req, res) => {
    const user = req.user as any;
    res.json({ user: { id: user.id, username: user.username, name: user.name, role: user.role } });
  });

  // Time entry routes
  app.get("/api/time-entries", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const entries = await storage.getTimeEntries(user.id);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch time entries" });
    }
  });

  app.get("/api/time-entries/today", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const date = new Date().toISOString().split('T')[0];
      const entry = await storage.getTodayEntry(user.id, date);
      res.json(entry || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch today's entry" });
    }
  });

  app.post("/api/time-entries", requireAuth, async (req, res) => {
    console.log("[TIME-ENTRY] POST body:", JSON.stringify(req.body));
    try {
      const user = req.user as any;
      const data = insertTimeEntrySchema.parse({
        ...req.body,
        userId: user.id,
      });
      console.log("[TIME-ENTRY] Parsed data:", JSON.stringify(data));
      
      const entry = await storage.createTimeEntry(data);
      console.log("[TIME-ENTRY] Created entry:", entry.id);
      res.json(entry);
    } catch (error: any) {
      console.error("[TIME-ENTRY] Create error:", error?.message || error);
      if (error instanceof z.ZodError) {
        console.error("[TIME-ENTRY] Validation errors:", JSON.stringify(error.errors));
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create time entry" });
    }
  });

  app.patch("/api/time-entries/:id", requireAuth, async (req, res) => {
    console.log("[TIME-ENTRY] PATCH id:", req.params.id, "body:", JSON.stringify(req.body));
    try {
      const data = updateTimeEntrySchema.parse({
        ...req.body,
        id: req.params.id,
      });
      console.log("[TIME-ENTRY] Parsed update data:", JSON.stringify(data));
      
      const entry = await storage.updateTimeEntry(data);
      console.log("[TIME-ENTRY] Updated entry:", entry.id);
      res.json(entry);
    } catch (error: any) {
      console.error("[TIME-ENTRY] Update error:", error?.message || error);
      if (error instanceof z.ZodError) {
        console.error("[TIME-ENTRY] Validation errors:", JSON.stringify(error.errors));
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update time entry" });
    }
  });

  // Break routes
  app.get("/api/time-entries/:timeEntryId/breaks", requireAuth, async (req, res) => {
    try {
      const breaks = await storage.getBreaks(req.params.timeEntryId);
      res.json(breaks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch breaks" });
    }
  });

  app.post("/api/time-entries/:timeEntryId/breaks", requireAuth, async (req, res) => {
    console.log("[BREAK] POST for entry:", req.params.timeEntryId, "body:", JSON.stringify(req.body));
    try {
      const data = insertBreakSchema.parse({
        ...req.body,
        timeEntryId: req.params.timeEntryId,
      });
      
      const breakEntry = await storage.createBreak(data);
      console.log("[BREAK] Created break:", breakEntry.id);
      res.json(breakEntry);
    } catch (error: any) {
      console.error("[BREAK] Create error:", error?.message || error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create break" });
    }
  });

  app.patch("/api/breaks/:id", requireAuth, async (req, res) => {
    console.log("[BREAK] PATCH id:", req.params.id, "body:", JSON.stringify(req.body));
    try {
      const data = updateBreakSchema.parse({
        ...req.body,
        id: req.params.id,
      });
      
      const breakEntry = await storage.updateBreak(data);
      console.log("[BREAK] Updated break:", breakEntry.id);
      res.json(breakEntry);
    } catch (error: any) {
      console.error("[BREAK] Update error:", error?.message || error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update break" });
    }
  });

  app.get("/api/time-entries/:timeEntryId/active-break", requireAuth, async (req, res) => {
    try {
      const activeBreak = await storage.getActiveBreak(req.params.timeEntryId);
      res.json(activeBreak || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch active break" });
    }
  });

  return httpServer;
}
