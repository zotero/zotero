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
 * Zotero.BestMatch -- best-match search: scoring a set of items by relevance
 * to a query. The lexical engine (Zotero.Lexical) always scores; with a
 * semantic model enabled (Zotero.Embeddings), both score and their rankings
 * are fused, so an item can match by its words, by its meaning, or --
 * ranking highest -- by both. A query can also name one engine to rank with.
 */
Zotero.BestMatch = new function () {
	// The constant in a Reciprocal Rank Fusion contribution, 1 / (RRF_K +
	// rank): high enough that a handful of rank positions in one engine
	// can't drown out the other engine's opinion entirely
	const RRF_K = 60;
	// About a line: what a passage is quoted down to for a one-line preview
	const SNIPPET_CHARS = 150;
	// A sentence longer than this is quoted as a line of its words rather
	// than whole
	const LONG_SENTENCE_CHARS = 200;
	// The shortest stretch of sentences the static model weighs on its own
	const MIN_UNIT_CHARS = 60;
	// Passages of an item shown before the rest are asked for
	const MAX_QUOTED_PASSAGES = 3;
	// Previews derived before scoring resolves, in screen order: enough to
	// cover the top of the results. The rest are derived only when asked
	// for (see Session#request()), since reading every matched item's text
	// takes far longer than the ranking.
	const PRELOADED_MATCH_PREVIEWS = 10;
	// Items past the ones in view whose previews are derived with them, so
	// scrolling reaches rows already filled
	const PREVIEW_LOOKAHEAD = 20;
	// How long requested previews accumulate before the consumer hears
	// about them, so filling redraws the view about twice a second rather
	// than once per item
	const PREVIEW_BATCH_INTERVAL = 500;
	// A query with more lexical terms than this is a passage, not a list of
	// words: what the lexical engine makes of it is noise, so a hybrid
	// ranking leaves it to the semantic engine alone
	const LONG_QUERY_TERMS = 10;

	this.MAX_QUOTED_PASSAGES = MAX_QUOTED_PASSAGES;
	this.PRELOADED_MATCH_PREVIEWS = PRELOADED_MATCH_PREVIEWS;

	let _sentenceSegmenter = null;

	//
	// Errors
	//

	/**
	 * Thrown when scoring is abandoned via the shouldCancel callback -- e.g.
	 * because a newer query superseded the one being scored
	 */
	this.ScoringCancelledError = class extends Error {
		constructor(message = 'Scoring cancelled') {
			super(message);
			this.name = 'BestMatchScoringCancelledError';
		}
	};

	// The semantic engine joins the ranking whenever a model is enabled; the
	// lexical engine always ranks
	function _useSemantic() {
		return Zotero.Embeddings.isEnabled();
	}

	function _hasPreviews(itemID) {
		return !!Zotero.Items.get(itemID)?.isFileAttachment?.();
	}

	// The passages one engine kept of an item's, its strongest first
	function _byEngine(entries, engine) {
		return entries
			.filter(entry => entry.fractions?.[engine] > 0)
			.sort((a, b) => b.fractions[engine] - a.fractions[engine]);
	}

	function _isLongQuery(queryText) {
		return Zotero.Lexical.parseQuery(queryText || '').length > LONG_QUERY_TERMS;
	}

	// A query's two parts: `terms` for the lexical engine and `text` for the
	// semantic one. Text as typed is both; a part a caller of the two-part
	// form left out is null, and its engine isn't asked.
	function _queryParts(query) {
		if (query && typeof query == 'object') {
			return { terms: query.terms ?? null, text: query.text ?? null };
		}
		return { terms: query || '', text: query || '' };
	}

	// The lexical engine's match records for the items that survived the
	// margin cut
	function _keep(matches, scores) {
		return new Map([...matches].filter(([itemID]) => scores.has(itemID)));
	}

	// An engine's scores as 0-1 fractions for showing: the measure it reads
	// on, held within the bar
	function _clamped(scores, toFraction) {
		return new Map([...scores].map(
			([itemID, score]) => [itemID, Math.min(1, Math.max(0, toFraction(score)))]
		));
	}

	// The semantic engine's part of a result: each kept item's measure on
	// the display band, held within the bar as `scores` and as it stands
	// as `strengths`
	function _semanticPart(kept) {
		return {
			scores: _clamped(kept, _semanticFraction),
			strengths: new Map([...kept].map(
				([itemID, score]) => [itemID, _semanticFraction(score)]
			))
		};
	}

	// A ranking held to its `limit` best top-level items, each placed by the
	// highest score at or beneath it and kept with everything scored
	// beneath it. Each engine's part is held to the same items.
	function _keepTop(result, limit) {
		if (!limit) {
			return result;
		}
		let topOf = itemID => Zotero.Items.get(itemID)?.topLevelItem.id ?? itemID;
		let best = new Map();
		for (let [itemID, score] of result.scores) {
			let top = topOf(itemID);
			if (!(best.get(top) >= score)) {
				best.set(top, score);
			}
		}
		if (best.size <= limit) {
			return result;
		}
		let kept = new Set([...best].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([top]) => top));
		let scores = new Map([...result.scores].filter(([itemID]) => kept.has(topOf(itemID))));
		return {
			scores,
			lexical: {
				...result.lexical,
				scores: _keep(result.lexical.scores, scores),
				matches: _keep(result.lexical.matches, scores)
			},
			semantic: {
				scores: _keep(result.semantic.scores, scores),
				strengths: _keep(result.semantic.strengths, scores)
			}
		};
	}

	// The lexical engine's result as the whole ranking (see scoreItemIDs()),
	// its tail cut against its strongest match
	function _lexicalOnly(lexical, margin) {
		let scores = _nearTop(lexical.scores, share => share, margin);
		return {
			scores,
			lexical: {
				scores: _clamped(scores, share => share),
				matches: _keep(lexical.matches, scores),
				terms: lexical.terms
			},
			semantic: _semanticPart(new Map())
		};
	}

	// Rank scored items, lifting each item's score onto its ancestors first,
	// so an item ranks by the best match at or beneath it. Equal scores get
	// equal ranks, leaving tied rows to the consumer's secondary sort.
	function _rankScores(scores) {
		let effectiveScores = new Map(scores);
		for (let [itemID, score] of scores) {
			let parentItemID = Zotero.Items.get(itemID)?.parentItemID;
			while (parentItemID) {
				let current = effectiveScores.get(parentItemID);
				if (current === undefined || score > current) {
					effectiveScores.set(parentItemID, score);
				}
				parentItemID = Zotero.Items.get(parentItemID)?.parentItemID;
			}
		}
		let rankOfScore = new Map(
			[...new Set(effectiveScores.values())].sort((a, b) => b - a)
				.map((score, i) => [score, i + 1])
		);
		let ranks = new Map();
		for (let [itemID, score] of effectiveScores) {
			let item = Zotero.Items.get(itemID);
			if (item) {
				ranks.set(item.treeViewID, rankOfScore.get(score));
			}
		}
		return { ranks, effectiveScores };
	}

	/**
	 * Whether a query has anything for best-match search to rank by. The
	 * lexical engine needs at least one scoring unit; the semantic engine
	 * can embed any text its normalization leaves standing, when a model is
	 * enabled. Callers treat a query that fails this as no active search.
	 *
	 * @param {String|Object} query - See scoreItemIDs()
	 * @param {String} [engine='hybrid'] - 'hybrid', 'lexical' or 'semantic'
	 *     (see scoreItemIDs())
	 * @return {Boolean}
	 */
	this.isSearchableQuery = function (query, engine = 'hybrid') {
		let { terms, text } = _queryParts(query);
		let lexical = terms !== null && !!Zotero.Lexical.parseQuery(terms).length;
		let semantic = text !== null && _useSemantic() && !!Zotero.Embeddings.normalizeQuery(text);
		if (engine == 'lexical') {
			return lexical;
		}
		// Semantic alone falls back to lexical when there's no model
		if (engine == 'semantic') {
			return _useSemantic() ? semantic : lexical;
		}
		return lexical || semantic;
	};

	/**
	 * Embedding-index coverage, for banners explaining incomplete best-match
	 * results. Null when the semantic engine is disabled or everything
	 * eligible is indexed. Never throws -- the state is informational and
	 * shouldn't break a search.
	 *
	 * @return {Promise<Object|null>} - { type: 'indexing'|'paused'|'synced', indexed,
	 *     total }, counted in items, attachments included
	 */
	this.getIndexState = async function () {
		try {
			let status = Zotero.Embeddings.Indexing.getStatus();
			if (!status.enabled) {
				return null;
			}
			// Counts aren't populated until the indexer runs in this session
			if (!status.items.total && !status.attachments.total) {
				status = await Zotero.Embeddings.Indexing.refreshStatus();
			}
			// Coverage is coverage: attachment fulltext is reported separately
			// in the preferences, but an incomplete index is incomplete
			// whichever part of it is still filling in
			let indexed = status.items.done + status.attachments.done;
			let total = status.items.total + status.attachments.total;
			if (indexed >= total) {
				return null;
			}
			let type = 'indexing';
			if (status.server) {
				type = 'synced';
			}
			else if (status.paused) {
				type = 'paused';
			}
			return { type, indexed, total };
		}
		catch (e) {
			Zotero.logError(e);
			return null;
		}
	};

	/**
	 * Score a given set of items by relevance to a query, 0-1. Items no
	 * active engine matched aren't returned.
	 *
	 * With a semantic model enabled, both engines score and their results
	 * fuse -- unless typed text runs past LONG_QUERY_TERMS, which the
	 * semantic engine ranks alone. A semantic index that isn't ready drops
	 * the semantic engine from the query instead of failing it.
	 *
	 * @param {String|Object} query - Text as typed, which both engines read,
	 *     or { terms, text }: a list for the lexical engine and a text for
	 *     the semantic one. An engine whose part is left out doesn't rank.
	 * @param {Number[]} itemIDs - Candidate item IDs to score
	 * @param {Object} [options]
	 * @param {String} [options.engine='hybrid'] - 'lexical' or 'semantic'
	 *     ranks with that engine alone; semantic falls back to lexical when
	 *     no model is enabled or the query embeds as nothing
	 * @param {Function} [options.shouldCancel] - Checked between scoring
	 *     stages; return true to abandon scoring with a ScoringCancelledError
	 * @param {Boolean} [options.skipProximityGuard=false] - Score a
	 *     document's text wherever the query's words occur, however far apart
	 * @param {Number} [options.limit] - Return this many of the best
	 *     top-level items, each with what scored beneath it, with no
	 *     engine's tail cut by the margin pref
	 * @return {Promise<Object>} - { scores, lexical, semantic }
	 *     - scores: itemID -> fused 0-1 score, over every item kept
	 *     - lexical: { scores, matches, terms } -- its own 0-1 measure of
	 *       each item it kept, and the `matches` and `terms` of
	 *       Zotero.Lexical.scoreItemIDs()
	 *     - semantic: { scores, strengths } -- its own measure of each item
	 *       it kept, held to 0-1, and the same where 1 is a typical real
	 *       match and a stronger one runs past it
	 *     An engine that didn't rank reports empty collections.
	 * @throws {Zotero.BestMatch.ScoringCancelledError}
	 */
	this.scoreItemIDs = async function (query, itemIDs, options = {}) {
		try {
			let { terms, text } = _queryParts(query);
			let engine = options.engine || 'hybrid';
			let semanticApplies = text !== null && _useSemantic()
				&& !!Zotero.Embeddings.normalizeQuery(text);
			if (terms === null) {
				if (!semanticApplies) {
					return {
						scores: new Map(),
						lexical: { scores: new Map(), matches: new Map(), terms: [] },
						semantic: _semanticPart(new Map())
					};
				}
				engine = 'semantic';
			}
			else if (engine == 'hybrid' && semanticApplies && typeof query == 'string' && _isLongQuery(query)) {
				engine = 'semantic';
			}
			// A caller naming how many results it wants gets the strongest
			// of every match, rather than those within the margin
			let margin = options.limit ? 1 : undefined;
			let limited = result => _keepTop(result, options.limit);
			if (engine == 'semantic' && semanticApplies) {
				let semantic = await Zotero.Embeddings.scoreItemIDs(text, itemIDs, options);
				let kept = _nearTop(semantic, _semanticFraction, margin);
				// On the model's display band, so scores are 0-1 like the other
				// modes' -- but unclamped and rescaled by the strongest score,
				// so a top tier past the band's ceiling keeps its ordering
				// instead of flattening into a tie
				let part = _semanticPart(kept);
				let scale = Math.max(1, ...part.strengths.values());
				return limited({
					scores: new Map([...part.strengths].map(
						([itemID, fraction]) => [itemID, fraction / scale]
					)),
					lexical: { scores: new Map(), matches: new Map(), terms: [] },
					semantic: part
				});
			}
			// A query the semantic engine can't embed ranks lexically alone
			if (engine == 'lexical' || !semanticApplies) {
				let lexical = await Zotero.Lexical.scoreItemIDs(terms, itemIDs, options);
				return limited(_lexicalOnly(lexical, margin));
			}
			// Both engines score the same candidates concurrently. allSettled
			// rather than all, so one engine's failure still leaves the
			// other's rejection observed rather than unhandled
			let [lexical, semantic] = await Promise.allSettled([
				Zotero.Lexical.scoreItemIDs(terms, itemIDs, options),
				Zotero.Embeddings.scoreItemIDs(text, itemIDs, options)
			]);
			if (lexical.status == 'rejected') {
				throw lexical.reason;
			}
			if (semantic.status == 'rejected') {
				if (semantic.reason instanceof Zotero.Embeddings.IndexNotReadyError) {
					Zotero.debug("Semantic index not ready -- ranking lexically: "
						+ semantic.reason.message);
					return limited(_lexicalOnly(lexical.value, margin));
				}
				throw semantic.reason;
			}
			// Each engine's tail is cut against its own strongest match, so
			// an item enters fusion only with the evidence that stood up
			let lexicalScores = _nearTop(lexical.value.scores, share => share, margin);
			let semanticScores = _nearTop(semantic.value, _semanticFraction, margin);
			return limited({
				scores: _fuse(lexicalScores, semanticScores),
				lexical: {
					scores: _clamped(lexicalScores, share => share),
					matches: _keep(lexical.value.matches, lexicalScores),
					terms: lexical.value.terms
				},
				semantic: _semanticPart(semanticScores)
			});
		}
		catch (e) {
			if (e instanceof Zotero.Embeddings.ScoringCancelledError
					|| e instanceof Zotero.Lexical.ScoringCancelledError) {
				throw new this.ScoringCancelledError(e.message);
			}
			throw e;
		}
	};

	/**
	 * The items that best answer a query, as a tree: top-level items, best
	 * first, each with the matched items beneath it. An item is placed by
	 * the best match at or beneath it, while its node reports only what the
	 * item shows itself. A document counts wherever the query's terms occur.
	 *
	 * @param {String|Object} query - See scoreItemIDs()
	 * @param {Number[]} itemIDs - Candidate item IDs to score
	 * @param {Object} [options]
	 * @param {Number} [options.limit] - The most top-level items to return;
	 *     without it, every item within the margin pref
	 * @param {Number} [options.snippets=1] - The most lines to quote per
	 *     file attachment
	 * @param {Function} [options.shouldCancel] - See scoreItemIDs()
	 * @return {Promise<Object[]>} - Nodes, each with:
	 *     - itemID
	 *     - score, lexical, semantic: the item's own fused 0-1 score and
	 *       each engine's own measure of it; a semantic 1 is a typical real
	 *       match, and a stronger one runs past it
	 *     - found: the query's terms it carries, as written
	 *     - children: the matched items beneath it, where there are any
	 *     - snippets: on a file attachment, a line from each of its
	 *       strongest passages, { text, chunkIndex } with `pageLabel` and
	 *       `outlinePath` where known
	 * @throws {Zotero.BestMatch.ScoringCancelledError}
	 */
	this.search = async function (query, itemIDs, { limit, snippets = 1, shouldCancel } = {}) {
		if (!this.isSearchableQuery(query)) {
			return [];
		}
		let session = this.createSession(query);
		try {
			await session.score(itemIDs, { limit, skipProximityGuard: true, shouldCancel });
			return await session._collectResults(snippets);
		}
		finally {
			session.dispose();
		}
	};

	/**
	 * A best-match search session: one query's scoring pass plus the
	 * previews explaining its matches.
	 *
	 * score() ranks candidates and derives the first few previews before it
	 * resolves; the rest derive when request() asks for them, reported
	 * through onPreviewsFilled. A re-score keeps previews already derived
	 * and derives again the ones invalidate() dropped. A disposed session
	 * derives nothing.
	 */
	this.Session = class {
		constructor(queryText, { engine = 'hybrid' } = {}) {
			this._queryText = queryText;
			// The part of the query each engine reads, null where it has none
			let { terms, text } = _queryParts(queryText);
			this._terms = terms;
			this._text = text;
			this._engine = engine;
			// Items whose derived preview invalidate() dropped, derived again
			// by the next score()
			this._stale = new Set();
			this._previews = new Map();
			// Items whose previews give every passage
			this._expanded = new Set();
			// Each item's own score from the last pass, and the best at or
			// beneath it
			this._scores = new Map();
			this._effectiveScores = new Map();
			// Where the lexical engine matched each item, from the last
			// scoring pass (see Zotero.Lexical.scoreItemIDs()), and the terms
			// it scored with
			this._lexicalMatches = new Map();
			this._lexicalTerms = null;
			this._termReport = [];
			this._semanticStrengths = new Map();
			this._disposed = false;
			// Items asked for by request() and not derived yet, next first,
			// and the run deriving them while there are any
			this._requested = [];
			this._deriving = null;
			// Set by a consumer showing previews as they arrive: called with
			// the itemIDs filled since the last call (see
			// PREVIEW_BATCH_INTERVAL), never for what score() derived itself
			this.onPreviewsFilled = null;
		}

		get queryText() {
			return this._queryText;
		}

		// The engine this session ranks with (see scoreItemIDs())
		get engine() {
			return this._engine;
		}

		// Whether anything is ranked, which a session always says yes to
		get active() {
			return true;
		}

		/**
		 * Embedding-index coverage as of the last scoring pass, or null when
		 * the index was complete or the semantic engine off
		 *
		 * @return {Object|null} - { type, indexed, total }
		 */
		get indexState() {
			return this._indexState ?? null;
		}

		/**
		 * Score candidates for this session's query, rebuild the preview set
		 * from the engines' matches, and recompute ranks and barFractions.
		 * Items still matched keep their settled previews.
		 *
		 * The first pass derives the first pending previews on screen before
		 * resolving; a later pass derives again only the ones invalidate()
		 * dropped. The rest derive when request() asks for them.
		 *
		 * @param {Number[]} itemIDs - Candidate item IDs to score
		 * @param {Object} [options] - Passed through to scoreItemIDs()
		 * @param {Function} [options.shouldCancel] - Also checked between
		 *     preview derivations
		 * @return {Promise<Map>} - itemID -> score, as scoreItemIDs() returns
		 * @throws {Zotero.BestMatch.ScoringCancelledError}
		 */
		async score(itemIDs, options = {}) {
			let first = !this._ranksBy;
			let [result, indexState] = await Promise.all([
				Zotero.BestMatch.scoreItemIDs(this._queryText, itemIDs, { ...options, engine: this._engine }),
				Zotero.BestMatch.getIndexState()
			]);
			let { scores, lexical, semantic } = result;
			if (this._disposed) {
				return scores;
			}
			this._indexState = indexState;
			this._lexicalMatches = lexical.matches;
			// The scoring terms are the same in every record that has them
			this._lexicalTerms = [...lexical.matches.values()].find(record => record.terms)?.terms ?? null;
			this._termReport = lexical.terms ?? [];
			this._semanticStrengths = semantic.strengths ?? new Map();
			let previews = new Map();
			for (let itemID of new Set([...lexical.matches.keys(), ...semantic.scores.keys()])) {
				if (!scores.has(itemID) || !_hasPreviews(itemID)) {
					continue;
				}
				let existing = this._previews.get(itemID);
				if (existing && existing.state != 'pending') {
					previews.set(itemID, existing);
					continue;
				}
				previews.set(itemID, {
					state: 'pending',
					entries: [],
					lexical: lexical.matches.has(itemID),
					semantic: semantic.scores.has(itemID)
				});
			}
			this._previews = previews;
			this._rank(result);
			this._itemIDs = itemIDs.filter(id => this._effectiveScores.has(id));
			// Derive in the order rows appear on screen: an item's preview
			// rows render under its top-level ancestor, which is ranked by
			// the best match anywhere beneath it -- an item's own score can
			// sit far below its position
			let pending = [...scores.keys()]
				.filter(id => previews.get(id)?.state == 'pending')
				.map(id => [id, this._topLevelScore(id), this._effectiveScores.get(id) ?? 0])
				.sort((a, b) => (b[1] - a[1]) || (b[2] - a[2]) || (a[0] - b[0]))
				.map(([id]) => id);
			let preload = first
				? pending.slice(0, PRELOADED_MATCH_PREVIEWS)
				: pending.filter(id => this._stale.has(id));
			this._stale.clear();
			for (let itemID of preload) {
				if (this._disposed) {
					return scores;
				}
				if (options.shouldCancel?.()) {
					throw new Zotero.BestMatch.ScoringCancelledError();
				}
				await this._derive(itemID);
			}
			return scores;
		}

		/**
		 * Queue the pending previews of the items in view and of the
		 * PREVIEW_LOOKAHEAD items after them, reported in batches through
		 * onPreviewsFilled. A newer request goes first, so what's on screen
		 * now comes before what was a moment ago. Derived behind queued
		 * document-worker jobs.
		 *
		 * @param {Number[]} itemIDs - Items in the order they're shown, from
		 *     the first in view
		 * @param {Object} [options]
		 * @param {Number} [options.visible] - How many of them are in view;
		 *     all of them by default
		 */
		request(itemIDs, { visible = itemIDs.length } = {}) {
			if (this._disposed) {
				return;
			}
			let wanted = itemIDs.slice(0, visible + PREVIEW_LOOKAHEAD)
				.filter(id => this._previews.get(id)?.state == 'pending');
			let ahead = new Set(wanted);
			this._requested = [...wanted, ...this._requested.filter(id => !ahead.has(id))];
			if (this._requested.length && !this._deriving) {
				this._deriving = this._deriveRequested()
					.catch(e => Zotero.logError(e))
					.finally(() => {
						this._deriving = null;
					});
			}
		}

		/**
		 * Resolves once every requested preview has derived, or once the
		 * session is disposed
		 *
		 * @return {Promise}
		 */
		get previewsSettled() {
			return this._deriving ?? Promise.resolve();
		}

		// Derive requested previews until none are left, reporting them in
		// batches (see onPreviewsFilled)
		async _deriveRequested() {
			let filled = [];
			let reportedAt = Date.now();
			let report = () => {
				if (!filled.length) {
					return;
				}
				let reported = filled;
				filled = [];
				reportedAt = Date.now();
				// A consumer that throws shouldn't strand the rest
				try {
					this.onPreviewsFilled?.(reported);
				}
				catch (e) {
					Zotero.logError(e);
				}
			};
			while (this._requested.length) {
				if (this._disposed) {
					return;
				}
				let itemID = this._requested.shift();
				// Derived since it was asked for, as by fill()
				if (this._previews.get(itemID)?.state != 'pending') {
					continue;
				}
				// Behind what the user is waiting on in the document worker
				await this._derive(itemID, { isPriority: false });
				// A preview that derived nothing has no rows to redraw
				if (this._previews.get(itemID)?.state == 'filled') {
					filled.push(itemID);
				}
				if (Date.now() - reportedAt >= PREVIEW_BATCH_INTERVAL) {
					report();
				}
			}
			report();
		}

		/**
		 * The items of the last scoring pass that hold a rank, for a match of
		 * their own or of something beneath them. Empty before the first pass.
		 *
		 * @return {Number[]}
		 */
		get itemIDs() {
			return this._itemIDs ?? [];
		}

		/**
		 * Ranks from this session's last scoring pass by its first measure
		 * (see sortEngines): 1-based, tied effective scores share a rank, and
		 * every row with a match anywhere beneath it is covered. Empty
		 * before the first pass.
		 *
		 * @return {Map} - treeViewID -> rank (1 = most relevant)
		 */
		get ranks() {
			return this.ranksBy(this.sortEngines[0]);
		}

		/**
		 * The last pass's ranks by one measure: the hybrid (fused) scores, or
		 * one engine's own evidence, where an item that engine found nothing
		 * in (nor beneath) ranks last. A measure the pass can't rank by gives
		 * the ranks of its first one (see sortEngines).
		 *
		 * @param {String} engine - 'hybrid', 'lexical' or 'semantic'
		 * @return {Map} - treeViewID -> rank (1 = most relevant)
		 */
		ranksBy(engine) {
			return this._ranksBy?.[engine] ?? this._ranksBy?.[this.sortEngines[0]] ?? new Map();
		}

		/**
		 * The measures the last pass can rank by, the default first: 'hybrid'
		 * and each engine when both ranked; the one engine that did
		 * otherwise, since its order is the whole order; the session's engine
		 * when neither found anything
		 *
		 * @return {String[]}
		 */
		get sortEngines() {
			return this._sortEngines ?? [this._engine];
		}

		/**
		 * The measure the results are read by, which an item's passages
		 * follow: the one asked for while the last pass can rank by it, the
		 * default otherwise
		 *
		 * @type {String}
		 */
		get sortEngine() {
			let engines = this.sortEngines;
			return engines.includes(this._sortEngine) ? this._sortEngine : engines[0];
		}

		set sortEngine(engine) {
			this._sortEngine = engine;
		}

		/**
		 * What each engine found in each row, for the relevance bars, keyed
		 * like ranks: the row's own evidence alone, so a row that only
		 * inherited its rank from a descendant shows its rank over empty
		 * bars. An engine that didn't rank reads 0 everywhere.
		 *
		 * @return {Map} - treeViewID -> { lexical, semantic }, each a 0-1
		 *     fraction
		 */
		get barFractions() {
			return this._barFractions ?? new Map();
		}

		// Rank the scored items by the fused scores and, when both engines
		// ranked, by each engine's own evidence over the same items -- at 0
		// where it found nothing, so those rank last together. When one
		// engine ranked, the fused order is its order, under its name.
		_rank({ scores, lexical, semantic }) {
			let fused = _rankScores(scores);
			let engines = { lexical, semantic };
			let ranked = Object.keys(engines).filter(engine => engines[engine].scores.size > 0);
			let ranksBy = {};
			if (ranked.length == 2) {
				ranksBy.hybrid = fused.ranks;
				for (let engine of ranked) {
					ranksBy[engine] = _rankScores(new Map(
						[...scores.keys()].map(id => [id, engines[engine].scores.get(id) ?? 0])
					)).ranks;
				}
				this._sortEngines = ['hybrid', ...ranked];
			}
			else {
				let engine = ranked[0] ?? this._engine;
				ranksBy[engine] = fused.ranks;
				this._sortEngines = [engine];
			}
			let fractions = new Map();
			for (let itemID of fused.effectiveScores.keys()) {
				let item = Zotero.Items.get(itemID);
				if (item) {
					fractions.set(item.treeViewID, {
						lexical: lexical.scores.get(itemID) ?? 0,
						semantic: semantic.scores.get(itemID) ?? 0
					});
				}
			}
			this._ranksBy = ranksBy;
			this._barFractions = fractions;
			this._scores = scores;
			this._effectiveScores = fused.effectiveScores;
		}

		// The effective score of an item's top-level ancestor -- what places
		// the row subtree the item's preview rows render in
		_topLevelScore(itemID) {
			let id = itemID;
			let parentItemID;
			while ((parentItemID = Zotero.Items.get(id)?.parentItemID)) {
				id = parentItemID;
			}
			return this._effectiveScores.get(id) ?? 0;
		}

		/**
		 * The preview to show for an item, or null when there's nothing to
		 * show: no preview for it (see _hasPreviews()), or one that derived
		 * nothing after all. Passed to consumers as a bare function, so it's
		 * bound to its session.
		 *
		 * @param {Number} itemID
		 * @return {Object|null} - { state, entries, hidden }: state is
		 *     'pending' (not yet derived) or 'filled'; entries are the
		 *     passages the sort measure kept, strongest first, each with a
		 *     `key` stable while the preview stays filled. Only the
		 *     strongest few are given until expandPreview(), with `hidden`
		 *     the number left out. Null when the measure kept none.
		 */
		getPreviews = (itemID) => {
			let preview = this._previews.get(itemID);
			if (!preview || preview.state == 'empty') {
				return null;
			}
			if (preview.state != 'filled') {
				return preview;
			}
			let engine = this.sortEngine;
			let { entries } = engine == this.sortEngines[0] ? preview : preview.views[engine];
			if (!entries.length) {
				return null;
			}
			let shown = this._expanded.has(itemID) ? entries : entries.slice(0, MAX_QUOTED_PASSAGES);
			return { state: 'filled', entries: shown, hidden: entries.length - shown.length };
		};

		/**
		 * Give every passage in an item's preview, until it's derived again
		 *
		 * @param {Number} itemID
		 */
		expandPreview(itemID) {
			this._expanded.add(itemID);
		}

		/**
		 * The query's words to mark where an item's own text is shown (see
		 * Zotero.Lexical.findHighlightRanges()), or null when the lexical
		 * engine matched nothing in the last scoring pass
		 *
		 * @return {Object[]|null}
		 */
		get highlightTerms() {
			return this._lexicalTerms && this._lexicalEnabled() ? this._lexicalTerms : null;
		}

		/**
		 * How each of the query's terms fared in the last scoring pass (see
		 * Zotero.Lexical.scoreItemIDs()), empty when the lexical engine
		 * didn't rank
		 *
		 * @return {Object[]}
		 */
		get termReport() {
			return this._termReport;
		}

		/**
		 * Derive the given items' previews, in order, for previews put back
		 * to pending after scoring -- see invalidate(). Items already settled
		 * are skipped, so filling again is free.
		 *
		 * @param {Number[]} itemIDs
		 */
		async fill(itemIDs) {
			for (let itemID of itemIDs) {
				if (this._disposed) {
					return;
				}
				await this._derive(itemID);
			}
		}

		/**
		 * Drop the given items' previews back to pending, for items whose
		 * content changed and made derived text stale; the next score()
		 * derives the dropped ones again before resolving
		 *
		 * @param {Number[]} itemIDs
		 */
		invalidate(itemIDs) {
			for (let itemID of itemIDs) {
				let preview = this._previews.get(itemID);
				if (!preview) {
					continue;
				}
				if (preview.state == 'filled') {
					this._stale.add(itemID);
				}
				this._expanded.delete(itemID);
				// A fresh object, so a derivation of the old one that's still
				// in flight can't settle it (see _derive())
				this._previews.set(itemID, {
					...preview,
					state: 'pending',
					entries: []
				});
			}
		}

		/**
		 * End the session: abandon in-flight derivation. A disposed session
		 * derives nothing.
		 */
		dispose() {
			this._disposed = true;
		}

		// The last pass's matches as a tree of nodes: the top-level items with
		// a match at or beneath them, then the matched items beneath each.
		// Siblings go by the best score at or beneath them, while a node
		// reports what its item shows itself.
		async _collectResults(snippetCount) {
			let placeOf = id => this._effectiveScores.get(id);
			let tops = [];
			let beneath = new Map();
			for (let itemID of this._effectiveScores.keys()) {
				let parentItemID = Zotero.Items.get(itemID)?.parentItemID;
				if (!parentItemID) {
					tops.push(itemID);
				}
				else if (beneath.has(parentItemID)) {
					beneath.get(parentItemID).push(itemID);
				}
				else {
					beneath.set(parentItemID, [itemID]);
				}
			}
			let collect = async (itemIDs) => {
				let nodes = [];
				for (let itemID of itemIDs.sort((a, b) => (placeOf(b) - placeOf(a)) || (a - b))) {
					let node = {
						itemID,
						score: this._scores.get(itemID) ?? 0,
						lexical: this.barFractions.get(Zotero.Items.get(itemID)?.treeViewID)?.lexical ?? 0,
						semantic: this._semanticStrengths.get(itemID) ?? 0,
						found: this._terms === null
							? []
							: Zotero.Lexical.getFoundTerms(
								this._terms, this._lexicalMatches.get(itemID)?.matched ?? [])
					};
					if (snippetCount > 0 && this._previews.has(itemID)) {
						await this._derive(itemID);
						node.snippets = this._previews.get(itemID).entries.slice(0, snippetCount)
							.map(entry => ({
								text: _quoteLine(entry),
								chunkIndex: entry.chunkIndex,
								...(entry.pageLabel ? { pageLabel: entry.pageLabel } : {}),
								...(entry.sections?.[0]?.outlinePath?.length
									? { outlinePath: entry.sections[0].outlinePath }
									: {})
							}));
					}
					if (beneath.has(itemID)) {
						node.children = await collect(beneath.get(itemID));
					}
					nodes.push(node);
				}
				return nodes;
			};
			return collect(tops);
		}

		// Derive one pending item's preview and settle it with its entries,
		// each keyed for row identity. A preview replaced while deriving is
		// left to its next derivation, and a failed one settles for showing
		// nothing, since it would fail again.
		async _derive(itemID, { isPriority = true } = {}) {
			let preview = this._previews.get(itemID);
			if (!preview || preview.state != 'pending') {
				return;
			}
			try {
				let entries = await this.getMatchingExcerpts(itemID, { isPriority });
				if (this._disposed || this._previews.get(itemID) != preview) {
					return;
				}
				preview.entries = entries.map((entry, i) => ({ key: i, ...entry }));
				preview.views = {};
				for (let engine of ['lexical', 'semantic']) {
					preview.views[engine] = { state: 'filled', entries: _byEngine(preview.entries, engine) };
				}
				preview.state = entries.length ? 'filled' : 'empty';
			}
			catch (e) {
				Zotero.logError(e);
				preview.state = 'empty';
			}
		}

		/**
		 * Every passage explaining why an item matched this session's query,
		 * strongest first: the item's passages the model matched and the ones
		 * that say the query's words, fused as items' scores are. Only the engines
		 * that matched the item are asked. Each carries a `snippet`, the one
		 * line of it that best shows the query.
		 *
		 * @param {Number} itemID
		 * @param {Object} [options]
		 * @param {Boolean} [options.isPriority=true] - Read the item's text
		 *     ahead of what's queued in the document worker
		 * @return {Promise<Object[]>} - Entries with `text`, `ranges`, the
		 *     fused `strength` and `fractions`, each engine's own 0-1 measure
		 *     as { lexical, semantic }, at 0 where it kept nothing, plus
		 *     location fields where the passage knows them
		 */
		async getMatchingExcerpts(itemID, { isPriority = true } = {}) {
			let passages = await this._getPassages(itemID, { isPriority });
			if (!passages.length) {
				return [];
			}
			let texts = passages.map(passage => passage.text);
			// Locating the query's words in texts already in hand is cheap,
			// unlike scanning a document, so it isn't gated on the item
			// having matched lexically -- only on the lexical engine being
			// one this session listens to at all
			let [ranges, lexical] = await Promise.all([
				this._lexicalEnabled()
					? Zotero.Lexical.findMatchRanges(this._terms, texts)
					: texts.map(() => []),
				this._lexicalApplies(itemID) ? Zotero.Lexical.scoreTexts(this._terms, texts) : null
			]);
			// The share of the query each passage says, and the model's score
			// of each it matched
			let lexicalScores = new Map();
			let semanticScores = new Map();
			for (let i = 0; i < passages.length; i++) {
				if (lexical && lexical[i] > 0) {
					lexicalScores.set(i, lexical[i]);
				}
				let score = passages[i].score;
				if (typeof score == 'number' && _semanticFraction(score) > 0) {
					semanticScores.set(i, score);
				}
			}
			let entries = [..._fuse(lexicalScores, semanticScores)]
				.sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]))
				.map(([i, strength]) => ({
					...passages[i],
					ranges: ranges[i],
					strength,
					fractions: {
						lexical: lexicalScores.get(i) ?? 0,
						semantic: semanticScores.has(i) ? _semanticFraction(semanticScores.get(i)) : 0
					}
				}));
			await this._pickSnippets(entries);
			return entries;
		}

		/**
		 * The passages of an item to weigh against the query: the index's
		 * chunks of it, scored by the model where it matched the item; or,
		 * for an item the index doesn't hold, its text cut into chunks.
		 *
		 * @param {Number} itemID
		 * @return {Promise<Object[]>} - Passages, each with `text`, location
		 *     fields where known, and a `score` where the model matched it
		 */
		async _getPassages(itemID, { isPriority }) {
			let passages = [];
			try {
				let chunks = await Zotero.Embeddings.getIndexedChunks(itemID, {
					queryText: this._semanticApplies(itemID) ? this._text : null,
					isPriority
				});
				// A chunk whose source no longer reads back, or whose
				// structure isn't extracted, has no text to show; an item
				// left with none is cut from its full text below
				passages = chunks.filter(chunk => chunk.text);
			}
			catch (e) {
				if (!(e instanceof Zotero.Embeddings.IndexNotReadyError)) {
					throw e;
				}
			}
			if (!passages.length && this._lexicalApplies(itemID)) {
				passages = await this._cutPassages(itemID, { isPriority });
			}
			return passages;
		}

		// Cut an item's text into passages the size the index's are: along its
		// outline where it has structured text, so each passage knows its
		// section, page, position and the annotations on it, and along its
		// flat text where it doesn't. Each has its place in the cut as its
		// `chunkIndex`, as an indexed chunk does.
		async _cutPassages(itemID, { isPriority }) {
			let item = await Zotero.Items.getAsync(itemID);
			if (!item) {
				return [];
			}
			let numbered = chunks => chunks.map((chunk, chunkIndex) => ({ ...chunk, chunkIndex }));
			// Only structure already extracted: generating it costs seconds,
			// which is not a price a preview may charge. Cut and placed in the
			// document worker.
			let cut = await Zotero.SDT.getItemChunks(itemID,
				{ cachedOnly: true, isPriority, annotations: true, segments: true });
			if (cut.ok && cut.chunks.length) {
				return numbered(cut.chunks);
			}
			let text = await item.attachmentText;
			if (!text) {
				return [];
			}
			return numbered(Zotero.SDT.getPlainTextChunks(text));
		}

		/**
		 * Choose where in each passage to quote from: where it says the query's
		 * words, the sentence or line the lexical engine picks; where it only
		 * means the query, the sentence the static model finds closest;
		 * otherwise its opening. The index's own model isn't asked, to keep
		 * model calls off the pass that derives every preview.
		 *
		 * @param {Object[]} entries - Set in place
		 */
		async _pickSnippets(entries) {
			let meant = [];
			for (let entry of entries) {
				let sentences = Zotero.BestMatch.splitSentences(entry.text);
				let pick = entry.ranges.length
					? await Zotero.Lexical.pickQuote(this._terms, entry.text, sentences,
						{ longSentence: LONG_SENTENCE_CHARS, width: SNIPPET_CHARS })
					: null;
				// Says the query's words: quoted where the lexical engine picks
				if (pick) {
					entry.snippet = pick.line || _quoteFrom(sentences, pick.sentence.start, entry.text);
				}
				// Means it without saying it: quoted where the static model picks
				else if (entry.score !== undefined) {
					meant.push({ entry, sentences });
				}
				else {
					entry.snippet = _quoteFrom(sentences, 0, entry.text);
				}
			}
			await this._pickMeantSentences(meant);
		}

		// Quote each passage from its sentence closest to the query, as the
		// static model weighs them in one call, a short sentence weighed with
		// the next. Quoted from the opening when there's nothing to choose
		// between, or the model isn't downloaded or fails.
		async _pickMeantSentences(passages) {
			for (let { entry, sentences } of passages) {
				entry.snippet = _quoteFrom(sentences, 0, entry.text);
			}
			passages = passages
				.map(passage => ({ ...passage, units: _sentenceUnits(passage.entry.text, passage.sentences) }))
				.filter(passage => passage.units.length > 1);
			if (!passages.length || this._text === null || !await Zotero.Embeddings.Static.isDownloaded()) {
				return;
			}
			let scores;
			try {
				scores = await Zotero.Embeddings.Static.similarities(this._text,
					passages.flatMap(passage => passage.units.map(unit => unit.text)));
			}
			catch (e) {
				Zotero.logError(e);
				return;
			}
			let offset = 0;
			for (let { entry, sentences, units } of passages) {
				let best = null;
				for (let unit of units) {
					let score = scores[offset++];
					if (!best || score > best.score) {
						best = { unit, score };
					}
				}
				entry.snippet = _quoteFrom(sentences, best.unit.start, entry.text);
			}
		}

		// Whether this session's query reaches each engine for the item being
		// derived: the engine has to be one the session listens to, and to
		// have found something in the item worth speaking about.
		_semanticApplies(itemID) {
			return this._previews.get(itemID)?.semantic !== false
				&& this._modelApplies();
		}

		_lexicalApplies(itemID) {
			return this._previews.get(itemID)?.lexical !== false
				&& this._lexicalEnabled();
		}

		// Whether each engine reaches this session at all, apart from what it
		// made of any one item: the session's engine decides not only what
		// matched but how a match is quoted
		_modelApplies() {
			return this._engine != 'lexical'
				&& this._text !== null
				&& _useSemantic()
				&& !!Zotero.Embeddings.normalizeQuery(this._text);
		}

		// Semantic alone ranked lexically after all when the model couldn't
		// take the query (see scoreItemIDs())
		_lexicalEnabled() {
			return this._terms !== null
				&& (this._engine != 'semantic' || !this._modelApplies());
		}
	};

	/**
	 * Start a search session for a query (see Zotero.BestMatch.Session)
	 *
	 * @param {String|Object} queryText - See scoreItemIDs()
	 * @param {Object} [options]
	 * @param {String} [options.engine='hybrid'] - See scoreItemIDs()
	 * @return {Zotero.BestMatch.Session}
	 */
	this.createSession = function (queryText, options = {}) {
		return new this.Session(queryText, options);
	};

	/**
	 * Read in place of a session where nothing is ranked: it has no ranks,
	 * bars, passages or words to mark, and derives nothing
	 */
	this.noSession = Object.freeze({
		active: false,
		itemIDs: Object.freeze([]),
		ranks: new Map(),
		ranksBy: () => new Map(),
		sortEngines: Object.freeze(['hybrid']),
		get sortEngine() {
			return 'hybrid';
		},
		set sortEngine(_engine) {},
		barFractions: new Map(),
		highlightTerms: null,
		termReport: Object.freeze([]),
		indexState: null,
		previewsSettled: Promise.resolve(),
		getPreviews: () => null,
		expandPreview() {},
		request() {},
		invalidate() {},
		fill: async () => {}
	});

	/**
	 * The sentences of a text, whole and trimmed, each as its extent
	 * (`start`, `end`) -- the units a snippet is quoted in
	 *
	 * @param {String} text
	 * @return {Object[]}
	 */
	this.splitSentences = function (text) {
		if (!_sentenceSegmenter) {
			// Sentence rules don't vary by locale, but the default locale
			// varies by machine, so pin one
			_sentenceSegmenter = new Intl.Segmenter('en', { granularity: 'sentence' });
		}
		let sentences = [];
		for (let { segment, index } of _sentenceSegmenter.segment(text)) {
			let trimmed = segment.trim();
			if (!trimmed) {
				continue;
			}
			let start = index + (segment.length - segment.trimStart().length);
			sentences.push({ start, end: start + trimmed.length });
		}
		return sentences;
	};

	// The extent to quote from the sentence starting at `from`: sentences are
	// added until the quote passes SNIPPET_CHARS, the one crossing it taken
	// whole, since half a sentence reads as a truncation and the row clips
	// what doesn't fit. A text with no sentences is quoted from its start.
	function _quoteFrom(sentences, from, text) {
		sentences = sentences.filter(sentence => sentence.start >= from);
		if (!sentences.length) {
			return { start: 0, end: Math.min(text.length, SNIPPET_CHARS) };
		}
		let { start, end } = sentences[0];
		for (let i = 1; i < sentences.length && end - start < SNIPPET_CHARS; i++) {
			end = sentences[i].end;
		}
		return { start, end, startsSentence: true };
	}

	// The line a passage is quoted by, with an ellipsis where it cuts the
	// passage -- none before a line opening on a sentence
	function _quoteLine({ text, snippet }) {
		let { start, end, startsSentence } = snippet;
		return (start > 0 && !startsSentence ? '…' : '')
			+ text.slice(start, end)
			+ (end < text.length ? '…' : '');
	}

	// A passage's sentences as the units its closest sentence is chosen from:
	// a sentence shorter than MIN_UNIT_CHARS is joined to the next, and a
	// short last one to the unit before it
	//
	// @return {Object[]} - [{ start, end, text }]
	function _sentenceUnits(text, sentences) {
		let units = [];
		let current = null;
		for (let sentence of sentences) {
			if (current) {
				current.end = sentence.end;
			}
			else {
				current = { start: sentence.start, end: sentence.end };
			}
			if (current.end - current.start >= MIN_UNIT_CHARS) {
				units.push(current);
				current = null;
			}
		}
		if (current) {
			if (units.length) {
				units[units.length - 1].end = current.end;
			}
			else {
				units.push(current);
			}
		}
		return units.map(unit => ({ ...unit, text: text.slice(unit.start, unit.end) }));
	}

	// The semantic engine's raw score as an unclamped fraction of the display
	// band (see Zotero.Embeddings.getScoreFraction()): the strength fusion
	// and the margin read
	function _semanticFraction(score) {
		return Zotero.Embeddings.getScoreFraction(score, { clamped: false });
	}

	// An engine's results within the margin of its strongest: the items
	// whose fraction is at least (1 - margin) of the top fraction. Measuring
	// from the top rather than by count lets a broad query keep hundreds of
	// comparable results while a specific one keeps a handful. A lone result
	// is never cut. The margin is a pref, in percent, unless one is given.
	function _nearTop(scores, toFraction, margin = Zotero.Prefs.get('search.bestMatchMargin') / 100) {
		if (scores.size < 2 || !(margin < 1)) {
			return scores;
		}
		let fractions = new Map([...scores].map(([itemID, score]) => [itemID, toFraction(score)]));
		let cutoff = Math.max(...fractions.values()) * (1 - margin);
		return new Map([...scores].filter(([itemID]) => fractions.get(itemID) >= cutoff));
	}

	// Fuse the two engines' scores with strength-weighted Reciprocal Rank
	// Fusion: an item's score sums fraction / (RRF_K + rank) over the engines
	// that matched it, so agreement is rewarded in proportion to what each
	// engine found. Semantic fractions enter unclamped, keeping the model's
	// ordering past the display band's ceiling.
	//
	// Normalized against the best possible sum, or the strongest sum where
	// it runs past that, to stay 0-1. Tied scores in an engine share a rank.
	function _fuse(lexicalScores, semanticScores) {
		let engines = [
			[lexicalScores, score => Math.min(1, Math.max(0, score))],
			[semanticScores, _semanticFraction]
		];
		let scores = new Map();
		for (let [engineScores, toFraction] of engines) {
			let rankOfScore = new Map(
				[...new Set(engineScores.values())]
					.sort((a, b) => b - a)
					.map((score, i) => [score, i + 1])
			);
			for (let [itemID, score] of engineScores) {
				let sum = scores.get(itemID) || 0;
				scores.set(itemID,
					sum + toFraction(score) / (RRF_K + rankOfScore.get(score)));
			}
		}
		let ceiling = Math.max(2 / (RRF_K + 1), ...scores.values());
		for (let [itemID, sum] of scores) {
			scores.set(itemID, sum / ceiling);
		}
		return scores;
	}
};
