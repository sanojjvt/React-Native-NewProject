import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const TasksContext = createContext(null);

const URGENCY_LEVELS = ['alta', 'media', 'baixa'];

// Cores e rótulos de urgência, compartilhados entre todas as telas
export const URGENCY_META = {
  alta: { label: 'Alta', color: '#FF5555', bg: 'rgba(255,85,85,0.12)' },
  media: { label: 'Média', color: '#F0A030', bg: 'rgba(240,160,48,0.12)' },
  baixa: { label: 'Baixa', color: '#4FA8F0', bg: 'rgba(79,168,240,0.12)' },
};

export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState([]);

  const addTask = useCallback(({ title, description = '', urgency = 'media', dueDate = '' }) => {
    const id = Date.now().toString();
    const newTask = {
      id,
      title: title.trim(),
      description: description.trim(),
      urgency: URGENCY_LEVELS.includes(urgency) ? urgency : 'media',
      dueDate: dueDate.trim(),
      completed: false,
      createdAt: new Date().toLocaleDateString('pt-BR'),
    };
    setTasks((prev) => [newTask, ...prev]);
    return id;
  }, []);

  const updateTask = useCallback((id, updates) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  }, []);

  const removeTask = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleComplete = useCallback((id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const markDone = useCallback((id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: true } : t))
    );
  }, []);

  const updateDescription = useCallback((id, description) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, description } : t))
    );
  }, []);

  const clearAllTasks = useCallback(() => {
    setTasks([]);
  }, []);

  const getTaskById = useCallback(
    (id) => tasks.find((t) => t.id === id),
    [tasks]
  );

  // Estatísticas derivadas, recalculadas apenas quando as tarefas mudam
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    return {
      total,
      completed,
      pending,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      pendingRate: total > 0 ? Math.round((pending / total) * 100) : 0,
      byUrgency: {
        alta: tasks.filter((t) => t.urgency === 'alta').length,
        media: tasks.filter((t) => t.urgency === 'media').length,
        baixa: tasks.filter((t) => t.urgency === 'baixa').length,
      },
    };
  }, [tasks]);

  return (
    <TasksContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        removeTask,
        toggleComplete,
        markDone,
        updateDescription,
        clearAllTasks,
        getTaskById,
        stats,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks must be used inside TasksProvider');
  return ctx;
}
