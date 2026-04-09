import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type TaskStatus = "pending" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type TaskColor =
  | "#4f46e5"
  | "#ef4444"
  | "#f59e0b"
  | "#10b981"
  | "#ec4899"
  | "#8b5cf6"
  | "#0ea5e9";

export type Task = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  endTime: string;
  status: TaskStatus;
  priority: TaskPriority;
  color: TaskColor;
  location: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type DayBackground = {
  date: string;
  uri: string;
};

export type User = {
  id: string;
  name: string;
  avatar: string;
};

type AgendaContextValue = {
  tasks: Task[];
  dayBackgrounds: DayBackground[];
  currentUser: User;
  users: User[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt" | "createdBy">) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  setDayBackgroundUri: (date: string, uri: string) => void;
  removeDayBackground: (date: string) => void;
  getDayBackground: (date: string) => string | null;
  getTasksForDate: (date: string) => Task[];
  searchTasks: (query: string) => Task[];
};

const AgendaContext = createContext<AgendaContextValue | null>(null);

const TASKS_KEY = "agenda_tasks_v2";
const BG_KEY = "agenda_backgrounds";

const DEFAULT_USERS: User[] = [
  { id: "u1", name: "Você", avatar: "V" },
  { id: "u2", name: "Maria", avatar: "M" },
  { id: "u3", name: "João", avatar: "J" },
];

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function todayIso() {
  return new Date().toISOString().split("T")[0];
}

const SAMPLE_TASKS: Task[] = [
  {
    id: "t1",
    title: "Reunião de equipe",
    description: "Revisão das metas mensais",
    date: todayIso(),
    time: "10:00",
    endTime: "11:00",
    status: "pending",
    priority: "high",
    color: "#4f46e5",
    location: "Sala de reunião",
    createdBy: "u2",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "t2",
    title: "Almoço com cliente",
    description: "Restaurante do centro",
    date: todayIso(),
    time: "12:30",
    endTime: "14:00",
    status: "done",
    priority: "medium",
    color: "#10b981",
    location: "Restaurante Central",
    createdBy: "u1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "t3",
    title: "Enviar relatório",
    description: "Relatório mensal para a diretoria",
    date: todayIso(),
    time: "16:00",
    endTime: "17:00",
    status: "pending",
    priority: "high",
    color: "#ef4444",
    location: "",
    createdBy: "u1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function AgendaProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [dayBackgrounds, setDayBackgrounds] = useState<DayBackground[]>([]);
  const [currentUser] = useState<User>(DEFAULT_USERS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const users = DEFAULT_USERS;

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [tasksRaw, bgRaw] = await Promise.all([
        AsyncStorage.getItem(TASKS_KEY),
        AsyncStorage.getItem(BG_KEY),
      ]);
      if (tasksRaw) {
        const parsed = JSON.parse(tasksRaw) as Task[];
        if (parsed.length > 0) setTasks(parsed);
      }
      if (bgRaw) {
        setDayBackgrounds(JSON.parse(bgRaw) as DayBackground[]);
      }
    } catch {}
  }

  async function saveTasks(updated: Task[]) {
    setTasks(updated);
    try {
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
    } catch {}
  }

  async function saveBackgrounds(updated: DayBackground[]) {
    setDayBackgrounds(updated);
    try {
      await AsyncStorage.setItem(BG_KEY, JSON.stringify(updated));
    } catch {}
  }

  const addTask = useCallback(
    (task: Omit<Task, "id" | "createdAt" | "updatedAt" | "createdBy">) => {
      const now = new Date().toISOString();
      const newTask: Task = {
        ...task,
        id: generateId(),
        createdBy: currentUser.id,
        createdAt: now,
        updatedAt: now,
      };
      saveTasks([...tasks, newTask]);
    },
    [tasks, currentUser]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Task>) => {
      const updated = tasks.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      );
      saveTasks(updated);
    },
    [tasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      saveTasks(tasks.filter((t) => t.id !== id));
    },
    [tasks]
  );

  const toggleTaskStatus = useCallback(
    (id: string) => {
      const updated = tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status: (t.status === "pending" ? "done" : "pending") as TaskStatus,
              updatedAt: new Date().toISOString(),
            }
          : t
      );
      saveTasks(updated);
    },
    [tasks]
  );

  const setDayBackgroundUri = useCallback(
    (date: string, uri: string) => {
      const updated = [
        ...dayBackgrounds.filter((b) => b.date !== date),
        { date, uri },
      ];
      saveBackgrounds(updated);
    },
    [dayBackgrounds]
  );

  const removeDayBackground = useCallback(
    (date: string) => {
      saveBackgrounds(dayBackgrounds.filter((b) => b.date !== date));
    },
    [dayBackgrounds]
  );

  const getDayBackground = useCallback(
    (date: string): string | null => {
      return dayBackgrounds.find((b) => b.date === date)?.uri ?? null;
    },
    [dayBackgrounds]
  );

  const getTasksForDate = useCallback(
    (date: string): Task[] => {
      return tasks.filter((t) => t.date === date).sort((a, b) => a.time.localeCompare(b.time));
    },
    [tasks]
  );

  const searchTasks = useCallback(
    (query: string): Task[] => {
      if (!query.trim()) return [];
      const q = query.toLowerCase();
      return tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q)
      );
    },
    [tasks]
  );

  return (
    <AgendaContext.Provider
      value={{
        tasks,
        dayBackgrounds,
        currentUser,
        users,
        searchQuery,
        setSearchQuery,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        setDayBackgroundUri,
        removeDayBackground,
        getDayBackground,
        getTasksForDate,
        searchTasks,
      }}
    >
      {children}
    </AgendaContext.Provider>
  );
}

export function useAgenda() {
  const ctx = useContext(AgendaContext);
  if (!ctx) throw new Error("useAgenda must be used inside AgendaProvider");
  return ctx;
}
