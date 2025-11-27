import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import {
  GestureHandlerRootView,
  PanGestureHandler,
} from "react-native-gesture-handler";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { juzList } from "../assets/juzList";
import { quranPages } from "../assets/quranPagesMap";
import { surahList } from "../assets/surahList";

const pageKeys = Object.keys(quranPages);
const TOTAL_PAGES = pageKeys.length - 1;

export default function QuranReader() {
  const insets = useSafeAreaInsets();
  const [pageNum, setPageNum] = useState(1);
  const [inputValue, setInputValue] = useState("");
  const [theme, setTheme] = useState(
    useColorScheme() === "dark" ? "dark" : "light"
  );
  const [showJumpModal, setShowJumpModal] = useState(false);
  const [showJuzModal, setShowJuzModal] = useState(false);
  const [showSurahModal, setShowSurahModal] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    (async () => {
      const savedPage = await AsyncStorage.getItem("lastPage");
      const savedTheme = await AsyncStorage.getItem("themeMode");
      if (savedPage) setPageNum(Number(savedPage));
      if (savedTheme) setTheme(savedTheme);
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("lastPage", String(pageNum));
  }, [pageNum]);

  useEffect(() => {
    AsyncStorage.setItem("themeMode", theme);
  }, [theme]);

  const handleGesture = (event) => {
    const { translationX } = event.nativeEvent;

    // Arabic reading direction (right → next, left → previous):
    // swipe RIGHT → move FORWARD (next page)
    // swipe LEFT  → move BACKWARD (previous page)

    if (translationX > 50 && pageNum < TOTAL_PAGES) {
      // Move forward → increase page number
      animatePageChange();
      setPageNum((prev) => Math.min(prev + 1, TOTAL_PAGES));
      setShowJumpModal(false);
    } else if (translationX < -50 && pageNum > 1) {
      // Move backward → decrease page number
      animatePageChange();
      setPageNum((prev) => Math.max(prev - 1, 1));
      setShowJumpModal(false);
    }
  };

  const animatePageChange = () => {
    fadeAnim.setValue(0.6);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleJumpConfirm = () => {
    const page = Number(inputValue);
    if (!isNaN(page) && page >= 1 && page <= TOTAL_PAGES) {
      animatePageChange();
      setPageNum(page);
      setInputValue("");
      setShowJumpModal(false);
    } else {
      setShowJumpModal(false);
    }
  };

  const backgroundColor = theme === "dark" ? "#1c1c1c" : "#f9f9f9";
  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const headerColor = theme === "dark" ? "#2a2a2a" : "#e8e8e8";
  const footerColor = theme === "dark" ? "#333333" : "#e8e8e8";

  const currentPageKey = pageKeys[pageNum];
  const currentImage = quranPages[currentPageKey];

  const jumpToPage = (page) => {
    setPageNum(page);
    animatePageChange();
    setShowJuzModal(false);
    setShowSurahModal(false);
  };

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            backgroundColor,
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
          }}
        >
          {
            <>
              {/* HEADER */}
              <View style={[styles.header, { backgroundColor: headerColor }]}>
                <View style={styles.headerLeft}>
                  <LinearGradient
                    colors={["#088F8F", "#0ABAB5"]}
                    style={styles.headerBtn}
                  >
                    <TouchableOpacity onPress={() => setShowJuzModal(true)}>
                      <Text style={styles.headerBtnText}>Juz</Text>
                    </TouchableOpacity>
                  </LinearGradient>
                  <LinearGradient
                    colors={["#088F8F", "#0ABAB5"]}
                    style={styles.headerBtn}
                  >
                    <TouchableOpacity
                      onPress={() => setShowSurahModal(true)}
                    >
                      <Text style={styles.headerBtnText}>Surah</Text>
                    </TouchableOpacity>
                  </LinearGradient>
                </View>
                <TouchableOpacity
                  onPress={() => setTheme(theme === "dark" ? "light" : "dark")}
                  style={styles.themeToggle}
                >
                  <Text style={[styles.themeText, { color: textColor }]}>
                    {theme === "dark" ? "🌙" : "☀️"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* MAIN IMAGE */}
              <PanGestureHandler onEnded={handleGesture}>
                <Animated.View
                  style={[styles.imageContainer, { opacity: fadeAnim }]}
                >
                  <Image
                    source={currentImage}
                    style={styles.image}
                    resizeMode="contain"
                  />
                </Animated.View>
              </PanGestureHandler>

              {/* FOOTER */}
              <View style={[styles.footer, { backgroundColor: footerColor }]}>
                <LinearGradient
                  colors={["#088F8F", "#0ABAB5"]}
                  style={styles.jumpTrigger}
                >
                  <TouchableOpacity onPress={() => setShowJumpModal(true)}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <MaterialIcons
                        name="open-in-new"
                        size={20}
                        color="#fff"
                      />
                      <Text style={styles.jumpTriggerText}> Move to Page</Text>
                    </View>
                  </TouchableOpacity>
                </LinearGradient>
                <View style={styles.pageCounter}>
                  <MaterialIcons
                    name="menu-book"
                    size={20}
                    color={theme === "dark" ? "#fff" : "#000"}
                  />
                  <Text style={[styles.pageText, { color: textColor }]}>
                    {" "}
                    {pageNum} / {TOTAL_PAGES}
                  </Text>
                </View>
              </View>

              {/* MODALS */}
              {/* Jump to Page Modal */}
              <Modal transparent visible={showJumpModal} animationType="fade">
                <View style={styles.modalBackground}>
                  <View style={[styles.jumpContainer, { backgroundColor }]}>
                    <Text style={[styles.jumpLabel, { color: textColor }]}>
                      Enter Page Number:
                    </Text>
                    <TextInput
                      style={[
                        styles.jumpInput,
                        { color: textColor, borderColor: textColor },
                      ]}
                      keyboardType="numeric"
                      value={inputValue}
                      onChangeText={setInputValue}
                      autoFocus
                      onSubmitEditing={handleJumpConfirm}
                    />
                    <LinearGradient
                      colors={["#088F8F", "#0ABAB5"]}
                      style={styles.jumpButton}
                    >
                      <TouchableOpacity onPress={handleJumpConfirm}>
                        <Text style={styles.jumpButtonText}>Go</Text>
                      </TouchableOpacity>
                    </LinearGradient>
                  </View>
                </View>
              </Modal>

              {/* Juz Modal */}
              <Modal transparent visible={showJuzModal} animationType="slide">
                <View style={styles.modalBackground}>
                  <View
                    style={[styles.listModal, { backgroundColor: headerColor }]}
                  >
                    <Text style={[styles.modalTitle, { color: textColor }]}>
                      Select Juz
                    </Text>
                    <FlatList
                      data={juzList}
                      keyExtractor={(item) => item.id.toString()}
                      renderItem={({ item }) => (
                        <LinearGradient
                          colors={["#088F8F", "#0ABAB5"]}
                          style={styles.listItem}
                        >
                          <TouchableOpacity
                            onPress={() => jumpToPage(item.startPage)}
                          >
                            <View style={styles.row}>
                              <Text
                                style={[styles.juzEn, { color: textColor }]}
                                numberOfLines={1}
                              >
                                {item.en}
                              </Text>
                              <Text
                                style={[
                                  styles.juzAr,
                                  { color: textColor, fontFamily: "Amiri" },
                                ]}
                                numberOfLines={1}
                              >
                                {item.ar}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        </LinearGradient>
                      )}
                    />
                    <LinearGradient
                      colors={["#2196F3", "#42A5F5"]}
                      style={styles.closeModalBtn}
                    >
                      <TouchableOpacity
                        onPress={() => setShowJuzModal(false)}
                      >
                        <Text style={styles.closeText}>Close</Text>
                      </TouchableOpacity>
                    </LinearGradient>
                  </View>
                </View>
              </Modal>

              {/* Surah Modal */}
              <Modal transparent visible={showSurahModal} animationType="slide">
                <View style={styles.modalBackground}>
                  <View
                    style={[styles.listModal, { backgroundColor: headerColor }]}
                  >
                    <Text style={[styles.modalTitle, { color: textColor }]}>
                      Select Surah
                    </Text>
                    <FlatList
                      data={surahList}
                      keyExtractor={(item) => item.id.toString()}
                      renderItem={({ item }) => (
                        <LinearGradient
                          colors={["#088F8F", "#0ABAB5"]}
                          style={styles.listItem}
                        >
                          <TouchableOpacity
                            onPress={() => jumpToPage(item.startPage)}
                          >
                            <View style={styles.row}>
                              <Text
                                style={[styles.juzEn, { color: textColor }]}
                                numberOfLines={1}
                              >
                                {item.en}
                              </Text>
                              <Text
                                style={[
                                  styles.juzAr,
                                  { color: textColor, fontFamily: "Amiri" },
                                ]}
                                numberOfLines={1}
                              >
                                {item.ar}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        </LinearGradient>
                      )}
                    />
                    <LinearGradient
                      colors={["#2196F3", "#42A5F5"]}
                      style={styles.closeModalBtn}
                    >
                      <TouchableOpacity
                        onPress={() => setShowSurahModal(false)}
                      >
                        <Text style={styles.closeText}>Close</Text>
                      </TouchableOpacity>
                    </LinearGradient>
                  </View>
                </View>
              </Modal>
            </>
          }
        </View>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

