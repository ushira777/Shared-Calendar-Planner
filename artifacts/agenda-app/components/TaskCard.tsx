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

export default function TaskCard({ task, onEdit }: Props) {
  const colors = useColors();
  const { toggleTaskStatus, deleteTask, users } = useAgenda();
  const [pressed, setPressed] = useState(false);

  const isPending = task.status === "pending";
  const creator = users.find((u) => u.id === task.createdBy);

  function handleToggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleTaskStatus(task.id);
  }

  function handleDelete() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert("Excluir tarefa", "Tem certeza que deseja excluir esta tarefa?", [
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
          borderColor: isPending ? colors.pending : colors.done,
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
              borderColor: isPending ? colors.pending : colors.done,
              backgroundColor: isPending ? "transparent" : colors.done,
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
          <View
            style={[
              styles.badge,
              { backgroundColor: isPending ? colors.pendingBg : colors.doneBg },
            ]}
          >
            <Text style={[styles.badgeText, { color: isPending ? colors.pendingFg : colors.doneFg }]}>
              {isPending ? "Pendente" : "Concluída"}
            </Text>
          </View>
        </View>

        {task.description ? (
          <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <View style={styles.timeRow}>
            <Feather name="clock" size={11} color={colors.mutedForeground} />
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>{task.time}</Text>
          </View>
          {creator && (
            <View style={styles.creatorRow}>
              <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.avatarText, { color: colors.primary }]}>{creator.avatar}</Text>
              </View>
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>{creator.name}</Text>
            </View>
          )}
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
  checkbox: {
    paddingTop: 2,
    paddingRight: 10,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  desc: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  creatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  avatar: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 9,
    fontWeight: "700",
  },
  meta: {
    fontSize: 12,
  },
  deleteBtn: {
    padding: 4,
    marginLeft: 8,
  },
});
