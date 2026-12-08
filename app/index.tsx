import React, { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BookItem,
  CordeliaSettings,
  DEFAULT_SETTINGS,
  getBooks,
  getSettings,
  getThemePalette,
  saveBooks,
} from "../src/store";

export default function HomeScreen() {
  const router = useRouter();
  const [books, setBooks] = useState<BookItem[]>([]);
  const [settings, setSettings] = useState<CordeliaSettings>(DEFAULT_SETTINGS);

  const loadData = useCallback(async () => {
    const [loadedBooks, loadedSettings] = await Promise.all([
      getBooks(),
      getSettings(),
    ]);
    setBooks(loadedBooks);
    setSettings(loadedSettings);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const palette = getThemePalette(settings);
  const isLight = settings.theme === "light";
  const primaryText = isLight ? "#18181B" : settings.textColor;

  const handleAddBook = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      const booksDir = `${FileSystem.documentDirectory}cordelia_books/`;
      await FileSystem.makeDirectoryAsync(booksDir, { intermediates: true });

      const cleanTitle = (asset.name || "Libro.pdf").replace(/\.pdf$/i, "");
      const safeFileName = `${Date.now()}_${(asset.name || "book.pdf").replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      )}`;
      const localUri = `${booksDir}${safeFileName}`;

      await FileSystem.copyAsync({
        from: asset.uri,
        to: localUri,
      });

      const newBook: BookItem = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        uri: localUri,
        currentPage: 1,
        totalPages: 0,
        progress: 0,
        updatedAt: Date.now(),
      };

      const updated = [newBook, ...books];
      setBooks(updated);
      await saveBooks(updated);
    } catch {
      Alert.alert("Error", "No se pudo agregar el archivo PDF.");
    }
  };

  const handleDeleteBook = (item: BookItem) => {
    Alert.alert(
      "Borrar libro",
      `¿Eliminar "${item.title}" de tu biblioteca y del almacenamiento de la app?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar",
          style: "destructive",
          onPress: async () => {
            try {
              const info = await FileSystem.getInfoAsync(item.uri);
              if (info.exists) {
                await FileSystem.deleteAsync(item.uri, { idempotent: true });
              }
            } catch {
              // Continúa eliminando el registro aunque el archivo ya no exista
            }
            const updated = books.filter((b) => b.id !== item.id);
            setBooks(updated);
            await saveBooks(updated);
          },
        },
      ]
    );
  };

  const renderBookCard = ({ item }: { item: BookItem }) => {
    const percent = Math.max(0, Math.min(100, Math.round(item.progress)));
    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/reader",
            params: { bookId: item.id },
          })
        }
        onLongPress={() => handleDeleteBook(item)}
        style={[
          styles.bookCard,
          {
            backgroundColor: palette.card,
            borderColor: palette.border,
          },
        ]}
      >
        <View style={styles.cardTopRow}>
          <Ionicons name="document-text-outline" size={20} color={palette.accent} />
          <Pressable
            hitSlop={10}
            onPress={() => handleDeleteBook(item)}
            accessibilityLabel={`Borrar ${item.title}`}
          >
            <Ionicons name="trash-outline" size={16} color={palette.muted} />
          </Pressable>
        </View>

        <Text
          numberOfLines={2}
          style={[
            styles.bookTitle,
            {
              color: primaryText,
              fontSize: Math.max(13, settings.fontSize),
            },
          ]}
        >
          {item.title}
        </Text>

        <View style={styles.progressSection}>
          <View style={styles.progressMeta}>
            <Text style={[styles.progressText, { color: palette.muted }]}>
              {item.totalPages > 0
                ? `Pág. ${item.currentPage}/${item.totalPages}`
                : `Pág. ${item.currentPage}`}
            </Text>
            <Text style={[styles.progressText, { color: palette.accent }]}>
              {percent}%
            </Text>
          </View>
          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isLight
                  ? "rgba(0,0,0,0.08)"
                  : "rgba(255,255,255,0.12)",
              },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${percent}%`,
                  backgroundColor: palette.accent,
                },
              ]}
            />
          </View>
        </View>
      </Pressable>
    );
  };

  const content = (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: settings.backgroundImageUri
              ? palette.homeOverlay
              : palette.bg,
          },
        ]}
      >
        <View style={styles.header}>
          <Text
            style={[
              styles.brandTitle,
              {
                color: primaryText,
                fontSize: Math.max(20, settings.fontSize + 7),
              },
            ]}
          >
            Cordelia
          </Text>

          <View style={styles.headerActions}>
            <Pressable
              onPress={handleAddBook}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}
              accessibilityLabel="Agregar PDF"
            >
              <Ionicons name="add" size={22} color={primaryText} />
            </Pressable>

            <Pressable
              onPress={() => router.push("/settings")}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}
              accessibilityLabel="Configuración"
            >
              <Ionicons name="ellipsis-vertical" size={20} color={primaryText} />
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: palette.muted }]}>
            Biblioteca
          </Text>
          {books.length > 0 && (
            <Text style={[styles.sectionHint, { color: palette.muted }]}>
              Mantén pulsado o toca el ícono para borrar
            </Text>
          )}
        </View>

        {books.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Pressable
              onPress={handleAddBook}
              style={[
                styles.emptyCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}
            >
              <Ionicons name="add-circle-outline" size={32} color={palette.accent} />
              <Text
                style={[
                  styles.emptyTitle,
                  { color: primaryText, fontSize: settings.fontSize },
                ]}
              >
                Añade tu primer PDF
              </Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Toca aquí o el botón + arriba a la derecha
              </Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={books}
            keyExtractor={(item) => item.id}
            renderItem={renderBookCard}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />
        )}
      </View>
    </SafeAreaView>
  );

  if (settings.backgroundImageUri) {
    return (
      <ImageBackground
        source={{ uri: settings.backgroundImageUri }}
        style={styles.flexOne}
        resizeMode="cover"
      >
        {content}
      </ImageBackground>
    );
  }

  return <View style={[styles.flexOne, { backgroundColor: palette.bg }]}>{content}</View>;
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 4,
  },
  brandTitle: {
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    paddingHorizontal: 18,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionHint: {
    fontSize: 11,
  },
  horizontalList: {
    paddingHorizontal: 18,
    gap: 12,
  },
  bookCard: {
    width: 164,
    height: 184,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    justifyContent: "space-between",
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bookTitle: {
    fontWeight: "600",
    lineHeight: 19,
  },
  progressSection: {
    gap: 6,
  },
  progressMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressText: {
    fontSize: 11,
    fontWeight: "600",
  },
  progressTrack: {
    height: 5,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  emptyWrap: {
    paddingHorizontal: 18,
    paddingBottom: 16,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontWeight: "600",
  },
  emptySub: {
    fontSize: 12,
    textAlign: "center",
  },
});
  
