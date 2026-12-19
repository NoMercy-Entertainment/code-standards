using System.Globalization;

namespace NoMercy.Strict.Count;

/// <summary>
/// Flags come as key and value pairs, two arguments at a time. There is no flag validation:
/// an unknown flag is kept, and a bare flag shifts every pair after it.
/// </summary>
internal sealed class CountOptions
{
	private const string Prefix = "--";

	private readonly Dictionary<string, string?> _values;

	private CountOptions(Dictionary<string, string?> values)
	{
		_values = values;
	}

	public static CountOptions Parse(IReadOnlyList<string> args)
	{
		Dictionary<string, string?> values = [];
		for (int index = 0; index < args.Count; index += 2)
		{
			string? value = null;
			if (index + 1 < args.Count)
				value = args[index + 1];
			values[WithoutPrefix(args[index])] = value;
		}

		return new CountOptions(values);
	}

	public string? Get(string key)
	{
		_values.TryGetValue(key, out string? value);
		return value;
	}

	public bool Has(string key) => !string.IsNullOrEmpty(Get(key));

	/// <summary>The --max value as a number, null without --max. Text that is not a number never fails the gate.</summary>
	public double? MaxFindings()
	{
		string? text = Get("max");
		if (text is null)
			return null;
		string trimmed = text.Trim();
		if (trimmed.Length == 0)
			return 0;
		if (
			double.TryParse(
				trimmed,
				NumberStyles.Float,
				CultureInfo.InvariantCulture,
				out double number
			)
		)
			return number;
		return double.NaN;
	}

	private static string WithoutPrefix(string argument)
	{
		if (argument.StartsWith(Prefix, StringComparison.Ordinal))
			return argument[Prefix.Length..];
		return argument;
	}
}
