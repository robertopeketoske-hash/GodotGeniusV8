import React, { useState } from "react";
import { ScrollView, Text, View, TextInput, Pressable, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { CodeViewer } from "@/components/code-viewer";
import { generateScene } from "@/lib/ai-service";
import { useProject } from "@/lib/project-context";
import { GeneratedFile } from "@/lib/types";

export default function ScenesScreen() {
  const [prompt, setPrompt] = useState("");
  const [generatedCode, setGeneratedCode] = useState<GeneratedFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addFileToProject, addToHistory } = useProject();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      Alert.alert("Atenção", "Por favor, descreva a cena que deseja criar");
      return;
    }

    setIsLoading(true);
    try {
      const result = await generateScene(prompt);
      setGeneratedCode(result);
      addToHistory({
        id: Date.now().toString(),
        type: "scene",
        prompt,
        result,
        timestamp: Date.now(),
      }).catch(() => {/* silencioso */});
    } catch (error) {
      Alert.alert(
        "Erro na Geração",
        error instanceof Error ? error.message : "Falha ao gerar cena. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToProject = async () => {
    if (!generatedCode) return;
    try {
      await addFileToProject({
        id: generatedCode.id,
        name: generatedCode.name,
        type: "scene",
        content: generatedCode.content,
        path: generatedCode.path,
      });
      Alert.alert("✅ Adicionado", `"${generatedCode.name}" foi adicionado ao projeto`);
      setPrompt("");
      setGeneratedCode(null);
    } catch {
      Alert.alert("Erro", "Falha ao adicionar cena ao projeto");
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          className="flex-1"
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 gap-6 px-4 py-6">
            {/* Header */}
            <View className="gap-2">
              <Text className="text-2xl font-bold text-foreground">Gerar Cenas</Text>
              <Text className="text-sm text-muted">
                Descreva a hierarquia da cena e a IA criará o arquivo .tscn para você.
              </Text>
            </View>

            {/* Input Section */}
            <View className="gap-3">
              <Text className="text-sm font-semibold text-foreground">Descrição da Cena</Text>
              <TextInput
                placeholder="ex: Criar uma cena do personagem com CharacterBody2D, Sprite2D, CollisionShape2D e Camera2D..."
                placeholderTextColor="#8B949E"
                value={prompt}
                onChangeText={setPrompt}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="bg-surface border border-border rounded-lg p-4 text-foreground min-h-[100px]"
                editable={!isLoading}
              />
              <Pressable
                onPress={handleGenerate}
                disabled={isLoading}
                className={`rounded-lg py-3 px-6 items-center ${
                  isLoading ? "bg-muted opacity-60" : "bg-primary"
                }`}
              >
                {isLoading ? (
                  <View className="flex-row items-center gap-2">
                    <ActivityIndicator color="white" size="small" />
                    <Text className="text-white font-bold">Gerando...</Text>
                  </View>
                ) : (
                  <Text className="text-white font-bold">✨ Gerar Cena</Text>
                )}
              </Pressable>
            </View>

            {/* Generated Code Section */}
            {generatedCode && (
              <View className="gap-3">
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm font-semibold text-foreground">Cena Gerada (.tscn)</Text>
                  <Pressable onPress={() => setGeneratedCode(null)}>
                    <Text className="text-xs text-primary">Nova geração</Text>
                  </Pressable>
                </View>
                <View className="h-72 rounded-lg overflow-hidden border border-border">
                  <CodeViewer
                    code={generatedCode.content}
                    language="tscn"
                    title={generatedCode.name}
                    onAddToProject={handleAddToProject}
                  />
                </View>
              </View>
            )}

            {/* Tips */}
            {!generatedCode && (
              <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                <Text className="text-xs font-semibold text-accent">💡 DICAS</Text>
                <Text className="text-xs text-muted leading-relaxed">
                  • Especifique o node raiz (ex: "Node2D", "CharacterBody2D", "Control"){"\n"}
                  • Liste os nodes filhos com seus tipos (ex: "Sprite2D para gráficos"){"\n"}
                  • Mencione scripts ou sinais necessários
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
