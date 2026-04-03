const BASE = 'http://localhost:8080/api'

export interface Todo {
  id: number
  title: string
  done: boolean
  priority: number
  created_at: string
}

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetch(`${BASE}/todos`)
  if (!res.ok) throw new Error('取得失敗')
  return res.json()
}

export async function createTodo(title: string, priority: number): Promise<Todo> {
  const res = await fetch(`${BASE}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, priority }),
  })
  if (!res.ok) throw new Error('作成失敗')
  return res.json()
}

export async function updateTodo(id: number, data: { title?: string; done?: boolean; priority?: number }): Promise<Todo> {
  const res = await fetch(`${BASE}/todos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('更新失敗')
  return res.json()
}

export async function deleteTodo(id: number): Promise<void> {
  const res = await fetch(`${BASE}/todos/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('削除失敗')
}
