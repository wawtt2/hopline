import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
	AgentContextUsage,
	type AgentContextUsageData,
} from "../components/agent-context-usage.js";

const usage: AgentContextUsageData = {
	tokensIn: 1_000,
	tokensOut: 500,
	cacheReadTokens: 250,
	contextWindow: 2_000,
};

function render(
	data = usage,
	costLabel?: ReactNode,
	labels?: Parameters<typeof AgentContextUsage>[0]["labels"],
) {
	return renderToStaticMarkup(
		<AgentContextUsage costLabel={costLabel} labels={labels} usage={data}>
			{({ triggerLabel, hoverLabel, ring, details }) => (
				<>
					<button aria-label={triggerLabel} title={hoverLabel} type="button">
						{ring}
					</button>
					{details}
				</>
			)}
		</AgentContextUsage>,
	);
}

describe("AgentContextUsage", () => {
	it("does not mount host controls when the context window is unknown", () => {
		for (const data of [
			{ ...usage, contextWindow: undefined },
			{ ...usage, contextWindow: 0 },
		]) {
			const children = vi.fn(() => <button type="button">Usage</button>);
			expect(
				renderToStaticMarkup(
					<AgentContextUsage usage={data}>{children}</AgentContextUsage>,
				),
			).toBe("");
			expect(children).not.toHaveBeenCalled();
		}
	});

	it("renders an empty ring before the first request so the capacity stays visible", () => {
		const markup = render({ ...usage, tokensIn: 0, tokensOut: 0 });
		expect(markup).toContain(
			'aria-label="Context window: 0 of 2,000 tokens used (0%)"',
		);
		expect(markup).toContain('title="Context window: 0 / 2k (0%)"');
		// Circumference of the doubled ring: 2 * π * 17.
		expect(markup).toContain('stroke-dashoffset="106.81415022205297"');
		expect(markup).toContain('viewBox="0 0 44 44"');
	});

	it.each([
		[499, "stroke-hopline-ui-primary"],
		[500, "stroke-hopline-ui-warning-text"],
		[750, "stroke-hopline-ui-error-text"],
	])("preserves the desktop warning thresholds at %i tokens", (tokensIn, tone) => {
		expect(
			render({ ...usage, tokensIn, tokensOut: 0, contextWindow: 1_000 }),
		).toContain(`class="${tone}"`);
	});

	it("uses input tokens only for the ring, with cost provided by the host", () => {
		// Output tokens belong to the next request, not the one being
		// measured; counting them made the ring disagree with the
		// input-keyed auto-compaction trigger.
		const markup = render(usage, "$0.014");
		expect(markup).toContain(
			'aria-label="Context window: 1,000 of 2,000 tokens used (50%)"',
		);
		expect(markup).toContain("1k / 2k (50%)");
		expect(markup).toContain('title="Context window: 1k / 2k (50%)"');
		expect(markup).toContain("$0.014");
		expect(markup).toContain(
			'data-token-kind="uncached-input" style="width:37.5%"',
		);
		expect(markup).toContain("width:12.5%");
		expect(markup).toContain("width:25%");
	});

	it.each([
		[undefined, false],
		[null, false],
		["", false],
		[false, false],
		[Number.NaN, false],
		[0, true],
		["$0.014", true],
	] as const)("preserves cost-row visibility for %p", (costLabel, visible) => {
		const markup = render(usage, costLabel);
		if (visible) {
			expect(markup).toContain(">Cost<");
		} else {
			expect(markup).not.toContain(">Cost<");
		}
		if (costLabel === 0) {
			expect(markup).toMatch(/>Cost<\/span><span[^>]*>0<\/span>/);
		}
	});

	it("caps the ring and scales segments when a model has a smaller context window", () => {
		const markup = render({
			...usage,
			contextWindow: 750,
			cacheReadTokens: 2_000,
		});
		expect(markup).toContain("tokens used (100%)");
		expect(markup).toContain('stroke-dashoffset="0"');
		expect(markup).toContain(
			'data-token-kind="uncached-input" style="width:0%"',
		);
		// Display the reported cache value, but never draw it beyond input usage.
		expect(markup).toContain(">2,000</span>");
		// Input-only total (1,000) against a 750 window: segments scale by
		// 750/1,000, so the clamped cache segment fills the bar and the
		// output segment takes half.
		expect(markup).toContain("width:100%");
		expect(markup).toContain("width:50%");
	});

	it("uses host-supplied localized labels", () => {
		const markup = render(usage, "$0.014", {
			contextWindow: "上下文窗口",
			inputTokens: "输入 Token",
			outputTokens: "输出 Token",
			cachedTokens: "缓存 Token",
			cost: "费用",
			triggerLabel: (used, window, percent) =>
				`上下文窗口：已使用 ${used} / ${window} Token（${percent}%）`,
			hoverLabel: (used, window, percent) =>
				`上下文窗口：${used} / ${window}（${percent}%）`,
		});
		expect(markup).toContain(
			'aria-label="上下文窗口：已使用 1,000 / 2,000 Token（50%）"',
		);
		expect(markup).toContain('title="上下文窗口：1k / 2k（50%）"');
		expect(markup).toContain(">上下文窗口<");
		expect(markup).toContain(">输入 Token<");
		expect(markup).toContain(">输出 Token<");
		expect(markup).toContain(">缓存 Token<");
		expect(markup).toContain(">费用<");
	});

	it("ignores output-only usage for the ring and keeps the million-token label", () => {
		expect(render({ ...usage, tokensIn: 0, tokensOut: 500 })).toContain(
			"0 of 2,000 tokens used (0%)",
		);
		expect(render({ ...usage, contextWindow: 1_000_000 })).toContain(
			"1k / 1.0M (0%)",
		);
	});
});
