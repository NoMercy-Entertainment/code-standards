using NoMercy.Analyzers.Rules;
using Xunit;

namespace NoMercy.Tests.Analyzers.Rules;

/// <summary>NMS110 no union on the wire, NMS111 no empty union, NMS112 no catch-all over a union.</summary>
public sealed class UnionRuleTests
{
    // What the compiler makes of "union MediaItem(Movie, Show)": a struct marked with IUnion.
    private const string Union = """
        #nullable enable
        namespace System.Runtime.CompilerServices
        {
            public sealed class UnionAttribute : System.Attribute { }
            public interface IUnion { object? Value { get; } }
        }

        public sealed record Movie(int Id);
        public sealed record Show(int Id);

        [System.Runtime.CompilerServices.Union]
        public readonly struct MediaItem : System.Runtime.CompilerServices.IUnion
        {
            public MediaItem(Movie value) { Value = value; }
            public MediaItem(Show value) { Value = value; }
            public object? Value { get; }
        }

        """;

    [Fact]
    public Task A_union_in_a_wire_type_is_reported() =>
        RuleCheck.Run<UnionOnWireRule>(
            Union
                + """
                public sealed class CardDto
                {
                    public {|NMS110:MediaItem|} Item { get; set; }
                    public {|NMS110:MediaItem[]|} Items = new MediaItem[] { new MediaItem(new Movie(1)) };
                }

                public sealed record PlayRequest(string Kind, {|NMS110:MediaItem|} Item);

                public sealed class Stored
                {
                    [System.ComponentModel.DataAnnotations.Key]
                    public int Id { get; set; }
                    public {|NMS110:System.Collections.Generic.List<MediaItem>|} Items { get; } = new();
                }
                """
        );

    [Fact]
    public Task A_union_in_an_inside_type_is_fine() =>
        RuleCheck.Run<UnionOnWireRule>(
            Union
                + """
                public sealed record Picked(string Why, MediaItem Item);

                public sealed class Finder
                {
                    public MediaItem Last { get; set; } = new MediaItem(new Movie(1));
                    public MediaItem Find(int id) => new MediaItem(new Show(id));
                }
                """
        );

    [Fact]
    public Task An_empty_union_is_reported() =>
        RuleCheck.Run<NoEmptyUnionRule>(
            Union
                + """
                public sealed class Sample
                {
                    private MediaItem {|NMS111:_kept|};
                    {|NMS111:public MediaItem Shown { get; set; }|}

                    public MediaItem[] Run()
                    {
                        MediaItem one = {|NMS111:default(MediaItem)|};
                        MediaItem two = {|NMS111:default|};
                        MediaItem three = {|NMS111:new MediaItem()|};
                        MediaItem four = {|NMS111:new()|};
                        _kept = one;
                        return {|NMS111:new MediaItem[4]|};
                    }
                }
                """
        );

    [Fact]
    public Task A_union_with_a_value_is_fine() =>
        RuleCheck.Run<NoEmptyUnionRule>(
            Union
                + """
                public sealed class Sample
                {
                    private MediaItem _kept = new MediaItem(new Movie(1));
                    private readonly MediaItem _given;
                    public MediaItem Shown { get; set; } = new(new Show(2));
                    public required MediaItem Asked { get; init; }

                    public Sample(MediaItem given)
                    {
                        _given = given;
                    }

                    public MediaItem[] Run() => new MediaItem[] { _kept, _given, Shown, Asked };
                    public int Other() => default(int) + new int[3].Length;
                }
                """
        );

    [Fact]
    public Task A_catch_all_over_a_union_is_reported() =>
        RuleCheck.Run<NoCatchAllOnUnionRule>(
            Union
                + """
                public static class Sample
                {
                    public static int Arm(MediaItem item) =>
                        item switch
                        {
                            { Value: Movie } => 1,
                            {|NMS112:_|} => 0,
                        };

                    public static int Label(MediaItem? item)
                    {
                        switch (item)
                        {
                            case { Value: Show }:
                                return 2;
                            {|NMS112:default:|}
                                return 0;
                        }
                    }
                }
                """
        );

    [Fact]
    public Task A_full_switch_over_a_union_and_a_catch_all_over_another_type_are_fine() =>
        RuleCheck.Run<NoCatchAllOnUnionRule>(
            Union
                + """
                public static class Sample
                {
                    public static int Arm(MediaItem item) =>
                        item switch
                        {
                            { Value: Movie } => 1,
                            { Value: Show } => 2,
                            { Value: null } => 3,
                            { Value: var other } when other.GetHashCode() > 0 => 4,
                        };

                    public static int Other(int count) =>
                        count switch
                        {
                            0 => 1,
                            _ => 2,
                        };
                }
                """
        );
}
