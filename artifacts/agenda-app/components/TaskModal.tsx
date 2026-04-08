import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Task, type TaskStatus, useAgenda } from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  visible: boolean;
  selectedDate: string;
  task?: Task | null;
  onClose: () => void;
};

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = ["00", "15", "30", "45"];

export default function TaskModal({ visible, selectedDate, task, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addTask, updateTask, users, currentUser } = useAgenda();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hour, setHour] = useState("09");
  const [minute, setMinute] = useState("00");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [assignedTo, setAssignedTo] = useState(currentUser.id);

  useEffect(() => {
    if (visible) {
      if (task) {
        setTitle(task.title);
        setDescription(task.description);
        const [h, m] = task.time.split(":");
        setHour(h);
        setMinute(m);
        setStatus(task.status);
        setAssignedTo(task.createdBy);
      } else {
        setTitle("");
        setDescription("");
        setHour("09");
        setMinute("00");
        setStatus("pending");
        setAssignedTo(currentUser.id);
      }
    }
  }, [visible, task]);

  function handleSave() {
    if (!title.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const data = {
      title: title.trim(),
      description: description.trim(),
      date: selectedDate,
      time: `${hour}:${minute}`,
      status,
    };

    if (task) {
      updateTask(task.id, { ...data, createdBy: assignedTo });
    } else {
      addTask(data);
    }
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.background }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <Text style={{ color: colors.mutedForeground, fontSize: 15 }}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {task ? "Editar Tarefa" : "Nova Tarefa"}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.headerBtn}>
            <Text style={[styles.saveText, { color: title.trim() ? colors.primary : colors.mutedForeground }]}>
              Salvar
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.titleInput, { color: colors.foreground }]}
              placeholder="Título da tarefa"
              placeholderTextColor={colors.mutedForeground}
              value={title}
              onChangeText={setTitle}
              autoFocus={!task}
              returnKeyType="next"
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <TextInput
              style={[styles.descInput, { color: colors.foreground }]}
              placeholder="Descrição (opcional)"
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>HORÁRIO</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.timeRow}>
              <Text style={[styles.timeLabel, { color: colors.foreground }]}>Hora</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                {HOURS.map((h) => (
                  <TouchableOpacity
                    key={h}
                    onPress={() => setHour(h)}
                    style={[
                      styles.pickerItem,
                      h === hour && { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text style={[styles.pickerText, { color: h === hour ? "#fff" : colors.foreground }]}>
                      {h}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.timeRow}>
              <Text style={[styles.timeLabel, { color: colors.foreground }]}>Min</Text>
              <View style={styles.minuteRow}>
                {MINUTES.map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setMinute(m)}
                    style={[
                      styles.pickerItem,
                      m === minute && { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text style={[styles.pickerText, { color: m === minute ? "#fff" : colors.foreground }]}>
                      {m}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>STATUS</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.statusRow}>
              <TouchableOpacity
                style={[
                  styles.statusBtn,
                  status === "pending" && { backgroundColor: colors.pendingBg, borderColor: colors.pending },
                ]}
                onPress={() => setStatus("pending")}
              >
                <View style={[styles.statusDot, { backgroundColor: colors.pending }]} />
                <Text style={[styles.statusText, { color: status === "pending" ? colors.pendingFg : colors.mutedForeground }]}>
                  Pendente
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusBtn,
                  status === "done" && { backgroundColor: colors.doneBg, borderColor: colors.done },
                ]}
                onPress={() => setStatus("done")}
              >
                <View style={[styles.statusDot, { backgroundColor: colors.done }]} />
                <Text style={[styles.statusText, { color: status === "done" ? colors.doneFg : colors.mutedForeground }]}>
                  Concluída
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>CRIADO POR</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {users.map((user, idx) => (
              <View key={user.id}>
                <TouchableOpacity
                  style={styles.userRow}
                  onPress={() => setAssignedTo(user.id)}
                >
                  <View style={[styles.avatar, { backgroundColor: assignedTo === user.id ? colors.primary : colors.secondary }]}>
                    <Text style={[styles.avatarText, { color: assignedTo === user.id ? "#fff" : colors.primary }]}>
                      {user.avatar}
                    </Text>
                  </View>
                  <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
                  {assignedTo === user.id && (
                    <Feather name="check" size={16} color={colors.primary} />
                  )}
                </TouchableOpacity>
                {idx < users.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: {
    minWidth: 70,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  saveText: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "right",
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: "hidden",
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 6,
  },
  titleInput: {
    fontSize: 17,
    fontWeight: "600",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  descInput: {
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 80,
    textAlignVertical: "top",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  timeLabel: {
    fontSize: 15,
    fontWeight: "500",
    width: 36,
  },
  pickerScroll: {
    flex: 1,
  },
  minuteRow: {
    flexDirection: "row",
    gap: 8,
  },
  pickerItem: {
    width: 44,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  pickerText: {
    fontSize: 15,
    fontWeight: "600",
  },
  statusRow: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
  },
  statusBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 13,
    fontWeight: "700",
  },
  userName: {
    fontSize: 15,
    flex: 1,
  },
});
