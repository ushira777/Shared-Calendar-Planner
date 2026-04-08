import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type TaskStatus = "pending" | "done";

export type Task = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  status: TaskStatus;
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
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt" | "createdBy">) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  setDayBackground: (date: string) => Promise<void>;
  removeDayBackground: (date: string) => void;
  getDayBackground: (date: string) => string | null;
  getTasksForDate: (date: string) => Task[];
};

const AgendaContext = createContext<AgendaContextValue | null>(null);

const TASKS_KEY = "agenda_tasks";
const BG_KEY = "agenda_backgrounds";
const USER_KEY = "agenda_current_user";

const DEFAULT_USERS: User[] = [
  { id: "u1", name: "Você", avatar: "U" },
  { id: "u2", name: "Maria", avatar: "M" },
  { id: "u3", name: "João", avatar: "J" },
];

const SAMPLE_TASKS: Task[] = [
  {
    id: "t1",
    title: "Reunião de equipe",
    description: "Revisão das metas mensais",
    date: new Date().toISOString().split("T")[0],
    time: "10:00",
    status: "pending",
    createdBy: "u2",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "t2",
    title: "Almoço com cliente",
    description: "Restaurante do centro",
    date: new Date().toISOString().split("T")[0],
    time: "12:30",
    status: "done",
    createdBy: "u1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function AgendaProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [dayBackgrounds, setDayBackgrounds] = useState<DayBackground[]>([]);
  const [currentUser] = useState<User>(DEFAULT_USERS[0]);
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

  const setDayBackground = useCallback(
    async (date: string) => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        const updated = [
          ...dayBackgrounds.filter((b) => b.date !== date),
          { date, uri },
        ];
        saveBackgrounds(updated);
      }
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

  return (
    <AgendaContext.Provider
      value={{
        tasks,
        dayBackgrounds,
        currentUser,
        users,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        setDayBackground,
        removeDayBackground,
        getDayBackground,
        getTasksForDate,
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
