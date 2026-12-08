import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  CordeliaSettings,
  DEFAULT_SETTINGS,
  getSettings,
  getThemePalette,
  saveSettings,
  ThemeMode,
} from "../src/store";

const FONT_SIZES = [13, 15, 17, 19, 21];
const TEXT_COLORS = [
  { label: "Blanco suave", value: "#F3F4F6" },
  { label: "Ámbar cálido", value: "#FDE68A" },
  { label: "Cian claro", value: "#A5F3FC" },
  { label: "Gris plata", value: "#D1D5DB" },
];
const THEMES: { key: ThemeMode; label: string; desc: string }[] = [
  { key: "light", label: "Claro", desc: "Superficies claras y limpias" },
  { key: "dark", label: "Oscuro", desc: "Tono gris oscuro equilibrado" },
  { key: "amoled", label: "AMOLED", desc: "Negro puro para ahorrar batería" },
];

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<CordeliaSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    (async () => {
      const loaded = await getSettings();
      if (active) setSettings(loaded);
    })();
    return () => {
      active = false;
    };
  }, []);

  const updateAndSave = async (next: CordeliaSettings) => {
    setSettings(next);
    await saveSettings(next);
  };

  const handlePickBackground = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Permiso necesario",
          "Permite el acceso a tus imágenes para elegir un fondo de inicio."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.85,
      });

      if (!result.canceled && result.assets?.length) {
        await updateAndSave({
          ...settings,
          backgroundImageUri: result.assets[0].uri,
        });
      }
    } catch {
      Alert.alert("Error", "No se pudo seleccionar la imagen.");
    }
  };

  const palette = getThemePalette(settings);
  const isLight = settings.theme === "light";
  const primaryText = isLight ? "#18181B" : settings.textColor;

  return (
    <View style={[styles.backdrop, { backgroundColor: palette.settingsDim }]}>
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View
          style={[
            styles.panel,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.headerTitle,
                { color: primaryText, fontSize: Math.max(17, settings.fontSize + 2) },
              ]}
            >
              Configuración
            </Text>
            <Pressable
              onPress={() => router.back()}
              style={[styles.closeBtn, { borderColor: palette.border }]}
              accessibilityLabel="Cerrar configuración"
            >
              <Ionicons name="close" size={20} color={primaryText} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={[styles.groupTitle, { color: palette.muted }]}>Tema</Text>
            <View style={styles.optionColumn}>
              {THEMES.map((t) => {
                const selected = settings.theme === t.key;
                return (
                  <Pressable
                    key={t.key}
                    onPress={() => updateAndSave({ ...settings, theme: t.key })}
                    style={[
                      styles.optionCard,
                      {
                        backgroundColor: palette.card,
                        borderColor: selected ? palette.accent : palette.border,
                      },
                    ]}
                  >
                    <View>
                      <Text
                        style={[
                          styles.optionLabel,
                          { color: primaryText, fontSize: settings.fontSize },
                        ]}
                      >
                        {t.label}
                      </Text>
                      <Text style={[styles.optionDesc, { color: palette.muted }]}>
                        {t.desc}
                      </Text>
                    </View>
                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={palette.accent}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.groupTitle, { color: palette.muted }]}>
              Tamaño de letra
            </Text>
            <View style={styles.chipsRow}>
              {FONT_SIZES.map((size) => {
                const selected = settings.fontSize === size;
                return (
                  <Pressable
                    key={size}
                    onPress={() => updateAndSave({ ...settings, fontSize: size })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: palette.card,
                        borderColor: selected ? palette.accent : palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: selected ? palette.accent : primaryText },
                      ]}
                    >
                      {size}px
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.groupTitle, { color: palette.muted }]}>
              Color de letra
            </Text>
            <View style={styles.optionColumn}>
              {TEXT_COLORS.map((c) => {
                const selected =
                  settings.textColor.toLowerCase() === c.value.toLowerCase();
                return (
                  <Pressable
                    key={c.value}
                    onPress={() =>
                      updateAndSave({ ...settings, textColor: c.value })
                    }
                    style={[
                      styles.optionCard,
                      {
                        backgroundColor: palette.card,
                        borderColor: selected ? palette.accent : palette.border,
                      },
                    ]}
                  >
                    <View style={styles.colorRow}>
                      <View
                        style={[
                          styles.colorDot,
                          { backgroundColor: c.value, borderColor: palette.border },
                        ]}
                      />
                      <Text
                        style={[
                          styles.optionLabel,
                          { color: primaryText, fontSize: settings.fontSize },
                        ]}
                      >
                        {c.label}
                      </Text>
                    </View>
                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={palette.accent}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.groupTitle, { color: palette.muted }]}>
              Fondo de inicio (solo en pantalla principal)
            </Text>
            <View style={styles.optionColumn}>
              <Pressable
                onPress={handlePickBackground}
                style={[
                  styles.optionCard,
                  { backgroundColor: palette.card, borderColor: palette.border },
                ]}
              >
                <View style={styles.colorRow}>
                  <Ionicons
                    name="image-outline"
                    size={20}
                    color={palette.accent}
                  />
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: primaryText, fontSize: settings.fontSize },
                    ]}
                  >
                    {settings.backgroundImageUri
                      ? "Cambiar imagen de fondo"
                      : "Elegir imagen de la galería"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={palette.muted} />
              </Pressable>

              {settings.backgroundImageUri && (
                <Pressable
                  onPress={() =>
                    updateAndSave({ ...settings, backgroundImageUri: null })
                  }
                  style={[
                    styles.optionCard,
                    { backgroundColor: palette.card, borderColor: palette.border },
                  ]}
                >
                  <View style={styles.colorRow}>
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color="#EF4444"
                    />
                    <Text
                      style={[
                        styles.optionLabel,
                        { color: "#EF4444", fontSize: settings.fontSize },
                      ]}
                    >
                      Quitar imagen de fondo
                    </Text>
                  </View>
                </Pressable>
              )}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    padding: 12,
  },
  panel: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(128,128,128,0.25)",
  },
  headerTitle: {
    fontWeight: "700",
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 10,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginTop: 8,
  },
  optionColumn: {
    gap: 8,
  },
  optionCard: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  optionLabel: {
    fontWeight: "600",
  },
  optionDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  colorDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
  },
});
    
