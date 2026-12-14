# Rules

Every rule the sources carry is one row below, and so is every rule this repo adds.
A row names the tool and the exact setting that enforces it, read from the standard file itself.
A rule no tool can enforce says so, with the reason.
This file is written by `node scripts/build-rules.mjs`. `node scripts/build-rules.mjs --check` fails when it is stale.

## Rules from the sources

191 rules, extracted by `scripts/extract-rules.mjs` from the files listed in `rules/sources.json`.
A source is `<repo>/<file>:<line>`. A rule found in several files lists each one.

| Id | Language | Enforced by | Setting | Source |
|---|---|---|---|---|
| `bar.a-test-must-be-able-to-fail-for` | all | not enforceable by a tool: proving a test can fail needs mutation testing, which no source sets up | - | nomnomzbot/CLAUDE.md:80 |
| `bar.dry-strongly-encouraged-not-absolute` | all | jscpd through strict-typescript (partly: only TypeScript has a duplicate detector in the sources, and the Rule of Three is a judgment) | `"minTokens": 40,` | nomnomzbot/CLAUDE.md:53 |
| `bar.explicit-types-never-var` | all | Roslyn IDE0008 | `csharp_style_var_elsewhere = false:error`<br>`dotnet_diagnostic.IDE0008.severity = error` | nomnomzbot/CLAUDE.md:57 |
| `bar.format-with-csharpier-before-every-commit` | all | CSharpier in lint.yml | `description: Also run dotnet csharpier check . (the repo pins the tool in its manifest).` | nomnomzbot/CLAUDE.md:73 |
| `bar.license-header-on-every-source-file-you-create` | all | not enforceable by a tool: the header text differs per repo; a repo opts in with file_header_template (C#) or detekt AbsentOrWrongFileLicense (Kotlin) | - | nomnomzbot/CLAUDE.md:58 |
| `bar.match-the-surrounding-code` | all | Roslyn and MSBuild (partly: async all the way, Result<T> over exceptions and null, and one naming style are not checked by a tool here) | `csharp_style_namespace_declarations = file_scoped:error`<br>`<Nullable>enable</Nullable>` | nomnomzbot/CLAUDE.md:56 |
| `bar.never-leave-a-temp-file-behind` | all | lint.yml working-tree-clean step (partly: it catches files a CI run leaves behind; a scratch file committed on purpose is a review matter) | `run: test -z "$(git status --porcelain)" || { git status --porcelain; exit 1; }` | nomnomzbot/CLAUDE.md:72 |
| `bar.no-bloat-yagni` | all | detekt unused-code rules and IDE0005 (partly: speculative parameters and abstractions are a judgment) | `UnusedPrivateMember:`<br>`UnusedParameter:`<br>`dotnet_diagnostic.IDE0005.severity = error` | nomnomzbot/CLAUDE.md:55 |
| `bar.one-responsibility-per-file-class-and-function` | all | detekt and clang-tidy size limits (partly: C# and TypeScript have no size limit in the sources, and whether a function does one thing is a judgment) | `LongMethod:`<br>`LargeClass:`<br>`- key: readability-function-size.LineThreshold` | nomnomzbot/CLAUDE.md:52 |
| `bar.placement-by-responsibility` | all | not enforceable by a tool: which layer and domain folder a file belongs to is a judgment; a tool cannot know a file's responsibility | - | nomnomzbot/CLAUDE.md:51 |
| `bar.run-the-cleanup-gate-not-just-csharpier` | all | dotnet format style in lint.yml, IDE0005 in .globalconfig (partly: the ReSharper inspections for a redundant nullable suppression and merge-into-pattern are not in lint.yml) | `run: dotnet format style $SOLUTION --verify-no-changes --severity warn --no-restore`<br>`dotnet_diagnostic.IDE0005.severity = error` | nomnomzbot/CLAUDE.md:74 |
| `bar.solid` | all | not enforceable by a tool: design judgment: interfaces, constructor injection, god classes and growing switch statements need review | - | nomnomzbot/CLAUDE.md:54 |
| `bar.surface-smoke-only-tests-are-void` | all | not enforceable by a tool: telling a smoke test from a behavior test is a judgment; no linter reads it | - | nomnomzbot/CLAUDE.md:79 |
| `bar.test-data-shapes-and-the-consequences-of-actions` | all | not enforceable by a tool: what a test asserts is a judgment about behavior; no linter reads it | - | nomnomzbot/CLAUDE.md:78 |
| `bar.think-3-before-writing` | all | not enforceable by a tool: a judgment about place, structure and path; no tool sees intent | - | nomnomzbot/CLAUDE.md:50 |
| `cs.csharp_new_line_before_members_in_object_initializers` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_new_line_before_members_in_object_initializers = false` | nomnomzbot/server/.editorconfig:11; nomercy-media-server/.editorconfig:9 |
| `cs.csharp_preferred_modifier_order` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_preferred_modifier_order = public, private, protected, internal, file, new, static, abstract, virtual, sealed, readonly, override, extern, unsafe, volatile, async, required:suggestion` | nomnomzbot/server/.editorconfig:12; nomercy-media-server/.editorconfig:10 |
| `cs.csharp_style_implicit_object_creation_when_type_is_apparent` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_style_implicit_object_creation_when_type_is_apparent = true:error` | arcanum/.editorconfig:16 |
| `cs.csharp_style_prefer_pattern_matching` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_style_prefer_pattern_matching = true:suggestion` | nomnomzbot/server/.editorconfig:148 |
| `cs.csharp_style_prefer_utf8_string_literals` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_style_prefer_utf8_string_literals = true:suggestion` | nomnomzbot/server/.editorconfig:13; nomercy-media-server/.editorconfig:11 |
| `cs.csharp_style_var_elsewhere` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_style_var_elsewhere = false:error` | nomnomzbot/server/.editorconfig:14; nomercy-media-server/.editorconfig:12; arcanum/.editorconfig:11 |
| `cs.csharp_style_var_for_built_in_types` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_style_var_for_built_in_types = false:error` | nomnomzbot/server/.editorconfig:15; nomercy-media-server/.editorconfig:13; arcanum/.editorconfig:9 |
| `cs.csharp_style_var_when_type_is_apparent` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `csharp_style_var_when_type_is_apparent = false:error` | nomnomzbot/server/.editorconfig:16; nomercy-media-server/.editorconfig:14; arcanum/.editorconfig:10 |
| `cs.dotnet_style_collection_initializer` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_collection_initializer = true:error` | arcanum/.editorconfig:15 |
| `cs.dotnet_style_parentheses_in_arithmetic_binary_operators` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_parentheses_in_arithmetic_binary_operators = never_if_unnecessary:none` | nomnomzbot/server/.editorconfig:75; nomercy-media-server/.editorconfig:48 |
| `cs.dotnet_style_parentheses_in_other_binary_operators` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_parentheses_in_other_binary_operators = always_for_clarity:none` | nomnomzbot/server/.editorconfig:76; nomercy-media-server/.editorconfig:49 |
| `cs.dotnet_style_parentheses_in_relational_binary_operators` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_parentheses_in_relational_binary_operators = never_if_unnecessary:none` | nomnomzbot/server/.editorconfig:77; nomercy-media-server/.editorconfig:50 |
| `cs.dotnet_style_predefined_type_for_locals_parameters_members` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_predefined_type_for_locals_parameters_members = true:suggestion` | nomnomzbot/server/.editorconfig:78; nomercy-media-server/.editorconfig:51 |
| `cs.dotnet_style_predefined_type_for_member_access` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_predefined_type_for_member_access = true:suggestion` | nomnomzbot/server/.editorconfig:79; nomercy-media-server/.editorconfig:52 |
| `cs.dotnet_style_prefer_collection_expression` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_prefer_collection_expression = true:error` | arcanum/.editorconfig:14 |
| `cs.dotnet_style_qualification_for_event` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_qualification_for_event = false:suggestion` | nomnomzbot/server/.editorconfig:80; nomercy-media-server/.editorconfig:53 |
| `cs.dotnet_style_qualification_for_field` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_qualification_for_field = false:suggestion` | nomnomzbot/server/.editorconfig:81; nomercy-media-server/.editorconfig:54 |
| `cs.dotnet_style_qualification_for_method` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_qualification_for_method = false:suggestion` | nomnomzbot/server/.editorconfig:82; nomercy-media-server/.editorconfig:55 |
| `cs.dotnet_style_qualification_for_property` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_qualification_for_property = false:suggestion` | nomnomzbot/server/.editorconfig:83; nomercy-media-server/.editorconfig:56 |
| `cs.dotnet_style_require_accessibility_modifiers` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_style_require_accessibility_modifiers = for_non_interface_members:suggestion` | nomnomzbot/server/.editorconfig:84; nomercy-media-server/.editorconfig:57 |
| `cs.file_header_template` | csharp | not enforceable by a tool: the header text differs per repo; a repo sets file_header_template itself | - | nomnomzbot/server/.editorconfig:126 |
| `cs.naming.interfaces_rule` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_naming_rule.interfaces_rule.severity = warning` | nomnomzbot/server/.editorconfig:17; nomercy-media-server/.editorconfig:15 |
| `cs.naming.private_constants_rule` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_naming_rule.private_constants_rule.severity = warning` | nomnomzbot/server/.editorconfig:23; nomercy-media-server/.editorconfig:18 |
| `cs.naming.private_instance_fields_rule` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_naming_rule.private_instance_fields_rule.severity = warning` | nomnomzbot/server/.editorconfig:29; nomercy-media-server/.editorconfig:21 |
| `cs.naming.private_static_fields_rule` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_naming_rule.private_static_fields_rule.severity = warning` | nomnomzbot/server/.editorconfig:35; nomercy-media-server/.editorconfig:24 |
| `cs.naming.private_static_readonly_rule` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_naming_rule.private_static_readonly_rule.severity = warning` | nomnomzbot/server/.editorconfig:41; nomercy-media-server/.editorconfig:27 |
| `cs.resharper-highlights` | csharp | not enforceable by a tool: IDE-only highlight levels for Rider; they have no build or CI effect | - | nomnomzbot/server/.editorconfig:87; nomercy-media-server/.editorconfig:60 |
| `diag.CB001` | csharp | not enforceable by a tool: the analyzer exists only in nomercy-media-server (src/NoMercy.Analyzers); this repo does not ship it | - | nomercy-media-server/.editorconfig:94; nomercy-media-server/src/NoMercy.Analyzers/DiagnosticIds.cs:6 |
| `diag.IDE0005` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0005.severity = error` | nomnomzbot/server/.editorconfig:144; arcanum/.editorconfig:18 |
| `diag.IDE0005@**/Migrations/*.cs` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `[**/Migrations/*.cs]` | nomnomzbot/server/.editorconfig:155 |
| `diag.IDE0008` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0008.severity = error` | arcanum/.editorconfig:19 |
| `diag.IDE0028` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0028.severity = error` | arcanum/.editorconfig:20 |
| `diag.IDE0073` | csharp | not enforceable by a tool: the header text differs per repo; IDE0073 stays at suggestion until a repo sets file_header_template | - | nomnomzbot/server/.editorconfig:127 |
| `diag.IDE0078` | csharp | not enforceable by a tool: no Roslyn analyzer reports it, so the suggestion severity never fires in the build | - | nomnomzbot/server/.editorconfig:146 |
| `diag.IDE0080` | csharp | not enforceable by a tool: no Roslyn analyzer reports it, so the suggestion severity never fires in the build | - | nomnomzbot/server/.editorconfig:145 |
| `diag.IDE0083` | csharp | not enforceable by a tool: no Roslyn analyzer reports it, so the suggestion severity never fires in the build | - | nomnomzbot/server/.editorconfig:147 |
| `diag.IDE0090` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0090.severity = error` | arcanum/.editorconfig:21 |
| `diag.IDE0300` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0300.severity = error` | arcanum/.editorconfig:22 |
| `diag.IDE0301` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0301.severity = error` | arcanum/.editorconfig:23 |
| `diag.IDE0305` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0305.severity = error` | arcanum/.editorconfig:24 |
| `diag.IDE0370` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.IDE0370.severity = error` | arcanum/.editorconfig:25 |
| `diag.NA0001` | csharp | not enforceable by a tool: the analyzer exists only in nomercy-media-server (src/NoMercy.Analyzers); this repo does not ship it | - | nomercy-media-server/.editorconfig:95; nomercy-media-server/src/NoMercy.Analyzers/DiagnosticIds.cs:5 |
| `diag.NMS001` | csharp | not enforceable by a tool: the analyzer exists only in nomercy-media-server (src/NoMercy.Analyzers); this repo does not ship it | - | nomercy-media-server/.editorconfig:105; nomercy-media-server/src/NoMercy.Analyzers/PathCombineAnalyzer.cs:32 |
| `diag.NMS001@src/NoMercy.Storage/**.cs` | csharp | not enforceable by a tool: a folder of nomercy-media-server; the storage analyzer is not shipped here | - | nomercy-media-server/.editorconfig:109 |
| `diag.NMS002` | csharp | not enforceable by a tool: the analyzer exists only in nomercy-media-server (src/NoMercy.Analyzers); this repo does not ship it | - | nomercy-media-server/.editorconfig:106; nomercy-media-server/src/NoMercy.Analyzers/PathDecompositionAnalyzer.cs:33 |
| `diag.NMS002@src/NoMercy.Storage/**.cs` | csharp | not enforceable by a tool: a folder of nomercy-media-server; the storage analyzer is not shipped here | - | nomercy-media-server/.editorconfig:110 |
| `diag.NMS003` | csharp | not enforceable by a tool: the analyzer exists only in nomercy-media-server (src/NoMercy.Analyzers); this repo does not ship it | - | nomercy-media-server/src/NoMercy.Analyzers/HostedServiceCancellationFilterAnalyzer.cs:26 |
| `diag.SYSLIB1045` | csharp | Roslyn (.globalconfig, dotnet format, dotnet build) | `dotnet_diagnostic.SYSLIB1045.severity = error` | arcanum/.editorconfig:26 |
| `kt.detekt.build.excludeCorrectable` | kotlin | detekt | `excludeCorrectable: false` | nomercy-player-kmp/config/detekt/detekt.yml:12 |
| `kt.detekt.build.maxIssues` | kotlin | detekt | `maxIssues: 0` | nomercy-player-kmp/config/detekt/detekt.yml:11 |
| `kt.detekt.comments.AbsentOrWrongFileLicense` | kotlin | not enforceable by a tool: the header text differs per repo; the shared file keeps it off and a repo turns it on with an override | - | nomercy-player-kmp/config/detekt/detekt.yml:22 |
| `kt.detekt.complexity.CognitiveComplexMethod` | kotlin | detekt | `CognitiveComplexMethod:` | nomercy-player-kmp/config/detekt/detekt.yml:32 |
| `kt.detekt.complexity.ComplexCondition` | kotlin | detekt | `ComplexCondition:` | nomercy-player-kmp/config/detekt/detekt.yml:59 |
| `kt.detekt.complexity.ComplexInterface` | kotlin | detekt | `ComplexInterface:` | nomercy-player-kmp/config/detekt/detekt.yml:78 |
| `kt.detekt.complexity.CyclomaticComplexMethod` | kotlin | detekt | `CyclomaticComplexMethod:` | nomercy-player-kmp/config/detekt/detekt.yml:38 |
| `kt.detekt.complexity.LabeledExpression` | kotlin | detekt | `LabeledExpression:` | nomercy-player-kmp/config/detekt/detekt.yml:89 |
| `kt.detekt.complexity.LargeClass` | kotlin | detekt | `LargeClass:` | nomercy-player-kmp/config/detekt/detekt.yml:63 |
| `kt.detekt.complexity.LongMethod` | kotlin | detekt | `LongMethod:` | nomercy-player-kmp/config/detekt/detekt.yml:44 |
| `kt.detekt.complexity.LongParameterList` | kotlin | detekt | `LongParameterList:` | nomercy-player-kmp/config/detekt/detekt.yml:48 |
| `kt.detekt.complexity.MethodOverloading` | kotlin | not enforceable by a tool: switched off on purpose in the source, with the reason given there | - | nomercy-player-kmp/config/detekt/detekt.yml:86 |
| `kt.detekt.complexity.NestedBlockDepth` | kotlin | detekt | `NestedBlockDepth:` | nomercy-player-kmp/config/detekt/detekt.yml:55 |
| `kt.detekt.complexity.StringLiteralDuplication` | kotlin | detekt | `StringLiteralDuplication:` | nomercy-player-kmp/config/detekt/detekt.yml:92 |
| `kt.detekt.complexity.TooManyFunctions` | kotlin | detekt | `TooManyFunctions:` | nomercy-player-kmp/config/detekt/detekt.yml:67 |
| `kt.detekt.config.validation` | kotlin | detekt | `validation: true` | nomercy-player-kmp/config/detekt/detekt.yml:15 |
| `kt.detekt.config.warningsAsErrors` | kotlin | detekt | `warningsAsErrors: true` | nomercy-player-kmp/config/detekt/detekt.yml:16 |
| `kt.detekt.coroutines.GlobalCoroutineUsage` | kotlin | detekt | `GlobalCoroutineUsage:` | nomercy-player-kmp/config/detekt/detekt.yml:128 |
| `kt.detekt.coroutines.RedundantSuspendModifier` | kotlin | detekt | `RedundantSuspendModifier:` | nomercy-player-kmp/config/detekt/detekt.yml:132 |
| `kt.detekt.coroutines.SleepInsteadOfDelay` | kotlin | detekt | `SleepInsteadOfDelay:` | nomercy-player-kmp/config/detekt/detekt.yml:134 |
| `kt.detekt.coroutines.SuspendFunWithFlowReturnType` | kotlin | detekt | `SuspendFunWithFlowReturnType:` | nomercy-player-kmp/config/detekt/detekt.yml:130 |
| `kt.detekt.exceptions.PrintStackTrace` | kotlin | detekt | `PrintStackTrace:` | nomercy-player-kmp/config/detekt/detekt.yml:108 |
| `kt.detekt.exceptions.ReturnFromFinally` | kotlin | detekt | `ReturnFromFinally:` | nomercy-player-kmp/config/detekt/detekt.yml:106 |
| `kt.detekt.exceptions.SwallowedException` | kotlin | detekt | `SwallowedException:` | nomercy-player-kmp/config/detekt/detekt.yml:102 |
| `kt.detekt.exceptions.ThrowingExceptionsWithoutMessageOrCause` | kotlin | detekt | `ThrowingExceptionsWithoutMessageOrCause:` | nomercy-player-kmp/config/detekt/detekt.yml:104 |
| `kt.detekt.exceptions.TooGenericExceptionCaught` | kotlin | detekt | `TooGenericExceptionCaught:` | nomercy-player-kmp/config/detekt/detekt.yml:100 |
| `kt.detekt.naming.ClassNaming` | kotlin | detekt | `ClassNaming:` | nomercy-player-kmp/config/detekt/detekt.yml:147 |
| `kt.detekt.naming.ForbiddenClassName` | kotlin | detekt | `ForbiddenClassName:` | nomercy-player-kmp/config/detekt/detekt.yml:149 |
| `kt.detekt.naming.FunctionNaming` | kotlin | detekt | `FunctionNaming:` | nomercy-player-kmp/config/detekt/detekt.yml:141 |
| `kt.detekt.naming.VariableNaming` | kotlin | detekt | `VariableNaming:` | nomercy-player-kmp/config/detekt/detekt.yml:139 |
| `kt.detekt.potential-bugs.CastToNullableType` | kotlin | detekt | `CastToNullableType:` | nomercy-player-kmp/config/detekt/detekt.yml:117 |
| `kt.detekt.potential-bugs.ExplicitGarbageCollectionCall` | kotlin | detekt | `ExplicitGarbageCollectionCall:` | nomercy-player-kmp/config/detekt/detekt.yml:121 |
| `kt.detekt.potential-bugs.IgnoredReturnValue` | kotlin | detekt | `IgnoredReturnValue:` | nomercy-player-kmp/config/detekt/detekt.yml:119 |
| `kt.detekt.potential-bugs.LateinitUsage` | kotlin | detekt | `LateinitUsage:` | nomercy-player-kmp/config/detekt/detekt.yml:123 |
| `kt.detekt.potential-bugs.UnsafeCallOnNullableType` | kotlin | detekt | `UnsafeCallOnNullableType:` | nomercy-player-kmp/config/detekt/detekt.yml:113 |
| `kt.detekt.potential-bugs.UnsafeCast` | kotlin | detekt | `UnsafeCast:` | nomercy-player-kmp/config/detekt/detekt.yml:115 |
| `kt.detekt.style.ForbiddenComment` | kotlin | detekt | `ForbiddenComment:` | nomercy-player-kmp/config/detekt/detekt.yml:175 |
| `kt.detekt.style.MagicNumber` | kotlin | detekt | `MagicNumber:` | nomercy-player-kmp/config/detekt/detekt.yml:155 |
| `kt.detekt.style.ReturnCount` | kotlin | detekt | `ReturnCount:` | nomercy-player-kmp/config/detekt/detekt.yml:161 |
| `kt.detekt.style.ThrowsCount` | kotlin | detekt | `ThrowsCount:` | nomercy-player-kmp/config/detekt/detekt.yml:164 |
| `kt.detekt.style.UnusedParameter` | kotlin | detekt | `UnusedParameter:` | nomercy-player-kmp/config/detekt/detekt.yml:173 |
| `kt.detekt.style.UnusedPrivateClass` | kotlin | detekt | `UnusedPrivateClass:` | nomercy-player-kmp/config/detekt/detekt.yml:167 |
| `kt.detekt.style.UnusedPrivateMember` | kotlin | detekt | `UnusedPrivateMember:` | nomercy-player-kmp/config/detekt/detekt.yml:169 |
| `kt.detekt.style.UnusedPrivateProperty` | kotlin | detekt | `UnusedPrivateProperty:` | nomercy-player-kmp/config/detekt/detekt.yml:171 |
| `props.analyzer-companion` | csharp | not enforceable by a tool: the NoMercy.Analyzers project exists only in nomercy-media-server | - | nomercy-media-server/Directory.Build.props:47 |
| `props.CentralPackageTransitivePinningEnabled` | csharp | not enforceable by a tool: needs a Directory.Packages.props, which is a repo fact | - | nomnomzbot/server/Directory.Build.props:12 |
| `props.EnforceCodeStyleInBuild` | csharp | MSBuild (Directory.Build.props) | `<EnforceCodeStyleInBuild>true</EnforceCodeStyleInBuild>` | nomnomzbot/server/Directory.Build.props:22 |
| `props.GenerateDocumentationFile` | csharp | MSBuild (Directory.Build.props) | `<GenerateDocumentationFile>true</GenerateDocumentationFile>` | nomnomzbot/server/Directory.Build.props:21 |
| `props.ImplicitUsings` | csharp | MSBuild (Directory.Build.props) | `<ImplicitUsings>enable</ImplicitUsings>` | nomnomzbot/server/Directory.Build.props:9; arcanum/Directory.Build.props:5 |
| `props.LangVersion` | csharp | MSBuild (Directory.Build.props) | `<LangVersion>latest</LangVersion>` | nomnomzbot/server/Directory.Build.props:13 |
| `props.ManagePackageVersionsCentrally` | csharp | not enforceable by a tool: needs a Directory.Packages.props, which is a repo fact | - | nomnomzbot/server/Directory.Build.props:11; arcanum/Directory.Build.props:7 |
| `props.NoWarn` | csharp | MSBuild (Directory.Build.props) | `<NoWarn>$(NoWarn);CS1591;CS1570;CS1571;CS1572;CS1573;CS1574;CS1580;CS1581;CS1584;CS1658;CS1734;CS0419</NoWarn>` | nomnomzbot/server/Directory.Build.props:26; nomercy-media-server/Directory.Build.props:5 |
| `props.Nullable` | csharp | MSBuild (Directory.Build.props) | `<Nullable>enable</Nullable>` | nomnomzbot/server/Directory.Build.props:10; arcanum/Directory.Build.props:4 |
| `props.TargetFramework` | csharp | not enforceable by a tool: the target framework is a repo fact; all three sources use net10.0 today | - | nomnomzbot/server/Directory.Build.props:8; nomercy-media-server/Directory.Build.props:3; arcanum/Directory.Build.props:3 |
| `props.TreatWarningsAsErrors` | csharp | MSBuild (Directory.Build.props) | `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>` | nomnomzbot/server/Directory.Build.props:16; nomercy-media-server/Directory.Build.props:7; arcanum/Directory.Build.props:6 |
| `ts.cspell.american-english` | typescript | @nomercy-entertainment/strict-typescript | `"language": "en-US",` | code-standards/typescript/cspell.json:3 |
| `ts.custom.arrow-ternary-body` | typescript | @nomercy-entertainment/strict-typescript | `'arrow-ternary-body': documented('arrow-ternary-body', 'Start a ternary arrow body on the next line, without brackets.', arrowTernaryBody),` | nomnomzbot/dashboard/eslint.config.ts:332; code-standards/typescript/src/index.ts:548; code-standards/typescript/src/plugin.ts:33 |
| `ts.custom.body-shape` | typescript | @nomercy-entertainment/strict-typescript | `'body-shape': documented('body-shape', 'Keep an if body to a bare exit, a returned value on the next line, or a block.', bodyShape),` | nomnomzbot/dashboard/eslint.config.ts:333; code-standards/typescript/src/index.ts:549; code-standards/typescript/src/plugin.ts:34 |
| `ts.custom.generic-over-annotation` | typescript | @nomercy-entertainment/strict-typescript | `'generic-over-annotation': documented('generic-over-annotation', 'Pass the type to a generic call instead of annotating the variable.', genericOverAnnotation),` | nomnomzbot/dashboard/eslint.config.ts:201; code-standards/typescript/src/index.ts:367; code-standards/typescript/src/plugin.ts:35 |
| `ts.custom.max-call-nesting` | typescript | @nomercy-entertainment/strict-typescript | `'max-call-nesting': documented('max-call-nesting', 'Nest calls at most two deep.', maxCallNesting),` | nomnomzbot/dashboard/eslint.config.ts:335; code-standards/typescript/src/index.ts:551; code-standards/typescript/src/plugin.ts:36 |
| `ts.custom.members-per-line` | typescript | @nomercy-entertainment/strict-typescript | `'members-per-line': documented('members-per-line', 'Put each entry of an object with three or more entries on its own line.', membersPerLine),` | nomnomzbot/dashboard/eslint.config.ts:336; code-standards/typescript/src/index.ts:552; code-standards/typescript/src/plugin.ts:37 |
| `ts.custom.no-compat-vocab` | typescript | @nomercy-entertainment/strict-typescript | `'no-compat-vocab': documented('no-compat-vocab', 'Ban compat markers in comments and the compat words a project lists.', noCompatVocab),` | code-standards/typescript/src/index.ts:578; code-standards/typescript/src/plugin.ts:38 |
| `ts.custom.no-history-comments` | typescript | @nomercy-entertainment/strict-typescript | `'no-history-comments': documented('no-history-comments', 'Ban bug-number history, spec section marks and TODO notes without an issue reference.', noHistoryComments),` | code-standards/typescript/src/index.ts:575; code-standards/typescript/src/plugin.ts:39 |
| `ts.custom.no-object-literal-cast` | typescript | @nomercy-entertainment/strict-typescript | `'no-object-literal-cast': documented('no-object-literal-cast', 'Type an object literal at construction instead of casting it.', noObjectLiteralCast),` | code-standards/typescript/src/index.ts:576; code-standards/typescript/src/plugin.ts:40 |
| `ts.custom.no-redundant-type-annotation` | typescript | @nomercy-entertainment/strict-typescript | `'no-redundant-type-annotation': documented('no-redundant-type-annotation', 'Drop a type annotation that repeats the type of the value.', noRedundantTypeAnnotation),` | nomnomzbot/dashboard/eslint.config.ts:200; code-standards/typescript/src/index.ts:366; code-standards/typescript/src/plugin.ts:41 |
| `ts.custom.no-single-letter-ident` | typescript | @nomercy-entertainment/strict-typescript | `'no-single-letter-ident': documented('no-single-letter-ident', 'Ban one-letter names except x, y, z, i, j and k.', noSingleLetterIdent),` | code-standards/typescript/src/index.ts:574; code-standards/typescript/src/plugin.ts:42 |
| `ts.custom.no-unknown-cast` | typescript | @nomercy-entertainment/strict-typescript | `'no-unknown-cast': documented('no-unknown-cast', 'Ban as unknown as T without an inline comment that says why.', noUnknownCast),` | code-standards/typescript/src/index.ts:577; code-standards/typescript/src/plugin.ts:43 |
| `ts.custom.trailing-arrow-argument` | typescript | @nomercy-entertainment/strict-typescript | `'trailing-arrow-argument': documented('trailing-arrow-argument', 'Start the body of an arrow that follows another argument on the line after the arrow.', trailingArrowArgument),` | nomnomzbot/dashboard/eslint.config.ts:334; code-standards/typescript/src/index.ts:550; code-standards/typescript/src/plugin.ts:44 |
| `ts.eslint.@intlify/vue-i18n/no-duplicate-keys-in-locale` | typescript | @nomercy-entertainment/strict-typescript | `rules: { '@intlify/vue-i18n/no-duplicate-keys-in-locale': 'error' },` | nomnomzbot/dashboard/eslint.config.ts:117; code-standards/typescript/src/index.ts:189 |
| `ts.eslint.@intlify/vue-i18n/no-missing-keys` | typescript | @nomercy-entertainment/strict-typescript | `'@intlify/vue-i18n/no-missing-keys': 'error',` | nomnomzbot/dashboard/eslint.config.ts:93; code-standards/typescript/src/index.ts:177 |
| `ts.eslint.@intlify/vue-i18n/no-raw-text` | typescript | @nomercy-entertainment/strict-typescript | `'@intlify/vue-i18n/no-raw-text': 'error',` | nomnomzbot/dashboard/eslint.config.ts:94; code-standards/typescript/src/index.ts:178 |
| `ts.eslint.@intlify/vue-i18n/no-v-html` | typescript | @nomercy-entertainment/strict-typescript | `'@intlify/vue-i18n/no-v-html': 'error',` | nomnomzbot/dashboard/eslint.config.ts:95; code-standards/typescript/src/index.ts:179 |
| `ts.eslint.@stylistic/indent` | typescript | @nomercy-entertainment/strict-typescript | `'@stylistic/indent': ['error', 'tab', { offsetTernaryExpressions: true }],` | nomnomzbot/dashboard/eslint.config.ts:331; code-standards/typescript/src/index.ts:547 |
| `ts.eslint.@stylistic/max-len` | typescript | @nomercy-entertainment/strict-typescript | `'@stylistic/max-len': [` | nomnomzbot/dashboard/eslint.config.ts:231; code-standards/typescript/src/index.ts:395 |
| `ts.eslint.@stylistic/multiline-ternary` | typescript | @nomercy-entertainment/strict-typescript | `'@stylistic/multiline-ternary': ['error', 'always'],` | nomnomzbot/dashboard/eslint.config.ts:325; code-standards/typescript/src/index.ts:541 |
| `ts.eslint.@stylistic/operator-linebreak` | typescript | @nomercy-entertainment/strict-typescript | `'@stylistic/operator-linebreak': [` | nomnomzbot/dashboard/eslint.config.ts:326; code-standards/typescript/src/index.ts:542 |
| `ts.eslint.@stylistic/padding-line-between-statements` | typescript | @nomercy-entertainment/strict-typescript | `'@stylistic/padding-line-between-statements': [` | nomnomzbot/dashboard/eslint.config.ts:291; code-standards/typescript/src/index.ts:454 |
| `ts.eslint.@typescript-eslint/no-deprecated` | typescript | @nomercy-entertainment/strict-typescript | `'@typescript-eslint/no-deprecated': 'error',` | nomnomzbot/dashboard/eslint.config.ts:203; code-standards/typescript/src/index.ts:368 |
| `ts.eslint.better-tailwindcss/enforce-canonical-classes` | typescript | @nomercy-entertainment/strict-typescript | `'better-tailwindcss/enforce-canonical-classes': 'error',` | nomnomzbot/dashboard/eslint.config.ts:132; code-standards/typescript/src/index.ts:647 |
| `ts.eslint.better-tailwindcss/no-unnecessary-whitespace` | typescript | @nomercy-entertainment/strict-typescript | `'better-tailwindcss/no-unnecessary-whitespace': 'error',` | nomnomzbot/dashboard/eslint.config.ts:134; code-standards/typescript/src/index.ts:649 |
| `ts.eslint.no-nested-ternary` | typescript | @nomercy-entertainment/strict-typescript | `'no-nested-ternary': 'error',` | nomnomzbot/dashboard/eslint.config.ts:230; code-standards/typescript/src/index.ts:394 |
| `ts.eslint.no-restricted-imports` | typescript | @nomercy-entertainment/strict-typescript | `'no-restricted-imports': [` | nomnomzbot/dashboard/eslint.config.ts:157; code-standards/typescript/src/index.ts:230 |
| `ts.eslint.unused-imports/no-unused-imports` | typescript | @nomercy-entertainment/strict-typescript | `'unused-imports/no-unused-imports': 'error',` | nomnomzbot/dashboard/eslint.config.ts:180; code-standards/typescript/src/index.ts:334 |
| `ts.eslint.unused-imports/no-unused-vars` | typescript | @nomercy-entertainment/strict-typescript | `'unused-imports/no-unused-vars': [` | nomnomzbot/dashboard/eslint.config.ts:181; code-standards/typescript/src/index.ts:335 |
| `ts.eslint.vue/html-closing-bracket-newline` | typescript | @nomercy-entertainment/strict-typescript | `'vue/html-closing-bracket-newline': 'error',` | nomnomzbot/dashboard/eslint.config.ts:263; code-standards/typescript/src/index.ts:426 |
| `ts.eslint.vue/html-closing-bracket-spacing` | typescript | @nomercy-entertainment/strict-typescript | `'vue/html-closing-bracket-spacing': 'error',` | nomnomzbot/dashboard/eslint.config.ts:264; code-standards/typescript/src/index.ts:427 |
| `ts.eslint.vue/html-indent` | typescript | @nomercy-entertainment/strict-typescript | `'vue/html-indent': ['error', 'tab'],` | nomnomzbot/dashboard/eslint.config.ts:261; code-standards/typescript/src/index.ts:424 |
| `ts.eslint.vue/html-quotes` | typescript | @nomercy-entertainment/strict-typescript | `'vue/html-quotes': ['error', 'double'],` | nomnomzbot/dashboard/eslint.config.ts:262; code-standards/typescript/src/index.ts:425 |
| `ts.eslint.vue/max-attributes-per-line` | typescript | @nomercy-entertainment/strict-typescript | `'vue/max-attributes-per-line': ['error', { singleline: { max: 4 }, multiline: { max: 1 } }],` | nomnomzbot/dashboard/eslint.config.ts:267; code-standards/typescript/src/index.ts:430 |
| `ts.eslint.vue/max-len` | typescript | @nomercy-entertainment/strict-typescript | `'vue/max-len': [` | nomnomzbot/dashboard/eslint.config.ts:268; code-standards/typescript/src/index.ts:431 |
| `ts.eslint.vue/mustache-interpolation-spacing` | typescript | @nomercy-entertainment/strict-typescript | `'vue/mustache-interpolation-spacing': 'error',` | nomnomzbot/dashboard/eslint.config.ts:265; code-standards/typescript/src/index.ts:428 |
| `ts.eslint.vue/no-multi-spaces` | typescript | @nomercy-entertainment/strict-typescript | `'vue/no-multi-spaces': 'error',` | nomnomzbot/dashboard/eslint.config.ts:266; code-standards/typescript/src/index.ts:429 |
| `ts.jscpd.duplicates` | typescript | @nomercy-entertainment/strict-typescript | `"minTokens": 40,` | nomnomzbot/dashboard/.jscpd.json:3; code-standards/typescript/jscpd.json:2 |
| `ts.oxlint.correctness` | typescript | @nomercy-entertainment/strict-typescript | `"correctness": "error"` | nomnomzbot/dashboard/.oxlintrc.json:8; code-standards/typescript/oxlintrc.json:7 |
| `ts.stylistic-preset` | typescript | @nomercy-entertainment/strict-typescript | `...stylistic.configs.customize({` | nomnomzbot/dashboard/eslint.config.ts:218; code-standards/typescript/src/index.ts:384 |
| `ts.syntax.join-lists-with-merge-a-b` | typescript | @nomercy-entertainment/strict-typescript | `function restrictedSyntax(arrayHelpers: string, withUnknown: boolean) {` | nomnomzbot/dashboard/eslint.config.ts:350; code-standards/typescript/src/index.ts:258 |
| `ts.syntax.name-a-ternary-chain-move` | typescript | @nomercy-entertainment/strict-typescript | `function restrictedSyntax(arrayHelpers: string, withUnknown: boolean) {` | nomnomzbot/dashboard/eslint.config.ts:257; code-standards/typescript/src/index.ts:420 |
| `ts.syntax.narrow-the-value-with-oneof-keysof-table` | typescript | @nomercy-entertainment/strict-typescript | `function restrictedSyntax(arrayHelpers: string, withUnknown: boolean) {` | nomnomzbot/dashboard/eslint.config.ts:357; code-standards/typescript/src/index.ts:262 |
| `ts.syntax.type-the-real-shape-unknown` | typescript | @nomercy-entertainment/strict-typescript | `function restrictedSyntax(arrayHelpers: string, withUnknown: boolean) {` | nomnomzbot/dashboard/eslint.config.ts:366; code-standards/typescript/src/index.ts:268 |
| `ts.tsconfig.esModuleInterop` | typescript | @nomercy-entertainment/strict-typescript | `"esModuleInterop": true,` | code-standards/typescript/tsconfig/base.json:10 |
| `ts.tsconfig.forceConsistentCasingInFileNames` | typescript | @nomercy-entertainment/strict-typescript | `"forceConsistentCasingInFileNames": true,` | code-standards/typescript/tsconfig/base.json:11 |
| `ts.tsconfig.incremental` | typescript | not enforceable by a tool: a build-speed option of one app, not a quality rule | - | nomnomzbot/dashboard/tsconfig.app.json:19 |
| `ts.tsconfig.isolatedModules` | typescript | @nomercy-entertainment/strict-typescript | `"isolatedModules": true` | code-standards/typescript/tsconfig/strictest.json:8 |
| `ts.tsconfig.noFallthroughCasesInSwitch` | typescript | @nomercy-entertainment/strict-typescript | `"noFallthroughCasesInSwitch": true,` | code-standards/typescript/tsconfig/strictest.json:6 |
| `ts.tsconfig.noImplicitOverride` | typescript | @nomercy-entertainment/strict-typescript | `"noImplicitOverride": true,` | code-standards/typescript/tsconfig/strictest.json:5 |
| `ts.tsconfig.noImplicitThis` | typescript | @nomercy-entertainment/strict-typescript | `"noImplicitThis": true,` | code-standards/typescript/tsconfig/base.json:6 |
| `ts.tsconfig.noPropertyAccessFromIndexSignature` | typescript | @nomercy-entertainment/strict-typescript | `"noPropertyAccessFromIndexSignature": true,` | code-standards/typescript/tsconfig/strictest.json:7 |
| `ts.tsconfig.noUncheckedIndexedAccess` | typescript | @nomercy-entertainment/strict-typescript | `"noUncheckedIndexedAccess": true,` | nomnomzbot/dashboard/tsconfig.app.json:7; code-standards/typescript/tsconfig/base.json:5 |
| `ts.tsconfig.resolveJsonModule` | typescript | @nomercy-entertainment/strict-typescript | `"resolveJsonModule": true,` | code-standards/typescript/tsconfig/base.json:12 |
| `ts.tsconfig.skipLibCheck` | typescript | @nomercy-entertainment/strict-typescript | `"skipLibCheck": true,` | code-standards/typescript/tsconfig/base.json:13 |
| `ts.tsconfig.strict` | typescript | @nomercy-entertainment/strict-typescript | `"strict": true,` | code-standards/typescript/tsconfig/base.json:4 |
| `ts.tsconfig.useDefineForClassFields` | typescript | @nomercy-entertainment/strict-typescript | `"useDefineForClassFields": true,` | code-standards/typescript/tsconfig/base.json:9 |
| `ts.tsconfig.verbatimModuleSyntax` | typescript | @nomercy-entertainment/strict-typescript | `"verbatimModuleSyntax": true,` | code-standards/typescript/tsconfig/base.json:7 |
| `ws.all.charset` | all | editorconfig | `[*] charset = utf-8` | nomercy-player-kmp/.editorconfig:4 |
| `ws.all.end_of_line` | all | editorconfig | `[*] end_of_line = lf` | nomnomzbot/server/.editorconfig:8; nomercy-player-kmp/.editorconfig:5 |
| `ws.all.insert_final_newline` | all | editorconfig | `[*] insert_final_newline = true` | nomercy-player-kmp/.editorconfig:6 |
| `ws.all.trim_trailing_whitespace` | all | editorconfig | `[*] trim_trailing_whitespace = true` | nomercy-player-kmp/.editorconfig:7 |
| `ws.csharp.indent_size` | csharp | editorconfig | `[*.{cs,csx,razor,cshtml,xaml,axaml,xsd,resx,csproj,props,targets}] indent_size = tab`<br>`[*.{c,cc,cpp,cxx,h,hh,hpp,hxx}] indent_size = tab` | nomnomzbot/server/.editorconfig:4; nomercy-media-server/.editorconfig:3 |
| `ws.csharp.indent_style` | csharp | editorconfig | `[*.{cs,csx,razor,cshtml,xaml,axaml,xsd,resx,csproj,props,targets}] indent_style = tab`<br>`[*.{c,cc,cpp,cxx,h,hh,hpp,hxx}] indent_style = tab` | nomnomzbot/server/.editorconfig:3; nomercy-media-server/.editorconfig:2 |
| `ws.csharp.tab_width` | csharp | editorconfig | `[*.{cs,csx,razor,cshtml,xaml,axaml,xsd,resx,csproj,props,targets}] tab_width = 4`<br>`[*.{c,cc,cpp,cxx,h,hh,hpp,hxx}] tab_width = 4` | nomnomzbot/server/.editorconfig:5; nomercy-media-server/.editorconfig:4 |
| `ws.markdown.trim_trailing_whitespace` | markdown | editorconfig | `[*.md] trim_trailing_whitespace = false` | nomercy-player-kmp/.editorconfig:15 |
| `ws.typescript.charset` | typescript | editorconfig | `[*] charset = utf-8` | nomnomzbot/dashboard/.editorconfig:2; code-standards/typescript/.editorconfig:2 |
| `ws.typescript.end_of_line` | typescript | editorconfig | `[*] end_of_line = lf` | nomnomzbot/dashboard/.editorconfig:7; code-standards/typescript/.editorconfig:7 |
| `ws.typescript.indent_size` | typescript | editorconfig | `[*.{js,jsx,mjs,cjs,ts,tsx,mts,cts,vue,css,scss,sass,less,styl,json,html}] indent_size = tab` | nomnomzbot/dashboard/.editorconfig:3; nomercy-player-kmp/.editorconfig:11; code-standards/typescript/.editorconfig:3 |
| `ws.typescript.indent_style` | typescript | editorconfig | `[*.{js,jsx,mjs,cjs,ts,tsx,mts,cts,vue,css,scss,sass,less,styl,json,html}] indent_style = tab` | nomnomzbot/dashboard/.editorconfig:4; nomercy-player-kmp/.editorconfig:10; code-standards/typescript/.editorconfig:4 |
| `ws.typescript.insert_final_newline` | typescript | editorconfig | `[*] insert_final_newline = true` | nomnomzbot/dashboard/.editorconfig:5; code-standards/typescript/.editorconfig:5 |
| `ws.typescript.max_line_length` | typescript | editorconfig | `[*.{js,jsx,mjs,cjs,ts,tsx,mts,cts,vue,css,scss,sass,less,styl,json,html}] max_line_length = 100` | nomnomzbot/dashboard/.editorconfig:8; nomercy-player-kmp/.editorconfig:12; code-standards/typescript/.editorconfig:8 |
| `ws.typescript.trim_trailing_whitespace` | typescript | editorconfig | `[*] trim_trailing_whitespace = true` | nomnomzbot/dashboard/.editorconfig:6; code-standards/typescript/.editorconfig:6 |

## Rules added by this repo

28 rules for the languages and gates the sources do not cover.
The source column says why each one exists.

| Id | Language | Enforced by | Setting | Source |
|---|---|---|---|---|
| `csharp.file-scoped-namespaces` | csharp | Roslyn IDE0161 | `dotnet_diagnostic.IDE0161.severity = error` | part of the Code Quality Bar bullet "Match the surrounding code" |
| `csharp.build-enforces-style` | csharp | dotnet build in lint.yml | `run: dotnet build $SOLUTION --no-incremental` | gate for the C# rules: EnforceCodeStyleInBuild makes the build report them |
| `csharp.format-gate` | csharp | dotnet format in lint.yml | `run: dotnet format whitespace $SOLUTION --verify-no-changes --no-restore` | gate for the C# rules: a file that needs a fix fails the run |
| `markdown.yaml-indent-4-spaces` | markdown | editorconfig | `[*.{yml,yaml,md}] indent_size = 4` | decided 2026-12-14: YAML allows no tabs and Markdown renders them as code blocks, so both use 4 spaces |
| `kotlin.indent-tab` | kotlin | editorconfig, read by ktlint | `[*.{kt,kts}] indent_style = tab` | decided 2026-12-14: tabs, display width 4, everywhere a format allows tabs |
| `kotlin.ktlint-official-style` | kotlin | ktlint | `[*.{kt,kts}] ktlint_code_style = ktlint_official` | new: the sources carry detekt only; ktlint adds layout |
| `kotlin.ktlint-max-line-length` | kotlin | ktlint | `[*.{kt,kts}] max_line_length = 120` | new: Kotlin lines run longer than the 100 columns of TypeScript |
| `kotlin.ktlint-trailing-commas` | kotlin | ktlint | `[*.{kt,kts}] ij_kotlin_allow_trailing_comma = true` | new: matches the trailing commas the TypeScript preset requires |
| `kotlin.ktlint-composable-names` | kotlin | ktlint | `[*.{kt,kts}] ktlint_function_naming_ignore_when_annotated_with = Composable` | mirrors the Composable exemption of detekt FunctionNaming (nomercy-player-kmp config/detekt/detekt.yml:146) |
| `kotlin.ktlint-gate` | kotlin | ktlint in lint.yml | `"$RUNNER_TEMP/ktlint" "**/*.kt" "**/*.kts" "!**/build/**"` | gate for the Kotlin layout rules |
| `kotlin.detekt-gate` | kotlin | detekt in lint.yml | `run: $DETEKT_COMMAND` | gate for kotlin/detekt.yml |
| `c.indent-tab` | c | editorconfig, read by clang-format and IDEs | `[*.{c,cc,cpp,cxx,h,hh,hpp,hxx}] indent_style = tab` | decided 2026-12-14: tabs, display width 4, everywhere a format allows tabs |
| `c.clang-format-tab` | c | clang-format | `UseTab: Always` | decided 2026-12-14: clang-format lays out C and C++ with tabs, display width 4 |
| `c.clang-format-column-limit` | c | clang-format | `ColumnLimit: 100` | new: the same 100 columns as TypeScript |
| `c.clang-tidy-checks` | c | clang-tidy | `bugprone-*,`<br>`WarningsAsErrors: '*'` | new: bug-prone and performance checks, warnings are errors |
| `c.clang-tidy-size-limits` | c | clang-tidy readability-function-size | `- key: readability-function-size.LineThreshold`<br>`- key: readability-function-size.ParameterThreshold`<br>`- key: readability-function-size.NestingThreshold` | mirrors detekt LongMethod 40, LongParameterList 5 and NestedBlockDepth 3 (nomercy-player-kmp config/detekt/detekt.yml:44-57) |
| `c.gate` | c | clang-format and clang-tidy in lint.yml | `run: git ls-files '*.c' '*.cc' '*.cpp' '*.cxx' '*.h' '*.hh' '*.hpp' '*.hxx' | xargs -r clang-format --dry-run --Werror` | gate for the C rules |
| `shell.indent-tab` | shell | editorconfig, read by shfmt | `[*.{sh,bash}] indent_style = tab` | decided 2026-12-14: tabs, display width 4, everywhere a format allows tabs |
| `shell.shellcheck` | shell | shellcheck | `shell=bash` | new: static checks for bash scripts |
| `shell.shellcheck-optional-checks` | shell | shellcheck | `enable=require-double-brackets` | new: the optional checks that catch unquoted and unassigned variables |
| `shell.shfmt` | shell | shfmt in lint.yml | `run: git ls-files '*.sh' '*.bash' | xargs -r shfmt -i 0 -d` | new: layout for bash scripts, read from .editorconfig |
| `typescript.lint-gate` | typescript | npm run lint and npm run typecheck in lint.yml | `npm) npm run lint ;;` | gate for the strict-typescript rules; the repo's own scripts run the package |
| `all.standards-drift-check` | all | scripts/check.mjs in lint.yml | `description: Fail when the repo drifts from the standard files (scripts/check.mjs).` | keeps every repo on the standard files unchanged |
| `php.pint-laravel-preset` | php | Laravel Pint | `"preset": "laravel",` | nomercy-tv/composer.json:60 (laravel/pint ^1.18); nomercy-tv/CLAUDE.md:16 (Laravel Pint for formatting); the repo has no pint.json, so the default laravel preset |
| `php.indent-tab` | php | editorconfig, read by IDEs (Pint cannot enforce tabs) | `[*] indent_style = tab` | decided 2026-12-14: tabs, display width 4; nomercy-tv/.editorconfig:6-7 had 4 spaces |
| `php.pint-indentation-off` | php | Laravel Pint | `"indentation_type": false` | decided 2026-12-14: the laravel preset's indentation_type forces 4 spaces, so it is off |
| `php.pint-gate` | php | pint --test in lint.yml | `"$RUNNER_TEMP/pint/vendor/bin/pint" --test --config pint.json` | gate for the PHP rules: a file Pint would change fails the run |
| `php.static-analysis` | php | not enforceable by a tool: no source sets a static-analysis level, so none is standardised here | - | nomercy-tv has no PHPStan, Larastan or Psalm config (composer.json:59-65 require-dev lists none; qodana.yaml uses profile qodana.starter) |
