using System;
using System.Collections.Immutable;
using System.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>
/// NMS106: a catch does something with the error. An empty catch hides it; a catch that only
/// writes a log line lets the caller go on as if the work was done.
/// </summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoSwallowedCatchRule : SyntaxRule
{
    public const string Id = "NMS106";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Handle the error in a catch",
        "Handle the error here: an empty or log-only catch hides it",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(SyntaxKind.CatchClause);

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        CatchClauseSyntax handler = (CatchClauseSyntax)context.Node;
        if (!handler.Block.Statements.All(OnlyLogs))
            return null;

        return handler.CatchKeyword.GetLocation();
    }

    // "logger.LogError(...)", "Logger.App(...)", "_log.Warn(...)": a call on something named log.
    private static bool OnlyLogs(StatementSyntax statement)
    {
        if (
            statement
            is not ExpressionStatementSyntax { Expression: InvocationExpressionSyntax call }
        )
            return false;

        if (call.Expression is not MemberAccessExpressionSyntax access)
            return false;

        return access.Expression.ToString().IndexOf("log", StringComparison.OrdinalIgnoreCase) >= 0;
    }
}
