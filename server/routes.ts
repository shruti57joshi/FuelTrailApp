import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertProfileSchema, insertUserSessionSchema, insertResourceSchema, insertTaskSchema } from "@shared/schema";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const userWithProfile = await storage.getUserWithProfile(user.id);
      res.json({ user: userWithProfile });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Profile routes
  app.get("/api/profile/:userId", async (req, res) => {
    try {
      const profile = await storage.getProfile(req.params.userId);
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to get profile" });
    }
  });

  app.put("/api/profile/:userId", async (req, res) => {
    try {
      const profileData = insertProfileSchema.parse(req.body);
      const profile = await storage.updateProfile(req.params.userId, profileData);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(400).json({ message: "Invalid profile data" });
    }
  });

  app.post("/api/profile", async (req, res) => {
    try {
      const profileData = insertProfileSchema.parse(req.body);
      const profile = await storage.createProfile(profileData);
      res.json(profile);
    } catch (error) {
      res.status(400).json({ message: "Invalid profile data" });
    }
  });

  // Session routes
  app.get("/api/sessions", async (req, res) => {
    try {
      const sessions = await storage.getAllSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get sessions" });
    }
  });

  app.get("/api/sessions/progress/:userId", async (req, res) => {
    try {
      const sessions = await storage.getSessionsWithProgress(req.params.userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get session progress" });
    }
  });

  app.post("/api/sessions/progress", async (req, res) => {
    try {
      const userSessionData = insertUserSessionSchema.parse(req.body);
      const userSession = await storage.createUserSession(userSessionData);
      res.json(userSession);
    } catch (error) {
      res.status(400).json({ message: "Invalid session progress data" });
    }
  });

  app.put("/api/sessions/progress/:userId/:sessionId", async (req, res) => {
    try {
      const updates = req.body;
      const userSession = await storage.updateUserSession(req.params.userId, req.params.sessionId, updates);
      if (!userSession) {
        return res.status(404).json({ message: "User session not found" });
      }
      res.json(userSession);
    } catch (error) {
      res.status(400).json({ message: "Invalid session update data" });
    }
  });

  // Resource routes
  app.get("/api/resources", async (req, res) => {
    try {
      const resources = await storage.getAllResources();
      res.json(resources);
    } catch (error) {
      res.status(500).json({ message: "Failed to get resources" });
    }
  });

  app.post("/api/resources", async (req, res) => {
    try {
      const resourceData = insertResourceSchema.parse(req.body);
      const resource = await storage.createResource(resourceData);
      res.json(resource);
    } catch (error) {
      res.status(400).json({ message: "Invalid resource data" });
    }
  });

  // Admin routes
  app.get("/api/admin/users", async (req, res) => {
    try {
      const users = await storage.getAllUsersWithProfiles();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to get users" });
    }
  });

  // User sessions for tasks and reflections
  app.get("/api/user-sessions/:userId", async (req, res) => {
    try {
      const userSessions = await storage.getUserSessions(req.params.userId);
      res.json(userSessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user sessions" });
    }
  });

  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getAllTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to get tasks" });
    }
  });

  app.get("/api/tasks/user/:userId", async (req, res) => {
    try {
      const tasks = await storage.getTasksByUser(req.params.userId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user tasks" });
    }
  });

  app.get("/api/tasks/assigned-by/:assignerId", async (req, res) => {
    try {
      const tasks = await storage.getTasksAssignedBy(req.params.assignerId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to get assigned tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error) {
      res.status(400).json({ message: "Invalid task data" });
    }
  });

  app.put("/api/tasks/:taskId", async (req, res) => {
    try {
      const updates = req.body;
      const task = await storage.updateTask(req.params.taskId, updates);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(400).json({ message: "Invalid task update data" });
    }
  });

  app.delete("/api/tasks/:taskId", async (req, res) => {
    try {
      const success = await storage.deleteTask(req.params.taskId);
      if (!success) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
