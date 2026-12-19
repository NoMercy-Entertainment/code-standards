# NoMercy.Strict

The NoMercy strict C# rules as one import.
A project that references this package gets the house analyzers and the build settings that go with them.

## Use

```xml
<PackageReference Include="NoMercy.Strict" Version="0.1.0" PrivateAssets="all" />
```

The package adds nothing to the output of your project. It works only in the build.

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
| [NMS101](docs/rules/NMS101.md) | Name the type; no `var`. |
| [NT0001](docs/rules/NT0001.md) | Use a switch expression; no ternary. An error everywhere, with a code fix. |
| [NMS103](docs/rules/NMS103.md) | No `dynamic`. |
| [NMS104](docs/rules/NMS104.md) | Await a task; no `.Result`, `.Wait()` or `GetResult()`. |
| [NMS105](docs/rules/NMS105.md) | No `async void`. |
| [NMS106](docs/rules/NMS106.md) | A catch handles the error; no empty or log-only catch. |
| [NMS107](docs/rules/NMS107.md) | No `Thread.Sleep`. |
| [NMS108](docs/rules/NMS108.md) | A regex has a match timeout. |
| [NMS109](docs/rules/NMS109.md) | Keep the task of `Task.Run`. |
| [NMS110](docs/rules/NMS110.md) | A union stays off the wire and out of the database. |
| [NMS111](docs/rules/NMS111.md) | A union always has a value; no `default`. |
| [NMS112](docs/rules/NMS112.md) | A switch over a union names every case; no catch-all. |

A rule that is wrong is fixed here. A project does not switch a rule off.

## Old code: count it, then bring the count down

New code has zero findings: a finding stops the build.
A repo with code from before these rules sets one property in its `Directory.Build.props`:

```xml
<NoMercyStrictCounted>true</NoMercyStrictCounted>
```

The rules NMS101 to NMS109 are then warnings in that repo. The count tool reads them:

```bash
node tools/strict-count.mjs --project App.sln                       # every finding
node tools/strict-count.mjs --project App.sln --files changed.txt   # only the files in the list
node tools/strict-count.mjs --project App.sln --branch origin/main  # only the .cs files changed since the ref
node tools/strict-count.mjs --log build.log --max 120               # a build log that exists; exit 1 above 120
```

It prints the count per rule and the total. A gate holds the total with `--max`; the number only goes down.

## Work on it

```bash
dotnet test tests/NoMercy.Strict.Tests
dotnet pack src/NoMercy.Strict -c Release -o out
```

Each rule has a test in `tests/NoMercy.Strict.Tests`.
