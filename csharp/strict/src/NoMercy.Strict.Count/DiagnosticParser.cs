using System.Text.RegularExpressions;

namespace NoMercy.Strict.Count;

internal static partial class DiagnosticParser
{
	[GeneratedRegex(
		@"^\s*(?<file>[^(\n]+)\((?<line>[0-9]+),(?<column>[0-9]+)\): (?:warning|error) (?<rule>NMS[0-9]+|NA[0-9]+|CB[0-9]+|NT[0-9]+):",
		RegexOptions.CultureInvariant,
		matchTimeoutMilliseconds: 2000
	)]
	private static partial Regex FindingLine();

	/// <summary>A diagnostic repeated for other target frameworks or projects counts once.</summary>
	public static IReadOnlyList<Finding> Parse(string log)
	{
		Dictionary<string, Finding> seen = [];
		foreach (string line in log.Split('\n'))
		{
			Match match = FindingLine().Match(line);
			if (!match.Success)
				continue;

			string file = Path.GetFullPath(match.Groups["file"].Value.Trim());
			string rule = match.Groups["rule"].Value;
			string key =
				$"{file}:{match.Groups["line"].Value}:{match.Groups["column"].Value}:{rule}";
			seen[key] = new Finding(file, rule);
		}

		return [.. seen.Values];
	}
}
