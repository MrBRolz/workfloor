import { catalog, chat, download, store, restore, showError } from "./core.js";
import { companies } from "./companies.js";
import { shiftReport, companyDraft, agentList, chooseAgent } from "./model.js";
const $ = (id) => document.getElementById(id),
	connect = document.querySelector("polli-connect");
let extra = restore("workfloor-offices", []),
	jobs = restore("workfloor-jobs", []),
	preferences = restore("workfloor-agents", {});
if (!Array.isArray(extra)) extra = [];
if (!Array.isArray(jobs)) jobs = [];
for (const job of jobs) {
	if (job?.title !== "Agent draft" || typeof job.deliverable !== "string")
		continue;
	try {
		Object.assign(job, shiftReport(job.deliverable));
	} catch {
		/* Keep plain-text drafts readable. */
	}
}
if (!preferences || typeof preferences !== "object") preferences = {};
let offices = [...companies, ...extra],
	selected = offices[0],
	agents = [],
	current = null,
	controller = null,
	catalogRequest = 0;
function persist() {
	store("workfloor-jobs", jobs.slice(0, 50));
}
function drawTower() {
	$("building").replaceChildren();
	$("floor-list").replaceChildren();
	const height = Math.min(67, 280 / offices.length);
	offices.forEach((company, i) => {
		const floor = document.createElement("button");
		floor.className = `floor${company.id === selected.id ? " selected" : ""}`;
		floor.style.setProperty("--office-color", company.color);
		floor.style.height = `${height}px`;
		floor.setAttribute("aria-label", `Visit floor ${i + 1}, ${company.name}`);
		const number = document.createElement("span");
		number.textContent = i + 1;
		const icon = document.createElement("span");
		icon.className = "symbol";
		icon.textContent = company.icon;
		floor.append(number, icon);
		floor.onclick = () => visit(company.id);
		$("building").append(floor);
		const b = document.createElement("button");
		b.className = company.id === selected.id ? "active" : "";
		b.textContent = `${i + 1}. ${company.name}`;
		const count = document.createElement("small");
		count.textContent = `${jobs.filter((j) => j.companyId === company.id).length} shifts`;
		b.append(count);
		b.onclick = () => visit(company.id);
		$("floor-list").append(b);
	});
}
function visit(id) {
	if (controller) return;
	selected = offices.find((c) => c.id === id) || offices[0];
	$("floor-label").textContent = `Floor ${offices.indexOf(selected) + 1}`;
	$("company-name").textContent = selected.name;
	$("company-description").textContent = selected.description;
	$("company-icon").textContent = selected.icon;
	$("task").value = selected.task;
	$("status").textContent = "";
	current = jobs.find((j) => j.companyId === selected.id) || null;
	drawTower();
	populateAgents();
	renderJob();
	history();
}
function populateAgents() {
	const select = $("agent");
	select.replaceChildren();
	if (!agents.length) {
		const o = document.createElement("option");
		o.textContent = "No live agents loaded";
		o.value = "";
		select.append(o);
		$("run").disabled = true;
		return;
	}
	for (const agent of agents) {
		const option = document.createElement("option");
		option.value = agent.id;
		option.textContent = agent.name || agent.id;
		select.append(option);
	}
	select.value = chooseAgent(
		agents,
		selected.agentId,
		preferences[selected.id],
	);
	$("run").disabled = false;
	agentInfo();
}
function agentInfo() {
	const a = agents.find((a) => a.id === $("agent").value);
	$("agent-info").textContent = a
		? `${a.id}${a.base_model ? ` · Base model: ${a.base_model}` : ""}. Token and enabled tool charges come from this agent’s live rates.`
		: "";
}
$("agent").onchange = () => {
	preferences[selected.id] = $("agent").value;
	try {
		store("workfloor-agents", preferences);
	} catch {}
	agentInfo();
};
async function loadAgents() {
	const requestId = ++catalogRequest;
	$("reload-agents").disabled = true;
	try {
		const available = agentList(
			await catalog("?agent=true&limit=100", connect.apiKey),
		);
		if (requestId !== catalogRequest) return;
		agents = available;
		populateAgents();
		if (!agents.length)
			throw new Error(
				"No Quest-enabled chat agents were returned. Refresh the live list later.",
			);
	} catch (e) {
		if (requestId === catalogRequest) showError($("status"), e);
	} finally {
		if (requestId === catalogRequest) $("reload-agents").disabled = false;
	}
}
$("reload-agents").onclick = loadAgents;
connect.addEventListener("change", loadAgents);
$("turn").onclick = () => $("building").classList.toggle("turned");
async function run(revision = false) {
	if (controller) return;
	const task = $("task").value.trim(),
		model = $("agent").value;
	if (!task) {
		$("status").textContent = "Give this floor a concrete brief first.";
		return;
	}
	if (!model) {
		$("status").textContent = "Load and choose a published agent first.";
		return;
	}
	controller = new AbortController();
	$("run").disabled = $("revise").disabled = true;
	$("cancel").hidden = false;
	$("status").classList.remove("error");
	try {
		$("status").textContent = `${selected.name} is preparing the work…`;
		const context = `You are working at ${selected.name}, a project desk for ${selected.description}. Complete this brief: ${task}. Produce a finished usable draft, not a promise to do work later. Return JSON {title,summary,deliverable,uncertainties:[facts still to verify],decisions:[specific questions or choices for the owner]}. Keep the entire JSON under 350 words and the deliverable under 250 words. Include at most four short uncertainties and four short owner decisions. Be honest about sources and actions performed. Do not send messages, purchase, publish, commit code or change external state. If research is needed, cite sources you actually read; otherwise identify what needs checking. ${revision && current ? `Revise this earlier draft: ${current.deliverable}. Owner feedback: ${$("decision-note").value}` : ""}`;
		const answer = await chat(
			connect.apiKey,
			model,
			[{ role: "user", content: context }],
			{ signal: controller.signal, maxTokens: 1700 },
		);
		let result;
		try {
			result = shiftReport(answer);
		} catch {
			result = {
				title: "Agent draft",
				summary:
					"The agent returned a plain-text draft. Review the work and record your decision below.",
				deliverable: answer.slice(0, 16000),
				uncertainties: [],
				decisions: [],
			};
		}
		current = {
			...result,
			id: crypto.randomUUID(),
			companyId: selected.id,
			companyName: selected.name,
			model,
			task,
			date: new Date().toISOString(),
			status: "Needs review",
			ownerNote: "",
		};
		jobs.unshift(current);
		persist();
		renderJob();
		drawTower();
		history();
		$("status").textContent =
			"The draft is at your desk. Review it before approving.";
	} catch (e) {
		$("status").classList.add("error");
		showError($("status"), e);
	} finally {
		controller = null;
		$("run").disabled = $("revise").disabled = false;
		$("cancel").hidden = true;
	}
}
$("run").onclick = () => run();
$("revise").onclick = () => run(true);
$("cancel").onclick = () => controller?.abort();
function renderJob() {
	const root = $("report");
	root.replaceChildren();
	$("decisions").hidden = !current;
	$("revise").hidden = !current;
	if (!current) {
		const p = document.createElement("p");
		p.className = "empty";
		p.textContent =
			"No shift on this floor yet. Write a brief and run the published agent.";
		root.append(p);
		$("job-status").textContent = "No shift yet";
		return;
	}
	$("job-status").textContent = current.status;
	const h = document.createElement("h3");
	h.textContent = current.title;
	const meta = document.createElement("p");
	meta.className = "subtle";
	meta.textContent = `${new Date(current.date).toLocaleString()} · ${current.model}`;
	const summary = document.createElement("p");
	summary.textContent = current.summary;
	const body = document.createElement("div");
	body.className = "deliverable";
	body.textContent = current.deliverable;
	root.append(h, meta, summary, body);
	if (current.uncertainties.length) {
		const title = document.createElement("h3");
		title.textContent = "Still to check";
		const ul = document.createElement("ul");
		for (const value of current.uncertainties) {
			const li = document.createElement("li");
			li.textContent = value;
			ul.append(li);
		}
		root.append(title, ul);
	}
	$("options").replaceChildren();
	for (const question of current.decisions) {
		const p = document.createElement("p");
		p.textContent = question;
		$("options").append(p);
	}
	$("decision-note").value = current.ownerNote || "";
}
function decide(status) {
	if (!current) return;
	current.status = status;
	current.ownerNote = $("decision-note").value;
	try {
		persist();
		renderJob();
		history();
		$("status").textContent =
			`${status}. Your decision is saved on this device; no external action was taken.`;
	} catch (e) {
		showError($("status"), e);
	}
}
$("approve").onclick = () => decide("Approved draft");
$("hold").onclick = () => decide("Held for review");
$("export").onclick = () =>
	current && download("workfloor-shift.json", JSON.stringify(current, null, 2));
