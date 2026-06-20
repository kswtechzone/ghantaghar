declare namespace NodeJS {
  interface Process {
    env: Record<string, string | undefined>;
    exit: (code?: number) => never;
    argv: string[];
    cwd: () => string;
    chdir: (dir: string) => void;
    platform: string;
    version: string;
  }
}
