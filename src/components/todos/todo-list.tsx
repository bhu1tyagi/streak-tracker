"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Calendar, ClipboardList } from "lucide-react";
import { toast } from "sonner";

import { createTodo, toggleTodo, deleteTodo } from "@/actions/todos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import type { Todo, TodoPriority, TodoStatus } from "@/types/database";

const PRIORITY_COLORS: Record<TodoPriority, string> = {
  low: "bg-green-500/10 text-green-600",
  medium: "bg-yellow-500/10 text-yellow-600",
  high: "bg-orange-500/10 text-orange-600",
  urgent: "bg-red-500/10 text-red-600",
};

interface TodoListProps {
  initialTodos: Todo[];
  userId: string;
}

export function TodoList({ initialTodos, userId }: TodoListProps) {
  const [todos, setTodos] = useState(initialTodos);
  const [activeTab, setActiveTab] = useState("all");
  const [isPending, startTransition] = useTransition();

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<TodoPriority>("medium");
  const [newDueDate, setNewDueDate] = useState("");

  function filteredTodos() {
    switch (activeTab) {
      case "pending":
        return todos.filter((t) => t.status === "pending");
      case "in_progress":
        return todos.filter((t) => t.status === "in_progress");
      case "completed":
        return todos.filter((t) => t.status === "completed");
      default:
        return todos;
    }
  }

  function handleToggle(todo: Todo) {
    const isCompleting = todo.status !== "completed";
    startTransition(async () => {
      try {
        const updated = await toggleTodo(todo.id, isCompleting);
        setTodos((prev) =>
          prev.map((t) => (t.id === todo.id ? updated : t))
        );
        toast.success(
          isCompleting
            ? `Completed "${todo.title}"`
            : `Reopened "${todo.title}"`
        );
      } catch {
        toast.error("Failed to update todo");
      }
    });
  }

  function handleDelete(todo: Todo) {
    startTransition(async () => {
      try {
        await deleteTodo(todo.id);
        setTodos((prev) => prev.filter((t) => t.id !== todo.id));
        toast.success(`Deleted "${todo.title}"`);
      } catch {
        toast.error("Failed to delete todo");
      }
    });
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();

    if (!newTitle.trim()) {
      toast.error("Please enter a title");
      return;
    }

    startTransition(async () => {
      try {
        const todo = await createTodo({
          user_id: userId,
          title: newTitle.trim(),
          description: newDescription.trim() || undefined,
          priority: newPriority,
          due_date: newDueDate || undefined,
        });
        setTodos((prev) => [todo, ...prev]);
        toast.success(`Created "${newTitle.trim()}"`);
        setDialogOpen(false);
        setNewTitle("");
        setNewDescription("");
        setNewPriority("medium");
        setNewDueDate("");
      } catch {
        toast.error("Failed to create todo");
      }
    });
  }

  const filtered = filteredTodos();

  return (
    <div className="space-y-4">
      {/* Add todo dialog */}
      <div className="flex justify-end">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={
              <Button size="sm" className="gap-1.5">
                <Plus className="size-4" />
                Add Todo
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Add New Todo</DialogTitle>
                <DialogDescription>
                  Create a new task to keep track of what you need to do.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="todo-title">Title</Label>
                  <Input
                    id="todo-title"
                    placeholder="e.g., Buy groceries"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="todo-desc">Description (optional)</Label>
                  <Textarea
                    id="todo-desc"
                    placeholder="Add some details..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select
                      value={newPriority}
                      onValueChange={(val) => setNewPriority(val as TodoPriority)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="todo-due">Due Date</Label>
                    <Input
                      id="todo-due"
                      type="date"
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Todo"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All ({todos.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({todos.filter((t) => t.status === "pending").length})
          </TabsTrigger>
          <TabsTrigger value="in_progress">
            In Progress ({todos.filter((t) => t.status === "in_progress").length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({todos.filter((t) => t.status === "completed").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {filtered.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No todos here"
              description={
                activeTab === "all"
                  ? "Create your first todo to get started."
                  : `No ${activeTab.replace("_", " ")} todos.`
              }
            />
          ) : (
            <div className="space-y-2">
              {filtered.map((todo) => (
                <Card key={todo.id}>
                  <CardContent className="flex items-center gap-3 py-3">
                    {/* Checkbox */}
                    <button
                      type="button"
                      onClick={() => handleToggle(todo)}
                      disabled={isPending}
                      className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/30 transition-colors hover:border-primary"
                      style={
                        todo.status === "completed"
                          ? {
                              backgroundColor: "hsl(var(--primary))",
                              borderColor: "hsl(var(--primary))",
                            }
                          : undefined
                      }
                    >
                      {todo.status === "completed" && (
                        <svg
                          className="size-3 text-primary-foreground"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={3}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </button>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          todo.status === "completed"
                            ? "text-muted-foreground line-through"
                            : ""
                        }`}
                      >
                        {todo.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                            PRIORITY_COLORS[todo.priority]
                          }`}
                        >
                          {todo.priority}
                        </span>
                        {todo.due_date && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="size-3" />
                            {new Date(todo.due_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Delete button */}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(todo)}
                      disabled={isPending}
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
