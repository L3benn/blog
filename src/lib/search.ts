// Client-side search shared by /search and the Ctrl+K palette.

export type SearchSection = { heading: string; anchor: string; text: string };
export type SearchDoc = {
	type: string;
	title: string;
	url: string;
	desc: string;
	tags: string[];
	date: string;
	sections: SearchSection[];
};
export type Hit = { heading: string; url: string; snippet: string };
export type Result = { doc: SearchDoc; score: number; hits: Hit[] };
export type Outcome = { results: Result[]; terms: string[]; corrections: [string, string][] };

/**
 * Words must all match. "quoted phrase", !exclude, type:cheatsheet, tag:htb.
 * A leading "-" is left alone so that flags such as -sV stay searchable.
 */
export function parseQuery(query: string) {
	const terms: string[] = [];
	const phrases: string[] = [];
	const not: string[] = [];
	const types: string[] = [];
	const tags: string[] = [];
	for (const m of query.toLowerCase().matchAll(/"([^"]+)"|(\S+)/g)) {
		if (m[1]) {
			phrases.push(m[1]);
			continue;
		}
		const word = m[2];
		if (word.startsWith('type:')) word.length > 5 && types.push(word.slice(5));
		else if (word.startsWith('tag:')) word.length > 4 && tags.push(word.slice(4));
		else if (word.startsWith('!') && word.length > 1) not.push(word.slice(1));
		else terms.push(word);
	}
	return { terms, phrases, not, types, tags };
}

/** True when b is one insert, delete, substitution or swap away from a. */
function oneEdit(a: string, b: string): boolean {
	if (a === b || Math.abs(a.length - b.length) > 1) return false;
	let i = 0;
	while (i < a.length && a[i] === b[i]) i++;
	if (a.length === b.length)
		return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
	const [short, long] = a.length < b.length ? [a, b] : [b, a];
	return short.slice(i) === long.slice(i + 1);
}

function snippet(text: string, needles: string[]): string {
	const lower = text.toLowerCase();
	const found = needles.map((n) => lower.indexOf(n)).filter((i) => i >= 0);
	const at = found.length ? Math.min(...found) : 0;
	const start = Math.max(0, at - 60);
	return (start ? '…' : '') + text.slice(start, start + 180) + (start + 180 < text.length ? '…' : '');
}

export function createSearch(docs: SearchDoc[]) {
	const prepared = docs.map((doc) => {
		const title = doc.title.toLowerCase();
		const tags = doc.tags.join(' ').toLowerCase();
		const desc = doc.desc.toLowerCase();
		const sections = doc.sections.map((s) => ({ ...s, h: s.heading.toLowerCase(), t: s.text.toLowerCase() }));
		const all = [title, tags, desc, ...sections.flatMap((s) => [s.h, s.t])].join('\n');
		return { doc, title, tags, desc, sections, all };
	});

	// word frequencies, for correcting typos
	const vocabulary = new Map<string, number>();
	for (const p of prepared)
		for (const word of p.all.match(/[a-z]{3,}/g) ?? []) vocabulary.set(word, (vocabulary.get(word) ?? 0) + 1);

	function correct(term: string): string {
		if (!/^[a-z]{4,}$/.test(term) || prepared.some((p) => p.all.includes(term))) return term;
		let best = term;
		let count = 0;
		for (const [word, n] of vocabulary) if (n > count && oneEdit(term, word)) [best, count] = [word, n];
		return best;
	}

	return function search(query: string, type = ''): Outcome {
		const q = parseQuery(query);
		const corrections: [string, string][] = [];
		const terms = q.terms.map((t) => {
			const fixed = correct(t);
			if (fixed !== t) corrections.push([t, fixed]);
			return fixed;
		});
		const needles = [...q.phrases, ...terms];
		const results: Result[] = [];
		// several words typed as they appear (a command, a payload) should win over scattered matches
		const whole = needles.length > 1 ? needles.join(' ') : '';

		for (const p of prepared) {
			const kind = p.doc.type.toLowerCase();
			if (type && kind !== type.toLowerCase()) continue;
			if (q.types.length && !q.types.some((t) => kind.startsWith(t))) continue;
			if (!q.tags.every((t) => p.tags.includes(t))) continue;
			if (!needles.every((n) => p.all.includes(n))) continue;
			if (q.not.some((n) => p.all.includes(n))) continue;

			let score = 0;
			for (const n of needles) {
				if (p.title.includes(n)) score += 50;
				if (p.title.split(/\W+/).includes(n)) score += 20;
				if (p.tags.includes(n)) score += 20;
				if (p.desc.includes(n)) score += 10;
			}

			if (whole && p.all.includes(whole)) score += 200;

			const ranked = p.sections
				.map((s) => {
					let matched = 0;
					let s_score = 0;
					for (const n of needles) {
						const inHeading = s.h.includes(n);
						const times = Math.min(5, s.t.split(n).length - 1);
						if (inHeading || times) matched++;
						s_score += (inHeading ? 15 : 0) + times;
					}
					const exact = whole && s.t.includes(whole) ? 1000 : 0;
					return { s, matched, score: exact + matched * 100 + s_score };
				})
				.filter((x) => x.matched)
				.sort((a, b) => b.score - a.score);
			if (ranked.length) score += ranked[0].score / 10;

			results.push({
				doc: p.doc,
				score,
				hits: ranked.slice(0, 3).map(({ s }) => ({
					heading: s.heading,
					url: p.doc.url + (s.anchor ? `#${s.anchor}` : ''),
					snippet: snippet(s.text, whole && s.text.toLowerCase().includes(whole) ? [whole] : needles),
				})),
			});
		}

		if (needles.length) results.sort((a, b) => b.score - a.score);
		return { results, terms: needles, corrections };
	};
}

/** Text with matches wrapped in <mark>. Built from text nodes, since the content holds live XSS payloads. */
export function highlight(text: string, terms: string[]): DocumentFragment {
	const fragment = document.createDocumentFragment();
	const escaped = [...terms].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
	const parts = escaped.length ? text.split(new RegExp(`(${escaped.join('|')})`, 'gi')) : [text];
	parts.forEach((part, i) => {
		if (i % 2) {
			const mark = document.createElement('mark');
			mark.textContent = part;
			fragment.append(mark);
		} else if (part) fragment.append(part);
	});
	return fragment;
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...children: (Node | string)[]) {
	const node = document.createElement(tag);
	node.className = className;
	node.append(...children);
	return node;
}
