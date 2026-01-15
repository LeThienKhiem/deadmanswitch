import { useEffect } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";

export default function Callback() {
  const router = useRouter();

  useEffect(() => {
    // Chờ 0.5s để Supabase kịp lấy session rồi về nhà
    const timer = setTimeout(() => {
      router.replace("/(tabs)");
    }, 500);

    return () => clearTimeout(timer);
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
      Đang xử lý đăng nhập...
    </View>
  );
}
