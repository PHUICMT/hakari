using Hakari.Core.Limits;
using Hakari.Core.Localization;

namespace Hakari.Core.Presentation.Widget;

/// <summary>
/// The first account's paid credits against their monthly cap, drawn like a limit. An
/// account without extra usage (off, or no cap) shows nothing rather than a meaningless 0%:
/// its line drops out, it draws no ring or bar, and a column says it has none.
/// </summary>
internal static class ExtraUsageSlot
{
    private const double PercentScale = 100.0;
    private const string LastKnownPrefix = "≈ ";

    /// <summary>"Extra S$20.53 / S$60.00", with the account's name when there are two.</summary>
    public static ComposedLine Line(bool labelled, WidgetFacts facts, ToneRules rules)
    {
        if (facts.Accounts.FirstOrDefault() is not { } account)
        {
            return new ComposedLine(Texts.Get("widget.noLimits"), LineTone.Muted);
        }

        if (ExtraOf(account) is not { } extra)
        {
            return new ComposedLine(string.Empty);
        }

        var prefix = account.Snapshot.Freshness == LimitFreshness.LastKnown
            ? LastKnownPrefix
            : string.Empty;
        var label = labelled
            ? $"{AccountLabels.Short(account.Account, facts.NicknameOf(account.AccountId))} "
            : string.Empty;
        var amounts = Texts.Format("widget.extraUsage", ExtraUsageText.Full(extra));
        return new ComposedLine($"{prefix}{label}{amounts}", ToneOf(account, extra, rules));
    }

    /// <summary>"S$20.53/S$60" over "Extra", for columns and the one-number layout.</summary>
    public static SlotCell Cell(WidgetFacts facts, ToneRules rules)
    {
        if (facts.Accounts.FirstOrDefault() is not { } account)
        {
            return new SlotCell(
                WidgetFormat.Missing, Texts.Get("widget.noLimits"), LineTone.Muted);
        }

        if (ExtraOf(account) is not { } extra)
        {
            return new SlotCell(
                WidgetFormat.Missing, Texts.Get("widget.noExtraUsage"), LineTone.Muted);
        }

        return new SlotCell(
            ExtraUsageText.Compact(extra),
            Texts.Get("widget.label.extraUsage"),
            ToneOf(account, extra, rules),
            FractionOf(extra));
    }

    public static ComposedRing? Ring(WidgetFacts facts, ToneRules rules) =>
        facts.Accounts.FirstOrDefault() is { } account && ExtraOf(account) is { } extra
            ? new ComposedRing(FractionOf(extra), ToneOf(account, extra, rules))
            : null;

    public static double PercentOf(ExtraUsage extra) => extra.Utilization * PercentScale;

    public static double FractionOf(ExtraUsage extra) => Math.Clamp(extra.Utilization, 0, 1);

    private static ExtraUsage? ExtraOf(WidgetAccount account) =>
        account.Snapshot.ExtraUsage is { HasMonthlyLimit: true } extra ? extra : null;

    private static LineTone ToneOf(WidgetAccount account, ExtraUsage extra, ToneRules rules) =>
        rules.Of(PercentOf(extra), account.Snapshot.Freshness);
}
