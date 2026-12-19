using System.Linq;
using Microsoft.CodeAnalysis;

namespace NoMercy.Analyzers.Rules;

/// <summary>Questions about C# type unions. The compiler marks a union with the IUnion interface.</summary>
internal static class Unions
{
    private const string Marker = "System.Runtime.CompilerServices.IUnion";
    private const string Nullable = "System.Nullable";

    public static bool IsUnion(ITypeSymbol? type)
    {
        if (type is INamedTypeSymbol named && Symbols.NameOf(named) == Nullable)
            return IsUnion(named.TypeArguments[0]);

        return type is not null && type.AllInterfaces.Any(one => Symbols.NameOf(one) == Marker);
    }

    /// <summary>Is the type a union, or an array, a list or a task of one?</summary>
    public static bool Holds(ITypeSymbol? type) =>
        type switch
        {
            IArrayTypeSymbol array => Holds(array.ElementType),
            INamedTypeSymbol named => IsUnion(named) || named.TypeArguments.Any(Holds),
            _ => false,
        };
}
