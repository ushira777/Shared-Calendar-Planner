import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useAgenda } from "@/context/AgendaContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateProfile } = useAuth();
  const { tasks } = useAgenda();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name ?? "");

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "done").length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;

  async function handlePickAvatar() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Permita acesso à galeria para alterar a foto.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await updateProfile({ avatar: result.assets[0].uri });
    }
  }

  async function handleSaveName() {
    if (!nameInput.trim()) return;
    await updateProfile({ name: nameInput.trim(), avatar: nameInput.trim().charAt(0).toUpperCase() });
    setEditingName(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function handleLogout() {
    Alert.alert("Sair", "Tem certeza que deseja sair?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/auth/login");
        },
      },
    ]);
  }

  const avatarIsUrl = user?.avatar && user.avatar.startsWith("file://");

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : 120 }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={[styles.headerPad, { paddingTop: Platform.OS === "web" ? 67 : insets.top + 16 }]}>
          <TouchableOpacity style={styles.avatarContainer} onPress={handlePickAvatar} activeOpacity={0.8}>
            {avatarIsUrl ? (
              <Image source={{ uri: user!.avatar }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatarCircle, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
                <Text style={styles.avatarLetter}>{user?.avatar ?? "?"}</Text>
              </View>
            )}
            <View style={[styles.cameraBtn, { backgroundColor: colors.primary }]}>
              <Feather name="camera" size={12} color="#fff" />
            </View>
          </TouchableOpacity>

          {editingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                style={[styles.nameInput, { color: "#fff", borderColor: "rgba(255,255,255,0.5)" }]}
                value={nameInput}
                onChangeText={setNameInput}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <TouchableOpacity onPress={handleSaveName} style={styles.saveNameBtn}>
                <Feather name="check" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.nameRow} onPress={() => setEditingName(true)}>
              <Text style={styles.userName}>{user?.name ?? "Visitante"}</Text>
              <Feather name="edit-2" size={14} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          )}
          <Text style={styles.userEmail}>{user?.email ?? "Sem conta"}</Text>
        </View>
      </View>

      <View style={[styles.statsRow, { marginHorizontal: 16, marginTop: 16 }]}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNum, { color: colors.primary }]}>{totalTasks}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNum, { color: colors.pending }]}>{pendingTasks}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Pendentes</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNum, { color: colors.done }]}>{doneTasks}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Concluídas</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>CONTA</Text>
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {user ? (
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <Feather name="log-out" size={20} color={colors.destructive} />
            <Text style={[styles.menuText, { color: colors.destructive }]}>Sair da conta</Text>
            <Feather name="chevron-right" size={18} color={colors.destructive} />
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/auth/login")}>
              <Feather name="log-in" size={20} color={colors.primary} />
              <Text style={[styles.menuText, { color: colors.foreground }]}>Fazer login</Text>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/auth/register")}>
              <Feather name="user-plus" size={20} color={colors.primary} />
              <Text style={[styles.menuText, { color: colors.foreground }]}>Criar conta</Text>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          </>
        )}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>SOBRE</Text>
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.menuItem}>
          <Feather name="info" size={20} color={colors.primary} />
          <Text style={[styles.menuText, { color: colors.foreground }]}>Versão do App</Text>
          <Text style={[styles.menuValue, { color: colors.mutedForeground }]}>1.0.0</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 32 },
  headerPad: { alignItems: "center", paddingHorizontal: 24 },
  avatarContainer: { marginBottom: 16 },
  avatarImage: { width: 88, height: 88, borderRadius: 44, borderWidth: 3, borderColor: "rgba(255,255,255,0.5)" },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  avatarLetter: { fontSize: 36, fontWeight: "800", color: "#fff" },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  userName: { fontSize: 22, fontWeight: "800", color: "#fff" },
  userEmail: { fontSize: 13, color: "rgba(255,255,255,0.75)" },
  nameEditRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4, width: "80%" },
  nameInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    borderBottomWidth: 1.5,
    paddingBottom: 4,
  },
  saveNameBtn: { padding: 4 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
  },
  statNum: { fontSize: 26, fontWeight: "800", marginBottom: 2 },
  statLabel: { fontSize: 11, fontWeight: "600" },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 6,
  },
  section: { marginHorizontal: 16, borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  menuText: { flex: 1, fontSize: 15, fontWeight: "500" },
  menuValue: { fontSize: 14 },
  divider: { height: 1, marginHorizontal: 16 },
});
