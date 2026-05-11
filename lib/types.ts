// GodotGenius Type Definitions

export interface GeneratedFile {
  id: string;
  name: string;
  path: string;
  content: string;
  type: "script" | "scene" | "ui" | "transition" | "resource";
  language: "gdscript" | "tscn" | "tres";
  createdAt: number;
}

export interface ProjectFile {
  id: string;
  name: string;
  type: "script" | "scene" | "ui" | "transition" | "resource";
  content: string;
  path: string;
}

export interface GodotProject {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  files: ProjectFile[];
  version: string; // Godot version (e.g., "4.0")
}

export interface GenerationHistory {
  id: string;
  type: "script" | "scene" | "ui" | "transition";
  prompt: string;
  result: GeneratedFile;
  timestamp: number;
  projectId?: string;
}

export interface AppState {
  currentProject: GodotProject | null;
  projects: GodotProject[];
  generationHistory: GenerationHistory[];
  isLoading: boolean;
  error: string | null;
}

export interface CodeViewerProps {
  code: string;
  language: "gdscript" | "tscn" | "tres";
  title?: string;
  onCopy?: () => void;
  onAddToProject?: () => void;
}

export interface TabBarIcon {
  name: string;
  label: string;
  route: string;
}
