import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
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
import {
  type Task,
  type TaskColor,
  type TaskPriority,
  type TaskStatus,
  useAgenda,
} from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  visible: boolean;
  selectedDate: string;
  task?: Task | null;
  onClose: () => void;
};

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = ["00", "15", "30", "45"];

const EVENT_COLORS: { color: TaskColor; label: string }[] = [
  { color: "#4f46e5", label: "Índigo" },
  { color: "#ef4444", label: "Vermelho" },
  { color: "#f59e0b", label: "Âmbar" },
  { color: "#10b981", label: "Verde" },
  { color: "#ec4899", label: "Rosa" },
  { color: "#8b5cf6", label: "Violeta" },
  { color: "#0ea5e9", label: "Azul" },
];

const PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: "low", label: "Baixa", color: "#10b981" },
  { value: "medium", label: "Média", color: "#f59e0b" },
  { value: "high", label: "Alta", color: "#ef4444" },
];

export default function TaskModal({ visible, selectedDate, task, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addTask, updateTask, users, currentUser } = useAgenda();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [hour, setHour] = useState("09");
  const [minute, setMinute] = useState("00");
  const [endHour, setEndHour] = useState("10");
  const [endMinute, setEndMinute] = useState("00");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [color, setColor] = useState<TaskColor>("#4f46e5");
  const [assignedTo, setAssignedTo] = useState(currentUser.id);

  useEffect(() => {
    if (visible) {
      if (task) {
        setTitle(task.title);
        setDescription(task.description);
        setLocation(task.location ?? "");
        const [h, m] = task.time.split(":");
        setHour(h);
        setMinute(m);
        if (task.endTime) {
          const [eh, em] = task.endTime.split(":");
          setEndHour(eh);
          setEndMinute(em);
        }
        setStatus(task.status);
        setPriority(task.priority ?? "medium");
        setColor(task.color ?? "#4f46e5");
        setAssignedTo(task.createdBy);
      } else {
        setTitle("");
        setDescription("");
        setLocation("");
        setHour("09");
        setMinute("00");
        setEndHour("10");
        setEndMinute("00");
        setStatus("pending");
        setPriority("medium");
        setColor("#4f46e5");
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
      location: location.trim(),
      date: selectedDate,
      time: `${hour}:${minute}`,
      endTime: `${endHour}:${endMinute}`,
      status,
      priority,
      color,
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
            {task ? "Editar Evento" : "Novo Evento"}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.headerBtn}>
            <Text style={[styles.saveText, { color: title.trim() ? colors.primary : colors.mutedForeground }]}>
              Salvar
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
          <View style={[styles.colorBar, { backgroundColor: color }]}>
            <Text style={styles.colorBarText}>Cor do evento</Text>
            <View style={styles.colorRow}>
              {EVENT_COLORS.map((c) => (
                <TouchableOpacity
                  key={c.color}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c.color },
                    color === c.color && styles.colorDotSelected,
                  ]}
                  onPress={() => setColor(c.color)}
                />
              ))}
            </View>
          </View>

          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.titleInput, { color: colors.foreground }]}
              placeholder="Título do evento"
              placeholderTextColor={colors.mutedForeground}
              value={title}
              onChangeText={setTitle}
              autoFocus={!task}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <TextInput
              style={[styles.descInput, { color: colors.foreground }]}
              placeholder="Descrição (opcional)"
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.locationInput, { color: colors.foreground }]}
                placeholder="Localização (opcional)"
                placeholderTextColor={colors.mutedForeground}
                value={location}
                onChangeText={setLocation}
              />
            </View>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>HORÁRIO</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.timeRow}>
              <Feather name="clock" size={15} color={colors.mutedForeground} />
              <Text style={[styles.timeLabel, { color: colors.mutedForeground }]}>Início</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                {HOURS.map((h) => (
                  <TouchableOpacity
                    key={h}
                    onPress={() => setHour(h)}
                    style={[styles.pickerItem, h === hour && { backgroundColor: color }]}
                  >
                    <Text style={[styles.pickerText, { color: h === hour ? "#fff" : colors.foreground }]}>{h}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={[styles.colon, { color: colors.foreground }]}>:</Text>
              <View style={styles.minuteRow}>
                {MINUTES.map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setMinute(m)}
                    style={[styles.pickerItem, m === minute && { backgroundColor: color }]}
                  >
                    <Text style={[styles.pickerText, { color: m === minute ? "#fff" : colors.foreground }]}>{m}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.timeRow}>
              <Feather name="clock" size={15} color={colors.mutedForeground} />
              <Text style={[styles.timeLabel, { color: colors.mutedForeground }]}>Fim</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                {HOURS.map((h) => (
                  <TouchableOpacity
                    key={h}
                    onPress={() => setEndHour(h)}
                    style={[styles.pickerItem, h === endHour && { backgroundColor: color }]}
                  >
                    <Text style={[styles.pickerText, { color: h === endHour ? "#fff" : colors.foreground }]}>{h}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={[styles.colon, { color: colors.foreground }]}>:</Text>
              <View style={styles.minuteRow}>
                {MINUTES.map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setEndMinute(m)}
                    style={[styles.pickerItem, m === endMinute && { backgroundColor: color }]}
                  >
                    <Text style={[styles.pickerText, { color: m === endMinute ? "#fff" : colors.foreground }]}>{m}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PRIORIDADE</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.priorityRow}>
              {PRIORITIES.map((p) => (
                <TouchableOpacity
                  key={p.value}
                  style={[
                    styles.priorityBtn,
                    priority === p.value && { backgroundColor: p.color + "22", borderColor: p.color },
                  ]}
                  onPress={() => setPriority(p.value)}
                >
                  <View style={[styles.priorityDot, { backgroundColor: p.color }]} />
                  <Text style={[styles.priorityText, { color: priority === p.value ? p.color : colors.mutedForeground }]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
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
                <TouchableOpacity style={styles.userRow} onPress={() => setAssignedTo(user.id)}>
                  <View style={[styles.avatar, { backgroundColor: assignedTo === user.id ? color : colors.secondary }]}>
                    <Text style={[styles.avatarText, { color: assignedTo === user.id ? "#fff" : colors.primary }]}>
                      {user.avatar}
                    </Text>
                  </View>
                  <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
                  {assignedTo === user.id && <Feather name="check" size={16} color={color} />}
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
  headerBtn: { minWidth: 70 },
  headerTitle: { fontSize: 17, fontWeight: "700" },
  saveText: { fontSize: 15, fontWeight: "600", textAlign: "right" },
  colorBar: { padding: 16, gap: 10 },
  colorBarText: { color: "#fff", fontSize: 12, fontWeight: "600", opacity: 0.8 },
  colorRow: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  colorDot: { width: 28, height: 28, borderRadius: 14 },
  colorDotSelected: { borderWidth: 3, borderColor: "#fff", transform: [{ scale: 1.15 }] },
  section: { borderRadius: 14, borderWidth: 1, marginHorizontal: 16, marginBottom: 12, overflow: "hidden" },
  sectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginHorizontal: 16, marginTop: 20, marginBottom: 6 },
  titleInput: { fontSize: 17, fontWeight: "600", paddingHorizontal: 16, paddingVertical: 14 },
  descInput: { fontSize: 15, paddingHorizontal: 16, paddingVertical: 12, minHeight: 60, textAlignVertical: "top" },
  locationRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  locationInput: { flex: 1, fontSize: 15 },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  timeRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 12, gap: 8 },
  timeLabel: { fontSize: 12, fontWeight: "600", width: 32 },
  colon: { fontSize: 16, fontWeight: "700" },
  pickerScroll: { flex: 1, maxHeight: 40 },
  minuteRow: { flexDirection: "row", gap: 4 },
  pickerItem: { width: 38, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center", marginRight: 4 },
  pickerText: { fontSize: 13, fontWeight: "600" },
  priorityRow: { flexDirection: "row", gap: 8, padding: 12 },
  priorityBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  priorityText: { fontSize: 13, fontWeight: "600" },
  statusRow: { flexDirection: "row", gap: 10, padding: 12 },
  statusBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { fontSize: 14, fontWeight: "600" },
  userRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 13, fontWeight: "700" },
  userName: { fontSize: 15, flex: 1 },
});
