namespace NoMercy.Strict.Count;

internal sealed record ProcessOutput(string Stdout, string Stderr, int ExitCode);
