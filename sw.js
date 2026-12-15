// Shadow Reading Pro V152 Service Worker
// V152: No SW logic change - cache-name-only bump to force refresh (all V152 changes live in index.html:
//       the bilingual subtitle naming .chs&eng / .chseng is now recognized everywhere subtitles are paired
//       with audio by basename - refresh-all probing, batch caching, directory-browser file selection,
//       next-episode auto pairing, both directory-memory rescue paths and smart-paste link assignment all
//       route it to subtitle slot 2 (the bilingual lane, priority .engchs first, then .chs&eng, .chseng);
//       plus the eleventh review fixes: a re-entry guard so double-clicking the refresh-all button cannot
//       stack two confirm dialogs, the cache-list render error branch auto-expands the folded list so the
//       error text stays visible, the refresh paths clear the editor undo stack when a new timeline
//       replaces the old one (star/vocab timestamps were already remapped - undoing back to the old axis
//       would misalign them; explicit subtitle import stays undoable), select-delete is blocked while a
//       refresh is running (its toolbar would cover the stop button), and the directory-index prefix
//       comparison decodes both pathnames first so a '+' in the directory path no longer defeats the
//       index speedup.)
// V151: No SW logic change - cache-name-only bump to force refresh (all V151 fixes live in index.html,
//       tenth external review: _refreshOneSubs no longer reports "nochange" when a network failure was
//       masked by keeping the old subtitle text, so the 3-strike network fuse actually trips; the
//       active-project check is re-read AFTER the IndexedDB writeback so a mid-await audio switch
//       cannot splice the old project's subtitles into the newly loaded one; _edTuneRefresh gains a
//       hidden-row guard and edUndo expands the restored selection's fold group first, so an undo into
//       a folded group can no longer leave an orphaned tune bar; the per-URL retry loop no longer
//       sleeps 450ms after its final attempt; and the directory-index parser excludes same-prefix
//       subdirectory links. This header also corrects the V150 note below, which had been written
//       with V149's feature description by mistake.)
// V150 (corrected in V151): No SW logic change - cache-name-only bump to force refresh (all V150
//       features live in index.html: the ninth external review fixes - a cheap idbCache.has()
//       liveness recheck before the refresh-all writeback so a concurrently deleted entry is not
//       resurrected, clearAll() also invalidates the in-flight refresh batch, folding a group that
//       contains the selected row now hides the tune bar, a stopOn404 fetch option skips the public
//       CORS proxies once the origin clearly answers 404/410, the stop-button done-counter fix, and
//       the undo-scroll and filename-parsing edge cases - plus the subtitle refresh speed pack: a
//       per-directory index lookup that probes only files that really exist, the 404 proxy
//       short-circuit, and a silent keep-alive audio with ref-counting so fetching continues while
//       the page is locked/backgrounded.)
// V148: No SW logic change - cache-name-only bump to force refresh (all V148 features live in index.html:
//       a "Refresh all subtitles" button on the cache tab re-downloads every cached entry's subtitles in
//       one go - lanes with a stored URL are re-fetched for fresh content, missing lanes are probed by the
//       same-directory same-basename convention (.srt / .eng.srt / .engchs.srt / .chs.srt, .ass/.lrc
//       fallback), failed fetches keep the old slot (bulk never wipes cached text), the V99 primary-lane
//       guard aborts an entry when lane 1 had a source but no parseable text this round, unchanged entries
//       skip the writeback, the active project swaps in-memory via _applyNewSegments while others reuse the
//       newly extracted _subSwapRemap helper (star/proof/vocab/last-index remap + session-project sync),
//       with stop button + network fuse; the editor page gains collapsible 50-row group headers for long
//       subtitle lists - sticky headers with range/time/proofed-count/current markers, in-place show/hide
//       without re-rendering, and auto-expand when jump/search/current-sentence/continuous-play/proof-
//       locate targets a folded group.)
// V147: No SW logic change - cache-name-only bump to force refresh (all V147 fixes live in index.html:
//       resumeFullPlay writes back _pausedFrom='FULL_PLAY' on a rejected silent auto-resume too (its own
//       stopAll() had already nulled it, so a later lock-screen/headset play degraded to a single-sentence
//       play); the pending-local-subtitle prompt now requires the imported segments to actually differ from
//       the target cache entry (an import already synced into the cache no longer triggers the three-way
//       dialog); the loadFromUrl network branch stores {url,text:null,size:0} placeholder slots for subtitle
//       URLs that failed to download this round (V118 convention - the URL survives for the slot1Pending
//       auto-refetch and the manual refresh); all vocab-timestamp validity checks switched from global
//       isFinite (which coerces null/'' to 0 and counts them as valid timestamps) to Number.isFinite across
//       add/_liveVocabInSentence/_vocabSentIdx/hearSentence/_hearFallback/_llSent/the two remap self-repair
//       paths/_backfillVocabTr/_restoreShiftSnap/applyShift.)
// V146 (previous): No SW logic change - cache-name-only bump to force refresh (all V146 fixes live in index.html:
//       updateSeg now syncs the focused row's start/end input value immediately after a successful time write,
//       before its internal _edTuneRefresh/_edSyncOvlAround could run _edFlushFocusInput and re-submit the stale
//       focused value over the just-written wheel/reset value; cacheUI.load only detects a "changed subtitle
//       source" when at least one subtitle URL is non-empty (all-empty boxes + matching audio URL no longer
//       trigger a bogus force-fetch failure toast nor blank the backfilled URLs); a force-refetch that fails on
//       a secondary subtitle lane now keeps the NEW url as a {url,text:null} placeholder slot (V118 convention)
//       instead of silently restoring the old slot whose URL would then overwrite the user's new link, with a
//       toast naming the failed lane; the next-episode auto-fill flag is passed explicitly via
//       loadFromUrl(opts).nextEpFill instead of the app._nextEpFill global (which stayed true across every await
//       of the episode download and could be misread by a concurrent manual load); _showRestoreChoice escapes
//       data.exportedAt; the full-backup proofIdx merge type-checks both sides; the pending-local-subtitle flag
//       is snapshot/restored by the two restoreBackup rollbacks; doShareRange builds its image label from the
//       sorted date list.)
// V145: Syntax fix + cache-name-only bump. The V142 note block below had one line missing its leading "//"
//       (" (all V142 fixes live in index.html:") - a hard SyntaxError that made the whole file unparseable, so
//       the V144 SW never installed (register() failed, silently caught) and offline users stayed on the old
//       cache. That line is now a comment. No other SW logic change; all V145 fixes live in index.html (the
//       subtitle-source closed loop: fetched URLs written back to the input boxes, input ownership decided by
//       #url-audio instead of SESSION, cleared subtitle slots honored, local-vs-cached choice no longer
//       overridden by the refetch, a pending-local-import prompt, the Safari blob repack helper reused by all
//       cache writers, share-stat date-range swap, sleep timer stops the vocab listen loop, editor reset/wheel
//       sync the focused input before refresh, proofIdx null guard, restoreProgress INDEX NaN guard).
// V144: No SW logic change - cache-name-only bump to force refresh (all V144 fixes live in index.html:
//       cacheUI.load now flushes the pending 1.5s/15s debounced cache write before switching audio and asks
//       local-vs-cached when local segments differ; a changed subtitle URL in the input boxes now force-refetches
//       and replaces the cached tracks (previously silently ignored); 0.3s min-length checks gained a 1e-6
//       float tolerance (legit 0.30s boundaries like 5.40-5.10 were wrongly rejected); _edListenDown flushes the
//       focused time input when stopping a preview via touch; full-backup smart merge unions proofDone and
//       takes the max proofIdx; applyReAnalyze/importSub stop the editor flow before replacing segments;
//       the flow/listen buttons cancel their long-press timer on touchmove beyond 15px. Header comment was
//       left at V142 by the V143 bump - now synced. Plus the V143 note that was never written here: V143 was
//       also a cache-name-only bump; its four fixes (focused-input commit on hot-button touch, red flash on
//       validation rejection, auto-sync-next notice, wheel range widened to +/-5.0s) all live in index.html.
// (all V142 fixes live in index.html:
//       7 fixes from the external V141 audit (all verified in code): _proofDone is now always a Set
//       (fresh app with no audio, pure subtitle editing: _proofLazyInit's ''==='' early return kept
//       it null and edProofToggle crashed with TypeError, timeline writes never auto-checked); the
//       signed-wheel _os/_oe baselines are persisted to STORAGE right after being re-added (updateSeg
//       deletes them before its internal save, so reload lost the wheel offsets and disabled reset);
//       edAlignBoundary now chain-validates with simulated boundaries simS/simE (both-side overlaps
//       could shrink a sentence to 0.08s or even invert start>end); _edTuneRefresh's V140 coarse
//       both-inputs amber block removed (it overrode the per-side _edSyncOvlRow highlight);
//       loadProject flushes pending proof progress before clearing _proofUrl; updateSeg gains a
//       noWarn option (wheel path no longer fires the duplicate overlap toast); edProofDone counts
//       with the same bounds-filtered rule as the top stats; single-listen long-press no longer
//       upgrades into a flow. Plus 4 root causes of the user-reported "stop, play, stop again
//       before the wheel shows up" all fixed: long-press threshold 400->550ms with an immediate
//       explanatory toast; the ~800ms inter-sentence gap never arms the long-press timer (press
//       stop during the gap = stop + stay + tune bar, any hold duration); tapping the row's
//       right-edge key while its own auto-listen is playing = stop listening and KEEP the tune bar
//       open (was treated as "start flow": bar collapsed + sentence replayed); edTuneSel's
//       keepOpen branch now re-attaches and re-shows the bar via _edTuneRefresh instead of only
//       scrolling. No new localStorage keys.)
// V141: No SW logic change - cache-name-only bump to force refresh (all V141 fixes live in index.html:
//       proofing closed-loop fixes per user field feedback - switchView('editor') now locates the last
//       proofed sentence AFTER the editor view is displayed (scrollIntoView on a hidden container
//       silently failed and burned the once-per-audio locate); _proofRefreshAllBadges refreshes row
//       badges and the proof counter in place after restoreProgress / cache load / local import swap
//       _loadedAudioUrl; proof state is flushed before switching audios and on visibilitychange(hidden);
//       _proofRemap keeps proofIdx=-1 as -1 (no false locate) and still remaps in-memory sets when no
//       audio URL is bound; loadFromUrl cache-hit commits _loadedAudioUrl in the SESSION sync block;
//       delSeg/splitSeg/mergeSeg/applyReAnalyze/undo snapshots sync proofDone/proofIdx; the continuous
//       play flow gains a ~800ms inter-sentence pause, centers the current row, starts with the tune
//       bar collapsed, and the stop-and-stay decision moved from touchstart to touchend so the 0.4s
//       long-press replay actually works; the undo fab moved to bottom-left; "finish proofing" button
//       moved from the top stats row to the bottom of the editor list; per-row overlap badges
//       (start/end amber inputs + inline warn tag) sweep the whole list and refresh k-1/k/k+1 after
//       any time change; edAlignBoundary is atomic (no half-applied changes or empty undo snapshots);
//       the signed wheels merge undo steps within 2.5s per sentence. No new localStorage keys.)
// V140: No SW logic change - cache-name-only bump to force refresh (all V140 fixes live in index.html:
//       the proofing closed-loop - per-row right-edge play button driving a continuous-play flow
//       (tap=play this sentence then auto-advance strictly by each sentence's CURRENT start/end,
//       tap-again=stop and stay for fixing, tap another row=switch the flow over, long-press=
//       retry the current sentence without breaking the flow); signed start/end offset wheels
//       (-3.0..+3.0s, 0.1 step) with optional auto-listen after each change
//       (shadow_v140_ed_autolisten, on by default, included in full backup); proof-done marks
//       (auto on timeline writes + manual toggle, stored per-audio in lib_meta proofIdx/proofDone
//       with +-1.5s nearest remap on subtitle refresh); auto-locate the last proofed sentence
//       when entering the editor; a "next sentence" button closing the listen-fix-save-jump
//       loop; a boundary-align helper for overlapping neighbors; a "finish proofing" jump back
//       to the export area. Subtitle source-change detection deferred to V141 per user decision.)
// V139: No SW logic change - cache-name-only bump to force refresh (all V139 fixes live in index.html:
//       the twelfth external review of V138 found 1 medium + 5 low issues, all fixed in index.html -
//       _refreshSubsToCache now also syncs the previous-session STORAGE/INDEX/in-memory segments when
//       SESSION matches the refreshed audio but no audio is loaded (restoreProgress would have reloaded
//       the OLD subtitle and a later save()/_syncCacheSegments would overwrite the refreshed cache;
//       loadFromUrl would also false-positive the "local modifications detected" dialog); cacheUI.load
//       uses the re-get pRetry record for metadata after the blob-read retry; _refreshSubsToCache deletes
//       the legacy non-normalized PREVIEW key after migrating it; loadFromUrl's finally resets the load
//       button only when its own audio-load-seq is still current; cacheUI.load/restoreProgress/loadProject
//       hide the editor tune-bar on audio switch; cacheUI.render escapes error text. No new localStorage keys.)
// V138: No SW logic change - cache-name-only bump to force refresh (all V138 fixes live in index.html:
//       refreshSubs/_refreshSubsToCache merged into ONE awaited idbCache.put with audioBlob repackaged
//       into a fresh in-memory Blob before the write - re-putting the IDB disk-handle Blob back to the
//       same key invalidated the handle in WebKit/Safari, so the immediate "load from cache" hit
//       NotReadableError and was rolled back as a bogus load failure (user had to load another audio
//       first and come back); _applyNewSegments gained opts.skipCacheSync (no _syncCacheSegments /
//       _cacheSyncTimer second write); cacheUI.load clears a pending _cacheSyncTimer at entry and
//       retries a flaky IDB blob read once after re-getting the record; subtitle source resolution
//       gained a 3rd fallback (dir-memory shadow_v115_sb_hist, same-directory validated) and deleted
//       server subtitle slots no longer keep stale text). No new localStorage keys.
// V137: cache-name bump (shadow_v136_offline_v59 -> _v60) + one fetch-handler edge fix:
//       redirected responses with a NON-ok status (e.g. origin 301/302 -> 404) now go through
//       rebuildCleanResponse before respondWith() - WebKit/Safari rejects a redirected:true
//       response handed to respondWith() as a network error, so the user saw the browser
//       error page instead of the origin's own 404 page. Not cached (only ok pages are).
//       All other V137 fixes live in index.html (cache-level subtitle refresh, post-commit
//       no-rollback for load failures, pause-listener pending-count consumption at the
//       ended/physical-tail early returns, _cancelAutoFull at playback-mode entries, premature
//       saveInput removal in _loadNextEpisodeInner, bidirectional stop-drift EMA + short-
//       sentence comp cap, keepPlaying restoreBackup track-swap guard + no force-play during
//       system interruptions).
// V136: No SW logic change - cache-name-only bump to force refresh (all V136 fixes live in index.html:
//       self-pause counter strictly paired with events - stopAll no longer zeroes the pending count at
//       entry (double stopAll wiped it and a late event killed the running medley via listenLoopStop),
//       the !a.paused guard branch of the pause listener now consumes one pending count (500ms blind
//       window swallowed real external interruptions), sentence-end fire arms only while actually
//       playing; keepPlaying auto-next: _loadedAudioUrl/audioBuffer no longer cleared during the
//       download (stats/breakpoint persistence keep working), user-intent re-check before the track
//       swap (pause/switch during download cancels the swap and restores inputs), _loadNextEpisodeInner
//       awaits loadFromUrl so the re-entry lock really holds (in-flight download no longer restarted
//       by re-wraps - the code-side cause of perceived slow downloads); resumeFullPlay ensureSeek
//       aligned with the sys-resume ladder; _watchUntil learns per-device stop latency (EMA) and fires
//       early to compensate - tail-pad 0 now really stops at the sentence boundary on iOS too).
// V134: No SW logic change - cache-name-only bump to force refresh (all V134 fixes live in index.html:
//       ui.init skips auto-restore when a ?mp3= param is present, killing the double-load race; the
//       auto-next-episode path keeps the old episode playing while the next one downloads/decodes
//       (stopAll deferred to the actual track swap, no full-length silence window on iOS lock screen);
//       _loadNextEpisodeInner passes pre-rewrite input/INPUTS backup into loadFromUrl so a failed
//       rollback restores a consistent set; sys-resume ladder fixed (15s-stable anti-sawtooth counter,
//       breakpoint re-seek after iOS interruption resets element time, stopAll invalidates the ladder
//       and the interrupted flag); stopAll arms a one-shot self-pause mask so its own async 'pause'
//       event no longer kills a just-started listen-loop/loop-one; restoreProgress net fallback goes
//       quiet + seq-checked + failure re-shows the restore bar; cacheUI.load V119 rescue branch
//       decodes percent-encoded URLs; native-wrap detection window widened to dur-4).
// V133: No SW logic change - cache-name-only bump to force refresh (all V133 fixes live in index.html:
//       auto-restore last session on startup behind shadow_v133_auto_resume toggle; mediaSession pause
//       handler no longer clobbers the already-converged lock-screen resume context when the element pause
//       event fires first (lock-screen play degraded to play-one-sentence); FULL_PLAY auto-advance to the
//       next episode on wrap/end behind shadow_v133_full_next (native-wrap detection via adjacent tick jump,
//       every seek path resets the detection baseline); call/WeChat-voice interruption auto-resume ladder
//       behind shadow_v133_call_resume plus visible-auto-resume extended to all views).
// V132: Real SW logic change: all three redirected-Response rebuild sites (install old-cache migration,
//       install './' precache, fetch online path) now go through one shared rebuildCleanResponse() helper
//       that deletes Content-Encoding and Content-Length from the cloned headers before constructing the
//       new Response. fetch() transparently decodes gzip/br bodies but still exposes those headers on the
//       response object - rebuilding a Response that CLAIMS gzip/br over an already-decoded body makes the
//       browser (and the Cache API copy, where it also lands) try to decode it a second time, failing
//       navigation with ERR_CONTENT_DECODING_FAILED on hosts that combine redirects (http->https, './' ->
//       './index.html', CDN gates) with compression. The V129 204/205 null-body guard moved into the helper.
//       All other V132 fixes live in index.html (URL-input percent-decode on the two cache-load fill paths,
//       tuneWheel undo-snapshot ordering, aiMode raw-transcript word diff, _llSent rate for non-current
//       audio, loadFromUrl rollback full-reset, restoreProgress blob: filter, editWord cross-form dedup,
//       exportJSON toast wording).
// V131: No SW logic change - cache-name-only bump to force refresh (all V131 fixes live in index.html:
//       vocab-book filter row split into two semantic rows + medley trio evenly distributed row; toolbar split
//       into two semantic sub-rows (export quartet / AI-loop+import trio) so no lone button stretches full-row
//       wide; cacheUI.load restoreBackup now restores main-audio dataset.name BEFORE previewMode.loadFromStorage()
//       so local-MP3 preview keys resolve correctly on rollback; importSub(k=0) no longer double-renders the
//       editor; smart-merge/confirmImportData validate rec.count as a finite non-negative number; lib_meta and
//       PREVIEW merge loops add hasOwnProperty symmetry with the stats branch; global keydown intercepts the
//       open drawer overlay (Esc closes it, other keys no longer leak to the practice page). Also: one legacy
//       em-dash in a V121 comment normalized to ASCII per the ASCII-only policy below.)
// V130: No SW logic change - cache-name-only bump to force refresh (all V130 fixes live in index.html:
//       user bug 1 = restoreBackup now rolls back previewMode in-memory state after a failed load so a
//       later star/vocab write cannot overwrite the restored audio's PREVIEW key with the failed
//       entry's empty starred set; importSub(k=0) now reuses _applyNewSegments remapping instead of
//       clearing starred/doneIndices; user bug 2 = turtle slow-play target rate capped at 0.75x for
//       global rates >= 1.0x; plus external review: wakeLock const-seq shadowing, _wordDiff token
//       unification, toggleRvDue medley stop, vocab-filter-row wrap, flushStats before smart merge,
//       prototype-key guards, tune-wheel merge window reset, keydown guards for the restore-choice
//       modal, parseASS vector-drawing regex widening).
// V129: Real SW logic change (review #7): all THREE redirected-Response rebuild sites (install migration,
//       install './' precache, fetch online path) now guard against 204/205 - the spec forbids constructing
//       a 204 No Content / 205 Reset Content Response WITH a body argument, and strict engines throw
//       TypeError (which the V127 per-entry catch would silently swallow, losing the entry). A redirected
//       204/205 (rare but legal) is now rebuilt with a null body; all other redirected statuses keep the
//       original body. Cache name bumped to force the new SW logic to activate.
//       All other V129 fixes live in index.html (wakeLock _reqSeq + preview tuneWheel undo + Esc layering
//       + loadFromUrl/cacheUI.load restore widening + _batchStop badge refresh + 3 more review fixes +
//       4 feature upgrades: AI word-diff / turtle slow-play / medley due-filter + TTS rate / smart merge restore).
// V128: Real SW logic changes: 1) The fetch-event online path now ALSO strips resp.redirected from
//       the response handed to respondWith() - V127 only cleaned the cached copy while still
//       returning the original redirected:true response to the page, so engines that reject
//       redirected responses (WebKit/Safari) failed the CURRENT online visit with a network
//       error (only the next visit, served from the clean cache, worked). Now ONE clean
//       Response is built and used for both the cache put and the live return.
//       2) The install migration marks a key in seenKeys only AFTER fresh.put() succeeds -
//       V127's per-entry .catch swallowed put failures silently, but the key was already
//       marked, so a valid copy of the same key in a LOWER-version old cache was skipped
//       and the entry was lost (self-heal only via online './' fetch).
//       All other V128 fixes live in index.html (focus-read blind-all-list subtitles +
//       allowHtml for loadNextEpisode + wakeLock race fixes + 5 review fixes).
// V127: Real SW logic changes: 1) the fetch-event online cache write now strips resp.redirected by
//       rebuilding a clean Response before cache.put (aligned with the V112 install precache and V115
//       migration paths) - a host 301/302 (http->https, dir slash, language gate) used to overwrite
//       the clean precached entry with a redirected:true response, which then broke the weak-network
//       3s fallback and offline open on engines that reject redirected responses from respondWith().
//       2) The install old-cache migration is now fault-isolated per entry and per old cache - a
//       single failing oc.match()/fresh.put()/oc.keys() (write-lock conflict, quota, engine glitch)
//       no longer aborts the remaining migrations nor rejects the whole install; lost entries
//       self-heal online via the './' fetch precache put. All other V127 fixes live in index.html
//       (focus-read round-wrap blind-state sync + wake-lock during focus read + 1 medium editor-undo
//       bar remnant + 5 low review fixes).
// V126: Cache name bumped to v49 (no SW logic change, refresh only). All V126 fixes live in index.html
//      (focus-read round-wrap display sync: highlight/now-playing/scroll return to first sentence).
// V125: Cache name bumped to v48 (no SW logic change, refresh only). All V125 fixes live in index.html
//      (V124 second-pass review: 1 medium SESSION normalization + 2 low fixes).
// V124: Cache name bumped to v47 (no SW logic change, refresh only). All V124 fixes live in index.html
//      (1 regression + 4 medium + 4 low review fixes).
// V123: Real SW logic change in install: the old-cache migration now sorts
//       same-prefix old caches by version number (highest first) and the seenKeys dedupe table is
//       hoisted to a scope shared across ALL old caches - abnormal multi-old-cache states can no
//       longer let a lower-version cache overwrite newer migrated entries. Everything else in this
//       release lives in index.html (2 high + 4 medium + 7 low review fixes).
// Offline strategy: same-origin navigate requests only, "network-first + 3s timeout fallback to cache".
// V88: previous "network-first, fallback only when offline" hung on weak networks and pages never opened,
//      while the whole app is fully usable offline. Now: if network does not respond in 3s, open from cache;
//      when network eventually returns, the new page is still written to cache (putTask is unaffected).
// V89: install precache for './' now uses cache:'reload' to bypass HTTP cache. If the host sets max-age on
//      pages, the old add('./') would store stale HTML into the fresh cache; since we now fall back to cache
//      after only 3s, stale pages are more likely to be opened, so we must store the fresh one.
// V94: 1) Cache key normalized to URL pathname (external review #7). Page URLs with ?mp3= previously used
//         the full URL as the put key, while fallback match({ignoreSearch:true}) returned the "first match"
//         which could be an older entry. After normalization, only one entry per page is stored.
//         Fallback first looks up by the new key (pathname); on miss, falls back to full URL (with
//         ignoreSearch) so V13 legacy entries still hit.
//      2) Cache name bumped to v14 with V94 to force refresh. No logic change.
// V95: Cache name bumped with V95 (selection bar / undo bar moved into preview header covering the whole
//      row; top progress text replaced by a thin progress bar). No logic change.
// V96: Cache name bumped to v16 with V96 (external review fixes: cache page error / orange bar residue /
//      bar mutual exclusion / vocab panel / 375px header, etc.). No logic change.
// V97: Cache name bumped to v17 with V97. Logic change: transient HTTP 5xx from host/CDN now falls back to
//      cache (external review #11) - fetch() RESOLVES on 502/503, the old code showed the error page instead
//      of the cached copy; 4xx (e.g. 404) is a real answer and still passes through.
// V98: Cache name bumped to v18 with V98 (timer popup closes on cancel / subtitle re-fetch for audio-only
//      cache entries / flashcard auto-pronounce / focus reps row visible by default). No SW logic change.
// V99: 1) Offline-with-no-cache hint now says "server unavailable or offline" (the old text only mentioned
//      offline, which misled debugging when the host was actually returning 5xx). 2) Cache name bumped to v19.
// V100: Cache name bumped to v20 with V100 (flip-sentence read toggle + hear-original iOS chain fix +
//      preview auto-play of first sentence + shift-session reset on audio switch + toast queue). No SW logic change.
// V102: Cache name bumped to v22 with V102 (flip-card auto-flip countdown now starts after the card's
//      pronunciation ends; iOS unmuted-gesture unlock for hear-original; stop audio on review report /
//      tab switch / close; preview-exit index persistence; misc small fixes). No SW logic change.
// V103: Cache name bumped to v23 with V103 (practice-page sequential read; vocab filter/search + JSON
//      export/merge; server-browser badges; preview marks for vocab words; vocab st/en remap on subtitle
//      refresh; editor-page full-backup entry; review timer fixes). No SW logic change.
// V104: Cache name bumped to v24 with V104 (external-review batch: review empty-pool states, Map-based
//      vocab merge, flip-timer clears, reps-wheel sync, pw-marks refresh chain, cache-page re-render,
//      server badges). No SW logic change.
// V105: Cache name bumped to v25 with V105 (preview phrase marking for vocab entries; review filter
//      dropdown sync in tabReview; export filename fix; seq-read finished flag scoped to same range).
//      No SW logic change.
// V106: Cache name bumped to v26 with V106 (practice-page gap control next to seq-read; practice-page
//      vocab marks + selection-to-book; vocab sentences batch-star; seq/focus read per-rep progress +
//      blind-listen last-rep reveal + slow-first-rep speed; server-browser batch offline cache + filter
//      chips; external-review fixes for _applyPwMarks phrase union / single-token fallback and
//      vocab-count in tabReview). No SW logic change.
// V107: Cache name bumped to v27 with V107 (proposal 4/5/7/8: vocab entry notes with edit UI in list +
//      flashcard back; SRS spaced repetition ivl/due with due-only review pool toggle + fourth empty-pool
//      state; editor-page sentence jump + text search; backup reminder bar + shadow_last_backup_at;
//      iPad TTS voice fix - explicit u.voice selection in vocabBook._speakText with Eloquence filtering
//      and enhanced/premium scoring). No SW logic change.
// V108: Cache name bumped to v28 with V108 (auto-star vocab sentences on add from both practice and
//      preview pages; iPad TTS voice lock via _voiceCache + localStorage shadow_v108_voice_en/zh to stop
//      mid-session voice switching; dictionary lookup popup with note backfill; editor-page "locate
//      current practice sentence" button; SRS graduation now requires full 1/3/7/15-day chain; practice
//      selection bar z-index 8100 + blind-mode no-select + dismiss calls; batch-cache stop/reset/late-
//      return fixes; edTuneSel keepOpen; IME composing guard; subtitle-1-failure guard; word-boundary
//      matching for old vocab entries; backup reminder bar moved into document flow). No SW logic change.
// V109: Cache name bumped to v29 with V109 (preview "I know it" keeps the star on sentences that still
//      hold ungraduated vocab words; practice-page rate wheel moved into the seq-read settings row so it
//      no longer wraps alone on 375px; _fetchSubsIfMissing requires both sub text AND non-empty segments
//      before skipping re-fetch; _restoreShiftSnap remaps vocab entries added after the shift snapshot;
//      SRS reviewMark only advances the interval chain when the word was actually due; editor-page jump
//      label refresh extracted to _syncEdJumpCur called on renderEditor and switchView; dict popup Esc/
//      shortcut-key handling; vocab-star button only shows while some vocab sentence is unstarred, with
//      _vocabSentIdx(v, cheap) shared locator; focus-phase exit returns to the pre-entry practice sentence
//      when entered from the practice page). No SW logic change.
// V110: Cache name bumped to v30 with V110 (vocabulary module system-level rebuild: entry model adds
//      ph/cn/def fields; Excel export becomes the 8-column AI loop with Rich-Text-InlineStrings bold for
//      the target word and an AI prompt row merged A:H below the data; merge import switches to the
//      word+source dual primary key with sentence-text disambiguation for source-less rows; import now
//      accepts Excel/CSV/JSON via a built-in ZIP reader + raw DEFLATE inflater; panel re-grouped into
//      tabs/due-toggle/clear row, filter row (110px search + flex audio select) and data toolbar, sized
//      96%/540px/88vh on iPad and desktop; open() defaults the audio filter to the current audio;
//      two-level clear dialog (current-audio-first); flashcards rebuilt with fixed bottom action bar,
//      fitText ladders, back-side hierarchy with collapsible details and quick links; lookup silently
//      backfills v.ph/v.def; list rows show phonetic + highlighted cn with smart src-tag hiding;
//      desktop click-to-add on .pw spans; selection release arms a 0.5s auto-add debounce). No SW logic
//      change - cache bump forces refresh only.
// V111: Cache name bumped to v31 with V111 (editor merge of bilingual subtitle lines now groups Chinese
//      with Chinese and English with English, one space apart, via app._mergeBiText; vocab clear dialog
//      always offers both scopes - current-audio button no longer hides at zero words or with no audio
//      loaded, with toast exits, and _isCurrentAudio gains a local://-vs-http filename fallback;
//      preview sentence box ceiling 40vh->46vh with fitText floor 16px->14px). No SW logic change.
// V112: 1) Install precache of './' no longer uses cache.add(): a 301/302 redirect would store a
//         response with redirected:true, and respondWith() on some browsers then fails with a network
//         error. Now fetch() manually, skip non-ok responses, and when resp.redirected rebuild a clean
//         Response (same body/status/headers) before cache.put(). Cache key stays the same Request './'
//         so the existing fallback lookup chain is untouched.
//      2) Fetch race: when the network settles before the 3s timer fires, clearTimeout now cancels the
//         pending fromCache() lookup instead of running it pointlessly after the race is over.
//      3) Cache name bumped to v33. Registration in index.html passes updateViaCache:'none' (the SW
//         script update check bypasses HTTP cache; older browsers ignore the option).
// V114: Cache name bumped to v34 with V114 (editor-page floating undo pill now hides on practice/preview
//         views; flashcard auto-next dropdown initial value fix; narrow-screen navbar single line;
//         preview sentence-jump dropdown; .ass/.ssa and .lrc subtitle parsing with UTF-16 BOM import;
//         local-import subtitle slots accept .ass/.ssa/.lrc). No SW logic change - cache bump forces
//         refresh only.
// V115: 1) Old-cache migration loop in install now also handles redirected responses: when migrating
//         a page response with redirected=true, rebuild a clean Response (same body/status/headers)
//         before fresh.put(), aligned with the V112 fetch precache fix - respondWith() with a
//         redirected response is rejected as a network error on some engines, which would silently
//         drop that migrated entry.
//      2) Cache name bumped to v35 with V115 (full-play resume breakpoint + lock-screen/headset
//         track switching keeps continuous modes + focus-phase blind listen & last-rep reveal +
//         copy-for-AI attaches full subtitles + flashcard undo/pin/edit-word/swipe/due badge +
//         server-dir memory & next-episode + cache-page search/sort + in-place sentence edit +
//         timestamp overlap soft warning). No other SW logic change.
// V115.1: Cache name bumped to v36. Bugfix release for the V115 review findings - no SW logic change:
//      1) Cache page crashed on open (typo: undefined variable sortSel fixed in index.html).
//      2) 375px layout: practice-page edit button moved into the text container (was overlapped by the
//         wakelock button), vocab list row buttons rearranged into a right-side vertical column,
//         flashcard bottom bar compacted so the card text area grows wider and taller.
//      3) Download proxy hardening: fake HTTP-200 HTML pages and 0-byte blobs are now rejected and
//         the final failure message names the actual reason (timeout / unreachable / html / empty).
//      4) Flashcard swipe no longer ghost-flips the next card; moveUp guarded in auto-sort and pinned rows.
//      5) Copy-for-AI: subtitle preload covers the full list, legacy no-source entries never attach the
//         wrong episode's subtitles, and subtitle lines always prefer track 1 (English source text).
//      6) In-place sentence edit keeps the empty-string property (editor textarea no longer hides);
//         server browser restores the full folder history stack and offers a "back to root" entry
//         when the remembered folder fails to load.
// V116: Cache name bumped to v38. Feature release (full-play pause/resume, listen-loop callback
//         generation guards, jump-to-sentence full-play resume anchor, practice trans peek flex fix,
//         narrow-screen filter row wrap). No SW logic change - bump forces cache refresh only.
// V116.1: Cache name bumped to v39. Batch offline cache rework in index.html: 3-way parallel
//         download pool (about 3x faster), per-file automatic retry (2 retries with 0.9s/1.8s backoff
//         inside the direct-then-all-proxies candidate chain), and a network-level circuit breaker
//         (4 consecutive timeout/unreachable failures stop the batch with a clear message instead
//         of crawling for minutes). Aggregate progress text and an end-of-batch toast that says
//         re-clicking only re-downloads the failed items. No SW fetch/install logic change.
// V118: Cache name bumped to v41. Batch-download rework in index.html (subtitle fetch serialized
//         with per-slot retry and URL preserved on failure - the root cause of "downloaded items
//         won't play"; per-file inline progress badges; big-file mutex rewritten as a pending-index
//         queue with in-pool waiters so Promise.all always covers every download; batch-level
//         AbortController so stop/switch truly aborts in-flight fetches; candidate failure-reason
//         aggregation for retry classification). SW logic change here: install old-cache migration
//         now serializes fresh.put() calls and dedupes by normalized key - parallel puts of the
//         same normalized key (old entries differing only in query params) could hit write-lock
//         conflicts on some Cache API implementations.
// V120: Cache name bumped to v43. Lock-screen pause -> play-resume rework in index.html
// V121: Cache name bumped to v44. Bugfix release for the V120 review findings - no SW
// fetch/install logic change, bump only forces refresh. All fixes live in index.html:
// gap-period detection for chain modes now keyed on pending gap timers (plus a one-shot
// _selfPausing flag in _playSegmentTimed) instead of the keep-alive element's paused flag,
// which was permanently "playing" from the 2nd rep/sentence on; SEQ_READ inter-rep resume
// no longer skips remaining reps; FOCUS_READ gap resume scans past mastered sentences;
// batch-cache stop guards keep half-written entries out of IndexedDB; lock-screen resume
// ctx is invalidated on navigation/edit and re-validated against the current range inputs;
// per-candidate attempt resets the streaming progress to zero; vocab dedup normalization
// unified (_normWord); listen-loop resume failure writes the ctx back; editor isFinite
// guards; full-backup restore accepts only shadow_-prefixed localStorage keys.
// (chain-mode precise resume ctx for FOCUS_READ/SEQ_READ/LOOP_ONE/LOOP_RANGE + listen-loop
// real pause + external-interrupt capture). No SW logic change - bump only forces refresh.
// V122: Cache name bumped to v45. Feature release in index.html: global focus-loop toggle
//       (default on, localStorage shadow_v122_focus_loop) - focus-sentence continuous read
//       now restarts from the first unmastered starred sentence after finishing a pass instead
//       of stopping (aligned with full-play looping); the round gap reuses the loop-gap
//       setting plus the keep-alive audio. No SW logic change - bump only forces refresh.
// V119: Cache name bumped to v42. Bugfix release for the V119 offline-playback root causes, with one
//      real SW logic change in install: the old-cache migration loop marked a normalized key as
//      "seen" BEFORE checking resp && resp.ok - if the first old entry for a normalized key happened
//      to be invalid (missing or non-ok response), later valid old entries for the same key were
//      skipped and lost. Now seenKeys is marked only after a valid response is confirmed, plus a
//      run-time re-check before each put (two same-key old entries both chain up since validity is
//      unknowable at chain-build time). Everything else (V119 root-cause fixes) lives in index.html:
//      offline silence-detection fallback when a cached entry has empty segments, fake-200 HTML
//      rejection on the text fetch path, subtitle-URL recovery for legacy broken entries, s2/s3
//      subtitle tracks preserved when slot-1 fetch fails, selDel scope narrowed to visible list,
//      stopped reason outranking earlier timeout/offline in fetchCommon aggregation, subtitle retry
//      now classified by err.reason, and the 1s bigWaiter self-check now removes itself.
// V117: Cache name bumped to v40. Offline-download engine rework in index.html per the "browser PWA
//         batch offline download engine" playbook: streaming body reads with an idle watchdog (20s
//         no-data abort, renewed per chunk, 15min total cap) instead of an unbounded body read; Blob
//         assembled from streamed chunks (iOS memory safe); truncation detection; retry
//         classification (timeout/unreachable/5xx/429 retried, 4xx/html/empty fail fast); big-file
//         (>15MB) event-driven mutex with a persisted size table; dual-layer progress with 400ms
//         throttle; weak-network (2g/saveData) concurrency 3->2; silent keep-alive audio during
//         batches so a locked-screen iOS does not freeze the page. No SW fetch/install logic change.
// NOTE: Comments are ASCII-only on purpose. Some hosts return Content-Type without charset=utf-8 for .js,
//       which makes the browser decode the file as GBK on Chinese-locale devices and break SW registration
//       with a SyntaxError. ASCII-only source is immune to this.
// Never intercept third-party resources or media requests (including Range) - audio streaming must work.
var CACHE_NAME = 'shadow_v152_offline_v72'; // V152: cache-name-only bump to force refresh (all V152 changes live in index.html, see header)

