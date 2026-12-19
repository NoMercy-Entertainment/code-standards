using NoMercy.Analyzers.Rules;
using Xunit;

namespace NoMercy.Tests.Analyzers.Rules;

/// <summary>NMS101 no var, NMS102 no ternary, NMS103 no dynamic.</summary>
public sealed class TypeRuleTests
{
    [Fact]
    public Task Var_in_a_local_a_loop_and_an_out_value_is_reported() =>
        RuleCheck.Run<NoVarRule>(
            """
            using System.Collections.Generic;

            public static class Sample
            {
                public static int Run(Dictionary<string, int> counts)
                {
                    {|NMS101:var|} total = 0;
                    foreach ({|NMS101:var|} pair in counts)
                        total += pair.Value;
                    counts.TryGetValue("a", out {|NMS101:var|} one);
                    return total + one;
                }
            }
            """
        );

    [Fact]
    public Task A_written_type_and_an_anonymous_type_are_fine() =>
        RuleCheck.Run<NoVarRule>(
            """
            using System.Linq;

            public static class Sample
            {
                public static int Run(int[] numbers)
                {
                    int total = numbers.Sum();
                    var pair = new { Total = total, Count = numbers.Length };
                    var pairs = numbers.Select(number => new { number }).ToList();
                    return pair.Total + pairs.Count;
                }
            }
            """
        );

    [Fact]
    public Task Dynamic_is_reported() =>
        RuleCheck.Run<NoDynamicRule>(
            """
            public static class Sample
            {
                public static {|NMS103:dynamic|} Run({|NMS103:dynamic|} value) => value;
            }
            """
        );

    [Fact]
    public Task A_name_that_only_reads_dynamic_is_fine() =>
        RuleCheck.Run<NoDynamicRule>(
            """
            public static class Sample
            {
                public static int Run(int dynamic) => dynamic;
            }
            """
        );
}
