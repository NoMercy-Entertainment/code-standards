using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>NMS107: wait with "await Task.Delay" and a cancellation token. Thread.Sleep holds a thread and cannot be stopped.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoThreadSleepRule : SyntaxRule
{
    public const string Id = "NMS107";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Wait with Task.Delay",
        "Await Task.Delay with a cancellation token in place of Thread.Sleep",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(SyntaxKind.InvocationExpression);

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        InvocationExpressionSyntax call = (InvocationExpressionSyntax)context.Node;
        if (!Symbols.Calls(context.SemanticModel, call, "System.Threading.Thread", "Sleep"))
            return null;

        return call.GetLocation();
    }
}
