import React, { useState } from "react";
import {
  ScrollView,
  Text,
  View,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { CodeViewer } from "@/components/code-viewer";
import { generateGDScript } from "@/lib/ai-service";
import { useProject } from "@/lib/project-context";
import { GeneratedFile } from "@/lib/types";

export default function ScriptsScreen() {
  const [prompt, setPrompt] = useState("");
  const [generatedCode, setGeneratedCode] = useState<GeneratedFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addFileToProject, addToHistory } = useProject();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      Alert.alert("Atenção", "Por favor, descreva o script que deseja criar");
      return;
    }

    setIsLoading(true);
    try {
      const result = await generateGDScript(prompt);
      setGeneratedCode(result);
      // Salva no histórico em background (não bloqueia a UI)
      addToHistory({
        id: Date.now().toString(),
        type: "script",
        prompt,
        result,
        timestamp: Date.now(),
      }).catch(() => {/* silencioso */});
    } catch (error) {
      Alert.alert(
        "Erro na Geração",
        error instanceof Error ? error.message : "Falha ao gerar script. Tente novamente.",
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
        type: "script",
        content: generatedCode.content,
        path: generatedCode.path,
      });
      Alert.alert("✅ Adicionado", `"${generatedCode.name}" foi adicionado ao projeto`);
      setPrompt("");
      setGeneratedCode(null);
    } catch {
      Alert.alert("Erro", "Falha ao adicionar script ao projeto");
    }
  };

  const handleNewGeneration = () => {
    setGeneratedCode(null);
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
              <Text className="text-2xl font-bold text-foreground">Gerar Scripts</Text>
              <Text className="text-sm text-muted">
                Descreva o GDScript que deseja criar e a IA irá gerá-lo para você.
              </Text>
            </View>

            {/* Input Section */}
            <View className="gap-3">
              <Text className="text-sm font-semibold text-foreground">Seu Prompt</Text>
              <TextInput
                placeholder="ex: Criar um script de movimento do player com controles touch para um jogo 2D platformer..."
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
                  <Text className="text-white font-bold">✨ Gerar Script</Text>
                )}
              </Pressable>
            </View>

            {/* Generated Code Section */}
            {generatedCode && (
              <View className="gap-3">
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm font-semibold text-foreground">Código Gerado</Text>
                  <Pressable onPress={handleNewGeneration}>
                    <Text className="text-xs text-primary">Nova geração</Text>
                  </Pressable>
                </View>
                <View className="h-72 rounded-lg overflow-hidden border border-border">
                  <CodeViewer
                    code={generatedCode.content}
                    language="gdscript"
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
                  • Seja específico (ex: "movimento do player", "IA do inimigo", "gerenciador de UI"){"\n"}
                  • Mencione o tipo de node (ex: "CharacterBody2D", "Area2D"){"\n"}
                  • Inclua mecânicas desejadas (ex: "pulo duplo", "dash", "dash aéreo")
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
