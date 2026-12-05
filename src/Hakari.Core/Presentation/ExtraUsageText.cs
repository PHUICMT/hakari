using System.Globalization;
using Hakari.Core.Currency;
using Hakari.Core.Limits;

namespace Hakari.Core.Presentation;

/// <summary>Paid credits used against the monthly cap: "S$20.53 / S$60.00".</summary>
public static class ExtraUsageText
{
    private const string FullSeparator = " / ";
    private const string CompactSeparator = "/";
    private const string WholeUnits = "N0";
    private static readonly CultureInfo Culture = CultureInfo.InvariantCulture;

    /// <summary>Both amounts as the flyout writes them: "S$20.53 / S$60.00".</summary>
    public static string Full(ExtraUsage extra) =>
        MoneyText.Format(extra.Used, extra.Currency)
        + FullSeparator
        + MoneyText.Format(extra.MonthlyLimit, extra.Currency);

    /// <summary>For tight space: "S$20.53/S$60", the cap without cents when it has none.</summary>
    public static string Compact(ExtraUsage extra) =>
        MoneyText.Format(extra.Used, extra.Currency)
        + CompactSeparator
        + CapText(extra.MonthlyLimit, extra.Currency);

    private static string CapText(decimal cap, string currency) =>
        cap == decimal.Truncate(cap)
            ? CurrencySymbols.PrefixFor(currency) + cap.ToString(WholeUnits, Culture)
            : MoneyText.Format(cap, currency);
}
