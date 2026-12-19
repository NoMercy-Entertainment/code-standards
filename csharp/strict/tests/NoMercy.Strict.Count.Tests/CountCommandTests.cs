using System.ComponentModel;
using FluentAssertions;
using Xunit;

namespace NoMercy.Strict.Count.Tests;

public sealed class CountCommandTests : IDisposable
{
	private readonly TempWorkspace _workspace = new();
	private readonly StringWriter _output = new();
	private readonly StringWriter _error = new();

	public void Dispose() => _workspace.Dispose();

	private int Run(IProcessRunner runner, params string[] args) =>
		new CountCommand(runner, _output, _error).Run(args);

	private int RunWithoutProcess(params string[] args) => Run(new FakeProcessRunner(), args);

	private string LogOf(params (string File, int Line, int Column, string Rule)[] findings) =>
		_workspace.Write(
			"build.log",
			string.Join(
				"\n",
				findings.Select(one =>
					TempWorkspace.Warning(one.File, one.Line, one.Column, one.Rule)
				)
			) + "\n"
		);

	[Fact]
	public void Run_NeitherProjectNorLog_ExitsTwoWithTheUsageMessage()
	{
		int exit = RunWithoutProcess();

		exit.Should().Be(2);
		_error
			.ToString()
			.Should()
			.Be("strict-count: give --project <sln or csproj> or --log <build log>\n");
		_output.ToString().Should().BeEmpty();
	}

	[Fact]
	public void Run_OnlyUnknownFlags_ExitsTwo()
	{
		RunWithoutProcess("--max", "5").Should().Be(2);
	}

	[Fact]
	public void Run_Log_PrintsOneLinePerRuleSortedByCodeThenTheTotal()
	{
		string log = LogOf(
			("/r/B.cs", 1, 1, "NT0001"),
			("/r/A.cs", 1, 1, "NMS101"),
			("/r/A.cs", 2, 1, "NMS101"),
			("/r/B.cs", 2, 1, "CB001"),
			("/r/B.cs", 3, 1, "NA0001")
		);

		int exit = RunWithoutProcess("--log", log);

		exit.Should().Be(0);
		_output
			.ToString()
			.Should()
			.Be(
				"CB001  1\nNA0001  1\nNMS101  2\nNT0001  1\nstrict-count: 5 finding(s) in 2 file(s)\n"
			);
	}

	[Fact]
	public void Run_RuleCodesSort_ByOrdinalOrderNotByNumber()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS1000"), ("/r/A.cs", 2, 1, "NMS200"));

		RunWithoutProcess("--log", log);

