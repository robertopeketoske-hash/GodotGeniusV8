import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import * as Clipboard from "expo-clipboard";
import { cn } from "@/lib/utils";

interface CodeViewerProps {
  code: string;
  language: "gdscript" | "tscn" | "tres";
  title?: string;
  onCopy?: () => void;
  onAddToProject?: () => void;
}

export function CodeViewer({ code, language, title, onCopy, onAddToProject }: CodeViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(code);
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      Alert.alert("Erro", "Falha ao copiar o código");
    }
  };

  const getLanguageLabel = () => {
    switch (language) {
      case "gdscript":
        return "GDScript 2.0";
      case "tscn":
        return "Godot Scene (.tscn)";
      case "tres":
        return "Godot Resource (.tres)";
      default:
        return "Código";
    }
  };

  return (
    <View className="flex-1 bg-codeBg rounded-lg overflow-hidden border border-border">
      {/* Header */}
      {(title || language) && (
        <View className="bg-surface border-b border-border px-4 py-2 flex-row items-center justify-between">
          <View className="flex-1 mr-2">
            {title && (
              <Text
                className="text-foreground font-semibold text-sm"
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {title}
              </Text>
            )}
            <Text className="text-muted text-xs mt-0.5">{getLanguageLabel()}</Text>
          </View>
          <View className="flex-row gap-2">
            <Pressable
              onPress={handleCopy}
              className={cn("px-3 py-1.5 rounded-md", copied ? "bg-success" : "bg-primary")}
            >
              <Text className="text-white text-xs font-semibold">
                {copied ? "✓ Copiado" : "Copiar"}
              </Text>
            </Pressable>
            {onAddToProject && (
              <Pressable onPress={onAddToProject} className="px-3 py-1.5 rounded-md bg-accent">
                <Text className="text-white text-xs font-semibold">+ Projeto</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}

      {/* Code — scroll vertical e horizontal */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator
        nestedScrollEnabled
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="p-4">
            <Text
              className="font-mono text-xs text-codeText leading-relaxed"
              selectable
            >
              {code}
            </Text>
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  );
}
