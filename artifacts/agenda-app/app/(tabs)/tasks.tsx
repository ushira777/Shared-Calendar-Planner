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

export default function TasksScreen() {
  const colors = useColors();
  const { tasks } = useAgenda();
  const [filter, setFilter] = useState<Filter>("all");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => filter === "all" || t.status === filter)
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return a.time.localeCompare(b.time);
      });
  }, [tasks, filter]);

  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  function handleEdit(task: Task) {
    setEditingTask(task);
    setModalVisible(true);
  }

  const FILTERS: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: tasks.length },
    { key: "pending", label: "Pendentes", count: pendingCount },
    { key: "done", label: "Concluídas", count: doneCount },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.filterRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[
              styles.filterBtn,
              filter === f.key && { backgroundColor: colors.primary },
            ]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, { color: filter === f.key ? "#fff" : colors.mutedForeground }]}>
              {f.label}
            </Text>
            <View
              style={[
                styles.filterBadge,
                { backgroundColor: filter === f.key ? "rgba(255,255,255,0.25)" : colors.secondary },
              ]}
            >
              <Text style={[styles.filterBadgeText, { color: filter === f.key ? "#fff" : colors.primary }]}>
                {f.count}
              </Text>
            </View>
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
              {filter === "done" ? "Nenhuma tarefa concluída ainda" : "Nenhuma tarefa pendente"}
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingTop: 8, paddingBottom: Platform.OS === "web" ? 34 : 120 }}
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
  container: {
    flex: 1,
  },
  filterRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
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
  filterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  filterBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: "center",
  },
});
