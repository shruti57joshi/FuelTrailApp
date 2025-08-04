import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Rocket, 
  LogOut, 
  UserCog, 
  Home, 
  User, 
  MapPin, 
  ListTodo, 
  Trophy, 
  Folder,
  TrendingUp,
  Star,
  CheckCircle,
  Medal,
  BarChart3,
  Building,
  Compass,
  Lightbulb,
  Upload,
  Download,
  ExternalLink,
  FileText,
  Play,
  BookOpen
} from "lucide-react";

interface DashboardProps {
  currentUser: any;
  onLogout: () => void;
}

export default function Dashboard({ currentUser, onLogout }: DashboardProps) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch sessions with progress
  const { data: sessionsWithProgress = [] } = useQuery({
    queryKey: ["/api/sessions/progress", currentUser?.id],
    enabled: !!currentUser?.id,
  });

  // Fetch resources
  const { data: resources = [] } = useQuery({
    queryKey: ["/api/resources"],
  });

  // Fetch admin users data
  const { data: allUsers = [] } = useQuery({
    queryKey: ["/api/admin/users"],
    enabled: isAdminMode,
  });

  // Fetch user tasks
  const { data: userTasks = [] } = useQuery({
    queryKey: ["/api/tasks/user", currentUser?.id],
    enabled: !!currentUser?.id,
  });

  // Fetch tasks assigned by current user (for admin mode)
  const { data: assignedTasks = [] } = useQuery({
    queryKey: ["/api/tasks/assigned-by", currentUser?.id],
    enabled: isAdminMode && !!currentUser?.id,
  });

  // Profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: any) => {
      const response = await apiRequest("PUT", `/api/profile/${currentUser.id}`, profileData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile updated!",
        description: "Your profile has been saved successfully.",
      });
    },
  });

  // Session progress mutation
  const updateSessionMutation = useMutation({
    mutationFn: async ({ sessionId, updates }: { sessionId: string; updates: any }) => {
      const response = await apiRequest("PUT", `/api/sessions/progress/${currentUser.id}/${sessionId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/progress", currentUser?.id] });
      toast({
        title: "Session updated!",
        description: "Your progress has been saved.",
      });
    },
  });

  // Task mutations
  const createTaskMutation = useMutation({
    mutationFn: async (taskData: any) => {
      const response = await apiRequest("POST", "/api/tasks", taskData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/user", currentUser?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/assigned-by", currentUser?.id] });
      toast({
        title: "Task created!",
        description: "New task has been assigned successfully.",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, updates }: { taskId: string; updates: any }) => {
      const response = await apiRequest("PUT", `/api/tasks/${taskId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/user", currentUser?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/assigned-by", currentUser?.id] });
      toast({
        title: "Task updated!",
        description: "Task status has been updated.",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const response = await apiRequest("DELETE", `/api/tasks/${taskId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/user", currentUser?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/assigned-by", currentUser?.id] });
      toast({
        title: "Task deleted!",
        description: "Task has been removed successfully.",
      });
    },
  });

  // Calculate user stats
  const completedSessions = sessionsWithProgress.filter((s: any) => s.status === "completed").length;
  const totalSessions = sessionsWithProgress.length;
  const progressPercentage = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
  const totalPoints = completedSessions * 150 + Math.floor(Math.random() * 500) + 2000; // Mock points calculation
  const userRank = 3; // Mock rank

  // Calculate task stats
  const pendingTasks = userTasks.filter((t: any) => t.status === "pending").length;
  const inProgressTasks = userTasks.filter((t: any) => t.status === "in-progress").length;
  const completedTasks = userTasks.filter((t: any) => t.status === "completed").length;

  // Group sessions by category
  const sessionsByCategory = sessionsWithProgress.reduce((acc: any, session: any) => {
    if (!acc[session.category]) {
      acc[session.category] = [];
    }
    acc[session.category].push(session);
    return acc;
  }, {});

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const profileData = {
      userId: currentUser.id,
      college: formData.get("college"),
      location: formData.get("location"),
      domain: formData.get("domain"),
      buddy: formData.get("buddy"),
      manager: formData.get("manager"),
      aspirations: formData.get("aspirations"),
      strengths: formData.get("strengths"),
      development: formData.get("development"),
    };
    updateProfileMutation.mutate(profileData);
  };

  const handleSessionStatusChange = (sessionId: string, status: string) => {
    const updates = { status };
    if (status === "completed") {
      updates.completedAt = new Date().toISOString();
    }
    updateSessionMutation.mutate({ sessionId, updates });
  };

  const handleTaskStatusChange = (taskId: string, status: string) => {
    const updates = { status };
    updateTaskMutation.mutate({ taskId, updates });
  };

  const handleCreateTask = (taskData: any) => {
    const newTask = {
      ...taskData,
      assignedBy: currentUser.id,
      dueDate: taskData.dueDate ? new Date(taskData.dueDate).toISOString() : null,
    };
    createTaskMutation.mutate(newTask);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800 border-red-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium": return "bg-blue-100 text-blue-800 border-blue-200";
      case "low": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "in-progress": return "bg-orange-100 text-orange-800";
      case "pending": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Business Brilliance": return <BarChart3 className="w-5 h-5 text-blue-600" />;
      case "Corporate Essentials": return <Building className="w-5 h-5 text-green-600" />;
      case "Culture and Compass": return <Compass className="w-5 h-5 text-purple-600" />;
      case "Creative Circuit": return <Lightbulb className="w-5 h-5 text-orange-600" />;
      case "Future Forward": return <Rocket className="w-5 h-5 text-pink-600" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case "in-progress":
        return <Badge className="bg-orange-100 text-orange-800">In Progress</Badge>;
      default:
        return <Badge variant="secondary">Not Started</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-fuel-primary rounded-lg flex items-center justify-center">
                <Rocket className="text-white text-sm w-4 h-4" />
              </div>
              <h1 className="text-xl font-bold fuel-primary">FUEL</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAdminMode(!isAdminMode)}
                className={isAdminMode ? "bg-fuel-primary text-white" : ""}
              >
                <UserCog className="w-4 h-4 mr-1" />
                {isAdminMode ? "Exit Admin" : "Admin Mode"}
              </Button>
              <Button variant="ghost" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-1" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isAdminMode ? (
          // Admin View
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
              <Badge className="bg-fuel-primary text-white">Admin Mode</Badge>
            </div>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="bg-white">
                <TabsTrigger value="overview">MT Overview</TabsTrigger>
                <TabsTrigger value="tasks">Task Management</TabsTrigger>
              </TabsList>

              {/* MT Overview Tab */}
              <TabsContent value="overview">
                <Card>
                  <CardHeader>
                    <CardTitle>All MT Progress Overview</CardTitle>
                    <p className="text-fuel-gray">Comprehensive view of all Management Trainee progress</p>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Domain</TableHead>
                          <TableHead>Manager</TableHead>
                          <TableHead>Progress</TableHead>
                          <TableHead>Points</TableHead>
                          <TableHead>Last Active</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allUsers.map((user: any, index: number) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{user.name}</div>
                                <div className="text-sm text-fuel-gray">{user.profile?.college}</div>
                              </div>
                            </TableCell>
                            <TableCell>{user.profile?.domain || "N/A"}</TableCell>
                            <TableCell>{user.profile?.manager || "N/A"}</TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <Progress value={68 + (index * 5)} className="w-16" />
                                <span className="text-sm">{68 + (index * 5)}%</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">{2890 - (index * 200)}</TableCell>
                            <TableCell className="text-fuel-gray">2 hours ago</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Task Management Tab */}
              <TabsContent value="tasks">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Create New Task */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Assign New Task</CardTitle>
                      <p className="text-fuel-gray">Create and assign tasks to trainees</p>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target as HTMLFormElement);
                        const taskData = {
                          title: formData.get("title"),
                          description: formData.get("description"),
                          assignedTo: formData.get("assignedTo"),
                          priority: formData.get("priority"),
                          dueDate: formData.get("dueDate"),
                        };
                        handleCreateTask(taskData);
                        (e.target as HTMLFormElement).reset();
                      }} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="title">Task Title</Label>
                          <Input
                            id="title"
                            name="title"
                            placeholder="Enter task title"
                            required
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            name="description"
                            placeholder="Describe the task details"
                            rows={3}
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="assignedTo">Assign To</Label>
                            <Select name="assignedTo" required>
                              <SelectTrigger>
                                <SelectValue placeholder="Select trainee" />
                              </SelectTrigger>
                              <SelectContent>
                                {allUsers.map((user: any) => (
                                  <SelectItem key={user.id} value={user.id}>
                                    {user.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="priority">Priority</Label>
                            <Select name="priority" defaultValue="medium">
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="urgent">Urgent</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="dueDate">Due Date</Label>
                          <Input
                            id="dueDate"
                            name="dueDate"
                            type="date"
                            min={new Date().toISOString().split('T')[0]}
                          />
                        </div>
                        
                        <Button 
                          type="submit" 
                          className="w-full bg-fuel-primary hover:bg-red-700"
                          disabled={createTaskMutation.isPending}
                        >
                          {createTaskMutation.isPending ? "Creating..." : "Assign Task"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  {/* Assigned Tasks Overview */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Assigned Tasks</CardTitle>
                      <p className="text-fuel-gray">Track tasks you've assigned to trainees</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 max-h-96 overflow-y-auto">
                        {assignedTasks.length === 0 ? (
                          <div className="text-center py-8 text-fuel-gray">
                            <ListTodo className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                            <p>No tasks assigned yet</p>
                          </div>
                        ) : (
                          assignedTasks.map((task: any) => (
                            <div key={task.id} className="p-4 border rounded-lg">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="font-medium text-gray-900">{task.title}</h4>
                                  <p className="text-sm text-fuel-gray">
                                    Assigned to: {task.assignee.name}
                                  </p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Badge className={getPriorityColor(task.priority)}>
                                    {task.priority}
                                  </Badge>
                                  <Badge className={getTaskStatusColor(task.status)}>
                                    {task.status}
                                  </Badge>
                                </div>
                              </div>
                              {task.description && (
                                <p className="text-sm text-fuel-gray mb-2">{task.description}</p>
                              )}
                              <div className="flex items-center justify-between">
                                <div className="text-xs text-fuel-gray">
                                  {task.dueDate && (
                                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                  )}
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => deleteTaskMutation.mutate(task.id)}
                                  disabled={deleteTaskMutation.isPending}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          // Regular User View
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-8 bg-white">
              <TabsTrigger value="dashboard" className="flex items-center space-x-2">
                <Home className="w-4 h-4" />
                <span>Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="profile" className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </TabsTrigger>
              <TabsTrigger value="journey" className="flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>Journey Tracker</span>
              </TabsTrigger>
              <TabsTrigger value="tasks" className="flex items-center space-x-2">
                <ListTodo className="w-4 h-4" />
                <span>Tasks & Reflections</span>
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="flex items-center space-x-2">
                <Trophy className="w-4 h-4" />
                <span>Leaderboard</span>
              </TabsTrigger>
              <TabsTrigger value="resources" className="flex items-center space-x-2">
                <Folder className="w-4 h-4" />
                <span>Resources</span>
              </TabsTrigger>
            </TabsList>

            {/* Dashboard Tab */}
            <TabsContent value="dashboard">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Welcome back, {currentUser?.name}! 🚀
                </h2>
                <p className="text-fuel-gray">Let's continue your journey to management excellence.</p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-fuel-gray text-sm">Progress</p>
                        <p className="text-2xl font-bold text-gray-900">{progressPercentage}%</p>
                      </div>
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="text-green-600 w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-fuel-gray text-sm">Points</p>
                        <p className="text-2xl font-bold text-gray-900">{totalPoints.toLocaleString()}</p>
                      </div>
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Star className="text-fuel-primary w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-fuel-gray text-sm">Completed</p>
                        <p className="text-2xl font-bold text-gray-900">{completedSessions}/{totalSessions}</p>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <CheckCircle className="text-fuel-primary w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-fuel-gray text-sm">Rank</p>
                        <p className="text-2xl font-bold text-gray-900">#{userRank}</p>
                      </div>
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Medal className="text-purple-600 w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activities and Upcoming Sessions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {sessionsWithProgress
                        .filter((s: any) => s.status === "completed")
                        .slice(0, 3)
                        .map((session: any) => (
                        <div key={session.id} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                          <CheckCircle className="text-green-500 w-5 h-5" />
                          <div>
                            <p className="font-medium text-gray-900">Completed: {session.name}</p>
                            <p className="text-sm text-fuel-gray">{session.category}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Upcoming Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {sessionsWithProgress
                        .filter((s: any) => s.status === "not-started")
                        .slice(0, 3)
                        .map((session: any) => (
                        <div key={session.id} className="border-l-4 border-fuel-primary pl-4">
                          <p className="font-medium text-gray-900">{session.name}</p>
                          <p className="text-sm text-fuel-gray">{session.description}</p>
                          <p className="text-xs fuel-primary mt-1">{session.category}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <div className="max-w-4xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h2>
                
                <Card>
                  <CardContent className="p-8">
                    <form onSubmit={handleProfileSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            name="name"
                            defaultValue={currentUser?.name}
                            disabled
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="college">College</Label>
                          <Input
                            id="college"
                            name="college"
                            defaultValue={currentUser?.profile?.college || ""}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="location">Location</Label>
                          <Input
                            id="location"
                            name="location"
                            defaultValue={currentUser?.profile?.location || ""}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="domain">Domain</Label>
                          <Select name="domain" defaultValue={currentUser?.profile?.domain || ""}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select domain" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Technology">Technology</SelectItem>
                              <SelectItem value="Marketing">Marketing</SelectItem>
                              <SelectItem value="Finance">Finance</SelectItem>
                              <SelectItem value="Operations">Operations</SelectItem>
                              <SelectItem value="HR">HR</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="buddy">Buddy</Label>
                          <Input
                            id="buddy"
                            name="buddy"
                            defaultValue={currentUser?.profile?.buddy || ""}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="manager">Manager</Label>
                          <Input
                            id="manager"
                            name="manager"
                            defaultValue={currentUser?.profile?.manager || ""}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="aspirations">Career Aspirations</Label>
                        <Textarea
                          id="aspirations"
                          name="aspirations"
                          rows={3}
                          defaultValue={currentUser?.profile?.aspirations || ""}
                          placeholder="Describe your career goals and aspirations..."
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="strengths">Key Strengths</Label>
                          <Textarea
                            id="strengths"
                            name="strengths"
                            rows={3}
                            defaultValue={currentUser?.profile?.strengths || ""}
                            placeholder="List your key strengths..."
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="development">Development Areas</Label>
                          <Textarea
                            id="development"
                            name="development"
                            rows={3}
                            defaultValue={currentUser?.profile?.development || ""}
                            placeholder="Areas you want to develop..."
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-end">
                        <Button type="submit" className="bg-fuel-primary hover:bg-red-700" disabled={updateProfileMutation.isPending}>
                          {updateProfileMutation.isPending ? "Saving..." : "Save Profile"}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Journey Tracker Tab */}
            <TabsContent value="journey">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Journey Tracker</h2>
              
              <div className="space-y-8">
                {Object.entries(sessionsByCategory).map(([category, sessions]: [string, any]) => {
                  const completedInCategory = sessions.filter((s: any) => s.status === "completed").length;
                  const totalInCategory = sessions.length;
                  const categoryProgress = totalInCategory > 0 ? (completedInCategory / totalInCategory) * 100 : 0;
                  
                  return (
                    <Card key={category}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-3">
                            {getCategoryIcon(category)}
                            <span>{category}</span>
                          </h3>
                          <span className="text-sm text-fuel-gray">
                            {completedInCategory}/{totalInCategory} Completed
                          </span>
                        </div>
                        <Progress value={categoryProgress} className="mb-4" />
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {sessions.map((session: any) => (
                            <div key={session.id} className="p-4 border rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium">{session.name}</h4>
                                {getStatusBadge(session.status)}
                              </div>
                              <p className="text-sm text-fuel-gray mb-2">{session.description}</p>
                              <div className="flex space-x-2">
                                {session.status === "not-started" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleSessionStatusChange(session.id, "in-progress")}
                                    disabled={updateSessionMutation.isPending}
                                  >
                                    <Play className="w-4 h-4 mr-1" />
                                    Start Session
                                  </Button>
                                )}
                                {session.status === "in-progress" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleSessionStatusChange(session.id, "completed")}
                                    disabled={updateSessionMutation.isPending}
                                  >
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Mark Complete
                                  </Button>
                                )}
                                {session.status === "completed" && (
                                  <Button size="sm" variant="outline">
                                    View Reflection
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {/* Tasks & Reflections Tab */}
            <TabsContent value="tasks">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Tasks & Reflections</h2>
                <p className="text-fuel-gray">Manage your assignments and learning reflections</p>
              </div>

              {/* Task Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-fuel-gray text-sm">Pending Tasks</p>
                        <p className="text-2xl font-bold text-orange-600">{pendingTasks}</p>
                      </div>
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <ListTodo className="text-orange-600 w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-fuel-gray text-sm">In Progress</p>
                        <p className="text-2xl font-bold text-blue-600">{inProgressTasks}</p>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Play className="text-blue-600 w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-fuel-gray text-sm">Completed</p>
                        <p className="text-2xl font-bold text-green-600">{completedTasks}</p>
                      </div>
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <CheckCircle className="text-green-600 w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Tasks List */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <Card>
                  <CardHeader>
                    <CardTitle>My Tasks</CardTitle>
                    <p className="text-fuel-gray">Your assigned tasks and deadlines</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {userTasks.length === 0 ? (
                        <div className="text-center py-8 text-fuel-gray">
                          <ListTodo className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                          <p>No tasks assigned yet</p>
                        </div>
                      ) : (
                        userTasks.map((task: any) => (
                          <div key={task.id} className="p-4 border rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-medium text-gray-900">{task.title}</h4>
                              <div className="flex items-center space-x-2">
                                <Badge className={getPriorityColor(task.priority)}>
                                  {task.priority}
                                </Badge>
                                <Badge className={getTaskStatusColor(task.status)}>
                                  {task.status}
                                </Badge>
                              </div>
                            </div>
                            {task.description && (
                              <p className="text-sm text-fuel-gray mb-3">{task.description}</p>
                            )}
                            <div className="flex items-center justify-between">
                              <div className="text-xs text-fuel-gray">
                                {task.dueDate && (
                                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                )}
                              </div>
                              <div className="flex space-x-2">
                                {task.status === "pending" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleTaskStatusChange(task.id, "in-progress")}
                                    disabled={updateTaskMutation.isPending}
                                  >
                                    Start
                                  </Button>
                                )}
                                {task.status === "in-progress" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleTaskStatusChange(task.id, "completed")}
                                    disabled={updateTaskMutation.isPending}
                                  >
                                    Complete
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Session Reflections</CardTitle>
                    <p className="text-fuel-gray">Complete your learning reflections</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {sessionsWithProgress
                        .filter((s: any) => s.status === "in-progress")
                        .map((session: any) => (
                        <div key={session.id} className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{session.name} Reflection</h4>
                            <span className="text-xs text-fuel-primary">Pending</span>
                          </div>
                          <p className="text-sm text-fuel-gray mb-3">
                            Submit your reflection on the {session.name.toLowerCase()} session
                          </p>
                          <Button size="sm" className="bg-fuel-primary hover:bg-red-600">
                            Start Reflection
                          </Button>
                        </div>
                      ))}
                      
                      {sessionsWithProgress
                        .filter((s: any) => s.status === "completed" && s.reflection)
                        .slice(0, 2)
                        .map((session: any) => (
                        <div key={session.id} className="p-4 border border-green-200 bg-green-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{session.name}</h4>
                            <Badge className="bg-green-100 text-green-800">Completed</Badge>
                          </div>
                          <p className="text-sm text-fuel-gray mb-2">
                            "{session.reflection?.substring(0, 80)}..."
                          </p>
                          <div className="flex items-center text-xs text-fuel-gray">
                            <Star className="text-yellow-400 w-3 h-3 mr-1" />
                            Rating: {session.rating || 5}/5
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Leaderboard</h2>
              
              <Card>
                <CardHeader className="bg-gradient-to-r from-fuel-primary to-red-600 text-white">
                  <CardTitle>MT Cohort 2024 Rankings</CardTitle>
                  <p className="text-blue-100">Based on completed sessions, reflection quality, and engagement</p>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Rank</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Domain</TableHead>
                        <TableHead>Points</TableHead>
                        <TableHead>Progress</TableHead>
                        <TableHead>Completed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow className="bg-yellow-50">
                        <TableCell>
                          <div className="flex items-center">
                            <Trophy className="text-yellow-500 w-4 h-4 mr-2" />
                            <span className="font-bold">1</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">Alex Rodriguez</div>
                            <div className="text-sm text-fuel-gray">Stanford Graduate</div>
                          </div>
                        </TableCell>
                        <TableCell>Technology</TableCell>
                        <TableCell className="font-bold fuel-primary">2,890</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={85} className="w-16" />
                            <span className="text-sm">85%</span>
                          </div>
                        </TableCell>
                        <TableCell>17/20</TableCell>
                      </TableRow>
                      <TableRow className="bg-gray-50">
                        <TableCell>
                          <div className="flex items-center">
                            <Medal className="text-gray-400 w-4 h-4 mr-2" />
                            <span className="font-bold">2</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">Maya Patel</div>
                            <div className="text-sm text-fuel-gray">MIT Graduate</div>
                          </div>
                        </TableCell>
                        <TableCell>Finance</TableCell>
                        <TableCell className="font-bold fuel-primary">2,650</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={78} className="w-16" />
                            <span className="text-sm">78%</span>
                          </div>
                        </TableCell>
                        <TableCell>15/19</TableCell>
                      </TableRow>
                      <TableRow className="bg-blue-50">
                        <TableCell>
                          <div className="flex items-center">
                            <Medal className="text-orange-500 w-4 h-4 mr-2" />
                            <span className="font-bold">3</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{currentUser?.name}</div>
                            <div className="text-sm text-fuel-gray">{currentUser?.profile?.college}</div>
                          </div>
                        </TableCell>
                        <TableCell>{currentUser?.profile?.domain}</TableCell>
                        <TableCell className="font-bold fuel-primary">{totalPoints.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={progressPercentage} className="w-16" />
                            <span className="text-sm">{progressPercentage}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{completedSessions}/{totalSessions}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Resources Tab */}
            <TabsContent value="resources">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Resources</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Upload Resources</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-fuel-primary transition-colors">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h4 className="text-lg font-medium text-gray-900 mb-2">Drop files here or click to upload</h4>
                      <p className="text-fuel-gray mb-4">Support for PDF, DOC, PPT files up to 10MB</p>
                      <Button className="bg-fuel-primary hover:bg-red-700">
                        Choose Files
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Available Resources</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {resources.map((resource: any) => (
                        <div key={resource.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              resource.type === "pdf" ? "bg-red-100" :
                              resource.type === "ppt" ? "bg-blue-100" :
                              resource.type === "xlsx" ? "bg-green-100" :
                              "bg-purple-100"
                            }`}>
                              {resource.type === "link" ? (
                                <ExternalLink className={`w-5 h-5 text-purple-600`} />
                              ) : (
                                <FileText className={`w-5 h-5 ${
                                  resource.type === "pdf" ? "text-red-600" :
                                  resource.type === "ppt" ? "text-blue-600" :
                                  "text-green-600"
                                }`} />
                              )}
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900">{resource.name}</h4>
                              <p className="text-sm text-fuel-gray">{resource.description}</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            {resource.type === "link" ? (
                              <>
                                <ExternalLink className="w-4 h-4 mr-1" />
                                Open
                              </>
                            ) : (
                              <>
                                <Download className="w-4 h-4 mr-1" />
                                Download
                              </>
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
