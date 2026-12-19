using System.Collections.Immutable;
using System.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace NoMercy.Analyzers.Rules;

/// <summary>
/// NMS111: a union always holds a case. "default", "new Union()", "new Union[n]" and a member
/// without a value make an empty union; a full switch over it throws at run time.
/// </summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class NoEmptyUnionRule : SyntaxRule
{
    public const string Id = "NMS111";

    protected override DiagnosticDescriptor Rule => Descriptor;

    private static readonly DiagnosticDescriptor Descriptor = new(
        Id,
        "Give a union a value",
        "Give this union a case: an empty union breaks every switch over it",
        Category,
        Level,
        true,
        helpLinkUri: HelpFor(Id)
    );

    protected override ImmutableArray<SyntaxKind> Kinds { get; } =
        ImmutableArray.Create(
            SyntaxKind.DefaultExpression,
            SyntaxKind.DefaultLiteralExpression,
            SyntaxKind.ObjectCreationExpression,
            SyntaxKind.ImplicitObjectCreationExpression,
            SyntaxKind.ArrayCreationExpression,
            SyntaxKind.VariableDeclarator,
            SyntaxKind.PropertyDeclaration
        );

    protected override Location? Offends(SyntaxNodeAnalysisContext context)
    {
        SemanticModel model = context.SemanticModel;
        bool empty = context.Node switch
        {
            DefaultExpressionSyntax or LiteralExpressionSyntax => Unions.IsUnion(
                model.GetTypeInfo(context.Node).ConvertedType
            ),
            BaseObjectCreationExpressionSyntax creation => IsBare(creation)
                && Unions.IsUnion(model.GetTypeInfo(creation).Type),
            ArrayCreationExpressionSyntax array => array.Initializer is null
                && Unions.Holds(model.GetTypeInfo(array).Type),
            VariableDeclaratorSyntax or PropertyDeclarationSyntax => IsMemberWithoutValue(context),
            _ => false,
        };
        if (!empty)
            return null;

        return context.Node.GetLocation();
    }

    private static bool IsBare(BaseObjectCreationExpressionSyntax creation) =>
        creation.Initializer is null && (creation.ArgumentList?.Arguments.Count ?? 0) == 0;

    // A field or an auto property of a union type with no start value, not "required", set by no constructor.
    private static bool IsMemberWithoutValue(SyntaxNodeAnalysisContext context)
    {
        ISymbol? member = context.SemanticModel.GetDeclaredSymbol(context.Node);
        ITypeSymbol? type = member switch
        {
            IFieldSymbol { IsImplicitlyDeclared: false, IsConst: false } field => field.Type,
            IPropertySymbol { IsAbstract: false, IsRequired: false } property
                when IsAuto(context.Node) => property.Type,
            _ => null,
        };
        if (member is null || !Unions.IsUnion(type) || member is IFieldSymbol { IsRequired: true })
            return false;

        return !HasStartValue(context.Node) && !SetByAConstructor(member);
    }

    private static bool IsAuto(SyntaxNode node) =>
        node is PropertyDeclarationSyntax { ExpressionBody: null, AccessorList: { } accessors }
        && accessors.Accessors.All(accessor =>
            accessor.Body is null && accessor.ExpressionBody is null
        );

    private static bool HasStartValue(SyntaxNode node) =>
        node switch
        {
            VariableDeclaratorSyntax variable => variable.Initializer is not null,
            PropertyDeclarationSyntax property => property.Initializer is not null,
            _ => true,
        };

    private static bool SetByAConstructor(ISymbol member) =>
        member
            .ContainingType.DeclaringSyntaxReferences.SelectMany(reference =>
                reference.GetSyntax().DescendantNodes().OfType<ConstructorDeclarationSyntax>()
            )
            .SelectMany(constructor =>
                constructor.DescendantNodes().OfType<AssignmentExpressionSyntax>()
            )
            .Any(assignment => NameOfTarget(assignment.Left) == member.Name);

    private static string NameOfTarget(ExpressionSyntax target) =>
        target switch
        {
            IdentifierNameSyntax name => name.Identifier.ValueText,
            MemberAccessExpressionSyntax { Expression: ThisExpressionSyntax } own => own.Name
                .Identifier
                .ValueText,
            _ => string.Empty,
        };
}
