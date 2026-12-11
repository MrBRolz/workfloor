import { text, list } from "./core.js";
export function chooseAgent(agents, officeAgent, preference) {
	return (
		[preference, officeAgent, "community/pollinations-ai/floret"].find((id) =>
			agents.some((a) => a.id === id),
		) ||
		agents[0]?.id ||
		""
	);
}
export function shiftReport(raw) {
	// Public agents can add tool activity and prose around their finished JSON.
	const fenced =
		typeof raw === "string"
			? [...raw.matchAll(/```json\s*([\s\S]*?)```/gi)].at(-1)?.[1]
			: undefined;
	const v =
		typeof raw === "string"
			? JSON.parse(
					(fenced ?? raw)
						.trim()
						.replace(/^```(?:json)?\s*/i, "")
						.replace(/\s*```$/, ""),
				)
			: raw;
	if (!v || typeof v !== "object" || !text(v.deliverable).trim())
		throw new Error("The agent returned no finished deliverable.");
	return {
		title: text(v.title, 160) || "Shift report",
		summary: text(v.summary, 1200),
		deliverable: text(v.deliverable, 16000),
		uncertainties: list(v.uncertainties, 5),
		decisions: list(v.decisions, 4),
	};
}
export function companyDraft(name, description, icon, color, id) {
	if (!name.trim() || !description.trim())
		throw new Error("Give the office a name and a clear purpose.");
	return {
		id,
		name: name.trim().slice(0, 60),
		description: description.trim().slice(0, 300),
		icon: icon.slice(0, 8) || "◒",
		color: /^#[0-9a-f]{6}$/i.test(color) ? color : "#387da8",
		task: "",
	};
}
export function agentList(data) {
	return data.filter(
		(a) =>
			a &&
			typeof a.id === "string" &&
			a.agent === true &&
			!a.paid_only &&
			a.supported_endpoints?.includes("/v1/chat/completions"),
	);
}
