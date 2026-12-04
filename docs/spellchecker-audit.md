# Spellchecker bug report and remediation

**70 findings.** 16 high, 44 medium and 10 low. The first two audit passes examined version 1.134.1 (`287d828`). Remediation started from upstream version 1.134.2 (`7fcfc3a`). Numbers in this document are audit identifiers.

## Verification

Baseline unit suite: 2,325 passed. On the original macOS Firefox run, 125 browser cases passed, 11 failed and five were skipped. The 11 shortcut failures passed with platform-correct test input.

The audit used disposable documents, browser profiles, local filesystem doubles and a local collaboration worker. Live provider authorization, production TURN, physical mobile hardware and physical printing remain outside the tested scope.

## Files, projects and Git

### 1. Save can destroy a reopened PDF

**High** · Open a PDF twice with a writable native file handle, then press Save without editing. A 592-byte invoice became the 17 bytes of extracted text `Invoice total 120`. A second independent fixture shrank from 3,180 bytes to 28. Reopening attaches the PDF handle to the text writer.

**Resolution.** Verification pending.

[src/files/fileopen.ts:136](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L136) · [src/files/filesave.ts:124](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L124)

### 2. Save can write the previous tab’s text into a large file

**High** · Open a 200,001-character A, switch to B containing `short B`, then switch back and invoke Save while A is being restored from IndexedDB. A’s handle is already active while the textarea still contains B. The write put seven bytes into A. The editor subsequently displayed A’s original 200,001 characters.

**Resolution.** Verification pending.

