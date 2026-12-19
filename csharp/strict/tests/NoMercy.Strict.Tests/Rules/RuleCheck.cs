using Microsoft.CodeAnalysis.CSharp.Testing;
using Microsoft.CodeAnalysis.Diagnostics;
using Microsoft.CodeAnalysis.Testing;

namespace NoMercy.Tests.Analyzers.Rules;

/// <summary>
/// Runs one rule over a piece of code. The code marks each place the rule must report as
/// {|ID:text|}; a report at any other place, or a missing one, fails the test.
/// </summary>
internal static class RuleCheck
{
    public static Task Run<TRule>(string source)
        where TRule : DiagnosticAnalyzer, new()
    {
        CSharpAnalyzerTest<TRule, DefaultVerifier> test = new()
        {
            TestCode = source,
            ReferenceAssemblies = ReferenceAssemblies.Net.Net80,
        };

        return test.RunAsync();
    }
}