function history() {
	$("history").replaceChildren();
	for (const job of jobs
		.filter((j) => j.companyId === selected.id)
		.slice(0, 10)) {
		const b = document.createElement("button");
		b.textContent = `${job.title} · ${job.status} · ${new Date(job.date).toLocaleDateString()}`;
		b.onclick = () => {
			current = job;
			renderJob();
		};
		$("history").append(b);
	}
}
$("directory-button").onclick = () => {
	$("directory-items").replaceChildren();
	offices.forEach((c, i) => {
		const el = document.createElement("article");
		el.className = "directory-entry";
		const h = document.createElement("h3");
		h.textContent = `${c.icon} ${c.name} · Floor ${i + 1}`;
		const p = document.createElement("p");
		p.textContent = c.description;
		const b = document.createElement("button");
		b.textContent = "Visit office";
		b.onclick = () => {
			visit(c.id);
			$("directory").close();
		};
		el.append(h, p, b);
		$("directory-items").append(el);
	});
	$("directory").showModal();
};
$("office-button").onclick = () => $("new-office").showModal();
$("close-office").onclick = () => $("new-office").close();
$("office-form").onsubmit = (e) => {
	e.preventDefault();
	try {
		if (extra.length >= 4)
			throw new Error(
				"This local tower has eight offices. Keep the directory small and focused.",
			);
		const company = companyDraft(
			$("new-name").value,
			$("new-description").value,
			$("new-icon").value,
			$("new-color").value,
			crypto.randomUUID(),
		);
		extra.push(company);
		store("workfloor-offices", extra);
		offices = [...companies, ...extra];
		$("new-office").close();
		visit(company.id);
	} catch (e) {
		alert(e.message);
	}
};
visit(selected.id);
loadAgents();
