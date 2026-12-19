using FluentAssertions;
using Xunit;

namespace NoMercy.Strict.Count.Tests;

public sealed class DiagnosticParserTests
{
	[Theory]
	[InlineData("NMS101")]
	[InlineData("NA0001")]
	[InlineData("CB001")]
	[InlineData("NT0001")]
	public void Parse_HouseRuleFamily_ReturnsTheFinding(string rule)
	{
		string log = TempWorkspace.Warning("/repo/A.cs", 3, 7, rule);

		IReadOnlyList<Finding> found = DiagnosticParser.Parse(log);

		found.Should().Equal(new Finding("/repo/A.cs", rule));
	}

	[Fact]
	public void Parse_ErrorSeverity_IsCountedLikeAWarning()
	{
		string log = "/repo/A.cs(1,1): error NMS104: x [/x/App.csproj]";

		DiagnosticParser.Parse(log).Should().Equal(new Finding("/repo/A.cs", "NMS104"));
	}

	[Fact]
	public void Parse_RuleOutsideTheHouseFamilies_IsIgnored()
	{
		string log = string.Join(
			"\n",
			TempWorkspace.Warning("/repo/A.cs", 1, 1, "CS0168"),
			TempWorkspace.Warning("/repo/A.cs", 2, 1, "IDE0008"),
			TempWorkspace.Warning("/repo/A.cs", 3, 1, "NMSX01")
		);

		DiagnosticParser.Parse(log).Should().BeEmpty();
	}

	[Fact]
	public void Parse_SameDiagnosticFromTwoTargetFrameworks_IsCountedOnce()
	{
		string log = string.Join(
			"\n",
			"/repo/A.cs(4,9): warning NMS101: x [/x/App.csproj::TargetFramework=net8.0]",
			"/repo/A.cs(4,9): warning NMS101: x [/x/App.csproj::TargetFramework=net10.0]"
		);

		DiagnosticParser.Parse(log).Should().HaveCount(1);
	}

	[Fact]
	public void Parse_SameLineOtherColumn_IsCountedSeparately()
	{
		string log = string.Join(
			"\n",
			TempWorkspace.Warning("/repo/A.cs", 4, 9, "NMS101"),
			TempWorkspace.Warning("/repo/A.cs", 4, 20, "NMS101")
		);

		DiagnosticParser.Parse(log).Should().HaveCount(2);
	}

	[Fact]
	public void Parse_SamePositionOtherRule_IsCountedSeparately()
	{
		string log = string.Join(
			"\n",
			TempWorkspace.Warning("/repo/A.cs", 4, 9, "NMS101"),
			TempWorkspace.Warning("/repo/A.cs", 4, 9, "NA0001")
		);

		DiagnosticParser.Parse(log).Should().HaveCount(2);
	}

	[Fact]
	public void Parse_RelativePath_ResolvesAgainstTheCurrentDirectory()
	{
		string log = TempWorkspace.Warning("src/A.cs", 1, 1, "NMS101");

		IReadOnlyList<Finding> found = DiagnosticParser.Parse(log);

		found.Single().File.Should().Be(Path.GetFullPath("src/A.cs"));
	}

	[Fact]
	public void Parse_LeadingWhitespace_IsAccepted()
	{
		string log = "   " + TempWorkspace.Warning("/repo/A.cs", 1, 1, "NMS101");

		DiagnosticParser.Parse(log).Should().HaveCount(1);
	}

	[Fact]
	public void Parse_WindowsLineEndings_StillMatch()
	{
		string log = TempWorkspace.Warning("/repo/A.cs", 1, 1, "NMS101") + "\r\n";

		DiagnosticParser.Parse(log).Should().HaveCount(1);
	}

	[Fact]
	public void Parse_PathWithAnOpeningParenthesis_DoesNotMatch()
	{
		string log = TempWorkspace.Warning("/repo (copy)/A.cs", 1, 1, "NMS101");

		DiagnosticParser.Parse(log).Should().BeEmpty();
	}

	[Fact]
	public void Parse_MessageTextWithoutPosition_IsIgnored()
	{
		string log = "warning NMS101: no file or position";

		DiagnosticParser.Parse(log).Should().BeEmpty();
	}
}
