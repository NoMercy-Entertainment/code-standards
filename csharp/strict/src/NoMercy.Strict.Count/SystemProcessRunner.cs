using System.Diagnostics;
using System.Text;

namespace NoMercy.Strict.Count;

internal sealed class SystemProcessRunner : IProcessRunner
{
	/// <summary>Throws Win32Exception when the program cannot start.</summary>
	public ProcessOutput Run(string fileName, IReadOnlyList<string> arguments)
	{
		ProcessStartInfo start = new(fileName)
		{
			RedirectStandardOutput = true,
			RedirectStandardError = true,
			StandardOutputEncoding = Encoding.UTF8,
			StandardErrorEncoding = Encoding.UTF8,
		};
		foreach (string argument in arguments)
			start.ArgumentList.Add(argument);

		using Process process = Process.Start(start)
			?? throw new InvalidOperationException(fileName + " did not start");
		Task<string> stdout = process.StandardOutput.ReadToEndAsync();
		Task<string> stderr = process.StandardError.ReadToEndAsync();
		process.WaitForExit();
		return new ProcessOutput(
			stdout.GetAwaiter().GetResult(),
			stderr.GetAwaiter().GetResult(),
			process.ExitCode
		);
	}
}
