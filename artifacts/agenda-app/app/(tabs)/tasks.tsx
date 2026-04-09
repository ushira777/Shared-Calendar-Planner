import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";
import { type Task, type TaskStatus, useAgenda } from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

type Filter = "all" | "pending" | "done";
type PriorityFilter = "all" | "high" | "medium" | "low";

const PRIORITY_COLORS: Record<string, string> = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981",
};

export default function TasksScreen() {
  const colors = useColors();
  const { tasks } = useAgenda();
  const [filter, setFilter] = useState<Filter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => filter === "all" || t.status === filter)
      .filter((t) => priorityFilter === "all" || t.priority === priorityFilter)
      .sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        const pa = priorityOrder[a.priority ?? "medium"];
        const pb = priorityOrder[b.priority ?? "medium"];
        if (pa !== pb) return pa - pb;
        return a.time.localeCompare(b.time);
      });
  }, [tasks, filter, priorityFilter]);

  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const highCount = tasks.filter((t) => t.priority === "high" && t.status === "pending").length;

  function handleEdit(task: Task) {
    setEditingTask(task);
    setModalVisible(true);
  }

  const STATUS_FILTERS: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: tasks.length },
    { key: "pending", label: "Pendentes", count: pendingCount },
    { key: "done", label: "Concluídas", count: doneCount },
  ];

  const PRIORITY_FILTERS: { key: PriorityFilter; label: string; color: string }[] = [
    { key: "all", label: "Todas", color: colors.primary },
    { key: "high", label: "Alta", color: "#ef4444" },
    { key: "medium", label: "Média", color: "#f59e0b" },
    { key: "low", label: "Baixa", color: "#10b981" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {highCount > 0 && (
        <View style={[styles.alertBanner, { backgroundColor: "#fee2e2", borderColor: "#ef4444" }]}>
          <Feather name="alert-triangle" size={14} color="#ef4444" />
          <Text style={{ color: "#b91c1c", fontSize: 13, fontWeight: "600", flex: 1 }}>
            {highCount} tarefa{highCount !== 1 ? "s" : ""} de alta prioridade pendente{highCount !== 1 ? "s" : ""}
          </Text>
        </View>
      )}

      <View style={[styles.filterRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {STATUS_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, filter === f.key && { backgroundColor: colors.primary }]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, { color: filter === f.key ? "#fff" : colors.mutedForeground }]}>
              {f.label}
            </Text>
            <View style={[styles.filterBadge, { backgroundColor: filter === f.key ? "rgba(255,255,255,0.25)" : colors.secondary }]}>
              <Text style={[styles.filterBadgeText, { color: filter === f.key ? "#fff" : colors.primary }]}>
                {f.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.priorityRow}>
        {PRIORITY_FILTERS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[
              styles.priorityBtn,
              { borderColor: p.color + "44" },
              priorityFilter === p.key && { backgroundColor: p.color, borderColor: p.color },
            ]}
            onPress={() => setPriorityFilter(p.key)}
          >
            {p.key !== "all" && (
              <View style={[styles.pDot, { backgroundColor: priorityFilter === p.key ? "#fff" : p.color }]} />
            )}
            <Text style={[styles.priorityBtnText, { color: priorityFilter === p.key ? "#fff" : p.color }]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => <TaskCard task={item} onEdit={handleEdit} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="check-circle" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nenhuma tarefa</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              {filter === "done" ? "Nenhuma tarefa concluída ainda" : "Sem tarefas com este filtro"}
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingTop: 4, paddingBottom: Platform.OS === "web" ? 34 : 120 }}
        showsVerticalScrollIndicator={false}
      />

      <TaskModal
        visible={modalVisible}
        selectedDate={todayStr}
        task={editingTask}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 0,
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
  },
  filterBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  filterText: { fontSize: 13, fontWeight: "600" },
  filterBadge: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 10 },
  filterBadgeText: { fontSize: 11, fontWeight: "700" },
  priorityRow: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  priorityBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  pDot: { width: 6, height: 6, borderRadius: 3 },
  priorityBtnText: { fontSize: 12, fontWeight: "700" },
  empty: { alignItems: "center", paddingTop: 60, paddingHorizontal: 40, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 8 },
  emptyDesc: { fontSize: 14, textAlign: "center" },
});
