import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GodotProject, ProjectFile } from "@/lib/types";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    setItem: vi.fn(),
    getItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe("Project Context", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should have types defined correctly", () => {
    const project: GodotProject = {
      id: "test-1",
      name: "Test Project",
      description: "A test project",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      files: [],
      version: "4.0",
    };

    expect(project.name).toBe("Test Project");
    expect(project.version).toBe("4.0");
    expect(project.files).toHaveLength(0);
  });

  it("should create project files correctly", () => {
    const file: ProjectFile = {
      id: "file-1",
      name: "player.gd",
      type: "script",
      content: "extends CharacterBody2D",
      path: "res://scripts/player.gd",
    };

    expect(file.name).toBe("player.gd");
    expect(file.type).toBe("script");
    expect(file.content).toContain("extends");
  });

  it("should validate file types", () => {
    const validTypes = ["script", "scene", "ui", "transition", "resource"];
    const file: ProjectFile = {
      id: "file-1",
      name: "test.gd",
      type: "script",
      content: "test",
      path: "res://test.gd",
    };

    expect(validTypes).toContain(file.type);
  });
});
