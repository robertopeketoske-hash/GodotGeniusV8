import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GodotProject, ProjectFile, GenerationHistory } from "./types";

interface ProjectContextType {
  currentProject: GodotProject | null;
  projects: GodotProject[];
  generationHistory: GenerationHistory[];
  isLoading: boolean;
  error: string | null;
  createProject: (name: string, description: string) => Promise<void>;
  loadProject: (id: string) => Promise<void>;
  saveProject: () => Promise<void>;
  addFileToProject: (file: ProjectFile) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  loadProjects: () => Promise<void>;
  addToHistory: (item: GenerationHistory) => Promise<void>;
  clearError: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

// Salva no AsyncStorage de forma silenciosa (sem bloquear a UI)
async function persistProjects(projects: GodotProject[]): Promise<void> {
  try {
    await AsyncStorage.setItem("godot_projects", JSON.stringify(projects));
  } catch {
    // Falha silenciosa — dados em memória ainda estão corretos
  }
}

async function persistHistory(history: GenerationHistory[]): Promise<void> {
  try {
    // Limita o histórico a 100 itens para evitar uso excessivo de memória
    const limited = history.slice(0, 100);
    await AsyncStorage.setItem("godot_history", JSON.stringify(limited));
  } catch {
    // Falha silenciosa
  }
}

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [currentProject, setCurrentProject] = useState<GodotProject | null>(null);
  const [projects, setProjects] = useState<GodotProject[]>([]);
  const [generationHistory, setGenerationHistory] = useState<GenerationHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const stored = await AsyncStorage.getItem("godot_projects");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setProjects(parsed);
          // Restaura o projeto mais recente automaticamente
          if (parsed.length > 0 && !currentProject) {
            const latest = parsed.sort((a: GodotProject, b: GodotProject) => b.updatedAt - a.updatedAt)[0];
            setCurrentProject(latest);
          }
        }
      }
      const storedHistory = await AsyncStorage.getItem("godot_history");
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory);
        if (Array.isArray(parsedHistory)) {
          setGenerationHistory(parsedHistory);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao carregar projetos");
    } finally {
      setIsLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Inicializa projetos ao montar
  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const createProject = useCallback(
    async (name: string, description: string) => {
      setIsLoading(true);
      try {
        const newProject: GodotProject = {
          id: Date.now().toString(),
          name,
          description,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          files: [],
          version: "4.3",
        };
        setCurrentProject(newProject);
        const updatedProjects = [...projects, newProject];
        setProjects(updatedProjects);
        // Persiste em background sem bloquear a UI
        persistProjects(updatedProjects);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Falha ao criar projeto");
      } finally {
        setIsLoading(false);
      }
    },
    [projects],
  );

  const loadProject = useCallback(
    async (id: string) => {
      const project = projects.find((p) => p.id === id);
      if (project) {
        setCurrentProject(project);
      } else {
        setError("Projeto não encontrado");
      }
    },
    [projects],
  );

  const saveProject = useCallback(async () => {
    if (!currentProject) return;
    try {
      const updatedProject = { ...currentProject, updatedAt: Date.now() };
      setCurrentProject(updatedProject);
      const updatedProjects = projects.map((p) =>
        p.id === updatedProject.id ? updatedProject : p,
      );
      setProjects(updatedProjects);
      persistProjects(updatedProjects);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar projeto");
    }
  }, [currentProject, projects]);

  const addFileToProject = useCallback(
    async (file: ProjectFile) => {
      if (!currentProject) {
        // Cria um projeto automaticamente se não existir
        const autoProject: GodotProject = {
          id: Date.now().toString(),
          name: "Meu Projeto Godot",
          description: "Projeto gerado automaticamente pelo GodotGenius",
          createdAt: Date.now(),
          updatedAt: Date.now(),
          files: [file],
          version: "4.3",
        };
        setCurrentProject(autoProject);
        const updatedProjects = [...projects, autoProject];
        setProjects(updatedProjects);
        persistProjects(updatedProjects);
        return;
      }

      try {
        const updatedProject: GodotProject = {
          ...currentProject,
          files: [...currentProject.files, file],
          updatedAt: Date.now(),
        };
        setCurrentProject(updatedProject);
        const updatedProjects = projects.map((p) =>
          p.id === updatedProject.id ? updatedProject : p,
        );
        setProjects(updatedProjects);
        // Persiste em background sem bloquear a UI
        persistProjects(updatedProjects);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Falha ao adicionar arquivo");
      }
    },
    [currentProject, projects],
  );

  const deleteProject = useCallback(
    async (id: string) => {
      try {
        const updatedProjects = projects.filter((p) => p.id !== id);
        setProjects(updatedProjects);
        if (currentProject?.id === id) {
          // Seleciona o próximo projeto disponível
          const next = updatedProjects[0] ?? null;
          setCurrentProject(next);
        }
        persistProjects(updatedProjects);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Falha ao deletar projeto");
      }
    },
    [projects, currentProject],
  );

  const addToHistory = useCallback(
    async (item: GenerationHistory) => {
      try {
        const updatedHistory = [item, ...generationHistory].slice(0, 100);
        setGenerationHistory(updatedHistory);
        // Persiste em background
        persistHistory(updatedHistory);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Falha ao salvar histórico");
      }
    },
    [generationHistory],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: ProjectContextType = {
    currentProject,
    projects,
    generationHistory,
    isLoading,
    error,
    createProject,
    loadProject,
    saveProject,
    addFileToProject,
    deleteProject,
    loadProjects,
    addToHistory,
    clearError,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProject must be used within ProjectProvider");
  }
  return context;
}
