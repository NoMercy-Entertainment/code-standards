using System.Collections.Immutable;
using System.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>NMS108: every regex has a match timeout. Without one, hostile input can hang the thread.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class RegexTimeoutRule : SyntaxRule
{
    public const string Id = "NMS108";

    private const string Regex = "System.Text.RegularExpressions.Regex";
    private const string GeneratedRegex = "System.Text.RegularExpressions.GeneratedRegexAttribute";
    private const string TimeSpan = "System.TimeSpan";
    private const string TimeoutArgument = "matchTimeoutMilliseconds";

    // The pattern and the options come first; the timeout is the third value of [GeneratedRegex].
    private const int GeneratedRegexTimeoutPlace = 3;

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Give the regex a match timeout",
        "Give this regex a match timeout",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(
            SyntaxKind.ObjectCreationExpression,
            SyntaxKind.ImplicitObjectCreationExpression,
            SyntaxKind.InvocationExpression,
            SyntaxKind.Attribute
        );

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        SemanticModel model = context.SemanticModel;
        bool withoutTimeout = context.Node switch
        {
            BaseObjectCreationExpressionSyntax creation => Symbols.NameOf(
                model.GetTypeInfo(creation).Type
            ) == Regex
                && !Symbols.HasArgumentOf(model, creation.ArgumentList, TimeSpan),
            InvocationExpressionSyntax call => IsStaticRegexCall(model, call)
                && !Symbols.HasArgumentOf(model, call.ArgumentList, TimeSpan),
            AttributeSyntax attribute => Symbols.NameOf(model.GetTypeInfo(attribute).Type)
                == GeneratedRegex
                && !HasTimeout(attribute),
            _ => false,
        };
        if (!withoutTimeout)
            return null;

        return context.Node.GetLocation();
    }

    private static bool IsStaticRegexCall(SemanticModel model, InvocationExpressionSyntax call)
    {
        IMethodSymbol? called = Symbols.MethodOf(model, call);

        return called is not null
            && called.IsStatic
            && Symbols.NameOf(called.ContainingType) == Regex;
    }

    private static bool HasTimeout(AttributeSyntax attribute)
    {
        SeparatedSyntaxList<AttributeArgumentSyntax> arguments =
            attribute.ArgumentList?.Arguments ?? default;

        return arguments.Count >= GeneratedRegexTimeoutPlace
            || arguments.Any(argument =>
                argument.NameColon?.Name.Identifier.ValueText == TimeoutArgument
            );
    }
}
