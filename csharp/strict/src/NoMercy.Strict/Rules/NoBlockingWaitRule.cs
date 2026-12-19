using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>NMS104: await a task. ".Result", ".Wait()" and "GetResult()" block a thread and can lock up.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoBlockingWaitRule : SyntaxRule
{
    public const string Id = "NMS104";

    private static readonly ImmutableHashSet<string> Tasks = ImmutableHashSet.Create(
        "System.Threading.Tasks.Task",
        "System.Threading.Tasks.ValueTask"
    );

    private static readonly ImmutableHashSet<string> Awaiters = ImmutableHashSet.Create(
        "System.Runtime.CompilerServices.TaskAwaiter",
        "System.Runtime.CompilerServices.ValueTaskAwaiter",
        "System.Runtime.CompilerServices.ConfiguredTaskAwaiter",
        "System.Runtime.CompilerServices.ConfiguredValueTaskAwaiter"
    );

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Await the task",
        "Await this task in place of a blocking wait",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(SyntaxKind.SimpleMemberAccessExpression);

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        MemberAccessExpressionSyntax access = (MemberAccessExpressionSyntax)context.Node;
        ISymbol? member = context.SemanticModel.GetSymbolInfo(access).Symbol;
        string owner = Symbols.NameOf(member?.ContainingType);

        bool blocks = member?.Name switch
        {
            "Result" or "Wait" => Tasks.Contains(owner),
            "GetResult" => Awaiters.Contains(owner),
            _ => false,
        };
        if (!blocks)
            return null;

        return access.Name.GetLocation();
    }
}
