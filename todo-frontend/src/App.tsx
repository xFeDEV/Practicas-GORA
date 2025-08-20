// src/App.tsx
import { useState, useEffect } from "react";
import "./App.css"; // Importa el css aunque esté vacío por ahora

// 1. Define la "forma" de una tarea, debe coincidir con la entidad de NestJS
interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

function App() {
  // 2. Estado para guardar la lista de tareas que viene de la API
  const [tasks, setTasks] = useState<Task[]>([]);
  // Estado para el mensaje de carga
  const [loading, setLoading] = useState(true);

  // 3. useEffect para ejecutar la llamada a la API cuando el componente se monta
  useEffect(() => {
    async function fetchTasks() {
      try {
        const response = await fetch("http://localhost:3000/tasks");
        const data: Task[] = await response.json();
        setTasks(data); // Guardamos las tareas en el estado
      } catch (error) {
        console.error("Error al obtener las tareas:", error);
      } finally {
        setLoading(false); // Dejamos de cargar, ya sea con éxito o error
      }
    }

    fetchTasks();
  }, []); // El array vacío [] significa que este efecto se ejecuta solo una vez

  // Estados para el formulario de nueva tarea
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Estados para edición
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch("http://localhost:3000/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title: title.trim(), 
          description: description.trim() || undefined 
        }),
      });
      const newTask = await response.json();

      setTasks([...tasks, newTask]);
      setTitle("");
      setDescription("");
    } catch (error) {
      console.error("Error al crear la tarea:", error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await fetch(`http://localhost:3000/tasks/${taskId}`, {
        method: "DELETE",
      });
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (error) {
      console.error("Error al eliminar la tarea:", error);
    }
  };

  const handleToggleCompleted = async (task: Task) => {
    try {
      const response = await fetch(`http://localhost:3000/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });
      const updatedTask = await response.json();

      setTasks(tasks.map(t => t.id === task.id ? updatedTask : t));
    } catch (error) {
      console.error("Error al actualizar el estado de la tarea:", error);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    try {
      const response = await fetch(`http://localhost:3000/tasks/${editingTask.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim() || undefined,
        }),
      });
      const updatedTask = await response.json();

      setTasks(tasks.map(t => t.id === editingTask.id ? updatedTask : t));
      setEditingTask(null);
      setEditTitle("");
      setEditDescription("");
    } catch (error) {
      console.error("Error al actualizar la tarea:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setEditTitle("");
    setEditDescription("");
  };

  // 4. Renderizado condicional y mapeo de la lista
  return (
    <main>
      <header style={{ textAlign: "center", marginBottom: "40px" }}>
        <img
          src="/logo.png"
          alt="Gora Inversiones Logo"
          style={{ maxWidth: "300px" }}
        />
        <h1
          style={{
            color: "#000",
            borderTop: "4px solid var(--primary-color)",
            paddingTop: "10px",
          }}
        >
          Gestor de Tareas
        </h1>
      </header>

      <form onSubmit={handleAddTask} className="task-form">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título de la tarea"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descripción (opcional)"
          rows={3}
        />
        <button type="submit">Añadir Tarea</button>
      </form>

      <div className="task-list">
        {loading ? (
          <p>Cargando tareas...</p>
        ) : tasks.length > 0 ? (
          tasks.map((task) => (
            <div key={task.id} className="task-item">
              {editingTask?.id === task.id ? (
                // Formulario de edición
                <form onSubmit={handleSaveEdit} className="edit-form">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Título de la tarea"
                    required
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Descripción (opcional)"
                    rows={3}
                  />
                  <div className="edit-buttons">
                    <button type="submit">Guardar</button>
                    <button type="button" onClick={handleCancelEdit}>Cancelar</button>
                  </div>
                </form>
              ) : (
                // Vista normal de la tarea
                <>
                  <div className="task-content">
                    <h3 className={task.completed ? "completed" : ""}>{task.title}</h3>
                    {task.description && (
                      <p className={task.completed ? "completed" : ""}>{task.description}</p>
                    )}
                    <span className="task-status">
                      {task.completed ? "Completada ✅" : "Pendiente ⏳"}
                    </span>
                  </div>
                  <div className="task-actions">
                    <button 
                      onClick={() => handleToggleCompleted(task)}
                      className={task.completed ? "mark-pending" : "mark-completed"}
                    >
                      {task.completed ? "Marcar Pendiente" : "Marcar Completada"}
                    </button>
                    <button onClick={() => handleEditTask(task)} className="edit-btn">
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDeleteTask(task.id)} 
                      className="delete-btn"
                    >
                      Eliminar
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <p>No hay tareas pendientes. ¡Añade una nueva!</p>
        )}
      </div>
    </main>
  );
}

export default App;
