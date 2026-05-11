# GodotGenius - Design & Interface Plan

## Overview
GodotGenius é uma ferramenta mobile para geração de projetos Godot 4 via IA. A interface segue o design de IDEs/editores de código com tema escuro, cores Godot (#478CBF azul + roxo), e é otimizada para uso com uma mão em orientação portrait.

## Screen List

1. **Home Screen** - Tela inicial com logo e menu de acesso rápido
2. **Scripts Tab** - Geração de scripts GDScript 2.0
3. **Scenes Tab** - Geração/configuração de cenas (.tscn)
4. **UI Tab** - Geração de interfaces (Control nodes, Buttons, Labels)
5. **Transitions Tab** - Gerenciamento de transições entre cenas
6. **Project Tab** - Visualização de arquivos gerados e exportação ZIP
7. **Code Viewer** - Modal/sheet para visualizar código com syntax highlighting
8. **History Screen** - Histórico de gerações

## Primary Content & Functionality

### Home Screen
- Logo GodotGenius (ícone quadrado com estilo Godot)
- Título "GodotGenius"
- Subtítulo "IA-Powered Godot 4 Project Generator"
- 5 cards de acesso rápido (Scripts, Scenes, UI, Transitions, Project)
- Botão "New Project" destacado
- Botão "Recent Projects" (AsyncStorage)

### Scripts Tab
- Campo de prompt com placeholder "Descreva o script que deseja criar..."
- Botão "Generate" com ícone de spark/magic
- Visualização do código gerado com syntax highlighting (GDScript)
- Botão "Copy Code"
- Botão "Add to Project"
- Loading state com animação

### Scenes Tab
- Campo de prompt "Descreva a hierarquia de nodes..."
- Botão "Generate Scene"
- Visualização do arquivo .tscn gerado
- Botão "Copy Code"
- Botão "Add to Project"

### UI Tab
- Campo de prompt "Descreva a interface desejada..."
- Botão "Generate UI"
- Visualização do código/cena gerada
- Botão "Copy Code"
- Botão "Add to Project"

### Transitions Tab
- Campo de prompt "Configure transições entre cenas..."
- Botão "Generate Transitions"
- Visualização do script de gerenciamento
- Botão "Copy Code"
- Botão "Add to Project"

### Project Tab
- Lista de arquivos gerados (Scripts, Scenes, UI, Assets)
- Visualização em árvore (expandível)
- Botão "Export as ZIP"
- Botão "Clear Project"
- Estatísticas (total de arquivos, tamanho)

### Code Viewer Modal
- Código com syntax highlighting (GDScript, TSCN format)
- Botão "Copy"
- Botão "Close"
- Scroll vertical para código longo

## Key User Flows

### Flow 1: Gerar Script
1. Usuário abre aba "Scripts"
2. Digita prompt descrevendo o script (ex: "movimento do player com controles touch")
3. Toca "Generate"
4. App envia para OpenAI/Gemini
5. Código aparece com syntax highlighting
6. Usuário toca "Copy" ou "Add to Project"

### Flow 2: Gerar Cena
1. Usuário abre aba "Scenes"
2. Digita prompt descrevendo a cena (ex: "CharacterBody2D com Sprite2D, CollisionShape2D e Camera2D")
3. Toca "Generate Scene"
4. Arquivo .tscn é gerado
5. Usuário visualiza e adiciona ao projeto

### Flow 3: Exportar Projeto
1. Usuário abre aba "Project"
2. Visualiza todos os arquivos gerados
3. Toca "Export as ZIP"
4. App cria ZIP com estrutura Godot
5. Arquivo é salvo/compartilhado

## Color Choices

| Element | Light Mode | Dark Mode | Purpose |
|---------|-----------|-----------|---------|
| Background | #FFFFFF | #0D1117 | Fundo principal (tema IDE) |
| Surface | #F5F5F5 | #161B22 | Cards, inputs |
| Primary | #478CBF | #478CBF | Botões, destaques (Godot blue) |
| Accent | #9D4EDD | #9D4EDD | Secundário (roxo) |
| Foreground | #11181C | #E6EDF3 | Texto principal |
| Muted | #687076 | #8B949E | Texto secundário |
| Success | #22C55E | #3FB950 | Sucesso |
| Error | #EF4444 | #F85149 | Erro |
| Code BG | #1E1E1E | #0D1117 | Fundo de código |
| Code Text | #D4D4D4 | #E6EDF3 | Texto de código |

## Typography

- **Display**: Inter Bold 32px (títulos)
- **Heading**: Inter SemiBold 20px (seções)
- **Body**: Inter Regular 16px (texto)
- **Code**: JetBrains Mono 12px (código)
- **Small**: Inter Regular 12px (labels, hints)

## Layout Principles

- **One-handed usage**: Todos os botões no bottom/center
- **Portrait orientation**: 9:16 aspect ratio
- **Safe area**: Respeitando notch e home indicator
- **Tab bar**: 5 abas no bottom (Scripts, Scenes, UI, Transitions, Project)
- **Spacing**: 16px padding padrão, 8px gaps
- **Touch targets**: Mínimo 44x44pt para botões
