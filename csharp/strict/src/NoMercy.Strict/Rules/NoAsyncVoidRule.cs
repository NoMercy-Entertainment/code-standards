using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>NMS105: an async method returns a task. An error in "async void" cannot be caught and ends the process.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoAsyncVoidRule : SyntaxRule
{
    public const string Id = "NMS105";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Return a task from an async method",
        "Return Task in place of 'async void'",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(SyntaxKind.MethodDeclaration, SyntaxKind.LocalFunctionStatement);

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        (SyntaxTokenList modifiers, TypeSyntax? returns) = context.Node switch
        {
            MethodDeclarationSyntax method => (method.Modifiers, method.ReturnType),
            LocalFunctionStatementSyntax local => (local.Modifiers, local.ReturnType),
            _ => (default, null),
        };
        if (
            returns is not PredefinedTypeSyntax predefined
            || !Symbols.Has(modifiers, SyntaxKind.AsyncKeyword)
        )
            return null;

        if (!predefined.Keyword.IsKind(SyntaxKind.VoidKeyword))
            return null;

        return returns.GetLocation();
    }
}
