import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CalendarView from "@/components/CalendarView";
import DayDetailHeader from "@/components/DayDetailHeader";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";
import { type Task, useAgenda } from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function HomeScreen() {
  const colors = useColors();
  const { getTasksForDate } = useAgenda();
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const tasks = getTasksForDate(selectedDate);

  function handleAddTask() {
    setEditingTask(null);
    setModalVisible(true);
  }

  function handleEditTask(task: Task) {
    setEditingTask(task);
    setModalVisible(true);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={tasks}
        keyExtractor={(t) => t.id}
        ListHeaderComponent={
          <>
            <CalendarView selectedDate={selectedDate} onSelectDate={setSelectedDate} />
            <DayDetailHeader date={selectedDate} onAddTask={handleAddTask} />
            {tasks.length === 0 && (
              <View style={styles.empty}>
                <Text style={[styles.emptyIcon, { color: colors.mutedForeground }]}>📋</Text>
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Sem tarefas</Text>
                <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                  Toque em "+" para adicionar uma tarefa neste dia
                </Text>
              </View>
            )}
          </>
        }
        renderItem={({ item }) => (
          <TaskCard task={item} onEdit={handleEditTask} />
        )}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : 120 }}
        showsVerticalScrollIndicator={false}
      />

      <TaskModal
        visible={modalVisible}
        selectedDate={selectedDate}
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
  empty: {
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
