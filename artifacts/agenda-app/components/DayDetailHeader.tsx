import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import {
  Alert,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAgenda } from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const MONTHS_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

type Props = {
  date: string;
  onAddTask: () => void;
};

async function pickImage(): Promise<string | null> {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Permita acesso à galeria para adicionar foto de fundo.");
      return null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) return result.assets[0].uri;
  } catch {}
  return null;
}

export default function DayDetailHeader({ date, onAddTask }: Props) {
  const colors = useColors();
  const { getDayBackground, setDayBackgroundUri, removeDayBackground, getTasksForDate } = useAgenda();

  const bg = getDayBackground(date);
  const tasks = getTasksForDate(date);
  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  const dateObj = new Date(date + "T00:00:00");
  const dayName = WEEKDAYS[dateObj.getDay()];
  const day = dateObj.getDate();
  const month = MONTHS_SHORT[dateObj.getMonth()];
  const year = dateObj.getFullYear();

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const isToday = date === todayStr;

  async function handleChangeBg() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const uri = await pickImage();
    if (uri) setDayBackgroundUri(date, uri);
  }

  function handleRemoveBg() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    removeDayBackground(date);
  }

  const content = (
    <View style={[styles.inner, bg && styles.innerWithBg]}>
      <View style={styles.dateSection}>
        <Text style={[styles.dayName, { color: bg ? "#fff" : colors.mutedForeground }]}>
          {isToday ? "Hoje · " : ""}{dayName}
        </Text>
        <Text style={[styles.dateNum, { color: bg ? "#fff" : colors.foreground }]}>
          {day} {month} {year}
        </Text>
        {tasks.length > 0 && (
          <View style={styles.statsRow}>
            {pendingCount > 0 && (
              <View style={[styles.stat, { backgroundColor: bg ? "rgba(245,158,11,0.25)" : colors.pendingBg }]}>
                <View style={[styles.statDot, { backgroundColor: colors.pending }]} />
                <Text style={[styles.statText, { color: bg ? "#fff" : colors.pendingFg }]}>
                  {pendingCount} pendente{pendingCount !== 1 ? "s" : ""}
                </Text>
              </View>
            )}
            {doneCount > 0 && (
              <View style={[styles.stat, { backgroundColor: bg ? "rgba(16,185,129,0.25)" : colors.doneBg }]}>
                <View style={[styles.statDot, { backgroundColor: colors.done }]} />
                <Text style={[styles.statText, { color: bg ? "#fff" : colors.doneFg }]}>
                  {doneCount} concluída{doneCount !== 1 ? "s" : ""}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: bg ? "rgba(255,255,255,0.2)" : colors.secondary }]}
          onPress={handleChangeBg}
        >
          <Feather name="image" size={15} color={bg ? "#fff" : colors.primary} />
        </TouchableOpacity>
        {bg && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "rgba(239,68,68,0.25)" }]}
            onPress={handleRemoveBg}
          >
            <Feather name="x" size={15} color="#fff" />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={onAddTask}>
          <Feather name="plus" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (bg) {
    return (
      <ImageBackground source={{ uri: bg }} style={styles.container} imageStyle={{ borderRadius: 16 }}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.45)", borderRadius: 16 }]} />
        {content}
      </ImageBackground>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 16, borderWidth: 1, marginHorizontal: 16, marginTop: 12, overflow: "hidden" },
  inner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  innerWithBg: { backgroundColor: "transparent" },
  dateSection: { flex: 1 },
  dayName: { fontSize: 13, fontWeight: "500", marginBottom: 2 },
  dateNum: { fontSize: 22, fontWeight: "800", marginBottom: 8 },
  statsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  stat: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statDot: { width: 6, height: 6, borderRadius: 3 },
  statText: { fontSize: 11, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 8, alignItems: "center" },
  actionBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
});
