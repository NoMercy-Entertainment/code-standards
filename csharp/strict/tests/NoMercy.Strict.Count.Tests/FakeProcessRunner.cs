using System.ComponentModel;

namespace NoMercy.Strict.Count.Tests;

internal sealed class FakeProcessRunner(
	Func<string, IReadOnlyList<string>, ProcessOutput>? respond = null
) : IProcessRunner
{
	public List<(string FileName, IReadOnlyList<string> Arguments)> Calls { get; } = [];

	public ProcessOutput Run(string fileName, IReadOnlyList<string> arguments)
	{
		Calls.Add((fileName, arguments));
		if (respond is null)
			throw new InvalidOperationException("No process was expected: " + fileName);
		return respond(fileName, arguments);
	}

	public static FakeProcessRunner Missing() =>
		new((_, _) => throw new Win32Exception("The system cannot find the file specified."));
}
