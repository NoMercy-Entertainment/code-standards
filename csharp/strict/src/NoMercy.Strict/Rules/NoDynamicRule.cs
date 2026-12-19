using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>NMS103: no dynamic. The compiler checks nothing behind it.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoDynamicRule : SyntaxRule
{
    public const string Id = "NMS103";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Name the type in place of dynamic",
        "Write a real type in place of 'dynamic'",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(SyntaxKind.IdentifierName);

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        IdentifierNameSyntax name = (IdentifierNameSyntax)context.Node;
        if (name.Identifier.ValueText != "dynamic")
            return null;

        if (context.SemanticModel.GetTypeInfo(name).Type?.TypeKind != TypeKind.Dynamic)
            return null;

        return name.GetLocation();
    }
}
