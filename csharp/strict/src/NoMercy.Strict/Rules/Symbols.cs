using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace NoMercy.Analyzers.Rules;

/// <summary>Small questions the rules ask about a symbol or a node.</summary>
internal static class Symbols
{
    /// <summary>The full name of the type without its type arguments: "System.Threading.Tasks.Task".</summary>
    public static string NameOf(ITypeSymbol? type)
    {
        if (type is null)
            return string.Empty;

        return type.OriginalDefinition.ContainingNamespace + "." + type.OriginalDefinition.Name;
    }

    /// <summary>The method a call runs, or null when the compiler cannot tell.</summary>
    public static IMethodSymbol? MethodOf(SemanticModel model, InvocationExpressionSyntax call) =>
        model.GetSymbolInfo(call).Symbol as IMethodSymbol;

    /// <summary>Is this call the static or instance method <paramref name="method"/> of <paramref name="type"/>?</summary>
    public static bool Calls(
        SemanticModel model,
        InvocationExpressionSyntax call,
        string type,
        string method
    )
    {
        IMethodSymbol? called = MethodOf(model, call);

        return called is not null && called.Name == method && NameOf(called.ContainingType) == type;
    }

    /// <summary>Has the argument list a value of this type?</summary>
    public static bool HasArgumentOf(
        SemanticModel model,
        BaseArgumentListSyntax? arguments,
        string type
    )
    {
        if (arguments is null)
            return false;

        foreach (ArgumentSyntax argument in arguments.Arguments)
        {
            if (NameOf(model.GetTypeInfo(argument.Expression).Type) == type)
                return true;
        }

        return false;
    }

    public static bool Has(SyntaxTokenList modifiers, SyntaxKind kind) => modifiers.Any(kind);
}
