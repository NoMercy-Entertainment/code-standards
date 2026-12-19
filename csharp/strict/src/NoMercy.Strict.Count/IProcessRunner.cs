namespace NoMercy.Strict.Count;

internal interface IProcessRunner
{
	ProcessOutput Run(string fileName, IReadOnlyList<string> arguments);
}
