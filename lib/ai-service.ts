import { GeneratedFile } from "./types";
import AsyncStorage from "@react-native-async-storage/async-storage";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_MODEL = "gemini-2.0-flash";
const GEMINI_API_URL = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent`;

// Chave API padrão — pode ser substituída pelo usuário nas configurações
const DEFAULT_GEMINI_API_KEY = "AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY";
const API_TIMEOUT_MS = 30000;

const SYSTEM_PROMPTS = {
  script: `You are an expert Godot 4 GDScript developer. Generate ONLY valid GDScript 2.0 code without any explanations or markdown formatting. The code must be production-ready and follow Godot best practices. Do NOT wrap the code in backticks or markdown code blocks. Return only the raw GDScript code.`,
  scene: `You are an expert Godot 4 scene designer. Generate ONLY valid Godot 4 .tscn format without any explanations or markdown formatting. Do NOT wrap the content in backticks or markdown. Return only the raw .tscn content starting with [gd_scene.`,
  ui: `You are an expert Godot 4 UI designer. Generate ONLY valid GDScript 2.0 code for UI creation or a .tscn scene file for UI layout without any explanations or markdown formatting. Do NOT use backticks or markdown. Return only the raw code or scene content.`,
  transition: `You are an expert Godot 4 scene management developer. Generate ONLY valid GDScript 2.0 code for managing scene transitions using Godot 4 SceneTree without any explanations or markdown formatting. Do NOT use backticks or markdown. Return only the raw GDScript code.`,
};

async function getApiKey(): Promise<string> {
  try {
    const savedKey = await AsyncStorage.getItem("gemini_api_key");
    if (savedKey && savedKey.trim().length > 0) {
      return savedKey.trim();
    }
  } catch {
    // fallback to default key
  }
  return DEFAULT_GEMINI_API_KEY;
}

function cleanGeneratedCode(code: string): string {
  let cleaned = code.replace(/^```[\w]*\n?/gm, "").replace(/```$/gm, "");
  return cleaned.trim();
}

async function callGemini(prompt: string, systemPrompt: string): Promise<string> {
  const apiKey = await getApiKey();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Request: ${prompt}` }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 4096,
          topP: 0.8,
          topK: 40,
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
        ],
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorMessage = `Gemini API error: ${response.status}`;
      try {
        const error = await response.json();
        if (error?.error?.message) {
          if (response.status === 400) {
            errorMessage = "Chave API invalida. Verifique sua Gemini API Key nas configuracoes.";
          } else if (response.status === 429) {
            errorMessage = "Limite de requisicoes atingido. Aguarde e tente novamente.";
          } else if (response.status === 403) {
            errorMessage = "Acesso negado. Verifique se sua Gemini API Key esta correta e ativa.";
          } else {
            errorMessage = error.error.message;
          }
        }
      } catch { /* keep default */ }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    if (
      !data.candidates ||
      data.candidates.length === 0 ||
      !data.candidates[0].content ||
      !data.candidates[0].content.parts ||
      data.candidates[0].content.parts.length === 0
    ) {
      if (data.candidates?.[0]?.finishReason === "SAFETY") {
        throw new Error("Conteudo bloqueado por filtros de seguranca. Reformule o prompt.");
      }
      throw new Error("Resposta invalida da API Gemini. Tente novamente.");
    }

    return cleanGeneratedCode(data.candidates[0].content.parts[0].text);
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new Error("Tempo limite excedido. Verifique sua conexao e tente novamente.");
      }
      throw error;
    }
    throw new Error("Erro desconhecido ao chamar a API Gemini.");
  }
}

export async function generateGDScript(prompt: string): Promise<GeneratedFile> {
  const code = await callGemini(prompt, SYSTEM_PROMPTS.script);
  const timestamp = Date.now();
  return {
    id: timestamp.toString(),
    name: `script_${timestamp}.gd`,
    path: `res://scripts/script_${timestamp}.gd`,
    content: code,
    type: "script",
    language: "gdscript",
    createdAt: timestamp,
  };
}

export async function generateScene(prompt: string): Promise<GeneratedFile> {
  const code = await callGemini(prompt, SYSTEM_PROMPTS.scene);
  const timestamp = Date.now();
  return {
    id: timestamp.toString(),
    name: `scene_${timestamp}.tscn`,
    path: `res://scenes/scene_${timestamp}.tscn`,
    content: code,
    type: "scene",
    language: "tscn",
    createdAt: timestamp,
  };
}

export async function generateUI(prompt: string): Promise<GeneratedFile> {
  const code = await callGemini(prompt, SYSTEM_PROMPTS.ui);
  const isScene = code.trimStart().startsWith("[gd_scene");
  const timestamp = Date.now();
  return {
    id: timestamp.toString(),
    name: `ui_${timestamp}${isScene ? ".tscn" : ".gd"}`,
    path: `res://ui/ui_${timestamp}${isScene ? ".tscn" : ".gd"}`,
    content: code,
    type: "ui",
    language: isScene ? "tscn" : "gdscript",
    createdAt: timestamp,
  };
}

export async function generateTransition(prompt: string): Promise<GeneratedFile> {
  const code = await callGemini(prompt, SYSTEM_PROMPTS.transition);
  const timestamp = Date.now();
  return {
    id: timestamp.toString(),
    name: `transition_manager_${timestamp}.gd`,
    path: `res://managers/transition_manager_${timestamp}.gd`,
    content: code,
    type: "transition",
    language: "gdscript",
    createdAt: timestamp,
  };
}

export { DEFAULT_GEMINI_API_KEY };
