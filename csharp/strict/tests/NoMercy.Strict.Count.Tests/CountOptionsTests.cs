using FluentAssertions;
using Xunit;

namespace NoMercy.Strict.Count.Tests;

public sealed class CountOptionsTests
{
	[Fact]
	public void Parse_KeyValuePairs_StripsTheLeadingDashesFromTheKey()
	{
		CountOptions options = CountOptions.Parse(["--project", "App.sln", "--max", "120"]);

		options.Get("project").Should().Be("App.sln");
		options.Get("max").Should().Be("120");
	}

	[Fact]
	public void Parse_UnknownFlag_IsAcceptedWithoutError()
	{
		CountOptions options = CountOptions.Parse(["--colour", "red"]);

		options.Get("colour").Should().Be("red");
	}

	[Fact]
	public void Parse_TrailingFlagWithoutValue_HasNoValue()
	{
		CountOptions options = CountOptions.Parse(["--log", "build.log", "--max"]);

		options.Get("max").Should().BeNull();
	}

	[Fact]
	public void Parse_BareFlagInTheMiddle_ShiftsEveryLaterPair()
	{
		CountOptions options = CountOptions.Parse(["--project", "--log", "build.log"]);

		options.Get("project").Should().Be("--log");
		options.Get("log").Should().BeNull();
		options.Get("build.log").Should().BeNull();
	}

	[Fact]
	public void Parse_KeyGivenTwice_KeepsTheLastValue()
	{
		CountOptions options = CountOptions.Parse(["--max", "1", "--max", "2"]);

		options.Get("max").Should().Be("2");
	}

	[Fact]
	public void Parse_OnlyOneLeadingDashPair_IsRemoved()
	{
		CountOptions options = CountOptions.Parse(["----log", "x"]);

		options.Get("--log").Should().Be("x");
		options.Get("log").Should().BeNull();
	}
}
