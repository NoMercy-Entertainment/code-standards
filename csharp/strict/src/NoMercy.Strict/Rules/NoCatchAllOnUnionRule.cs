using System.Collections.Immutable;
using System.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>
/// NMS112: a switch over a union names every case. A "_" arm or a "default:" label takes a new
/// case in silence, so the compiler can no longer stop the build when one is added.
/// </summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoCatchAllOnUnionRule : SyntaxRule
{
    public const string Id = "NMS112";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Name every case of a union",
        "Name each case of this union: a catch-all hides a case that is added later",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(SyntaxKind.SwitchExpression, SyntaxKind.SwitchStatement);

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        (ExpressionSyntax over, SyntaxNode? catchAll) = context.Node switch
        {
            SwitchExpressionSyntax choice => (choice.GoverningExpression, CatchAllArm(choice)),
            SwitchStatementSyntax choice => (choice.Expression, CatchAllLabel(choice)),
            _ => throw new System.InvalidOperationException("The rule looks at switches only."),
        };
        if (catchAll is null || !Unions.IsUnion(context.SemanticModel.GetTypeInfo(over).Type))
            return null;

        return catchAll.GetLocation();
    }

    private static SyntaxNode? CatchAllArm(SwitchExpressionSyntax choice) =>
        choice
            .Arms.Where(arm => arm.WhenClause is null && TakesAll(arm.Pattern))
            .Select(arm => arm.Pattern)
            .FirstOrDefault();

    private static SyntaxNode? CatchAllLabel(SwitchStatementSyntax choice) =>
        choice.Sections.SelectMany(section => section.Labels).FirstOrDefault(TakesAll);

    private static bool TakesAll(SwitchLabelSyntax label) =>
        label switch
        {
            DefaultSwitchLabelSyntax => true,
            CasePatternSwitchLabelSyntax { WhenClause: null } pattern => TakesAll(pattern.Pattern),
            _ => false,
        };

    private static bool TakesAll(PatternSyntax pattern) =>
        pattern is DiscardPatternSyntax or VarPatternSyntax;
}
