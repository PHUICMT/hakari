using Hakari.Core.Limits;
using Hakari.Core.Localization;

namespace Hakari.Core.Presentation;

/// <summary>One limit in a few characters, for the taskbar.</summary>
public static class LimitText
{
    private const string ResetSymbol = "↺";
    private const string Separator = " · ";

    /// <summary>
    /// "5h 67% · ↺ 1:48", or "5h full · ↺ 1:48" once it is full. The taskbar always shows
    /// the reset; when the pace fills it first is told by the tone and the tooltip.
    /// </summary>
    /// <param name="percentText">The share used as written, such as "93.4%".</param>
    public static string Compact(
        UsageLimit limit,
        DateTimeOffset now,
        string? percentText = null)
    {
        var percent = percentText ?? $"{limit.Percent}%";
        var name = LimitNames.Short(limit);
        var reset = limit.ResetsAt is { } resetsAt
            ? $"{Separator}{ResetSymbol} {ResetText.Short(resetsAt, now)}"
            : string.Empty;

        if (limit.Percent >= LimitForecaster.FullPercent)
        {
            return Texts.Format("limit.full", name) + reset;
        }

        return $"{name} {percent}{reset}";
    }
}
