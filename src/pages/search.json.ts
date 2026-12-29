import { getCollection, render } from 'astro:content';
import type { SearchDoc, SearchSection } from '../lib/search';

/** Markdown to readable text. Code is kept verbatim: commands and payloads are what people search for. */
function clean(markdown: string): string {
	let inCode = false;
	const out: string[] = [];
	for (const line of markdown.split('\n')) {
		if (/^\s*(```|~~~)/.test(line)) {
			inCode = !inCode;
			continue;
		}
		if (inCode) {
			out.push(line);
			continue;
		}
		if (/^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line)) continue; // table divider
		out.push(
			line
				.split(/(`[^`]*`)/)
				.map((part) =>
					part.startsWith('`')
						? part.slice(1, -1)
						: part
								.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
								.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
								.replace(/<\/?[a-z][^>]*>/gi, '')
								.replace(/\*\*|__|^\s*>\s?|\|/g, ' '),
				)
				.join(''),
		);
	}
	return out.join(' ').replace(/\s+/g, ' ').trim();
}

/** Split at headings (ignoring "#" comments inside code) so results can link to the exact section. */
function split(body: string, headings: { slug: string; text: string }[]): SearchSection[] {
	const chunks: string[][] = [[]];
	let inCode = false;
	for (const line of body.split('\n')) {
		if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
		if (!inCode && /^#{1,6}\s/.test(line)) chunks.push([]);
		else chunks[chunks.length - 1].push(line);
	}
	return chunks
		.map((lines, i) => ({
			heading: headings[i - 1]?.text ?? '',
			anchor: headings[i - 1]?.slug ?? '',
			text: clean(lines.join('\n')),
		}))
		.filter((s) => s.heading || s.text);
}

export async function GET() {
	const byDate = <T extends { data: { pubDate?: Date } }>(list: T[]) =>
		list.sort((a, b) => (b.data.pubDate?.valueOf() ?? 0) - (a.data.pubDate?.valueOf() ?? 0));

	const docs: SearchDoc[] = [];

	for (const p of byDate(await getCollection('blog'))) {
		docs.push({
			type: 'Writeup',
			title: p.data.title,
			url: `/blog/${p.id}/`,
			desc: p.data.description,
			tags: p.data.tags,
			date: p.data.pubDate.toISOString().slice(0, 10),
			sections: split(p.body ?? '', (await render(p)).headings),
		});
	}
	for (const s of byDate(await getCollection('cheatsheets'))) {
		docs.push({
			type: 'Cheatsheet',
			title: s.data.title,
			url: `/cheatsheets/${s.id}/`,
			desc: s.data.description,
			tags: [s.data.category],
			date: '',
			sections: split(s.body ?? '', (await render(s)).headings),
		});
	}
	for (const a of byDate(await getCollection('achievements'))) {
		docs.push({
			type: 'Achievement',
			title: a.data.title,
			url: `/achievements/${a.id}/`,
			desc: a.data.description,
			tags: a.data.tags,
			date: a.data.pubDate.toISOString().slice(0, 10),
			sections: split(a.body ?? '', (await render(a)).headings),
		});
	}
	for (const c of await getCollection('certs')) {
		docs.push({
			type: 'Cert',
			title: c.data.title,
			url: '/certs/',
			desc: c.data.description ?? '',
			tags: [c.data.issuer, ...c.data.skills],
			date: c.data.dateEarned.toISOString().slice(0, 10),
			sections: [],
		});
	}
	const page = (title: string, url: string, desc: string): SearchDoc => ({
		type: 'Page', title, url, desc, tags: [], date: '', sections: [],
	});
	docs.push(
		page('About', '/about/', 'Who I am, CV and contact'),
		page('Writeups', '/writeups/', 'CTF and Hack The Box writeups'),
		page('Cheatsheets', '/cheatsheets/', 'Command references'),
		page('Certifications', '/certs/', 'Certifications earned'),
	);

	return new Response(JSON.stringify(docs), {
		headers: { 'Content-Type': 'application/json' },
	});
}
