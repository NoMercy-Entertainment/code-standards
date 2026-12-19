using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>
/// NMS109: keep the task of a Task.Run. A task nobody holds loses its error, and nothing can wait
/// for it or stop it.
/// </summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoFireAndForgetRule : SyntaxRule
{
    public const string Id = "NMS109";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Keep the task of Task.Run",
        "Await or keep this task: a Task.Run nobody holds loses its error",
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
        if (!IsDropped(call))
            return null;

        if (!Symbols.Calls(context.SemanticModel, call, "System.Threading.Tasks.Task", "Run"))
            return null;

        return call.GetLocation();
    }

    // "Task.Run(...);" as a statement, or "_ = Task.Run(...);".
    private static bool IsDropped(InvocationExpressionSyntax call) =>
        call.Parent switch
        {
            ExpressionStatementSyntax => true,
            AssignmentExpressionSyntax assignment => assignment.Left
                is IdentifierNameSyntax { Identifier.ValueText: "_" }
                && assignment.Parent is ExpressionStatementSyntax,
            _ => false,
        };
}