// V94: key normalization - same-origin page requests use URL pathname as the cache key (query params ignored)
var keyOf = function(u) {
    try { return new URL(u, self.location.href).pathname; } catch(e) { return u; }
};

// V132: rebuild a redirected response without the redirected flag AND without Content-Encoding /
// Content-Length. fetch() transparently decodes gzip/br bodies but keeps those headers on the response
// object; copying them onto a new Response whose body is already PLAIN text makes the browser (and the
// Cache API copy) attempt a second decode pass -> ERR_CONTENT_DECODING_FAILED. Clone the headers, delete
// the two mismatched ones, keep everything else. The V129 204/205 null-body guard lives here too.
var rebuildCleanResponse = function(resp) {
    var body = (resp.status === 204 || resp.status === 205) ? null : resp.body;
    try {
        var h = new Headers(resp.headers);
        h.delete('content-encoding');
        h.delete('content-length');
        return new Response(body, { status: resp.status, statusText: resp.statusText, headers: h });
    } catch(e) {
        return new Response(body, { status: resp.status, statusText: resp.statusText, headers: resp.headers });
    }
};

self.addEventListener('install', function(event) {
    event.waitUntil(
        caches.keys().then(function(names) {
            // V86: upgrade migration - move responses from old cache into the new one first.
            // Old cache only holds navigation responses (fetch caches navigate only), so the cost is tiny.
            // This way even if precaching './' 404s (standalone filename deploy, no directory index),
            // after activation deletes the old cache we still have a page available offline -
            // no need for the conservative "keep old SW if install fails" strategy.
            var olds = names.filter(function(n) { return /^shadow_v\d+_offline_/.test(n) && n !== CACHE_NAME; });
            // V123: sort old caches by version number, highest first - if several same-prefix old
            // caches coexist (abnormal states) and caches.keys() returns them out of order, a
            // lower-version cache migrated later would overwrite newer migrated entries. Online this
            // self-heals via the './' precache put; offline standalone-name deploys keep the newest.
            var verOf = function(n) { var m = /_v(\d+)$/.exec(n); return m ? parseInt(m[1], 10) : 0; };
            olds.sort(function(x, y) { return verOf(y) - verOf(x); });
            return Promise.all(olds.map(function(n) { return caches.open(n); }));
        }).then(function(oldCaches) {
            return caches.open(CACHE_NAME).then(function(fresh) {
                var chain = Promise.resolve();
                // V123: seenKeys hoisted to the shared outer scope - dedupe now also covers the same
                // normalized key coming from DIFFERENT old caches (was per-cache scope); combined with
                // the highest-version-first order above the freshest entry always wins.
                var seenKeys = {};
                oldCaches.forEach(function(oc) {
                    chain = chain.then(function() {
                        return oc.keys().then(function(reqs) {
                            // V118: serialize migration puts and dedupe by normalized key - parallel
                            // fresh.put() of the same normalized key (old entries differing only in
                            // query params, e.g. ?mp3=a and ?mp3=b both normalizing to one pathname)
                            // can hit write-lock conflicts on some Cache API implementations.
                            var inner = Promise.resolve();
                            reqs.forEach(function(r) {
                                var k = keyOf(r.url);
                                if (seenKeys[k]) return; // same normalized key already handled
                                // V119: do NOT mark seen at chain-build time - validity is only known
                                // after oc.match(r) resolves. Marking early meant: if the FIRST old
                                // entry for a normalized key happened to be invalid (!resp or !resp.ok),
                                // a LATER valid old entry for the same key was silently skipped and lost.
                                // Both same-key entries still chain up (unavoidable - build time cannot
                                // know validity); the run-time re-check below makes the loser a no-op.
                                // V127: per-entry .catch - a single failing oc.match()/fresh.put()
                                // (write-lock conflict, quota, engine glitch) used to abort every remaining
                                // migration in this and later old caches and reject the whole install
                                // (event.waitUntil), so the new SW never activated. A lost entry self-heals
                                // online via the './' fetch precache put.
                                inner = inner.then(function() {
                                    if (seenKeys[k]) return null; // an earlier same-key entry already migrated
                                    return oc.match(r).then(function(resp) {
                                        if (!resp || !resp.ok) return null;
                                        // V128: mark seenKeys only AFTER the put succeeds - marking right
                                        // after oc.match() meant a failed fresh.put() (silently swallowed
                                        // by the per-entry .catch below) still burned the key, and a valid
                                        // copy of the same key in a LOWER-version old cache was then
                                        // skipped at the two seenKeys checks above, losing the entry.
                                        // V132: rebuild strips redirected flag AND content-encoding/length
                                        // (204/205 null-body handled inside the helper).
                                        var putP = (resp.redirected)
                                            ? fresh.put(k, rebuildCleanResponse(resp))
                                            : fresh.put(k, resp); // V94: normalize key on migration
                                        return putP.then(function() { seenKeys[k] = true; });
                                    });
                                }).catch(function() { return null; });
                            });
                            return inner;
                        }).catch(function() { return null; }); // V127: oc.keys() failing for THIS old cache must not abort later ones
                    }).catch(function() { return null; }); // V127: per-old-cache isolation for the outer step
                });
                return chain.then(function() { return fresh; });
            });
        }).then(function(fresh) {
            // Precache './': if the directory has an index page, cache it; 404 (standalone filename deploy)
            // is silently skipped - the page will be cached dynamically by the fetch event when the user
            // opens it online, and the old-cache migration above already covers the fallback.
            // V89: use cache:'reload' to bypass HTTP cache and force the freshest page (the original add('./')
            // would store stale HTML if the host set max-age; since we now fall back after 3s, stale pages
            // are even more likely to be opened).
            // V112: do NOT use cache.add() - a 301/302 redirect (e.g. './' -> './index.html' or a language
            // gate) stores a response with redirected:true, and respondWith() with such a response is
            // rejected as a network error on some engines, breaking offline fallback. Instead: fetch
            // manually, skip non-ok responses (cache.add() would have cached 404/5xx pages), and when the
            // response was redirected, rebuild a clean Response with the same body/status/headers.
            // The cache key stays the same Request './' object, so the fallback match('./') lookup chain
            // and the V86 migration behavior are unchanged.
            var homeReq = './';
            try { homeReq = new Request('./', { cache: 'reload' }); } catch(e) {}
            return fetch(homeReq).then(function(resp) {
                if (!resp || !resp.ok) return null;
                if (!resp.redirected) return fresh.put(homeReq, resp);
                // V132: rebuild strips redirected flag AND content-encoding/length (204/205 handled inside).
                return fresh.put(homeReq, rebuildCleanResponse(resp));
            }).catch(function() {});
        }).then(function() {
            return self.skipWaiting();
        })
    );
});

