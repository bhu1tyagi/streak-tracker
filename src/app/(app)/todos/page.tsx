import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ClipboardList } from "lucide-react";

import { getTodos } from "@/actions/todos";
import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { TodoList } from "@/components/todos/todo-list";

export default async function TodosPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const todos = await getTodos(profileId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Todos"
        description="Manage your tasks and stay on track"
      />

      <TodoList initialTodos={todos} userId={profileId} />
    </div>
  );
}
