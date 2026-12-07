const proposals = require("./standards.cjs");

let statuses = [
	{
		id: "shipped-baseline",
		name: "Baseline",
		description: "The feature has been shipped in all major browsers.",
	},
	{
		id: "shipped",
		name: "Shipped",
		description: "The feature has shipped in one or more major browsers, but not all.",
	},
	{
		id: "shipped-flagged",
		name: "Developer Trial",
		description: "The feature has only shipped in browsers behind a flag.",
	},
	{
		id: "specced",
		name: "In spec",
		description: `The feature has been added to the official specification (by me or someone else).
		Keep in mind that often additional fleshing out may be needed to bring the spec to a state that it can be implemented in browsers.`,
	},
	{
		id: "resolution",
		name: "Accepted",
		description: "There a resolution that there is Working Group consesnsus to work on the feature, but it has not yet been added to the specification.",
	},
	{
		id: "proposal",
		name: "Proposal",
		description: "The feature does not yet have WG consensus.",
	},
]

for (let status of statuses) {
	status.proposals = [];
}

// Convert array to object
statuses = Object.fromEntries(statuses.map(status => [status.id, status]));

for (let proposal of proposals) {
	let statusId = proposal.status;
	let status = statuses[statusId];

	status.proposals ??= [];
	status.proposals.push(proposal);
}

// What my involvement with each feature has been. Set via `roles: [...]` on each proposal (or part).
let roles = [
	{
		id: "originated",
		name: "Originated",
		description: "I came up with the feature and wrote the proposal that started the work on it.",
	},
	{
		id: "reshaped",
		name: "Reshaped",
		description: `The feature was first proposed by someone else, or was already in progress.
		I proposed the design, scope, or syntax that was eventually adopted.`,
	},
	{
		id: "specced",
		name: "Wrote spec",
		description: "I wrote or co-wrote the specification text.",
	},
	{
		id: "contributed",
		name: "Contributed",
		description: "Others led the design. I contributed to the discussion in ways that influenced the outcome.",
	},
];

for (let role of roles) {
	role.proposals = [];
}

roles = Object.fromEntries(roles.map(role => [role.id, role]));

for (let proposal of proposals) {
	for (let item of [proposal, ...(proposal.parts ?? [])]) {
		for (let id of item.roles ?? []) {
			if (!roles[id]) {
				throw new Error(`Unknown role "${id}" in proposal "${item.title}"`);
			}
		}
	}

	// A proposal with parts is listed under every role any of its parts has
	let ids = new Set([proposal, ...(proposal.parts ?? [])].flatMap(item => item.roles ?? []));
	for (let id of ids) {
		roles[id].proposals.push(proposal);
	}
}

let proposalsByYear = {};

let maxYear = (new Date).getFullYear();
let minYear = maxYear;

for (let proposal of proposals) {
	if (!proposal.minDate) {
		continue;
	}

	let year = proposal.minDate.getFullYear();

	if (year < minYear) {
		minYear = year;
	}
}

for (let i=minYear; i<=maxYear; i++) {
	proposalsByYear[i] = [];
}

for (let proposal of proposals) {
	if (!proposal.minDate) {
		continue;
	}

	let year = proposal.minDate.getFullYear();

	proposalsByYear[year].push(proposal);
}

module.exports = {statuses, roles, proposalsByYear};