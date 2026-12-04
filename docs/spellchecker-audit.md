# Spellchecker bug report and remediation

**82 findings.** 16 high, 52 medium and 14 low. The first two audit passes examined version 1.134.1 (`287d828`). Remediation started from upstream version 1.134.2 (`7fcfc3a`). Numbers in this document are audit identifiers.

[Pull request #388](https://github.com/bataak/spellchecker/pull/388)

## Verification

All 2,399 unit tests passed on Node 22 and Node 24, and all 146 Chromium browser cases passed. TypeScript, ESLint, Prettier and the production build passed. Coverage was 89.81% of lines, 88.69% of branches and 82.47% of functions. Browser testing caught two regressions in the draft fixes. A changed file reopened in a duplicate slot, and the project sidebar blocked the Git dialog. Both were fixed before the final run. Targeted Firefox and WebKit checks covered file identity and Word restoration. Apple’s document reader and LibreOffice opened the corrected Office files. In the production build, Chromium kept one slot across three disk revisions and activated the offline worker at the deployment path.

The audit used disposable documents, browser profiles, local filesystem doubles and a local collaboration worker. Live provider authorization, production TURN, physical mobile hardware and physical printing remain outside the tested scope.

## Files, projects and Git

### 1. Save can destroy a reopened PDF

**High** · Open a PDF twice with a writable native file handle, then press Save without editing. A 592-byte invoice became the 17 bytes of extracted text `Invoice total 120`. A second independent fixture shrank from 3,180 bytes to 28. Reopening attaches the PDF handle to the text writer.

**Resolution.** Reopening a PDF never attaches its native handle to the text writer. The Chromium audit preserved the original bytes after Save.

[src/files/fileopen.ts:136](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L136) · [src/files/filesave.ts:124](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L124)

### 2. Save can write the previous tab’s text into a large file

**High** · Open a 200,001-character A, switch to B containing `short B`, then switch back and invoke Save while A is being restored from IndexedDB. A’s handle is already active while the textarea still contains B. The write put seven bytes into A. The editor subsequently displayed A’s original 200,001 characters.

**Resolution.** Save waits for the selected slot’s large draft to finish restoring. The file-wiring regression wrote all 200,001 characters from the correct file.

[src/mdbar/draftswitch.ts:80](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/draftswitch.ts#L80) · [src/slots/slotswitch.ts:93](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/slots/slotswitch.ts#L93)

### 3. A delayed save marks a different file clean

**High** · Modify A and B. Start saving A, switch to B while the write is pending, then let it finish. Only A was written. The toolbar marked B clean and left A dirty. Closing B can now discard its edits without a prompt. The save-completion callback reads the current slot and text.

**Resolution.** Save records the slot and text it actually wrote. A delayed file-A write left edited file B dirty and marked the written baseline of A clean.

[src/files/filesave.ts:132](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L132) · [src/mdbar/fileslotops.ts:112](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/fileslotops.ts#L112)

### 4. Closing Word silently drops spelling corrections

**High** · Open a DOCX, apply the suggested change from `алдаатй` to `алдаатай`, and close its tab. The editor had one pending correction, but displayed no dirty indicator or confirmation. Reopening showed the typo. Office open never records the initial checksum, and a null checksum counts as clean.

**Resolution.** Office open records the extracted source as the initial saved baseline. A pending correction now marks the Word slot dirty and closing it requests confirmation.

[src/files/fileopen.ts:95](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L95) · [src/slots/slotlist.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/slots/slotlist.ts#L55) · [src/mdbar/fileslotops.ts:70](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/fileslotops.ts#L70)

### 5. Opening another project can substitute an unrelated file

**High** · With standalone A/main.tex on screen, open writable folder B containing a different main.tex. The project opener picked B’s file by basename, assigned A’s text to it and closed A’s slot. Saving B then wrote A’s source to B’s disk file. The reproduction used two different file contents and an unmodified standalone A.

**Resolution.** A project import only absorbs matching text under the selected filename. Opening a different main.tex preserved both the standalone slot and the project’s disk contents.

[src/project/projectlink.ts:302](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectlink.ts#L302) · [src/project/linkfiles.ts:85](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/linkfiles.ts#L85) · [src/project/linkopen.ts:58](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/linkopen.ts#L58)

### 6. New File can truncate an existing hidden file

**High** · Open a writable folder containing a populated `.gitignore`. Create a file named `.gitignore` in its project tree. The in-memory tree omits hidden files, the collision guard allowed the operation and the existing file became zero bytes without an overwrite prompt. Verified with the normal directory store and a disposable filesystem double.

**Resolution.** New files check the live directory before writing. The original hidden .gitignore and a file created externally after the scan both retained their bytes.

[src/project/projectdisk.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectdisk.ts#L55) · [src/project/storeedit.ts:25](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/storeedit.ts#L25) · [src/project/storeedit.ts:81](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/storeedit.ts#L81)

### 7. Renaming an image can discard a newer disk version

**High** · Open a writable project, replace fig.png externally, then rename it to figure.png in the app before a refresh. The old path disappeared and the new path contained the earlier cached bytes. Directory rename uses the in-memory binary and subsequently removes the source.

**Resolution.** A file rename reads current bytes from disk before removing the old path. Both the new disk entry and project binary contain the externally updated image.

[src/project/projectdisk.ts:174](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectdisk.ts#L174) · [src/project/projectdisk.ts:180](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectdisk.ts#L180)

### 8. Two tabs can lose independent autosaved edits

**High** · Open one project in two tabs, edit a.tex in one and b.tex in the other, and let both saves overlap. In the IndexedDB reproduction only b.tex remained in the shared edits record. Both tab instances recorded their own save as complete. The read-merge and the write use separate transactions.

**Resolution.** Project autosave reads, merges and writes edits in one IndexedDB read-write transaction. Concurrent independent edits survived from both test instances.

[src/project/projectpersist.ts:37](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectpersist.ts#L37) · [src/project/projectpersist.ts:72](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectpersist.ts#L72)

### 9. Undo can insert text from a different project

**Medium** · Delete an A-only comment from A/main.tex, save, then open B/main.tex containing the same remaining template. The first Undo in B inserted A’s private comment and marked B dirty. History is keyed by the common project slot and path, and the matching text checksum lets B reuse A’s undo record.

**Resolution.** Project undo history is scoped by project UID and file path. Undo in project B left its common template intact after editing project A.

[src/app/composefiles.ts:235](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/composefiles.ts#L235) · [src/editor/undohistory.ts:136](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L136)

### 10. Reload loses the pending export status of added project files

**Medium** · Add figure.png to a project imported through the read-only folder workflow, wait for persistence, then reload. The tree still contains the image. The project changes from unsaved to clean, and its normal Save returns clean without downloading the update. The stored project metadata omits the outstanding structural-change flags.

**Resolution.** Project metadata persists pending structural exports and new files. A restored read-only folder still offered and downloaded its new image.

[src/project/projectstate.ts:64](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L64) · [src/project/projectstate.ts:184](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L184) · [src/project/projectsave.ts:36](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L36)

### 11. Replacing a tracked text file can produce an empty commit plan

**High** · Drop a text file over an existing same-named Git project file and confirm replacement. The editor showed the replacement. The Git planner emitted zero writes and zero deletions because the operation had also set the replacement as its own saved baseline. The remote retained the old text.

**Resolution.** Replacing a Git text file retains its remote baseline. A synthetic replacement produced a write with the replacement bytes.

[src/project/projectedit.ts:31](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectedit.ts#L31) · [src/project/git/gitsync.ts:198](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/gitsync.ts#L198)

### 12. A remote deletion drops an edit that arrives during conflict resolution

**Medium** · With an in-memory Git remote, change a.tex on both sides and delete b.tex remotely. While resolving the a.tex conflict, apply a new local edit to b.tex. Finishing the merge removed b.tex and its new text from the working copy. Only a.tex appeared in the conflict dialog. The rebase code requires an incoming text value, which a deletion lacks.

**Resolution.** Edits made during merge resolution are retained when the incoming change deletes their file. The fake Git host and the working copy both retained the new edit.

[src/project/git/gitsync.ts:317](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/gitsync.ts#L317) · [src/project/workingcopy.ts:36](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/workingcopy.ts#L36) · [src/project/workingcopy.ts:52](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/workingcopy.ts#L52)

### 13. Pasted repository folder URLs fail for spaces and encoded names

**Medium** · The URL ending in `/tree/main/my%20thesis` produced the literal directory `my%20thesis`. Loading a fixture containing `my thesis/main.tex` then reported an empty folder. URL components are passed through without decoding. The first slash-separated segment is also unconditionally taken as the branch unless supplied separately.

**Resolution.** Pasted repository folder URLs decode path components and resolve slash-containing branches. Tests passed for encoded spaces, encoded slashes, explicit branches and inferred branches.

[src/project/git/githost.ts:183](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/githost.ts#L183) · [src/project/git/githost.ts:194](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/githost.ts#L194) · [src/project/git/gitsync.ts:98](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/gitsync.ts#L98)

### 14. Server outages are reported as missing or private remote files

**Low** · Return HTTP 429 or 503 while opening a public text file link. Both mapped to the same `missing` result as a 404. The UI can then suggest signing in or ask to retry with a stored credential, even though the server signalled a temporary problem.

**Resolution.** Remote file requests distinguish server errors and rate limits from missing files. Mock 429 and 503 responses reported a retryable failure without a credential prompt.

[src/files/remotefile.ts:249](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/remotefile.ts#L249) · [src/app/remoteopen.ts:122](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/remoteopen.ts#L122)

## Dictionaries and spelling

### 15. Accepting a correction changes correctly spelled names elsewhere

**High** · Enter the sentence `Brian saw a brian scan.` The shipped checker flags only lowercase `brian`. Selecting `brain` yields `Brain saw a brain scan.`. Another example changes `DNA dna RNA` to `AND and RNA` when correcting lowercase `dna`. The correction matches case-folded tokens across the document, including occurrences the checker accepted.

**Resolution.** Suggestions and manual correction propagation operate on checked error spans. The shipped dictionaries and tests/applyfix.test.ts preserve Brian while correcting brian.

[src/spell/wordfix.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/wordfix.ts#L34) · [src/spell/applyfix.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/applyfix.ts#L50)

### 16. A broken dictionary update replaces a working glossary

**Medium** · Import a glossary with `rock → stone`. Reimport it with a new index that declares a six-byte definition but a truncated three-byte definition file. Import reported a successful update and a fresh lookup returned no definition. The bundled loader has a coverage check that the user import path omits.

**Resolution.** StarDict import validates every indexed definition before replacing the saved glossary. A truncated update leaves the previous definition readable in tests/userdicts.test.ts.

[src/dict/userdicts.ts:317](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L317) · [src/dict/userdicts.ts:319](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L319) · [src/dict/stardictload.ts:120](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/stardictload.ts#L120)

### 17. Valid dictionary updates with equal-length definitions are skipped

**Medium** · Change `rock → lava` to `rock → tuff` and reimport. The index offsets and lengths stay identical, so the import reported a duplicate and still returned `lava`. The fingerprint hashes only the index.

**Resolution.** Definition content, synonyms, indexes and interpretation metadata contribute to a versioned fingerprint. The lava-to-tuff update and its subsequent exact duplicate pass tests/userdicts.test.ts.

[src/dict/userdicts.ts:75](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L75) · [src/dict/userdicts.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L84) · [src/dict/userdicts.ts:299](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L299)

### 18. A ZIP can silently import only one of two dictionaries

**Medium** · Package complete dictionaries in `math/lexicon.*` and `music/lexicon.*` in one ZIP. Import reported only Music and produced no failure for Math. Stripping directory names before grouping gives both dictionaries the same component keys.

**Resolution.** The importer groups by full archive member path and processes archives independently. Math and Music both import from matching basenames in tests/userdicts.test.ts.

[src/dict/userdicts.ts:125](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L125) · [src/dict/userdicts.ts:331](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L331)

### 19. A fenced LaTeX example disables checking of surrounding Markdown

**Medium** · In an unnamed draft put a misspelled heading above a fenced minimal LaTeX document and `Final sentense.` below it. The app selected TeX mode, skipped both typos and routed the draft to TeX preview. The early document-class check runs before fenced ranges are removed.

**Resolution.** Document detection examines prose outside Markdown code before choosing TeX mode. The shipped dictionaries flag sentense after the fenced example.

[src/spell/texskip.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/texskip.ts#L55)

### 20. A comment containing the LaTeX end marker hides later errors

**Medium** · In a real TeX body, put the comment `% Put \end{document} at the end.` before `Final sentense.`. Every later word was excluded from checking because the first literal closing marker ends the body scan, even inside a comment.

**Resolution.** TeX body detection ignores markers inside comments and verbatim content. The shipped dictionaries flag the typo following the commented closing marker.

[src/spell/texskip.ts:80](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/texskip.ts#L80)

### 21. An old check can overwrite the new English dictionary selection

**Medium** · Start checking 8,101 words with British and US English enabled. Between batches select US English only and check `colour`. It was flagged until the older pass finished and repopulated the cache. The next render accepted it under US-only settings.

**Resolution.** Replacing the dictionary selection creates a new spelling cache. A delayed result from the old cache cannot overwrite the active result in tests/spellsession.test.ts.

[src/spell/spellsession.ts:79](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellsession.ts#L79) · [src/spell/spellsession.ts:82](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellsession.ts#L82)

### 22. A crashed spell worker reports new misspellings as correct

**Medium** · After simulating a worker error, type `teh`. The checker retained its ready flag, returned true for the word, and the next render displayed zero errors. Crashing after initial readiness but before full dictionary loading also left the completion promise pending.

**Resolution.** Fatal worker errors unset readiness, settle in-flight RPCs and dictionary loading, and prevent later rendering of misleading zero-error statistics. The worker test covers a crash after initial readiness.

[src/spell/spellchecker.ts:177](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellchecker.ts#L177) · [src/spell/spellchecker.ts:248](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellchecker.ts#L248) · [src/spell/spellchecker.ts:262](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellchecker.ts#L262) · [src/app/dictlife.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/dictlife.ts#L84)

### 23. The only offered correction for a Mongolian compound does nothing

**Medium** · The bundled checker marks the complete string `МУИС–ых` and offers `МУИС`. Selecting it returns no edit. The highlighted span covers multiple tokenizer words, while the fallback replacement looks for a single token equal to the whole span.

**Resolution.** Suggestion replacement uses the checked source span, including tokens containing several words or dash characters. The shipped Mongolian dictionary fixture changes МУИС–ых to МУИС.

[src/spell/applyfix.ts:49](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/applyfix.ts#L49) · [src/spell/wordfix.ts:30](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/wordfix.ts#L30)

### 24. Exporting and reimporting ignored words changes the list

**Medium** · Ignore `ACME123`, export the list and import it into a fresh profile. The exporter includes that word and the importer discards it. The same round trip changes `Бат'Уул` to `БатУул`, so the original spelling becomes unignored.

**Resolution.** Dictionary import retains alphanumeric and apostrophe-bearing ignored words and normalizes canonical spellings. The exported entries ACME123 and Бат'Уул round-trip.

[src/spellui/ignorelist.ts:25](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spellui/ignorelist.ts#L25) · [help/zaavar/toli.md:65](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/help/zaavar/toli.md#L65)

### 25. A selected lowercase suggestion becomes uppercase

**Low** · Select the displayed suggestion `the` for `tHE book`. The result is `THE book`. The case-fitting routine applies the source word’s majority-uppercase pattern even to the occurrence the user explicitly selected.

**Resolution.** The selected word receives the displayed suggestion verbatim. The real-dictionary tHE fixture and tests/applyfix.test.ts produce the.

[src/spell/caseform.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/caseform.ts#L50)

### 26. A domain anywhere in a Markdown link label hides neighboring typos

**Low** · The input `[teh example.com news](/guide)` produced zero errors. With `[teh link](/guide)`, the checker correctly flagged `teh`. The skip range spans the whole visible label when it contains a domain.

**Resolution.** Only recognized addresses and link destinations are excluded. The text teh inside a mixed link label is flagged by the shipped dictionaries.

[src/spell/codeskip.ts:53](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/codeskip.ts#L53)

## Editing and document export

### 27. Enter can split a supported Markdown table into a table and a paragraph

**Medium** · Use a pipe table without exterior pipes, with a header, delimiter and three body rows. Press Enter at the end of the second body row. The editor inserts two newlines and the last row becomes a paragraph. Table detection in the toolbar checks the immediate delimiter neighbors, while the parser accepts subsequent rows.

**Resolution.** Toolbar operations recognize later body rows of a pipe table using the header and delimiter. tests/mdblocks.test.ts checks that Enter inserts one newline in the penultimate row.

[src/mdbar/mdcontext.ts:26](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdcontext.ts#L26) · [src/markdown/blocks.ts:123](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/markdown/blocks.ts#L123)

### 28. Exporting a second project can deliver the first project’s PDF

**High** · In one tab, export First.zip as PDF, open Second.zip with the same main.tex filename but different text, then export again. The editor showed Second. Both downloaded PDFs were 14,086 bytes, byte-identical, and contained First’s text. The in-memory PDF cache is keyed by a revision number that starts at 1 for every project. A cache hit bypasses the document digest.

**Resolution.** The in-memory PDF key includes the project instance and revision. The original Chromium reproduction downloaded two PDFs, and pdftotext found First and Second in their respective files.

[src/project/projectstate.ts:190](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L190) · [src/project/projectstore.ts:112](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstore.ts#L112) · [src/preview/texjob.ts:79](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/texjob.ts#L79) · [src/preview/texpreview.ts:98](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/texpreview.ts#L98)

### 29. A document can export another document’s local image

**High** · Open A/A.md and select A/logo.png. Open B/B.md, which references its own different logo.png, then export B to DOCX. No picker appeared for B. Its DOCX embedded the bytes of A’s logo. The shared memory store and IndexedDB both key images by relative source name alone.

**Resolution.** The image cache and IndexedDB now use the Markdown document scope. A Chromium test exported two DOCX files with identically named red and blue logos and compared their embedded PNG bytes before and after reload. Older image records have no document owner, so users must select each legacy image once more.

[src/files/images.ts:178](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/images.ts#L178) · [src/files/images.ts:251](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/images.ts#L251) · [src/files/imagestore.ts:16](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/imagestore.ts#L16)

### 30. Saving a Word correction can produce malformed XML

**Medium** · Start with two Word runs containing `New` and `York`. The first text node explicitly has the valid attribute `xml:space='default'`. Correct to `New York`. Save reported one applied edit, but added a second xml:space attribute to the same element. xmllint accepted the original XML and rejected the saved document part.

**Resolution.** Inserting a run-boundary space replaces an existing xml:space value. xmllint accepted the saved document part and LibreOffice reopened the DOCX and exported the text New York.

[src/office/docx/edit.ts:125](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/edit.ts#L125)

### 31. List and table images disappear from exported slides

**Medium** · Put a local PNG in a Markdown bullet, then repeat with a PNG inside a table cell. Both previews showed the image. Each produced zero picture elements in PPTX, ODP and printed slides. A plain-paragraph control exported one image in each format.

**Resolution.** Slide layout retains image-bearing list items and places pictures inside their table cells. The slide regression checked package image bytes, picture elements in both PPTX and ODP, and image tags in print output.

[src/office/deck.ts:145](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L145) · [src/office/deck.ts:222](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L222)

### 32. The editor reads reordered PowerPoint slides in the wrong order

**Medium** · Swap two slide references in the presentation’s slide-ID list, as PowerPoint does on reordering. The editor still showed Introduction before Results when the deck specified Results first. The importer sorts XML parts by filename number.

**Resolution.** PowerPoint import follows the slide ID list and package relationships, with notes ordered by their associated slides. A reordered deck imported Results before Intro and omitted an unreferenced slide part.

[src/office/pptx/index.ts:26](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/pptx/index.ts#L26) · [src/office/pptx/index.ts:32](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/pptx/index.ts#L32)

### 33. PDF export erases a literal LaTeX command from Markdown code

**Medium** · Put `\includegraphics[width=1cm]{logo.png}` between two lines of a fenced code example. The exported .tex preserved all three lines. Text extracted from the browser-generated PDF had a blank line in the middle. Image rewriting matches the literal example in verbatim content and replaces it with an empty string.

**Resolution.** Markdown PDF image rewriting respects TeX verbatim content. A Chromium PDF export that previously extracted as Before After now includes the literal includegraphics command and logo.png.

[src/export/exportformats.ts:117](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportformats.ts#L117)

### 34. Standalone LaTeX replaces a valid image with a missing-image box

**Medium** · With figures/sample.png supplied, use `\graphicspath{{figures/}}` followed by `\includegraphics{sample.png}`. The app reports the image missing and prints a box. Naming figures/sample.png explicitly works. The standalone image resolver tries literal path and extension candidates without consulting graphicspath.

**Resolution.** Standalone compilation, source ZIP export, and the image cache stamp use graphicspath directories. Poppler identified the supplied 8-by-5 RGB image in the browser-generated PDF.

[src/tex/teximages.ts:96](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/tex/teximages.ts#L96) · [src/tex/teximages.ts:106](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/tex/teximages.ts#L106)

## Collaboration and offline storage

### 35. Sharing a second file from another tab loses the first room registration

**High** · Open two tabs in one profile, each with a different file, before sharing either. Create an invite in A and then in B against the local collaboration worker. Shared storage went from one record for A to one record for B. After reloading A, its Share button was inactive. Each tab writes its own startup snapshot of the entire rooms array.

**Resolution.** Per-slot room registrations migrate from the legacy list, preserve independent tab changes and reject late grants for rooms that another tab removed or replaced. A two-tab browser test retained both active invitations after reload.

[src/collab/collab.ts:247](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/collab.ts#L247) · [src/collab/collab.ts:253](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/collab.ts#L253)

### 36. Replacing an emoji corrupts shared text for other editors

**Medium** · In a shared text or project file, replace 😀 with 😁 in `A😀Z`. The author’s textarea showed `A😁Z`, but a second Yjs document received `A��Z`. The minimal diff retains the common high surrogate. The resulting deletion splits the original character and the update contains a lone low surrogate.

**Resolution.** The shared-text diff expands edit boundaries to preserve complete UTF-16 surrogate pairs. A Yjs round trip checks the actual characters a peer receives.

[src/core/textdiff.ts:12](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/core/textdiff.ts#L12) · [src/collab/textbind.ts:59](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/textbind.ts#L59) · [src/collab/projectdoc.ts:200](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/projectdoc.ts#L200)

### 37. Reset deletes other applications’ data on the same origin

**High** · On a disposable browser origin, create separate localStorage and sessionStorage draft keys and an unrelated IndexedDB database, then confirm the spellchecker’s Reset. After navigation both keys and the database were gone. The dialog describes spellchecker data. This affects deployments sharing an origin with another app, including separate subpaths.

**Resolution.** Reset removes the spellchecker’s drafts and project database. New presentation settings use app-specific keys. Reset preserves shared legacy keys such as theme and layout and records that the editor must ignore their values. Chromium verified theme changes and reset across the editor and help tabs.

[src/ui/wipe.ts:16](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/ui/wipe.ts#L16) · [src/ui/wipe.ts:23](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/ui/wipe.ts#L23) · [src/ui/wipe.ts:38](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/ui/wipe.ts#L38)

### 38. Startup recovery disables offline use for sibling apps

**Medium** · Exercise the boot-rescue path with a controlled page and two same-origin service-worker scopes. It called unregister on both registrations and deleted both Workbox precaches. A local harness verified the calls for both the app and a separate sibling scope. A failing spellchecker boot can therefore force that sibling to reinstall its offline assets.

**Resolution.** Boot recovery matches both the active spellchecker worker and its registration scope before removing the corresponding precache. A two-scope test verifies the sibling stays registered.

[public/app-init.js:98](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/public/app-init.js#L98) · [public/app-init.js:110](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/public/app-init.js#L110)

## Test infrastructure and workers

### 39. A stalled TeX mirror can prevent trying the next mirror

**Medium** · Simulate an upstream that returns HTTP headers and then stalls before its first six body bytes. After five configured timeout intervals the worker still waited on the first mirror and its abort signal had not fired. Releasing that stream allowed the second mirror to succeed. The timeout is cleared when headers arrive, before archive validation reads the body.

**Resolution.** The mirror timeout stays active until the worker validates the archive signature. A stalled first stream now aborts and the second mirror supplies the archive.

[worker/texlive/src/index.ts:21](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/worker/texlive/src/index.ts#L21) · [worker/texlive/src/index.ts:97](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/worker/texlive/src/index.ts#L97) · [worker/texlive/src/index.ts:104](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/worker/texlive/src/index.ts#L104)

### 40. The documented mobile test command is missing

**Low** · Running the README’s `npm run test:mobile` exits with code 1 and “Missing script”. A shell script exists, but the package scripts have no entry for it.

**Resolution.** The documented npm command now invokes the existing mobile testing script.

[README.md:39](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/README.md#L39) · [package.json:8](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/package.json#L8) · [scripts/mobile-test.sh:1](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/scripts/mobile-test.sh#L1)

### 41. Browser tests hard-code Windows and Linux keyboard behavior

**Medium** · The Git commit helper sends Control+S. The production shortcut handler requires Command+S on macOS and rejects Control+S. Affected tests wait for a commit dialog that the keystroke never opened. The merge-retry scenario also sends the Windows line-end key, and link copying expects Windows shortcut labels. Updating only the test driver to use the macOS bindings and labels made all 11 affected Chromium tests pass.

**Resolution.** Browser tests send the platform’s primary modifier and the appropriate macOS navigation keys. The clipboard tooltip test checks the shortcut the running platform displays.

[tests/e2e/gitsteps.ts:35](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/tests/e2e/gitsteps.ts#L35) · [src/editor/shortcuts.ts:245](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/shortcuts.ts#L245)

### 42. Browser tests leave a fixture directory behind after each suite

**Low** · The browser harness creates a temporary directory for six sample documents. Its close method deletes the Vite cache and leaves the document directory on disk. After the test processes exited, seven directories from this audit remained in the system temporary folder, each containing the same six fixtures. Repeated local runs accumulate these files.

**Resolution.** Closing the test application removes its generated sample files and its Vite cache. Cleanup also runs when closing the browser or server throws.

[tests/e2e/harness.ts:54](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/tests/e2e/harness.ts#L54) · [tests/e2e/harness.ts:153](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/tests/e2e/harness.ts#L153)

## Office documents and encoding

### 43. Reloading one Word file can export another tab’s document package

**High** · Open two different files named `minutes.docx` in separate, already-open browser tabs. Give them matching visible text and different Word titles. A save from tab A initially preserved `SOURCE_A_ONLY`. After opening B and reloading A, A retained its own slot ID but its export contained `SOURCE_B_ONLY`. All four uncompressed ZIP members matched B’s package in both Firefox and WebKit. With different filenames, WebKit instead changed A to `minutes.txt` and exported 20 bytes of extracted text. One browser-wide Office record stores the active package, and restoration checks the filename.

**Resolution.** Office packages persist under the owning slot. Firefox and WebKit exported every original ZIP member from A after opening B with either the same or a different name and reloading A.

[src/core/storage.ts:67](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/core/storage.ts#L67) · [src/app/officesession.ts:187](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/officesession.ts#L187) · [src/app/officesession.ts:203](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/officesession.ts#L203) · [src/app/draftfile.ts:18](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/draftfile.ts#L18)

### 44. Opening an unrecognized binary file can make Save overwrite it as text

**High** · A generated `budget.ods` spreadsheet contained a cell with `Тайлан`. With the standard spreadsheet MIME type, the opener declined the file and preserved its bytes. When the file picker supplied an empty MIME type, the same 793-byte workbook opened in the text editor. Saving without typing replaced it with 1,063 bytes that could no longer be read as a workbook. The test exercised the real file-open and save paths through a disposable writable handle.

**Resolution.** The text importer checks file type and decoded content before attaching a writable handle. The original spreadsheet probe kept all 793 bytes with and without a MIME type.

[src/core/filetypes.ts:107](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/core/filetypes.ts#L107) · [src/files/fileopen.ts:114](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L114) · [src/files/filesave.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L34)

### 45. A spelling correction can remove a working hyperlink in ODT and ODP

**Medium** · Apply one suggestion to the two occurrences of `speling` on either side of a linked `Support` label. Save reported one applied edit. The words `spelling Support spelling` remained visible, but the link’s label was empty in both saved packages. Apple’s document reader converted the original ODT to HTML with an anchor and the corrected ODT to an ordinary paragraph. The paragraph edit spans the link between the two replacements.

**Resolution.** An edit spanning multiple XML text nodes is split around unchanged words. The original ODT and ODP suggestion tests retained the clickable Support label, and independent Apple and LibreOffice conversions preserved the link.

[src/office/linediff.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/linediff.ts#L50) · [src/office/docx/edit.ts:182](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/edit.ts#L182)

### 46. Valid Word and OpenDocument XML namespace prefixes can produce an empty editor

**Medium** · Change the prefix used for the document text namespace while retaining the same namespace URI throughout the document. With both DOCX and ODT, the app imported an empty string. Apple’s `textutil` read `Quarterly report.` and `Монгол.` from both files. The importer matches literal tag prefixes.

**Resolution.** Office XML resolves namespace prefixes using scoped declarations and retains the source prefix when writing edits. Apple textutil and the app agreed on the alternate-prefix DOCX and ODT fixtures, and a regression verifies namespace-correct generated whitespace.

[src/office/docx/xml.ts:72](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/xml.ts#L72) · [src/office/docx/parse.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/parse.ts#L84) · [src/office/odf/parse.ts:5](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/parse.ts#L5)

### 47. Word and OpenDocument files with UTF-16 XML can open blank

**Medium** · Encode the document XML in UTF-16 with its byte-order mark and matching encoding declaration. Both DOCX and ODT imported as empty. Apple’s reader still returned the two original paragraphs, and the UTF-8 source served as a control. The Office importers decode the package entry as UTF-8.

**Resolution.** Office XML reads and writes UTF-16 parts with their original byte order. Tests covered DOCX and ODF in both big-endian and little-endian forms before and after editing, and Apple's reader independently confirmed the import fixtures.

[src/office/docx/index.ts:32](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/index.ts#L32) · [src/office/odf/index.ts:64](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/index.ts#L64)

### 48. OpenDocument whitespace can disappear between words

**Medium** · Encode an ODT tab, line break and three spaces with paired opening and closing tags. The importer returned `ColumnPriceNextItem`. Apple’s reader preserved the tab, line break and three spaces. The equivalent self-closing elements served as a control.

**Resolution.** OpenDocument tabs, line breaks, and explicit spaces now support both paired and self-closing tags. Tests verified the tab, newline, three spaces, and a subsequent correction to the paired space element.

[src/office/odf/parse.ts:82](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/parse.ts#L82) · [src/office/odf/parse.ts:99](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/parse.ts#L99)

### 49. Numbered substeps become top-level bullets in exported presentations

**Medium** · In a Markdown slide, add numbered steps `Align` and `Tighten` under a `Set up` bullet. Its HTML preview retained the nested ordered list. The PowerPoint export had zero numbered paragraphs, ODP had zero numbered lists, and the print layout used four bullet marks. This changes the meaning of procedures that refer to step numbers.

**Resolution.** Presentation exports carry list depth, marker type, and ordinal from the Markdown list tree. The original probe found two numbered PowerPoint paragraphs, a nested ordered OpenDocument list, and the print markers bullet, 1, 2, bullet.

[src/office/deck.ts:169](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L169) · [src/office/deck.ts:178](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L178)

### 50. Word export can download a DOCX package with a PDF filename

**Medium** · Select Word export for a Markdown file, enter `audit-report.pdf` in the complete filename field and confirm. WebKit downloaded 4,547 bytes beginning with `PK` and containing `word/document.xml`. The `.docx` control contained the expected Mongolian paragraph. The filename validator accepts a recognized extension even when it differs from the selected format.

**Resolution.** Export corrects a recognized mismatched extension to the chosen format while preserving same-format aliases. Chromium downloaded a .docx named from a typed .pdf and its Word XML and PNG bytes were verified.

[src/export/exportformats.ts:277](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportformats.ts#L277) · [src/export/exportformats.ts:286](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportformats.ts#L286) · [src/export/export.ts:337](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/export.ts#L337)

### 51. Saving or archiving can change a file’s encoding while preserving its old declaration

**Medium** · Open Windows-1251 HTML containing `Монгол улс.` and press Save without editing. Apple’s HTML reader displayed `РњРѕРЅРіРѕР» СѓР»СЃ.` afterward. A second path reproduced the same encoding mismatch without saving an individual file. Import and export a project ZIP containing an untouched `chapter.tex` declaring Windows-1251. The editor read `Привет`, but a reader honoring the exported declaration read `РџСЂРёРІРµС‚`. The file writers emit UTF-8 while the original declarations remain in the text.

**Resolution.** Standalone and project writers preserve the decoded source encoding. The original Windows-1251 HTML save and untouched TeX ZIP round-trip both retained the declared text.

[src/archive/cp1251.ts:72](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/archive/cp1251.ts#L72) · [src/files/filesave.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L34) · [src/project/projectstate.ts:85](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L85) · [src/project/projectsave.ts:71](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L71)

## File identity and project saves

### 52. A bookmark copied from the second open file with the same name returns to the first

**Medium** · Open `North/notes.txt` and `South/notes.txt` in separate slots and copy the second slot’s link. Firefox produced `#file/notes.txt`. After switching away and following the link, the editor displayed `North notebook`. WebKit independently reproduced this with two `minutes.docx` files. The bookmark stores the basename, and navigation selects the first matching slot.

**Resolution.** New file bookmarks contain the slot ID and legacy filename-only links still work. The Firefox duplicate-name bookmark selected the second document.

[src/app/urlnav.ts:61](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/urlnav.ts#L61) · [src/app/slothash.ts:39](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/slothash.ts#L39) · [src/app/urlnav.ts:85](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/urlnav.ts#L85)

### 53. Opening a namesake as a new file can replace the existing editor slot

**Medium** · With a clean `notes.txt` open, accept an embedded text link whose dialog promises a new file named `notes.txt`. Firefox replaced the contents of the only slot with `Visitor copy`. Selecting two distinct same-named text files together through the browser file input also left just one slot containing the second file. Without handles for both files, the open policy treats a matching basename as a candidate to reload. The tests checked slot IDs and counts.

**Resolution.** Embedded links and multi-file selections open independent slots. Browsers hide the path of files selected individually. When both files lack handles, picking one changed file reloads the sole same-named slot, with confirmation for unsaved edits. Multiple candidates or a handle on only one side open a new slot. Firefox verified the link and multi-file paths.

[help/zaavar/file.md:23](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/help/zaavar/file.md#L23) · [src/app/urlnav.ts:101](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/urlnav.ts#L101) · [src/app/openpolicy.ts:49](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/openpolicy.ts#L49) · [src/app/openpolicy.ts:69](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/openpolicy.ts#L69) · [src/files/fileopen.ts:128](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L128)

### 54. Archiving a project can silently omit authored configuration files

**Medium** · Import a ZIP containing `main.tex`, `notes.txt`, `.latexmkrc` and `.editorconfig`, then immediately archive it again. Both ordinary files were present and the `notes.txt` bytes matched. Both configuration files were absent from the new archive. The common project filter discards every path component beginning with a dot before export can preserve it.

**Resolution.** ZIP import preserves authored dotfiles alongside ordinary files. The original archive probe retained .latexmkrc and .editorconfig.

[help/zaavar/project.md:83](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/help/zaavar/project.md#L83) · [src/tex/texproject.ts:7](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/tex/texproject.ts#L7) · [src/project/projectsources.ts:70](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsources.ts#L70) · [src/project/projectsave.ts:66](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L66)

### 55. Renaming a file in a read-only folder can leave Save reporting no changes

**Medium** · Open a folder for which write permission is denied, then rename `old.txt` to `new.txt` in the project tree. The editor displayed `new.txt`, the source folder still contained `old.txt`, and the project immediately reported `unsaved=false` and `Save=clean`. The state check covers dirty contents and fresh files but overlooks this structural change for read-only folders. This occurs before any reload.

**Resolution.** Read-only folder renames flag a structural export and Save downloads the updated project ZIP. The source folder retained its original filename.

[src/project/treecontrol.ts:138](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/treecontrol.ts#L138) · [src/project/projectedit.ts:68](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectedit.ts#L68) · [src/project/projectstore.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstore.ts#L55) · [src/project/projectsave.ts:38](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L38)

### 56. Saving separate folder edits can give both downloads the same filename

**Medium** · In a read-only folder, edit `north/intro.tex` and `south/intro.tex`. Save delivered the two different revised texts and marked the project clean. Both downloads were named `intro.tex`, with no directory component to tell the user which file to replace. The individual-file export uses the basename for every changed path.

**Resolution.** Folder Save disambiguates downloads with the same basename using their directory paths. Both original fixture texts were exported with distinct names.

[src/project/projectsave.ts:39](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L39) · [src/project/projectsave.ts:53](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L53) · [src/project/linkfiles.ts:7](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/linkfiles.ts#L7)

### 57. Reloading an untouched Windows text file can mark it as edited

**Low** · In WebKit, open `windows.txt` containing `First.` and `Second.` separated by CRLF. The newly opened file was clean. Reloading normalized the textarea to LF, displayed the unsaved indicator and prompted to discard changes on Close. The saved checksum and restored textarea used different representations of the same two lines.

**Resolution.** Open and saved checksums use normalized editor newlines and disk writes preserve CRLF. Reloading an untouched Windows file remained clean in Firefox and WebKit.

[src/files/fileopen.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L84) · [src/mdbar/fileslotops.ts:114](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/fileslotops.ts#L114) · [src/editor/editortext.ts:74](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/editortext.ts#L74) · [src/slots/slotlist.ts:57](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/slots/slotlist.ts#L57)

## Editing, search and keyboard access

### 58. An immediate reload can preserve the draft and lose its Undo history

**Medium** · Enter `First sentence.`, allow it to persist, append ` Revised.` and immediately reload. The full revised draft returned, but Undo left the text intact. A separate control that waited 1.5 seconds before reloading could undo the same edit. Draft text flushes on page hide while undo history still has a pending timer.

**Resolution.** A tab-scoped checkpoint covers pending undo writes until IndexedDB commits. Chromium 156 restored the full draft and then undid the final insertion after both immediate and delayed reloads.

[src/editor/undohistory.ts:62](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L62) · [src/editor/undohistory.ts:119](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L119) · [src/editor/drafttext.ts:142](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/drafttext.ts#L142)

### 59. Undo after IME composition can select and replace an adjacent letter

**Medium** · Place the caret between A and B in `ABCDE`, compose and commit the Japanese character `に`, then Undo. Chromium restored `ABCDE` but selected B. Typing X produced `AXCDE`. The original caret position would have produced `AXBCDE`. The test used Chromium’s text-composition input events.

**Resolution.** The history captures the selection at composition start. Chromium's native IME test restores the original caret and produces AXBCDE after typing.

[src/editor/undohistory.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L84) · [src/editor/undohistory.ts:146](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L146) · [src/editor/undohistory.ts:197](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L197)

### 60. Applying Italic to prose can delete multiplication signs from inline code

**Medium** · Select the whole sentence “Area is `2 * 3 * 4`.” and click Italic. Both the Markdown source and the rendered code lost the two multiplication signs. The toolbar treated operators inside the code span as italic delimiters.

**Resolution.** The Italic operation leaves marker characters inside inline code untouched. Chromium 156 renders the literal multiplication operators inside an emphasized code element.

[src/mdbar/mdedit.ts:191](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdedit.ts#L191) · [src/mdbar/mdedit.ts:335](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdedit.ts#L335)

### 61. Right Align can rewrite a literal example in a fenced code block

**Medium** · Put a literal centered-div example inside a fenced Markdown code block. With the caret in the example body, click Right Align. The toolbar changed the example’s `.center` to `.right`. The enclosing-div search interpreted literal code as surrounding layout markup.

**Resolution.** Alignment skips literal div markers while locating the surrounding block. Chromium 156 preserves the complete fenced example when Right Align is selected.

[src/mdbar/mdalign.ts:54](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdalign.ts#L54) · [src/mdbar/mdalign.ts:180](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdalign.ts#L180) · [src/mdbar/mdalign.ts:187](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdalign.ts#L187)

### 62. Rotating a local image can edit a different image’s Markdown

**Medium** · Put an unavailable remote cover image above a local PNG, resolve the PNG through the picker, and rotate the visible local image. The remote cover’s Markdown gained `{rotate=90}`. The local image was untouched. The preview and the Markdown source count blocked images differently.

**Resolution.** Blocked remote placeholders count toward the preview image position. The original Chromium rotation probe confirmed the remote cover remained intact while the local image gained rotate=90.

[src/preview/mdimages.ts:45](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/mdimages.ts#L45) · [src/preview/imageedit.ts:89](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/imageedit.ts#L89) · [src/preview/imageedit.ts:115](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/imageedit.ts#L115)

### 63. Rotating a local PNG can break a valid filename containing parentheses

**Medium** · Load `![](figure(1).png)` and rotate the visible image. The source became `![](figure(1){rotate=90}.png)`, inserting the rotation attribute inside the filename. The Markdown parser supports the original path, while the editing matcher stops at the first closing parenthesis.

**Resolution.** Image editing recognizes balanced parentheses in the Markdown destination. The original Chromium probe rotated figure(1).png and verified that the attribute followed the complete destination.

[src/mdbar/mdinsert.ts:130](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdinsert.ts#L130) · [src/mdbar/mdinsert.ts:158](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdinsert.ts#L158) · [src/markdown/inline.ts:193](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/markdown/inline.ts#L193)

### 64. Find Next skips matches after the 10,000th occurrence

**Low** · Enter `a ` 10,001 times. Select the 10,000th match at offset 19,998 and press Enter to move to the next result. Find jumped to offset 0 and skipped the final occurrence at offset 20,000. The `10000+` indicator acknowledged the extra matches.

**Resolution.** Find navigation includes the complete match set. Chromium 156 advances to offset 20000 and shows 10001/10001.

[src/editor/findmodel.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findmodel.ts#L34) · [src/editor/findbar.ts:423](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findbar.ts#L423) · [src/editor/findbar.ts:451](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findbar.ts#L451)

### 65. Find can miss visually identical Mongolian text

**Low** · In `Сайн байна уу?`, search for `Сайн` and observe one match. Enter the same query with и followed by a combining breve in place of й. The count dropped to zero. These two Unicode spellings are canonically equivalent, and the search does not normalize them.

**Resolution.** Find uses canonical normalization and maps matches back to original UTF-16 offsets. Chromium finds either spelling of Сайн, and tests/findmodel.test.ts verifies replacement in decomposed source.

[src/editor/findmodel.ts:28](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findmodel.ts#L28) · [src/editor/findmodel.ts:30](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findmodel.ts#L30)

### 66. The case button can change only half of an accented Mongolian word

**Low** · Put the caret in the second half of `мо́нгол` and click Aa. The result was `мо́НГОЛ`. The word-selection loop stopped at the combining accent, leaving the first half lowercase.

**Resolution.** Combining marks are part of case-conversion word boundaries. Chromium 156 converts the entire accented Mongolian word to uppercase.

[src/mdbar/mdcase.ts:5](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdcase.ts#L5) · [src/mdbar/mdcase.ts:59](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdcase.ts#L59)

### 67. Keyboard focus can escape the Export dialog and edit the draft behind it

**Medium** · At a 390 × 844 viewport in Firefox, Shift+Tab from the export filename reached the underlying Open button. Continuing backwards reached the editor. Escape left the dialog visible and typing ` EDIT` modified the underlying draft. The dialog handles keys only inside its overlay and allows focus to leave it.

**Resolution.** The Export overlay is a native modal dialog with contained forward and backward Tab navigation. At 390 by 844, Firefox kept focus inside until Escape and the draft remained unchanged.

[src/export/export.ts:268](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/export.ts#L268) · [src/export/exportmarkup.ts:53](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportmarkup.ts#L53)

### 68. Renaming a project file can send the next keyboard command to a different file

**Medium** · With `main.tex` active, keyboard-rename `chapters/detail.tex` to `chapters/renamed.tex` in the project tree. Focus moved to `main.tex`. Pressing Delete opened a confirmation naming `main.tex`. The test cancelled and verified both files still existed. The tree tries to restore the old path after re-rendering, then falls back to the active file.

**Resolution.** Tree rename restores keyboard focus to the renamed row. Firefox’s next Delete confirmation named renamed.tex and both files remained intact after cancelling.

[src/project/treecontrol.ts:209](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/treecontrol.ts#L209) · [src/project/panelrender.ts:66](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/panelrender.ts#L66)

## Browser input and worker compatibility

### 69. Dragging Mongolian text into Firefox can bypass letter normalization

**Medium** · Drag ordinary selected text containing the decomposed form of `Ёстой` into an empty document. Firefox placed the caret after the dropped word, and the editor skipped its normalization step because the selection was empty. Save produced 14 UTF-8 bytes for the word. The composed form occupies 10 bytes. Separate typing and Command+V controls composed the relevant Mongolian letters correctly. Find showed `0/0` for the ordinarily typed word and `1/1` for the decomposed spelling. The checked-in test manually selects the inserted characters before it dispatches a synthetic input event.

**Resolution.** Collapsed drops are normalized using the inserted data and caret. Firefox 157 produced the composed word for both native drag paths and saved its expected 10 UTF-8 bytes.

[src/app/editorinput.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/editorinput.ts#L50) · [src/editor/editortext.ts:224](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/editortext.ts#L224) · [src/editor/editortext.ts:226](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/editortext.ts#L226) · [tests/e2e/text.e2e.ts:74](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/tests/e2e/text.e2e.ts#L74)

### 70. The locked worker test runtime cannot start with the deployment’s compatibility date

**Low** · Start the collaboration worker locally with the repository’s locked runtime and the compatibility date from its Wrangler configuration, 2026-09-01. The runtime rejected startup and reported that it supports dates only through 2026-08-06. The checked-in harness uses 2026-08-01. With that earlier date the same local worker passed a scheduled maintenance test, short-link expiry and room cleanup. Consequently the existing suite cannot exercise the deployed compatibility settings.

**Resolution.** The local harness reads the deployment compatibility date from Wrangler. The dependency lock pins a compatible workerd release, and the scheduled maintenance probe ran at that date.

[worker/collab/wrangler.toml:3](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/worker/collab/wrangler.toml#L3) · [tests/helpers/collabserver.ts:70](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/tests/helpers/collabserver.ts#L70) · [package-lock.json:6806](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/package-lock.json#L6806)

## Follow-up findings

### 71. Inline code containing asterisks prevents the surrounding Markdown emphasis from rendering

**Medium** · Parsing the author-supplied source *Area is `2 * 3 * 4`.* produced a code node between two literal text nodes. The preview had no emphasis element. This also reproduced without pressing a toolbar button.

**Resolution.** Inline code contents are protected during parsing of enclosing markup. The handwritten example and the browser preview both retain emphasis and the original code.

[src/markdown/inline.ts:79](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/markdown/inline.ts#L79) · [src/markdown/inline.ts:233](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/markdown/inline.ts#L233)

### 72. Applying Italic deletes multiplication signs in ordinary prose

**Medium** · Applying the toolbar operation to the full sentence Area is 2 * 3 * 4. produced *Area is 2  3  4.* in the editor. Neither asterisk was a valid emphasis delimiter.

**Resolution.** Whitespace-surrounded arithmetic operators remain literal during format toggling and rendering. tests/mdblocks.test.ts verifies both source preservation and the emphasized preview.

[src/mdbar/mdedit.ts:191](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/mdbar/mdedit.ts#L191) · [src/mdbar/mdedit.ts:344](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/mdbar/mdedit.ts#L344)

### 73. Heading duplicates a leading empty line

**Low** · With the caret at offset zero in a document beginning with a newline followed by Body, Heading returned two newlines before Body. The first blank line was reported as starting at offset one.

**Resolution.** Offset zero maps to the beginning of the first line, including when the line is empty. tests/coretext.test.ts and tests/mdblocks.test.ts verify the boundary and Heading operation.

[src/core/text.ts:14](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/core/text.ts#L14) · [src/mdbar/mdedit.ts:49](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/mdbar/mdedit.ts#L49)

### 74. Overlapping word-token iterators repeat tokens from earlier in the document

**Low** · After reading one from an iterator over one two three, enumerating another document and resuming the first returned two, one, two, three. Two exported iterators shared a mutable regex cursor. This was verified at the iterator API.

**Resolution.** Each tokenizer invocation uses an independent match iterator. tests/spellchecker.test.ts resumes the original stream at the correct token after a nested traversal.

[src/spell/spellchecker.ts:349](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/spell/spellchecker.ts#L349) · [src/spell/spellchecker.ts:352](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/spell/spellchecker.ts#L352)

### 75. Another application’s storage hides the first-use spelling hints

**Low** · Start with a fresh spellchecker profile and a single localStorage entry belonging to another same-origin application. The first-use spelling hint was absent, and the editor instead offered the returning-user prompt. A profile containing only the spellchecker’s saved theme still behaves as a returning user.

**Resolution.** First-use detection now checks for recognized spellchecker keys. Reset and onboarding use the same ownership check.

[src/core/store.ts:111](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/core/store.ts#L111) · [src/spellui/suggestclick.ts:41](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/spellui/suggestclick.ts#L41)

### 76. A partial mirror outage is reported as a missing TeX package

**Medium** · For the same package, let one mirror return 404 and the other two return 503. The worker returned 404 and the client displayed “package not found.” When all three mirrors returned 404 the same message was appropriate.

**Resolution.** The worker reports a missing package only when every configured mirror confirms it. A mixed result returns 502 so users can distinguish a service failure.

[worker/texlive/src/index.ts:99](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/worker/texlive/src/index.ts#L99) · [src/tex/texfetch.ts:151](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/tex/texfetch.ts#L151)

### 77. A metadata-only TeX archive request can trigger a full cache download

**Low** · Issue a HEAD request for a valid, uncached TeX archive. The worker cloned the response into its cache and returned a stream even after it had all the required headers. The fixture recorded a cache write while the rest of its upstream archive remained pending.

**Resolution.** HEAD now releases the archive reader after checking its signature, skips the cache write and returns headers with an empty body. GET still validates and caches the package.

[worker/texlive/src/index.ts:158](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/worker/texlive/src/index.ts#L158) · [worker/texlive/src/index.ts:161](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/worker/texlive/src/index.ts#L161)

### 78. Inserting two different photos with identical file metadata can silently replace the first photo

**Medium** · On origin/main 7fcfc3a, equal-sized files containing red and tan, both named photo.png with the same MIME type and modification timestamp, received the same image path. The second insertion overwrote the bytes used by earlier references. The fixed store allocates photo-2.png.

**Resolution.** Inserting a distinct photo now reserves a new Markdown image path even when its filename, size, MIME type, and modification time match a previously inserted photo.

[src/files/images.ts:124](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/files/images.ts#L124) · [src/files/images.ts:126](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/files/images.ts#L126)

### 79. Word extension metadata using a locally rebound prefix can become editable document text

**Medium** · On origin/main 7fcfc3a, openDocx extracted Actual, Metadata, Last when a vendor subtree declared its own foreign w namespace. The fixed parser extracts Actual and Last and preserves the source context after the foreign subtree.

**Resolution.** A foreign XML namespace that reuses an Office prefix is excluded from the editable text. Scoped Office bindings resume after the foreign subtree, and the existing legacy prefix-only fixtures still pass.

[src/office/docx/xml.ts:72](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/office/docx/xml.ts#L72) · [src/office/docx/parse.ts:84](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/office/docx/parse.ts#L84)

### 80. An in-progress project PDF export can include edits made after the export was requested

**Medium** · On origin/main 7fcfc3a, a controlled Chromium test paused the ordinary project digest while an export of 'Captured source.' was in flight, changed the editor to 'Later revision.', then released the digest. Poppler extracted 'Later revision.' from that export. The patched application exported 'Captured source.' in the same run.

**Resolution.** PDF export now takes a revision-specific snapshot of the project sources before asynchronous work begins. The same Chromium export, with its digest held while the user typed a later revision, yielded Captured source instead of Later revision.

[src/project/projectstore.ts:76](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/project/projectstore.ts#L76) · [src/preview/texjob.ts:290](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/preview/texjob.ts#L290)

### 81. Service worker activation can erase a nested installation’s offline files

**Medium** · Generate the configured worker for /editor/ and activate it with an existing /editor/other/ Workbox precache on the same origin. Workbox 7.4.1 matched the parent scope as a substring of the nested cache name and deleted the entire nested cache, including its offline page. A separate file that dropped out of the parent manifest was correctly removed. This occurs during normal activation, independently of the boot-recovery timer in #38.

**Resolution.** The worker now skips Workbox’s optional cleanup of other cache containers. During activation it retained the nested installation’s offline page and the parent’s current asset, and removed the obsolete parent asset. Cache containers from older Workbox formats may remain. See tests/precacheactivation.test.ts.

[vite.config.ts:145](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/vite.config.ts#L145) · [package-lock.json:8885](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/package-lock.json#L8885)

### 82. Reopening a file restored to its original contents can leave the editor showing an older revision

**Medium** · Open a text file containing “first”, change it on disk to “second”, and reopen it. Restore “first” on disk and reopen once more. The editor still showed “second” in the one existing slot. The original byte hash matched before the application compared the latest saved text. The baseline policy and slot functions reproduced this sequence, as did the Chromium file picker with Mongolian text.

**Resolution.** Text files now match the latest saved text checksum. Byte hashes still identify binary packages and slots with no saved text checksum. The reopening regression checks that the same slot follows the file through two disk revisions and a return to its original contents.

[src/core/fileslots.ts:61](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/core/fileslots.ts#L61) · [src/app/filewiring.ts:95](https://github.com/bataak/spellchecker/blob/7fcfc3a8272aecaf64bcf40fc7cec2d5ed3c16cb/src/app/filewiring.ts#L95)
