using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>
/// NMS110: a union is an inside type. It is no member of a wire or database type and no answer of
/// a controller or a hub: a serializer writes it wrapped and cannot read it back.
/// </summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class UnionOnWireRule : SyntaxRule
{
    public const string Id = "NMS110";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Keep a union off the wire",
        "Map this union to a wire type at the edge: a union does not go on the wire or into the database",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(
            SyntaxKind.PropertyDeclaration,
            SyntaxKind.FieldDeclaration,
            SyntaxKind.Parameter,
            SyntaxKind.MethodDeclaration
        );

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        TypeSyntax? written = context.Node switch
        {
            PropertyDeclarationSyntax property => property.Type,
            FieldDeclarationSyntax field => field.Declaration.Type,
            ParameterSyntax { Parent.Parent: RecordDeclarationSyntax } part => part.Type,
            MethodDeclarationSyntax method => method.ReturnType,
            _ => null,
        };
        if (written is null || !Unions.Holds(context.SemanticModel.GetTypeInfo(written).Type))
            return null;

        if (!LeavesTheProcess(context))
            return null;

        return written.GetLocation();
    }

    private static bool LeavesTheProcess(SyntaxNodeAnalysisContext context)
    {
        INamedTypeSymbol? owner = context.ContainingSymbol switch
        {
            INamedTypeSymbol type => type,
            ISymbol member => member.ContainingType,
            _ => null,
        };
        if (owner is null)
            return false;

        return context.Node switch
        {
            MethodDeclarationSyntax => WireTypes.IsSender(owner)
                && context.ContainingSymbol?.DeclaredAccessibility == Accessibility.Public,
            _ => WireTypes.IsWire(owner, context.Compilation),
        };
    }
}
