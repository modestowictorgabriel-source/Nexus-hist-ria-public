import { Tabs } from "expo-router";
import { Text } from "react-native";
import { ResearchWorkspaceProvider } from "../../src/core/research-store";

const symbols: Record<string, string> = {
  index: "⌂",
  explore: "⌕",
  knowledge: "▦",
  investigate: "◈",
  sources: "≡",
  compare: "⇄",
  claims: "✓",
  chronology: "◷",
  conta: "○",
  comunidade: "✧",
};

export default function TabLayout() {
  return (
    <ResearchWorkspaceProvider>
      <Tabs screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#D6B879",
        tabBarInactiveTintColor: "#758194",
        tabBarStyle: { backgroundColor: "#0E141E", borderTopColor: "#202C3A", height: 66, paddingTop: 5, paddingBottom: 6 },
        tabBarLabelStyle: { fontSize: 9, letterSpacing: 0.2 },
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: 19, lineHeight: 23, fontWeight: "600" }}>
            {symbols[route.name] ?? "·"}
          </Text>
        ),
        tabBarItemStyle: { minWidth: 66 },
      })}>
        <Tabs.Screen name="index" options={{ title: "Início", tabBarLabel: "Início" }} />
        <Tabs.Screen name="explore" options={{ title: "Pesquisar", tabBarLabel: "Pesquisar" }} />
        <Tabs.Screen name="knowledge" options={{ title: "Base", tabBarLabel: "Base" }} />
        <Tabs.Screen name="investigate" options={{ title: "Investigar", tabBarLabel: "Investigar" }} />
        <Tabs.Screen name="sources" options={{ title: "Fontes", tabBarLabel: "Fontes" }} />
        <Tabs.Screen name="compare" options={{ title: "Comparar", tabBarLabel: "Comparar" }} />
        <Tabs.Screen name="claims" options={{ title: "Afirmações", tabBarLabel: "Afirmações" }} />
        <Tabs.Screen name="chronology" options={{ title: "Cronologia", tabBarLabel: "Cronologia" }} />
        <Tabs.Screen name="conta" options={{ title: "Conta", tabBarLabel: "Conta" }} />
        <Tabs.Screen name="comunidade" options={{ title: "Comunidade", tabBarLabel: "Comunidade" }} />
        <Tabs.Screen name="backup" options={{ title: "Backup", href: null }} />
      </Tabs>
    </ResearchWorkspaceProvider>
  );
}
