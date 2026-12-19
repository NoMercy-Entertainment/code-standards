namespace NoMercy.Strict.Count;

/// <summary>One line per rule, sorted by rule code, then the total.</summary>
internal static class CountReport
{
	public static void Write(TextWriter output, IReadOnlyList<Finding> found)
	{
		IEnumerable<IGrouping<string, Finding>> perRule = found
			.GroupBy(one => one.Rule)
			.OrderBy(group => group.Key, StringComparer.Ordinal);
		foreach (IGrouping<string, Finding> group in perRule)
			output.Write($"{group.Key}  {group.Count()}\n");

		int files = found.Select(one => one.File).Distinct().Count();
		output.Write($"strict-count: {found.Count} finding(s) in {files} file(s)\n");
	}
}
