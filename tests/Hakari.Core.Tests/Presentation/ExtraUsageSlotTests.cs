using Hakari.Core.Accounts;
using Hakari.Core.Limits;
using Hakari.Core.Presentation.Widget;

namespace Hakari.Core.Tests.Presentation;

public sealed class ExtraUsageSlotTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 5, 12, 0, 0, TimeSpan.Zero);
    private static readonly ExtraUsage SomeUsed = new(true, 20.53m, 60m, "SGD");

    [Fact]
    public void A_text_slot_shows_the_credits_used_of_the_cap()
    {
        var layout = Layout(WidgetTemplate.SingleLine, new WidgetSlot(WidgetItem.ExtraUsage));

        var widget = WidgetComposer.Compose(layout, Facts(Account(SomeUsed)), Now);

        Assert.Equal("Extra S$20.53 / S$60.00", widget.Top.Text);
        Assert.Equal(LineTone.Normal, widget.Top.Tone);
    }

    [Fact]
    public void A_column_shows_the_compact_amounts_over_a_short_label()
    {
        var cell = SlotCells.Of(
            WidgetItem.ExtraUsage, Facts(Account(SomeUsed)), Now, ToneRules.Default);

        Assert.Equal("S$20.53/S$60", cell.Value);
        Assert.Equal("Extra", cell.Label);
        Assert.Equal(0.342, cell.Fraction!.Value, precision: 3);
    }

    [Fact]
    public void A_ring_slot_fills_by_the_share_of_the_cap_used()
    {
        var layout = Layout(
            WidgetTemplate.RingText,
            new WidgetSlot(WidgetItem.ExtraUsage, WidgetSlotStyle.Ring));

        var widget = WidgetComposer.Compose(layout, Facts(Account(SomeUsed)), Now);

        Assert.Equal(0.342, widget.Ring!.Fraction, precision: 3);
    }

    [Fact]
    public void A_bar_fills_by_the_share_of_the_cap_used_and_stops_at_full()
    {
        var layout = Layout(
            WidgetTemplate.Bars,
            new WidgetSlot(WidgetItem.ExtraUsage),
            new WidgetSlot(WidgetItem.ExtraUsage));
        var overCap = new ExtraUsage(true, 75m, 60m, "USD");

        var widget = WidgetComposer.Compose(layout, Facts(Account(overCap)), Now);

        Assert.Equal(1.0, widget.TopBar!.Fraction);
        Assert.Equal(LineTone.Critical, widget.TopBar.Tone);
    }

    [Theory]
    [InlineData(30, LineTone.Normal)]
    [InlineData(48, LineTone.Warning)]
    [InlineData(57, LineTone.Critical)]
    public void Colors_follow_the_same_thresholds_as_the_limits(int used, LineTone expected)
    {
        var extra = new ExtraUsage(true, used, 60m, "USD");

        var cell = SlotCells.Of(
            WidgetItem.ExtraUsage, Facts(Account(extra)), Now, new ToneRules(80, 95));

        Assert.Equal(expected, cell.Tone);
    }

    [Fact]
    public void Without_extra_usage_the_line_drops_out_instead_of_showing_zero()
    {
        var layout = Layout(
            WidgetTemplate.SingleLine,
            new WidgetSlot(WidgetItem.CostToday),
            new WidgetSlot(WidgetItem.ExtraUsage));

        var widget = WidgetComposer.Compose(layout, Facts(Account(null)), Now);

        Assert.Equal("$12.50 today", widget.Top.Text);
    }

    [Fact]
    public void Without_a_cap_there_is_no_ring_and_no_bar()
    {
        var noCap = new ExtraUsage(true, 3m, 0m, "USD");
        var ringLayout = Layout(
            WidgetTemplate.RingText,
            new WidgetSlot(WidgetItem.ExtraUsage, WidgetSlotStyle.Ring));
        var barLayout = Layout(WidgetTemplate.Bars, new WidgetSlot(WidgetItem.ExtraUsage));

        var ring = WidgetComposer.Compose(ringLayout, Facts(Account(noCap)), Now).Ring;
        var bar = WidgetComposer.Compose(barLayout, Facts(Account(noCap)), Now).TopBar;

        Assert.Null(ring);
        Assert.Null(bar);
    }

    [Fact]
    public void Without_extra_usage_a_column_says_so_in_muted_text()
    {
        var turnedOff = new ExtraUsage(false, 0m, 60m, "USD");

        var cell = SlotCells.Of(
            WidgetItem.ExtraUsage, Facts(Account(turnedOff)), Now, ToneRules.Default);

        Assert.Equal("—", cell.Value);
        Assert.Equal("No extra usage", cell.Label);
        Assert.Equal(LineTone.Muted, cell.Tone);
        Assert.Null(cell.Fraction);
    }

    private static WidgetLayout Layout(WidgetTemplate template, params WidgetSlot[] slots) =>
        new() { Template = template, Slots = slots };

    private static WidgetFacts Facts(params WidgetAccount[] accounts) =>
        new(12.5m, 400m, 3m, "USD", accounts);

    private static WidgetAccount Account(ExtraUsage? extra)
    {
        var info = new AccountInfo("work", "work@example.com", null, null, SubscriptionPlan.Pro);
        var snapshot = new LimitSnapshot(
            [
                new UsageLimit("weekly_all", "weekly", 40, "normal",
                    Now.AddDays(2), null, IsActive: true),
            ],
            extra,
            Now,
            LimitFreshness.Live);
        return new WidgetAccount("work", info, snapshot);
    }
}
