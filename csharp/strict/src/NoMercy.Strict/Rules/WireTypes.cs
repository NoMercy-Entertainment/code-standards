using System.Collections.Generic;
using System.Collections.Immutable;
using System.Linq;
using Microsoft.CodeAnalysis;

namespace NoMercy.Analyzers.Rules;

/// <summary>
/// Which types leave the process or go into the database: a type named as a wire type, a type
/// with serializer or database attributes, an entity of a DbContext, and what a controller or hub sends.
/// </summary>
internal static class WireTypes
{
    private static readonly ImmutableArray<string> WireNames = ImmutableArray.Create(
        "Dto",
        "Request",
        "Response",
        "Message"
    );

    private static readonly ImmutableArray<string> WireAttributes = ImmutableArray.Create(
        "Newtonsoft.Json",
        "System.Text.Json",
        "System.ComponentModel.DataAnnotations",
        "Microsoft.EntityFrameworkCore"
    );

    private static readonly ImmutableArray<string> Senders = ImmutableArray.Create(
        "Microsoft.AspNetCore.Mvc.ControllerBase",
        "Microsoft.AspNetCore.SignalR.Hub"
    );

    private const string DbContext = "Microsoft.EntityFrameworkCore.DbContext";
    private const string DbSet = "Microsoft.EntityFrameworkCore.DbSet";

    public static bool IsWire(INamedTypeSymbol type, Compilation compilation) =>
        WireNames.Any(name => type.Name.EndsWith(name, System.StringComparison.Ordinal))
        || HasWireAttribute(type)
        || type.GetMembers().Any(HasWireAttribute)
        || IsEntity(type, compilation);

    /// <summary>Does this type send what its public methods return: a controller or a hub?</summary>
    public static bool IsSender(INamedTypeSymbol? type) =>
        BasesOf(type).Any(one => Senders.Contains(Symbols.NameOf(one)));

    private static bool HasWireAttribute(ISymbol symbol) =>
        symbol
            .GetAttributes()
            .Any(attribute =>
                WireAttributes.Any(prefix =>
                    (
                        attribute.AttributeClass?.ContainingNamespace.ToString() ?? string.Empty
                    ).StartsWith(prefix, System.StringComparison.Ordinal)
                )
            );

    private static bool IsEntity(INamedTypeSymbol type, Compilation compilation) =>
        TypesOf(compilation.Assembly.GlobalNamespace)
            .Where(one => BasesOf(one).Any(parent => Symbols.NameOf(parent) == DbContext))
            .SelectMany(context => context.GetMembers().OfType<IPropertySymbol>())
            .Select(property => property.Type)
            .OfType<INamedTypeSymbol>()
            .Any(set =>
                Symbols.NameOf(set) == DbSet
                && SymbolEqualityComparer.Default.Equals(set.TypeArguments[0], type)
            );

    private static IEnumerable<INamedTypeSymbol> BasesOf(INamedTypeSymbol? type)
    {
        for (
            INamedTypeSymbol? parent = type?.BaseType;
            parent is not null;
            parent = parent.BaseType
        )
            yield return parent;
    }

    private static IEnumerable<INamedTypeSymbol> TypesOf(INamespaceSymbol space) =>
        space.GetTypeMembers().Concat(space.GetNamespaceMembers().SelectMany(TypesOf));
}
