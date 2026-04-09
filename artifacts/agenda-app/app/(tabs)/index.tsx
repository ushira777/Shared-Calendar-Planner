import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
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
  const { getTasksForDate, searchTasks } = useAgenda();
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const tasks = searchQuery ? searchTasks(searchQuery) : getTasksForDate(selectedDate);

  function handleAddTask() {
    setEditingTask(null);
    setModalVisible(true);
  }

  function handleEditTask(task: Task) {
    setEditingTask(task);
    setModalVisible(true);
  }

  function toggleSearch() {
    Haptics.selectionAsync();
    setShowSearch((s) => !s);
    setSearchQuery("");
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.searchBar, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        {showSearch ? (
          <View style={[styles.searchInput, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Feather name="search" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.searchText, { color: colors.foreground }]}
              placeholder="Buscar eventos..."
              placeholderTextColor={colors.mutedForeground}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Feather name="x" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Agenda</Text>
        )}
        <TouchableOpacity onPress={toggleSearch} style={styles.searchToggle}>
          <Feather name={showSearch ? "x" : "search"} size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(t) => t.id}
        ListHeaderComponent={
          <>
            {!showSearch && (
              <CalendarView selectedDate={selectedDate} onSelectDate={setSelectedDate} />
            )}
            {!showSearch && (
              <DayDetailHeader date={selectedDate} onAddTask={handleAddTask} />
            )}
            {showSearch && searchQuery.length > 0 && (
              <View style={[styles.searchResultHeader, { borderBottomColor: colors.border }]}>
                <Text style={[styles.searchResultText, { color: colors.mutedForeground }]}>
                  {tasks.length} resultado{tasks.length !== 1 ? "s" : ""} para "{searchQuery}"
                </Text>
              </View>
            )}
            {tasks.length === 0 && (
              <View style={styles.empty}>
                <Feather name={showSearch ? "search" : "calendar"} size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                  {showSearch ? "Nenhum resultado" : "Sem eventos"}
                </Text>
                <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                  {showSearch
                    ? "Tente outro termo de busca"
                    : "Toque em + para adicionar um evento neste dia"}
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

      {!showSearch && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={handleAddTask}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={26} color="#fff" />
        </TouchableOpacity>
      )}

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
  container: { flex: 1 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  screenTitle: { fontSize: 22, fontWeight: "800", flex: 1 },
  searchInput: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchText: { flex: 1, fontSize: 15 },
  searchToggle: { padding: 4 },
  searchResultHeader: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  searchResultText: { fontSize: 13 },
  empty: { alignItems: "center", paddingTop: 48, paddingHorizontal: 40, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 8 },
  emptyDesc: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  fab: {
    position: "absolute",
    bottom: Platform.OS === "web" ? 100 : 100,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4f46e5",
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
