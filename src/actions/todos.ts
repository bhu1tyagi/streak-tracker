"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Todo, TodoPriority } from "@/types/database";

export async function getTodos(userId: string): Promise<Todo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("todos")
    .select("*")
    .eq("user_id", userId)
    .neq("status", "cancelled")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createTodo(data: {
  user_id: string;
  title: string;
  description?: string;
  priority?: TodoPriority;
  due_date?: string;
}): Promise<Todo> {
  const supabase = await createClient();
  const { data: todo, error } = await supabase
    .from("todos")
    .insert({
      user_id: data.user_id,
      title: data.title,
      description: data.description || null,
      priority: data.priority || "medium",
      due_date: data.due_date || null,
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/todos");
  return todo;
}

export async function toggleTodo(
  id: string,
  completed: boolean
): Promise<Todo> {
  const supabase = await createClient();
  const { data: todo, error } = await supabase
    .from("todos")
    .update({
      status: completed ? "completed" : "pending",
      completed_at: completed ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/todos");
  return todo;
}

export async function deleteTodo(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("todos").delete().eq("id", id);

  if (error) throw error;
  revalidatePath("/todos");
}
