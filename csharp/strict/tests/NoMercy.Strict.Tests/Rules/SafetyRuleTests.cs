using NoMercy.Analyzers.Rules;
using Xunit;

namespace NoMercy.Tests.Analyzers.Rules;

/// <summary>NMS106 no swallowed catch, NMS108 regex timeout.</summary>
public sealed class SafetyRuleTests
{
    private const string Logger = """
        public static class Logger
        {
            public static void Error(string text) { }
        }
        """;

    [Fact]
    public Task An_empty_catch_and_a_log_only_catch_are_reported() =>
        RuleCheck.Run<NoSwallowedCatchRule>(
            Logger
                + """
                public static class Sample
                {
                    public static void Run()
                    {
                        try { Work(); }
                        {|NMS106:catch|} (System.Exception) { }

                        try { Work(); }
                        {|NMS106:catch|} (System.Exception error)
                        {
                            Logger.Error(error.Message);
                        }
                    }

                    private static void Work() { }
                }
                """
        );

    [Fact]
    public Task A_catch_that_throws_again_or_gives_an_answer_is_fine() =>
        RuleCheck.Run<NoSwallowedCatchRule>(
            Logger
                + """
                public static class Sample
                {
                    public static bool Run()
                    {
                        try { Work(); }
                        catch (System.Exception error)
                        {
                            Logger.Error(error.Message);
                            throw;
                        }

                        try { Work(); return true; }
                        catch (System.InvalidOperationException) { return false; }
                    }

                    private static void Work() { }
                }
                """
        );

    // The bad sample is a fixture file: the workspace's own regex check reads .cs files and would refuse it here.
    [Fact]
    public async Task A_regex_without_a_timeout_is_reported() =>
        await RuleCheck.Run<RegexTimeoutRule>(
            await File.ReadAllTextAsync(
                Path.Combine(AppContext.BaseDirectory, "Fixtures", "RegexWithoutTimeout.cs.txt")
            )
        );

    [Fact]
    public Task A_regex_with_a_timeout_is_fine() =>
        RuleCheck.Run<RegexTimeoutRule>(
            """
            using System;
            using System.Text.RegularExpressions;

            public static class Sample
            {
                public static bool Run(string text)
                {
                    Regex made = new("a+", RegexOptions.None, TimeSpan.FromSeconds(1));
                    return made.IsMatch(text)
                        && Regex.IsMatch(text, "c+", RegexOptions.None, TimeSpan.FromSeconds(1));
                }
            }
            """
        );
}
