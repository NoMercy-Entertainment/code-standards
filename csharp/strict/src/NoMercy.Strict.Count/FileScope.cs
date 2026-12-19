namespace NoMercy.Strict.Count;

/// <summary>
/// The files whose findings count. --files wins over --branch; with neither, every finding counts.
/// </summary>
internal sealed class FileScope(IProcessRunner runner)
{
	public HashSet<string>? Resolve(CountOptions options)
	{
		if (options.Has("files"))
			return ListedFiles(options.Get("files")!);
		if (options.Has("branch"))
			return ChangedFiles(GitRootSearchFolder(options), options.Get("branch")!);
		return null;
	}

	private static string GitRootSearchFolder(CountOptions options)
	{
		string source = options.Get("project") ?? options.Get("log") ?? ".";
		if (source.Length == 0)
			source = ".";
		return Path.GetDirectoryName(Path.GetFullPath(source)) ?? string.Empty;
	}

	private static HashSet<string> ListedFiles(string path)
	{
		IEnumerable<string> lines = File.ReadAllText(path)
			.Split('\n')
			.Select(line => line.Trim())
			.Where(line => line.Length > 0);
		return [.. lines.Select(line => Path.GetFullPath(line))];
	}

	/// <summary>Committed changes since the merge base with the ref; the working tree is not looked at.</summary>
	private HashSet<string> ChangedFiles(string folder, string baseRef)
	{
		string top = Git("-C", folder, "rev-parse", "--show-toplevel").Trim();
		string names = Git("-C", top, "diff", "--name-only", baseRef + "...HEAD", "--", "*.cs");
		IEnumerable<string> changed = names.Split('\n').Where(name => name.Length > 0);
		return [.. changed.Select(name => Path.GetFullPath(name, top))];
	}

	private string Git(params string[] arguments)
	{
		ProcessOutput result = runner.Run("git", arguments);
		if (result.ExitCode != 0)
			throw new InvalidOperationException(
				$"git {string.Join(' ', arguments)} failed: {result.Stderr.Trim()}"
			);
		return result.Stdout;
	}
}
