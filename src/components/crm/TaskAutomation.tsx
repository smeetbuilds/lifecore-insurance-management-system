/**
 * Task & Automation Component
 * Created and Designed by Aahav Labs
 * https://aahavlabs.in | https://insurevisor-crm.aahavlabs.in
 */
import React, { useState } from 'react';
import {
  CheckCircle,
  Circle,
  Clock,
  AlertTriangle,
  Plus,
  Calendar,
  User,
  Flag,
  MoreHorizontal,
  Edit,
  Trash2,
  Repeat,
  Zap,
  Bell,
  Mail,
  MessageSquare
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';

interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  assignee: string;
  customer?: string;
  type: 'follow_up' | 'renewal' | 'claim' | 'general';
}

interface Automation {
  id: string;
  name: string;
  trigger: string;
  action: string;
  status: 'active' | 'paused';
  lastRun: string;
  runCount: number;
}

const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Follow up with John Smith',
    description: 'Discuss policy upgrade options',
    dueDate: '2024-07-16',
    priority: 'high',
    status: 'pending',
    assignee: 'Sarah J.',
    customer: 'John Smith',
    type: 'follow_up'
  },
  {
    id: '2',
    title: 'Policy Renewal - Maria Garcia',
    description: 'Process renewal for POL-2024-002',
    dueDate: '2024-07-18',
    priority: 'urgent',
    status: 'in_progress',
    assignee: 'Mike C.',
    customer: 'Maria Garcia',
    type: 'renewal'
  },
  {
    id: '3',
    title: 'Claim Documentation Review',
    description: 'Review submitted documents for claim CLM-2024-045',
    dueDate: '2024-07-15',
    priority: 'high',
    status: 'overdue',
    assignee: 'Lisa R.',
    customer: 'Robert Wilson',
    type: 'claim'
  },
  {
    id: '4',
    title: 'Quarterly Performance Report',
    description: 'Prepare Q2 performance summary',
    dueDate: '2024-07-20',
    priority: 'medium',
    status: 'pending',
    assignee: 'Sarah J.',
    type: 'general'
  }
];

const automations: Automation[] = [
  {
    id: '1',
    name: 'Welcome Email',
    trigger: 'New customer registered',
    action: 'Send welcome email',
    status: 'active',
    lastRun: '2024-07-15 10:30 AM',
    runCount: 156
  },
  {
    id: '2',
    name: 'Renewal Reminder',
    trigger: '30 days before policy expiry',
    action: 'Send renewal reminder email',
    status: 'active',
    lastRun: '2024-07-15 09:00 AM',
    runCount: 89
  },
  {
    id: '3',
    name: 'Claim Status Update',
    trigger: 'Claim status changed',
    action: 'Send SMS notification',
    status: 'active',
    lastRun: '2024-07-15 08:45 AM',
    runCount: 234
  },
  {
    id: '4',
    name: 'Payment Reminder',
    trigger: '7 days before due date',
    action: 'Send payment reminder',
    status: 'paused',
    lastRun: '2024-07-10 02:00 PM',
    runCount: 45
  }
];

const getPriorityBadge = (priority: string) => {
  const variants: Record<string, string> = {
    low: 'bg-muted text-muted-foreground',
    medium: 'bg-secondary/10 text-secondary',
    high: 'bg-warning/10 text-warning',
    urgent: 'bg-destructive/10 text-destructive'
  };
  return variants[priority] || variants.low;
};

const getStatusBadge = (status: string) => {
  const variants: Record<string, string> = {
    pending: 'bg-muted text-muted-foreground',
    in_progress: 'bg-primary/10 text-primary',
    completed: 'bg-success/10 text-success',
    overdue: 'bg-destructive/10 text-destructive'
  };
  return variants[status] || variants.pending;
};

const getPriorityIcon = (priority: string) => {
  switch (priority) {
    case 'urgent': return <AlertTriangle className="w-4 h-4 text-destructive" />;
    case 'high': return <Flag className="w-4 h-4 text-warning" />;
    case 'medium': return <Flag className="w-4 h-4 text-secondary" />;
    default: return <Flag className="w-4 h-4 text-muted-foreground" />;
  }
};

