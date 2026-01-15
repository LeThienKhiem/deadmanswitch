import "../global.css";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Device from "expo-device";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "../ctx/AuthContext";
import { SubscriptionProvider } from "../ctx/SubscriptionContext";
import { supabase } from "../lib/supabase";

function RootLayoutNav() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!segments[0]) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)";
    const isCallbackRoute = segments[0] === "callback";

    if (!session && !inAuthGroup && !isCallbackRoute && segments[0] !== "index") {
      // User is not logged in and not on login screen
      router.replace("/");
    } else if (session && segments[0] === "index") {
      // User is logged in but on login screen
      router.replace("/(tabs)/home");
    }
  }, [session, loading, segments, router]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="callback" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)/login" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

async function registerForPushNotificationsAsync() {
  try {
    const isExpoGo = Constants.executionEnvironment === "storeClient";
    if (!Device.isDevice || isExpoGo || Constants.appOwnership === "expo") {
      console.log("Notification error ignored: Push tokens unavailable in this environment.");
      return null;
    }

    const Notifications = await import("expo-notifications");

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return null;
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    const projectId =
      Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;

    if (!projectId) {
      console.warn("No EAS projectId found. Skipping push token registration.");
      return null;
    }

    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    return tokenResponse.data;
  } catch (error) {
    console.log("Notification error ignored:", error);
    return null;
  }
}

function PushNotificationRegistrar() {
  const { session } = useAuth();
  const hasRegistered = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const register = async () => {
      if (!session?.user || hasRegistered.current) return;

      const token = await registerForPushNotificationsAsync();
      if (!token || !isMounted) return;

      const { error } = await supabase
        .from("profiles")
        .update({ expo_push_token: token })
        .eq("id", session.user.id);

      if (error) {
        console.error("Failed to save push token:", error);
        return;
      }

      hasRegistered.current = true;
    };

    register();

    return () => {
      isMounted = false;
    };
  }, [session?.user]);

  return null;
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const progress = useSharedValue(0);
  const { width } = useWindowDimensions();
  const progressBarWidth = Math.min(width * 0.7, 320);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: 2500,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });

    const timer = setTimeout(() => setIsReady(true), 2500);
    return () => clearTimeout(timer);
  }, [progress]);

  const progressStyle = useAnimatedStyle(() => ({
    width: progress.value * progressBarWidth,
  }));

  if (!isReady) {
    return (
      <View style={styles.splashRoot}>
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          style={styles.splashContainer}
        >
          <Feather name="activity" size={72} color="#34C759" />
          <Text style={styles.splashTitle}>AppAlive</Text>
          <View style={[styles.progressTrack, { width: progressBarWidth }]}>
            <Animated.View style={[styles.progressFill, progressStyle]} />
          </View>
          <Text style={styles.splashSubtitle}>Securing connection...</Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <AuthProvider>
      <SubscriptionProvider>
        <SafeAreaProvider>
          <PushNotificationRegistrar />
          <RootLayoutNav />
        </SafeAreaProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  splashRoot: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  splashContainer: {
    alignItems: "center",
  },
  splashTitle: {
    marginTop: 16,
    fontSize: 28,
    fontWeight: "700",
    color: "#000000",
    letterSpacing: -0.3,
  },
  progressTrack: {
    marginTop: 24,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#F2F2F7",
    overflow: "hidden",
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 3,
    backgroundColor: "#34C759",
  },
  splashSubtitle: {
    marginTop: 14,
    fontSize: 13,
    color: "#8E8E93",
    fontWeight: "500",
  },
});