[src/mdbar/draftswitch.ts:80](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/draftswitch.ts#L80) · [src/slots/slotswitch.ts:93](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/slots/slotswitch.ts#L93)

### 3. A delayed save marks a different file clean

**High** · Modify A and B. Start saving A, switch to B while the write is pending, then let it finish. Only A was written. The toolbar marked B clean and left A dirty. Closing B can now discard its edits without a prompt. The save-completion callback reads the current slot and text.

**Resolution.** Verification pending.

[src/files/filesave.ts:132](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L132) · [src/mdbar/fileslotops.ts:112](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/fileslotops.ts#L112)

### 4. Closing Word silently drops spelling corrections

**High** · Open a DOCX, apply the suggested change from `алдаатй` to `алдаатай`, and close its tab. The editor had one pending correction, but displayed no dirty indicator or confirmation. Reopening showed the typo. Office open never records the initial checksum, and a null checksum counts as clean.

**Resolution.** Verification pending.

[src/files/fileopen.ts:95](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L95) · [src/slots/slotlist.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/slots/slotlist.ts#L55) · [src/mdbar/fileslotops.ts:70](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/fileslotops.ts#L70)

### 5. Opening another project can substitute an unrelated file

**High** · With standalone A/main.tex on screen, open writable folder B containing a different main.tex. The project opener picked B’s file by basename, assigned A’s text to it and closed A’s slot. Saving B then wrote A’s source to B’s disk file. The reproduction used two different file contents and an unmodified standalone A.

**Resolution.** Verification pending.

[src/project/projectlink.ts:302](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectlink.ts#L302) · [src/project/linkfiles.ts:85](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/linkfiles.ts#L85) · [src/project/linkopen.ts:58](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/linkopen.ts#L58)

### 6. New File can truncate an existing hidden file

**High** · Open a writable folder containing a populated `.gitignore`. Create a file named `.gitignore` in its project tree. The in-memory tree omits hidden files, the collision guard allowed the operation and the existing file became zero bytes without an overwrite prompt. Verified with the normal directory store and a disposable filesystem double.

**Resolution.** Verification pending.

[src/project/projectdisk.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectdisk.ts#L55) · [src/project/storeedit.ts:25](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/storeedit.ts#L25) · [src/project/storeedit.ts:81](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/storeedit.ts#L81)

### 7. Renaming an image can discard a newer disk version

**High** · Open a writable project, replace fig.png externally, then rename it to figure.png in the app before a refresh. The old path disappeared and the new path contained the earlier cached bytes. Directory rename uses the in-memory binary and subsequently removes the source.

**Resolution.** Verification pending.

[src/project/projectdisk.ts:174](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectdisk.ts#L174) · [src/project/projectdisk.ts:180](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectdisk.ts#L180)

### 8. Two tabs can lose independent autosaved edits

**High** · Open one project in two tabs, edit a.tex in one and b.tex in the other, and let both saves overlap. In the IndexedDB reproduction only b.tex remained in the shared edits record. Both tab instances recorded their own save as complete. The read-merge and the write use separate transactions.

**Resolution.** Verification pending.

[src/project/projectpersist.ts:37](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectpersist.ts#L37) · [src/project/projectpersist.ts:72](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectpersist.ts#L72)

### 9. Undo can insert text from a different project

**Medium** · Delete an A-only comment from A/main.tex, save, then open B/main.tex containing the same remaining template. The first Undo in B inserted A’s private comment and marked B dirty. History is keyed by the common project slot and path, and the matching text checksum lets B reuse A’s undo record.

**Resolution.** Verification pending.

[src/app/composefiles.ts:235](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/composefiles.ts#L235) · [src/editor/undohistory.ts:136](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L136)

### 10. Reload loses the pending export status of added project files

**Medium** · Add figure.png to a project imported through the read-only folder workflow, wait for persistence, then reload. The tree still contains the image. The project changes from unsaved to clean, and its normal Save returns clean without downloading the update. The stored project metadata omits the outstanding structural-change flags.

**Resolution.** Verification pending.

[src/project/projectstate.ts:64](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L64) · [src/project/projectstate.ts:184](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L184) · [src/project/projectsave.ts:36](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L36)

### 11. Replacing a tracked text file can produce an empty commit plan

**High** · Drop a text file over an existing same-named Git project file and confirm replacement. The editor showed the replacement. The Git planner emitted zero writes and zero deletions because the operation had also set the replacement as its own saved baseline. The remote retained the old text.

**Resolution.** Verification pending.

[src/project/projectedit.ts:31](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectedit.ts#L31) · [src/project/git/gitsync.ts:198](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/gitsync.ts#L198)

### 12. A remote deletion drops an edit that arrives during conflict resolution

**Medium** · With an in-memory Git remote, change a.tex on both sides and delete b.tex remotely. While resolving the a.tex conflict, apply a new local edit to b.tex. Finishing the merge removed b.tex and its new text from the working copy. Only a.tex appeared in the conflict dialog. The rebase code requires an incoming text value, which a deletion lacks.

**Resolution.** Verification pending.

[src/project/git/gitsync.ts:317](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/gitsync.ts#L317) · [src/project/workingcopy.ts:36](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/workingcopy.ts#L36) · [src/project/workingcopy.ts:52](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/workingcopy.ts#L52)

### 13. Pasted repository folder URLs fail for spaces and encoded names

**Medium** · The URL ending in `/tree/main/my%20thesis` produced the literal directory `my%20thesis`. Loading a fixture containing `my thesis/main.tex` then reported an empty folder. URL components are passed through without decoding. The first slash-separated segment is also unconditionally taken as the branch unless supplied separately.

**Resolution.** Verification pending.

[src/project/git/githost.ts:183](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/githost.ts#L183) · [src/project/git/githost.ts:194](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/githost.ts#L194) · [src/project/git/gitsync.ts:98](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/git/gitsync.ts#L98)

### 14. Server outages are reported as missing or private remote files

**Low** · Return HTTP 429 or 503 while opening a public text file link. Both mapped to the same `missing` result as a 404. The UI can then suggest signing in or ask to retry with a stored credential, even though the server signalled a temporary problem.

**Resolution.** Verification pending.

[src/files/remotefile.ts:249](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/remotefile.ts#L249) · [src/app/remoteopen.ts:122](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/remoteopen.ts#L122)

## Dictionaries and spelling

### 15. Accepting a correction changes correctly spelled names elsewhere

**High** · Enter the sentence `Brian saw a brian scan.` The shipped checker flags only lowercase `brian`. Selecting `brain` yields `Brain saw a brain scan.`. Another example changes `DNA dna RNA` to `AND and RNA` when correcting lowercase `dna`. The correction matches case-folded tokens across the document, including occurrences the checker accepted.

**Resolution.** Verification pending.

[src/spell/wordfix.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/wordfix.ts#L34) · [src/spell/applyfix.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/applyfix.ts#L50)

### 16. A broken dictionary update replaces a working glossary

**Medium** · Import a glossary with `rock → stone`. Reimport it with a new index that declares a six-byte definition but a truncated three-byte definition file. Import reported a successful update and a fresh lookup returned no definition. The bundled loader has a coverage check that the user import path omits.

**Resolution.** Verification pending.

[src/dict/userdicts.ts:317](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L317) · [src/dict/userdicts.ts:319](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L319) · [src/dict/stardictload.ts:120](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/stardictload.ts#L120)

### 17. Valid dictionary updates with equal-length definitions are skipped

**Medium** · Change `rock → lava` to `rock → tuff` and reimport. The index offsets and lengths stay identical, so the import reported a duplicate and still returned `lava`. The fingerprint hashes only the index.

**Resolution.** Verification pending.

[src/dict/userdicts.ts:75](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L75) · [src/dict/userdicts.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L84) · [src/dict/userdicts.ts:299](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L299)

### 18. A ZIP can silently import only one of two dictionaries

**Medium** · Package complete dictionaries in `math/lexicon.*` and `music/lexicon.*` in one ZIP. Import reported only Music and produced no failure for Math. Stripping directory names before grouping gives both dictionaries the same component keys.

**Resolution.** Verification pending.

[src/dict/userdicts.ts:125](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L125) · [src/dict/userdicts.ts:331](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/dict/userdicts.ts#L331)

### 19. A fenced LaTeX example disables checking of surrounding Markdown

**Medium** · In an unnamed draft put a misspelled heading above a fenced minimal LaTeX document and `Final sentense.` below it. The app selected TeX mode, skipped both typos and routed the draft to TeX preview. The early document-class check runs before fenced ranges are removed.

**Resolution.** Verification pending.

[src/spell/texskip.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/texskip.ts#L55)

### 20. A comment containing the LaTeX end marker hides later errors

**Medium** · In a real TeX body, put the comment `% Put \end{document} at the end.` before `Final sentense.`. Every later word was excluded from checking because the first literal closing marker ends the body scan, even inside a comment.

**Resolution.** Verification pending.

[src/spell/texskip.ts:80](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/texskip.ts#L80)

### 21. An old check can overwrite the new English dictionary selection

**Medium** · Start checking 8,101 words with British and US English enabled. Between batches select US English only and check `colour`. It was flagged until the older pass finished and repopulated the cache. The next render accepted it under US-only settings.

**Resolution.** Verification pending.

[src/spell/spellsession.ts:79](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellsession.ts#L79) · [src/spell/spellsession.ts:82](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellsession.ts#L82)

### 22. A crashed spell worker reports new misspellings as correct

**Medium** · After simulating a worker error, type `teh`. The checker retained its ready flag, returned true for the word, and the next render displayed zero errors. Crashing after initial readiness but before full dictionary loading also left the completion promise pending.

**Resolution.** Verification pending.

[src/spell/spellchecker.ts:177](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellchecker.ts#L177) · [src/spell/spellchecker.ts:248](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellchecker.ts#L248) · [src/spell/spellchecker.ts:262](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/spellchecker.ts#L262) · [src/app/dictlife.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/dictlife.ts#L84)

### 23. The only offered correction for a Mongolian compound does nothing

**Medium** · The bundled checker marks the complete string `МУИС–ых` and offers `МУИС`. Selecting it returns no edit. The highlighted span covers multiple tokenizer words, while the fallback replacement looks for a single token equal to the whole span.

**Resolution.** Verification pending.

[src/spell/applyfix.ts:49](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/applyfix.ts#L49) · [src/spell/wordfix.ts:30](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/wordfix.ts#L30)

### 24. Exporting and reimporting ignored words changes the list

**Medium** · Ignore `ACME123`, export the list and import it into a fresh profile. The exporter includes that word and the importer discards it. The same round trip changes `Бат'Уул` to `БатУул`, so the original spelling becomes unignored.

**Resolution.** Verification pending.

[src/spellui/ignorelist.ts:25](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spellui/ignorelist.ts#L25) · [help/zaavar/toli.md:65](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/help/zaavar/toli.md#L65)

### 25. A selected lowercase suggestion becomes uppercase

**Low** · Select the displayed suggestion `the` for `tHE book`. The result is `THE book`. The case-fitting routine applies the source word’s majority-uppercase pattern even to the occurrence the user explicitly selected.

**Resolution.** Verification pending.

[src/spell/caseform.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/caseform.ts#L50)

### 26. A domain anywhere in a Markdown link label hides neighboring typos

**Low** · The input `[teh example.com news](/guide)` produced zero errors. With `[teh link](/guide)`, the checker correctly flagged `teh`. The skip range spans the whole visible label when it contains a domain.

**Resolution.** Verification pending.

[src/spell/codeskip.ts:53](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/spell/codeskip.ts#L53)

## Editing and document export

### 27. Enter can split a supported Markdown table into a table and a paragraph

**Medium** · Use a pipe table without exterior pipes, with a header, delimiter and three body rows. Press Enter at the end of the second body row. The editor inserts two newlines and the last row becomes a paragraph. Table detection in the toolbar checks the immediate delimiter neighbors, while the parser accepts subsequent rows.

**Resolution.** Verification pending.

[src/mdbar/mdcontext.ts:26](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdcontext.ts#L26) · [src/markdown/blocks.ts:123](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/markdown/blocks.ts#L123)

### 28. Exporting a second project can deliver the first project’s PDF

**High** · In one tab, export First.zip as PDF, open Second.zip with the same main.tex filename but different text, then export again. The editor showed Second. Both downloaded PDFs were 14,086 bytes, byte-identical, and contained First’s text. The in-memory PDF cache is keyed by a revision number that starts at 1 for every project. A cache hit bypasses the document digest.

**Resolution.** Verification pending.

[src/project/projectstate.ts:190](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L190) · [src/project/projectstore.ts:112](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstore.ts#L112) · [src/preview/texjob.ts:79](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/texjob.ts#L79) · [src/preview/texpreview.ts:98](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/texpreview.ts#L98)

### 29. A document can export another document’s local image

**High** · Open A/A.md and select A/logo.png. Open B/B.md, which references its own different logo.png, then export B to DOCX. No picker appeared for B. Its DOCX embedded the bytes of A’s logo. The shared memory store and IndexedDB both key images by relative source name alone.

**Resolution.** Verification pending.

[src/files/images.ts:178](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/images.ts#L178) · [src/files/images.ts:251](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/images.ts#L251) · [src/files/imagestore.ts:16](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/imagestore.ts#L16)

### 30. Saving a Word correction can produce malformed XML

**Medium** · Start with two Word runs containing `New` and `York`. The first text node explicitly has the valid attribute `xml:space='default'`. Correct to `New York`. Save reported one applied edit, but added a second xml:space attribute to the same element. xmllint accepted the original XML and rejected the saved document part.

**Resolution.** Verification pending.

[src/office/docx/edit.ts:125](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/edit.ts#L125)

### 31. List and table images disappear from exported slides

**Medium** · Put a local PNG in a Markdown bullet, then repeat with a PNG inside a table cell. Both previews showed the image. Each produced zero picture elements in PPTX, ODP and printed slides. A plain-paragraph control exported one image in each format.

**Resolution.** Verification pending.

[src/office/deck.ts:145](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L145) · [src/office/deck.ts:222](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L222)

### 32. The editor reads reordered PowerPoint slides in the wrong order

**Medium** · Swap two slide references in the presentation’s slide-ID list, as PowerPoint does on reordering. The editor still showed Introduction before Results when the deck specified Results first. The importer sorts XML parts by filename number.

**Resolution.** Verification pending.

[src/office/pptx/index.ts:26](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/pptx/index.ts#L26) · [src/office/pptx/index.ts:32](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/pptx/index.ts#L32)

### 33. PDF export erases a literal LaTeX command from Markdown code

**Medium** · Put `\includegraphics[width=1cm]{logo.png}` between two lines of a fenced code example. The exported .tex preserved all three lines. Text extracted from the browser-generated PDF had a blank line in the middle. Image rewriting matches the literal example in verbatim content and replaces it with an empty string.

**Resolution.** Verification pending.

[src/export/exportformats.ts:117](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportformats.ts#L117)

### 34. Standalone LaTeX replaces a valid image with a missing-image box

**Medium** · With figures/sample.png supplied, use `\graphicspath{{figures/}}` followed by `\includegraphics{sample.png}`. The app reports the image missing and prints a box. Naming figures/sample.png explicitly works. The standalone image resolver tries literal path and extension candidates without consulting graphicspath.

**Resolution.** Verification pending.

[src/tex/teximages.ts:96](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/tex/teximages.ts#L96) · [src/tex/teximages.ts:106](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/tex/teximages.ts#L106)

## Collaboration and offline storage

### 35. Sharing a second file from another tab loses the first room registration

**High** · Open two tabs in one profile, each with a different file, before sharing either. Create an invite in A and then in B against the local collaboration worker. Shared storage went from one record for A to one record for B. After reloading A, its Share button was inactive. Each tab writes its own startup snapshot of the entire rooms array.

**Resolution.** Each slot now stores its own room registration. Existing room lists migrate on read, and open tabs refresh their registrations when another tab changes them.

[src/collab/collab.ts:247](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/collab.ts#L247) · [src/collab/collab.ts:253](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/collab.ts#L253)

### 36. Replacing an emoji corrupts shared text for other editors

**Medium** · In a shared text or project file, replace 😀 with 😁 in `A😀Z`. The author’s textarea showed `A😁Z`, but a second Yjs document received `A��Z`. The minimal diff retains the common high surrogate. The resulting deletion splits the original character and the update contains a lone low surrogate.

**Resolution.** The shared-text diff expands edit boundaries to preserve complete UTF-16 surrogate pairs. A Yjs round trip checks the actual characters a peer receives.

[src/core/textdiff.ts:12](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/core/textdiff.ts#L12) · [src/collab/textbind.ts:59](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/textbind.ts#L59) · [src/collab/projectdoc.ts:200](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/collab/projectdoc.ts#L200)

### 37. Reset deletes other applications’ data on the same origin

**High** · On a disposable browser origin, create separate localStorage and sessionStorage draft keys and an unrelated IndexedDB database, then confirm the spellchecker’s Reset. After navigation both keys and the database were gone. The dialog describes spellchecker data. This affects deployments sharing an origin with another app, including separate subpaths.

**Resolution.** Reset removes keys belonging to the spellchecker and its known databases, including project storage. The regression test seeds another application’s data and verifies that it survives.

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

**Resolution.** Verification pending.

[src/core/storage.ts:67](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/core/storage.ts#L67) · [src/app/officesession.ts:187](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/officesession.ts#L187) · [src/app/officesession.ts:203](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/officesession.ts#L203) · [src/app/draftfile.ts:18](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/draftfile.ts#L18)

### 44. Opening an unrecognized binary file can make Save overwrite it as text

**High** · A generated `budget.ods` spreadsheet contained a cell with `Тайлан`. With the standard spreadsheet MIME type, the opener declined the file and preserved its bytes. When the file picker supplied an empty MIME type, the same 793-byte workbook opened in the text editor. Saving without typing replaced it with 1,063 bytes that could no longer be read as a workbook. The test exercised the real file-open and save paths through a disposable writable handle.

**Resolution.** Verification pending.

[src/core/filetypes.ts:107](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/core/filetypes.ts#L107) · [src/files/fileopen.ts:114](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L114) · [src/files/filesave.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L34)

### 45. A spelling correction can remove a working hyperlink in ODT and ODP

**Medium** · Apply one suggestion to the two occurrences of `speling` on either side of a linked `Support` label. Save reported one applied edit. The words `spelling Support spelling` remained visible, but the link’s label was empty in both saved packages. Apple’s document reader converted the original ODT to HTML with an anchor and the corrected ODT to an ordinary paragraph. The paragraph edit spans the link between the two replacements.

**Resolution.** Verification pending.

[src/office/linediff.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/linediff.ts#L50) · [src/office/docx/edit.ts:182](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/edit.ts#L182)

### 46. Valid Word and OpenDocument XML namespace prefixes can produce an empty editor

**Medium** · Change the prefix used for the document text namespace while retaining the same namespace URI throughout the document. With both DOCX and ODT, the app imported an empty string. Apple’s `textutil` read `Quarterly report.` and `Монгол.` from both files. The importer matches literal tag prefixes.

**Resolution.** Verification pending.

[src/office/docx/xml.ts:72](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/xml.ts#L72) · [src/office/docx/parse.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/parse.ts#L84) · [src/office/odf/parse.ts:5](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/parse.ts#L5)

### 47. Word and OpenDocument files with UTF-16 XML can open blank

**Medium** · Encode the document XML in UTF-16 with its byte-order mark and matching encoding declaration. Both DOCX and ODT imported as empty. Apple’s reader still returned the two original paragraphs, and the UTF-8 source served as a control. The Office importers decode the package entry as UTF-8.

**Resolution.** Verification pending.

[src/office/docx/index.ts:32](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/docx/index.ts#L32) · [src/office/odf/index.ts:64](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/index.ts#L64)

### 48. OpenDocument whitespace can disappear between words

**Medium** · Encode an ODT tab, line break and three spaces with paired opening and closing tags. The importer returned `ColumnPriceNextItem`. Apple’s reader preserved the tab, line break and three spaces. The equivalent self-closing elements served as a control.

**Resolution.** Verification pending.

[src/office/odf/parse.ts:82](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/parse.ts#L82) · [src/office/odf/parse.ts:99](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/odf/parse.ts#L99)

### 49. Numbered substeps become top-level bullets in exported presentations

**Medium** · In a Markdown slide, add numbered steps `Align` and `Tighten` under a `Set up` bullet. Its HTML preview retained the nested ordered list. The PowerPoint export had zero numbered paragraphs, ODP had zero numbered lists, and the print layout used four bullet marks. This changes the meaning of procedures that refer to step numbers.

**Resolution.** Verification pending.

[src/office/deck.ts:169](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L169) · [src/office/deck.ts:178](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/office/deck.ts#L178)

### 50. Word export can download a DOCX package with a PDF filename

**Medium** · Select Word export for a Markdown file, enter `audit-report.pdf` in the complete filename field and confirm. WebKit downloaded 4,547 bytes beginning with `PK` and containing `word/document.xml`. The `.docx` control contained the expected Mongolian paragraph. The filename validator accepts a recognized extension even when it differs from the selected format.

**Resolution.** Verification pending.

[src/export/exportformats.ts:277](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportformats.ts#L277) · [src/export/exportformats.ts:286](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportformats.ts#L286) · [src/export/export.ts:337](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/export.ts#L337)

### 51. Saving or archiving can change a file’s encoding while preserving its old declaration

**Medium** · Open Windows-1251 HTML containing `Монгол улс.` and press Save without editing. Apple’s HTML reader displayed `РњРѕРЅРіРѕР» СѓР»СЃ.` afterward. A second path reproduced the same encoding mismatch without saving an individual file. Import and export a project ZIP containing an untouched `chapter.tex` declaring Windows-1251. The editor read `Привет`, but a reader honoring the exported declaration read `РџСЂРёРІРµС‚`. The file writers emit UTF-8 while the original declarations remain in the text.

**Resolution.** Verification pending.

[src/archive/cp1251.ts:72](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/archive/cp1251.ts#L72) · [src/files/filesave.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/filesave.ts#L34) · [src/project/projectstate.ts:85](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstate.ts#L85) · [src/project/projectsave.ts:71](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L71)

## File identity and project saves

### 52. A bookmark copied from the second open file with the same name returns to the first

**Medium** · Open `North/notes.txt` and `South/notes.txt` in separate slots and copy the second slot’s link. Firefox produced `#file/notes.txt`. After switching away and following the link, the editor displayed `North notebook`. WebKit independently reproduced this with two `minutes.docx` files. The bookmark stores the basename, and navigation selects the first matching slot.

**Resolution.** Verification pending.

[src/app/urlnav.ts:61](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/urlnav.ts#L61) · [src/app/slothash.ts:39](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/slothash.ts#L39) · [src/app/urlnav.ts:85](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/urlnav.ts#L85)

### 53. Opening a namesake as a new file can replace the existing editor slot

**Medium** · With a clean `notes.txt` open, accept an embedded text link whose dialog promises a new file named `notes.txt`. Firefox replaced the contents of the only slot with `Visitor copy`. Selecting two distinct same-named text files together through the browser file input also left just one slot containing the second file. Without handles for both files, the open policy treats a matching basename as a candidate to reload. The tests checked slot IDs and counts.

**Resolution.** Verification pending.

[help/zaavar/file.md:23](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/help/zaavar/file.md#L23) · [src/app/urlnav.ts:101](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/urlnav.ts#L101) · [src/app/openpolicy.ts:49](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/openpolicy.ts#L49) · [src/app/openpolicy.ts:69](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/openpolicy.ts#L69) · [src/files/fileopen.ts:128](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L128)

### 54. Archiving a project can silently omit authored configuration files

**Medium** · Import a ZIP containing `main.tex`, `notes.txt`, `.latexmkrc` and `.editorconfig`, then immediately archive it again. Both ordinary files were present and the `notes.txt` bytes matched. Both configuration files were absent from the new archive. The common project filter discards every path component beginning with a dot before export can preserve it.

**Resolution.** Verification pending.

[help/zaavar/project.md:83](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/help/zaavar/project.md#L83) · [src/tex/texproject.ts:7](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/tex/texproject.ts#L7) · [src/project/projectsources.ts:70](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsources.ts#L70) · [src/project/projectsave.ts:66](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L66)

### 55. Renaming a file in a read-only folder can leave Save reporting no changes

**Medium** · Open a folder for which write permission is denied, then rename `old.txt` to `new.txt` in the project tree. The editor displayed `new.txt`, the source folder still contained `old.txt`, and the project immediately reported `unsaved=false` and `Save=clean`. The state check covers dirty contents and fresh files but overlooks this structural change for read-only folders. This occurs before any reload.

**Resolution.** Verification pending.

[src/project/treecontrol.ts:138](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/treecontrol.ts#L138) · [src/project/projectedit.ts:68](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectedit.ts#L68) · [src/project/projectstore.ts:55](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectstore.ts#L55) · [src/project/projectsave.ts:38](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L38)

### 56. Saving separate folder edits can give both downloads the same filename

**Medium** · In a read-only folder, edit `north/intro.tex` and `south/intro.tex`. Save delivered the two different revised texts and marked the project clean. Both downloads were named `intro.tex`, with no directory component to tell the user which file to replace. The individual-file export uses the basename for every changed path.

**Resolution.** Verification pending.

[src/project/projectsave.ts:39](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L39) · [src/project/projectsave.ts:53](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/projectsave.ts#L53) · [src/project/linkfiles.ts:7](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/linkfiles.ts#L7)

### 57. Reloading an untouched Windows text file can mark it as edited

**Low** · In WebKit, open `windows.txt` containing `First.` and `Second.` separated by CRLF. The newly opened file was clean. Reloading normalized the textarea to LF, displayed the unsaved indicator and prompted to discard changes on Close. The saved checksum and restored textarea used different representations of the same two lines.

**Resolution.** Verification pending.

[src/files/fileopen.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/files/fileopen.ts#L84) · [src/mdbar/fileslotops.ts:114](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/fileslotops.ts#L114) · [src/editor/editortext.ts:74](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/editortext.ts#L74) · [src/slots/slotlist.ts:57](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/slots/slotlist.ts#L57)

## Editing, search and keyboard access

### 58. An immediate reload can preserve the draft and lose its Undo history

**Medium** · Enter `First sentence.`, allow it to persist, append ` Revised.` and immediately reload. The full revised draft returned, but Undo left the text intact. A separate control that waited 1.5 seconds before reloading could undo the same edit. Draft text flushes on page hide while undo history still has a pending timer.

**Resolution.** Verification pending.

[src/editor/undohistory.ts:62](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L62) · [src/editor/undohistory.ts:119](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L119) · [src/editor/drafttext.ts:142](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/drafttext.ts#L142)

### 59. Undo after IME composition can select and replace an adjacent letter

**Medium** · Place the caret between A and B in `ABCDE`, compose and commit the Japanese character `に`, then Undo. Chromium restored `ABCDE` but selected B. Typing X produced `AXCDE`. The original caret position would have produced `AXBCDE`. The test used Chromium’s text-composition input events.

**Resolution.** Verification pending.

[src/editor/undohistory.ts:84](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L84) · [src/editor/undohistory.ts:146](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L146) · [src/editor/undohistory.ts:197](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/undohistory.ts#L197)

### 60. Applying Italic to prose can delete multiplication signs from inline code

**Medium** · Select the whole sentence “Area is `2 * 3 * 4`.” and click Italic. Both the Markdown source and the rendered code lost the two multiplication signs. The toolbar treated operators inside the code span as italic delimiters.

**Resolution.** Verification pending.

[src/mdbar/mdedit.ts:191](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdedit.ts#L191) · [src/mdbar/mdedit.ts:335](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdedit.ts#L335)

### 61. Right Align can rewrite a literal example in a fenced code block

**Medium** · Put a literal centered-div example inside a fenced Markdown code block. With the caret in the example body, click Right Align. The toolbar changed the example’s `.center` to `.right`. The enclosing-div search interpreted literal code as surrounding layout markup.

**Resolution.** Verification pending.

[src/mdbar/mdalign.ts:54](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdalign.ts#L54) · [src/mdbar/mdalign.ts:180](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdalign.ts#L180) · [src/mdbar/mdalign.ts:187](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdalign.ts#L187)

### 62. Rotating a local image can edit a different image’s Markdown

**Medium** · Put an unavailable remote cover image above a local PNG, resolve the PNG through the picker, and rotate the visible local image. The remote cover’s Markdown gained `{rotate=90}`. The local image was untouched. The preview and the Markdown source count blocked images differently.

**Resolution.** Verification pending.

[src/preview/mdimages.ts:45](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/mdimages.ts#L45) · [src/preview/imageedit.ts:89](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/imageedit.ts#L89) · [src/preview/imageedit.ts:115](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/preview/imageedit.ts#L115)

### 63. Rotating a local PNG can break a valid filename containing parentheses

**Medium** · Load `![](figure(1).png)` and rotate the visible image. The source became `![](figure(1){rotate=90}.png)`, inserting the rotation attribute inside the filename. The Markdown parser supports the original path, while the editing matcher stops at the first closing parenthesis.

**Resolution.** Verification pending.

[src/mdbar/mdinsert.ts:130](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdinsert.ts#L130) · [src/mdbar/mdinsert.ts:158](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdinsert.ts#L158) · [src/markdown/inline.ts:193](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/markdown/inline.ts#L193)

### 64. Find Next skips matches after the 10,000th occurrence

**Low** · Enter `a ` 10,001 times. Select the 10,000th match at offset 19,998 and press Enter to move to the next result. Find jumped to offset 0 and skipped the final occurrence at offset 20,000. The `10000+` indicator acknowledged the extra matches.

**Resolution.** Verification pending.

[src/editor/findmodel.ts:34](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findmodel.ts#L34) · [src/editor/findbar.ts:423](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findbar.ts#L423) · [src/editor/findbar.ts:451](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findbar.ts#L451)

### 65. Find can miss visually identical Mongolian text

**Low** · In `Сайн байна уу?`, search for `Сайн` and observe one match. Enter the same query with и followed by a combining breve in place of й. The count dropped to zero. These two Unicode spellings are canonically equivalent, and the search does not normalize them.

**Resolution.** Verification pending.

[src/editor/findmodel.ts:28](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findmodel.ts#L28) · [src/editor/findmodel.ts:30](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/findmodel.ts#L30)

### 66. The case button can change only half of an accented Mongolian word

**Low** · Put the caret in the second half of `мо́нгол` and click Aa. The result was `мо́НГОЛ`. The word-selection loop stopped at the combining accent, leaving the first half lowercase.

**Resolution.** Verification pending.

[src/mdbar/mdcase.ts:5](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdcase.ts#L5) · [src/mdbar/mdcase.ts:59](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/mdbar/mdcase.ts#L59)

### 67. Keyboard focus can escape the Export dialog and edit the draft behind it

**Medium** · At a 390 × 844 viewport in Firefox, Shift+Tab from the export filename reached the underlying Open button. Continuing backwards reached the editor. Escape left the dialog visible and typing ` EDIT` modified the underlying draft. The dialog handles keys only inside its overlay and allows focus to leave it.

**Resolution.** Verification pending.

[src/export/export.ts:268](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/export.ts#L268) · [src/export/exportmarkup.ts:53](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/export/exportmarkup.ts#L53)

### 68. Renaming a project file can send the next keyboard command to a different file

**Medium** · With `main.tex` active, keyboard-rename `chapters/detail.tex` to `chapters/renamed.tex` in the project tree. Focus moved to `main.tex`. Pressing Delete opened a confirmation naming `main.tex`. The test cancelled and verified both files still existed. The tree tries to restore the old path after re-rendering, then falls back to the active file.

**Resolution.** Verification pending.

[src/project/treecontrol.ts:209](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/treecontrol.ts#L209) · [src/project/panelrender.ts:66](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/project/panelrender.ts#L66)

## Browser input and worker compatibility

### 69. Dragging Mongolian text into Firefox can bypass letter normalization

**Medium** · Drag ordinary selected text containing the decomposed form of `Ёстой` into an empty document. Firefox placed the caret after the dropped word, and the editor skipped its normalization step because the selection was empty. Save produced 14 UTF-8 bytes for the word. The composed form occupies 10 bytes. Separate typing and Command+V controls composed the relevant Mongolian letters correctly. Find showed `0/0` for the ordinarily typed word and `1/1` for the decomposed spelling. The checked-in test manually selects the inserted characters before it dispatches a synthetic input event.

**Resolution.** Verification pending.

[src/app/editorinput.ts:50](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/app/editorinput.ts#L50) · [src/editor/editortext.ts:224](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/editortext.ts#L224) · [src/editor/editortext.ts:226](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/src/editor/editortext.ts#L226) · [tests/e2e/text.e2e.ts:74](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/tests/e2e/text.e2e.ts#L74)

### 70. The locked worker test runtime cannot start with the deployment’s compatibility date

**Low** · Start the collaboration worker locally with the repository’s locked runtime and the compatibility date from its Wrangler configuration, 2026-09-01. The runtime rejected startup and reported that it supports dates only through 2026-08-06. The checked-in harness uses 2026-08-01. With that earlier date the same local worker passed a scheduled maintenance test, short-link expiry and room cleanup. Consequently the existing suite cannot exercise the deployed compatibility settings.

**Resolution.** The local harness reads the deployment compatibility date from Wrangler. The dependency lock pins a compatible workerd release, and the scheduled maintenance probe ran at that date.

[worker/collab/wrangler.toml:3](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/worker/collab/wrangler.toml#L3) · [tests/helpers/collabserver.ts:70](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/tests/helpers/collabserver.ts#L70) · [package-lock.json:6806](https://github.com/bataak/spellchecker/blob/287d8289bc85bfee1e3360de385e2b1d739efac3/package-lock.json#L6806)
