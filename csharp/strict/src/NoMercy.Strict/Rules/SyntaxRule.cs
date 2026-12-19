using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>
/// A house rule that looks at one kind of syntax node. A rule names its descriptor and its node
/// kinds, and answers one question: where in this node is the rule broken?
/// </summary>
public abstract class SyntaxRule : DiagnosticAnalyzer
{
    public const string Category = "NoMercy.Strict";

    protected abstract DiagnosticDescriptor Rule { get; }

    protected abstract ImmutableArray<SyntaxKind> Kinds { get; }

    /// <summary>The place that breaks the rule, or null when the node is fine.</summary>
    protected abstract Location? Offends(SyntaxNodeAnalysisContext context);

    public sealed override ImmutableArray<DiagnosticDescriptor> SupportedDiagnostics =>
        ImmutableArray.Create(Rule);

    public sealed override void Initialize(AnalysisContext context)
    {
        context.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
        context.EnableConcurrentExecution();
        context.RegisterSyntaxNodeAction(Report, Kinds);
    }

    private void Report(SyntaxNodeAnalysisContext context)
    {
        Location? place = Offends(context);
        if (place is not null)
            context.ReportDiagnostic(Diagnostic.Create(Rule, place));
    }

    // Each rule builds its own descriptor: the release tracking check reads the id at that place.
    protected const DiagnosticSeverity Level = DiagnosticSeverity.Warning;

    protected static string HelpFor(string id) =>
        $"https://github.com/NoMercy-Entertainment/strict-csharp/blob/master/docs/rules/{id}.md";
}
