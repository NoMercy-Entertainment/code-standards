namespace NoMercy.Strict.Count.Tests;

internal sealed class TempWorkspace : IDisposable
{
	public string Root { get; } =
		Directory
			.CreateDirectory(
				Path.Combine(Path.GetTempPath(), "strict-count-" + Guid.NewGuid().ToString("N"))
			)
			.FullName;

	public string Write(string name, string content)
	{
		string path = Path.Combine(Root, name);
		Directory.CreateDirectory(Path.GetDirectoryName(path)!);
		File.WriteAllText(path, content);
		return path;
	}

	public string Source(string name) => Path.Combine(Root, "src", name);

	public static string Warning(string file, int line, int column, string rule) =>
		$"{file}({line},{column}): warning {rule}: message [/x/App.csproj]";

	public void Dispose() => Directory.Delete(Root, recursive: true);
}
