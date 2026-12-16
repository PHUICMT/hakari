using Hakari.Taskbar.Interop;
using Hakari.Taskbar.Placement;

namespace Hakari.Taskbar.Tests;

public sealed class WidgetWindowTests
{
    private const string SystemWindowClass = "STATIC";

    [Fact]
    public void NoWidgetIsMadeWhenTheTaskbarDoesNotTakeIt()
    {
        var goneTaskbar = CreateStandInTaskbar();
        User32.DestroyWindow(goneTaskbar);

        var widget = WidgetWindow.TryCreate(
            TaskbarTarget.Primary,
            goneTaskbar,
            AttachMode.ChildOfTaskbar);

        Assert.Null(widget);
    }

    [Fact]
    public void AWidgetThatLeftItsTaskbarIsNotAlive()
    {
        var taskbar = CreateStandInTaskbar();
        using var widget = WidgetWindow.TryCreate(
            TaskbarTarget.Primary,
            taskbar,
            AttachMode.ChildOfTaskbar);

        Assert.NotNull(widget);
        Assert.True(widget.IsAlive);

        User32.SetParent(widget.Handle, IntPtr.Zero);

        Assert.False(widget.IsAlive);
        User32.DestroyWindow(taskbar);
    }

    private static IntPtr CreateStandInTaskbar() => User32.CreateWindowEx(
        ExtendedWindowStyles.ToolWindow,
        SystemWindowClass,
        string.Empty,
        WindowStyles.Popup,
        0,
        0,
        0,
        0,
        IntPtr.Zero,
        IntPtr.Zero,
        Kernel32.GetModuleHandle(null),
        IntPtr.Zero);
}
