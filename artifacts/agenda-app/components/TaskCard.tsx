import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { type Task, useAgenda } from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  task: Task;
  onEdit: (task: Task) => void;
};

const PRIORITY_LABELS: Record<string, { label: string; color: string }> = {
  low: { label: "Baixa", color: "#10b981" },
  medium: { label: "Média", color: "#f59e0b" },
  high: { label: "Alta", color: "#ef4444" },
};

export default function TaskCard({ task, onEdit }: Props) {
  const colors = useColors();
  const { toggleTaskStatus, deleteTask, users } = useAgenda();
  const [pressed, setPressed] = useState(false);

  const isPending = task.status === "pending";
  const creator = users.find((u) => u.id === task.createdBy);
  const eventColor = task.color ?? colors.primary;
  const priority = PRIORITY_LABELS[task.priority ?? "medium"];

  function handleToggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleTaskStatus(task.id);
  }

  function handleDelete() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert("Excluir evento", "Deseja excluir este evento?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => deleteTask(task.id) },
    ]);
  }

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onEdit(task)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderLeftColor: eventColor,
          borderLeftWidth: 4,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <TouchableOpacity style={styles.checkbox} onPress={handleToggle} activeOpacity={0.7}>
        <View
          style={[
            styles.checkCircle,
            {
              borderColor: eventColor,
              backgroundColor: isPending ? "transparent" : eventColor,
            },
          ]}
        >
          {!isPending && <Feather name="check" size={12} color="#fff" />}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.title,
              { color: colors.foreground },
              !isPending && { textDecorationLine: "line-through", color: colors.mutedForeground },
            ]}
            numberOfLines={1}
          >
            {task.title}
          </Text>
          <View style={[styles.priorityBadge, { backgroundColor: priority.color + "22" }]}>
            <View style={[styles.priorityDot, { backgroundColor: priority.color }]} />
            <Text style={[styles.priorityText, { color: priority.color }]}>{priority.label}</Text>
          </View>
        </View>

        {task.description ? (
          <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={11} color={colors.mutedForeground} />
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {task.time}{task.endTime ? ` – ${task.endTime}` : ""}
            </Text>
          </View>
          {task.location ? (
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={11} color={colors.mutedForeground} />
              <Text style={[styles.meta, { color: colors.mutedForeground }]} numberOfLines={1}>
                {task.location}
              </Text>
            </View>
          ) : null}
          {creator && (
            <View style={styles.metaItem}>
              <View style={[styles.avatar, { backgroundColor: eventColor + "22" }]}>
                <Text style={[styles.avatarText, { color: eventColor }]}>{creator.avatar}</Text>
              </View>
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>{creator.name}</Text>
            </View>
          )}
        </View>

        <View style={[styles.statusBadge, { backgroundColor: isPending ? colors.pendingBg : colors.doneBg }]}>
          <Text style={[styles.statusText, { color: isPending ? colors.pendingFg : colors.doneFg }]}>
            {isPending ? "Pendente" : "Concluída"}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <Feather name="trash-2" size={15} color={colors.destructive} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  checkbox: { paddingTop: 2, paddingRight: 10 },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  content: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  title: { fontSize: 15, fontWeight: "600", flex: 1 },
  priorityBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  priorityDot: { width: 6, height: 6, borderRadius: 3 },
  priorityText: { fontSize: 10, fontWeight: "700" },
  desc: { fontSize: 13, lineHeight: 18, marginBottom: 8 },
  footer: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  avatar: { width: 16, height: 16, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 9, fontWeight: "700" },
  meta: { fontSize: 11 },
  statusBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: "700" },
  deleteBtn: { padding: 4, marginLeft: 8 },
});
