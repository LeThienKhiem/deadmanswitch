import { useEffect } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";

export default function NotFoundScreen() {
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    const recoverCallback = async () => {
      const url = await Linking.getInitialURL();
      if (!url || !isMounted) return;

      const parsed = Linking.parse(url);
      const hostOrPath = parsed.path || parsed.hostname;

      if (hostOrPath === "callback") {
        router.replace("/callback");
      }
    };

    recoverCallback();

    return () => {
      isMounted = false;
    };
  }, [router]);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
      }}
    >
      <Text>Route not found</Text>
    </View>
  );
}