export const TaskAutomation: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [filter, setFilter] = useState('all');
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium' as Task['priority'],
    type: 'general' as Task['type']
  });

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const overdueCount = tasks.filter(t => t.status === 'overdue').length;
  const completionRate = Math.round((completedCount / tasks.length) * 100);

  const toggleTaskStatus = (taskId: string) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const newStatus = task.status === 'completed' ? 'pending' : 'completed';
        return { ...task, status: newStatus };
      }
      return task;
    }));
  };

  const handleAddTask = () => {
    if (!newTask.title || !newTask.dueDate) {
      toast({
        title: "Validation Error",
        description: "Please fill in required fields.",
        variant: "destructive"
      });
      return;
    }

    const task: Task = {
      id: Date.now().toString(),
      ...newTask,
      status: 'pending',
      assignee: 'Current User'
    };

    setTasks([task, ...tasks]);
    setAddTaskOpen(false);
    setNewTask({ title: '', description: '', dueDate: '', priority: 'medium', type: 'general' });
    toast({ title: "Success", description: "Task created successfully!" });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">Tasks & Automation</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm lg:text-base">
            Manage tasks, reminders, and workflow automations
          </p>
        </div>
        <Dialog open={addTaskOpen} onOpenChange={setAddTaskOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
              <DialogDescription>
                Add a new task or reminder
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input 
                  placeholder="Enter task title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  placeholder="Enter description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Due Date *</Label>
                  <Input 
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select 
                    value={newTask.priority}
                    onValueChange={(value: Task['priority']) => setNewTask({ ...newTask, priority: value })}
                  >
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
                <Label>Type</Label>
                <Select 
                  value={newTask.type}
                  onValueChange={(value: Task['type']) => setNewTask({ ...newTask, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="follow_up">Follow Up</SelectItem>
                    <SelectItem value="renewal">Renewal</SelectItem>
                    <SelectItem value="claim">Claim</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setAddTaskOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddTask}>
                Create Task
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{tasks.length}</p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Completed</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-success">{completedCount}</p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Overdue</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-destructive">{overdueCount}</p>
              </div>
              <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-destructive hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Completion</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{completionRate}%</p>
              </div>
              <Progress value={completionRate} className="w-12 h-2 hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="tasks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 h-auto">
          <TabsTrigger value="tasks" className="text-xs sm:text-sm py-2">Tasks</TabsTrigger>
          <TabsTrigger value="automations" className="text-xs sm:text-sm py-2">Automations</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">Task List</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Manage your tasks and reminders
                  </CardDescription>
                </div>
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue placeholder="Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tasks</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <div 
                    key={task.id}
                    className={`flex items-start gap-3 p-3 sm:p-4 rounded-lg border transition-colors ${
                      task.status === 'completed' ? 'bg-muted/50' : 'bg-card hover:bg-accent/50'
                    }`}
                  >
                    <Checkbox
                      checked={task.status === 'completed'}
                      onCheckedChange={() => toggleTaskStatus(task.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-1">
                        <span className={`font-medium text-sm ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                          {task.title}
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className={`text-xs ${getPriorityBadge(task.priority)}`}>
                            {task.priority}
                          </Badge>
                          <Badge variant="outline" className={`text-xs ${getStatusBadge(task.status)}`}>
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {task.dueDate}
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {task.assignee}
                        </div>
                        {task.customer && (
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {task.customer}
                          </div>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automations">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">Workflow Automations</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Automated tasks and notifications
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  New Automation
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {automations.map((automation) => (
                  <div 
                    key={automation.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border bg-card"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        automation.status === 'active' ? 'bg-success/10' : 'bg-muted'
                      }`}>
                        <Zap className={`w-5 h-5 ${automation.status === 'active' ? 'text-success' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{automation.name}</span>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${automation.status === 'active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}
                          >
                            {automation.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium">Trigger:</span> {automation.trigger}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium">Action:</span> {automation.action}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground sm:text-right">
                      <div>
                        <p className="font-medium text-foreground">{automation.runCount}</p>
                        <p>Total runs</p>
                      </div>
                      <div>
                        <p>{automation.lastRun}</p>
                        <p>Last run</p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className={automation.status === 'active' ? '' : 'bg-primary text-primary-foreground'}
                      >
                        {automation.status === 'active' ? 'Pause' : 'Resume'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
