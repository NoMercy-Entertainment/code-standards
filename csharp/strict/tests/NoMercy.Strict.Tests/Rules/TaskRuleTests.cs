using NoMercy.Analyzers.Rules;
using Xunit;

namespace NoMercy.Tests.Analyzers.Rules;

/// <summary>NMS104 no blocking wait, NMS105 no async void, NMS107 no Thread.Sleep, NMS109 no dropped Task.Run.</summary>
public sealed class TaskRuleTests
{
    [Fact]
    public Task Result_Wait_and_GetResult_on_a_task_are_reported() =>
        RuleCheck.Run<NoBlockingWaitRule>(
            """
            using System.Threading.Tasks;

            public static class Sample
            {
                public static int Run(Task<int> work, Task other, ValueTask<int> light)
                {
                    other.{|NMS104:Wait|}();
                    int one = work.{|NMS104:Result|};
                    int two = work.GetAwaiter().{|NMS104:GetResult|}();
                    return one + two + light.{|NMS104:Result|};
                }
            }
            """
        );

    [Fact]
    public Task An_awaited_task_and_a_Result_of_another_type_are_fine() =>
        RuleCheck.Run<NoBlockingWaitRule>(
            """
            using System.Threading.Tasks;

            public sealed class Answer { public int Result { get; set; } }

            public static class Sample
            {
                public static async Task<int> Run(Task<int> work, Answer answer) => await work + answer.Result;
            }
            """
        );

    [Fact]
    public Task Async_void_on_a_method_and_a_local_function_is_reported() =>
        RuleCheck.Run<NoAsyncVoidRule>(
            """
            using System.Threading.Tasks;

            public static class Sample
            {
                public static async {|NMS105:void|} Run()
                {
                    async {|NMS105:void|} Inner() => await Task.Yield();
                    Inner();
                    await Task.Yield();
                }
            }
            """
        );

    [Fact]
    public Task An_async_task_and_a_plain_void_are_fine() =>
        RuleCheck.Run<NoAsyncVoidRule>(
            """
            using System.Threading.Tasks;

            public static class Sample
            {
                public static async Task Run() => await Task.Yield();

                public static void Plain() { }
            }
            """
        );

    [Fact]
    public Task Thread_Sleep_is_reported_and_Task_Delay_is_fine() =>
        RuleCheck.Run<NoThreadSleepRule>(
            """
            using System.Threading;
            using System.Threading.Tasks;

            public static class Sample
            {
                public static async Task Run(CancellationToken stop)
                {
                    {|NMS107:Thread.Sleep(100)|};
                    await Task.Delay(100, stop);
                }
            }
            """
        );

    [Fact]
    public Task A_Task_Run_nobody_holds_is_reported() =>
        RuleCheck.Run<NoFireAndForgetRule>(
            """
            using System.Threading.Tasks;

            public static class Sample
            {
                public static void Run()
                {
                    {|NMS109:Task.Run(() => { })|};
                    _ = {|NMS109:Task.Run(() => { })|};
                }
            }
            """
        );

    [Fact]
    public Task A_Task_Run_that_is_awaited_or_kept_is_fine() =>
        RuleCheck.Run<NoFireAndForgetRule>(
            """
            using System.Threading.Tasks;

            public static class Sample
            {
                public static async Task Run()
                {
                    Task kept = Task.Run(() => { });
                    await Task.Run(() => { });
                    await kept;
                }
            }
            """
        );
}
