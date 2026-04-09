import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React, { useMemo, useState } from "react";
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

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

type Props = {
  selectedDate: string;
  onSelectDate: (date: string) => void;
};

function toDateString(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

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
    if (!result.canceled && result.assets[0]) {
      return result.assets[0].uri;
    }
  } catch {}
  return null;
}

export default function CalendarView({ selectedDate, onSelectDate }: Props) {
  const colors = useColors();
  const { getTasksForDate, getDayBackground, setDayBackgroundUri } = useAgenda();

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const todayStr = toDateString(today.getFullYear(), today.getMonth(), today.getDate());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = useMemo(() => {
    const arr: (number | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [viewYear, viewMonth, firstDayOfMonth, daysInMonth]);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }

  function handleDayPress(day: number) {
    Haptics.selectionAsync();
    onSelectDate(toDateString(viewYear, viewMonth, day));
  }

  async function handleDayLongPress(day: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const dateStr = toDateString(viewYear, viewMonth, day);
    const uri = await pickImage();
    if (uri) {
      setDayBackgroundUri(dateStr, uri);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
          <Feather name="chevron-left" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.monthYear, { color: colors.foreground }]}>
          {MONTHS[viewMonth]} {viewYear}
        </Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
          <Feather name="chevron-right" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {DAYS.map((d) => (
          <Text key={d} style={[styles.weekDay, { color: colors.mutedForeground }]}>{d}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, idx) => {
          if (!day) return <View key={`empty-${idx}`} style={styles.dayCell} />;

          const dateStr = toDateString(viewYear, viewMonth, day);
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate;
          const dayTasks = getTasksForDate(dateStr);
          const hasPending = dayTasks.some((t) => t.status === "pending");
          const hasDone = dayTasks.some((t) => t.status === "done");
          const bg = getDayBackground(dateStr);
          const taskColor = dayTasks[0]?.color;

          return (
            <TouchableOpacity
              key={dateStr}
              style={styles.dayCell}
              onPress={() => handleDayPress(day)}
              onLongPress={() => handleDayLongPress(day)}
              activeOpacity={0.7}
            >
              {bg ? (
                <ImageBackground
                  source={{ uri: bg }}
                  style={[styles.dayInner, isSelected && { borderColor: colors.primary, borderWidth: 2 }]}
                  imageStyle={{ borderRadius: 10 }}
                >
                  <View style={styles.dayBgOverlay}>
                    <Text style={[styles.dayNum, { color: "#fff", fontWeight: isToday || isSelected ? "700" : "400" }]}>
                      {day}
                    </Text>
                    {(hasPending || hasDone) && (
                      <View style={styles.dots}>
                        {hasPending && <View style={[styles.dot, { backgroundColor: colors.pending }]} />}
                        {hasDone && <View style={[styles.dot, { backgroundColor: colors.done }]} />}
                      </View>
                    )}
                  </View>
                </ImageBackground>
              ) : (
                <View
                  style={[
                    styles.dayInner,
                    isSelected && { backgroundColor: taskColor ?? colors.primary, borderRadius: 10 },
                    isToday && !isSelected && { borderColor: colors.primary, borderWidth: 2, borderRadius: 10 },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      { color: isSelected ? "#fff" : isToday ? colors.primary : colors.foreground },
                      (isToday || isSelected) && { fontWeight: "700" },
                    ]}
                  >
                    {day}
                  </Text>
                  {(hasPending || hasDone) && (
                    <View style={styles.dots}>
                      {hasPending && <View style={[styles.dot, { backgroundColor: isSelected ? "#fff" : colors.pending }]} />}
                      {hasDone && <View style={[styles.dot, { backgroundColor: isSelected ? "#ffffff88" : colors.done }]} />}
                    </View>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.hint, { color: colors.mutedForeground }]}>
        Pressione e segure um dia para adicionar foto de fundo
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 16, borderWidth: 1, padding: 16, marginHorizontal: 16, marginTop: 12 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  navBtn: { padding: 6 },
  monthYear: { fontSize: 17, fontWeight: "700" },
  weekRow: { flexDirection: "row", marginBottom: 6 },
  weekDay: { flex: 1, textAlign: "center", fontSize: 11, fontWeight: "600", textTransform: "uppercase" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: { width: "14.28%", aspectRatio: 1, padding: 2 },
  dayInner: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 10, overflow: "hidden" },
  dayBgOverlay: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 10,
  },
  dayNum: { fontSize: 13, fontWeight: "500" },
  dots: { flexDirection: "row", gap: 2, marginTop: 2 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  hint: { fontSize: 10, textAlign: "center", marginTop: 10, opacity: 0.7 },
});
