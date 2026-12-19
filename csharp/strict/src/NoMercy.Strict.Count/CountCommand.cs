namespace NoMercy.Strict.Count;

/// <summary>Exit 0 ok, 1 above --max or an input that cannot be read, 2 when --project and --log are both missing.</summary>
internal sealed class CountCommand(IProcessRunner runner, TextWriter output, TextWriter error)
{
	public int Run(string[] args)
	{
		try
		{
			return Execute(CountOptions.Parse(args));
		}
		catch (Exception failure)
		{
			error.Write($"strict-count: {failure.Message}\n");
			return 1;
		}
	}

	private int Execute(CountOptions options)
	{
		if (!options.Has("project") && !options.Has("log"))
		{
			error.Write("strict-count: give --project <sln or csproj> or --log <build log>\n");
			return 2;
		}

		string log = ReadLog(options);
		HashSet<string>? scope = new FileScope(runner).Resolve(options);
		List<Finding> found = DiagnosticParser
			.Parse(log)
			.Where(one => scope is null || scope.Contains(one.File))
			.ToList();
		CountReport.Write(output, found);

		double? max = options.MaxFindings();
		if (max is not null && found.Count > max)
			return 1;
		return 0;
	}

	private string ReadLog(CountOptions options)
	{
		if (options.Has("log"))
			return File.ReadAllText(options.Get("log")!);
		return new BuildLogSource(runner).Read(options.Get("project")!);
	}
}
