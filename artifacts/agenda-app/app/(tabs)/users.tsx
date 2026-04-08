import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import TaskCard from "@/components/TaskCard";
import { type Task, useAgenda } from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

export default function UsersScreen() {
  const colors = useColors();
  const { users, tasks } = useAgenda();

  const userStats = useMemo(() => {
    return users.map((user) => {
      const userTasks = tasks.filter((t) => t.createdBy === user.id);
      return {
        user,
        total: userTasks.length,
        pending: userTasks.filter((t) => t.status === "pending").length,
        done: userTasks.filter((t) => t.status === "done").length,
        tasks: userTasks.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
      };
    });
  }, [users, tasks]);

  return (
    <FlatList
      data={userStats}
      keyExtractor={(item) => item.user.id}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : 120 }}
      renderItem={({ item }) => (
        <View style={styles.userSection}>
          <View style={[styles.userHeader, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{item.user.avatar}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.foreground }]}>{item.user.name}</Text>
              <Text style={[styles.userSub, { color: colors.mutedForeground }]}>
                {item.total} tarefa{item.total !== 1 ? "s" : ""}
              </Text>
            </View>
            <View style={styles.statsRight}>
              <View style={[styles.statPill, { backgroundColor: colors.pendingBg }]}>
                <Text style={[styles.statNum, { color: colors.pendingFg }]}>{item.pending}</Text>
                <Text style={[styles.statLabel, { color: colors.pendingFg }]}>pend.</Text>
              </View>
              <View style={[styles.statPill, { backgroundColor: colors.doneBg }]}>
                <Text style={[styles.statNum, { color: colors.doneFg }]}>{item.done}</Text>
                <Text style={[styles.statLabel, { color: colors.doneFg }]}>feito</Text>
              </View>
            </View>
          </View>

          {item.tasks.length > 0 ? (
            item.tasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={() => {}} />
            ))
          ) : (
            <View style={styles.noTasks}>
              <Feather name="inbox" size={20} color={colors.mutedForeground} />
              <Text style={[styles.noTasksText, { color: colors.mutedForeground }]}>
                Nenhuma tarefa ainda
              </Text>
            </View>
          )}
        </View>
      )}
      ListHeaderComponent={
        <View style={[styles.headerBanner, { backgroundColor: colors.primary }]}>
          <Feather name="users" size={22} color="#fff" />
          <Text style={styles.headerTitle}>Tarefas por usuário</Text>
          <Text style={styles.headerSub}>
            Todos podem ver e editar as tarefas
          </Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  userSection: {
    marginTop: 16,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 4,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "700",
  },
  userSub: {
    fontSize: 12,
    marginTop: 2,
  },
  statsRight: {
    flexDirection: "row",
    gap: 6,
  },
  statPill: {
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    minWidth: 44,
  },
  statNum: {
    fontSize: 16,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 9,
    fontWeight: "600",
  },
  noTasks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  noTasksText: {
    fontSize: 13,
  },
  headerBanner: {
    margin: 16,
    borderRadius: 16,
    padding: 20,
    gap: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    marginTop: 8,
  },
  headerSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
});
