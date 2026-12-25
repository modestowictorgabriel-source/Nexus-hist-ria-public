import { Tabs } from "expo-router";
import { ResearchWorkspaceProvider } from "../../src/core/research-store";

export default function TabLayout() {
  return (
    <ResearchWorkspaceProvider>
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#D6B879",
        tabBarInactiveTintColor: "#758194",
        tabBarStyle: { backgroundColor: "#0E141E", borderTopColor: "#202C3A", height: 62, paddingTop: 7, paddingBottom: 7 },
        tabBarLabelStyle: { fontSize: 10, letterSpacing: 0.3 },
      }}>
        <Tabs.Screen name="index" options={{ title: "Início", tabBarLabel: "Início" }} />
        <Tabs.Screen name="explore" options={{ title: "Pesquisar", tabBarLabel: "Pesquisar" }} />
        <Tabs.Screen name="knowledge" options={{ title: "Base", tabBarLabel: "Base" }} />
        <Tabs.Screen name="investigate" options={{ title: "Investigar", tabBarLabel: "Investigar" }} />
        <Tabs.Screen name="sources" options={{ title: "Fontes", tabBarLabel: "Fontes" }} />
        <Tabs.Screen name="compare" options={{ title: "Comparar", tabBarLabel: "Comparar" }} />
        <Tabs.Screen name="claims" options={{ title: "Afirmações", tabBarLabel: "Afirmações" }} />
        <Tabs.Screen name="chronology" options={{ title: "Cronologia", tabBarLabel: "Cronologia" }} />
        <Tabs.Screen name="backup" options={{ title: "Backup", href: null }} />
      </Tabs>
    </ResearchWorkspaceProvider>
  );
}
