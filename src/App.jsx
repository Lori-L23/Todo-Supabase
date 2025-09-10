import { useState, useEffect } from 'react'
import { Plus, Check, X, Clock, CheckCircle2, Circle } from 'lucide-react'
import supabase from './supabase-client.js'
import './App.css'

function App() {
  const [todoList, setTodoList] = useState([])
  const [newTodo, setNewTodo] = useState("")
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all') // all, completed, pending

  // Charger les todos au démarrage
  useEffect(() => {
    loadTodos()
  }, [])

  const loadTodos = async () => {
    try {
      const { data, error } = await supabase.from('TodoList').select('*')
      
      if (error) {
        console.error("Error loading todos:", error)
      } else {
        setTodoList(data || [])
      }
    } catch (err) {
      console.error("Error:", err)
    }
  }

  const addTodo = async () => {
    // Validation
    if (!newTodo.trim()) {
      return
    }

    setLoading(true)

    const newTodoData = {
      name: newTodo.trim(),
      status: false,
      created_at: new Date().toISOString()
    }

    try {
      const { data, error } = await supabase
        .from('TodoList')
        .insert([newTodoData])
        .select()
        .single()

      if (error) {
        console.error("Error adding todo:", error)
      } else {
        setTodoList((prev) => [...prev, data])
        setNewTodo("")
      }
    } catch (err) {
      console.error("Error:", err)
    } finally {
      setLoading(false)
    }
  }

  const statusTask = async (id, status) => {
    try {
      const { error } = await supabase
        .from('TodoList')
        .update({ status: !status })
        .eq('id', id)

      if (error) {
        console.error("Error updating todo:", error)
      } else {
        // Mise à jour optimiste du state local
        setTodoList(prev => 
          prev.map((todo) =>
            todo.id === id ? { ...todo, status: !status } : todo
          )
        )
      }
    } catch (err) {
      console.error("Error:", err)
    }
  }
  
  const deleteTask = async (id) => {
    try {
      const { error } = await supabase
        .from('TodoList')
        .delete()
        .eq('id', id)

      if (error) {
        console.error("Error deleting todo:", error)
      } else {
        setTodoList((prev) => prev.filter((todo) => todo.id !== id))
      }
    } catch (err) {
      console.error("Error:", err)
    }
  }

  // Fonction pour gérer l'ajout via Enter
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      addTodo()
    }
  }

  // Filtrage des todos
  const filteredTodos = todoList.filter(todo => {
    if (filter === 'completed') return todo.status
    if (filter === 'pending') return !todo.status
    return true
  })

  const completedCount = todoList.filter(todo => todo.status).length
  const totalCount = todoList.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        
        {/* Header avec gradient et statistiques */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl shadow-indigo-100 border border-white/50 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-center relative">
            <div className="absolute inset-0 bg-black/10"></div>
            <h1 className="text-3xl font-bold text-white relative z-10 mb-4">
              ✨ Ma Todo List
            </h1>
            
            {/* Statistiques */}
            <div className="flex justify-center gap-8 text-white/90 relative z-10">
              <div className="text-center">
                <div className="text-2xl font-bold">{totalCount}</div>
                <div className="text-sm opacity-80">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-300">{completedCount}</div>
                <div className="text-sm opacity-80">Terminées</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-300">{totalCount - completedCount}</div>
                <div className="text-sm opacity-80">En cours</div>
              </div>
            </div>

            {/* Effets visuels */}
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-4 -left-4 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          </div>

          {/* Formulaire d'ajout */}
          <div className="p-8 bg-gray-50/50">
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Nouvelle tâche..."
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="flex-1 px-6 py-4 border-2 border-gray-200 rounded-xl focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all duration-200 bg-white/70 backdrop-blur-sm placeholder-gray-400 text-gray-700 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                onClick={addTodo}
                disabled={loading || !newTodo.trim()}
                className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:from-indigo-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl font-medium flex items-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
                {loading ? 'Ajout...' : 'Ajouter'}
              </button>
            </div>
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 mb-6 shadow-lg border border-white/50">
          <div className="flex gap-2 justify-center">
            {[
              { key: 'all', label: 'Toutes', icon: Circle },
              { key: 'pending', label: 'En cours', icon: Clock },
              { key: 'completed', label: 'Terminées', icon: CheckCircle2 }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-200 ${
                  filter === key
                    ? 'bg-indigo-500 text-white shadow-lg'
                    : 'bg-white/50 text-gray-600 hover:bg-white/80 hover:shadow-md'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Liste des todos */}
        <div className="space-y-4">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-16 bg-white/40 backdrop-blur-sm rounded-2xl border border-white/50">
              <div className="text-8xl mb-6">
                {filter === 'completed' ? '🎉' : filter === 'pending' ? '⏳' : '📝'}
              </div>
              <p className="text-xl font-medium text-gray-500 mb-2">
                {filter === 'completed' ? 'Aucune tâche terminée' : 
                 filter === 'pending' ? 'Aucune tâche en cours' : 
                 'Aucune tâche pour le moment'}
              </p>
              <p className="text-gray-400">
                {filter === 'all' ? 'Commencez par ajouter votre première tâche !' : 
                 'Changez de filtre pour voir d\'autres tâches'}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo, index) => (
              <div
                key={todo.id}
                className={`group bg-white/60 backdrop-blur-sm p-6 rounded-xl border transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] ${
                  todo.status
                    ? 'border-green-200 bg-green-50/50'
                    : 'border-gray-200/50 hover:border-indigo-300'
                }`}
                style={{ 
                  animationDelay: `${index * 100}ms`,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <button
                      onClick={() => statusTask(todo.id, todo.status)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                        todo.status
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
                      }`}
                    >
                      {todo.status && <Check className="w-4 h-4" />}
                    </button>
                    
                    <span className={`flex-1 text-lg transition-all duration-200 ${
                      todo.status 
                        ? 'text-gray-500 line-through' 
                        : 'text-gray-700 group-hover:text-gray-900'
                    }`}>
                      {todo.name}
                    </span>
                  </div>

                  <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => statusTask(todo.id, todo.status)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        todo.status
                          ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {todo.status ? 'Réactiver' : 'Terminer'}
                    </button>
                    
                    <button
                      onClick={() => deleteTask(todo.id)}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all duration-200 flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App