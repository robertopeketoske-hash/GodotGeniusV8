import React, { useState } from "react";
import { ScrollView, Text, View, TextInput, Pressable, Alert, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { CodeViewer } from "@/components/code-viewer";
import { generateTransition } from "@/lib/ai-service";
import { useProject } from "@/lib/project-context";
import { GeneratedFile } from "@/lib/types";

export default function TransitionsScreen() {
  const [prompt, setPrompt] = useState("");
  const [generatedCode, setGeneratedCode] = useState<GeneratedFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addFileToProject, addToHistory } = useProject();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      Alert.alert("Erro", "Por favor, descreva a transição que deseja criar");
      return;
    }
    setIsLoading(true);
    try {
      const result = await generateTransition(prompt);
      setGeneratedCode(result);
      await addToHistory({
        id: Date.now().toString(),
        type: "transition",
        prompt,
        result,
        timestamp: Date.now(),
      });
    } catch (error) {
      Alert.alert("Erro", error instanceof Error ? error.message : "Falha ao gerar transição");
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
        type: "transition",
        content: generatedCode.content,
        path: generatedCode.path,
      });
      Alert.alert("Sucesso", "Transição adicionada ao projeto");
      setPrompt("");
      setGeneratedCode(null);
    } catch (error) {
      Alert.alert("Erro", "Falha ao adicionar transição ao projeto");
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 gap-6 px-4 py-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">Transições de Cena</Text>
            <Text className="text-sm text-muted">
              Descreva as transições e a IA criará o script de gerenciamento para você.
            </Text>
          </View>

          {/* Input Section */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Descrição da Transição</Text>
            <TextInput
              placeholder="ex: Criar um TransitionManager com fade in/out entre cenas, com duração de 0.5 segundos..."
              placeholderTextColor="#8B949E"
              value={prompt}
              onChangeText={setPrompt}
              multiline
              numberOfLines={4}
              className="bg-surface border border-border rounded-lg p-4 text-foreground"
              editable={!isLoading}
            />
            <Pressable
              onPress={handleGenerate}
              disabled={isLoading}
              className={`rounded-lg py-3 px-6 items-center ${
                isLoading ? "bg-muted opacity-50" : "bg-primary"
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold">✨ Gerar Transição</Text>
              )}
            </Pressable>
          </View>

          {/* Generated Code Section */}
          {generatedCode && (
            <View className="gap-3">
              <Text className="text-sm font-semibold text-foreground">
                Script Gerado: {generatedCode.name}
              </Text>
              <View className="h-64 rounded-lg overflow-hidden border border-border">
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
                • Especifique o tipo de transição (ex: "fade", "slide", "dissolve"){"\n"}
                • Mencione a duração desejada (ex: "0.5 segundos"){"\n"}
                • Indique se precisa de efeitos de áudio durante a transição{"\n"}
                • Descreva como as cenas devem ser carregadas (ex: "com loading screen")
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
