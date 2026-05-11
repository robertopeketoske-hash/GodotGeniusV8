import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useProject } from "@/lib/project-context";

export default function HomeScreen() {
  const router = useRouter();
  const { createProject, currentProject } = useProject();

  const handleNewProject = async () => {
    await createProject("Meu Projeto Godot", "Projeto Godot 4 gerado pelo GodotGenius");
    router.push("scripts" as any);
  };

  const quickAccessItems = [
    {
      title: "Scripts",
      description: "Gerar código GDScript 2.0",
      route: "scripts",
      icon: "</>",
      color: "bg-primary",
    },
    {
      title: "Cenas",
      description: "Criar hierarquias de cenas (.tscn)",
      route: "scenes",
      icon: "⬛",
      color: "bg-accent",
    },
    {
      title: "UI",
      description: "Projetar interfaces de usuário",
      route: "ui",
      icon: "🖼",
      color: "bg-success",
    },
    {
      title: "Transições",
      description: "Gerenciar transições entre cenas",
      route: "transitions",
      icon: "↔",
      color: "bg-warning",
    },
    {
      title: "Projeto",
      description: "Ver arquivos e exportar projeto",
      route: "project",
      icon: "📁",
      color: "bg-muted",
    },
  ];

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 gap-8 px-6 py-8">
          {/* Hero Section */}
          <View className="items-center gap-4">
            <View className="w-24 h-24 bg-primary rounded-2xl items-center justify-center">
              <Text className="text-4xl">✨</Text>
            </View>
            <Text className="text-4xl font-bold text-foreground text-center">GodotGenius</Text>
            <Text className="text-base text-muted text-center">
              Gerador de Projetos Godot 4 com IA
            </Text>
            {/* Status da API */}
            <View className="flex-row items-center gap-2 bg-surface border border-border rounded-full px-4 py-1.5">
              <View className="w-2 h-2 rounded-full bg-success" />
              <Text className="text-xs text-muted">Gemini 2.0 Flash — Pronto</Text>
            </View>
          </View>

          {/* Projeto atual */}
          {currentProject && (
            <View className="bg-surface border border-primary rounded-xl p-4 gap-1">
              <Text className="text-xs text-primary font-semibold">PROJETO ATUAL</Text>
              <Text className="text-base font-bold text-foreground">{currentProject.name}</Text>
              <Text className="text-xs text-muted">
                {currentProject.files.length} arquivo(s) gerado(s)
              </Text>
            </View>
          )}

          {/* Quick Access Grid */}
          <View className="gap-4">
            <Text className="text-lg font-semibold text-foreground">Acesso Rápido</Text>
            <View className="gap-3">
              {quickAccessItems.map((item, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => router.push(item.route as any)}
                  className="bg-surface border border-border rounded-xl p-4 active:opacity-70 flex-row items-center gap-4"
                >
                  <View className={`w-10 h-10 ${item.color} rounded-lg items-center justify-center`}>
                    <Text className="text-white text-base">{item.icon}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">{item.title}</Text>
                    <Text className="text-sm text-muted mt-0.5">{item.description}</Text>
                  </View>
                  <Text className="text-muted text-lg">›</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* CTA Button */}
          <Pressable
            onPress={handleNewProject}
            className="bg-primary rounded-xl py-4 px-6 items-center active:opacity-80"
          >
            <Text className="text-white font-bold text-lg">+ Novo Projeto</Text>
          </Pressable>

          {/* Footer Info */}
          <View className="bg-surface border border-border rounded-xl p-4 gap-2">
            <Text className="text-xs font-semibold text-accent">💡 DICA</Text>
            <Text className="text-sm text-muted leading-relaxed">
              Use as abas abaixo para gerar scripts, cenas e componentes de UI para seu projeto
              Godot 4. Todos os arquivos gerados podem ser exportados diretamente para o Godot.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
