import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: { backgroundColor: "#000000" },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="reader" />
        <Stack.Screen
          name="settings"
          options={{
            animation: "slide_from_right",
            presentation: "transparentModal",
          }}
        />
      </Stack>
    </>
  );
    }
        
