import AppLoading from "expo-app-loading";
import * as Font from "expo-font";
import QuranReader from "./QuranReader";

export default function App() {
  const [fontsLoaded] = Font.useFonts({
    NotoNaskh: require("../assets/fonts/NotoNaskhArabic-VariableFont_wght.ttf"),
  });

  if (!fontsLoaded) {
    return <AppLoading />;
  }

  return <QuranReader />;
}
