/*
    ***** BEGIN LICENSE BLOCK *****

    Copyright © 2026 Corporation for Digital Scholarship
                     Vienna, Virginia, USA
                     https://www.zotero.org

    This file is part of Zotero.

    Zotero is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    Zotero is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with Zotero.  If not, see <http://www.gnu.org/licenses/>.

    ***** END LICENSE BLOCK *****
*/

/**
 * Zotero.Lexical -- ranked lexical search over the library's own text.
 *
 * Any term can match and the evidence adds up, so an item missing a word
 * still ranks, below one that has them all. Two kinds of text are scored:
 *
 * - Short texts -- fields, creators, tags, notes and annotations -- are
 *   matched through the data tables and scored by the share of the query's
 *   terms they carry, each weighed by its rarity and by the kind of text it
 *   matched in.
 * - Documents -- attachment fulltext -- are scored by FTS5's BM25 as a
 *   share of the most the query could earn, where its terms occur close
 *   together.
 *
 * A document's share counts for less than a full short-text match, so a
 * paper by Smith from 2019 outranks every paper citing "Smith 2019".
 */
Zotero.Lexical = new function () {
	// CJK scripts (Han/Hiragana/Katakana/Hangul), the same set the full-text
	// index routes to its 2-gram tables (see fulltext.js): the word tokenizer
	// sees an unspaced CJK run as a single token, so runs are matched by
	// their bigrams instead
	const CJK_CLASS = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}';
	// The tokens of a normalized query part, in text order: a CJK run, or a
	// word token as the index's unicode61 tokenizer produces them -- a run of
	// letters and digits, with everything else a separator. The lookahead
	// keeps CJK characters (which are also \p{L}) out of word tokens, so
	// 'covid疫情' splits into a word and a run.
	const TOKEN_RE = new RegExp(
		`(?<cjk>[${CJK_CLASS}]+)|(?<word>(?:(?![${CJK_CLASS}])[\\p{L}\\p{N}])+)`,
		'gu'
	);
	// What a match in each kind of text is worth, as a share of a full match.
	// A document -- an attachment's text, or a note, which can be as long --
	// only talks about the query's words, so it can outrank an item naming
	// some of them, never one naming them all. A term matched in several
	// kinds counts by the best of them.
	const KIND_FACTORS = {
		title: 1,
		creator: 1,
		year: 1,
		tag: 1,
		citationKey: 1,
		publication: 0.9,
		abstract: 0.8,
		annotation: 0.7,
		content: 0.7,
		note: 0.7,
		field: 0.6
	};
	// What a consecutive pair of query words found together in one text is
	// worth, as a multiple of a word -- the ratio buildExpression() uses
	const PAIR_WEIGHT = 1 / 3;
	// BM25 as FTS5's bm25() computes it: the standard k1 and b, and the
	// floor it puts under a non-positive idf (a term in over half the corpus)
	const FTS5_K1 = 1.2;
	const FTS5_B = 0.75;
	const FTS5_MIN_IDF = 1e-6;
	// A term in at least this share of the indexed documents is a function
	// word, such as "of" or "the": it isn't scored, marked or looked for
	// near the others
	const COMMON_SHARE = 0.9;
	// An excerpt's width in characters: wide enough to read a match in
	// context, narrow enough to fit on a row
	const EXCERPT_WINDOW = 200;

	// The index documents are scored against, per term family: a word table
	// and a CJK 2-gram table over the same documents
	const CONTENT_TABLES = { word: 'fulltextContent', cjk: 'fulltextContentCJK' };

	/**
	 * Thrown when scoring is abandoned via the shouldCancel callback -- e.g.
	 * because a newer query superseded the one being scored
	 */
	this.ScoringCancelledError = class extends Error {
		constructor(message = 'Scoring cancelled') {
			super(message);
			this.name = 'LexicalScoringCancelledError';
		}
	};

	/**
	 * Parse a query into terms. A query is text as typed, or a list of texts
	 * that each name one thing. A list within the list holds alternatives
	 * naming the same thing, whose terms carry `group` and `member`.
	 *
	 * - A word: { type: 'word', text, prefix, next }. `prefix` is set by a
	 *   trailing asterisk and matches the word's completions; `next` holds
	 *   the words written right after it in the same text.
	 * - A quoted phrase: { type: 'phrase', text, tokens }, matched adjacently.
	 * - A CJK run: { type: 'cjk', text, bigrams }, matched contiguously;
	 *   `bigrams` is null for a single character. Text mixing scripts splits
	 *   into word and run terms, quoted or not.
	 *
	 * A term repeated on its own or within one alternative counts once, the
	 * exact form winning over the asterisk form. A word written in several
	 * alternatives is a term of each.
	 *
	 * @param {String|Array} query
	 * @return {Object[]}
	 */
	this.parseQuery = function (query) {
		if (!query) {
			return [];
		}
		// Each text's terms and words, with the alternative it is of a
		// group, where it is one
		let texts = [];
		let groups = 0;
		for (let element of [].concat(query)) {
			let parsed = [].concat(element).map(text => _parseText(text))
				.filter(text => text.terms.length);
			// One alternative alone is no group
			let group = Array.isArray(element) && parsed.length > 1 ? groups++ : null;
			parsed.forEach((text, member) => {
				texts.push({ ...text, place: group === null ? {} : { group, member } });
			});
		}
		let deduped = new Map();
		let keyOf = (type, text, place) => [type, text, place.group, place.member].join('\n');
		for (let { terms, place } of texts) {
			for (let term of terms) {
				let key = keyOf(term.type, term.text, place);
				let existing = deduped.get(key);
				if (!existing) {
					deduped.set(key, Object.assign(term, place));
				}
				else if (existing.prefix && !term.prefix) {
					existing.prefix = false;
				}
			}
		}
		for (let { run, place } of texts) {
			for (let i = 0; i < run.length - 1; i++) {
				let first = deduped.get(keyOf('word', run[i], place));
				let second = deduped.get(keyOf('word', run[i + 1], place));
				if (first != second && !first.next.includes(second.text)) {
					first.next.push(second.text);
				}
			}
		}
		return [...deduped.values()];
	};

	/**
	 * The FTS5 expression that scores a query's terms against one index
	 * family: every term joined with OR, so BM25 sums what each contributes.
	 * The word family adds a phrase for each pair of words written together,
	 * with the words repeated so the phrases don't decide the ranking alone.
	 * Terms are letters and digits only, so quoting them needs no escaping.
	 *
	 * @param {Object[]} terms - Terms from parseQuery()
	 * @param {String} family - 'word' for the word-tokenized indexes, 'cjk'
	 *     for the 2-gram indexes
	 * @return {Object|null} - { expression, pieces }, pieces being
	 *     { match, repetitions }; null when the query has nothing for this
	 *     family
	 */
	this.buildExpression = function (terms, family) {
		let pieces = [];
		if (family == 'cjk') {
			for (let term of terms) {
				if (term.type == 'cjk') {
					// A single character has no bigram of its own, so it's
					// matched against every bigram starting with it
					pieces.push({
						match: term.bigrams
							? '"' + term.bigrams + '"'
							: '"' + term.text + '"*',
						repetitions: 1
					});
				}
			}
		}
		else {
			// Times each word is repeated against one occurrence of each phrase.
			// A repeat counts again in BM25, the only way to weigh terms in an
			// expression; unrepeated, an accidental adjacency ("change adaptation"
			// in "climate change adaptation in bangladesh") outweighs the words.
			const WORD_REPETITION = 3;
			let words = terms.filter(term => term.type == 'word');
			for (let term of terms) {
				if (term.type == 'word') {
					pieces.push({
						match: '"' + term.text + '"' + (term.prefix ? '*' : ''),
						repetitions: WORD_REPETITION
					});
				}
				else if (term.type == 'phrase') {
					pieces.push({ match: '"' + term.text + '"', repetitions: 1 });
				}
			}
			// The pairs of words the query wrote together. A pair whose
			// second word carries an asterisk matches its completions too.
			for (let word of words) {
				for (let next of word.next) {
					pieces.push({
						match: '"' + word.text + ' ' + next + '"'
							+ (words.find(other => other.text == next).prefix ? '*' : ''),
						repetitions: 1
					});
				}
			}
		}
		if (!pieces.length) {
			return null;
		}
		let expression = pieces
			.flatMap(piece => Array(piece.repetitions).fill(piece.match))
			.join(' OR ');
		return { expression, pieces };
	};

	/**
	 * The FTS5 expression a document matches only where enough of a query's
	 * terms occur within a window of each other: a NEAR group over the
	 * required number of the family's terms, one group per way of choosing
	 * them, joined with OR. Callers pass the terms the query is scored with,
	 * so a function word isn't required.
	 *
	 * @param {Object[]} terms - Terms from parseQuery()
	 * @param {String} family - 'word' or 'cjk', as for buildExpression()
	 * @return {String|null} - Null when the family has fewer than two terms,
	 *     which have nothing to be close to
	 */
	this.buildProximityExpression = function (terms, family) {
		// Tokens the terms may span: about a page
		const WINDOW = 200;
		// Share of the terms the window must hold: all of them up to three,
		// so a short query gets the words it names; a longer one may miss one
		const COVERAGE = 0.75;
		// Terms past this are ignored, bounding the number of groups
		const MAX_TERMS = 8;
		let matches = terms
			.filter(term => (term.type == 'cjk') == (family == 'cjk'))
			.slice(0, MAX_TERMS)
			.map(_termMatch);
		if (matches.length < 2) {
			return null;
		}
		let required = Math.ceil(matches.length * COVERAGE);
		return _combinations(matches, required)
			.map(group => 'NEAR(' + group.join(' ') + ', ' + WINDOW + ')')
			.join(' OR ');
	};

	/**
	 * Score a given set of items by how well their text answers a query.
	 * Short texts are scored by weighted coverage and an attachment's
	 * fulltext by BM25, worth less than a full short-text match. An item with
	 * both kinds of evidence combines them, as does a matched item with its
	 * best matched child. Items below SCORE_FLOOR aren't returned.
	 *
	 * @param {String|Array} queryText - Text as typed, or a list of terms,
	 *     a list among them holding alternatives that count once
	 * @param {Number[]} itemIDs - Candidate item IDs to score
	 * @param {Object} [options]
	 * @param {Function} [options.shouldCancel] - Checked between stages;
	 *     return true to abandon scoring with a ScoringCancelledError
	 * @param {Boolean} [options.skipProximityGuard=false] - Score a
	 *     document wherever its terms occur, however far apart
	 * @return {Promise<Object>} - { scores, matches, terms }
	 *     - scores: itemID -> 0-1 score
	 *     - matches: itemID -> { fields, creators, tags, note, annotation,
	 *       content, terms, matched }: Sets of fieldIDs, creator positions
	 *       and tagIDs; whether its note, annotation or fulltext matched;
	 *       the terms its short texts were scored with; and the texts of
	 *       the query's terms it carries
	 *     - terms: per query term, { text, matches, common }: how many
	 *       candidates carry it and whether it was left out as a function
	 *       word, with `group` for a term of a group of alternatives
	 */
	this.scoreItemIDs = async function (queryText, itemIDs, { shouldCancel, skipProximityGuard = false } = {}) {
		// Scores below this aren't matches and aren't returned: the share of
		// the query an item has to carry. Provisional until tuned against a
		// real library.
		const SCORE_FLOOR = 0.05;
		let scores = new Map();
		let matches = new Map();
		let terms = this.parseQuery(queryText);
		if (!itemIDs.length || !terms.length) {
			return { scores, matches, terms: [] };
		}
		let checkCancel = () => {
			if (shouldCancel && shouldCancel()) {
				throw new this.ScoringCancelledError();
			}
		};
		let candidates = new Set(itemIDs);
		// The index may have changed since the query was last asked about
		_termStatsCache = null;
		let shortTexts = await _scoreShortTexts(terms, itemIDs, checkCancel);
		let documents = await _scoreDocuments(terms, candidates, checkCancel, { skipProximityGuard });
		let stats = await _getTermStats(terms);
		// Per term, the candidates carrying it
		let carriers = terms.map((term, i) => new Set(
			[...shortTexts.hits[i].keys(), ...stats.documents[i]].filter(itemID => candidates.has(itemID))
		));
		// A word written in several alternatives of a group is reported once
		let report = terms.map((term, i) => ({
			text: term.text,
			matches: carriers[i].size,
			common: !stats.scored[i],
			...(term.group === undefined ? {} : { group: term.group })
		})).filter((entry, i, entries) => i == entries.findIndex(
			other => other.text == entry.text && other.group === entry.group));
		let own = new Map();
		let records = new Map();
		for (let [itemID, { score, record }] of shortTexts.results) {
			own.set(itemID, score);
			records.set(itemID, record);
		}
		for (let [itemID, share] of documents) {
			own.set(itemID, _either(own.get(itemID) || 0, share * KIND_FACTORS.content));
			let record = records.get(itemID) || _newMatchRecord();
			record.content = true;
			records.set(itemID, record);
		}
		// A child's evidence joins its top-level item's own. A parent with no
		// evidence of its own is left to inherit the child's rank from the
		// consumer, so it shows as placed by the child rather than matched.
		let childBest = new Map();
		for (let [itemID, score] of own) {
			let item = Zotero.Items.get(itemID);
			let top = item ? item.topLevelItem.id : itemID;
			if (top != itemID && own.has(top)) {
				childBest.set(top, Math.max(childBest.get(top) || 0, score));
			}
		}
		for (let [top, best] of childBest) {
			own.set(top, _either(own.get(top), best));
		}
		for (let [itemID, score] of own) {
			if (score >= SCORE_FLOOR) {
				let record = records.get(itemID);
				record.matched = [...new Set(
					terms.filter((term, i) => carriers[i].has(itemID)).map(term => term.text))];
				scores.set(itemID, score);
				matches.set(itemID, record);
			}
		}
		return { scores, matches, terms: report };
	};

	/**
	 * The terms of a query, as written, that are carried where the given
	 * parsed terms are: a term of several words when all its words are, and
	 * each alternative of a group that is. Text as typed gives each of its
	 * terms.
	 *
	 * @param {String|Array} query
	 * @param {String[]} matched - Texts of the parsed terms carried, as in
	 *     the `matched` of a scoring pass's match records
	 * @return {String[]}
	 */
	this.getFoundTerms = function (query, matched) {
		let carried = new Set(matched);
		if (!Array.isArray(query)) {
			return this.parseQuery(query).map(term => term.text).filter(text => carried.has(text));
		}
		return query.flat().filter((text) => {
			let { terms } = _parseText(text);
			return terms.length && terms.every(term => carried.has(term.text));
		});
	};

	/**
	 * Where given terms match in a text: merged, non-overlapping
	 * [start, end) pairs, in text order. Terms are matched the way short
	 * texts are scored, so a mark explains a score.
	 *
	 * @param {Object[]} terms - Terms as scoreItemIDs() records them
	 * @param {String} text
	 * @return {Array[]}
	 */
	this.findHighlightRanges = function (terms, text) {
		if (!terms?.length || !text) {
			return [];
		}
		return _mergeRanges(_findTermMatches(text, terms).map(m => [m.start, m.end]));
	};

	/**
	 * Excerpts of an item's own text around the places a query matches. Each
	 * names its source ('title', 'abstract', 'creator', 'tag', 'date',
	 * 'publication', 'content', 'note' or 'annotation') and carries the
	 * matched ranges within its text. Long texts are cut to windows around
	 * their densest matches, with ellipses where they cut.
	 *
	 * Only the terms the query is scored with are shown. Excerpts showing
	 * the most of them come first, `strength` being that share.
	 *
	 * @param {String|Array} queryText
	 * @param {Number} itemID
	 * @param {Object} [options]
	 * @param {Number} [options.limit=5] - Most excerpts to return; Infinity
	 *     for every excerpt the item's matches cut into
	 * @return {Promise<Object[]>} - [{ source, text, ranges, strength }],
	 *     with ranges an array of [start, end) pairs into the excerpt's text
	 */
	this.getMatchingExcerpts = async function (queryText, itemID, { limit = 5 } = {}) {
		let terms = await _getScoringTerms(this.parseQuery(queryText));
		if (!terms.length) {
			return [];
		}
		let item = await Zotero.Items.getAsync(itemID);
		if (!item) {
			return [];
		}
		let excerpts = [];
		for (let { source, text } of await _getSourceTexts(item)) {
			excerpts.push(..._excerptSource(source, text, terms, limit));
		}
		// The most of the query first, so excerpts explain in the order the
		// index would have scored them
		excerpts.sort((a, b) => b.shown - a.shown);
		return excerpts.slice(0, limit).map(({ source, text, ranges, shown }) => ({
			source,
			text,
			ranges,
			strength: shown / _countNamed(terms)
		}));
	};

	/**
	 * The character ranges where the terms a query is scored with match
	 * within given texts: per text, merged, non-overlapping [start, end)
	 * pairs, empty when it matches nothing.
	 *
	 * @param {String|Array} queryText
	 * @param {String[]} texts
	 * @return {Promise<Array[]>}
	 */
	this.findMatchRanges = async function (queryText, texts) {
		let terms = await _getScoringTerms(this.parseQuery(queryText));
		return texts.map((text) => {
			if (!terms.length || !text) {
				return [];
			}
			return _mergeRanges(
				_findTermMatches(text, terms).map(m => [m.start, m.end])
			);
		});
	};

	/**
	 * Where to quote a text from to show the query in it: the sentence where
	 * the query's distinct terms weigh the most by rarity, the first on a
	 * tie. A sentence longer than `longSentence` also comes with the `line`
	 * of it to quote: the run of whole words at least `width` long where the
	 * terms weigh the most, its matches nearest its middle on a tie.
	 *
	 * @param {String|Array} queryText
	 * @param {String} text
	 * @param {Object[]} sentences - The text's sentences, each { start, end }
	 * @param {Object} options
	 * @param {Number} options.longSentence
	 * @param {Number} options.width
	 * @return {Promise<Object|null>} - { sentence, line }, `line` being
	 *     { start, end, startsSentence } and only for a long sentence, or null
	 *     when no sentence says the query
	 */
	this.pickQuote = async function (queryText, text, sentences, { longSentence, width }) {
		let terms = await _getScoringTerms(this.parseQuery(queryText));
		if (!terms.length || !text) {
			return null;
		}
		let matches = _findTermMatches(text, terms).sort((a, b) => a.start - b.start);
		let sentence = _heaviestSentence(matches, sentences);
		if (!sentence) {
			return null;
		}
		if (sentence.end - sentence.start <= longSentence) {
			return { sentence };
		}
		return { sentence, line: _heaviestLine(text, matches, sentence, width) };
	};

	/**
	 * How much of a query each of the given texts carries, 0-1: each text's
	 * BM25 score over the terms the query is scored with, divided by what a
	 * text about nothing but the query could earn.
	 *
	 * Term rarity and length are counted over the given texts themselves: a
	 * word every passage of a document says tells nothing about which
	 * passage answers the query, however rare it is in the library.
	 *
	 * @param {String|Array} queryText
	 * @param {String[]} texts
	 * @return {Promise<Number[]>} - A 0-1 score for each text, in order
	 */
	this.scoreTexts = async function (queryText, texts) {
		let none = texts.map(() => 0);
		let parsed = this.parseQuery(queryText);
		if (!parsed.length || !texts.length) {
			return none;
		}
		let terms = await _getScoringTerms(parsed);
		if (!terms.length) {
			return none;
		}
		let lengths = texts.map(text => (text || '').length);
		let averageLength = lengths.reduce((sum, length) => sum + length, 0) / texts.length;
		if (!averageLength) {
			return none;
		}
		let counts = texts.map((text) => {
			let perText = new Map();
			for (let match of _findTermMatches(text || '', terms)) {
				perText.set(match.term, (perText.get(match.term) || 0) + 1);
			}
			return perText;
		});
		// The smoothed BM25 idf (the +1 keeps it positive), so a term in
		// every text still separates texts of one and of many occurrences a
		// little
		let weighted = terms.map((term) => {
			let df = counts.reduce((sum, perText) => sum + (perText.has(term) ? 1 : 0), 0);
			return {
				term,
				idf: Math.log(1 + (texts.length - df + 0.5) / (df + 0.5))
			};
		});
		let ceilingOf = entries => entries.reduce((sum, entry) => sum + entry.idf, 0) * (FTS5_K1 + 1);
		let alone = weighted.filter(entry => entry.term.group === undefined);
		// A group of alternatives is worth its most common one, and earns
		// by the one a text says best
		let groups = _getAlternatives(weighted, entry => entry.term).map(
			members => ({ members, worth: Math.min(...members.map(ceilingOf)) }));
		let ceiling = ceilingOf(alone) + groups.reduce((sum, group) => sum + group.worth, 0);
		return texts.map((text, i) => {
			if (!text) {
				return 0;
			}
			let scoreOf = entries => entries.reduce((sum, { term, idf }) => {
				let tf = counts[i].get(term) || 0;
				return sum + (tf && idf * tf * (FTS5_K1 + 1)
					/ (tf + FTS5_K1 * (1 - FTS5_B + FTS5_B * lengths[i] / averageLength)));
			}, 0);
			let score = scoreOf(alone);
			for (let { members, worth } of groups) {
				score += worth * Math.max(...members.map(member => scoreOf(member) / ceilingOf(member)));
			}
			return Math.min(1, score / ceiling);
		});
	};

	//
	// Query terms
	//

	// The terms of one text of a query, and its words in the order written
	function _parseText(text) {
		let terms = [];
		let run = [];
		for (let part of Zotero.SearchConditions.parseSearchString(String(text))) {
			let normalized = Zotero.Utilities.Internal.normalizeForSearch(part.text);
			if (!normalized) {
				continue;
			}
			let matches = [...normalized.matchAll(TOKEN_RE)];
			if (!matches.length) {
				continue;
			}
			let words = matches.filter(m => m.groups.word).map(m => m.groups.word);
			let hasCJK = matches.some(m => m.groups.cjk);
			if (part.inQuotes && words.length > 1 && !hasCJK) {
				terms.push({ type: 'phrase', text: words.join(' '), tokens: words });
				continue;
			}
			for (let match of matches) {
				if (match.groups.cjk) {
					terms.push({
						type: 'cjk',
						text: match.groups.cjk,
						bigrams: _getBigrams(match.groups.cjk)
					});
				}
				else {
					run.push(match.groups.word);
					terms.push({
						type: 'word',
						text: match.groups.word,
						// An asterisk the query wrote after the word, which
						// TOKEN_RE leaves out of the token itself
						prefix: !part.inQuotes
							&& normalized[match.index + match[0].length] === '*',
						next: []
					});
				}
			}
		}
		return { terms, run };
	}

	// The groups of alternatives among some terms: per group, the terms of
	// each alternative
	function _getAlternatives(items, termOf = item => item) {
		let groups = new Map();
		for (let item of items) {
			let { group, member } = termOf(item);
			if (group === undefined) {
				continue;
			}
			let members = groups.get(group) || groups.set(group, new Map()).get(group);
			members.set(member, [...(members.get(member) || []), item]);
		}
		return [...groups.values()].map(members => [...members.values()]);
	}

	// How many things some terms name: a group of alternatives is one
	function _countNamed(terms) {
		return terms.filter(term => term.group === undefined).length
			+ _getAlternatives(terms).length;
	}

	// Every way of choosing `size` of the items, in order
	function _combinations(items, size) {
		if (size == 0) {
			return [[]];
		}
		let groups = [];
		items.forEach((item, i) => {
			for (let rest of _combinations(items.slice(i + 1), size - 1)) {
				groups.push([item, ...rest]);
			}
		});
		return groups;
	}

	// The FTS5 MATCH expression matching one term, as buildExpression() writes
	// it, for counting the documents a term is in
	function _termMatch(term) {
		return term.type == 'cjk'
			? (term.bigrams ? '"' + term.bigrams + '"' : '"' + term.text + '"*')
			: '"' + term.text + '"' + (term.prefix ? '*' : '');
	}

	/**
	 * The most an expression could score against an index. BM25 scores a
	 * term as its idf times a ratio that climbs toward K1 + 1 with
	 * repetition, so (K1 + 1) times the summed idfs is the score of a
	 * document about nothing but the query. One occurrence of every term in
	 * an average-length document reaches 1 / (K1 + 1) of it.
	 *
	 * @param {Object[]} pieces - buildExpression()'s pieces
	 * @param {String} table - The ftindex FTS5 table the expression runs against
	 * @return {Promise<Number>}
	 */
	async function _getCeiling(pieces, table) {
		let corpusSize = await Zotero.DB.valueQueryAsync(
			"SELECT COUNT(*) FROM ftindex." + table);
		let ceiling = 0;
		for (let piece of pieces) {
			let df = await Zotero.DB.valueQueryAsync(
				"SELECT COUNT(*) FROM ftindex." + table
					+ " WHERE " + table + " MATCH ?",
				[piece.match]
			);
			df = Math.max(0, Math.min(df, corpusSize));
			ceiling += piece.repetitions * Math.max(
				FTS5_MIN_IDF,
				Math.log((corpusSize - df + 0.5) / (df + 0.5))
			);
		}
		return ceiling * (FTS5_K1 + 1);
	}

	// What the content index says of the terms of the last query asked
	// about. Asking costs a query per term per index, and every matched item
	// asks the same of the same query.
	let _termStatsCache = null;

	async function _getTermStats(terms) {
		let key = terms.map(
			term => [term.type, term.text, !!term.prefix, term.group, term.member].join('\u0000')
		).join('\u0001');
		if (_termStatsCache && _termStatsCache.key === key) {
			return _termStatsCache.stats;
		}
		let stats = await _computeTermStats(terms);
		_termStatsCache = { key, stats };
		return stats;
	}

	// The terms a query is scored with: all but its function words
	async function _getScoringTerms(terms) {
		return (await _getTermStats(terms)).scoring;
	}

	// The documents each term is in, and the terms to score with: those that
	// aren't function words by COMMON_SHARE, each weighted by its smoothed
	// idf in the content index.
	//
	// @return {Promise<Object>} - { scoring, documents, scored }, the last
	//     two per term: the rowids it is in, and whether it is among `scoring`
	async function _computeTermStats(terms) {
		let scoring = [];
		let documents = [];
		// A word written in several alternatives is asked about once
		let asked = new Map();
		for (let term of terms) {
			let table = CONTENT_TABLES[term.type == 'cjk' ? 'cjk' : 'word'];
			let corpusSize = await Zotero.DB.valueQueryAsync(
				"SELECT COUNT(*) FROM ftindex." + table);
			let match = _termMatch(term);
			if (!asked.has(table + match)) {
				asked.set(table + match, new Set(corpusSize
					? await Zotero.DB.columnQueryAsync(
						"SELECT rowid FROM ftindex." + table
							+ " WHERE " + table + " MATCH ?",
						[match])
					: []));
			}
			let rowids = asked.get(table + match);
			documents.push(rowids);
			let df = Math.min(corpusSize, rowids.size);
			if (!corpusSize || df < COMMON_SHARE * corpusSize) {
				scoring.push({
					...term,
					weight: Math.log(1 + (corpusSize - df + 0.5) / (df + 0.5))
				});
			}
		}
		// A query of nothing but function words has only them to go by
		if (!scoring.length) {
			scoring = terms;
		}
		let scored = terms.map(term => scoring.some(
			other => other.type == term.type && other.text == term.text));
		return { scoring, documents, scored };
	}

	//
	// Documents
	//

	// Score the candidate documents in the content index, per family, as a
	// share of the most the query could earn there. A document counts only
	// where the query's terms occur close together, unless
	// skipProximityGuard is set. A group of alternatives is asked about one
	// alternative at a time and counts once, by the one a document says best.
	//
	// @return {Promise<Map>} - rowid -> share, the best across the families
	async function _scoreDocuments(terms, candidates, checkCancel, { skipProximityGuard = false } = {}) {
		let shares = new Map();
		let scoring = await _getScoringTerms(terms);
		let alone = terms.filter(term => term.group === undefined);
		let groups = _getAlternatives(terms);
		for (let [family, table] of Object.entries(CONTENT_TABLES)) {
			checkCancel();
			// rowid -> what the document earns, and the most one could
			let earned = new Map();
			let ceiling = 0;
			let matched = await _matchDocuments(alone, family, table, candidates);
			if (matched) {
				earned = matched.scores;
				ceiling = matched.ceiling;
			}
			for (let members of groups) {
				let alternatives = [];
				for (let member of members) {
					alternatives.push(await _matchDocuments(member, family, table, candidates));
				}
				alternatives = alternatives.filter(Boolean);
				if (!alternatives.length) {
					continue;
				}
				// A group is worth its most common alternative: what it
				// takes to satisfy it
				let worth = Math.min(...alternatives.map(alternative => alternative.ceiling));
				ceiling += worth;
				let best = new Map();
				for (let alternative of alternatives) {
					for (let [rowid, score] of alternative.scores) {
						let share = Math.min(1, score / alternative.ceiling);
						if (!(best.get(rowid) >= share)) {
							best.set(rowid, share);
						}
					}
				}
				for (let [rowid, share] of best) {
					earned.set(rowid, (earned.get(rowid) || 0) + worth * share);
				}
			}
			if (!earned.size) {
				continue;
			}
			let proximity = skipProximityGuard
				? null
				: Zotero.Lexical.buildProximityExpression(
					scoring.filter(term => term.group === undefined), family);
			if (proximity) {
				let close = new Set(await Zotero.DB.columnQueryAsync(
					"SELECT rowid FROM ftindex." + table
						+ " WHERE " + table + " MATCH ?",
					[proximity]
				));
				earned = new Map([...earned].filter(([rowid]) => close.has(rowid)));
				if (!earned.size) {
					continue;
				}
			}
			// The ceiling normally bounds a score, but a query whose every
			// term is past FTS5's idf floor is scored entirely in clamped
			// units the ceiling can only approximate, so the strongest
			// document stands in where it falls short and the fractions
			// stay inside 0-1.
			let scale = Math.max(ceiling, ...earned.values());
			if (!scale) {
				continue;
			}
			for (let [rowid, score] of earned) {
				let share = Math.min(1, score / scale);
				if (!(shares.get(rowid) >= share)) {
					shares.set(rowid, share);
				}
			}
		}
		return shares;
	}

	// The candidate documents some terms match in one index, with BM25's
	// score of each and the most the terms could score there.
	//
	// @return {Promise<Object|null>} - { scores, ceiling }, scores mapping
	//     rowid -> score; null when the terms have nothing for the family
	async function _matchDocuments(terms, family, table, candidates) {
		let built = Zotero.Lexical.buildExpression(terms, family);
		if (!built) {
			return null;
		}
		// The MATCH runs unconstrained and the candidate filter is applied
		// here: a full scan for a common term costs milliseconds, while
		// constraining the same MATCH to a rowid set makes FTS5 evaluate
		// the expression per row, which at library scale costs seconds.
		let rows = await Zotero.DB.queryAsync(
			"SELECT rowid, bm25(" + table + ") AS score FROM ftindex." + table
				+ " WHERE " + table + " MATCH ?",
			[built.expression]
		);
		// bm25() is negative, better more negative
		let scores = new Map(rows.filter(row => candidates.has(row.rowid))
			.map(row => [row.rowid, -row.score]));
		return { scores, ceiling: await _getCeiling(built.pieces, table) };
	}

	// Two pieces of evidence for one item, combined: each fills the share of
	// doubt the other leaves, so both together beat either alone and never
	// exceed 1
	function _either(a, b) {
		return 1 - (1 - a) * (1 - b);
	}

	//
	// Short texts
	//

	// A word that reads as a year, which the date fields match exactly
	function _isYearTerm(term) {
		return term.type == 'word' && /^[12]\d{3}$/.test(term.text);
	}

	function _newMatchRecord() {
		return {
			fields: new Set(),
			creators: new Set(),
			tags: new Set(),
			note: false,
			annotation: false,
			content: false,
			// The terms the short texts were scored with, for marking the
			// same matches the score counted
			terms: null,
			// The texts of the query's terms the item carries
			matched: []
		};
	}

	// Score the candidates' short texts by weighted coverage: the summed
	// weight of the terms a text carries, each by the factor of the best
	// kind it matched in, over the summed weight of the query. A term's
	// weight is its smoothed idf over the library's top-level items. A pair
	// of words written and found together adds PAIR_WEIGHT of a word, and a
	// group of alternatives counts once, by the one a text says best.
	//
	// @return {Promise<Object>} - { results, hits }: results maps itemID ->
	//     { score, record }, the record being where the item matched; hits
	//     gives, per term, the items carrying it
	async function _scoreShortTexts(terms, itemIDs, checkCancel) {
		let results = new Map();
		let libraryIDs = _getLibraryIDs(itemIDs);
		if (!libraryIDs.length) {
			return { results, hits: terms.map(() => new Map()) };
		}
		let candidates = new Set(itemIDs);
		let poolSize = await _getPoolSize(libraryIDs);
		// A word written in several alternatives is looked up once
		let lookups = [];
		let looked = new Map();
		for (let term of terms) {
			checkCancel();
			let key = term.type + _termMatch(term);
			if (!looked.has(key)) {
				looked.set(key, await _lookupShortTexts(term, libraryIDs));
			}
			lookups.push(looked.get(key));
		}
		let { scored } = await _getTermStats(terms);
		let scoring = terms.map((term, i) => {
			let df = _countTopLevel(lookups[i].keys());
			return {
				term,
				hits: lookups[i],
				idf: Math.log(1 + (poolSize - df + 0.5) / (df + 0.5))
			};
		}).filter((entry, i) => scored[i]);
		let stats = { results, hits: lookups };
		// The pairs of words the query wrote together, where both score
		let pairs = [];
		for (let [first, a] of scoring.entries()) {
			for (let next of a.term.next || []) {
				let second = scoring.findIndex(b => b.term.type == 'word' && b.term.text == next
					&& b.term.group === a.term.group && b.term.member === a.term.member);
				if (second >= 0) {
					pairs.push({
						first,
						second,
						phrase: a.term.text + ' ' + next,
						idf: (a.idf + scoring[second].idf) / 2
					});
				}
			}
		}
		// The terms and pairs counted on their own, and each group's
		// alternatives, of which the one a text says best counts
		let alone = { terms: [], pairs: [] };
		let groups = new Map();
		let unitOf = (i) => {
			let { group, member } = scoring[i].term;
			if (group === undefined) {
				return alone;
			}
			let members = groups.get(group) || groups.set(group, new Map()).get(group);
			return members.get(member) || members.set(member, { terms: [], pairs: [] }).get(member);
		};
		scoring.forEach((entry, i) => unitOf(i).terms.push(i));
		pairs.forEach(pair => unitOf(pair.first).pairs.push(pair));
		let weightOf = unit => unit.terms.reduce((sum, i) => sum + scoring[i].idf, 0)
			+ PAIR_WEIGHT * unit.pairs.reduce((sum, pair) => sum + pair.idf, 0);
		// A group is worth its most common alternative: what it takes to
		// satisfy it
		let worths = new Map([...groups].map(
			([group, members]) => [group, Math.min(...[...members.values()].map(weightOf))]
		));
		let ceiling = weightOf(alone) + [...worths.values()].reduce((sum, worth) => sum + worth, 0);
		if (!ceiling) {
			return stats;
		}
		let scoringTerms = scoring.map(entry => entry.term);
		// Per candidate: the kinds each term matched in, and the texts
		// matched per kind, for finding the pairs in them
		let matched = new Map();
		for (let [i, entry] of scoring.entries()) {
			for (let [itemID, hit] of entry.hits) {
				if (!candidates.has(itemID)) {
					continue;
				}
				let item = matched.get(itemID);
				if (!item) {
					item = {
						kinds: new Map(),
						texts: new Map(),
						record: { ..._newMatchRecord(), terms: scoringTerms }
					};
					matched.set(itemID, item);
				}
				item.kinds.set(i, _bestKind(hit.kinds));
				for (let [kind, texts] of hit.texts) {
					let known = item.texts.get(kind) || new Set();
					for (let text of texts) {
						known.add(text);
					}
					item.texts.set(kind, known);
				}
				_mergeMatchRecord(item.record, hit.record);
			}
		}
		let earnedOf = (unit, item) => {
			let earned = 0;
			for (let i of unit.terms) {
				if (item.kinds.has(i)) {
					earned += scoring[i].idf * KIND_FACTORS[item.kinds.get(i)];
				}
			}
			for (let pair of unit.pairs) {
				if (!item.kinds.has(pair.first) || !item.kinds.has(pair.second)) {
					continue;
				}
				let kind = _bestKind([...item.texts]
					.filter(([, texts]) => [...texts].some(text => _countPhrase(text, pair.phrase)))
					.map(([kind]) => kind));
				if (kind) {
					earned += PAIR_WEIGHT * pair.idf * KIND_FACTORS[kind];
				}
			}
			return earned;
		};
		for (let [itemID, item] of matched) {
			let earned = earnedOf(alone, item);
			for (let [group, members] of groups) {
				let share = Math.max(...[...members.values()].map(
					member => earnedOf(member, item) / weightOf(member)
				));
				earned += worths.get(group) * share;
			}
			results.set(itemID, { score: Math.min(1, earned / ceiling), record: item.record });
		}
		return stats;
	}

	// The kind worth the most of those given, or null for none
	function _bestKind(kinds) {
		let best = null;
		for (let kind of kinds) {
			if (!best || KIND_FACTORS[kind] > KIND_FACTORS[best]) {
				best = kind;
			}
		}
		return best;
	}

	function _mergeMatchRecord(into, from) {
		for (let key of ['fields', 'creators', 'tags']) {
			for (let value of from[key]) {
				into[key].add(value);
			}
		}
		into.note = into.note || from.note;
		into.annotation = into.annotation || from.annotation;
	}

	// The libraries the candidates are in, from the loaded items: the
	// candidates come from a view, whose items are loaded
	function _getLibraryIDs(itemIDs) {
		let libraryIDs = new Set();
		for (let itemID of itemIDs) {
			let item = Zotero.Items.get(itemID);
			if (item) {
				libraryIDs.add(item.libraryID);
			}
		}
		return [...libraryIDs];
	}

	// The number of top-level items in the libraries -- what a term's
	// document frequency is counted against
	async function _getPoolSize(libraryIDs) {
		return Zotero.DB.valueQueryAsync(
			"SELECT COUNT(*) FROM items WHERE libraryID IN (" + libraryIDs.join(',') + ") "
				+ "AND itemTypeID<>? "
				+ "AND itemID NOT IN (SELECT itemID FROM itemAttachments WHERE parentItemID IS NOT NULL) "
				+ "AND itemID NOT IN (SELECT itemID FROM itemNotes WHERE parentItemID IS NOT NULL)",
			[Zotero.ItemTypes.getID('annotation')]
		);
	}

	// How many distinct top-level items a set of matched items reaches
	function _countTopLevel(itemIDs) {
		let topLevel = new Set();
		for (let itemID of itemIDs) {
			let item = Zotero.Items.get(itemID);
			topLevel.add(item ? item.topLevelItem.id : itemID);
		}
		return topLevel.size;
	}

	function _normalize(text) {
		return Zotero.Utilities.Internal.normalizeForSearch(text || '') || '';
	}

	// The LIKE pattern finding a term's text anywhere in a value: the coarse
	// filter the data tables answer, refined by matching the term properly
	// in the values returned
	function _likePattern(text) {
		return '%' + text.replace(/[\\%_]/g, '\\$&') + '%';
	}

	// The kind of short text a field is, or 'year' when a year term starts
	// a date field's value. Null when a date field holds something else.
	let _fieldKinds = null;
	function _fieldKind(fieldID, term, value) {
		if (!_fieldKinds) {
			let kinds = new Map();
			let name = (fieldName, kind) => kinds.set(Zotero.ItemFields.getID(fieldName), kind);
			let base = (fieldName, kind) => {
				name(fieldName, kind);
				for (let id of Zotero.ItemFields.getTypeFieldsFromBase(fieldName) || []) {
					kinds.set(id, kind);
				}
			};
			base('title', 'title');
			base('publicationTitle', 'publication');
			base('date', 'date');
			name('shortTitle', 'publication');
			name('abstractNote', 'abstract');
			name('citationKey', 'citationKey');
			_fieldKinds = kinds;
		}
		let kind = _fieldKinds.get(fieldID) || 'field';
		if (kind == 'date') {
			return _isYearTerm(term) && value.startsWith(term.text) ? 'year' : null;
		}
		return kind;
	}

	// Every item in the libraries a term matches in a short text, with what
	// it matched. The data tables are asked with LIKE for the term's text
	// anywhere in a value, and each returned value is then matched the way
	// the term matches. Notes go through the note index's own predicate;
	// terms it can't answer don't search notes.
	//
	// @return {Promise<Map>} - itemID -> { kinds, texts, record }: the kinds
	//     matched, the normalized texts matched per kind, and the match
	//     record (see scoreItemIDs())
	async function _lookupShortTexts(term, libraryIDs) {
		let hits = new Map();
		let hit = (itemID) => {
			let entry = hits.get(itemID);
			if (!entry) {
				entry = { kinds: new Set(), texts: new Map(), record: _newMatchRecord() };
				hits.set(itemID, entry);
			}
			return entry;
		};
		let add = (itemID, kind, text) => {
			let entry = hit(itemID);
			entry.kinds.add(kind);
			let texts = entry.texts.get(kind) || new Set();
			texts.add(text);
			entry.texts.set(kind, texts);
			return entry;
		};
		let matches = text => _countTerm(term, _scanText(text)) > 0;
		let inLibraries = "I.libraryID IN (" + libraryIDs.join(',') + ")";
		let pattern = _likePattern(term.text);

		let rows = await Zotero.DB.queryAsync(
			"SELECT ID.itemID, ID.fieldID, COALESCE(IDV.valueNormalized, IDV.value) AS value "
				+ "FROM itemData ID JOIN itemDataValues IDV USING (valueID) "
				+ "JOIN items I USING (itemID) "
				+ "WHERE " + inLibraries + " "
				+ "AND COALESCE(IDV.valueNormalized, IDV.value) LIKE ? ESCAPE '\\'",
			[pattern]
		);
		for (let row of rows) {
			let value = _normalize(String(row.value));
			let kind = _fieldKind(row.fieldID, term, value);
			if (!kind || (kind != 'year' && !matches(value))) {
				continue;
			}
			add(row.itemID, kind, value).record.fields.add(row.fieldID);
		}

		rows = await Zotero.DB.queryAsync(
			"SELECT IC.itemID, IC.orderIndex, "
				+ "COALESCE(C.firstNameNormalized, C.firstName) AS firstName, "
				+ "COALESCE(C.lastNameNormalized, C.lastName) AS lastName "
				+ "FROM itemCreators IC JOIN creators C USING (creatorID) "
				+ "JOIN items I USING (itemID) "
				+ "WHERE " + inLibraries + " "
				+ "AND (COALESCE(C.lastNameNormalized, C.lastName) LIKE ? ESCAPE '\\' "
				+ "OR COALESCE(C.firstNameNormalized, C.firstName) LIKE ? ESCAPE '\\')",
			[pattern, pattern]
		);
		for (let row of rows) {
			let name = _normalize([row.firstName, row.lastName].filter(Boolean).join(' '));
			if (!matches(name)) {
				continue;
			}
			add(row.itemID, 'creator', name).record.creators.add(row.orderIndex);
		}

		rows = await Zotero.DB.queryAsync(
			"SELECT IT.itemID, IT.tagID, COALESCE(T.nameNormalized, T.name) AS name "
				+ "FROM itemTags IT JOIN tags T USING (tagID) JOIN items I USING (itemID) "
				+ "WHERE " + inLibraries + " "
				+ "AND COALESCE(T.nameNormalized, T.name) LIKE ? ESCAPE '\\'",
			[pattern]
		);
		for (let row of rows) {
			let name = _normalize(row.name);
			if (!matches(name)) {
				continue;
			}
			add(row.itemID, 'tag', name).record.tags.add(row.tagID);
		}

		rows = await Zotero.DB.queryAsync(
			"SELECT IA.itemID, COALESCE(IA.textNormalized, IA.text) AS text, "
				+ "COALESCE(IA.commentNormalized, IA.comment) AS comment "
				+ "FROM itemAnnotations IA JOIN items I USING (itemID) "
				+ "WHERE " + inLibraries + " "
				+ "AND (COALESCE(IA.textNormalized, IA.text) LIKE ? ESCAPE '\\' "
				+ "OR COALESCE(IA.commentNormalized, IA.comment) LIKE ? ESCAPE '\\')",
			[pattern, pattern]
		);
		for (let row of rows) {
			for (let text of [row.text, row.comment]) {
				text = _normalize(text);
				if (text && matches(text)) {
					add(row.itemID, 'annotation', text).record.annotation = true;
				}
			}
		}

		if (term.type != 'word' || Zotero.FullText.canSearchNotes(term.text)) {
			let noteIDs = await _lookupNotes(term, libraryIDs, pattern);
			if (noteIDs.length) {
				let texts = await Zotero.FullText.getNoteSearchTexts(noteIDs);
				for (let [itemID, text] of texts) {
					if (!text || !matches(text)) {
						continue;
					}
					add(itemID, 'note', text).record.note = true;
				}
			}
		}
		return hits;
	}

	// The notes in the libraries whose text may contain a term: by the note
	// index's predicate, or by a scan of the stored notes while the index
	// is still being built. A note the index has no record of at all -- not
	// even the stale marker a save writes -- is scanned as stored too.
	async function _lookupNotes(term, libraryIDs, pattern) {
		let noteMatch = await Zotero.FullText.getNoteContentSQL(term.text);
		// The predicate names itemID unqualified, so no join
		let sql = "SELECT itemID FROM itemNotes WHERE itemID IN "
			+ "(SELECT itemID FROM items WHERE libraryID IN (" + libraryIDs.join(',') + ")) AND ";
		let scan = "note LIKE ? ESCAPE '\\'";
		if (noteMatch) {
			return Zotero.DB.columnQueryAsync(
				sql + "(" + noteMatch.sql + " OR (itemID NOT IN "
					+ "(SELECT itemID FROM ftindex.fulltextNoteIndexState) AND " + scan + "))",
				[...noteMatch.params, pattern]
			);
		}
		return Zotero.DB.columnQueryAsync(sql + scan, [pattern]);
	}

	// A CJK run's overlapping 2-grams, joined with spaces -- built the same
	// way the index builds them (see getCJKBigrams() in fulltext.js), which
	// is what makes them match. Null for a single character, which has none.
	function _getBigrams(run) {
		if (run.length < 2) {
			return null;
		}
		let bigrams = [];
		for (let i = 0; i < run.length - 1; i++) {
			bigrams.push(run.substr(i, 2));
		}
		return bigrams.join(' ');
	}

	// A text prepared for term counting: its token stream (word tokens and
	// CJK runs, in text order) and the normalized text itself, which is what
	// CJK terms and phrases match against
	function _scanText(text) {
		let tokens = [];
		for (let match of text.matchAll(TOKEN_RE)) {
			tokens.push(match.groups.cjk || match.groups.word);
		}
		return { text, tokens };
	}

	// Occurrences of a term in a scanned text, counted the way the indexes
	// match it: a word as a whole token (a prefix term by its completions), a
	// CJK run contiguously, a phrase literally (see _countPhrase())
	function _countTerm(term, scan) {
		if (term.type == 'cjk') {
			let count = 0;
			let index = scan.text.indexOf(term.text);
			while (index != -1) {
				count++;
				index = scan.text.indexOf(term.text, index + term.text.length);
			}
			return count;
		}
		if (term.type == 'phrase') {
			return _countPhrase(scan.text, term.text);
		}
		if (term.prefix) {
			return scan.tokens.filter(token => token.startsWith(term.text)).length;
		}
		return scan.tokens.filter(token => token === term.text).length;
	}

	// Occurrences of a phrase in normalized text: literal, except that
	// whitespace and hyphen runs separate its words interchangeably, as
	// findTextInString() in fulltext.js collapses them. Word boundaries hold
	// at both ends.
	function _countPhrase(text, phrase) {
		let collapsed = text.replace(/[\s-]+/g, ' ');
		let count = 0;
		let index = collapsed.indexOf(phrase);
		while (index != -1) {
			let before = index > 0 ? collapsed[index - 1] : '';
			let after = collapsed[index + phrase.length] || '';
			if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) {
				count++;
			}
			index = collapsed.indexOf(phrase, index + 1);
		}
		return count;
	}

	// The texts an item can match a query in, per its type, labeled with the
	// source names excerpts report: a regular item's title, abstract,
	// creators, tags, date and venue, a note's plain text, an annotation's
	// passage and comment, a file attachment's extracted fulltext from its
	// cache file
	async function _getSourceTexts(item) {
		let sources = [];
		if (item.isAnnotation()) {
			for (let text of [item.annotationText, item.annotationComment]) {
				if (text) {
					sources.push({ source: 'annotation', text });
				}
			}
		}
		else if (item.isNote()) {
			let note = item.getNote();
			if (note) {
				let parserUtils = Cc["@mozilla.org/parserutils;1"]
					.getService(Ci.nsIParserUtils);
				let text = parserUtils.convertToPlainText(note,
					Ci.nsIDocumentEncoder.OutputRaw, 0);
				if (text) {
					sources.push({ source: 'note', text });
				}
			}
		}
		else if (item.isFileAttachment()) {
			let cacheFile = Zotero.FullText.getItemCacheFile(item).path;
			if (await IOUtils.exists(cacheFile)) {
				let text = await Zotero.File.getContentsAsync(cacheFile);
				if (text) {
					sources.push({ source: 'content', text });
				}
			}
		}
		else if (item.isRegularItem()) {
			let title = item.getField('title', false, true);
			if (title) {
				// Titles can carry the supported formatting tags; the excerpt
				// shows -- and locates matches in -- the visible text
				sources.push({
					source: 'title',
					text: title.replace(Zotero.Utilities.Internal._searchFormattingTagRE, '')
				});
			}
			let abstract = item.getField('abstractNote');
			if (abstract) {
				sources.push({ source: 'abstract', text: abstract });
			}
			for (let creator of item.getCreators()) {
				let name = [creator.firstName, creator.lastName].filter(Boolean).join(' ');
				if (name) {
					sources.push({ source: 'creator', text: name });
				}
			}
			for (let { tag } of item.getTags()) {
				sources.push({ source: 'tag', text: tag });
			}
			let date = item.getField('date');
			if (date) {
				sources.push({ source: 'date', text: date });
			}
			let publication = item.getField('publicationTitle', false, true);
			if (publication) {
				sources.push({ source: 'publication', text: publication });
			}
		}
		return sources;
	}

	// Cut a source text into up to `limit` excerpts around its term matches,
	// each window greedily covering the most distinct terms not yet shown.
	// Returns [{ source, text, ranges, shown }], where ranges are [start, end)
	// pairs relative to the excerpt's text and shown is how many distinct
	// terms the excerpt shows, for ordering excerpts across sources.
	function _excerptSource(source, text, terms, limit) {
		let matches = _findTermMatches(text, terms);
		let excerpts = [];
		let remaining = matches;
		while (remaining.length && excerpts.length < limit) {
			let best = null;
			for (let i = 0; i < remaining.length; i++) {
				let bounds = _windowBounds(text, remaining, i);
				let inside = matches.filter(
					m => m.start >= bounds.start && m.end <= bounds.end
				);
				let shown = _countNamed([...new Set(inside.map(m => m.term))]);
				if (!best || shown > best.shown) {
					best = { bounds, inside, shown };
				}
			}
			excerpts.push(_makeExcerpt(source, text, best));
			let left = remaining.filter(
				m => m.start < best.bounds.start || m.end > best.bounds.end
			);
			// A match wider than the window sits outside every window's
			// bounds; nothing can show it, so drop it
			if (left.length == remaining.length) {
				left = remaining.slice(1);
			}
			remaining = left;
		}
		return excerpts;
	}

	// The window that shows the run of matches starting at matches[first]:
	// EXCERPT_WINDOW characters holding that match and as many of the
	// following ones as fit, centered on them, clamped to the text, and
	// nudged outward (a little) so it doesn't cut into a word
	function _windowBounds(text, matches, first) {
		let anchor = matches[first];
		let last = anchor;
		for (let i = first + 1; i < matches.length; i++) {
			if (matches[i].end - anchor.start > EXCERPT_WINDOW) {
				break;
			}
			last = matches[i];
		}
		let slack = Math.max(0, EXCERPT_WINDOW - (last.end - anchor.start));
		let start = Math.max(0, anchor.start - Math.floor(slack / 2));
		let end = Math.min(text.length, start + EXCERPT_WINDOW);
		start = Math.max(0, Math.min(start, end - EXCERPT_WINDOW));
		let budget = 20;
		while (start > 0 && budget-- && !/\s/.test(text[start - 1])) {
			start--;
		}
		budget = 20;
		while (end < text.length && budget-- && !/\s/.test(text[end])) {
			end++;
		}
		return { start, end };
	}

	// One excerpt: the window's text with ellipses where it cuts into the
	// source, and its matches as merged ranges relative to that text
	function _makeExcerpt(source, text, { bounds, inside, shown }) {
		let prefix = bounds.start > 0 ? '…' : '';
		let suffix = bounds.end < text.length ? '…' : '';
		let ranges = _mergeRanges(inside.map(
			m => [m.start - bounds.start + prefix.length, m.end - bounds.start + prefix.length]
		));
		return {
			source,
			text: prefix + text.slice(bounds.start, bounds.end) + suffix,
			ranges,
			shown
		};
	}

	// Sorted, non-overlapping [start, end) ranges: overlapping and touching
	// input ranges (a word matched by two terms, say) merge into one
	function _mergeRanges(ranges) {
		ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
		let merged = [];
		for (let range of ranges) {
			let previous = merged[merged.length - 1];
			if (previous && range[0] <= previous[1]) {
				previous[1] = Math.max(previous[1], range[1]);
			}
			else {
				merged.push([range[0], range[1]]);
			}
		}
		return merged;
	}

	// How much of the query text[start, end) says: the summed weights of the
	// distinct terms matched wholly inside it, a group of alternatives
	// weighing once, as the one said best
	function _termWeight(matches, start, end) {
		let said = new Set();
		for (let match of matches) {
			if (match.start >= start && match.end <= end) {
				said.add(match.term);
			}
		}
		let weightOf = terms => terms.reduce((sum, term) => sum + (term.weight ?? 1), 0);
		let terms = [...said];
		return weightOf(terms.filter(term => term.group === undefined))
			+ _getAlternatives(terms).reduce((sum, members) => sum + Math.max(...members.map(weightOf)), 0);
	}

	// The sentence where the query's terms weigh the most, the first on a
	// tie, or null when none holds a match
	function _heaviestSentence(matches, sentences) {
		let best = null;
		let bestWeight = 0;
		for (let sentence of sentences) {
			let weight = _termWeight(matches, sentence.start, sentence.end);
			if (weight > bestWeight) {
				best = sentence;
				bestWeight = weight;
			}
		}
		return best;
	}

	// The run of whole words at least `width` long in a sentence where the
	// query's terms weigh the most, the one with its matches nearest its
	// middle on a tie
	function _heaviestLine(text, matches, sentence, width) {
		let words = [...text.slice(sentence.start, sentence.end).matchAll(/\S+/g)].map((word) => {
			let start = sentence.start + word.index;
			return { start, end: start + word[0].length };
		});
		let best = null;
		for (let i = 0, j = 0; i < words.length; i++) {
			j = Math.max(j, i);
			while (j < words.length && words[j].end - words[i].start < width) {
				j++;
			}
			// Runs from later words fall short of the width
			if (j == words.length) {
				break;
			}
			let start = words[i].start;
			let end = words[j].end;
			let inside = matches.filter(match => match.start >= start && match.end <= end);
			let weight = _termWeight(inside, start, end);
			let offset = inside.length
				? Math.abs((inside[0].start + inside[inside.length - 1].end) - (start + end)) / 2
				: Infinity;
			if (!best || weight > best.weight || (weight == best.weight && offset < best.offset)) {
				best = { start, end, weight, offset };
			}
		}
		if (!best) {
			return { start: sentence.start, end: sentence.end, startsSentence: true };
		}
		return { start: best.start, end: best.end, startsSentence: best.start == sentence.start };
	}

	// Where each term matches in a text, as [{ start, end, term }] in text
	// order, matched as _countTerm() counts. Runs over a normalized copy
	// mapped back to the original, so the ranges mark the text as written.
	function _findTermMatches(text, terms) {
		let { normalized, map } = _mapNormalized(text);
		let matches = [];
		let words = terms.filter(term => term.type == 'word');
		if (words.length) {
			let tokens = [...normalized.matchAll(TOKEN_RE)]
				.map(match => ({ text: match.groups.word, index: match.index }));
			for (let token of tokens) {
				if (!token.text) {
					continue;
				}
				for (let term of words) {
					if (term.prefix ? token.text.startsWith(term.text) : token.text === term.text) {
						matches.push({
							start: map[token.index],
							end: map[token.index + token.text.length],
							term
						});
					}
				}
			}
		}
		for (let term of terms) {
			if (term.type == 'cjk') {
				let index = normalized.indexOf(term.text);
				while (index != -1) {
					matches.push({
						start: map[index],
						end: map[index + term.text.length],
						term
					});
					index = normalized.indexOf(term.text, index + term.text.length);
				}
			}
			else if (term.type == 'phrase') {
				matches.push(..._findPhraseMatches(normalized, map, term));
			}
		}
		matches.sort((a, b) => a.start - b.start || a.end - b.end);
		return matches;
	}

	// A normalized copy of a text with a map from every normalized position,
	// and one past the end, back to the original position. Normalized per
	// character, which rarely differs from the whole-string form; a
	// divergence costs a highlight, never a match.
	function _mapNormalized(text) {
		let normalized = '';
		let map = [];
		let position = 0;
		for (let char of text) {
			// ASCII normalizes to its own lowercase, so skip the full pipeline
			let folded = char.codePointAt(0) < 128
				? char.toLowerCase()
				: (Zotero.Utilities.Internal.normalizeForSearch(char) || '');
			for (let i = 0; i < folded.length; i++) {
				map.push(position);
			}
			normalized += folded;
			position += char.length;
		}
		map.push(text.length);
		return { normalized, map };
	}

	// Phrase occurrences located the way _countPhrase() counts them --
	// whitespace and hyphen runs interchangeable, word boundaries at both
	// ends -- with each occurrence mapped from the collapsed text through the
	// normalized text back to original positions
	function _findPhraseMatches(normalized, map, term) {
		let collapsed = '';
		let collapsedMap = [];
		let i = 0;
		while (i < normalized.length) {
			collapsedMap.push(i);
			if (/[\s-]/.test(normalized[i])) {
				collapsed += ' ';
				do {
					i++;
				}
				while (i < normalized.length && /[\s-]/.test(normalized[i]));
			}
			else {
				collapsed += normalized[i];
				i++;
			}
		}
		collapsedMap.push(normalized.length);
		let matches = [];
		let index = collapsed.indexOf(term.text);
		while (index != -1) {
			let before = index > 0 ? collapsed[index - 1] : '';
			let after = collapsed[index + term.text.length] || '';
			if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) {
				// A phrase ends on a word character, so the last collapsed
				// character is a single normalized one and its exclusive end
				// is the next normalized position
				let start = map[collapsedMap[index]];
				let end = map[collapsedMap[index + term.text.length - 1] + 1];
				matches.push({ start, end, term });
			}
			index = collapsed.indexOf(term.text, index + 1);
		}
		return matches;
	}
};