self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(names) {
            return Promise.all(names.map(function(n) {
                // V84.3: cleanup narrowed to this app's own namespace (shadow_vNN_offline_*) -
                // caches.keys() returns all same-origin caches; the original /^shadow_/ would delete caches
                // of other apps on the same domain (e.g. an English listening player) that start with shadow_.
                if (n !== CACHE_NAME && /^shadow_v\d+_offline_/.test(n)) return caches.delete(n);
            }));
        }).then(function() {
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', function(event) {
    var req = event.request;
    // Only handle GET; skip non-GET (POST/PUT etc.)
    if (req.method !== 'GET') return;

    var url;
    try { url = new URL(req.url); } catch(e) { return; }

    // Only same-origin requests are handled; third-party resources always pass through
    if (url.origin !== self.location.origin) return;

    // Media resources (audio/video) always pass through; never block Range requests and break streaming
    var dest = req.destination || '';
    if (dest === 'audio' || dest === 'video' || dest === 'media') return;

    // Explicitly skip Range requests (audio seek sends Range)
    var rangeHeader = req.headers && req.headers.get ? req.headers.get('range') : null;
    if (rangeHeader) return;

    // Only navigate (page navigation / main document) requests: network-first + 3s timeout fallback + offline fallback
    if (req.mode === 'navigate' || dest === 'document') {
        var putTask = Promise.resolve();
        var pageKey = keyOf(req.url); // V94: normalized cache key for this page
        var fromCache = function() {
            // V84.3: fallback only looks up inside our own CACHE_NAME (caches.match searches all same-origin
            // caches and could hit another app's page); V94: first try the normalized key (pathname) -
            // a URL with params can no longer hit an older copy of the same page; on miss, fall back to the
            // full URL (with ignoreSearch) for V13 legacy key compatibility.
            return caches.open(CACHE_NAME).then(function(cache) {
                return cache.match(pageKey, { ignoreSearch: true }).then(function(c) {
                    if (c) return c;
                    return cache.match(req, { ignoreSearch: true }).then(function(c2) {
                        return c2 || cache.match('./', { ignoreSearch: true });
                    });
                });
            });
        };
        var network = fetch(req, { cache: 'no-cache' }).then(function(resp) {
            // V97(external review #11): transient 5xx from host/CDN - reject so the race falls back to cache
            // instead of showing the error page (fetch RESOLVES on 502/503; 4xx like 404 is a real answer, pass through)
            if (resp && resp.status >= 500 && resp.status < 600) {
                throw new Error('HTTP ' + resp.status);
            }
            // V137(external review #6): redirected responses with a NON-ok status (301/302 -> 404 from the
            // origin) - the old code only cleaned the redirected flag when resp.ok was true, then fell through
            // to `return resp` below carrying redirected:true. Handing such a response to respondWith() is
            // rejected as a network error by WebKit/Safari (the user sees the browser error page instead of
            // the origin's own 404 page). Clean it the same way - but do NOT cache it (only cache ok pages).
            if (resp && resp.redirected && !(resp && resp.ok)) {
                return rebuildCleanResponse(resp);
            }
            // Network success - clone the response and cache one copy (same-origin only)
            if (resp && resp.ok) {
                // V128: redirected responses must ALSO not be RETURNED from respondWith() as-is -
                // engines like WebKit/Safari reject them as network errors on the CURRENT online
                // visit (V127 only cleaned the cached copy; the live return still carried
                // redirected:true). Build ONE clean Response, clone it for the cache, return the
                // clean one to the page.
                if (resp.redirected) {
                    // V132: rebuild strips redirected flag AND content-encoding/length (204/205 handled inside).
                    var clean = rebuildCleanResponse(resp);
                    var cleanClone = clean.clone();
                    putTask = caches.open(CACHE_NAME).then(function(cache) {
                        return cache.put(pageKey, cleanClone);
                    }).catch(function() {});
                    return clean;
                }
                var clone = resp.clone();
                putTask = caches.open(CACHE_NAME).then(function(cache) {
                    return cache.put(pageKey, clone);
                }).catch(function() {});
            }
            return resp;
        });
        // V88: register synchronously - even if we already returned from cache after 3s, the page returned
        // by the network later is still written to the cache; network failure is swallowed (the race's
        // catch handles the fallback).
        try { event.waitUntil(network.then(function() { return putTask; }, function() {})); } catch(e) {}
        var tid = null; // V112: timer handle - cleared when the network settles first, so the pending
        // fromCache() lookup does not run pointlessly after the race is already over
        var timeout = new Promise(function(resolve) {
            tid = setTimeout(function() { fromCache().then(resolve, function() { resolve(null); }); }, 3000);
        });
        var netEarly = network.then(function(r) {
            try { if (tid) clearTimeout(tid); } catch(e0) {}
            return r;
        }, function(e) {
            try { if (tid) clearTimeout(tid); } catch(e0) {}
            throw e;
        });
        try { netEarly.catch(function() {}); } catch(e1) {} // V115.2: orphan-rejection guard - when the 3s timeout wins the race and the network later rejects (5xx / offline), the netEarly promise had no remaining consumer and logged an Unhandled Promise Rejection; harmless but noisy - this empty catch silences it without touching the race itself.
        event.respondWith(
            // Network wins: return normally; 3s fires first: use cache if available (r non-null), else
            // (r null) keep waiting for network.
            Promise.race([netEarly, timeout]).then(function(r) { return r || network; })
            .catch(function() {
                // Offline and no cache either: return a 503 text hint instead of the browser error page.
                return fromCache().then(function(c) {
                    return c || new Response('Server unavailable or offline, and no cached copy yet: please open this page once while online.',
                        { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
                });
            })
        );
        return;
    }
    // Other same-origin GET (JS/CSS/SRT/images, etc.): always pass through, never intercept.
    // This single-file app has no external JS/CSS; intercepting would make offline return undefined errors.
});
