using System.Collections.Immutable;
using System.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>NMS101: a local names its type. An anonymous type has no name, so it may use var.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoVarRule : SyntaxRule
{
    public const string Id = "NMS101";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Name the type",
        "Write the type in place of 'var'",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(
            SyntaxKind.VariableDeclaration,
            SyntaxKind.ForEachStatement,
            SyntaxKind.DeclarationExpression
        );

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        TypeSyntax? written = context.Node switch
        {
            VariableDeclarationSyntax declaration => declaration.Type,
            ForEachStatementSyntax loop => loop.Type,
            DeclarationExpressionSyntax declaration => declaration.Type,
            _ => null,
        };
        if (written is null || !written.IsVar)
            return null;

        ITypeSymbol? type = context.SemanticModel.GetTypeInfo(written).Type;
        if (type is null || HasNoName(type))
            return null;

        return written.GetLocation();
    }

    // An anonymous type, alone or inside a list or a tuple, cannot be written out.
    private static bool HasNoName(ITypeSymbol type)
    {
        if (type.IsAnonymousType)
            return true;

        if (type is IArrayTypeSymbol array)
            return HasNoName(array.ElementType);

        if (type is INamedTypeSymbol named)
            return named.TypeArguments.Any(HasNoName);

        return false;
    }
}
