"use client";

import { useRef } from "react";
import { useAgentWelcomeHeroPointer } from "./agent-welcome-hero-pointer.js";

export type AgentWelcomeHeroLayout = "default" | "full-bleed" | "wide-grid";

export interface AgentWelcomeHeroProps {
	interactive?: boolean;
	layout?: AgentWelcomeHeroLayout;
	variant?: "full" | "grid-only" | "bot-only";
}

/** Hopline hexagon-and-H mark and grid backdrop used on agent welcome surfaces. */
export function AgentWelcomeHero({
	interactive,
	layout = "default",
	variant = "full",
}: AgentWelcomeHeroProps) {
	const heroRef = useRef<HTMLDivElement>(null);
	const showsGrid = variant !== "bot-only";
	const showsMark = variant !== "grid-only";
	const tracksPointer = interactive ?? showsMark;
	useAgentWelcomeHeroPointer(heroRef, tracksPointer);

	return (
		<div
			aria-hidden="true"
			className="hopline-ui-agent-welcome-hero"
			data-welcome-hero
			data-welcome-hero-interactive={tracksPointer}
			data-welcome-hero-layout={layout}
			data-welcome-hero-variant={variant}
			ref={heroRef}
		>
			{showsGrid ? (
				<div
					className="hopline-ui-agent-welcome-hero__grid"
					data-welcome-hero-layer="grid"
				/>
			) : null}
			{showsMark ? (
				<svg
					aria-hidden="true"
					className="hopline-ui-agent-welcome-hero__mark"
					data-welcome-hero-layer="mark"
					viewBox="0 0 120 120"
				>
					<title>Hopline</title>
					<polygon
						className="hopline-ui-agent-welcome-hero__mark-hex"
						points="60,6 106,33 106,87 60,114 14,87 14,33"
					/>
					<path
						className="hopline-ui-agent-welcome-hero__mark-h"
						d="M44 42v36M76 42v36M44 60h32"
					/>
				</svg>
			) : null}
		</div>
	);
}
