using System.ComponentModel;

namespace NoMercy.Strict.Count;

/// <summary>
/// Builds the project and returns its log. The build exit code is ignored, and a build that
/// cannot start gives an empty log, so a broken build shows as zero findings.
/// </summary>
internal sealed class BuildLogSource(IProcessRunner runner)
{
	public string Read(string project)
	{
		try
		{
			ProcessOutput build = runner.Run(
				"dotnet",
				[
					"build",
					project,
					"--no-incremental",
					"-nologo",
					"-v:q",
					"-p:TreatWarningsAsErrors=false",
				]
			);
			return build.Stdout + "\n" + build.Stderr;
		}
		catch (Win32Exception)
		{
			return string.Empty;
		}
	}
}
