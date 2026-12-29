# NoMercy.Strict

The NoMercy strict C# rules as one package: our own analyzers, and the build settings that go with them.

[The whole C# standard](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/README.md) · [All languages](https://github.com/NoMercy-Entertainment/code-standards)

## Set up

```xml
<PackageReference Include="NoMercy.Strict" Version="0.1.1" PrivateAssets="all" />
```

The package works only in the build. It adds nothing to the output of your project.

## What it sets

| Setting | Value |
|---|---|
| `Nullable` | `enable` |
| `TreatWarningsAsErrors` | `true` |
| `AnalysisLevel` | `latest` |
| `EnforceCodeStyleInBuild` | `true` |

## Rules

| Id | Rule |
|---|---|
| NA0001 | Use named arguments on a call with more than three arguments, and on a bare `true`, `false` or `null`. |
| CB001 | A callback parameter has a full name, not one letter. |
| NMS001 | Use `IStorage.CombinePath` for a storage path, not `System.IO.Path.Combine`. |
| NMS002 | Do not take a storage path apart with `System.IO.Path` methods. |
| NMS003 | A hosted service filter that leaves out a cancellation checks the cancellation token. |
| [NMS101](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS101.md) | Name the type; no `var`. |
| [NT0001](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NT0001.md) | Use a switch expression; no ternary. An error everywhere, with a code fix. |
| [NMS103](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS103.md) | No `dynamic`. |
| [NMS104](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS104.md) | Await a task; no `.Result`, `.Wait()` or `GetResult()`. |
| [NMS105](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS105.md) | No `async void`. |
| [NMS106](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS106.md) | A catch handles the error; no empty or log-only catch. |
| [NMS107](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS107.md) | No `Thread.Sleep`. |
| [NMS108](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS108.md) | A regex has a match timeout. |
| [NMS109](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS109.md) | Keep the task of `Task.Run`. |
| [NMS110](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS110.md) | A union stays off the wire and out of the database. |
| [NMS111](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS111.md) | A union always has a value; no `default`. |
| [NMS112](https://github.com/NoMercy-Entertainment/code-standards/blob/master/csharp/strict/docs/rules/NMS112.md) | A switch over a union names every case; no catch-all. |

A rule that is wrong is fixed here. A project does not switch a rule off.

## Check

`dotnet build` is the check. A finding stops the build.

### Old code: count it, then bring the count down

A repo with code from before these rules sets one property in its `Directory.Build.props`:

```xml
<NoMercyStrictCounted>true</NoMercyStrictCounted>
```

The rules NMS101 to NMS109 are then warnings in that repo. The count tool reads them.
It is a .NET tool: the .NET SDK is all you need.

```bash
dotnet new tool-manifest                    # once per repo
dotnet tool install NoMercy.Strict.Count
```

```bash
dotnet strict-count --project App.sln                       # every finding
dotnet strict-count --project App.sln --files changed.txt   # only the files in the list
dotnet strict-count --project App.sln --branch origin/main  # only the .cs files changed since the ref
dotnet strict-count --log build.log --max 120               # a build log that exists; exit 1 above 120
```

Every flag takes a value. `--project` builds the project itself; `--log` reads a build log that exists and wins over `--project`.
`--files` wins over `--branch`.
It prints the count per rule and the total. A gate holds the total with `--max`; the number only goes down.
Exit codes: 0 ok, 1 above `--max` or an unreadable input, 2 neither `--project` nor `--log`.

## Work on it

In [`csharp/strict` of code-standards](https://github.com/NoMercy-Entertainment/code-standards/tree/master/csharp/strict):

```bash
dotnet test tests/NoMercy.Strict.Tests
dotnet test tests/NoMercy.Strict.Count.Tests
dotnet pack src/NoMercy.Strict -c Release -o out
dotnet pack src/NoMercy.Strict.Count -c Release -o out
```

Each rule has a test in `tests/NoMercy.Strict.Tests`. The count tool has its tests in `tests/NoMercy.Strict.Count.Tests`.

## License

Apache-2.0
