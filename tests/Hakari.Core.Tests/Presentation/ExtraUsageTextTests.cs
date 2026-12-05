using Hakari.Core.Limits;
using Hakari.Core.Presentation;

namespace Hakari.Core.Tests.Presentation;

public sealed class ExtraUsageTextTests
{
    [Fact]
    public void Full_text_shows_both_amounts_as_the_flyout_does()
    {
        var extra = new ExtraUsage(true, 20.53m, 60m, "SGD");

        Assert.Equal("S$20.53 / S$60.00", ExtraUsageText.Full(extra));
    }

    [Fact]
    public void Compact_text_drops_the_spaces_and_the_cents_of_a_whole_cap()
    {
        var extra = new ExtraUsage(true, 20.53m, 60m, "SGD");

        Assert.Equal("S$20.53/S$60", ExtraUsageText.Compact(extra));
    }

    [Fact]
    public void Compact_text_keeps_the_cents_of_a_cap_that_has_them()
    {
        var extra = new ExtraUsage(true, 5m, 49.50m, "USD");

        Assert.Equal("$5.00/$49.50", ExtraUsageText.Compact(extra));
    }

    [Theory]
    [InlineData(true, 60, true)]
    [InlineData(true, 0, false)]
    [InlineData(false, 60, false)]
    public void Only_an_enabled_account_with_a_cap_has_a_monthly_limit(
        bool isEnabled,
        int monthlyLimit,
        bool expected)
    {
        var extra = new ExtraUsage(isEnabled, 0m, monthlyLimit, "USD");

        Assert.Equal(expected, extra.HasMonthlyLimit);
    }
}
