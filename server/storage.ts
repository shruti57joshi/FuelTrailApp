import { type User, type InsertUser, type Profile, type InsertProfile, type Session, type InsertSession, type UserSession, type InsertUserSession, type Resource, type InsertResource, type Task, type InsertTask, type UserWithProfile, type SessionWithProgress, type TaskWithAssignee } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Profile management
  getProfile(userId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, profile: Partial<InsertProfile>): Promise<Profile | undefined>;
  
  // Session management
  getAllSessions(): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  
  // User session progress
  getUserSessions(userId: string): Promise<UserSession[]>;
  getUserSession(userId: string, sessionId: string): Promise<UserSession | undefined>;
  createUserSession(userSession: InsertUserSession): Promise<UserSession>;
  updateUserSession(userId: string, sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession | undefined>;
  
  // Resources
  getAllResources(): Promise<Resource[]>;
  createResource(resource: InsertResource): Promise<Resource>;
  
  // Tasks
  getAllTasks(): Promise<Task[]>;
  getTasksByUser(userId: string): Promise<Task[]>;
  getTasksAssignedBy(assignerId: string): Promise<TaskWithAssignee[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(taskId: string, updates: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(taskId: string): Promise<boolean>;
  
  // Combined data
  getUserWithProfile(userId: string): Promise<UserWithProfile | undefined>;
  getSessionsWithProgress(userId: string): Promise<SessionWithProgress[]>;
  getAllUsersWithProfiles(): Promise<UserWithProfile[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private profiles: Map<string, Profile>;
  private sessions: Map<string, Session>;
  private userSessions: Map<string, UserSession>;
  private resources: Map<string, Resource>;
  private tasks: Map<string, Task>;

  constructor() {
    this.users = new Map();
    this.profiles = new Map();
    this.sessions = new Map();
    this.userSessions = new Map();
    this.resources = new Map();
    this.tasks = new Map();
    
    // Initialize with demo data
    this.initializeData();
  }

  private initializeData() {
    // Create demo user
    const demoUser: User = {
      id: "user-1",
      email: "admin@fuel.com",
      password: "password123",
      name: "Sarah Chen",
      role: "MT"
    };
    this.users.set(demoUser.id, demoUser);

    // Create demo profile
    const demoProfile: Profile = {
      id: "profile-1",
      userId: "user-1",
      college: "Stanford University",
      location: "San Francisco, CA",
      domain: "Technology",
      buddy: "Mike Johnson",
      manager: "Jennifer Liu",
      aspirations: "To become a technology leader who drives innovation and builds products that positively impact millions of users worldwide.",
      strengths: "Problem-solving, analytical thinking, team collaboration, strategic planning, technical expertise",
      development: "Public speaking, cross-functional leadership, financial acumen, international business experience"
    };
    this.profiles.set(demoProfile.userId, demoProfile);

    // Initialize sessions for all categories
    const demoSessions: Session[] = [
      // Business Brilliance
      { id: "session-1", name: "Financial Fundamentals", description: "Understanding financial statements and KPIs", category: "Business Brilliance", order: 1 },
      { id: "session-2", name: "Strategic Thinking", description: "Developing strategic mindset and analysis", category: "Business Brilliance", order: 2 },
      { id: "session-3", name: "Market Analysis", description: "Understanding market dynamics", category: "Business Brilliance", order: 3 },
      { id: "session-4", name: "Business Model Innovation", description: "Creating sustainable business models", category: "Business Brilliance", order: 4 },
      { id: "session-5", name: "Financial Planning", description: "Advanced financial planning techniques", category: "Business Brilliance", order: 5 },
      
      // Corporate Essentials
      { id: "session-6", name: "Company Policies & Ethics", description: "Understanding corporate governance", category: "Corporate Essentials", order: 1 },
      { id: "session-7", name: "Compliance Training", description: "Legal and regulatory requirements", category: "Corporate Essentials", order: 2 },
      { id: "session-8", name: "Risk Management", description: "Identifying and mitigating risks", category: "Corporate Essentials", order: 3 },
      { id: "session-9", name: "Corporate Communication", description: "Professional communication standards", category: "Corporate Essentials", order: 4 },
      
      // Culture and Compass
      { id: "session-10", name: "Company Values Workshop", description: "Living our core values daily", category: "Culture and Compass", order: 1 },
      { id: "session-11", name: "Leadership Legacy", description: "Building leadership presence", category: "Culture and Compass", order: 2 },
      { id: "session-12", name: "Team Dynamics", description: "Working effectively in teams", category: "Culture and Compass", order: 3 },
      
      // Creative Circuit
      { id: "session-13", name: "Innovation Workshop", description: "Design thinking and innovation methods", category: "Creative Circuit", order: 1 },
      { id: "session-14", name: "Creative Problem Solving", description: "Advanced creative techniques", category: "Creative Circuit", order: 2 },
      { id: "session-15", name: "Product Design Thinking", description: "User-centered design approach", category: "Creative Circuit", order: 3 },
      { id: "session-16", name: "Innovation Lab", description: "Hands-on innovation projects", category: "Creative Circuit", order: 4 },
      
      // Future Forward
      { id: "session-17", name: "Digital Transformation", description: "Understanding digital disruption", category: "Future Forward", order: 1 },
      { id: "session-18", name: "AI & Future Technologies", description: "Emerging tech and business impact", category: "Future Forward", order: 2 },
      { id: "session-19", name: "Sustainability & ESG", description: "Environmental and social governance", category: "Future Forward", order: 3 },
    ];

    demoSessions.forEach(session => {
      this.sessions.set(session.id, session);
    });

    // Create some demo user sessions with progress
    const demoUserSessions: UserSession[] = [
      { id: "us-1", userId: "user-1", sessionId: "session-1", status: "completed", reflection: "This session gave me deep insights into how financial metrics drive business decisions...", rating: 5, completedAt: new Date() },
      { id: "us-2", userId: "user-1", sessionId: "session-2", status: "in-progress", reflection: null, rating: null, completedAt: null },
      { id: "us-3", userId: "user-1", sessionId: "session-6", status: "completed", reflection: "Understanding our core values helped me align my personal mission with company goals...", rating: 4, completedAt: new Date() },
      { id: "us-4", userId: "user-1", sessionId: "session-10", status: "completed", reflection: "Great workshop on company values and culture.", rating: 5, completedAt: new Date() },
      { id: "us-5", userId: "user-1", sessionId: "session-13", status: "completed", reflection: "Innovation workshop was very engaging and practical.", rating: 5, completedAt: new Date() },
      { id: "us-6", userId: "user-1", sessionId: "session-14", status: "in-progress", reflection: null, rating: null, completedAt: null },
      { id: "us-7", userId: "user-1", sessionId: "session-17", status: "completed", reflection: "Digital transformation insights were valuable for future career.", rating: 4, completedAt: new Date() },
    ];

    demoUserSessions.forEach(userSession => {
      this.userSessions.set(`${userSession.userId}-${userSession.sessionId}`, userSession);
    });

    // Create demo resources
    const demoResources: Resource[] = [
      { id: "resource-1", name: "MT Handbook 2024", type: "pdf", description: "Complete guide for new MTs", url: "/resources/mt-handbook.pdf", uploadedBy: null, uploadedAt: new Date() },
      { id: "resource-2", name: "Leadership Framework", type: "ppt", description: "Core leadership competencies", url: "/resources/leadership-framework.ppt", uploadedBy: null, uploadedAt: new Date() },
      { id: "resource-3", name: "Goal Setting Template", type: "xlsx", description: "SMART goals worksheet", url: "/resources/goal-template.xlsx", uploadedBy: null, uploadedAt: new Date() },
      { id: "resource-4", name: "Learning Portal Access", type: "link", description: "External learning resources", url: "https://learning.fuel.com", uploadedBy: null, uploadedAt: new Date() },
    ];

    demoResources.forEach(resource => {
      this.resources.set(resource.id, resource);
    });

    // Create demo tasks
    const demoTasks: Task[] = [
      {
        id: "task-1",
        title: "Complete Leadership Assessment",
        description: "Take the comprehensive leadership assessment to identify your strengths and development areas.",
        assignedTo: "user-1",
        assignedBy: "admin-1",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        createdAt: new Date(),
        completedAt: null
      },
      {
        id: "task-2",
        title: "Submit Q1 Goal Setting Framework",
        description: "Define your quarterly goals using the SMART framework and submit for manager review.",
        assignedTo: "user-1",
        assignedBy: "admin-1",
        status: "in-progress",
        priority: "medium",
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        completedAt: null
      },
      {
        id: "task-3",
        title: "Prepare Innovation Project Presentation",
        description: "Create a 10-slide presentation for your innovation project proposal to present to senior leadership.",
        assignedTo: "user-1",
        assignedBy: "admin-1",
        status: "completed",
        priority: "high",
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
      },
      {
        id: "task-4",
        title: "Attend Cross-Functional Team Meeting",
        description: "Join the monthly cross-functional meeting to discuss project alignment and share insights.",
        assignedTo: "user-1",
        assignedBy: "admin-1",
        status: "pending",
        priority: "medium",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        createdAt: new Date(),
        completedAt: null
      }
    ];

    demoTasks.forEach(task => {
      this.tasks.set(task.id, task);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProfile(userId: string): Promise<Profile | undefined> {
    return this.profiles.get(userId);
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const id = randomUUID();
    const profile: Profile = { ...insertProfile, id };
    this.profiles.set(profile.userId, profile);
    return profile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile | undefined> {
    const existing = this.profiles.get(userId);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.profiles.set(userId, updated);
    return updated;
  }

  async getAllSessions(): Promise<Session[]> {
    return Array.from(this.sessions.values()).sort((a, b) => {
      if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
      }
      return a.order - b.order;
    });
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = { ...insertSession, id };
    this.sessions.set(id, session);
    return session;
  }

  async getUserSessions(userId: string): Promise<UserSession[]> {
    return Array.from(this.userSessions.values()).filter(us => us.userId === userId);
  }

  async getUserSession(userId: string, sessionId: string): Promise<UserSession | undefined> {
    return this.userSessions.get(`${userId}-${sessionId}`);
  }

  async createUserSession(insertUserSession: InsertUserSession): Promise<UserSession> {
    const id = randomUUID();
    const userSession: UserSession = { ...insertUserSession, id };
    this.userSessions.set(`${userSession.userId}-${userSession.sessionId}`, userSession);
    return userSession;
  }

  async updateUserSession(userId: string, sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession | undefined> {
    const key = `${userId}-${sessionId}`;
    const existing = this.userSessions.get(key);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.userSessions.set(key, updated);
    return updated;
  }

  async getAllResources(): Promise<Resource[]> {
    return Array.from(this.resources.values());
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const id = randomUUID();
    const resource: Resource = { ...insertResource, id, uploadedAt: new Date() };
    this.resources.set(id, resource);
    return resource;
  }

  async getAllTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).sort((a, b) => {
      return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
    });
  }

  async getTasksByUser(userId: string): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter(task => task.assignedTo === userId)
      .sort((a, b) => {
        // Sort by priority (urgent > high > medium > low) then by due date
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
        const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
        
        if (aPriority !== bPriority) return bPriority - aPriority;
        
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        return 0;
      });
  }

  async getTasksAssignedBy(assignerId: string): Promise<TaskWithAssignee[]> {
    const tasks = Array.from(this.tasks.values()).filter(task => task.assignedBy === assignerId);
    const tasksWithAssignees: TaskWithAssignee[] = [];
    
    for (const task of tasks) {
      const assignee = this.users.get(task.assignedTo);
      const assigner = this.users.get(task.assignedBy);
      
      if (assignee && assigner) {
        tasksWithAssignees.push({
          ...task,
          assignee,
          assigner
        });
      }
    }
    
    return tasksWithAssignees.sort((a, b) => {
      return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
    });
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = { 
      ...insertTask, 
      id, 
      createdAt: new Date(), 
      completedAt: null 
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(taskId: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const existing = this.tasks.get(taskId);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    if (updates.status === "completed" && existing.status !== "completed") {
      updated.completedAt = new Date();
    }
    
    this.tasks.set(taskId, updated);
    return updated;
  }

  async deleteTask(taskId: string): Promise<boolean> {
    return this.tasks.delete(taskId);
  }

  async getUserWithProfile(userId: string): Promise<UserWithProfile | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const profile = this.profiles.get(userId);
    return { ...user, profile };
  }

  async getSessionsWithProgress(userId: string): Promise<SessionWithProgress[]> {
    const sessions = await this.getAllSessions();
    const userSessions = await this.getUserSessions(userId);
    
    return sessions.map(session => {
      const userSession = userSessions.find(us => us.sessionId === session.id);
      return {
        ...session,
        status: userSession?.status || "not-started",
        reflection: userSession?.reflection || undefined,
        rating: userSession?.rating || undefined,
        completedAt: userSession?.completedAt || undefined,
      };
    });
  }

  async getAllUsersWithProfiles(): Promise<UserWithProfile[]> {
    const users = Array.from(this.users.values());
    return users.map(user => {
      const profile = this.profiles.get(user.id);
      return { ...user, profile };
    });
  }
}

export const storage = new MemStorage();