		_output.ToString().Should().StartWith("NMS1000  1\nNMS200  1\n");
	}

	[Fact]
	public void Run_LogWithoutFindings_PrintsOnlyTheTotalAndExitsZero()
	{
		string log = _workspace.Write("clean.log", "Build succeeded.\n");

		int exit = RunWithoutProcess("--log", log);

		exit.Should().Be(0);
		_output.ToString().Should().Be("strict-count: 0 finding(s) in 0 file(s)\n");
	}

	[Fact]
	public void Run_LogAndProject_ReadsTheLogAndNeverBuilds()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));
		FakeProcessRunner runner = new();

		int exit = Run(runner, "--project", "App.sln", "--log", log);

		exit.Should().Be(0);
		runner.Calls.Should().BeEmpty();
		_output.ToString().Should().Contain("1 finding(s)");
	}

	[Fact]
	public void Run_Project_BuildsWithTheNoIncrementalWarningsOnlyArguments()
	{
		FakeProcessRunner runner = new((_, _) => new ProcessOutput("", "", 0));

		Run(runner, "--project", "App.sln");

		runner.Calls.Should().ContainSingle();
		runner.Calls[0].FileName.Should().Be("dotnet");
		runner
			.Calls[0]
			.Arguments.Should()
			.Equal(
				"build",
				"App.sln",
				"--no-incremental",
				"-nologo",
				"-v:q",
				"-p:TreatWarningsAsErrors=false"
			);
	}

	[Fact]
	public void Run_Project_CountsFindingsFromStdoutAndStderrOfTheBuild()
	{
		string onOut = TempWorkspace.Warning("/r/A.cs", 1, 1, "NMS101");
		string onErr = TempWorkspace.Warning("/r/B.cs", 1, 1, "NMS104");
		FakeProcessRunner runner = new((_, _) => new ProcessOutput(onOut, onErr, 0));

		Run(runner, "--project", "App.sln");

		_output.ToString().Should().EndWith("strict-count: 2 finding(s) in 2 file(s)\n");
	}

	[Fact]
	public void Run_BuildExitsNonZero_FindingsAreStillCountedAndExitIsZero()
	{
		string onOut = TempWorkspace.Warning("/r/A.cs", 1, 1, "NMS101");
		FakeProcessRunner runner = new((_, _) => new ProcessOutput(onOut, "", 1));

		int exit = Run(runner, "--project", "App.sln");

		exit.Should().Be(0);
		_output.ToString().Should().Contain("1 finding(s)");
	}

	[Fact]
	public void Run_DotnetCannotStart_ReportsZeroFindingsAndExitsZero()
	{
		int exit = Run(FakeProcessRunner.Missing(), "--project", "App.sln");

		exit.Should().Be(0);
		_output.ToString().Should().Be("strict-count: 0 finding(s) in 0 file(s)\n");
	}

	[Fact]
	public void Run_FilesList_CountsOnlyListedFilesAndIgnoresBlanksAndPadding()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"), ("/r/B.cs", 1, 1, "NMS101"));
		string list = _workspace.Write("changed.txt", "\n  /r/A.cs  \r\n\n");

		RunWithoutProcess("--log", log, "--files", list);

		_output.ToString().Should().Be("NMS101  1\nstrict-count: 1 finding(s) in 1 file(s)\n");
	}

	[Fact]
	public void Run_FilesListWithRelativePath_ResolvesAgainstTheCurrentDirectory()
	{
		string log = LogOf(("src/A.cs", 1, 1, "NMS101"), ("src/B.cs", 1, 1, "NMS101"));
		string list = _workspace.Write("changed.txt", "./src/A.cs\n");

		RunWithoutProcess("--log", log, "--files", list);

		_output.ToString().Should().Contain("1 finding(s) in 1 file(s)");
	}

	[Fact]
	public void Run_FilesAndBranch_FilesWinsAndGitIsNeverCalled()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));
		string list = _workspace.Write("changed.txt", "/r/A.cs\n");
		FakeProcessRunner runner = new();

		int exit = Run(runner, "--log", log, "--files", list, "--branch", "origin/main");

		exit.Should().Be(0);
		runner.Calls.Should().BeEmpty();
		_output.ToString().Should().Contain("1 finding(s)");
	}

	[Fact]
	public void Run_FilesListMissing_ExitsOneWithTheReason()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));

		int exit = RunWithoutProcess(
			"--log",
			log,
			"--files",
			Path.Combine(_workspace.Root, "none.txt")
		);

		exit.Should().Be(1);
		_error.ToString().Should().Contain("none.txt");
	}

	[Fact]
	public void Run_LogMissing_ExitsOneWithTheReason()
	{
		int exit = RunWithoutProcess("--log", Path.Combine(_workspace.Root, "none.log"));

		exit.Should().Be(1);
		_error.ToString().Should().Contain("none.log");
		_output.ToString().Should().BeEmpty();
	}

	[Fact]
	public void Run_Branch_AsksGitForTheTopLevelThenTheThreeDotDiffOfCsFiles()
	{
		string top = _workspace.Root;
		string log = LogOf(
			(Path.Combine(top, "src/A.cs"), 1, 1, "NMS101"),
			(Path.Combine(top, "src/B.cs"), 1, 1, "NMS101")
		);
		FakeProcessRunner runner = new(
			(_, arguments) =>
			{
				if (arguments.Contains("rev-parse"))
					return new ProcessOutput(top + "\n", "", 0);
				return new ProcessOutput("src/A.cs\nsrc/Gone.cs\n", "", 0);
			}
		);

		Run(runner, "--log", log, "--branch", "origin/main");

		runner.Calls.Should().HaveCount(2);
		runner.Calls[0].FileName.Should().Be("git");
		runner
			.Calls[0]
			.Arguments.Should()
			.Equal("-C", Path.GetDirectoryName(log)!, "rev-parse", "--show-toplevel");
		runner
			.Calls[1]
			.Arguments.Should()
			.Equal("-C", top, "diff", "--name-only", "origin/main...HEAD", "--", "*.cs");
		_output.ToString().Should().Be("NMS101  1\nstrict-count: 1 finding(s) in 1 file(s)\n");
	}

	[Fact]
	public void Run_BranchWithProject_TakesTheGitRootFromTheProjectFolderNotTheLog()
	{
		string projectFolder = Path.Combine(_workspace.Root, "app");
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));
		FakeProcessRunner runner = new((_, _) => new ProcessOutput(_workspace.Root, "", 0));

		Run(
			runner,
			"--log",
			log,
			"--project",
			Path.Combine(projectFolder, "App.sln"),
			"--branch",
			"main"
		);

		runner.Calls[0].Arguments[1].Should().Be(projectFolder);
	}

	[Fact]
	public void Run_BranchOnARealRepository_CountsCommittedChangesOnlyNotTheWorkingTree()
	{
		string repo = _workspace.Root;
		Git(repo, "init", "-q", "-b", "main");
		_workspace.Write("src/Old.cs", "class Old {}\n");
		Commit(repo, "base");
		Git(repo, "checkout", "-q", "-b", "topic");
		_workspace.Write("src/New.cs", "class New {}\n");
		Commit(repo, "topic work");
		_workspace.Write("src/Dirty.cs", "class Dirty {}\n");
		string log = LogOf(
			(Path.Combine(repo, "src/Old.cs"), 1, 1, "NMS101"),
			(Path.Combine(repo, "src/New.cs"), 1, 1, "NMS101"),
			(Path.Combine(repo, "src/Dirty.cs"), 1, 1, "NMS101")
		);

		int exit = Run(new SystemProcessRunner(), "--log", log, "--branch", "main");

		exit.Should().Be(0);
		_output.ToString().Should().Be("NMS101  1\nstrict-count: 1 finding(s) in 1 file(s)\n");
	}

	[Fact]
	public void Run_GitFails_ExitsOneWithTheGitMessage()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));
		FakeProcessRunner runner = new(
			(_, _) => new ProcessOutput("", "fatal: not a git repository", 128)
		);

		int exit = Run(runner, "--log", log, "--branch", "main");

		exit.Should().Be(1);
		_error.ToString().Should().Contain("fatal: not a git repository");
	}

	[Fact]
	public void Run_GitMissing_ExitsOne()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));

		int exit = Run(FakeProcessRunner.Missing(), "--log", log, "--branch", "main");

		exit.Should().Be(1);
	}

	[Fact]
	public void Run_CountBelowMax_ExitsZero()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"), ("/r/A.cs", 2, 1, "NMS101"));

		RunWithoutProcess("--log", log, "--max", "3").Should().Be(0);
	}

	[Fact]
	public void Run_CountAboveMax_ExitsOneAndStillPrintsTheReport()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"), ("/r/A.cs", 2, 1, "NMS101"));

		int exit = RunWithoutProcess("--log", log, "--max", "1");

		exit.Should().Be(1);
		_output.ToString().Should().Contain("2 finding(s)");
	}

	[Fact]
	public void Run_CountEqualToMax_ExitsZero()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"), ("/r/A.cs", 2, 1, "NMS101"));

		RunWithoutProcess("--log", log, "--max", "2").Should().Be(0);
	}

	[Fact]
	public void Run_NoMax_ExitsZeroEvenWithFindings()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));

		RunWithoutProcess("--log", log).Should().Be(0);
	}

	[Fact]
	public void Run_NonNumericMax_ExitsZero()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));

		RunWithoutProcess("--log", log, "--max", "many").Should().Be(0);
	}

	[Fact]
	public void Run_EmptyMax_IsZeroSoAnyFindingFails()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));

		RunWithoutProcess("--log", log, "--max", "").Should().Be(1);
	}

	[Fact]
	public void Run_MaxFlagWithoutValue_IsIgnored()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"));

		RunWithoutProcess("--log", log, "--max").Should().Be(0);
	}

	[Fact]
	public void Run_MaxWithFilesScope_ComparesTheScopedCount()
	{
		string log = LogOf(("/r/A.cs", 1, 1, "NMS101"), ("/r/B.cs", 1, 1, "NMS101"));
		string list = _workspace.Write("changed.txt", "/r/A.cs\n");

		RunWithoutProcess("--log", log, "--files", list, "--max", "1").Should().Be(0);
	}

	[Fact]
	public void Run_DotnetCannotStartButMaxIsZero_StillPassesBecauseNothingIsCounted()
	{
		Run(FakeProcessRunner.Missing(), "--project", "App.sln", "--max", "0").Should().Be(0);
	}

	private static void Commit(string repo, string message)
	{
		Git(repo, "add", "-A", "--", ".");
		Git(repo, "commit", "-q", "-m", message);
	}

	private static void Git(string repo, params string[] arguments)
	{
		List<string> full =
		[
			"-C",
			repo,
			"-c",
			"user.email=test@example.invalid",
			"-c",
			"user.name=test",
			"-c",
			"commit.gpgsign=false",
			.. arguments,
		];
		ProcessOutput result = new SystemProcessRunner().Run("git", full);
		result.ExitCode.Should().Be(0, result.Stderr);
	}
}
