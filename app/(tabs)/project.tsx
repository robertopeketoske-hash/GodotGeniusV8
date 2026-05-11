import React, { useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  Alert,
  ActivityIndicator,
  FlatList,
  TextInput,
} from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenContainer } from "@/components/screen-container";
import { CodeViewer } from "@/components/code-viewer";
import { useProject } from "@/lib/project-context";
import { ProjectFile } from "@/lib/types";
import { DEFAULT_GEMINI_API_KEY } from "@/lib/ai-service";

export default function ProjectScreen() {
  const { currentProject, deleteProject, projects, loadProject } = useProject();
  const [isExporting, setIsExporting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
  const [geminiKey, setGeminiKey] = useState("");
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [keyVisible, setKeyVisible] = useState(false);

  const files = currentProject?.files || [];

  useEffect(() => {
    const loadKey = async () => {
      try {
        const savedKey = await AsyncStorage.getItem("gemini_api_key");
        if (savedKey) {
          setGeminiKey(savedKey);
        }
      } catch {
        // ignore
      }
    };
    loadKey();
  }, []);

  const handleSaveKey = async () => {
    const trimmed = geminiKey.trim();
    if (!trimmed) {
      Alert.alert("Erro", "Por favor, insira uma Gemini API Key válida");
      return;
    }
    setIsSavingKey(true);
    try {
      await AsyncStorage.setItem("gemini_api_key", trimmed);
      Alert.alert(
        "Sucesso",
        "Gemini API Key salva com sucesso! O app usará esta chave para todas as gerações.",
      );
    } catch {
      Alert.alert("Erro", "Falha ao salvar a API Key");
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleClearKey = async () => {
    Alert.alert(
      "Remover Chave",
      "Deseja remover sua chave personalizada? O app voltará a usar a chave padrão.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.removeItem("gemini_api_key");
              setGeminiKey("");
              Alert.alert("Sucesso", "Chave removida. Usando chave padrão.");
            } catch {
              Alert.alert("Erro", "Falha ao remover a chave");
            }
          },
        },
      ],
    );
  };

  const handleExportProject = useCallback(async () => {
    if (!currentProject || currentProject.files.length === 0) {
      Alert.alert("Aviso", "Nenhum arquivo para exportar. Gere alguns arquivos primeiro.");
      return;
    }
    setIsExporting(true);
    try {
      // Cria o diretório do projeto
      const safeProjectName = currentProject.name.replace(/[^a-zA-Z0-9_-]/g, "_");
      const projectDir = `${FileSystem.documentDirectory}${safeProjectName}`;

      // Limpa diretório anterior se existir
      const dirInfo = await FileSystem.getInfoAsync(projectDir);
      if (dirInfo.exists) {
        await FileSystem.deleteAsync(projectDir, { idempotent: true });
      }
      await FileSystem.makeDirectoryAsync(projectDir, { intermediates: true });

      // Cria os arquivos do projeto
      for (const file of currentProject.files) {
        const relativePath = file.path.replace("res://", "");
        const filePath = `${projectDir}/${relativePath}`;
        const dir = filePath.substring(0, filePath.lastIndexOf("/"));
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
        await FileSystem.writeAsStringAsync(filePath, file.content, {
          encoding: FileSystem.EncodingType.UTF8,
        });
      }

      // Cria o arquivo project.godot
      const projectGodot = [
        `[gd_project]`,
        ``,
        `config_version=5`,
        ``,
        `[application]`,
        ``,
        `config/name="${currentProject.name}"`,
        `config/features=PackedStringArray("4.3")`,
        `config/icon="res://icon.svg"`,
        `run/main_scene="res://scenes/main.tscn"`,
        ``,
      ].join("\n");
      await FileSystem.writeAsStringAsync(`${projectDir}/project.godot`, projectGodot, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Cria um README básico
      const readmeContent = [
        `# ${currentProject.name}`,
        ``,
        `Projeto Godot 4 gerado pelo GodotGenius.`,
        ``,
        `## Como usar`,
        `1. Abra o Godot 4`,
        `2. Clique em "Import" e selecione o arquivo \`project.godot\``,
        `3. Execute o projeto`,
        ``,
        `## Arquivos gerados`,
        ...currentProject.files.map((f) => `- \`${f.path}\``),
        ``,
        `Gerado em: ${new Date().toLocaleString("pt-BR")}`,
      ].join("\n");
      await FileSystem.writeAsStringAsync(`${projectDir}/README.md`, readmeContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Compartilha o diretório
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        // No Android/iOS, compartilha o diretório diretamente
        await Sharing.shareAsync(projectDir, {
          dialogTitle: `Exportar Projeto: ${currentProject.name}`,
        });
      } else {
        Alert.alert(
          "Projeto Exportado",
          `Arquivos salvos em:\n${projectDir}\n\nTotal: ${currentProject.files.length} arquivo(s)`,
        );
      }
    } catch (error) {
      Alert.alert(
        "Erro na Exportação",
        error instanceof Error ? error.message : "Falha ao exportar o projeto",
      );
    } finally {
      setIsExporting(false);
    }
  }, [currentProject]);

  const handleClearProject = () => {
    if (!currentProject) return;
    Alert.alert(
      "Limpar Projeto",
      `Deseja remover todos os arquivos do projeto "${currentProject.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Limpar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProject(currentProject.id);
              Alert.alert("Sucesso", "Projeto removido com sucesso.");
            } catch {
              Alert.alert("Erro", "Falha ao remover o projeto.");
            }
          },
        },
      ],
    );
  };

  const renderFileItem = ({ item }: { item: ProjectFile }) => {
    const typeColors: Record<string, string> = {
      script: "bg-primary",
      scene: "bg-accent",
      ui: "bg-success",
      transition: "bg-warning",
      resource: "bg-muted",
    };
    const typeColor = typeColors[item.type] || "bg-muted";

    return (
      <Pressable
        onPress={() => setSelectedFile(selectedFile?.id === item.id ? null : item)}
        className={`bg-surface border rounded-lg p-3 mb-2 ${
          selectedFile?.id === item.id ? "border-primary" : "border-border"
        }`}
      >
        <View className="flex-row items-center gap-2">
          <View className={`px-2 py-0.5 rounded ${typeColor}`}>
            <Text className="text-white text-xs font-bold uppercase">{item.type}</Text>
          </View>
          <Text className="font-semibold text-foreground text-sm flex-1" numberOfLines={1}>
            {item.name}
          </Text>
        </View>
        <Text className="text-xs text-muted mt-1" numberOfLines={1}>
          {item.path}
        </Text>
      </Pressable>
    );
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 gap-6 px-4 py-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">Configurações</Text>
            <Text className="text-sm text-muted">Configure a IA e gerencie seus arquivos.</Text>
          </View>

          {/* Gemini Key Config */}
          <View className="bg-surface border border-border rounded-lg p-4 gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-foreground">Gemini API Key</Text>
              <View className="px-2 py-0.5 bg-success rounded">
                <Text className="text-white text-xs font-bold">ATIVA</Text>
              </View>
            </View>
            <Text className="text-xs text-muted">
              Uma chave padrão já está configurada. Você pode substituir pela sua própria chave
              para maior controle e limites de uso.
            </Text>
            <View className="flex-row gap-2">
              <TextInput
                placeholder="Cole sua Gemini API Key aqui (opcional)..."
                placeholderTextColor="#8B949E"
                value={geminiKey}
                onChangeText={setGeminiKey}
                secureTextEntry={!keyVisible}
                className="bg-background border border-border rounded-lg p-3 text-foreground flex-1"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Pressable
                onPress={() => setKeyVisible(!keyVisible)}
                className="bg-surface border border-border rounded-lg px-3 items-center justify-center"
              >
                <Text className="text-muted text-xs">{keyVisible ? "🙈" : "👁"}</Text>
              </Pressable>
            </View>
            <View className="flex-row gap-2">
              <Pressable
                onPress={handleSaveKey}
                disabled={isSavingKey}
                className={`flex-1 rounded-lg py-2 px-4 items-center ${isSavingKey ? "bg-muted" : "bg-primary"}`}
              >
                <Text className="text-white font-bold text-sm">
                  {isSavingKey ? "Salvando..." : "Salvar Chave"}
                </Text>
              </Pressable>
              {geminiKey.length > 0 && (
                <Pressable
                  onPress={handleClearKey}
                  className="rounded-lg py-2 px-4 items-center bg-error"
                >
                  <Text className="text-white font-bold text-sm">Remover</Text>
                </Pressable>
              )}
            </View>
            <Text className="text-xs text-muted">
              Obtenha sua chave gratuita em:{" "}
              <Text className="text-primary">aistudio.google.com/apikey</Text>
            </Text>
          </View>

          {/* Project Files */}
          {currentProject && files.length > 0 ? (
            <>
              {/* Stats */}
              <View className="bg-surface border border-border rounded-lg p-4">
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Projeto: {currentProject.name}
                </Text>
                <View className="flex-row gap-4">
                  <View className="items-center">
                    <Text className="text-xl font-bold text-primary">{files.length}</Text>
                    <Text className="text-xs text-muted">Arquivos</Text>
                  </View>
                  <View className="items-center">
                    <Text className="text-xl font-bold text-accent">
                      {files.filter((f) => f.type === "script").length}
                    </Text>
                    <Text className="text-xs text-muted">Scripts</Text>
                  </View>
                  <View className="items-center">
                    <Text className="text-xl font-bold text-success">
                      {files.filter((f) => f.type === "scene").length}
                    </Text>
                    <Text className="text-xs text-muted">Cenas</Text>
                  </View>
                  <View className="items-center">
                    <Text className="text-xl font-bold text-warning">
                      {files.filter((f) => f.type === "ui" || f.type === "transition").length}
                    </Text>
                    <Text className="text-xs text-muted">UI/Trans</Text>
                  </View>
                </View>
              </View>

              {/* File List */}
              <View className="gap-3">
                <Text className="text-sm font-semibold text-foreground">
                  Arquivos ({files.length})
                </Text>
                <FlatList
                  scrollEnabled={false}
                  data={files}
                  renderItem={renderFileItem}
                  keyExtractor={(item) => item.id}
                />
              </View>

              {/* File Preview */}
              {selectedFile && (
                <View className="gap-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm font-semibold text-foreground flex-1" numberOfLines={1}>
                      Preview: {selectedFile.name}
                    </Text>
                    <Pressable onPress={() => setSelectedFile(null)}>
                      <Text className="text-muted text-xs">Fechar ✕</Text>
                    </Pressable>
                  </View>
                  <View className="h-56 rounded-lg overflow-hidden border border-border">
                    <CodeViewer
                      code={selectedFile.content}
                      language={
                        selectedFile.type === "scene" ? "tscn" : "gdscript"
                      }
                      title={selectedFile.name}
                    />
                  </View>
                </View>
              )}

              {/* Action Buttons */}
              <View className="gap-3">
                <Pressable
                  onPress={handleExportProject}
                  disabled={isExporting}
                  className={`rounded-lg py-3 px-6 items-center ${isExporting ? "bg-muted opacity-60" : "bg-accent"}`}
                >
                  {isExporting ? (
                    <View className="flex-row items-center gap-2">
                      <ActivityIndicator color="white" size="small" />
                      <Text className="text-white font-bold">Exportando...</Text>
                    </View>
                  ) : (
                    <Text className="text-white font-bold">📦 Exportar Projeto</Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={handleClearProject}
                  className="rounded-lg py-3 px-6 items-center border border-error"
                >
                  <Text className="text-error font-bold">🗑 Limpar Projeto</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <View className="items-center justify-center py-12 gap-3">
              <Text className="text-4xl">📂</Text>
              <Text className="text-foreground font-semibold text-base">Nenhum arquivo ainda</Text>
              <Text className="text-muted text-sm text-center">
                Use as abas Scripts, Scenes, UI ou Transitions para gerar arquivos e adicioná-los ao
                projeto.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
