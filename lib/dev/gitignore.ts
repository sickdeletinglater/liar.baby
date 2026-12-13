export type GitignorePreset = {
  id: string;
  label: string;
  lines: string[];
};

export const GITIGNORE_PRESETS: GitignorePreset[] = [
  {
    id: "node",
    label: "Node.js",
    lines: [
      "node_modules/",
      "npm-debug.log*",
      "yarn-debug.log*",
      "yarn-error.log*",
      "pnpm-debug.log*",
      ".npm/",
      ".pnp.*",
    ],
  },
  {
    id: "nextjs",
    label: "Next.js",
    lines: [".next/", "out/", "build/", ".vercel/", "next-env.d.ts", "*.tsbuildinfo"],
  },
  {
    id: "python",
    label: "Python",
    lines: [
      "__pycache__/",
      "*.py[cod]",
      "*.egg-info/",
      ".venv/",
      "venv/",
      ".pytest_cache/",
      ".mypy_cache/",
      ".ruff_cache/",
      "dist/",
    ],
  },
  {
    id: "go",
    label: "Go",
    lines: ["*.exe", "*.test", "*.out", "bin/"],
  },
  {
    id: "rust",
    label: "Rust",
    lines: ["target/", "**/*.rs.bk"],
  },
  {
    id: "java",
    label: "Java",
    lines: ["*.class", "target/", "build/", ".gradle/", "*.war", "*.ear", "hs_err_pid*"],
  },
  {
    id: "macos",
    label: "macOS",
    lines: [".DS_Store", ".AppleDouble", ".LSOverride", "._*", ".Spotlight-V100", ".Trashes"],
  },
  {
    id: "windows",
    label: "Windows",
    lines: ["Thumbs.db", "ehthumbs.db", "Desktop.ini", "$RECYCLE.BIN/", "*.lnk"],
  },
  {
    id: "vscode",
    label: "VS Code",
    lines: [".vscode/*", "!.vscode/extensions.json", "!.vscode/settings.json", "!.vscode/launch.json"],
  },
  {
    id: "jetbrains",
    label: "JetBrains",
    lines: [".idea/", "*.iml", "*.iws"],
  },
  {
    id: "docker",
    label: "Docker",
    lines: ["docker-compose.override.yml", ".docker/"],
  },
  {
    id: "env",
    label: "Env files",
    lines: [".env", ".env.*", "!.env.example"],
  },
];

export function buildGitignore(selected: string[]): string {
  const blocks = GITIGNORE_PRESETS.filter((preset) => selected.includes(preset.id)).map(
    (preset) => `# ${preset.label}\n${preset.lines.join("\n")}`,
  );
  return blocks.join("\n\n");
}