// Styles
const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  header: {
    height: 60,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  headerLeft: {
    flexDirection: "row",
    gap: 16,
  },
  headerBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  headerBtnText: {
    fontWeight: "700",
    color: "#fff",
    fontSize: 16,
    fontFamily: "Roboto",
  },
  themeToggle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ddd",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  themeText: {
    fontSize: 24,
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: width * 0.95,
    height: height * 0.75,
  },
  footer: {
    height: 65,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  jumpTrigger: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  jumpTriggerText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Roboto",
    marginLeft: 10,
  },
  pageCounter: {
    flexDirection: "row",
    alignItems: "center",
  },
  pageText: {
    fontSize: 16,
    fontWeight: "600",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  jumpContainer: {
    width: 240,
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  jumpLabel: {
    fontSize: 16,
    marginBottom: 12,
    fontFamily: "Roboto",
  },
  jumpInput: {
    width: 120,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: "center",
    paddingVertical: 8,
    fontSize: 16,
    marginBottom: 12,
    fontFamily: "Roboto",
  },
  jumpButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  jumpButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    fontFamily: "Roboto",
  },
  listModal: {
    width: "90%",
    maxHeight: "75%",
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
    fontFamily: "Roboto",
  },
  listItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  juzEn: {
    flex: 1,
    textAlign: "left",
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Roboto",
    paddingRight: 8,
    flexShrink: 1,
  },
  juzAr: {
    flex: 1,
    textAlign: "right",
    fontSize: 16,
    fontFamily: "Amiri",
    paddingLeft: 8,
    flexShrink: 1,
  },
  closeModalBtn: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  closeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    fontFamily: "Roboto",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "Roboto",
  },
});