import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Todo } from '../types/todo'

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setTodos(data)
    setLoading(false)
  }

  async function addTodo(e: React.FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return

    const { data, error } = await supabase
      .from('todos')
      .insert({ title, is_complete: false })
      .select()
      .single()

    if (!error && data) {
      setTodos([data, ...todos])
      setNewTitle('')
    }
  }

  async function toggleTodo(todo: Todo) {
    const { data, error } = await supabase
      .from('todos')
      .update({ is_complete: !todo.is_complete })
      .eq('id', todo.id)
      .select()
      .single()

    if (!error && data) {
      setTodos(todos.map(t => (t.id === todo.id ? data : t)))
    }
  }

  async function deleteTodo(id: number) {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (!error) setTodos(todos.filter(t => t.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">My Todo App</h1>

        <form onSubmit={addTodo} className="flex gap-2 mb-6">
          <input
            type="text"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            placeholder="새 할 일을 입력하세요..."
            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors font-medium"
          >
            추가
          </button>
        </form>

        {loading ? (
          <p className="text-center text-gray-400">불러오는 중...</p>
        ) : todos.length === 0 ? (
          <p className="text-center text-gray-400">할 일이 없습니다. 추가해보세요!</p>
        ) : (
          <ul className="space-y-2">
            {todos.map(todo => (
              <li
                key={todo.id}
                className="flex items-center gap-3 bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-100"
              >
                <input
                  type="checkbox"
                  checked={todo.is_complete}
                  onChange={() => toggleTodo(todo)}
                  className="w-4 h-4 accent-indigo-500 cursor-pointer"
                />
                <span
                  className={`flex-1 text-gray-700 ${todo.is_complete ? 'line-through text-gray-400' : ''}`}
                >
                  {todo.title}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-gray-300 hover:text-red-400 transition-colors text-lg leading-none"
                  aria-label="삭제"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
