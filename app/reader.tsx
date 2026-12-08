import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Pdf from "react-native-pdf";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BookItem,
  CordeliaSettings,
  DEFAULT_SETTINGS,
  getBooks,
  getSettings,
  saveBooks,
} from "../src/store";

export default function ReaderScreen() {
  const router = useRouter();
  const { bookId } = useLocalSearchParams<{ bookId: string }>();

  const [book, setBook] = useState<BookItem | null>(null);
  const [settings, setSettings] = useState<CordeliaSettings>(DEFAULT_SETTINGS);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [showChrome, setShowChrome] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [allBooks, loadedSettings] = await Promise.all([
        getBooks(),
        getSettings(),
      ]);
      if (!active) return;
      setSettings(loadedSettings);

      const found = allBooks.find((b) => b.id === bookId) || null;
      setBook(found);
      if (found) {
        setCurrentPage(found.currentPage || 1);
        setTotalPages(found.totalPages || 0);
      } else {
        setErrorMsg("No se encontró el libro seleccionado.");
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [bookId]);

  const persistProgress = useCallback(
    async (page: number, total: number) => {
      if (!bookId) return;
      const safePage = Math.max(1, page);
      const safeTotal = Math.max(total, safePage);
      const computedProgress =
        safeTotal > 0 ? Math.min(100, (safePage / safeTotal) * 100) : 0;

      const allBooks = await getBooks();
      const updatedBooks = allBooks.map((item) => {
        if (item.id !== bookId) return item;
        return {
          ...item,
          currentPage: safePage,
          totalPages: safeTotal > 0 ? safeTotal : item.totalPages,
          progress: computedProgress,
          updatedAt: Date.now(),
        };
      });
      await saveBooks(updatedBooks);
    },
    [bookId]
  );

  const percent =
    totalPages > 0
      ? Math.max(0, Math.min(100, Math.round((currentPage / totalPages) * 100)))
      : Math.max(0, Math.min(100, Math.round(book?.progress ?? 0)));

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={settings.textColor} />
        </View>
      ) : errorMsg || !book ? (
        <SafeAreaView style={styles.centerState}>
          <Text style={[styles.errorText, { color: settings.textColor }]}>
            {errorMsg || "Error al abrir el PDF."}
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>Volver</Text>
          </Pressable>
        </SafeAreaView>
      ) : (
        <View style={styles.flexOne}>
          <Pdf
            source={{ uri: book.uri, cache: true }}
            page={currentPage}
            trustAllCerts={false}
            style={styles.pdf}
            onLoadComplete={(numberOfPages) => {
              const validTotal = Math.max(1, numberOfPages);
              setTotalPages(validTotal);
              const resumePage = Math.min(
                Math.max(1, book.currentPage || 1),
                validTotal
              );
              setCurrentPage(resumePage);
              persistProgress(resumePage, validTotal);
            }}
            onPageChanged={(page, numberOfPages) => {
              setCurrentPage(page);
              if (numberOfPages > 0) {
                setTotalPages(numberOfPages);
              }
              persistProgress(page, numberOfPages || totalPages);
            }}
            onPageSingleTap={() => {
              setShowChrome((prev) => !prev);
            }}
            onError={() => {
              setErrorMsg("No se pudo renderizar este archivo PDF.");
            }}
          />

          {showChrome && (
            <SafeAreaView
              pointerEvents="box-none"
              style={styles.chromeOverlay}
              edges={["top", "bottom"]}
            >
              <View style={styles.topBar}>
                <Pressable
                  onPress={() => router.back()}
                  style={styles.pillBtn}
                  accessibilityLabel="Regresar a biblioteca"
                >
                  <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                </Pressable>

                <Text
                  numberOfLines={1}
                  style={[
                    styles.titleText,
                    {
                      color: settings.textColor,
                      fontSize: Math.max(13, settings.fontSize),
                    },
                  ]}
                >
                  {book.title}
                </Text>

                <Pressable
                  onPress={() => router.push("/settings")}
                  style={styles.pillBtn}
                  accessibilityLabel="Ajustes"
                >
                  <Ionicons name="ellipsis-vertical" size={18} color="#FFFFFF" />
                </Pressable>
              </View>

              <View style={styles.bottomBar}>
                <Text
                  style={[
                    styles.metaText,
                    {
                      color: settings.textColor,
                      fontSize: Math.max(12, settings.fontSize - 2),
                    },
                  ]}
                >
                  {totalPages > 0
                    ? `Página ${currentPage} de ${totalPages}`
                    : `Página ${currentPage}`}
                </Text>
                <Text
                  style={[
                    styles.metaText,
                    {
                      color: settings.textColor,
                      fontSize: Math.max(12, settings.fontSize - 2),
                    },
                  ]}
                >
                  {percent}%
                </Text>
              </View>
            </SafeAreaView>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  pdf: {
    flex: 1,
    width: "100%",
    height: "100%",
    backgroundColor: "#000000",
  },
  centerState: {
    flex: 1,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 14,
  },
  errorText: {
    textAlign: "center",
  },
  backBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  backBtnText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  chromeOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 10,
  },
  pillBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.10)",
  },
  titleText: {
    flex: 1,
    fontWeight: "600",
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  metaText: {
    fontWeight: "600",
  },
});
