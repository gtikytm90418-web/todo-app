import { useState, useEffect, useRef } from 'react'
import { fetchTodos, createTodo, updateTodo, deleteTodo, Todo } from './api'
import './App.css'

type Filter = 'all' | 'active' | 'done'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [input, setInput] = useState('')
  const [priority, setPriority] = useState(2)
  const [filter, setFilter] = useState<Filter>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editId, setEditId] = useState<number | null>(null)
  const [editText, setEditText] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      setLoading(true)
      const data = await fetchTodos()
      setTodos(data)
    } catch {
      setError('サーバーに接続できません')
    } finally {
      setLoading(false)
    }
  }

  async function handleAdd() {
    const title = input.trim()
    if (!title) return
    try {
      const todo = await createTodo(title, priority)
      setTodos(prev => [todo, ...prev])
      setInput('')
      inputRef.current?.focus()
    } catch {
      setError('追加に失敗しました')
    }
  }

  async function handleToggle(todo: Todo) {
    try {
      const updated = await updateTodo(todo.id, { done: !todo.done })
      setTodos(prev => prev.map(t => t.id === todo.id ? updated : t))
    } catch {
      setError('更新に失敗しました')
    }
  }

  async function handleDelete(id: number) {
    setDeletingId(id)
    setTimeout(async () => {
      try {
        await deleteTodo(id)
        setTodos(prev => prev.filter(t => t.id !== id))
      } catch {
        setError('削除に失敗しました')
      } finally {
        setDeletingId(null)
      }
    }, 300)
  }

  async function handleEdit(todo: Todo) {
    setEditId(todo.id)
    setEditText(todo.title)
  }

  async function handleEditSave(id: number) {
    const title = editText.trim()
    if (!title) return
    try {
      const updated = await updateTodo(id, { title })
      setTodos(prev => prev.map(t => t.id === id ? updated : t))
      setEditId(null)
    } catch {
      setError('更新に失敗しました')
    }
  }

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  const doneCount = todos.filter(t => t.done).length
  const totalCount = todos.length

  return (
    <div className="app">
      <div className="noise" />

      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-mark">▸</span>
            <span className="logo-text">TASKS</span>
          </div>
          <div className="stats">
            <span className="stat-num">{doneCount}</span>
            <span className="stat-sep">/</span>
            <span className="stat-total">{totalCount}</span>
            <span className="stat-label">完了</span>
          </div>
        </div>
        {totalCount > 0 && (
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${totalCount ? (doneCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        )}
      </header>

      <main className="main">
        <div className="add-section">
          <div className="input-wrap">
            <input
              ref={inputRef}
              className="add-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              placeholder="新しいタスクを入力…"
            />
            <select
              className="priority-select"
  value={priority}
              onChange={e => setPriority(Number(e.target.value))}
            >
              <option value={3}>🔴 高</option>
              <option value={2}>🟡 中</option>
              <option value={1}>🟢 低</option>
            </select>
            <button className="add-btn" onClick={handleAdd} disabled={!input.trim()}>
              <span>追加</span>
              <span className="add-icon">＋</span>
            </button>
          </div>
        </div>

        <div className="filter-bar">
          {(['all', 'active', 'done'] as Filter[]).map(f => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'すべて' : f === 'active' ? '未完了' : '完了済み'}
              <span className="filter-count">
                {f === 'all' ? totalCount : f === 'active' ? totalCount - doneCount : doneCount}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <div className="error-banner">
            <span>⚠ {error}</span>
            <button onClick={() => setError(null)}>✕</button>
          </div>
        )}

        <div className="todo-list">
          {loading ? (
            <div className="loading">
              <span className="loading-dot" />
              <span className="loading-dot" />
              <span className="loading-dot" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">◎</div>
              <p>{filter === 'done' ? '完了したタスクはありません' : 'タスクがありません'}</p>
            </div>
          ) : (
            filtered.map(todo => (
              <div
                key={todo.id}
                className={`todo-item ${todo.done ? 'done' : ''} ${deletingId === todo.id ? 'deleting' : ''}`}
              >
                <button
                  className={`check-btn ${todo.done ? 'checked' : ''}`}
                  onClick={() => handleToggle(todo)}
                  aria-label="完了切り替え"
                >
                  {todo.done && <span className="check-icon">✓</span>}
                </button>

                <div className="todo-body">
                  {editId === todo.id ? (
                    <input
                      className="edit-input"
                      value={editText}
                      autoFocus
                      onChange={e => setEditText(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleEditSave(todo.id)
                        if (e.key === 'Escape') setEditId(null)
                      }}
                      onBlur={() => handleEditSave(todo.id)}
                    />
                  ) : (
                    <>
                    <span className="priority-badge">
                      {todo.priority === 3 ? '🔴' : todo.priority === 2 ? '🟡' : '🟢'}
                    </span>
                    <span
                      className="todo-title"
                      onDoubleClick={() => !todo.done && handleEdit(todo)}
                    >
                      {todo.title}
                    </span></>
                  )}
                  <span className="todo-date">
                    {new Date(todo.created_at).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <div className="todo-actions">
                  {!todo.done && editId !== todo.id && (
                    <button className="action-btn edit" onClick={() => handleEdit(todo)} title="編集">
                      ✎
                    </button>
                  )}
                  <button className="action-btn del" onClick={() => handleDelete(todo.id)} title="削除">
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
