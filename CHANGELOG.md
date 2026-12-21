# Changelog

## [1.135.0](https://github.com/bataak/spellchecker/compare/v1.134.5...v1.135.0) (2026-12-21)


### Features

* **md:** insert one line on Enter when the next line has text ([420867b](https://github.com/bataak/spellchecker/commit/420867b684bfbad0fe4114c4c8e1fb01943d0741))
* open the research article first on bichig.sict.edu.mn ([ddb05fe](https://github.com/bataak/spellchecker/commit/ddb05feb789e67164e263ded8f5aff7348790cb0))


### Bug Fixes

* allow bichig.must.edu.mn and bichig.sict.edu.mn origins ([d21c209](https://github.com/bataak/spellchecker/commit/d21c2091a3c3cd8002f1ad4b4ebfe63586e4e613))
* **ci:** follow redirects and time out when keeping old assets ([6988342](https://github.com/bataak/spellchecker/commit/69883428d02d3cb2e39fd782a8edf11b1b5ab603))
* **decode:** restore UTF-8 text that was read as Windows-1252 ([#411](https://github.com/bataak/spellchecker/issues/411)) ([0e6584b](https://github.com/bataak/spellchecker/commit/0e6584bbf1dc0dca2c4ea547f35aa4e421590b52))
* **export:** drop trailing dots from the typed file name ([#415](https://github.com/bataak/spellchecker/issues/415)) ([975a803](https://github.com/bataak/spellchecker/commit/975a8034a793466a47f97295c49e997ef553011d))
* **find:** capitalise the first letter after a quote when replacing ([545d0ba](https://github.com/bataak/spellchecker/commit/545d0ba3d0ec1f0751ab88379722f90ed0f2717e)), closes [#410](https://github.com/bataak/spellchecker/issues/410)
* **find:** stack the find bar on any window narrower than 560px ([#412](https://github.com/bataak/spellchecker/issues/412)) ([6701d7a](https://github.com/bataak/spellchecker/commit/6701d7ac50664fa5330f38a74d5b42830a5d994d))
* **md:** find an image whose alt text spans lines when resizing or rotating ([478f72c](https://github.com/bataak/spellchecker/commit/478f72c847b61db52201336ca7a9dcb6e127eb9b)), closes [#408](https://github.com/bataak/spellchecker/issues/408)
* **open:** read a UTF-16 text file that has no BOM ([#414](https://github.com/bataak/spellchecker/issues/414)) ([3fc8674](https://github.com/bataak/spellchecker/commit/3fc8674a10ae6eccf1270ef215c8bc110cddb7d9))
* **open:** read an office or PDF file before giving it a file slot ([dd272cb](https://github.com/bataak/spellchecker/commit/dd272cba654b05390aabb9f75026ee11d510aa14)), closes [#407](https://github.com/bataak/spellchecker/issues/407)
* **print:** break pages at \newpage in Firefox ([baf01d7](https://github.com/bataak/spellchecker/commit/baf01d7d7a449dda472901ca72780fde99deb123))
* **print:** size tables as a share of the text width ([3ee5dfd](https://github.com/bataak/spellchecker/commit/3ee5dfd040975debac3a6ac9e1861312e1881671))
* **save:** keep a PDF's name when saving its text ([a5a8c1f](https://github.com/bataak/spellchecker/commit/a5a8c1f7857aea724a161d5b745b9e46b8564e36)), closes [#406](https://github.com/bataak/spellchecker/issues/406)
* **settings:** reset the font size by clicking its percentage; keep the status line whole ([60009d0](https://github.com/bataak/spellchecker/commit/60009d0045dd28729126e1869fd27d68d25bf0a9))
* **spell:** accept a capitalised first letter on mixed-case dictionary words ([1bbd66b](https://github.com/bataak/spellchecker/commit/1bbd66b5d3496960c695fbdc3b320de32cff149e))
* **spell:** flag a capitalised ад-Дин again and suggest the dictionary case ([57e6e4a](https://github.com/bataak/spellchecker/commit/57e6e4a30c328ad6b6390e6291b89f4e9c2df808))
* **spell:** rebuild the Mongolian speller when known words check wrong ([94950f6](https://github.com/bataak/spellchecker/commit/94950f6a97354cec581ff5fdce52d934268e06a3))
* **spell:** stop flagging 12-р after the tab has been open 36 minutes ([2c4e4d1](https://github.com/bataak/spellchecker/commit/2c4e4d170ac4fc10213bafbefb44231fdf9b9405))
* **status:** count 1,000,000, 1,5 and 1/2 as one word ([#413](https://github.com/bataak/spellchecker/issues/413)) ([b330e3f](https://github.com/bataak/spellchecker/commit/b330e3f6490cca64e20082a7b2f0292c6bdc6d60))
* **status:** count a link, an email, a clock time and COVID-19 as one word ([15d2797](https://github.com/bataak/spellchecker/commit/15d27977717850c09fb7b112b30f95eec4a6ea7b)), closes [#409](https://github.com/bataak/spellchecker/issues/409)
* **status:** fade the status line edge when it scrolls on a phone ([019a6c5](https://github.com/bataak/spellchecker/commit/019a6c50622602230f6a88594f8abf785d90bf15)), closes [#404](https://github.com/bataak/spellchecker/issues/404)
* **suggest:** keep common words when proper nouns would fill the list ([eda6be5](https://github.com/bataak/spellchecker/commit/eda6be5c6a1df38477486c6710fa7c816de892e0))
* **suggest:** suggest proper nouns for a lowercase misspelling ([a4de6d2](https://github.com/bataak/spellchecker/commit/a4de6d22e5cdfc05c209c006f699b80fbb9cee7b))
* **test:** pass extra arguments through the setTimeout wrappers ([68123a4](https://github.com/bataak/spellchecker/commit/68123a4393426c7b9b1e3d708cd1734542aba78e))


### Performance Improvements

* **spell:** fetch the primary dictionary while the wasm backend loads ([a2aed79](https://github.com/bataak/spellchecker/commit/a2aed79fb55790fdc6cabacd6d10468073305686))

## [1.134.5](https://github.com/bataak/spellchecker/compare/v1.134.4...v1.134.5) (2026-12-04)


### Bug Fixes

* **cleanup:** keep text after custom elements such as &lt;title-card&gt; ([7f2c1b1](https://github.com/bataak/spellchecker/commit/7f2c1b1ec26f7877d1975cf77da3d865aea41f23))
* **dict:** look up words with soft hyphens as whole words ([4102e0e](https://github.com/bataak/spellchecker/commit/4102e0ee6d88eb80ced169d2e265405378866b5e))
* **markdown:** open code fences with multi-word info strings ([d2df5eb](https://github.com/bataak/spellchecker/commit/d2df5eb6121ef368a46c04a38fdcd55451d49c35))
* **pptx:** find slides and notes through package relationships ([3450c08](https://github.com/bataak/spellchecker/commit/3450c08cad75f12d0a767eff92dcf4fcb0cc1ede))
* **slides:** export speaker notes of the title and section slides ([3d68a86](https://github.com/bataak/spellchecker/commit/3d68a86b7af1338a3d0b22329090e20596027c7f))
* **spell:** check Beamer frame and block titles ([40d738c](https://github.com/bataak/spellchecker/commit/40d738c06ef78de65ce07a18ca3bc925bcbf5467))
* **undo:** undo the edit at the caret when the same text repeats ([125f1ce](https://github.com/bataak/spellchecker/commit/125f1ced533c70368bc07277b98baa826afd52d7)), closes [#400](https://github.com/bataak/spellchecker/issues/400)

## [1.134.4](https://github.com/bataak/spellchecker/compare/v1.134.3...v1.134.4) (2026-12-04)


### Bug Fixes

* **collab:** reveal a review comment at its current position ([09ef168](https://github.com/bataak/spellchecker/commit/09ef1684262674b4c0b7b17d1a6adf8c606befe4)), closes [#390](https://github.com/bataak/spellchecker/issues/390)
* **editor:** keep undo, drops, table bold and find results right ([d73baab](https://github.com/bataak/spellchecker/commit/d73baabb3e185f9c9a1db88ea96460f781661e3a))
* **export:** keep Office XML valid, slide order and images, TeX examples ([b8c8097](https://github.com/bataak/spellchecker/commit/b8c80977eadd452da2eb6401b2d1a35290913548))
* **files:** keep names, config files and reload notices honest ([4a2e98e](https://github.com/bataak/spellchecker/commit/4a2e98e6dc225b3c0c39f3461eb1f594708efc93))
* **files:** keep Office packages and local images with their own document ([79fe65d](https://github.com/bataak/spellchecker/commit/79fe65de101962859640879d58b59edbedc37ce2))
* **files:** mark re-encoded files as UTF-8 ([6f1924d](https://github.com/bataak/spellchecker/commit/6f1924d30ab171b284608054c13438f89c4f90b8))
* **files:** protect disk files, saves and project edits across slots and tabs ([0ca1da5](https://github.com/bataak/spellchecker/commit/0ca1da5b160184249ec221c04018c91eb8d2d597))
* **files:** tell same-named files apart in links, opens and reloads ([088a491](https://github.com/bataak/spellchecker/commit/088a491866a6620116dcb8fb4b144cb4e2f93d31))
* find past 10,000 matches, image edits, slide lists, TeX mirrors ([02f05e5](https://github.com/bataak/spellchecker/commit/02f05e58ebd44ec1e9f5ad00031299c74cbfcdf7))
* **git:** keep renames, replacement folders and branch names intact ([dd7cc0c](https://github.com/bataak/spellchecker/commit/dd7cc0c3dbed273597b4aacf36a10857d3a9d5d3))
* **ignore:** read back every exported ignored word unchanged ([abde418](https://github.com/bataak/spellchecker/commit/abde418d79d4676c63f9bac61ca6eda4ca98b7d2))
* **kblayout:** keep typing in the active field after the layout chip ([11cb0d9](https://github.com/bataak/spellchecker/commit/11cb0d955b58a5ada7657dc1e5d6f1ffe6564463)), closes [#396](https://github.com/bataak/spellchecker/issues/396)
* keep dictionaries, spell caches, undo and remote errors apart ([970ec65](https://github.com/bataak/spellchecker/commit/970ec65d220072ff5d1eccb2eda2621a1f486ee9))
* **makeindex:** sort chapter-page numbers by field and keep Roman cases apart ([5f6b130](https://github.com/bataak/spellchecker/commit/5f6b130d1e7b7e3b254229add756718a9c5f0504)), closes [#392](https://github.com/bataak/spellchecker/issues/392)
* **markdown:** keep consecutive sublists of different types under one item ([84313fd](https://github.com/bataak/spellchecker/commit/84313fdd4575bb6c25da0fb492f77bb3d232fa4f)), closes [#394](https://github.com/bataak/spellchecker/issues/394)
* **markdown:** keep tables, code spans, mail links and marked words intact ([53df6a3](https://github.com/bataak/spellchecker/commit/53df6a39a515ccc2c1cde6ba1a3569ffdd0e7bb4))
* **odp:** follow each slide's draw:nav-order ([a2748cc](https://github.com/bataak/spellchecker/commit/a2748cc6af59cd13943343af665b3c93f6a66735)), closes [#391](https://github.com/bataak/spellchecker/issues/391)
* **office:** read prefixes, UTF-16 and paired tags; keep links on edit ([22f73f3](https://github.com/bataak/spellchecker/commit/22f73f3ab11ca81e727d5de3de16741b5e16852f))
* **preview:** jump from a double-clicked word to its own source offsets ([307bbc3](https://github.com/bataak/spellchecker/commit/307bbc379c8fe02f5384d3b613debae8f30e67ab)), closes [#397](https://github.com/bataak/spellchecker/issues/397)
* **project:** keep Git replacements, merge edits, export state and rooms ([e7f7be9](https://github.com/bataak/spellchecker/commit/e7f7be990e8d19baf8e7169b97b2ee912f036005))
* **spell:** correct only flagged occurrences and keep ignored spans whole ([07f47be](https://github.com/bataak/spellchecker/commit/07f47bede873099223f79d68d07f165cf119a422))
* **spell:** read TeX comments, verbatim and \verb in source order ([4769dc3](https://github.com/bataak/spellchecker/commit/4769dc3b4cb019ebfab57e2fad1e20d7094a1e4b))
* **suggest:** confirm word suggestions only after the server accepts them ([234e793](https://github.com/bataak/spellchecker/commit/234e79350f342c9059e493ea3f8de8ad23515712)), closes [#393](https://github.com/bataak/spellchecker/issues/393)
* **toolbar:** keep a delayed paste in the document it was started in ([1ade16e](https://github.com/bataak/spellchecker/commit/1ade16e9aa5e7e163c976da4fc289a4d0e17ef53)), closes [#395](https://github.com/bataak/spellchecker/issues/395)
* **ui:** keep focus inside export and on renamed tree rows ([6d62f6c](https://github.com/bataak/spellchecker/commit/6d62f6cd85b3f1b110bb2866ee22fdff0078a3ae))

## [1.134.3](https://github.com/bataak/spellchecker/compare/v1.134.2...v1.134.3) (2026-12-04)


### Bug Fixes

* **collab:** keep surrogate pairs whole in minimal diffs ([5227029](https://github.com/bataak/spellchecker/commit/522702924a2fdceb248482842d95bcbd36fcf720))
* **git:** strip .git only from the repository name ([6db0bc9](https://github.com/bataak/spellchecker/commit/6db0bc93ebd6a2ea33449bed7eb6fc26e5c16b5b))
* **spell:** keep the stopped-checker notice after a worker crash ([9b07448](https://github.com/bataak/spellchecker/commit/9b074484da7dbd5664f216bd2d148e64633faea0))
* **text:** lineStartAt returns 0 at the start of the text ([2f227f3](https://github.com/bataak/spellchecker/commit/2f227f3fa5c959557762a33fbada0290722b6c02))
* **wipe:** delete the project database on reset ([27d1161](https://github.com/bataak/spellchecker/commit/27d116101bb8c492134c54fa559496301c67138a))

## [1.134.2](https://github.com/bataak/spellchecker/compare/v1.134.1...v1.134.2) (2026-12-04)


### Bug Fixes

* **mdbar:** keep math blocks, quoted code and nested quotes intact ([#382](https://github.com/bataak/spellchecker/issues/382)-[#386](https://github.com/bataak/spellchecker/issues/386)) ([fba7cfb](https://github.com/bataak/spellchecker/commit/fba7cfbdb4cfd7743be470f2003c960cb629b752))

## [1.134.1](https://github.com/bataak/spellchecker/compare/v1.134.0...v1.134.1) (2026-12-02)


### Bug Fixes

* **mdbar:** leave \newpage, div fences and math alone in toolbar formatting and case changes ([335a05d](https://github.com/bataak/spellchecker/commit/335a05d93f8f69ce9271105c403bcfecd2b96163)), closes [#377](https://github.com/bataak/spellchecker/issues/377) [#378](https://github.com/bataak/spellchecker/issues/378) [#379](https://github.com/bataak/spellchecker/issues/379) [#380](https://github.com/bataak/spellchecker/issues/380) [#381](https://github.com/bataak/spellchecker/issues/381)
* **settings:** widen the settings dialog's side padding, center the display mode icon grid with each icon left-aligned and default the toolbar overflow to scrolling ([3800623](https://github.com/bataak/spellchecker/commit/3800623d3c01d7367ae70136ee1adec4a8c02096))

## [1.134.0](https://github.com/bataak/spellchecker/compare/v1.133.1...v1.134.0) (2026-12-01)


### Features

* **define:** list each define shortcut on its own tooltip line ([8a93bee](https://github.com/bataak/spellchecker/commit/8a93beed95d953dfb2692e59ee06edbc652bf82d))
* **define:** mention Shift+click for adding dictionaries in the define button tooltip ([2173b25](https://github.com/bataak/spellchecker/commit/2173b250ac544bc170faceaa446d0d0f5a5f9a8b))
* **settings:** add a settings dialog with suggestion click mode, theme, font size and dictionary shortcuts; drop the left-click toggle from the suggestion menu ([baecb5b](https://github.com/bataak/spellchecker/commit/baecb5be2b1a6fd17b0a3762125c1ae2757f62ed))
* **settings:** add write mode, keyboard layout and Ctrl+\ toggle, check switches, comment button switch and toolbar button chips ([6f82b56](https://github.com/bataak/spellchecker/commit/6f82b565039bd25637fc42afafcadc79ac7ee21a))
* **settings:** choose compact, full or custom toolbar, custom opens the button chips ([604fbf8](https://github.com/bataak/spellchecker/commit/604fbf8ea86e30de4b0ffd5289a5b03bdb8316b4))
* **settings:** hide font, color and paste buttons by default, keep essential toolbar buttons out of the chip list and widen the dialog ([14abf0d](https://github.com/bataak/spellchecker/commit/14abf0d641dbe21f5be08ff5c06db490809951fa))
* **settings:** open settings with Ctrl+, ([25879db](https://github.com/bataak/spellchecker/commit/25879db1d6627a34dc91e42292bfc31ea8efca16))
* **settings:** show the color button by default, embed English dictionaries and hide toolbar buttons before first paint ([87ccd73](https://github.com/bataak/spellchecker/commit/87ccd7385075b724fa1802cd6d23bd7c5fc90666))
* **settings:** toggle the Mongolian dictionary, show context buttons in full and custom toolbars, choose toolbar overflow ([9992476](https://github.com/bataak/spellchecker/commit/9992476d0c6b39dc39a3136da20736b6892aa1c9))
* **spell:** suggest words with a vowel both lengthened and moved, e.g. цүцэгнүүлэх → цүүцгэнүүлэх ([d43eea3](https://github.com/bataak/spellchecker/commit/d43eea3fc291a3e9a3c3feb00b37d3df35fa53a1))
* **suggest:** accept submissions at once and check typos silently, flag only when over 30% ([5402a97](https://github.com/bataak/spellchecker/commit/5402a97cb40500755d0baf174200de5b81da2b96))
* **suggest:** open suggestions with right click by default, ask existing users once and offer a left-click option in the menu ([2acbd83](https://github.com/bataak/spellchecker/commit/2acbd83ed9231904418c0d30acbd47a8778149f5))


### Bug Fixes

* **errors:** find the clicked error chip by word so a moved mark still opens its suggestions ([a5787a8](https://github.com/bataak/spellchecker/commit/a5787a84166a734bebbd861d46a2d47f98ca4e72))
* **marks:** drop the error mark of an edited word at once in plain text, not after the delayed recheck ([39e3a45](https://github.com/bataak/spellchecker/commit/39e3a45407b1a74c5139d6037c7e080288f45bec))
* **settings:** keep the settings dialog open under dictionary dialogs and show the layout options in it ([2d59472](https://github.com/bataak/spellchecker/commit/2d594723f6de8c1ffd0ea3d0e7884bb87baaf664))
* **suggest:** count a word as a typo only at one edit from a lowercase suggestion, skip names and words under five letters ([9c53e37](https://github.com/bataak/spellchecker/commit/9c53e37371b1da61c1bf568312a740f240e072a9))
* **suggest:** never treat touch taps as mouse clicks for the click mode ([fb7dc9f](https://github.com/bataak/spellchecker/commit/fb7dc9fd8b92c8ef1cbcf6a9b8fdd8121fc37beb))
* **suggest:** require the typo fix to share the first letter ([8a713f2](https://github.com/bataak/spellchecker/commit/8a713f230c2f9e44d4be6bb37bab402141a568f0))

## [1.133.1](https://github.com/bataak/spellchecker/compare/v1.133.0...v1.133.1) (2026-11-29)


### Bug Fixes

* **spell:** rank -чээ forms higher by making ж↔ч a cheap consonant pair ([6d6e423](https://github.com/bataak/spellchecker/commit/6d6e423c1525c82019b395953f1404d55fab0830))

## [1.133.0](https://github.com/bataak/spellchecker/compare/v1.132.3...v1.133.0) (2026-11-27)


### Features

* **define:** monochrome open-book icon for the word definition button ([0207e49](https://github.com/bataak/spellchecker/commit/0207e49f4c9e6d886ca9832fc280483ff64795c8))
* **define:** simple single open-book icon for the word definition button ([194649f](https://github.com/bataak/spellchecker/commit/194649f733480acfb897912a970a9b23b712c49d))
* **define:** spread open-book icon for the word definition button ([680e1e8](https://github.com/bataak/spellchecker/commit/680e1e808db0fb2a8a444132c6d90a589cb6f1d0))
* **define:** use the 📖 emoji for the word definition button ([5ec8446](https://github.com/bataak/spellchecker/commit/5ec8446cec4f1938b97104b55ec1412f5d15fa92))
* **find:** clear buttons inside the find and replace fields ([81a7e65](https://github.com/bataak/spellchecker/commit/81a7e653c801c118b5349133fe9699a3673d42da))
* **find:** open find and replace from a toolbar button, dock it on touch screens ([348b045](https://github.com/bataak/spellchecker/commit/348b0456a6ade5f3dafc46a50fbf0ac414907eca))
* **find:** toolbar find button beside define, draggable bar on touch, exact toggle in the find row ([6447cf2](https://github.com/bataak/spellchecker/commit/6447cf2df61acc376f3dca23c165cb4df4a19842))


### Bug Fixes

* **find:** keep the desktop find bar at its old spot beside the tools ([daf5026](https://github.com/bataak/spellchecker/commit/daf5026dd954d0db20c945783343af5bb9631584))
* **theme:** shrink the moon icon to match the other top bar icons ([02f1e47](https://github.com/bataak/spellchecker/commit/02f1e47c463dfad90759bc2a72070d385b8d7481))
* **update:** let a new service worker wait until the page reloads ([b91517c](https://github.com/bataak/spellchecker/commit/b91517c9883a6ad0f13f72bd998185ebcc500ad9))

## [1.132.3](https://github.com/bataak/spellchecker/compare/v1.132.2...v1.132.3) (2026-11-26)


### Bug Fixes

* **update:** check a 25-byte version file every 12 hours ([f56683f](https://github.com/bataak/spellchecker/commit/f56683fd521f47dd8b02ab5ed19b89f8636a1b8f))
* **update:** check for a new app version hourly instead of daily ([4d2a616](https://github.com/bataak/spellchecker/commit/4d2a6167a417aabf05b1e6a53ecc8874583cd7e0))

## [1.132.2](https://github.com/bataak/spellchecker/compare/v1.132.1...v1.132.2) (2026-11-25)


### Bug Fixes

* **markdown:** render bold inside italic and italic runs ending in *** ([#369](https://github.com/bataak/spellchecker/issues/369)) ([3913255](https://github.com/bataak/spellchecker/commit/391325548867c709107fe83df64a5d1efd682258))
* **mobile:** fill the iOS web app viewport and keep the title clear of the edge blur ([e230e43](https://github.com/bataak/spellchecker/commit/e230e43f428126f9cb7dd3ad70ae431366c606ec))

## [1.132.1](https://github.com/bataak/spellchecker/compare/v1.132.0...v1.132.1) (2026-11-25)


### Bug Fixes

* **find:** keep capital case for one-letter matches ([#363](https://github.com/bataak/spellchecker/issues/363)) ([9e6191b](https://github.com/bataak/spellchecker/commit/9e6191bb988c858b4cf20a12181b0ef915e49bb7))
* **mdbar:** escape brackets in link text ([#366](https://github.com/bataak/spellchecker/issues/366)) ([4c36c8b](https://github.com/bataak/spellchecker/commit/4c36c8b213d7fb0ade78154c65b6cafe96704bb2))
* **mdbar:** insert page breaks, tables and images after code blocks ([#368](https://github.com/bataak/spellchecker/issues/368)) ([0e7a912](https://github.com/bataak/spellchecker/commit/0e7a912550315dac3cda4cfd01ffe76397be9c41))
* **mdbar:** keep tables, code, quotes and links intact ([#353](https://github.com/bataak/spellchecker/issues/353)-[#362](https://github.com/bataak/spellchecker/issues/362), [#364](https://github.com/bataak/spellchecker/issues/364)) ([e0ad50a](https://github.com/bataak/spellchecker/commit/e0ad50adae20ea5d75e57d7ea833aef2db35d39d))
* **mdbar:** leave ::: div fences alone ([#365](https://github.com/bataak/spellchecker/issues/365)) ([7230db6](https://github.com/bataak/spellchecker/commit/7230db6d2a5e0926e2bc7988e21711b82aaa2610))

## [1.132.0](https://github.com/bataak/spellchecker/compare/v1.131.0...v1.132.0) (2026-11-24)


### Features

* **editor:** LaTeX write mode keeps the PDF, with a text-only choice ([22a8718](https://github.com/bataak/spellchecker/commit/22a8718d00d1e5d8252e061c8d85dc42fa950df2))


### Bug Fixes

* **find:** replace every match, not just the first 10,000 ([#347](https://github.com/bataak/spellchecker/issues/347)) ([f1533ca](https://github.com/bataak/spellchecker/commit/f1533cac29fd942fa08fb052a689188a72a11f10))
* **mdbar:** keep quotes, blocks and tables intact ([#349](https://github.com/bataak/spellchecker/issues/349), [#350](https://github.com/bataak/spellchecker/issues/350), [#351](https://github.com/bataak/spellchecker/issues/351)) ([4eb3efe](https://github.com/bataak/spellchecker/commit/4eb3efef01a7ba9941dc705163d58320969e5761))
* **preview:** wait for boot before rendering the preview ([856453a](https://github.com/bataak/spellchecker/commit/856453a3bbb5082967ce6b3099302b30e82c1c0b))
* **status:** count emoji as one character ([#348](https://github.com/bataak/spellchecker/issues/348)) ([58f1af0](https://github.com/bataak/spellchecker/commit/58f1af0b72c3645535711bab48109b90ee4ab6d5))
* **ui:** keep the pane toggle on the preview after a reload ([24ac582](https://github.com/bataak/spellchecker/commit/24ac58250f906e9285e346323fdee5688b3a15c5))

## [1.131.0](https://github.com/bataak/spellchecker/compare/v1.130.3...v1.131.0) (2026-11-23)


### Features

* **editor:** turn the forced layout off with three consecutive Ctrl+\ ([a5025d9](https://github.com/bataak/spellchecker/commit/a5025d9d9f53cc83e5c4de8c5048888e9a253402))

## [1.130.3](https://github.com/bataak/spellchecker/compare/v1.130.2...v1.130.3) (2026-11-23)


### Bug Fixes

* **spell:** keep REP corrections in front when ranking by frequency ([13125bc](https://github.com/bataak/spellchecker/commit/13125bc71c9696c68335acbbf6ae6a4fff489b8b))
* **spell:** prefer the more frequent form when capped scores tie ([6b33e2b](https://github.com/bataak/spellchecker/commit/6b33e2bb03d8d5f6643fef2ee24416beac492ded))

## [1.130.2](https://github.com/bataak/spellchecker/compare/v1.130.1...v1.130.2) (2026-11-22)


### Bug Fixes

* **spell:** re-enable frequency reranking with capped scoring ([3c74be7](https://github.com/bataak/spellchecker/commit/3c74be746f64524df5b164b888da37c4066029a1))

## [1.130.1](https://github.com/bataak/spellchecker/compare/v1.130.0...v1.130.1) (2026-11-22)


### Bug Fixes

* **spell:** stop reranking suggestions by word frequency ([5a1e4a9](https://github.com/bataak/spellchecker/commit/5a1e4a9517b9a5e3180d98fa9913e45c7f4d265b))
* **spell:** suggest number split before dashed suffix (5м-ээс → 5 м-ээс) ([88bb1d8](https://github.com/bataak/spellchecker/commit/88bb1d886df699a76161093d6dddb476f0dacbde))

## [1.130.0](https://github.com/bataak/spellchecker/compare/v1.129.0...v1.130.0) (2026-11-18)


### Features

* **editor:** movable find bar with whole-word and exact options ([8924df1](https://github.com/bataak/spellchecker/commit/8924df1720bc3d237bcfdffd1328aa3c8fc2a413))

## [1.129.0](https://github.com/bataak/spellchecker/compare/v1.128.0...v1.129.0) (2026-11-17)


### Features

* **editor:** add find and replace to the editor ([fd3002d](https://github.com/bataak/spellchecker/commit/fd3002d1b1c01b08c3c411bea0bb53c5db2a6d1e))


### Bug Fixes

* **preview:** place the PDF sync mark at the caret's own column ([28210ad](https://github.com/bataak/spellchecker/commit/28210ad7ad76bd05112dafe32742db5633e89e61))
* **preview:** point at second-column lines from the column's right edge ([0e0177e](https://github.com/bataak/spellchecker/commit/0e0177e43cb5259ee4fa296b2817a5d3a8aa230b))

## [1.128.0](https://github.com/bataak/spellchecker/compare/v1.127.1...v1.128.0) (2026-11-17)


### Features

* **editor:** add a wide-preview row to the LaTeX layout menu ([709e739](https://github.com/bataak/spellchecker/commit/709e739bde73fc90731588b468c7acae01c2d668))

## [1.127.1](https://github.com/bataak/spellchecker/compare/v1.127.0...v1.127.1) (2026-11-16)


### Bug Fixes

* **editor:** hide layout badge on typing, widen plain-mode placeholder margins ([0e106ba](https://github.com/bataak/spellchecker/commit/0e106ba5f20479d77c14c727f9fce8b01fa8318f))
* **editor:** keep layout badge following the caret until it fades ([6219603](https://github.com/bataak/spellchecker/commit/6219603188a1e81261accb243441f467e29ad62a))

## [1.127.0](https://github.com/bataak/spellchecker/compare/v1.126.2...v1.127.0) (2026-11-16)


### Features

* **suggest:** store and resend the server-issued pass ([7585dd5](https://github.com/bataak/spellchecker/commit/7585dd57e78e77497c41e584bb69425ac631cbc4))

## [1.126.2](https://github.com/bataak/spellchecker/compare/v1.126.1...v1.126.2) (2026-11-16)


### Bug Fixes

* **suggest:** suggest corrections that fix a stem vowel and vowel harmony ([ef6c80f](https://github.com/bataak/spellchecker/commit/ef6c80ff83bba92574905631954ed863cb1d4a7a))

## [1.126.1](https://github.com/bataak/spellchecker/compare/v1.126.0...v1.126.1) (2026-11-16)


### Bug Fixes

* **editor:** keep clearing undoable while the preview hides the editor ([#329](https://github.com/bataak/spellchecker/issues/329)) ([afe82bf](https://github.com/bataak/spellchecker/commit/afe82bfba87af99e005fb1908d60b5d8be0f8ce9))
* **md:** case cycling on one letter, bold over mixed spans, indented list toggling ([#331](https://github.com/bataak/spellchecker/issues/331), [#332](https://github.com/bataak/spellchecker/issues/332), [#333](https://github.com/bataak/spellchecker/issues/333)) ([042e4cf](https://github.com/bataak/spellchecker/commit/042e4cfcb0fc450f4268386831d46e8dc5135885))
* **ui:** hide the layout control when only one layout fits ([#330](https://github.com/bataak/spellchecker/issues/330)) ([799e664](https://github.com/bataak/spellchecker/commit/799e664cd923d39660aa5cafe9eeb5f4d9f5fb0a))

## [1.126.0](https://github.com/bataak/spellchecker/compare/v1.125.2...v1.126.0) (2026-11-15)


### Features

* **dict:** update mn_MN to 2026.11.15 ([e623f2c](https://github.com/bataak/spellchecker/commit/e623f2c035c37c495f8aff6c9230dfbcec9d942f))
* **ui:** add a write mode that hides everything but the text ([2ff65bb](https://github.com/bataak/spellchecker/commit/2ff65bbdd8b76f0be5573c095b88c20fe583a532))


### Bug Fixes

* **tex:** even out toolbar icon weights and palette text sizes ([4c67364](https://github.com/bataak/spellchecker/commit/4c67364a1fd5a3eac731f450dbea82727eb85d6e))
* **tex:** space out the fraction icon and restore LaTeX menu text size ([daa709d](https://github.com/bataak/spellchecker/commit/daa709d97dd50ff7e726fc235e77868c76ea9dfe))
* **ui:** dim disabled buttons so a pending invite looks inactive ([026edc3](https://github.com/bataak/spellchecker/commit/026edc3126e218283539acc025f3d471a7de8755))
* **ui:** keep the preview toggle clear of the editor scrollbar on desktop ([6651965](https://github.com/bataak/spellchecker/commit/66519656cfa9be34332ff8764c5558413dc6ab74))
* **ui:** restore the main and open menus to their original text size ([069d7ef](https://github.com/bataak/spellchecker/commit/069d7ef5c122e3d703dea2897acdf7fceaca1d20))
* **ui:** size menu text like group labels on desktop, keep phones as before ([aeb1968](https://github.com/bataak/spellchecker/commit/aeb196824bda919b42444ada3320180d80169c66))
* **ui:** use one smaller text size across dropdown menus ([7a5c0db](https://github.com/bataak/spellchecker/commit/7a5c0db2a805557e062ba8eaa30e126addf6c15e))

## [1.125.2](https://github.com/bataak/spellchecker/compare/v1.125.1...v1.125.2) (2026-11-12)


### Bug Fixes

* **collab:** keep a short link answer that is still being unsealed ([327a489](https://github.com/bataak/spellchecker/commit/327a489f0f73ce079685daeae0d423ba09095a3a))
* **collab:** write a deferred local change to the shared text once ([56873e9](https://github.com/bataak/spellchecker/commit/56873e9f484859695265f0c14edde7115d4968da))
* **core:** fail only the job whose postMessage throws ([f57267b](https://github.com/bataak/spellchecker/commit/f57267b64f5edeb7795b849cde7205749c140d3e))
* **core:** reject a blocked IndexedDB open instead of waiting forever ([f160a0f](https://github.com/bataak/spellchecker/commit/f160a0fc51e5d0686bf774cd657386451a9331ce))
* **files:** abort the writable and report the error when a save fails ([f2cc494](https://github.com/bataak/spellchecker/commit/f2cc4942440173ece01569a299fac1fb81145482))
* **markdown:** parse unclosed emphasis markers in linear time ([0ad6484](https://github.com/bataak/spellchecker/commit/0ad6484d6a07e921c8e73849cf8773801bdf7280))
* **markdown:** scan unclosed math and dead link brackets in linear time ([d5ac6f4](https://github.com/bataak/spellchecker/commit/d5ac6f4cc31d94b89df64570b3712eeae0c6f53b))
* **pdf:** read PDFs on older browsers and stop waiting on a dead worker ([dda49a1](https://github.com/bataak/spellchecker/commit/dda49a119aec822166b7da36a6295c2e9d2bb8fe))
* **project:** mark edits persisted only after the write succeeds ([2d88dbd](https://github.com/bataak/spellchecker/commit/2d88dbdf027dc9b2123ca3be8090bd42a9e2e31a))

## [1.125.1](https://github.com/bataak/spellchecker/compare/v1.125.0...v1.125.1) (2026-11-10)


### Bug Fixes

* **tex:** fetch preamble packages up front and retry while installs progress ([2d09ac1](https://github.com/bataak/spellchecker/commit/2d09ac1eb5a32c470cfa77589823e088d6802072))

## [1.125.0](https://github.com/bataak/spellchecker/compare/v1.124.1...v1.125.0) (2026-11-10)


### Features

* **dict:** update mn_MN to 2026.11.10 ([47cf612](https://github.com/bataak/spellchecker/commit/47cf6126ffe75fad50470c8e3ce3d0adea68f3c7))
* **spell:** rerank suggestions by edit distance and word frequency ([0ae40fe](https://github.com/bataak/spellchecker/commit/0ae40fe4488040a6b33ead354016491dd6a974c9))

## [1.124.1](https://github.com/bataak/spellchecker/compare/v1.124.0...v1.124.1) (2026-11-09)


### Bug Fixes

* **archive:** cap decompressed size when importing dictionaries ([c68aa44](https://github.com/bataak/spellchecker/commit/c68aa449081628a917eba76aaeb88bfc1c6a6464))
* **collab:** clear unfinished snapshot upload when a connection is replaced ([8b873c4](https://github.com/bataak/spellchecker/commit/8b873c4df9cd12c798282b109495414038204f58))
* **collab:** keep large rejected changes after reload ([a353bbb](https://github.com/bataak/spellchecker/commit/a353bbb521548d2514e4c2edba1a2e9f126ae9f2))
* **editor:** show only the comment button on double-click over a misspelled word ([ad27d95](https://github.com/bataak/spellchecker/commit/ad27d95b81abb5186087b8c94b870e0ddc1d14b1))
* **git:** refresh GitLab tokens one at a time across tabs ([96f2b14](https://github.com/bataak/spellchecker/commit/96f2b14e9fb93dd9329c24ef0a06d192f15ae053))

## [1.124.0](https://github.com/bataak/spellchecker/compare/v1.123.4...v1.124.0) (2026-11-05)


### Features

* **dict:** enable CMAP suggestions and sync mn_MN.aff with dict-mn 2026.11.05 ([10e9071](https://github.com/bataak/spellchecker/commit/10e907158478802c4074798c8286b4d4e5cb4093))

## [1.123.4](https://github.com/bataak/spellchecker/compare/v1.123.3...v1.123.4) (2026-11-04)


### Bug Fixes

* **export:** keep Markdown strikethrough in LaTeX ([7beac24](https://github.com/bataak/spellchecker/commit/7beac243931b4658fca3d28e9ee94d671f9b81e4)), closes [#321](https://github.com/bataak/spellchecker/issues/321)
* **spell:** skip the value argument of length and rule commands ([61a54d7](https://github.com/bataak/spellchecker/commit/61a54d7157640d057132d8438c6a592a72c0bb09)), closes [#320](https://github.com/bataak/spellchecker/issues/320)
* **tex:** compile listings with a language and with non-ASCII code ([4b4393d](https://github.com/bataak/spellchecker/commit/4b4393d2fd5e3a3751919ad353d74d15faacbb1a)), closes [#318](https://github.com/bataak/spellchecker/issues/318)

## [1.123.3](https://github.com/bataak/spellchecker/compare/v1.123.2...v1.123.3) (2026-11-03)


### Bug Fixes

* **collab:** explain why no comment can be added at the limit ([1d48617](https://github.com/bataak/spellchecker/commit/1d486177971fcffbd1fba11559d1f478a4df2b6c))
* keep whitespace in ODT edits and files lost during sync ([67dd520](https://github.com/bataak/spellchecker/commit/67dd5206c9d772257588ea626c19dbb2513d2333))

## [1.123.2](https://github.com/bataak/spellchecker/compare/v1.123.1...v1.123.2) (2026-11-03)


### Bug Fixes

* **export:** flatten over-deep lists, keep code literal, and reject inserts inside replacements ([350bf1b](https://github.com/bataak/spellchecker/commit/350bf1b6de840d3f1d0c43e91bbb20e6cffc04f1))
* **tex:** count quotes toward list nesting and wait for the worker in the boot test ([37e5186](https://github.com/bataak/spellchecker/commit/37e51864c1360cde922d7eea2e276317e1a052a9))
* **tex:** treat an unfinished \verb as code and report same-position edits separately ([c57ab8a](https://github.com/bataak/spellchecker/commit/c57ab8afb06104d3e3460e688d1efa4e168655c2))

## [1.123.1](https://github.com/bataak/spellchecker/compare/v1.123.0...v1.123.1) (2026-11-03)


### Bug Fixes

* **tex:** ignore commented preamble lines and avoid package option clashes ([86d1d80](https://github.com/bataak/spellchecker/commit/86d1d80f78b5786aae3dded1ee9634f28a88f2e8))
* **tex:** keep verbatim literal in the editor and SVG rewrite, and detect replaced images ([b7d1566](https://github.com/bataak/spellchecker/commit/b7d1566136a8b5945e045c434b10e017f5453325))

## [1.123.0](https://github.com/bataak/spellchecker/compare/v1.122.0...v1.123.0) (2026-11-02)


### Features

* **office:** report unchecked diagrams and charts ([2262e1c](https://github.com/bataak/spellchecker/commit/2262e1c9897fa382bde7934fe532ef5b10365567))


### Bug Fixes

* **tex:** keep inline code intact and stop treating URL percent signs as comments ([c930daf](https://github.com/bataak/spellchecker/commit/c930daf787b88679bf7de18536e068af2b804b7a))
* **tex:** keep SVG text in PDF, ignore verbatim tags and find uppercase Greek ([bf5635f](https://github.com/bataak/spellchecker/commit/bf5635f3286246dc58d119decbc2b46ec66b3998))
* **tex:** make menu inserts compile and keep completion from breaking documents ([280e7d4](https://github.com/bataak/spellchecker/commit/280e7d4c943eba7a2598d7fa3591952885f162f4))
* **tex:** skip items right after verbatim and keep closing tag on its own line ([4ebd46b](https://github.com/bataak/spellchecker/commit/4ebd46bc3c2c7167e92bfe2027919b6288d2c9e1))
* **tex:** support PDF and macro images, Cyrillic fragile frames and note code ([6debbea](https://github.com/bataak/spellchecker/commit/6debbea93fdf5f505e5d4d8a306950767272ef82))

## [1.122.0](https://github.com/bataak/spellchecker/compare/v1.121.2...v1.122.0) (2026-11-02)


### Features

* **office:** tell users which document parts were not checked ([83af891](https://github.com/bataak/spellchecker/commit/83af89137a28abf0053ec93b7e2a94f2a20756d3))


### Bug Fixes

* **tex:** compile exported documents and project macros correctly ([a86802f](https://github.com/bataak/spellchecker/commit/a86802f96d96a04b5cfa01949573ca4ca3965012))
* **tex:** leave literal text alone and stop retrying LaTeX errors ([670059b](https://github.com/bataak/spellchecker/commit/670059be077dded37f667531163c46a251ca216a))
* **tex:** number nested lists and resolve bibliography references ([16ec996](https://github.com/bataak/spellchecker/commit/16ec996861af173b80eb194b96aab63275e5e051))

## [1.121.2](https://github.com/bataak/spellchecker/compare/v1.121.1...v1.121.2) (2026-11-02)


### Bug Fixes

* **office:** accept fixes in text holding carriage returns ([ca80bcb](https://github.com/bataak/spellchecker/commit/ca80bcbf1e60daec3dce6ee46c9bf010cb3a696a))
* **office:** keep formatting and whitespace when saving fixes ([2b9555a](https://github.com/bataak/spellchecker/commit/2b9555ae0eb139f37a3b74e65daf05541538fac7))
* **office:** merge overlapping edits and commit only verified text ([4abc2ed](https://github.com/bataak/spellchecker/commit/4abc2ed40f78933915af5c0cbef68d19a07a3fbc))
* **office:** read CDATA text literally and keep its meaning on save ([5f08131](https://github.com/bataak/spellchecker/commit/5f081313e755fb00a5a8a93d5c7c4179069e67e3))
* **ui:** type HTML sinks and escape file names from links ([5d89b07](https://github.com/bataak/spellchecker/commit/5d89b07ed998416673a20d9e47a6343d250c59fe))
* **undo:** ignore undo and redo while the editor is read-only ([b8ec772](https://github.com/bataak/spellchecker/commit/b8ec77289b392f96fc2431c92b4c3a685f1b4fcc))
* **undo:** rebase each history step in its own coordinates ([2be89cc](https://github.com/bataak/spellchecker/commit/2be89cc9c011c647f2a39497e1010dfd31d9a362))

## [1.121.1](https://github.com/bataak/spellchecker/compare/v1.121.0...v1.121.1) (2026-11-02)


### Bug Fixes

* **collab:** compress sync updates too large for one message ([34d4b19](https://github.com/bataak/spellchecker/commit/34d4b198467c95ccffbbe4f267f2983eac387736))
* **gitauth:** answer non-object bodies with 400 ([d992b16](https://github.com/bataak/spellchecker/commit/d992b16ba89b4701f3bfe9ad5cead59c030856f2))
* **project:** escape failure messages shown in the status line ([885130b](https://github.com/bataak/spellchecker/commit/885130bf638b205c893a4fd7e7663b1e8ea9180f))
* **spellui:** escape quotes in the suggestion aria-label ([086a00b](https://github.com/bataak/spellchecker/commit/086a00b02a624ec330ebe1886b83f03d98aeb8f7))
* **worker:** store nothing for refused room connections ([8a41c37](https://github.com/bataak/spellchecker/commit/8a41c37cf349c7b184de0b7b3207f08894a6482c))

## [1.121.0](https://github.com/bataak/spellchecker/compare/v1.120.4...v1.121.0) (2026-11-01)


### Features

* **bench:** add Windows support for battery and Word measurements ([164cb83](https://github.com/bataak/spellchecker/commit/164cb83b1f71d67c8205c8b892e09d854471c15d))
* **help:** add Markdown, cleanup, LaTeX project and mobile pages ([4d42888](https://github.com/bataak/spellchecker/commit/4d428884af59bf8ecfd72d78d3ed49486634c4e0))
* **help:** label the template button «Энэ горимыг ап дээр нээх» ([5b7fb39](https://github.com/bataak/spellchecker/commit/5b7fb39a8ed655196c6a8018944f668970ee4085))
* **help:** publish the help and template pages as static pages ([497e6b0](https://github.com/bataak/spellchecker/commit/497e6b09f5c01288b9d80b364d2e4d55cc90aed2))
* **help:** show the rendered output under Markdown table examples ([08f17e8](https://github.com/bataak/spellchecker/commit/08f17e884986dc5642ec60f7ff7edaf960b18483))
* **seo:** add canonical, Open Graph, JSON-LD, sitemap and robots.txt ([751d409](https://github.com/bataak/spellchecker/commit/751d409d07232ff322b63d00bc6909753a9be74f))


### Bug Fixes

* **app:** block browser translation on every generated page ([58ed8dd](https://github.com/bataak/spellchecker/commit/58ed8dd6c5700c0f1e34e24e758f1b96e9467a32))
* **app:** stop Chrome offering to translate the app ([47f9128](https://github.com/bataak/spellchecker/commit/47f9128eb25e44157cd93954fcf10648d27a2e7e))
* **bench:** count each tracked process once ([242b8e9](https://github.com/bataak/spellchecker/commit/242b8e9e34033abc53228ffd506fda919096fbc5))
* **bench:** give Firefox its own home folder on macOS ([7d1b8c3](https://github.com/bataak/spellchecker/commit/7d1b8c35fd875f17fe157f7a1499dd2ce1595c39))
* **bench:** make macOS measurements trustworthy ([04d7b78](https://github.com/bataak/spellchecker/commit/04d7b78d198f757aa3f98001ad7751a6f36bef47))
* **bench:** track soffice and keep LF text on Windows ([cc5a513](https://github.com/bataak/spellchecker/commit/cc5a51353f05b98dbebd58b52eb91bb1dc3f9f8a))
* **collab:** apply the message size limit to whole frames ([939602d](https://github.com/bataak/spellchecker/commit/939602d421e324a944c597c98fbb02d44bc75b7a))
* **collab:** cap comments and drop replies to deleted threads ([18b97dd](https://github.com/bataak/spellchecker/commit/18b97dd1cac24e6aca4e6aeab0fe3ff41b360e49))
* **collab:** cap snapshot decompression size ([7395741](https://github.com/bataak/spellchecker/commit/739574143b826ce2889e7eaa07665f43d8905afc))
* **collab:** clean peer names in cursors and the member list ([338b310](https://github.com/bataak/spellchecker/commit/338b3100d9cd999aa477e5561efd113c88557dab))
* **collab:** keep a room closed while its session is starting ([6a6b2d7](https://github.com/bataak/spellchecker/commit/6a6b2d7558887d0dbbad999b9df82e47de4f56e6))
* **collab:** keep the closed marker when an idle room is swept ([48fa63e](https://github.com/bataak/spellchecker/commit/48fa63e7b72a9a51e3c93479bcfcb67c656d9a14))
* **collab:** refuse blob parts larger than the part size ([5c6661b](https://github.com/bataak/spellchecker/commit/5c6661b71131f16839c71f95cabc2941fe2d75a6))
* **collab:** reject hidden and build-output paths from peers ([0aef79b](https://github.com/bataak/spellchecker/commit/0aef79b3fb74de59f885ed009b2e4a31a56f45e1))
* **collab:** trim remote chat to the message limit ([d165cc7](https://github.com/bataak/spellchecker/commit/d165cc787213d7765b952dd375d3a154b2255449))
* **collab:** use уруу in the jump-to-position tooltip ([856cd9f](https://github.com/bataak/spellchecker/commit/856cd9f1777ea2518d72b50cc97b9ba43a7f8bb6))
* **help:** load styles and scripts from files to satisfy the CSP ([056ccab](https://github.com/bataak/spellchecker/commit/056ccabeba17d3bb948e809fae8e71a0a1743d68))
* **help:** stop reading the moved stylesheet and inline code ([175aa62](https://github.com/bataak/spellchecker/commit/175aa628cb8f80e1417a454c35e2ea431eb4d327))
* **markdown:** ignore pipes inside code and math when splitting table cells ([e86f747](https://github.com/bataak/spellchecker/commit/e86f747cf9f8559ad150d237c7ff65c83ad1c61a))
* **markdown:** require matching column count for pipe tables ([ee70f8e](https://github.com/bataak/spellchecker/commit/ee70f8e9734e0d376ac451a48ff7aa9febfd8086)), closes [#307](https://github.com/bataak/spellchecker/issues/307)
* **seo:** reword the page description ([8e8f926](https://github.com/bataak/spellchecker/commit/8e8f926c46262b2af3f51cc0e68f8eeadb22d32c))
* **seo:** use уруу in the page description ([e44f4b3](https://github.com/bataak/spellchecker/commit/e44f4b35c8ef37d1e03e29cd2343df88019421bc))
* **spell:** skip uppercase domains and fenced div attributes ([8367f82](https://github.com/bataak/spellchecker/commit/8367f8257c50b191749745aa66b64a073ce45d4a)), closes [#308](https://github.com/bataak/spellchecker/issues/308) [#309](https://github.com/bataak/spellchecker/issues/309)

## [1.120.4](https://github.com/bataak/spellchecker/compare/v1.120.3...v1.120.4) (2026-10-29)


### Bug Fixes

* **collab:** open project comments in floating window when panel is hidden ([0c29c74](https://github.com/bataak/spellchecker/commit/0c29c748b5774a14c43188097211c8bdbf8b32cf))

## [1.120.3](https://github.com/bataak/spellchecker/compare/v1.120.2...v1.120.3) (2026-10-29)


### Bug Fixes

* **editor:** replace large text in one step instead of execCommand ([c11f1f1](https://github.com/bataak/spellchecker/commit/c11f1f1e537716ea7b3e9dee4213b26a2cc66f56))

## [1.120.2](https://github.com/bataak/spellchecker/compare/v1.120.1...v1.120.2) (2026-10-28)


### Bug Fixes

* **collab:** show the comment button once the backdrop catches up ([9ba521b](https://github.com/bataak/spellchecker/commit/9ba521b95502a83c7c5d9db1767dbbdac90727c8))
* **defdock:** let text in the docked definitions be selected ([2d43600](https://github.com/bataak/spellchecker/commit/2d43600461a4cd513ebce5ad6b1a43c0ecc61f14))
* **define:** find the hovered word from backdrop geometry instead of hit-testing ([b3e72f2](https://github.com/bataak/spellchecker/commit/b3e72f2e5c00af6ad28c2fee892a0cafd2000bea))
* **errorpanel:** keep the text in place when closing the docked definitions ([362302b](https://github.com/bataak/spellchecker/commit/362302b3fee6ada2fbfb520305f3e7e7f3204749))

## [1.120.1](https://github.com/bataak/spellchecker/compare/v1.120.0...v1.120.1) (2026-10-28)


### Bug Fixes

* open pasted app links (slot, text, url) after asking ([e85e353](https://github.com/bataak/spellchecker/commit/e85e353fc9d770a3bebf359308c9bb07caa26a15))

## [1.120.0](https://github.com/bataak/spellchecker/compare/v1.119.0...v1.120.0) (2026-10-28)


### Features

* **define:** show a word's definition on hover with Ctrl+Shift instead of Ctrl ([4cc1a73](https://github.com/bataak/spellchecker/commit/4cc1a73cf21e9b2173e334f5ccfb652b7e695fb5))
* honor table fences on slides ([56ae8ee](https://github.com/bataak/spellchecker/commit/56ae8ee7166029dc705fde074533e9982c0dd61d))
* **images:** convert HEIC/HEIF images to JPEG when inserting them ([3fb3183](https://github.com/bataak/spellchecker/commit/3fb318399f419b67f2e9f586c0f5005b4ae42d9b))
* **markdown:** rule lines, grids and row height for tables in a fenced div ([6c14414](https://github.com/bataak/spellchecker/commit/6c144144e8e05b0bac18890846745eb57dbea9a7))
* **markdown:** size columns of a widened table by the dashes under its header ([859a93b](https://github.com/bataak/spellchecker/commit/859a93b82c5a033b7ed9c67fb9717dca49d272b9))
* **markdown:** stretch a table to a share of the text width with ::: {width="N%"} ([e079ca4](https://github.com/bataak/spellchecker/commit/e079ca48a1416fad1d020884805077f0cf157ac0))
* **mdbar:** insert new tables inside a full-width fence ([a8857c9](https://github.com/bataak/spellchecker/commit/a8857c97f4ddee91d4ac8373b859a0d16d445386))
* **mdbar:** insert new tables with a full grid ([2da8c1c](https://github.com/bataak/spellchecker/commit/2da8c1cdb7592a67a22dd470156521c420d8118c))


### Bug Fixes

* address review findings on reopening files, table fences and HEIC ([b21d21a](https://github.com/bataak/spellchecker/commit/b21d21aabc962a3adae526e30420a2af51b6a321))
* compact confirmation dialogs ([645a979](https://github.com/bataak/spellchecker/commit/645a979d9f017346399aeeb4047f803762196c2d))
* keep slot table rules on slides and tell same-name files apart ([c90119d](https://github.com/bataak/spellchecker/commit/c90119dc2474f83305b44f5e6597c2f7284cb0fc))
* **markdown:** \newpage breaks the page even right after a line of text ([6a308fe](https://github.com/bataak/spellchecker/commit/6a308fe732debeaa280a5fe32f1b64ae54d22373))
* PDF tables fill the real line width and sections start at 1 ([f3be06f](https://github.com/bataak/spellchecker/commit/f3be06f4787a2f9904983f09ab633c5177261590))
* **print:** repeat a table's header row on each page and keep rule borders whole in Firefox ([9c48196](https://github.com/bataak/spellchecker/commit/9c481969f40d3b9608f1bd763432d9bd79dc3773))

## [1.119.0](https://github.com/bataak/spellchecker/compare/v1.118.0...v1.119.0) (2026-10-28)


### Features

* **collab:** ask in an app dialog before joining a pasted invite ([d2836f2](https://github.com/bataak/spellchecker/commit/d2836f22fd7266b53ade63c8fefa345e9806e78a))
* **collab:** choose between giving and taking an invite in the share dialog ([d572ef9](https://github.com/bataak/spellchecker/commit/d572ef9ae449b17016185661319389aca50da9b1))
* **collab:** join an invite by pasting its link or entering it in the share dialog ([23ffd5f](https://github.com/bataak/spellchecker/commit/23ffd5fb782c61b65c7071c81260b7ca741908cb))
* **collab:** join as soon as an invite link is pasted into the share dialog ([9616b76](https://github.com/bataak/spellchecker/commit/9616b76e741c85a80af1344a45b3cb21b5c947c4))
* **collab:** make «Урилга өгөх» create the invite and «Авах» take one ([4422993](https://github.com/bataak/spellchecker/commit/44229933dd204f7044be0adc890a32e6ae13b84a))
* **layout:** narrow the preview before floating the project panel or talk window, and before shortening the editor measure ([201d1ac](https://github.com/bataak/spellchecker/commit/201d1acad6b508c03a69b7b3d11e49d274c3920d))
* **suggest:** report words sent despite the misspelling warning, with a per-device id ([d3f43dd](https://github.com/bataak/spellchecker/commit/d3f43ddf3a4d38a5864e4fdc19df93fee74cefde))
* **suggest:** warn about likely misspellings before sending and retire the survey ([b6d9cc4](https://github.com/bataak/spellchecker/commit/b6d9cc423986ef1352b94ee7f4a74b04eb8914d7))
* **talk:** let the project panel and talk window take turns in the shared column ([25e27e0](https://github.com/bataak/spellchecker/commit/25e27e0fdb3ecaeeb25ec45ac224dec9ca9e8cd5))
* **talk:** shrink the talk window to fit beside the editor, take the project panel's place, or float at the preview's left edge ([691402a](https://github.com/bataak/spellchecker/commit/691402a66a46a8cc7f6449aead28f058affcce11))


### Bug Fixes

* address review findings on the talk column, invite dialog and word suggestions ([29f1cdf](https://github.com/bataak/spellchecker/commit/29f1cdff8a3db7e770319920146d49123cd83083))
* **collab:** highlight whichever of «Урилга өгөх» and «Урилга авах» is selected ([dd78d70](https://github.com/bataak/spellchecker/commit/dd78d7042afd3b2df5ad3e72ac9f5c2669c77734))
* **collab:** keep the comment button away while the mouse drags a selection ([c32e47c](https://github.com/bataak/spellchecker/commit/c32e47cf37ebdcbed8ff6d334c3330f14c698c63))
* **collab:** never let a missed pointerup keep the comment button hidden ([4994c5d](https://github.com/bataak/spellchecker/commit/4994c5d36cde577b3b67156b21198f35119261d8))
* **collab:** no comment button for a word picked from the error list ([3634d1e](https://github.com/bataak/spellchecker/commit/3634d1ee3a99debae1a16030a40b45eeb56c880a))
* **collab:** show the comment button once comments become available ([f79a171](https://github.com/bataak/spellchecker/commit/f79a171396c48935a2b655656c2b7649c0a6e977))
* **collab:** switching back to «Урилга өгөх» shows existing invites instead of creating one ([6c28a65](https://github.com/bataak/spellchecker/commit/6c28a65372927d4b4cef00e862ce28a65686a0da))
* **export:** fall back to the default name when only an extension is left ([248d5d8](https://github.com/bataak/spellchecker/commit/248d5d84a1a17187055d3961aaf017cc99b36081)), closes [#301](https://github.com/bataak/spellchecker/issues/301)
* **files:** keep .mdown and .text names in text links ([07529b7](https://github.com/bataak/spellchecker/commit/07529b72321f8c25922c6acc602874c9dfaae624)), closes [#300](https://github.com/bataak/spellchecker/issues/300)
* **files:** reopening a changed file refreshes its slot, and the open file follows disk edits ([6dd27af](https://github.com/bataak/spellchecker/commit/6dd27af602f80f7c896a5d170b9920b2bef8809c)), closes [#299](https://github.com/bataak/spellchecker/issues/299)

## [1.118.0](https://github.com/bataak/spellchecker/compare/v1.117.0...v1.118.0) (2026-10-27)


### Features

* **collab:** 59-character invite links ([6b1ce03](https://github.com/bataak/spellchecker/commit/6b1ce03811addd75da1895e0527da2a02d6711b3))
* **collab:** a click at the edge of a commented passage shows its comment and keeps the caret ([4b21229](https://github.com/bataak/spellchecker/commit/4b212292c1252c4e54c4f4e717959af5e755036c))
* **collab:** add Хярс to the default collaborator names ([4e75596](https://github.com/bataak/spellchecker/commit/4e75596155deac892138513c985aad3c3fb083e0))
* **collab:** ask the owner what to do with collaborators' copies when clearing a shared text ([835c1bf](https://github.com/bataak/spellchecker/commit/835c1bf77a3af185022ae00d4c2089d1b196dcc4))
* **collab:** clearing a text with Ctrl+Shift+Backspace drops its comments ([e822e0f](https://github.com/bataak/spellchecker/commit/e822e0f1af17625c5d089464eb0afa2506eae4c3))
* **collab:** clicking a comment focuses its reply box ([039f926](https://github.com/bataak/spellchecker/commit/039f92623752f8ccf79964962a0547b073b3951c))
* **collab:** clicking a highlighted passage focuses its comment's reply box ([cc198ff](https://github.com/bataak/spellchecker/commit/cc198ffae75ebcc5ff9d19b4060fe681294c9f53))
* **collab:** co-edit LaTeX projects by syncing the project store through a shared Yjs document ([e1db11e](https://github.com/bataak/spellchecker/commit/e1db11e35c9fea755cde2a9ffd756d168aaf5e67))
* **collab:** comment on a selected passage and discuss it in a Шүүмж tab ([6db4c7d](https://github.com/bataak/spellchecker/commit/6db4c7d7d044098988f941c351f9a032a59510a6))
* **collab:** comment without sharing, carry comments into and out of a room ([9574482](https://github.com/bataak/spellchecker/commit/9574482f980a756c08378baa21901573e04513b4))
* **collab:** discuss and review changes in shared texts and projects ([5ade431](https://github.com/bataak/spellchecker/commit/5ade4317a0fe3db026013847833cf34ce1c32eec))
* **collab:** dock the discussion panel left of the editor with tabs and send on Enter ([430af3e](https://github.com/bataak/spellchecker/commit/430af3e7edbdfa80a547ec45e1e15a2f79968c25))
* **collab:** give each collaborator in a room a distinct color ([8403e3a](https://github.com/bataak/spellchecker/commit/8403e3a512814a24fe6c7a08c74bd174d7cd11bf))
* **collab:** issue short-lived TURN credentials only to shared rooms under a daily cap ([2b376e1](https://github.com/bataak/spellchecker/commit/2b376e14d5e20457b5c0c032622148756c4811c9))
* **collab:** keep the room lock notice pinned in the status line until the lock is released ([0b9e15c](https://github.com/bataak/spellchecker/commit/0b9e15c908ba7db17169fe74b203941932c6e5c7))
* **collab:** let only one tab per browser run a room; others wait read-only ([6406ed5](https://github.com/bataak/spellchecker/commit/6406ed5197d53aca44b3144cd4da95177a065fec))
* **collab:** mark the viewer's own name with (та) in chat, comments and changes ([f15560e](https://github.com/bataak/spellchecker/commit/f15560ee2daa32fb258ba553757691e9e182c66a))
* **collab:** model a shared LaTeX project as one Yjs document ([435b113](https://github.com/bataak/spellchecker/commit/435b1132c1907bfc09eefe0ccdeb67da54bb6a1c))
* **collab:** open shared txt, md and tex windows under the owner's file name and block other file types ([94d4e17](https://github.com/bataak/spellchecker/commit/94d4e17b2596797618bdead7227bb34f796b608c))
* **collab:** relay peers through Cloudflare TURN with a monthly egress guard ([1122e45](https://github.com/bataak/spellchecker/commit/1122e454a147fd46beec398cc44418b020165748))
* **collab:** resolve all open comments at once after a confirmation ([bc9d326](https://github.com/bataak/spellchecker/commit/bc9d3262d42cb993762fa5fd86beeed741cae234))
* **collab:** share project images between peers ([68796ac](https://github.com/bataak/spellchecker/commit/68796acaa830a06552b6b560a4b4392e901f3f35))
* **collab:** show rejected changes in place and let the changes bar scroll ([d2a696a](https://github.com/bataak/spellchecker/commit/d2a696a185b7c41b6ca14d5a2d85323a0df150fb))
* **collab:** six more animal names and no duplicate default names in a room ([91209a5](https://github.com/bataak/spellchecker/commit/91209a502303c87a4d467af2b6350a7e221b09f1))
* **collab:** store room snapshots up to 8 MB in parts ([b94de68](https://github.com/bataak/spellchecker/commit/b94de68f1e5ec09b24b875c7d17443c086e346c7))
* **collab:** try a direct connection before relaying and lower the TURN cutoff to 490 GB ([cd512b9](https://github.com/bataak/spellchecker/commit/cd512b9a1018158acc1724136d1876210d91d8d5))
* **collab:** undo accepting or rejecting a change, and restore your own rejections ([626990f](https://github.com/bataak/spellchecker/commit/626990f116da6c3b160e4666f6a272f83fed6293))
* **layout:** open at the 80-column width when no layout is saved ([16b4da9](https://github.com/bataak/spellchecker/commit/16b4da93ee7ef23206e38b102f472e6f84376c3c))
* **tex:** add a LaTeX toolbar with menus and a symbol palette ([2f8264f](https://github.com/bataak/spellchecker/commit/2f8264fb32f72266694a12abd17cd2943b1c7cda))
* **tex:** add integral, matrix and system buttons and even out icons ([a222f33](https://github.com/bataak/spellchecker/commit/a222f33f1a689729517791c56a09d834e89c5e14))
* **tex:** build the index for \makeindex documents ([3daf10d](https://github.com/bataak/spellchecker/commit/3daf10d7a163a259e03c21e7a52bbc09eb5c2405))
* **tex:** complete \index and many more LaTeX commands ([4d423a2](https://github.com/bataak/spellchecker/commit/4d423a20ca7d1da5e83e3700f551c321aa1aad16))
* **tex:** complete labels, citations, index terms and own macros ([f40c636](https://github.com/bataak/spellchecker/commit/f40c6367a15672f1b7d0a3535756d7c15df5bcfa))
* **tex:** continue a LaTeX list with Alt+Enter ([49bf099](https://github.com/bataak/spellchecker/commit/49bf0997f505d0abe5fb38ea4b43ea12a688ac3c))
* **tex:** draw toolbar and palette symbols with LaTeX ([67e895b](https://github.com/bataak/spellchecker/commit/67e895bd3b66a6be1035a6d7b3b53f34d4c3f145))
* **tex:** expand the LaTeX toolbar into direct buttons and smaller menus ([d14437e](https://github.com/bataak/spellchecker/commit/d14437e5da9d81c8b8148bfb975aa15bbab0bb40))
* **tex:** restore the plain section sign on the structure button ([09bca6d](https://github.com/bataak/spellchecker/commit/09bca6d7b403b57473036a60e47b1a4a8a7c436f))
* **tex:** show a plain LaTeX x on the inline math button ([94da207](https://github.com/bataak/spellchecker/commit/94da207941d013e3c8a29dd9899522872c809cdc))
* **tex:** show lowercase and uppercase Greek letters on one tab ([87ee41a](https://github.com/bataak/spellchecker/commit/87ee41a306e60e9575a2156fe834931c9e385afe))
* **ui:** hint at hidden toolbar buttons and even out LaTeX icon heights ([9daa899](https://github.com/bataak/spellchecker/commit/9daa899f3619d1e178e333624f67d5b579ca457a))
* **url:** Ctrl+Shift+C copies the slot link; tooltip lists both copies ([d365bb6](https://github.com/bataak/spellchecker/commit/d365bb622b3faed0c060cb4966184a09daee6a21))
* **url:** don't auto-compile LaTeX opened from a link until Compile is pressed ([43d0146](https://github.com/bataak/spellchecker/commit/43d014690c75eda1a7aabe5e4efb22a57a0ee2f0))
* **url:** hide slot hashes and tell letter examples apart ([581bf42](https://github.com/bataak/spellchecker/commit/581bf429048d2c984074e175abe3a932df640039))
* **url:** mention Shift in the copy button tooltip ([4132dad](https://github.com/bataak/spellchecker/commit/4132dad14d96426ed2984438fcf3bcacb3d8ae42))
* **url:** open slots, text links and GitHub/GitLab files from the URL ([c29bcfd](https://github.com/bataak/spellchecker/commit/c29bcfd0642255dd26eac1dea8fdc90c29cb1762))


### Bug Fixes

* **build:** write packed dictionaries into the configured outDir ([a2bce57](https://github.com/bataak/spellchecker/commit/a2bce574f2941445791a61a4f6e53c965a91a0b5))
* **collab-worker:** greet joiners without waiting for TURN and refund quota on failed fetches ([2ade801](https://github.com/bataak/spellchecker/commit/2ade8015f2e6cd125488e2d6efe2e7a69667939b))
* **collab:** address ending notices from the partner's side ([b88a18a](https://github.com/bataak/spellchecker/commit/b88a18ac6ee8fc373e013ec1f554877ad986b58f))
* **collab:** clear link timers and ignore signal events after stop ([5da6f1b](https://github.com/bataak/spellchecker/commit/5da6f1ba091f6d6a57b984055dff841d4cfeb4e6))
* **collab:** clear the pending upload timer on direct runs and warn before snapshots reach the limit ([f9034c5](https://github.com/bataak/spellchecker/commit/f9034c5c1c8e51cc43d524b42f347d9890567833))
* **collab:** close an emptied or floating talk window and reword the comment hints ([b0bc779](https://github.com/bataak/spellchecker/commit/b0bc779d04b2db1e4d7da86669c61ca2cc07063a))
* **collab:** close the gaps found in review of the comments work ([3a5bd21](https://github.com/bataak/spellchecker/commit/3a5bd21776db7e38528744636e6ba0636d51b6aa))
* **collab:** color each collaborator's dot in the member list with their room color ([e64fd7c](https://github.com/bataak/spellchecker/commit/e64fd7c5360062418672139b7c151684f4169ed3))
* **collab:** drop stored data when forgetting a room whose session never started ([cdbb570](https://github.com/bataak/spellchecker/commit/cdbb5703a85996e1df43cf8dd7a5f17ea4daad17))
* **collab:** float the talk window over the editor when its column does not fit ([ca3c8cd](https://github.com/bataak/spellchecker/commit/ca3c8cde857071af1518b7346903ad575805a28d))
* **collab:** focus the comment box as soon as the window opens and make the Шүүмж button stand out ([cbf4111](https://github.com/bataak/spellchecker/commit/cbf4111960778c51c896be8f899dda383856a7df))
* **collab:** ignore document updates after a session stops ([2d802a4](https://github.com/bataak/spellchecker/commit/2d802a43c50d86ffa8b0b39d998789fccbfd79a3))
* **collab:** issue one-hour TURN credentials so a deleted key stops relaying sooner ([af52f34](https://github.com/bataak/spellchecker/commit/af52f344fa166c328989136079f60a0cb4403744))
* **collab:** keep asking for fresh TURN credentials until the worker answers ([99d0428](https://github.com/bataak/spellchecker/commit/99d0428300b83750c858a81161b2fc142893cc38))
* **collab:** keep chat in its own collected doc and reject forged or oversized messages ([9d80785](https://github.com/bataak/spellchecker/commit/9d8078538b47a5ae979584710c50b223cdfd498a))
* **collab:** keep edits made during a snapshot upload for the next upload ([c2fde52](https://github.com/bataak/spellchecker/commit/c2fde524b128842629d53240e17af1ffb220dbc3))
* **collab:** keep the empty-text placeholder over the editor while the talk window is open ([b1deab1](https://github.com/bataak/spellchecker/commit/b1deab1f43771b7ea2e407dba81330b3c426e978))
* **collab:** re-show grown accepted changes, split changes by author, tolerate new chat fields ([aa5cc7f](https://github.com/bataak/spellchecker/commit/aa5cc7fb69799da9adf77f562eb0e259161cc0ca))
* **collab:** refuse foreign peer ids, check room capacity before spending an invite, prune short links with invites ([8a014f3](https://github.com/bataak/spellchecker/commit/8a014f382c82300160f93c59ae8f2e76ad5cee39))
* **collab:** reject hidden and bidi characters in invite names and peer project paths ([c50bc4e](https://github.com/bataak/spellchecker/commit/c50bc4eac6b76268bf3b0750272d0a2e0bd7b46a))
* **collab:** resume a project join after reload ([b7e1ec4](https://github.com/bataak/spellchecker/commit/b7e1ec4cb9d02b40acbf1faebd0d61d7186d5e49))
* **collab:** retry a failed shared project open and remember each pending join ([cbf129b](https://github.com/bataak/spellchecker/commit/cbf129bf8fc46bccad2ab1e811f77299f2cd03ea))
* **collab:** reword the collab button tooltip ([3864a5c](https://github.com/bataak/spellchecker/commit/3864a5ca113748507fa5d66f2bc7fbc1ec71db8f))
* **collab:** reword the collab button tooltip ([e1acc89](https://github.com/bataak/spellchecker/commit/e1acc89304252fe13770a3a5288d3a958aa02250))
* **collab:** say the copy was deleted in the purge notice ([a27b0b2](https://github.com/bataak/spellchecker/commit/a27b0b2f4d4c19f21aaac6cfe8ff2813ac930a25))
* **collab:** seed shared projects at once and keep cursors attached across remote project edits ([cb31c44](https://github.com/bataak/spellchecker/commit/cb31c44954691eacb66af6b3a99d7b8710a327a7))
* **collab:** settle pending image requests when a session closes ([e996205](https://github.com/bataak/spellchecker/commit/e996205dd4f39287db02866f8f685e77bc24bdf6))
* **collab:** show the collab button from the first paint ([2c4ef66](https://github.com/bataak/spellchecker/commit/2c4ef6673d7c850745eac709709081eb7f35397f))
* **collab:** show the discuss badge inline, rename the trigger and reword the purge notice ([6e4a47d](https://github.com/bataak/spellchecker/commit/6e4a47d9565d5f71bc654e8aad808c233587a009))
* **collab:** show the offline message once when the member list fails to load ([d5a2c78](https://github.com/bataak/spellchecker/commit/d5a2c78929fd126f6eb001ddbbc5a7baf97f231a))
* **collab:** stop a partner's selection from growing when others type at its edges ([79c967d](https://github.com/bataak/spellchecker/commit/79c967d438ce5b574a65a6558a9959d33016f57f))
* **collab:** stop rewriting unsafe local dirs and main into the project doc ([69a31b9](https://github.com/bataak/spellchecker/commit/69a31b939631e8abe223e236484c042d5af28559))
* **collab:** strip control, bidi and invisible characters from chat and reveal them in changes ([f8db3d9](https://github.com/bataak/spellchecker/commit/f8db3d991f217cd1b136cb54842cb9060ca629f4))
* **git:** treat files named constructor or __proto__ as ordinary project paths ([b950144](https://github.com/bataak/spellchecker/commit/b950144ef507a1a1f651af8d30fe4eccdcbd5c9c))
* **idb:** reject a failed transaction with its real error ([34b9e78](https://github.com/bataak/spellchecker/commit/34b9e78791a3f0f137d83f04628184da1c4ca0fc))
* keep the caret after a commented last word and stop downloading the spelling dictionary twice ([806870a](https://github.com/bataak/spellchecker/commit/806870a8f8c90dce0b2747ec7c1b811e727a648d))
* **layout:** keep the editor layout steady across a reload ([edb5bd6](https://github.com/bataak/spellchecker/commit/edb5bd613bf40e1fbcd555df348249a3dc0e809d))
* **mdbar:** keep the space where a long file name is split in the title ([11aef15](https://github.com/bataak/spellchecker/commit/11aef157787ad7904f30de7ac63588b4c814ef44))
* **project:** Clear closes the open project instead of leaving an empty project slot ([25d9b0e](https://github.com/bataak/spellchecker/commit/25d9b0e02cd64f9a4b4610b5a2ed3d42fa8df982))
* **spell:** reload the ignore list from other tabs even without listeners ([66afae3](https://github.com/bataak/spellchecker/commit/66afae3e76a3b5788e72183ece9dc5a621d60bb1))
* **status:** keep the space where a long file name is split ([7143063](https://github.com/bataak/spellchecker/commit/71430634d980459e3a7397582f2d6fce1ff30a07))
* **tex:** balance toolbar icon sizes by eye instead of equal ink height ([105beb6](https://github.com/bataak/spellchecker/commit/105beb6d72d9a4c53e645d31cc9d4abb6d8d94ef))
* **tex:** complete \item with a trailing space ([d2e353b](https://github.com/bataak/spellchecker/commit/d2e353b772ac9df702a475bd25a9332beca78df9))
* **tex:** enlarge the square root and integral buttons ([bd35a74](https://github.com/bataak/spellchecker/commit/bd35a74ccfacfeb1470a3db062fe6ec7aa32a844))
* **tex:** ignore list markers inside comments when continuing a list ([c7a8904](https://github.com/bataak/spellchecker/commit/c7a8904ff9429983b042e640dd9c180de608196b))
* **tex:** keep # characters when wrapping a selection in an environment ([f89aea7](https://github.com/bataak/spellchecker/commit/f89aea7bb131f7eebc695903a61b815949f9fcdf))
* **tex:** match the font button to bold and enlarge the inline x ([8ebf37a](https://github.com/bataak/spellchecker/commit/8ebf37abcd005b4f5e38698fafc2161e15b6ad29))
* **tex:** print the index for fragments and included preambles ([76e988d](https://github.com/bataak/spellchecker/commit/76e988d239e65676e2838190eb3c6948f36ab4a8))
* **tex:** restore the original size of the section sign ([1982773](https://github.com/bataak/spellchecker/commit/1982773bca2af37d05a35b6b7b47c6184e700310))
* **tex:** shrink the letter buttons and the quote icon ([e2e8c34](https://github.com/bataak/spellchecker/commit/e2e8c34bfc6c25c3a6fe0eb153d6ab8cc10c74e0))
* **tex:** start completed list environments with an \item ([0fb28e5](https://github.com/bataak/spellchecker/commit/0fb28e5bfd4487d611d5f1e4b080a223c10b53b3))
* **toolbar:** draw the focus ring inside toolbar buttons so the scroll box does not clip its top ([702e140](https://github.com/bataak/spellchecker/commit/702e1401d84a8132fad19ae3d8201a4eef6a474d))
* **toolbar:** hide the end arrow when only the bar padding is left to scroll ([1f831a4](https://github.com/bataak/spellchecker/commit/1f831a4259e8dba382c6bada040b44000b2f2b47))
* **toolbar:** stop the end snap from pulling the bar back off its last position ([77901dd](https://github.com/bataak/spellchecker/commit/77901dd12c015da3b06ca0d4816949bc8cfd17c1))
* **ui:** draw list numbers as paths and match both list icons ([b447daf](https://github.com/bataak/spellchecker/commit/b447dafa8964108cbd8666daff885dc00d4c6193))
* **url:** copy before compressing, try slash branch splits, show readable URLs in the confirm ([199b300](https://github.com/bataak/spellchecker/commit/199b30095793e282cc22b043c4e519826c478446))


### Performance Improvements

* **collab:** load Yjs only when a collab session needs it ([81a5d19](https://github.com/bataak/spellchecker/commit/81a5d195f32ebaf13b73cecdb2cdd7aeb58f6796))
* **collab:** reuse unchanged project texts and read only image refs on remote edits ([e9730fb](https://github.com/bataak/spellchecker/commit/e9730fbcbc7ab60e6877acc5e0f5056adc07881b))
* **collab:** save only new updates locally and compact with the upload snapshot ([d120496](https://github.com/bataak/spellchecker/commit/d120496319654823873d2143b66ff15addb06440))

## [1.117.0](https://github.com/bataak/spellchecker/compare/v1.116.2...v1.117.0) (2026-10-24)


### Features

* **collab:** keep or wipe a removed collaborator's copy and drop its undo trail ([1a1f921](https://github.com/bataak/spellchecker/commit/1a1f921e64a26ae58ad7fdfa70795bf878a2d6f7))
* **collab:** let the owner end sharing and keep or wipe collaborators' copies ([52dc405](https://github.com/bataak/spellchecker/commit/52dc4057e34ec75b8092d93d8ea3c6ac9f99e7b3))
* **collab:** list several invites with inline copy buttons ([6223e0e](https://github.com/bataak/spellchecker/commit/6223e0e1aa5e7979ad60aa98bbe25ac866891bf8))
* **collab:** more default animal names ([2cd000f](https://github.com/bataak/spellchecker/commit/2cd000f8abb995574ccebebf7b93bd86ea307aee))
* **collab:** real-time co-editing of a text over WebRTC with encrypted links ([57f0f10](https://github.com/bataak/spellchecker/commit/57f0f10744a561f7b5e2f9f82fbd8b5f894f5b9c))
* **collab:** refresh the collaborator list live while the dialog is open ([cb18fb9](https://github.com/bataak/spellchecker/commit/cb18fb9007bd701ae643758fe21e79eadf67d9e9))
* **collab:** rename the button to Хамтрах and skip the copy question when alone ([704375e](https://github.com/bataak/spellchecker/commit/704375e57328ff2b5b876e1a1c66f408b962b4bd))
* **collab:** show collaborators' cursors and selections ([9f26826](https://github.com/bataak/spellchecker/commit/9f2682624a3d4af6b45b8ee4c7ab9c73c7ace8a8))
* **collab:** single-use per-person invites with owner-managed members ([88d30b9](https://github.com/bataak/spellchecker/commit/88d30b9417b9276bb993588757640c5eb3bcebcb))


### Bug Fixes

* **collab:** clarify invite privacy note ([655bb59](https://github.com/bataak/spellchecker/commit/655bb598a2e8f26977cfe61eb09b7aea9429748b))
* **collab:** harden snapshots, room limits and shared clears ([5629786](https://github.com/bataak/spellchecker/commit/5629786147297b761fff7e75df7f7870bd6bd1e0))
* **collab:** keep a session awake when activity returns during the sleep upload ([db55428](https://github.com/bataak/spellchecker/commit/db55428ad2f32d46969f69b04613af252a7c7d1c))
* **collab:** let a fresh invite readmit a removed collaborator ([fc1d4b0](https://github.com/bataak/spellchecker/commit/fc1d4b0994b5bb6834e4b450726cbf787f3f2c08))
* **collab:** list only collaborators, not the owner ([9380553](https://github.com/bataak/spellchecker/commit/93805538cd25e487ab3feeccaea63f3845efe2f3))
* **collab:** mention the shared slot in the invite hint ([dd773eb](https://github.com/bataak/spellchecker/commit/dd773eb02d6b7fce2cf0dbbe2e3a967b55545c10))
* **collab:** reword the end-sharing question ([7b44851](https://github.com/bataak/spellchecker/commit/7b44851dcb83631c9d06324cb12f58203caaefd4))
* **collab:** reword the invitee hint ([92c9e00](https://github.com/bataak/spellchecker/commit/92c9e001e6cbf1886a7b53c63a62af2a3ca77254))
* **collab:** reword the invitee stop confirmation ([928107a](https://github.com/bataak/spellchecker/commit/928107a0b02bd0f52524626bb250768c70ce1d75))
* **collab:** reword the owner invite hint ([4fdfa78](https://github.com/bataak/spellchecker/commit/4fdfa784b9ca2571d6f18957c10659c0cd244711))
* **collab:** show the stop button after a failed first invite and reword the solo stop confirmation ([753c269](https://github.com/bataak/spellchecker/commit/753c269e5a9aea5cd1bf21d772134c8fed9583f3))
* **collab:** singular collaborator title and roomier removal choice ([874a9a0](https://github.com/bataak/spellchecker/commit/874a9a05ce0311dd1a7b29edda5bed0ff2db54e0))
* **collab:** spell the invite hint as бүрд ([552e79a](https://github.com/bataak/spellchecker/commit/552e79a154b0dae7d5615178161d48dfd9251c3a))
* **collab:** spell дамжихдаа in the invitee hint ([98c4bb5](https://github.com/bataak/spellchecker/commit/98c4bb52c614e20cc3eb23611e473c53a26f1956))
* **collab:** wait for reconnection before owner commands and refresh the list after waking ([720f2a8](https://github.com/bataak/spellchecker/commit/720f2a8ebe1f49e8f59c5de67b524da27cee69e3))
* **mdbar:** show full document title on phones ([be2450c](https://github.com/bataak/spellchecker/commit/be2450c52ad269076c6e8be0850511b91d323be3))


### Performance Improvements

* **collab:** create the room on the first invite instead of on opening the dialog ([bf4bd9f](https://github.com/bataak/spellchecker/commit/bf4bd9f03e8f2273bdbb59f95b6b4e4e002c1290))
* **collab:** skip server snapshots until the room is shared ([b87c9dd](https://github.com/bataak/spellchecker/commit/b87c9dd2aa82493cce8c97c2d5b2d05ff790a776))
* **collab:** sleep idle sessions after 30 minutes ([7562eb7](https://github.com/bataak/spellchecker/commit/7562eb757ad8e280a0cdb80a6a7c3abb87a4d4aa))
* **collab:** sleep idle sessions, refresh room lifetime at most daily, suggest home screen on iOS ([6ff71c7](https://github.com/bataak/spellchecker/commit/6ff71c78885264a3e8547f49bcfde555caad18e0))

## [1.116.2](https://github.com/bataak/spellchecker/compare/v1.116.1...v1.116.2) (2026-10-23)


### Bug Fixes

* **pwa:** recover from a stale precached index.html whose entry chunk is gone ([52c81db](https://github.com/bataak/spellchecker/commit/52c81db29840d8c5301bb9eacf0ff25b5b3a302f))
* **theme:** brighter translucent dark-mode selection so Safari does not render it black ([1d70dbf](https://github.com/bataak/spellchecker/commit/1d70dbf2f90ff89067d12eb55dc026bbd8a0cc4d))

## [1.116.1](https://github.com/bataak/spellchecker/compare/v1.116.0...v1.116.1) (2026-10-21)


### Bug Fixes

* **export:** do not open the export dialog when the editor is empty ([3946242](https://github.com/bataak/spellchecker/commit/3946242bedca4bc7f32c1e6723fa454b06fc6bba))

## [1.116.0](https://github.com/bataak/spellchecker/compare/v1.115.0...v1.116.0) (2026-10-21)


### Features

* **toolbar:** «Файл нээх» opens the menu directly ([71dc822](https://github.com/bataak/spellchecker/commit/71dc822cf8ff422e3192644b4cf73c0f9d10952c))
* **toolbar:** merge «Файл нээх» and «LaTeX төсөл» into one split button ([920d1af](https://github.com/bataak/spellchecker/commit/920d1af4d4e4302bb097c393ae58f0567ff2949b))


### Bug Fixes

* **check:** check words inside escaped backticks ([7b4f2b9](https://github.com/bataak/spellchecker/commit/7b4f2b97abcc61a6fad8bab97fb98c4efccad3cb)), closes [#288](https://github.com/bataak/spellchecker/issues/288)
* **check:** let inline code continue across lines of one block quote ([f78c714](https://github.com/bataak/spellchecker/commit/f78c714298d37e9f102dfa864f8e5ebda563ebcb))
* **check:** let Markdown inline code span lines like the preview does ([96cce8a](https://github.com/bataak/spellchecker/commit/96cce8aa6bff49a9fb18fc9343f776532081eb96))
* **check:** recognise bare domains on .shop, .store and other common TLDs ([fa36d7d](https://github.com/bataak/spellchecker/commit/fa36d7da02662cc545b036122bdc95d2a558290b)), closes [#291](https://github.com/bataak/spellchecker/issues/291)
* **markdown:** only a bare fence closes a code block ([83c6e5f](https://github.com/bataak/spellchecker/commit/83c6e5f4b5b7e479a904d8590b7c13b0a27e0253)), closes [#289](https://github.com/bataak/spellchecker/issues/289)
* **preview:** draw the Markdown sync mark as a small margin arrow ([feb6bdd](https://github.com/bataak/spellchecker/commit/feb6bdd643f996536ee7a1db25d5e0d65d1ee493)), closes [#290](https://github.com/bataak/spellchecker/issues/290)
* **preview:** keep backslashes literal inside inline code ([66c221e](https://github.com/bataak/spellchecker/commit/66c221eca366ab1dbe24f9aa49347f862ef51499)), closes [#293](https://github.com/bataak/spellchecker/issues/293)
* **preview:** keep markdown headings sized # &gt; ## &gt; ### ([2f165ad](https://github.com/bataak/spellchecker/commit/2f165ad7925461cc7ab8418710958c7bb47646f5)), closes [#292](https://github.com/bataak/spellchecker/issues/292)
* **text:** correct Mongolian spelling to match the mn_MN dictionary ([80ec306](https://github.com/bataak/spellchecker/commit/80ec3062c991e357e5df78b99223a3901c6443f4))
* **text:** label remote images «Гаднын зураг» ([481cbca](https://github.com/bataak/spellchecker/commit/481cbca3da2986710baa65782b49fcdbb7e47f41))
* **text:** write апп as ап and табад as табт ([628b49b](https://github.com/bataak/spellchecker/commit/628b49b5ce2f5123d9e48945ef3507dfc0a9fbb5))
* **toolbar:** make the «Файл нээх» menu close, refocus and expand predictably ([480c879](https://github.com/bataak/spellchecker/commit/480c879c1e7ac6c8e14a0498252e7b34ec166353))


### Performance Improvements

* **build:** drop dynamic imports of modules already in the main chunk ([e7c5114](https://github.com/bataak/spellchecker/commit/e7c511472529dd158a11c7461168babd4ce3ff11))
* **build:** load fflate only when an archive, zip or gzip file is handled ([71702a5](https://github.com/bataak/spellchecker/commit/71702a56c49ea26aa71d7452851be3a790309753))

## [1.115.0](https://github.com/bataak/spellchecker/compare/v1.114.0...v1.115.0) (2026-10-20)


### Features

* **project:** add a «LaTeX төсөл» button at the right end of the bottom bar that opens a folder, zip or git repo without a .tex file open ([5777334](https://github.com/bataak/spellchecker/commit/577733483433b9c7fb6fed4b54c3f7000f5959a6), [1ca1c6b](https://github.com/bataak/spellchecker/commit/1ca1c6b39ad898ef0f42c83638cb29f608ebd18b), [2acf4e3](https://github.com/bataak/spellchecker/commit/2acf4e373ae6cad4e5e9873025babc339e486451), [1430f8e](https://github.com/bataak/spellchecker/commit/1430f8ed3a6c332d965ac59c7878a71ddeabe937))
* **project:** ask which folder to open when a repo holds several LaTeX projects ([21100f5](https://github.com/bataak/spellchecker/commit/21100f5ab2f408b66875c2a3e3de4e34280b4df9))
* **project:** fold sign-in into the confirm button, which reads «Нэвтрэх» until a token is at hand ([306ef20](https://github.com/bataak/spellchecker/commit/306ef201acdb6db583c851005c31cbe18e9159e6), [3d5ecaa](https://github.com/bataak/spellchecker/commit/3d5ecaa802354c8713f4b6dc426fa9158f00260c))
* **project:** hide the git dialog while the folder picker is open ([08667e4](https://github.com/bataak/spellchecker/commit/08667e475098901a7ecb6f4a3ac80696ea87e357))
* **project:** keep the git dialog open while the repo loads and show load errors inside it ([578871b](https://github.com/bataak/spellchecker/commit/578871b85a0f461d924c0e0e9c8f1a8c18e0c01c))
* **project:** label the git button «Git repo нээх» ([dcb7e03](https://github.com/bataak/spellchecker/commit/dcb7e03eda8b8f0f20869b04acac50caa89dbcac))
* **project:** merge files changed on both sides line by line and let the user resolve clashing lines in a dialog ([7c777ac](https://github.com/bataak/spellchecker/commit/7c777ace77eae72b567dc2aa3395fc9761b0cbae))
* **project:** fold branch and folder away in the git dialog and ask for a token only when sign-in is unavailable ([6007954](https://github.com/bataak/spellchecker/commit/600795406bde144acb5f05521675b56e9ab1b9a5))
* **project:** open a LaTeX project from GitHub and commit changes back with Ctrl+S ([c4cc7dc](https://github.com/bataak/spellchecker/commit/c4cc7dc165525cd1f0a5fbcf66861b51d3e7ac62))
* **project:** open projects from GitLab through a shared git host interface ([71a4107](https://github.com/bataak/spellchecker/commit/71a4107b6f5e480078f23b3c18dfc1aaafe1a8ea))
* **project:** show one repo placeholder, the server address followed by нэр/төсөл ([65e4b94](https://github.com/bataak/spellchecker/commit/65e4b94d436bd89e8373cb3f1ab802a2c6883deb))
* **project:** show only the chosen folder of a multi-project repo and fold the rest into «…» rows ([27f7d8d](https://github.com/bataak/spellchecker/commit/27f7d8d79b50bff04e9323b2ab8b6eb94be11b43))
* **project:** sign in to GitHub with a device code and to GitLab with PKCE instead of pasting tokens ([1d32ec3](https://github.com/bataak/spellchecker/commit/1d32ec3543a9bfd1ec22136bcfaff69fef17b642))
* **project:** title the git dialog «Git repo төсөл» ([146fbe2](https://github.com/bataak/spellchecker/commit/146fbe2eba6e38780ef9d0075d4854aa6fbc8465))


### Bug Fixes

* **preview:** sync from the PDF on a touch double tap, since iOS sends no dblclick ([af1e93c](https://github.com/bataak/spellchecker/commit/af1e93cd4e1867b9df919f3c934219f0486fa4a3))
* **project:** forget a rejected saved token so the dialog offers sign-in again ([94f4f54](https://github.com/bataak/spellchecker/commit/94f4f54d7f3637ba96418755f99072b3dc1dc0f2))
* **project:** keep edits typed during a commit unsaved, survive a failed commit after pulling, refuse a second commit while one runs and name the right host in the commit dialog ([6b8f044](https://github.com/bataak/spellchecker/commit/6b8f044b43cd3beb8041caee022872bf9c728ec9))
* **project:** keep waiting for GitLab sign-in after gitlab.com's COOP header cuts the popup off, and say what is happening ([0d47e77](https://github.com/bataak/spellchecker/commit/0d47e77c8ec88802a797bdc36eb5cc89092df1ca))
* **project:** leave the project panel open after a project opens on narrow screens ([df0071a](https://github.com/bataak/spellchecker/commit/df0071ab2f76525005187f9939188bb12c18824a))
* **project:** let «Болих» stop a repo that is still loading and show how many files are read ([9d1e586](https://github.com/bataak/spellchecker/commit/9d1e5869c13cde891375c2d3f8a2f64eca5aabe1))
* **project:** open repos only from github.com and gitlab.com so a token never reaches another host ([de2c51a](https://github.com/bataak/spellchecker/commit/de2c51aa5b363d2c045392f3bd53f9fdf34aed47))
* **project:** rebase edits typed during a pull instead of losing them, patch the editor in place without stealing focus or moving the caret, and notify once per pull ([8da4b07](https://github.com/bataak/spellchecker/commit/8da4b07b6d06fde8a1a19659336a0ac995c8346b))
* **project:** refresh after a pull with nothing to commit, merge files edited mid-pull, keep tokens on transient or unrelated failures, refuse stale hosts, require GitLab last-commit ids, skip identical changes, treat a cancelled merge as cancel and stop double sync on Android ([65a2e7a](https://github.com/bataak/spellchecker/commit/65a2e7a428d7feb8078f509bbe5f99d80f67c9d4))
* **project:** reword the merge dialog «Зөрчлийг шийдвэрлэх», «Минийх», «Хэсэг бүрд» ([89248e9](https://github.com/bataak/spellchecker/commit/89248e93a73403cffb29871b00314d9e5cc08f5c))
* **project:** send each GitLab file's last commit with the commit so a push in between is refused instead of overwritten ([ee86c71](https://github.com/bataak/spellchecker/commit/ee86c7160da5ad28bb8a9936273a75e3632395cc))
* **project:** show merged text in the editor after a pull and keep missing-image notes on the shown PDF; tidy timer, panel and sync APIs ([373e600](https://github.com/bataak/spellchecker/commit/373e60003f51c558f601c56f84bbeda74a62502d))
* **project:** spell «хөтчид» in the token note ([cb46f73](https://github.com/bataak/spellchecker/commit/cb46f734803f17b1280aaf0a44b58f935fcfde8e))
* **project:** stop GitHub device sign-in for good once it is cancelled ([96ce9fb](https://github.com/bataak/spellchecker/commit/96ce9fb00623f699d1f230ba997ed14818e32869))
* **project:** stop loading a repo once its downloaded files pass 200 MB, since GitLab does not report sizes ([1f5f219](https://github.com/bataak/spellchecker/commit/1f5f219a0e0b2d4aa0a55751b3dd2694632d86f5))
* **tex:** map every T1 EC font to its cm-super Type1 file so sans serif and small sizes compile ([336e279](https://github.com/bataak/spellchecker/commit/336e2799fd59d70a59b5a561a6ce2f01acfa9cb9))
* **ui:** keep the title clear of the iOS status bar blur by adding room below the safe area ([5d6e99a](https://github.com/bataak/spellchecker/commit/5d6e99ae2695b2f33c6af83fccebc56a659333a8))
* **ui:** snap the phone toolbar's end to «LaTeX төсөл» so it is not hidden past the edge ([3867523](https://github.com/bataak/spellchecker/commit/3867523b565d50ba656162f64a45c04702125140))

## [1.114.0](https://github.com/bataak/spellchecker/compare/v1.113.0...v1.114.0) (2026-10-20)


### Features

* **editor:** select whole lines with Ctrl+Shift+. downward and Ctrl+Shift+, upward ([d9d459e](https://github.com/bataak/spellchecker/commit/d9d459e3dc661f083b0c37342f6f6662a2f427b7))
* **editor:** stop wrapping while the caret is in a markdown table on phones ([e5891b8](https://github.com/bataak/spellchecker/commit/e5891b8961082e005dd915c87733d1f598bb6e5a))
* **export:** list missing images in the export dialog and let users pick them ([fee6c7c](https://github.com/bataak/spellchecker/commit/fee6c7cc891aa9a83827ecd713b446f0eaec1f70))
* **export:** offer speaker notes on a second screen for Beamer PDF and LaTeX ([1cc7fa8](https://github.com/bataak/spellchecker/commit/1cc7fa881e8192d69da77efac9a43aebf5097f7c))
* **files:** share one download helper and hint Firefox users where files go ([a3edbc8](https://github.com/bataak/spellchecker/commit/a3edbc8e511ace6907266409cd2a1ac68cf4925f))
* **latex:** lay out letters like DOCX with a centred title and MNS 5140 margins ([69997d9](https://github.com/bataak/spellchecker/commit/69997d9942d1b06cf2ee067479ac95ebbc126cc2))
* **layout:** narrow the preview down to 60 characters when the full-width preview does not fit beside the editor ([1f0da3a](https://github.com/bataak/spellchecker/commit/1f0da3a7320b8bd75286b8058c2df08c0338ea1c))
* **pptx:** export speaker notes as notes slides ([64243a2](https://github.com/bataak/spellchecker/commit/64243a2b3e7253b5faddc25a01cbb8e6c3770f41))
* **preview:** compile LaTeX and sync the caret arrow two seconds after typing stops ([862598d](https://github.com/bataak/spellchecker/commit/862598d26272fea4102a8f3b18f093e8993ba6a2))
* **preview:** draw a recompiled PDF behind the shown one and swap without flashing ([5763139](https://github.com/bataak/spellchecker/commit/57631393735ecc2a954b7e54c4ad2d4a6fe115e6))
* **preview:** point at the synced PDF line with a small arrow in the text margin ([440bf0a](https://github.com/bataak/spellchecker/commit/440bf0a83f099473f9acb70d1ae27bc89fb0f7e4))
* **preview:** switch LaTeX compiling between auto and manual from the Compile button ([1479e7b](https://github.com/bataak/spellchecker/commit/1479e7be949ac0aa8d73190903670d376dabc7e5))
* **project:** warn when a file with unsaved edits changes on disk ([8e084d3](https://github.com/bataak/spellchecker/commit/8e084d3c1e3c56354cee7ceb390d23500fd868ab))
* **slides:** place images from mixed paragraphs below their text ([6eb1b40](https://github.com/bataak/spellchecker/commit/6eb1b40791416b27393d60beeced2c5cba077996))
* **tex:** align table and equation columns when tidying LaTeX ([18b6e8d](https://github.com/bataak/spellchecker/commit/18b6e8d4a9d395c2120e29d0b1051555f8b42a3a))
* **tex:** convert ьь and вв to « and » as soon as they are typed ([61e7f5a](https://github.com/bataak/spellchecker/commit/61e7f5a2596c30561ffa6c43c4590eed75a68d85))
* **tex:** offer to tidy indentation, trailing spaces and blank lines in LaTeX documents ([926ac13](https://github.com/bataak/spellchecker/commit/926ac139608a0c34b8b171ea2b641f278938e4b1))
* **tex:** turn вв into » only when a space or punctuation follows ([e75489c](https://github.com/bataak/spellchecker/commit/e75489c1b918aba3001f1c8c95d8367eceec011c))
* **tex:** turn ЬЬ and ВВ into « and » while typing LaTeX, with Backspace to undo ([9ac4f4c](https://github.com/bataak/spellchecker/commit/9ac4f4c84491d3b8c2d4baadf74be14a42fba4a7))
* **undo:** drop stored histories of closed files, removed project files and old entries ([c90e25f](https://github.com/bataak/spellchecker/commit/c90e25f62d02214fe1377f0ce0a35d2b318a8cac))


### Bug Fixes

* **editor:** keep the view in place after formatting when Firefox scrolls to the caret late ([9fb3923](https://github.com/bataak/spellchecker/commit/9fb3923955367b7a138c0b6e49571c5ef9b35a52))
* escape file names and words in status messages and drop unsafe export links ([4ee0721](https://github.com/bataak/spellchecker/commit/4ee0721f9b8111d6218bfb08d5e12ac55d9ca700))
* **files:** skip the Firefox save hint on Android, where those settings do not exist ([621e502](https://github.com/bataak/spellchecker/commit/621e50226cf7859fabb8d6e30013329e2dc56ed4))
* keep LaTeX tidy fast on equation-heavy documents and polish the PDF swap ([b8fa078](https://github.com/bataak/spellchecker/commit/b8fa07868fd796352753c654686f057ae632aee8))
* **layout:** size the project panel check with the preview width actually shown ([a1618ba](https://github.com/bataak/spellchecker/commit/a1618ba8c394e262eae4c1ad0eee257fdf388d62))
* **markdown:** stop the block parser from looping on quote lines ending in U+2028 ([519b136](https://github.com/bataak/spellchecker/commit/519b136f4b53fa3dd5cb7250f5e3c9d086db44e2))
* **odt:** keep code block lines, indentation and blank lines ([42b2b35](https://github.com/bataak/spellchecker/commit/42b2b35b326263dea9b6f6db7f7820b258abf5cb))
* **preview:** call manual compiling гар горим ([2d883eb](https://github.com/bataak/spellchecker/commit/2d883eb232569a04ad5c082e4d9455c6a8c304d4))
* **preview:** forget an abandoned long press on the Compile button ([a038d35](https://github.com/bataak/spellchecker/commit/a038d35768b011f1ff706879b0cb0a1c31f45cd0))
* **preview:** keep the caret arrow syncing in manual compile mode ([dea7361](https://github.com/bataak/spellchecker/commit/dea73612b47a41cbda35760919f61dfbba96bab2))
* **preview:** keep the LaTeX PDF in place when formatting only tidies its source ([52c2e7e](https://github.com/bataak/spellchecker/commit/52c2e7e35c6236930ee5aa90d31f3e81995ffc96))
* **shortcuts:** keep key feedback when the click disables its button ([69931d4](https://github.com/bataak/spellchecker/commit/69931d4eac4ec3e8542548975d7926912d3b36a3))
* **tex:** keep a caret at the end of the file at the end after tidying ([adddc0f](https://github.com/bataak/spellchecker/commit/adddc0f38cb0b85950b8e748f2d6df24b2687573))
* **tex:** let Backspace undo a quote typed with the in-app Mongolian layout ([122a659](https://github.com/bataak/spellchecker/commit/122a659c007319a93d99a2cdb9d9c146084f6d7b))


### Performance Improvements

* **markdown:** find display math ends without rescanning unclosed openers ([def0b71](https://github.com/bataak/spellchecker/commit/def0b71f66b9964e28aae0a53a1ea417449aa8a8))
* **markdown:** skip link scanning when no link can close ([7d01c00](https://github.com/bataak/spellchecker/commit/7d01c007da249de9bf067e346e942bd8b35a5b92))

## [1.113.0](https://github.com/bataak/spellchecker/compare/v1.112.0...v1.113.0) (2026-10-19)


### Features

* **preview:** draw the on-screen part of a capped PDF page sharply ([6ba8dfd](https://github.com/bataak/spellchecker/commit/6ba8dfd2900d953bb013f37942a17ef2ff1fd2e6))
* **preview:** draw the visible part of a zoomed PDF page at full sharpness ([ffe0312](https://github.com/bataak/spellchecker/commit/ffe0312ec82e05eff8243445e9875390af22f0b1))
* **preview:** open the mobile preview at the text that was on screen ([d47dd90](https://github.com/bataak/spellchecker/commit/d47dd90bc73a0b8053f9d319d65deb1ec7f4e58a))
* **preview:** zoom the PDF preview up to 600% ([b259bdd](https://github.com/bataak/spellchecker/commit/b259bdd55a286845e8200b5509bc55e5041481fb))
* **preview:** zoom the PDF preview up to 900% ([10e2d5d](https://github.com/bataak/spellchecker/commit/10e2d5d1939adcf2ba4599a370232bb6063ca4bf))


### Bug Fixes

* **app:** subscribe dock to layout after measure exists ([fbbabaa](https://github.com/bataak/spellchecker/commit/fbbabaa379320fa9171648d9c2ee65103ffbce49))
* **csp:** render without inline styles ([53e8e30](https://github.com/bataak/spellchecker/commit/53e8e306fb77abb9923fe7de653ab625a3f8d4e4))
* **errorlog:** record each noted error once ([e031445](https://github.com/bataak/spellchecker/commit/e031445c9b303396fa035b93f4602ca8e0736870))
* **pane:** keep the preview toggle on the editor's edge beside the error panel ([0e8ca4d](https://github.com/bataak/spellchecker/commit/0e8ca4d33d155fdcbacec1a98f34979c13b1ba09))
* **preview:** count overlapping PDF renders before saving scroll ([0d7fa14](https://github.com/bataak/spellchecker/commit/0d7fa14faa18e9a45ec6b0c858268ae30713d351))
* **preview:** keep the horizontal PDF scroll across reloads ([3fdeec2](https://github.com/bataak/spellchecker/commit/3fdeec272ad6a1346d9ba7d5016bb3004aa09cbc))
* **preview:** keep the pinch preview centered like the final zoom ([83eb9e4](https://github.com/bataak/spellchecker/commit/83eb9e40f79545832e713fcedd69053b77f9ec48))
* **preview:** offer the pane toggle whenever the preview does not fit ([9cbba07](https://github.com/bataak/spellchecker/commit/9cbba07374a3e8c7fcfda0e98d9a74d503d964ec))
* **preview:** pinch to zoom the PDF preview on touch screens ([a8dd290](https://github.com/bataak/spellchecker/commit/a8dd290cda1f1f03602a7b15304a84c4bb436689))
* **preview:** preview pinch with a transform and redraw on-screen pages first ([d08e571](https://github.com/bataak/spellchecker/commit/d08e571012930f79fc8a81c4444591841496f5b6))
* **spell:** space every dot when splitting a chain of initials ([01927cd](https://github.com/bataak/spellchecker/commit/01927cd11fe2f2d5297adde69b7e14fd39b0fbad))
* **tabs:** reword the same-document warning ([d096246](https://github.com/bataak/spellchecker/commit/d0962463b1e9f90c5c70d012dfa77cad1009a41c))


### Performance Improvements

* **preview:** stop redrawing capped PDF pages on every zoom step ([65d44b7](https://github.com/bataak/spellchecker/commit/65d44b716621e493902abc82de3a3d5438ded4af))

## [1.112.0](https://github.com/bataak/spellchecker/compare/v1.111.0...v1.112.0) (2026-10-18)


### Features

* **cleanup:** fix Latin a, o, p, c, e, x, T, B inside Mongolian words ([0abb1ae](https://github.com/bataak/spellchecker/commit/0abb1ae3c1e4024852a4e159c00ab0f946843cef))


### Bug Fixes

* **check:** keep parentheses inside a URL from ending it ([df695a4](https://github.com/bataak/spellchecker/commit/df695a45c678a339587306e92c6a06daa9ed1cee)), closes [#277](https://github.com/bataak/spellchecker/issues/277)
* **check:** treat look-alike ё, ө, ү codes as the standard letters ([c173a17](https://github.com/bataak/spellchecker/commit/c173a176514ac5c12efcf1a7dbd75ae38abf3525))
* **cleanup:** replace Latin H and M inside Cyrillic words ([f9702e3](https://github.com/bataak/spellchecker/commit/f9702e3d7fc896bd21f8cfdd346120c84524e8d3))
* **cleanup:** show the fix buttons when a letter is replaced mid-text ([67db657](https://github.com/bataak/spellchecker/commit/67db6579ef1f4bc1618202ff11ef29bb65fe9f9a))
* **drafts:** keep saving drafts after IndexedDB fails to open or closes ([7eb219e](https://github.com/bataak/spellchecker/commit/7eb219ee48303b6895a5b179b376abcacb148925))
* **open:** tell large office and PDF files apart by their whole content ([abc2531](https://github.com/bataak/spellchecker/commit/abc25317408133467c3cede74bc4e37b0ad23180)), closes [#283](https://github.com/bataak/spellchecker/issues/283)
* **project:** ask before a dropped file replaces one with the same name ([ea8ba9d](https://github.com/bataak/spellchecker/commit/ea8ba9d9b61e7e25a886370ef18c972cf9c13824)), closes [#280](https://github.com/bataak/spellchecker/issues/280)
* **project:** download files added to a read-only folder on save ([dfc954d](https://github.com/bataak/spellchecker/commit/dfc954dd17866269fe7af65ebad169a6fe714b4a)), closes [#281](https://github.com/bataak/spellchecker/issues/281)
* **project:** download new files created in a read-only folder on save ([14f8a3d](https://github.com/bataak/spellchecker/commit/14f8a3d111c89533a654eb8754d1e979848c0aa6))
* **project:** keep hidden and build files when renaming a folder ([03197a4](https://github.com/bataak/spellchecker/commit/03197a445a1e3b9b6027824658476e8ca4fb2dc9)), closes [#279](https://github.com/bataak/spellchecker/issues/279)
* **project:** open a file renamed to an editable extension ([cc7932f](https://github.com/bataak/spellchecker/commit/cc7932f5f0a3306a6f9ebcb279d88a947cbead4c)), closes [#282](https://github.com/bataak/spellchecker/issues/282)
* **tabs:** ask before closing a long unsaved file from another tab ([e173f6c](https://github.com/bataak/spellchecker/commit/e173f6caa130a1f80a6d853a3ad1021fa555061e))

## [1.111.0](https://github.com/bataak/spellchecker/compare/v1.110.0...v1.111.0) (2026-10-18)


### Features

* **preview:** count repeated phrases to sync the LaTeX preview to the right occurrence ([c028703](https://github.com/bataak/spellchecker/commit/c02870328e48d10cfdebdce67c35e6fb24e891d4))
* **preview:** double-click the preview to jump the editor to that word ([3dfad81](https://github.com/bataak/spellchecker/commit/3dfad81b2ed3b5030c249109e64f80748c85eaa5))
* **tex:** auto-pair $ and $$ in LaTeX mode ([fe88abf](https://github.com/bataak/spellchecker/commit/fe88abf887f33d72dbbac9ed3f9de302a16e864e))
* **tex:** jump between completion argument slots with Tab ([6a0c286](https://github.com/bataak/spellchecker/commit/6a0c286ae287a2b54d937ff92692d30690698525))
* **tex:** split empty display math on Enter and auto-pair \[ ([139eb9f](https://github.com/bataak/spellchecker/commit/139eb9f9ec69d0d987de437542e6ded531cab9b3))


### Bug Fixes

* **update:** don't reload on boot once the user starts typing ([f4ff33e](https://github.com/bataak/spellchecker/commit/f4ff33e4c3f7f619d0e0ec32c1912a148a1a3444))

## [1.110.0](https://github.com/bataak/spellchecker/compare/v1.109.0...v1.110.0) (2026-10-17)


### Features

* **preview:** sync the preview to the caret in LaTeX and Markdown modes ([d1d9b26](https://github.com/bataak/spellchecker/commit/d1d9b2603885c1ba9c88a4083591ed2a0d068275))


### Bug Fixes

* **latex:** keep selected text visible with a translucent selection ([9b94447](https://github.com/bataak/spellchecker/commit/9b94447f46db9cc98618b3a712b751d2a5cf8841))
* **latex:** let Enter add a newline after a complete command like \in or \par ([372ebd6](https://github.com/bataak/spellchecker/commit/372ebd6c1daed4b3a65d40821ad2450f6bfd573b))
* **latex:** let the touch keyboard Enter add a newline after a complete command ([757bcc0](https://github.com/bataak/spellchecker/commit/757bcc0a236c8a0057bd0d1eb85c878871a481c3))
* **markdown:** insert a single line break inside $$ display math ([85b9f85](https://github.com/bataak/spellchecker/commit/85b9f858c0492405024879e31abaac26456395d3))
* **markdown:** keep single line breaks inside closed $$ blocks and end math at a blank line ([0f04e90](https://github.com/bataak/spellchecker/commit/0f04e90fdb6a5b517ea19c5e8863719b3719975c))
* **preview:** resync the preview after edits that keep the caret in place ([785309d](https://github.com/bataak/spellchecker/commit/785309dae789aa7ee7436dd665dd38b1f40f1548))
* **toolbar:** forget a cancelled long press so shortcuts act normally ([f674edf](https://github.com/bataak/spellchecker/commit/f674edf0c933559e02389225d7b8d7f54bebc774))

## [1.109.0](https://github.com/bataak/spellchecker/compare/v1.108.5...v1.109.0) (2026-10-16)


### Features

* **kblayout:** color selections by keyboard layout and picked word script ([446dd34](https://github.com/bataak/spellchecker/commit/446dd34d847d7e170f97bf06a39aa3cf94d51db4))
* **kblayout:** match selection and lookup colors to error panel words by script ([b609b65](https://github.com/bataak/spellchecker/commit/b609b655ebdac9c50c8c131221148ab6208e79c5))


### Bug Fixes

* **kblayout:** keep the layout badge orange instead of error red ([c5e6fc9](https://github.com/bataak/spellchecker/commit/c5e6fc9a0020b10875ee395085cb9e96e34f59c2))

## [1.108.5](https://github.com/bataak/spellchecker/compare/v1.108.4...v1.108.5) (2026-10-16)


### Bug Fixes

* **boot:** keep the editor layout steady on reload instead of hiding it ([2ab6914](https://github.com/bataak/spellchecker/commit/2ab69143b0c0a542fed62d37ff183fa24545e128))

## [1.108.4](https://github.com/bataak/spellchecker/compare/v1.108.3...v1.108.4) (2026-10-16)


### Bug Fixes

* **boot:** blur a shift+reload that bypasses the service worker ([33d3fef](https://github.com/bataak/spellchecker/commit/33d3fef79bc7322d5f73bc9166d70b8064aea007))
* **deploy:** compare kept-asset dates as numbers so dash can expire them ([44db3b5](https://github.com/bataak/spellchecker/commit/44db3b59c3f10e583a8d5448b3107391f7da8861))

## [1.108.3](https://github.com/bataak/spellchecker/compare/v1.108.2...v1.108.3) (2026-10-16)


### Bug Fixes

* **deploy:** keep the previous builds' assets for open tabs ([a199db7](https://github.com/bataak/spellchecker/commit/a199db771bc19acfa1086a0e3e1463e87b4c857d))
* **update:** show the reload prompt over a held import error ([70fcc4b](https://github.com/bataak/spellchecker/commit/70fcc4bdc4e77eada410b14585719b77a9d3c33e))

## [1.108.2](https://github.com/bataak/spellchecker/compare/v1.108.1...v1.108.2) (2026-10-16)


### Bug Fixes

* **boot:** blur only the reload that applies an update ([b596017](https://github.com/bataak/spellchecker/commit/b596017cc3cf7608b005091e5c863ea1bb556304))
* **draft:** skip unchanged saves on hide so idle tabs keep other tabs' edits ([756156e](https://github.com/bataak/spellchecker/commit/756156e3f0f4c6dd3e8d1e80d9799e987b8c2b98))

## [1.108.1](https://github.com/bataak/spellchecker/compare/v1.108.0...v1.108.1) (2026-10-16)


### Bug Fixes

* **boot:** blur the page until layout settles after load ([7886d66](https://github.com/bataak/spellchecker/commit/7886d667a0193cdc12018b34ad3208acff0dfe28))
* **update:** prepare new versions silently and reload only on demand or idle ([65b1fff](https://github.com/bataak/spellchecker/commit/65b1fffc08b31abcb01577fbada74f1dec8a039a))
* **update:** retry unready updates and prompt reload when old chunks are gone ([a230cab](https://github.com/bataak/spellchecker/commit/a230cab18972346380ee7007d39ab9a0e9d3ba99))

## [1.108.0](https://github.com/bataak/spellchecker/compare/v1.107.2...v1.108.0) (2026-10-16)


### Features

* **preview:** mobile preview toggle for markdown too ([f860dbc](https://github.com/bataak/spellchecker/commit/f860dbcfc233a1d9f130260a9881aadadabe646a))
* **tex:** default to A4 paper when a document sets no paper size ([b1b7927](https://github.com/bataak/spellchecker/commit/b1b7927ddcb89873e6155af35633ca3c25abe2cf))
* **tex:** long press on save keeps the .tex source ([27d5a95](https://github.com/bataak/spellchecker/commit/27d5a953f1426afae5405d93091225c533fc0289))
* **tex:** long press on save offers the .tex source or a zip ([08272ef](https://github.com/bataak/spellchecker/commit/08272ef20a36c90108a16ed83295547874bfd78e))
* **tex:** mobile preview toggle and PDF on save ([5a7ec2a](https://github.com/bataak/spellchecker/commit/5a7ec2a61471baca926c731797f88846cb196612))
* **tex:** offer PDF in the LaTeX save dialog ([56ff07e](https://github.com/bataak/spellchecker/commit/56ff07e70d5936cf7bb701db4fc2b0d17637b99b))


### Bug Fixes

* **examples:** use A4 paper in the research article example ([2447fb2](https://github.com/bataak/spellchecker/commit/2447fb2bc6a25e563bcc2223d0475ffea8c4b50a))
* **export:** honour the chosen name and mark only archived state saved ([d587fd5](https://github.com/bataak/spellchecker/commit/d587fd5d18532f406d33cd729988c6c21a9a0283))
* **export:** say the archive is being made while zipping ([55916ad](https://github.com/bataak/spellchecker/commit/55916add3b37a3e43cbc2765761c0d94928d2206))
* **files:** keep office edits on reopen and reload text in place ([6dcd709](https://github.com/bataak/spellchecker/commit/6dcd709c707fdd02dfb6842d779babae4e830dc2))
* **files:** reload changed or office files and keep the picked handle ([6c11ddc](https://github.com/bataak/spellchecker/commit/6c11ddcc29d0ca73f9bf7d3ee3767685747d1542))
* **files:** reopen an open file instead of adding it again, close on clear ([0b47e7e](https://github.com/bataak/spellchecker/commit/0b47e7e6546a8dc9143fad66862a610afaa20a09))
* **preview:** close the 1023-1024px breakpoint gap ([52630b3](https://github.com/bataak/spellchecker/commit/52630b3f9d79ddbf29097eae7054515627450bc1))
* **preview:** hide the pane toggle when the editor is empty ([fec84e6](https://github.com/bataak/spellchecker/commit/fec84e6e70c158b858aa4f166cbd6a3e103bf4ce))
* **preview:** keep the save compile alive and drop stale cached PDFs ([4ea4e57](https://github.com/bataak/spellchecker/commit/4ea4e57cf6a26d26606771a79dfea744c96ffc1d))
* **preview:** reuse cached PDFs on save and report missing images ([7a1091e](https://github.com/bataak/spellchecker/commit/7a1091ef2586dc53facb25bff8ccae80bfcadd79))
* **preview:** share a running compile with save and align breakpoints ([818b092](https://github.com/bataak/spellchecker/commit/818b092542381ba21e776d8cb25c2770cb46e3e3))
* **preview:** share compiles both ways between preview and save ([94cc1c3](https://github.com/bataak/spellchecker/commit/94cc1c396f2fa7005008ad386b501a71a2338e1c))
* **tex:** convert only what pdfLaTeX cannot read in the archive ([8caabc3](https://github.com/bataak/spellchecker/commit/8caabc36f2cda9269baabeb2596bca4742917fa0))
* **tex:** save PDF on tap only on touch devices ([0eca799](https://github.com/bataak/spellchecker/commit/0eca79994b71a71feffc7123506ec6922756b0fc))
* **tex:** save the source in place and archive the original images ([449e7a0](https://github.com/bataak/spellchecker/commit/449e7a02640eaae2c16a5de70b8522c6067996e5))
* **tex:** stop the PDF tap from downloading the whole project ([12af444](https://github.com/bataak/spellchecker/commit/12af444ad346ed6a00de75a243ca54656a79e786))

## [1.107.2](https://github.com/bataak/spellchecker/compare/v1.107.1...v1.107.2) (2026-10-15)


### Performance Improvements

* **suggest:** cache suggestions and show a computing notice ([a69399a](https://github.com/bataak/spellchecker/commit/a69399ac0aa50edfb22564c498cb3ec392ea15fd))
* **suggest:** rebuild hunspell-wasm with ngram pruning ([c373f33](https://github.com/bataak/spellchecker/commit/c373f334ee1aeda7a09408f464d5dfc029e8d69f))

## [1.107.1](https://github.com/bataak/spellchecker/compare/v1.107.0...v1.107.1) (2026-10-15)


### Bug Fixes

* **e2e:** pre-bundle nspell so Vite does not reload the page mid-test ([460d589](https://github.com/bataak/spellchecker/commit/460d589de6db90bba333bb7a8efb3b4201b38e25))

## [1.107.0](https://github.com/bataak/spellchecker/compare/v1.106.1...v1.107.0) (2026-10-15)


### Features

* **fonts:** add bold and italic Bichig Print Mono for printing and SVG export ([98c8e8b](https://github.com/bataak/spellchecker/commit/98c8e8bc5d5bfe7e8a5326dd5408a61fda181941))
* **tex:** convert \includesvg to vector PDF when the svg package is used ([d72cdc6](https://github.com/bataak/spellchecker/commit/d72cdc66783ca385a876ae0f9246ab9da5d3547c))
* **tex:** convert SVG files used with \includegraphics to vector PDF ([3c16900](https://github.com/bataak/spellchecker/commit/3c1690039d8c5954b6c44f22e688790c2ad20354))


### Bug Fixes

* **tex:** render Cyrillic text in SVG images converted with the svg package ([3afa4c1](https://github.com/bataak/spellchecker/commit/3afa4c1dd1650964baa565c6f6bb39e67dcc44e1))


### Performance Improvements

* **tex:** embed only used, compressed fonts in SVG images converted to PDF ([331be8a](https://github.com/bataak/spellchecker/commit/331be8af0e2741371910ac004e23c37813038880))

## [1.106.1](https://github.com/bataak/spellchecker/compare/v1.106.0...v1.106.1) (2026-10-15)


### Bug Fixes

* **export:** drop control characters before building the PDF's LaTeX ([7d9d50f](https://github.com/bataak/spellchecker/commit/7d9d50f3030af38d6854ed70c11e3ece69f97c6b))
* **export:** keep PDF export from failing on emoji, Greek, ₮ and other symbols ([0cde019](https://github.com/bataak/spellchecker/commit/0cde01911d70cadd5cefb450c471360b25fbd62b))
* **ignore:** drop a case ending after a hyphen and ignore the word before it ([107d22e](https://github.com/bataak/spellchecker/commit/107d22ed9a9de48ae4cc24ba589904dbc02aed08))
* **ignore:** ignore the Latin stem of words like iPhone-ийн instead of the whole word ([f90ae0f](https://github.com/bataak/spellchecker/commit/f90ae0fc9b49cd67a175915eeb766da873ef8dee))
* **ignore:** keep Cyrillic hyphenated words like д-р whole ([ffc14fe](https://github.com/bataak/spellchecker/commit/ffc14fe0894d88a9aa672883b0e6a10142547aa5))
* **ignore:** keep names with initials like Ш.Нацагдорж through export and import ([0ea2623](https://github.com/bataak/spellchecker/commit/0ea26236bcb1884cf006878fa26ee45a75ce87a9))
* **ignore:** never narrow an ignored word when a capitalised form is added ([698f822](https://github.com/bataak/spellchecker/commit/698f822edfeadaf8e7c1f74dded598cb03dc9760))
* **ignore:** recognise -ийнх forms such as МУИС-ийнхны as case endings ([8f3b32c](https://github.com/bataak/spellchecker/commit/8f3b32c8fc24525b17f58615b04aa6fc89b734fc))
* **ignore:** split names with initials into the words worth ignoring ([6e4f02a](https://github.com/bataak/spellchecker/commit/6e4f02ac3aa260bd0d0024f4946b4501c05d295a))
* **office:** drop control characters that make Word and ODF files invalid XML ([1e30d6f](https://github.com/bataak/spellchecker/commit/1e30d6f50e6ae2dc34289f67a09ca34ec2f79c6e))
* **office:** keep edits written back into docx, pptx and odt valid XML ([98f9d4b](https://github.com/bataak/spellchecker/commit/98f9d4bea6c61eedd126f7046742984ac244bcae))
* **project:** keep file bytes as they are when renaming a folder on disk ([fdd8da9](https://github.com/bataak/spellchecker/commit/fdd8da9ea9e27db9572802087688b23c40dd77b2))
* **project:** stop losing files to case-only renames on case-insensitive disks ([91f395b](https://github.com/bataak/spellchecker/commit/91f395bf9510f32849822ec309a315426b25ef22))
* **project:** strip the top folder of zips made by macOS Finder ([bd32309](https://github.com/bataak/spellchecker/commit/bd32309e3b569516bb108fbbdac553275203016d))
* **security:** refuse office files and project zips that unpack to huge sizes ([2dfd662](https://github.com/bataak/spellchecker/commit/2dfd66276945d3c9fc3ed70dfe699ba42a2369c9))
* **security:** stop a long mixed-format paragraph from exhausting memory on save ([dc52221](https://github.com/bataak/spellchecker/commit/dc522219b0a2b88040da245185eeadd965952cd7))
* **tex:** accept braces inside \includegraphics paths such as \figdir{}/b ([7f2abbb](https://github.com/bataak/spellchecker/commit/7f2abbb3bed8c567d126e23199360124824feb48))
* **tex:** compile projects whose files sit outside the main file's folder ([fcd82a0](https://github.com/bataak/spellchecker/commit/fcd82a066aa97791e640674f0772ad1f3dff233c))
* **tex:** find a document's images given without an extension ([3d6c785](https://github.com/bataak/spellchecker/commit/3d6c785875ef638346749c68f206951cf5e4326b))
* **tex:** find and convert graphics included with \includegraphics* ([0e662da](https://github.com/bataak/spellchecker/commit/0e662da5787b0fe1caa4068aff39fd79bd37aee5))
* **tex:** find graphics with an upper-case .JPEG extension as pdfTeX does ([abd1087](https://github.com/bataak/spellchecker/commit/abd10876e6860eafab0c3d6a6580f9048b8ef492))
* **tex:** ignore commented-out \includegraphics when collecting a document's images ([8be17f6](https://github.com/bataak/spellchecker/commit/8be17f6f451b129bf3b03e81d9c4434be460fd9e))
* **tex:** label a missing macro-given graphic by its expanded path ([89e4880](https://github.com/bataak/spellchecker/commit/89e48801d4c08bea79f456f9143d4209a118e371))
* **tex:** prefer a file marked "%%% TeX-master: t" as the project's main file ([9e9ea75](https://github.com/bataak/spellchecker/commit/9e9ea75437be1abe5bd859797543ee8e8820a176))
* **tex:** resolve \includegraphics paths given through \def/\newcommand macros ([98255f6](https://github.com/bataak/spellchecker/commit/98255f62765dd81745254ab08a67cd0f10f5b66f))
* **tex:** stop the engine from halting on errors the LaTeX kernel ignores on purpose ([6c124d1](https://github.com/bataak/spellchecker/commit/6c124d12f9f69d6a25733b89e7090e1f902b615e))
* **tex:** treat % after \\ as a comment when scanning project files ([ea4c2e3](https://github.com/bataak/spellchecker/commit/ea4c2e3ec25a909fc0af73cfac7841d19279872d))

## [1.106.0](https://github.com/bataak/spellchecker/compare/v1.105.3...v1.106.0) (2026-10-14)


### Features

* **editor:** compose decomposed letters of a word when it is finished ([2151e3d](https://github.com/bataak/spellchecker/commit/2151e3d077ddff938016d449d5f5720c9776dee8))
* **layout:** disable preview layouts in the plain text slots ([935c53e](https://github.com/bataak/spellchecker/commit/935c53ede8bdf8c97c50d8430a64812b2fbbefd1))
* **office:** keep nested list levels in Word, ODT and print ([8865470](https://github.com/bataak/spellchecker/commit/88654700677a16ca82bbdaaf3ec6e4eccb328212))
* **tabs:** warn when another tab has the same text or a different project open ([37e0808](https://github.com/bataak/spellchecker/commit/37e08087bd28e01771ba2b576a5e9c31c20ea638))
* **tex:** add a PDF download button to the preview ([873942a](https://github.com/bataak/spellchecker/commit/873942a9446ed26179b269b4287b47f56dc96d74))
* **tex:** cache compiled PDFs by content so reopened documents and projects skip compiling ([dbde816](https://github.com/bataak/spellchecker/commit/dbde816b8fe5f158b4cf339063d451ee9501a1f7))


### Bug Fixes

* **check:** treat decomposed (NFD) й and ё as their composed letters ([f19047b](https://github.com/bataak/spellchecker/commit/f19047baf61048078432f8e9b912a4cbf9423e7c)), closes [#249](https://github.com/bataak/spellchecker/issues/249)
* **cleanup:** leave key names like &lt;Enter&gt; alone instead of stripping them as HTML ([8fa50cf](https://github.com/bataak/spellchecker/commit/8fa50cf83a7af3d420f0890de7eaece885f671a0)), closes [#248](https://github.com/bataak/spellchecker/issues/248)
* compose й and ё on every input path, keep typing fast, explain print failures ([04389ce](https://github.com/bataak/spellchecker/commit/04389ce0d96708918f262d9ad533ca46d58bcc9e))
* **errorpanel:** cycle through every occurrence of a repeated misspelling ([cd70af9](https://github.com/bataak/spellchecker/commit/cd70af972d4e179dabcf4400f92d7968af46c642)), closes [#253](https://github.com/bataak/spellchecker/issues/253)
* **ignore:** stop one tab from overwriting words ignored in another ([0e2cf3d](https://github.com/bataak/spellchecker/commit/0e2cf3dbcd74c223a68ec9e8f154bc8333167684)), closes [#250](https://github.com/bataak/spellchecker/issues/250)
* **layout:** keep the LaTeX layout separate from the text layout ([6ed6267](https://github.com/bataak/spellchecker/commit/6ed626720f3ed16191e852fc26e790a647a4d545))
* **markdown:** keep balanced parentheses inside link and image URLs ([cbf7621](https://github.com/bataak/spellchecker/commit/cbf76210bf6c598c03275ddf8c3304065b8b7578)), closes [#245](https://github.com/bataak/spellchecker/issues/245) [#254](https://github.com/bataak/spellchecker/issues/254)
* **markdown:** keep nested list levels when formatting and exporting ([efda8ed](https://github.com/bataak/spellchecker/commit/efda8ed35a5238c50fc33f6bf127d8612908716f)), closes [#244](https://github.com/bataak/spellchecker/issues/244) [#252](https://github.com/bataak/spellchecker/issues/252)
* **mdedit:** bold and italic wrap each selected line on its own ([a1f84fd](https://github.com/bataak/spellchecker/commit/a1f84fd164857d864ca01fa570c6b96bdc2d251e)), closes [#246](https://github.com/bataak/spellchecker/issues/246) [#251](https://github.com/bataak/spellchecker/issues/251)
* **mdtoolbar:** keep the file menu under its button while closing files ([f6c17e1](https://github.com/bataak/spellchecker/commit/f6c17e15e930e726c1c9c9e59ec42f10a395fb4c)), closes [#243](https://github.com/bataak/spellchecker/issues/243)
* **paste:** compose decomposed (NFD) letters when pasting ([c11428f](https://github.com/bataak/spellchecker/commit/c11428ff7ffac8b8e0a8ecfd230d82872fe9de15)), closes [#249](https://github.com/bataak/spellchecker/issues/249)
* **project:** hide the project panel when switching from the project to another file ([45e66a7](https://github.com/bataak/spellchecker/commit/45e66a7e1f59f68576ad9db7dd5b95f0003a6663))
* **project:** hide the project panel when the project is closed ([c74196d](https://github.com/bataak/spellchecker/commit/c74196d4031168f5256fece38b180a1532708134))
* **project:** stop a slot switch from overwriting the open project file ([eb5eb8a](https://github.com/bataak/spellchecker/commit/eb5eb8aa8625cca1fceec2a38e198cf5f10a1d09))
* **storage:** keep each tab's slot, text and project edits from overwriting another tab's ([aa7a453](https://github.com/bataak/spellchecker/commit/aa7a453ca4116b9da5e2914c51a735a7fe7399bc))
* **tabs:** close the remaining ways tabs and restores overwrite text ([b850bac](https://github.com/bataak/spellchecker/commit/b850bac4e57e6ef20be48c85cb626e1fc4dda288))
* **tex:** keep a leading [ in list items out of \item's optional argument ([1112b6c](https://github.com/bataak/spellchecker/commit/1112b6c4f1411e78c3505f87f3938a55c46a9f64)), closes [#255](https://github.com/bataak/spellchecker/issues/255)
* **tex:** skip comments that follow a \\ line break ([b0ff163](https://github.com/bataak/spellchecker/commit/b0ff163708163d539a72c98942399da24654caf1)), closes [#247](https://github.com/bataak/spellchecker/issues/247)

## [1.105.3](https://github.com/bataak/spellchecker/compare/v1.105.2...v1.105.3) (2026-10-14)


### Bug Fixes

* **preview:** clear the shown-PDF marker whenever the PDF is dropped so opening a TeX-master file re-shows the main PDF ([af1b943](https://github.com/bataak/spellchecker/commit/af1b943e4bb1be5511b65a2c4a273a0ccec4f412))
* **preview:** forget the shown PDF once a different compile replaces it so switching back re-renders the right file ([33721f3](https://github.com/bataak/spellchecker/commit/33721f323fd457236cb6b47fe53c569f4c6306b4))

## [1.105.2](https://github.com/bataak/spellchecker/compare/v1.105.1...v1.105.2) (2026-10-14)


### Bug Fixes

* **preview:** re-enable the compile button after restoring a cached PDF ([8a2eef5](https://github.com/bataak/spellchecker/commit/8a2eef58c934faba6e0379ac6dc8adbf32f97d39))

## [1.105.1](https://github.com/bataak/spellchecker/compare/v1.105.0...v1.105.1) (2026-10-14)


### Bug Fixes

* **editor:** sync LaTeX mode after any slot swap so the background follows the new file at once ([4ee767a](https://github.com/bataak/spellchecker/commit/4ee767a405e8cc66072cddfe931d3f0a7d73c07f))

## [1.105.0](https://github.com/bataak/spellchecker/compare/v1.104.0...v1.105.0) (2026-10-14)


### Features

* **project:** track the project by id and label same-named projects with their main file ([4ced943](https://github.com/bataak/spellchecker/commit/4ced94379661cf0eb89d421e61fcd6d00e4c0dfa))


### Bug Fixes

* **editor:** drop the LaTeX background as soon as a project slot is left ([3d21c52](https://github.com/bataak/spellchecker/commit/3d21c520dd681aade7b85dc1bd34e3f15dc88958))
* **project:** open an already loaded project file inside the project instead of a new slot ([cfde066](https://github.com/bataak/spellchecker/commit/cfde06633805424903295b9254c20ce00fb55d17))
* **project:** reword the project panel hint ([21163a8](https://github.com/bataak/spellchecker/commit/21163a83499a9c1e2c69c60b63b11851948e7cf9))

## [1.104.0](https://github.com/bataak/spellchecker/compare/v1.103.0...v1.104.0) (2026-10-13)


### Features

* **preview:** show the current PDF page number and jump to a typed page ([37f12ee](https://github.com/bataak/spellchecker/commit/37f12ee17720bbbc28457195654531847dd44e01))


### Bug Fixes

* **latex:** keep font map entries for bundled cm-super fonts and report pdfTeX fatal errors ([80cece7](https://github.com/bataak/spellchecker/commit/80cece737d5f281bd0e12c4f2ac5fe906cea2757))
* **preview:** keep compiled PDFs per document and clear another document's PDF when switching slots ([cc9718b](https://github.com/bataak/spellchecker/commit/cc9718b76fc0218c10b1d783320ef6a8bb2cb338))
* **preview:** reuse the last compiled PDF when returning to an unchanged LaTeX project ([fb00bb2](https://github.com/bataak/spellchecker/commit/fb00bb203847193c30dc9d0b85d87a9ded5af724))

## [1.103.0](https://github.com/bataak/spellchecker/compare/v1.102.2...v1.103.0) (2026-10-13)


### Features

* **clean:** add a Clean button that strips HTML markup and fixes misused v, є, ї letters ([9bfdd5d](https://github.com/bataak/spellchecker/commit/9bfdd5d63bc4f1cba8102243ffcee55239a61237))
* **files:** open several files at once and switch between them from the template menu ([9a03be4](https://github.com/bataak/spellchecker/commit/9a03be49fc5b2d60d89102a48614cc05f3756ac6))
* **hints:** show the keyboard layout hint under the caret first and add a text mode hint ([cfcd093](https://github.com/bataak/spellchecker/commit/cfcd0937497556aa9e4d4ce3f18f520bccee83f4))
* **latex:** drag files and folders in the project panel to move them; drop the redundant Open menu item ([e2853ff](https://github.com/bataak/spellchecker/commit/e2853ffa48a7b2526b0e29ce0156f0113fc6df98))
* **latex:** drop the panel save button in favour of Ctrl+S and restore the tree icon for the panel toggle ([ddfa379](https://github.com/bataak/spellchecker/commit/ddfa37915ea2df5fa54d8730293cbefac115a19e))
* **latex:** float the project panel on narrow screens, open the current file's folder, save changed files in Firefox ([545a74d](https://github.com/bataak/spellchecker/commit/545a74dd4a6bfd19717b18c2924800e1a3a9d3dd))
* **latex:** fold a floating project panel shown on switch after five seconds unless the user turns to it ([b597e98](https://github.com/bataak/spellchecker/commit/b597e98d02c97270f07019cbcf1c088db5909646))
* **latex:** follow AUCTeX TeX-master lines to find a chapter file's project and main file ([04cb27e](https://github.com/bataak/spellchecker/commit/04cb27ee4172978321520ea314ed75ac150a07a9))
* **latex:** give the project panel toggle the layout button's fade-in behaviour and glyph style ([e5446d7](https://github.com/bataak/spellchecker/commit/e5446d778d6dbf1bab17676dcfe39cd497bc000b))
* **latex:** keep a zip download button in the project panel and show when the last zip backup was taken ([b586e43](https://github.com/bataak/spellchecker/commit/b586e434bb1d9c03d43ffe46b30c908772fdbeb0))
* **latex:** let the layout menu widen the editor past the project column, folding the panel into a floating drawer ([feef4a8](https://github.com/bataak/spellchecker/commit/feef4a8c9eea5ca5fc76ba5c41ab9996b1b9524d))
* **latex:** list the LaTeX project in the template menu as its own slot ([97607d5](https://github.com/bataak/spellchecker/commit/97607d56bd2a0923db277f153c7c711732938505))
* **latex:** move project actions to the panel footer and reload folders changed on disk ([4df9bbf](https://github.com/bataak/spellchecker/commit/4df9bbf651340a62e3a6313e0554bf8bcb56cee7))
* **latex:** open multi-file LaTeX projects from a folder or zip in a project panel ([0743693](https://github.com/bataak/spellchecker/commit/0743693e4f7c90f558f22c116e35d3c2582190c7))
* **latex:** open the project panel when an opened .tex file pulls in other files, keep it hidden otherwise ([8070e78](https://github.com/bataak/spellchecker/commit/8070e784c5396863a8979444d7ba06223395d9c7))
* **latex:** open the project panel when switching to the project from the template menu ([01b2614](https://github.com/bataak/spellchecker/commit/01b2614e151a7cc9287295fdbcb2875d21a3d486))
* **latex:** put the close-project button right after the project name ([b889724](https://github.com/bataak/spellchecker/commit/b889724e55198a6a34db63deb2d281729e118c1b))
* **latex:** show project PDFs and images in the preview when clicked in the panel ([8d8d556](https://github.com/bataak/spellchecker/commit/8d8d5567961abf29b5bd24f6954a29c252b18735))


### Bug Fixes

* **clean:** hide the clean button for LaTeX, where overlays and comparisons look like HTML tags ([7255299](https://github.com/bataak/spellchecker/commit/7255299dcf1700c1f37fc1e4e97ece6cc5a5810a))
* **clean:** show the clean button only in the Бичвэр 1 and Бичвэр 2 templates ([3269d0c](https://github.com/bataak/spellchecker/commit/3269d0ccf0bce48b87c0887432079e6d65743e79))
* **editor:** refresh the decode and clean buttons after toolbar paste ([25e7a84](https://github.com/bataak/spellchecker/commit/25e7a8401662a72b919f37fe7ccd13d8e8a5a32a))
* **files:** reword the open-file limit message ([b19e458](https://github.com/bataak/spellchecker/commit/b19e458523ba27d07765479ab1a2693476a3675a))
* **files:** say «Хадгалагдаагүй» for unsaved files ([ce9ace8](https://github.com/bataak/spellchecker/commit/ce9ace8c2457cea780d5b988f949502b57fc5677))
* **latex:** add room to the right of the archive button ([be78e50](https://github.com/bataak/spellchecker/commit/be78e50e97494e5c2cf91349add58279a2d9da7d))
* **latex:** clear the project's unsaved mark when edits are undone back to the saved text ([159e3d8](https://github.com/bataak/spellchecker/commit/159e3d8c6dac0a93046b37b947d948581aec1c07))
* **latex:** fold open files that match a project file into the project entry ([aad4a5d](https://github.com/bataak/spellchecker/commit/aad4a5d928640ad49e9178196526001712962278))
* **latex:** hide the panel toggle while the project panel is open ([44c7041](https://github.com/bataak/spellchecker/commit/44c70418c8b2cde97d813c9f03a4dfb23c811bf5))
* **latex:** hide the project panel after clearing the editor and outside LaTeX mode ([4e0d67d](https://github.com/bataak/spellchecker/commit/4e0d67dd635cdc9e22907a46e2b6954bbe029cbf))
* **latex:** keep a floating project panel open while picking files; still fold it on phones ([051602a](https://github.com/bataak/spellchecker/commit/051602a306c7da03947141a9500315c9edaf0d3b))
* **latex:** keep the project panel button visible and accept .zip in the open dialog ([e3f980f](https://github.com/bataak/spellchecker/commit/e3f980f2bd868dc7d67efece2e221ff55b524986))
* **latex:** label the panel's create actions «Шинэ файл үүсгэх» and «Шинэ хавтас үүсгэх» ([c26c571](https://github.com/bataak/spellchecker/commit/c26c5713b1e846f09aa9dcd1fc10cd53c26b6c4d))
* **latex:** rename the zip button to «Архивлах» ([43b087a](https://github.com/bataak/spellchecker/commit/43b087a1816b39c87ef21a96e078f3861f1ebec6))
* **latex:** start a new file name as *.tex with the star selected ([66b0b7f](https://github.com/bataak/spellchecker/commit/66b0b7f821e73a888409f9e5aa57dc6bc3fba704))
* **latex:** treat CRLF project files as unchanged after loading and keep their line endings on save ([853211a](https://github.com/bataak/spellchecker/commit/853211a5324a7316c821e9d1c699f976e0e069fd))
* **latex:** treat only files with \documentclass and \begin{document} as project main files ([c6336ef](https://github.com/bataak/spellchecker/commit/c6336ef1b501efdcf2a4c96bde072867b7305e0d))
* **layout:** widen the empty editor in Markdown and LaTeX modes when the preview is off ([#236](https://github.com/bataak/spellchecker/issues/236)) ([aa3e310](https://github.com/bataak/spellchecker/commit/aa3e3103ad166455a6af260419714723d6f51576))
* **tex:** read TeX errors wrapped at 79 columns so missing fonts with long names are fetched ([b50f818](https://github.com/bataak/spellchecker/commit/b50f81849e9636d00b97f8de0534821f2f3cf8e9))
* **undo:** start a fresh undo history for an opened file so undo cannot wipe its content ([2edc8fb](https://github.com/bataak/spellchecker/commit/2edc8fb284d380072a901bfbf936bd8efeb2c4b6))

## [1.102.2](https://github.com/bataak/spellchecker/compare/v1.102.1...v1.102.2) (2026-10-13)


### Bug Fixes

* **export:** leave the first heading of an official letter unnumbered in LaTeX and PDF ([bf105e1](https://github.com/bataak/spellchecker/commit/bf105e151a18873ca43b97e7fab8315da3f2e3d0))

## [1.102.1](https://github.com/bataak/spellchecker/compare/v1.102.0...v1.102.1) (2026-10-13)


### Bug Fixes

* **fixes:** skip links and code when splitting at a period or normalizing a dash ([#228](https://github.com/bataak/spellchecker/issues/228)) ([e014b0f](https://github.com/bataak/spellchecker/commit/e014b0fecbcebdf6dba7b5b6af56520be569fab2))
* **markdown:** close indented code fences and strip their indent ([#230](https://github.com/bataak/spellchecker/issues/230)) ([d1089ff](https://github.com/bataak/spellchecker/commit/d1089ff399fd61cfed18947370a7e34ffe196f0f))
* **office:** stop reading DOCX/PPTX tab stop definitions as tab characters ([#229](https://github.com/bataak/spellchecker/issues/229)) ([eebffb0](https://github.com/bataak/spellchecker/commit/eebffb07b70e03786203202024747970756063ca))
* **pdf:** keep m², m³ unit powers instead of reading them as CP1251 letters ([#231](https://github.com/bataak/spellchecker/issues/231)) ([67de19a](https://github.com/bataak/spellchecker/commit/67de19a26e5814a03d8da154d518edf25fa010e2))
* **templates:** close an open DOCX when switching to another template ([#227](https://github.com/bataak/spellchecker/issues/227)) ([b9668db](https://github.com/bataak/spellchecker/commit/b9668dbc2191fe296e4004db28b1408960e36e2b))
* **templates:** keep an open DOCX with its template and reopen it read-only on return ([#227](https://github.com/bataak/spellchecker/issues/227)) ([e9ccf3b](https://github.com/bataak/spellchecker/commit/e9ccf3bf03372d0dccefeaa243ff8393cbc34a9e))

## [1.102.0](https://github.com/bataak/spellchecker/compare/v1.101.0...v1.102.0) (2026-10-13)


### Features

* **keyboard:** distinguish MN and EN layout indicator colors ([2ab5aed](https://github.com/bataak/spellchecker/commit/2ab5aede908c1cae05c9fc9a61980c168c7aa2c9))
* **office:** let read-only documents take a typed fix when no suggestion exists ([188636a](https://github.com/bataak/spellchecker/commit/188636af09431a28ffbf764b988811e809e31425))
* **office:** limit typed fixes to Cyrillic/Latin letters, . , ; - and five words ([5962e81](https://github.com/bataak/spellchecker/commit/5962e819a6ee5959106d732af46d315fd2b7ac74))
* **office:** shorten manual fix label and drop the input hint ([98a1547](https://github.com/bataak/spellchecker/commit/98a154796f2f4d35450603e8fb94925bffc57111))
* **tex:** compile XeLaTeX documents with pdfLaTeX and add Cyrillic encoding automatically ([545af3e](https://github.com/bataak/spellchecker/commit/545af3efcd58000bade99ef72e4d786bf8b666a9))
* **tex:** fetch missing TeX Live packages on demand through a Cloudflare Worker ([b3b1707](https://github.com/bataak/spellchecker/commit/b3b1707cd0d987338735d4b8947fcd7c875810a2))


### Bug Fixes

* **keyboard:** ignore forced-layout typing in read-only editor ([22e0847](https://github.com/bataak/spellchecker/commit/22e08474f5f9adc0e4c621f18b1c2deca90df228)), closes [#226](https://github.com/bataak/spellchecker/issues/226)
* **office:** keep an opened office document in office mode across reloads ([14c7b7b](https://github.com/bataak/spellchecker/commit/14c7b7bc8c1bcdb4548e719673a051e236021601))
* **preview:** show a previous PDF only while editing the same LaTeX document ([df390e6](https://github.com/bataak/spellchecker/commit/df390e65ddc114b471a2533974d884e066b796eb))
* **tex:** reject non-xz mirror replies in the Worker and fetch babel language files ([a9532bd](https://github.com/bataak/spellchecker/commit/a9532bd992c4d23f45bc95b4e35cc31bef98f208))

## [1.101.0](https://github.com/bataak/spellchecker/compare/v1.100.0...v1.101.0) (2026-10-12)


### Features

* add report bug button ([730e8bb](https://github.com/bataak/spellchecker/commit/730e8bbe122570cb4f802f12e8e7d4f08720644b))
* add safe error serializer and error ring buffer ([b3b9b56](https://github.com/bataak/spellchecker/commit/b3b9b562cef40b7916689525cb86f93b66ce8ab6))
* build prefilled GitHub issue URL with length cap ([ef6d68c](https://github.com/bataak/spellchecker/commit/ef6d68cbbd382e899129ef122adbc955ea442384))
* collect allowlisted diagnostics ([8e4c763](https://github.com/bataak/spellchecker/commit/8e4c76332b373a94d0d6c79edadb1980e9af036e))
* **editor:** autocomplete LaTeX commands and environments ([2e11950](https://github.com/bataak/spellchecker/commit/2e119507f43b4a9a2b7d90eac72f87fbf8c7151b))
* **editor:** color LaTeX syntax in tex mode ([835333b](https://github.com/bataak/spellchecker/commit/835333b9b1a0101189f0cd3e40d2456b95d123a5))
* **editor:** confirm tex files by content and use mono Gruvbox styling ([0b922df](https://github.com/bataak/spellchecker/commit/0b922df3b80475358a9df728818470c31b9e9fd3))
* **editor:** keep a separate undo history for each template ([515e8a4](https://github.com/bataak/spellchecker/commit/515e8a44ff9f7c4f802c0aedf112d20c22d67107))
* **editor:** switch between Mongolian and English layouts with Ctrl+\ ([02c39e6](https://github.com/bataak/spellchecker/commit/02c39e6d9b91ea364beffc6fb082c205d0b23459))
* **editor:** toggle Ctrl+\ between the ABC and АБВ layouts only ([e773afb](https://github.com/bataak/spellchecker/commit/e773afb1d007e220499bd8b5be6f4f7033e41fdb))
* **images:** keep inserted images across reloads ([8f10a74](https://github.com/bataak/spellchecker/commit/8f10a74c2a8e2edf948e10e82d7d99b39496a9a9))
* **keyboard:** label the layouts EN and MN ([074409d](https://github.com/bataak/spellchecker/commit/074409d4c2bfff1e28d188b9ec1702ddab8848b3))
* **lookup:** define English words when a dictionary has English headwords ([3189cc2](https://github.com/bataak/spellchecker/commit/3189cc24ec88f448b0200521a03a1e820828a268))
* **lookup:** remind to enable an English dictionary for English definitions ([de59710](https://github.com/bataak/spellchecker/commit/de597104776bb02bbcb7b19346e29c5251bbb704))
* **picker:** show the open file and pick the mode from its extension ([1feaed4](https://github.com/bataak/spellchecker/commit/1feaed4f1da5ecb62f17529401448bc6f180cf18))
* **preview:** add a compile button, recover from stuck compiles and work offline ([3818fc0](https://github.com/bataak/spellchecker/commit/3818fc0aa3d3ac4fa954671fd91eff3bf42378d3))
* **preview:** compile tex documents to a live PDF preview ([6aa3733](https://github.com/bataak/spellchecker/commit/6aa373339e5da9a64b596e5aedf5c3dd764d1b1c))
* **preview:** load Computer Modern fonts on demand with a paratype fallback ([141dbb4](https://github.com/bataak/spellchecker/commit/141dbb4f092099a2d6d786e9135c8b669a47471c))
* **preview:** load remote Markdown images only after a click ([fea8272](https://github.com/bataak/spellchecker/commit/fea82726d25948dc323afbb6123f7a105588e7b9))
* **preview:** request persistent storage and announce when LaTeX works offline ([a8b0266](https://github.com/bataak/spellchecker/commit/a8b0266a7c2aca3aacbf0f35ef00daf8e4d479ed))
* **preview:** show the compile action as an icon and drop an unused example package ([0c7e136](https://github.com/bataak/spellchecker/commit/0c7e136d5b2873248bf2676324138af98d15f51a))
* **preview:** show the last compiled tex PDF right away after a reload ([7d68ef4](https://github.com/bataak/spellchecker/commit/7d68ef4940098a57729fa045df1615d432e91241))
* **preview:** widen the TeX bundle for common packages and Gruvbox-match tex colors ([bac55b5](https://github.com/bataak/spellchecker/commit/bac55b519194fefa66a1b7701e14c859fee79489))
* **preview:** zoom PDF pages and snap canvases to device pixels ([601b71a](https://github.com/bataak/spellchecker/commit/601b71a9afc2fd05f8864fc5054aa8b77147cc45))
* **print:** print the compiled PDF for tex documents ([9a22b9d](https://github.com/bataak/spellchecker/commit/9a22b9d12396bac259ac875838579f89d77251c1))
* **privacy:** wipe all local data with a long press on the clear button ([2481bf6](https://github.com/bataak/spellchecker/commit/2481bf609e0e198437668fb430d0f7ff38e51886))
* **privacy:** wipe all local data with Shift+clear or Ctrl+Shift+Alt+Backspace ([7789ea9](https://github.com/bataak/spellchecker/commit/7789ea941ad837a2bd3c50a8eabf76403732c4db))
* **templates:** add a research article template with a LaTeX example ([80ac449](https://github.com/bataak/spellchecker/commit/80ac449ae17d0e57f57cc6c0ae2693911d0ebf55))
* **tex:** resolve images for tex preview and replace the article example ([67e4f5d](https://github.com/bataak/spellchecker/commit/67e4f5d7da377325cf3ffa7375d8c9291c297b1e))
* **toolbar:** say when the clear button also closes the open file ([63ff50c](https://github.com/bataak/spellchecker/commit/63ff50c4dc140050717dfa95e733196e6d54687d))
* **worker:** list loaded dictionaries without triggering a load ([9976938](https://github.com/bataak/spellchecker/commit/9976938f87bfab3706b5ffb9c6431ba77a802ed0))


### Bug Fixes

* center toolbar icon buttons and match bug icon size ([80c9cfb](https://github.com/bataak/spellchecker/commit/80c9cfbed5e22459f423093f51be3b2c4f23ddfa))
* **editor:** offer the Mongolian layout on Russian and other non-Mongolian keyboards ([1812eb1](https://github.com/bataak/spellchecker/commit/1812eb1d6c29111334a611a73f294fa94e9ca62c))
* **export:** treat only known extensions as a file extension ([c0cdb14](https://github.com/bataak/spellchecker/commit/c0cdb14ecc5f43db13b1b66a41a82ecd35725515)), closes [#208](https://github.com/bataak/spellchecker/issues/208) [#209](https://github.com/bataak/spellchecker/issues/209)
* **file:** detach the opened file when switching templates ([9444792](https://github.com/bataak/spellchecker/commit/9444792f70d649637a56ae8923b8c077b72d01ca))
* **file:** keep an emptied file open and save it empty ([eed0c7b](https://github.com/bataak/spellchecker/commit/eed0c7b3287b74e139c820cd5d1d50bde83fb250))
* **file:** read Windows-1251 text files with their Mongolian letters ([df42bf8](https://github.com/bataak/spellchecker/commit/df42bf8733b3241f594835f4f7d7d6f2d10ba299)), closes [#221](https://github.com/bataak/spellchecker/issues/221)
* **file:** refuse to open images and other non-text files as text ([89ed509](https://github.com/bataak/spellchecker/commit/89ed509312f3e86c0e3399cff28de24779723b4b)), closes [#211](https://github.com/bataak/spellchecker/issues/211)
* **file:** save an emptied file to its open handle ([b894ce2](https://github.com/bataak/spellchecker/commit/b894ce2e6f34944982698c1560e444a3018a92ad)), closes [#216](https://github.com/bataak/spellchecker/issues/216)
* **file:** save text files through the share sheet on touch devices ([c9aeadd](https://github.com/bataak/spellchecker/commit/c9aeadd57b0e5ce4a3903a4561ed4669e6e5bf5a))
* **file:** say in the status line when a file cannot be opened ([9836221](https://github.com/bataak/spellchecker/commit/983622170ae49961770f0f5e8c8d618d2aa6a024))
* **file:** stop reporting a cancelled share as saved ([e94557d](https://github.com/bataak/spellchecker/commit/e94557de1dd488ab5f2c156aeadce3e4a4ce5d60)), closes [#217](https://github.com/bataak/spellchecker/issues/217)
* **images:** give a different image with the same name its own path ([44b6488](https://github.com/bataak/spellchecker/commit/44b64880c7cd4de0b9ed61acba360315a6c11bb3)), closes [#215](https://github.com/bataak/spellchecker/issues/215)
* **images:** insert a picked image at the current caret when the text changed meanwhile ([d1a47b7](https://github.com/bataak/spellchecker/commit/d1a47b798ed2726dbdc82ac38605971950510adc))
* **images:** keep inserted images when switching to an empty template ([7bc1762](https://github.com/bataak/spellchecker/commit/7bc17627377f99af69c9b82390300e638524d282))
* **markdown:** keep align fences in order when aligning an empty line ([611dfe3](https://github.com/bataak/spellchecker/commit/611dfe3a819a74451e19b1247f7487ede46a719f)), closes [#223](https://github.com/bataak/spellchecker/issues/223)
* **markdown:** read prices with $ as text, not inline math ([a11cfea](https://github.com/bataak/spellchecker/commit/a11cfea358942c13d97328994066dbe30e33be8e))
* match theme toggle icon size with other toolbar icons ([f47fdb6](https://github.com/bataak/spellchecker/commit/f47fdb6709eeb218acd8fd14b7cdda82223045b0))
* **office:** keep the open document when another one fails to load ([37256a4](https://github.com/bataak/spellchecker/commit/37256a490b7fbecd08bbf2cec383973e9bab7c5d)), closes [#213](https://github.com/bataak/spellchecker/issues/213)
* **preview:** bundle grfext so a preamble-less document compiles ([0ab93bb](https://github.com/bataak/spellchecker/commit/0ab93bb943e2ab91ac1a908be9d8c4a9b764fd4b))
* **preview:** keep PDF pages filled while zooming until they redraw ([7d1f22b](https://github.com/bataak/spellchecker/commit/7d1f22bae13c4f61fc9f8ac30987e48a471ec1e8))
* **preview:** keep tex assets in memory so an open page compiles without the server ([16661ef](https://github.com/bataak/spellchecker/commit/16661ef7dd304379081ed950105c5015e83c7733))
* **preview:** keep the preview open when a template's text is emptied ([19cafee](https://github.com/bataak/spellchecker/commit/19cafeea091312966bd16c78d3520f35d6b4a72b))
* **preview:** render only http, https, mailto and tel links as links ([44d81df](https://github.com/bataak/spellchecker/commit/44d81dfd0ff89bf516aa2daf5f218dd739d152ea))
* **preview:** split a user preamble from the body when documentclass is missing ([ebc5ec6](https://github.com/bataak/spellchecker/commit/ebc5ec6910bf39e74138842ede14717544c3ad51))
* **preview:** step zoom per wheel notch and speed up pinch zoom ([9a0e789](https://github.com/bataak/spellchecker/commit/9a0e789cad14ad263af10b005723b62ac7355bc5))
* **preview:** zoom around the cursor or the view center ([527c516](https://github.com/bataak/spellchecker/commit/527c5168955f02a7ad275b1c9449a5cfa4e05475))
* **preview:** zoom continuously and defer page renders until the gesture ends ([4501e04](https://github.com/bataak/spellchecker/commit/4501e04f441890e1f01752d09e75947698e28dc3))
* **print:** bundle metric-compatible print fonts so layout matches across computers ([09d6953](https://github.com/bataak/spellchecker/commit/09d6953382d8da51c7acbba790c69006f28e5352))
* **print:** keep page margins when the print dialog is set to no margins ([683e056](https://github.com/bataak/spellchecker/commit/683e0562a9d288ada852b7345556c2de26e1418d))
* **privacy:** reword the wipe confirmation ([8f4eb01](https://github.com/bataak/spellchecker/commit/8f4eb0116195a0150a94dc9e490fc30833f411e2))
* **privacy:** reword the wipe hint on the clear button ([573c57c](https://github.com/bataak/spellchecker/commit/573c57c8909f0391027b71290e66c6baec907a0e))
* **privacy:** spell web app as веб ап in the wipe confirmation ([6b16b3d](https://github.com/bataak/spellchecker/commit/6b16b3dbdeacdfb2615f8d9b66c52322d2f4fa26))
* **spell:** drop a pending auto-fix when the text changes while it is checked ([abda799](https://github.com/bataak/spellchecker/commit/abda79911dcfc8d40284b4fba8678b7dd49af67a)), closes [#212](https://github.com/bataak/spellchecker/issues/212)
* **spell:** keep code words in plain text when fixing a Latin word elsewhere ([eba6c9b](https://github.com/bataak/spellchecker/commit/eba6c9bdcf43a85520537a33aeeb2c420b75b851))
* **spell:** leave skipped code untouched when replacing a word everywhere ([10efff5](https://github.com/bataak/spellchecker/commit/10efff50b0ccd5476c298412a5e331b9485bd97c)), closes [#214](https://github.com/bataak/spellchecker/issues/214)
* **spell:** skip code and math only in markdown and tex documents ([26639b4](https://github.com/bataak/spellchecker/commit/26639b462410b94b5a40c2c7f833f46b8f7b1b33))
* **spell:** stop prices and stray fences from hiding words from the checker ([5aaf063](https://github.com/bataak/spellchecker/commit/5aaf063e54cb7fef972adceb6a2ad0226525788a)), closes [#219](https://github.com/bataak/spellchecker/issues/219) [#222](https://github.com/bataak/spellchecker/issues/222)
* **status:** keep emoji whole when shortening a file name ([f721671](https://github.com/bataak/spellchecker/commit/f721671ca86cea3a46fc384f3c0e16e591a94770)), closes [#210](https://github.com/bataak/spellchecker/issues/210)
* **templates:** give each template its own open file ([d63cf64](https://github.com/bataak/spellchecker/commit/d63cf64e3cd2a134006758db09fb71d07b812ebc))
* **templates:** keep long template drafts in IndexedDB instead of dropping them ([89419ba](https://github.com/bataak/spellchecker/commit/89419ba0fa96d97643b125d5b90a0a540285f658)), closes [#224](https://github.com/bataak/spellchecker/issues/224)
* **templates:** start a fresh undo history when switching templates ([b35b612](https://github.com/bataak/spellchecker/commit/b35b612be1f5bde8bf161578541199ff46721fc2))
* **toolbar:** keep the start of an overflowing toolbar reachable ([67e2da3](https://github.com/bataak/spellchecker/commit/67e2da3b5b3d48dd60bda827c18196b1b9f46b02)), closes [#218](https://github.com/bataak/spellchecker/issues/218)

## [1.100.0](https://github.com/bataak/spellchecker/compare/v1.99.1...v1.100.0) (2026-10-10)


### Features

* **deftip:** highlight the word whose definition is shown ([dbf6906](https://github.com/bataak/spellchecker/commit/dbf6906b48915a6280f2dfcfaa67f5e950dd51b3))
* **stardict:** add root definitions after an exact match ([65e451f](https://github.com/bataak/spellchecker/commit/65e451f6235d9b2240743a751fb9b6b8df37bb50))
* **stardict:** look up root of -ийнхан/-ныхан collective nouns ([1d9f872](https://github.com/bataak/spellchecker/commit/1d9f87215808fd3d5ab3f795b59334111b8b5873))


### Bug Fixes

* **backdrop:** draw spelling underline as a fixed SVG wave ([584db44](https://github.com/bataak/spellchecker/commit/584db44e10220956ca9091484a779f3d70d04e3d))
* **backdrop:** paint spelling wave as a background for Safari ([4c8c07b](https://github.com/bataak/spellchecker/commit/4c8c07b9b818b7c619dfecb4b8f10bbf95172c7f))
* **deftip:** clear docked and pinned definitions when the editor is emptied ([72d53fa](https://github.com/bataak/spellchecker/commit/72d53fa6da1eb918a0126acff57d8a6ee15a7280))
* **deftip:** do not cache empty definition results ([200437a](https://github.com/bataak/spellchecker/commit/200437aeea4af4c50f59f63b6b6445e55ba0b5f5))
* **deftip:** show lowercase headwords for all-caps words ([4b27ee7](https://github.com/bataak/spellchecker/commit/4b27ee7dd8006f42357c3b372bd9d7b795ed894d))
* **draft:** keep saved scroll position on Safari reload ([3e7db59](https://github.com/bataak/spellchecker/commit/3e7db59dfa4ddfc06f5481be2cb4ce2c40ce0dde))
* **editor:** keep spelling marks and top line aligned on resize ([a20b6d1](https://github.com/bataak/spellchecker/commit/a20b6d149da4f04257a1d75072a88850dad4f802))
* **latex:** detect LaTeX fragments without a preamble ([45676ee](https://github.com/bataak/spellchecker/commit/45676eebdfa02fd667c6dcf4d3c2180a78764b8f))
* **stardict:** retry failed dictionary loads and reject truncated files ([22613ce](https://github.com/bataak/spellchecker/commit/22613ceb3aaf36db15f6c2a6078b5a85b952f0e2))
* **update:** finish a pending update on the first refresh ([5db8d49](https://github.com/bataak/spellchecker/commit/5db8d4944ad34cdab5c8ac9b29acc01d761768ce))

## [1.99.1](https://github.com/bataak/spellchecker/compare/v1.99.0...v1.99.1) (2026-10-05)


### Bug Fixes

* **stardict:** keep noun reading when a stem also parses as a verb ([5d51675](https://github.com/bataak/spellchecker/commit/5d516753cc0b8b88cc21c8a5ab7aaf0e717c5711))

## [1.99.0](https://github.com/bataak/spellchecker/compare/v1.98.0...v1.99.0) (2026-10-05)


### Features

* **deftip:** fade in the definition when the word changes ([e53da64](https://github.com/bataak/spellchecker/commit/e53da647ca0eaee601eeb1fc7b0e913a1dc4bd23))
* **deftip:** pause button to stop following the pointer ([9b49f7f](https://github.com/bataak/spellchecker/commit/9b49f7fd95ada127c2a773b6a6b8217e379371fb))
* **latex:** open .tex files and check only their prose ([964cb99](https://github.com/bataak/spellchecker/commit/964cb99177e0934c6a6fce64f078aad13f35518c))


### Bug Fixes

* **deftip:** close the pinned tip when the dock pane reappears ([96c37de](https://github.com/bataak/spellchecker/commit/96c37de8b599d99f160b7f0efe74eefe62a7f591))


### Performance Improvements

* **worker:** pass dictionaries to hunspell as bytes ([2f99dee](https://github.com/bataak/spellchecker/commit/2f99dee6a722ad726e1a74a90ded3c394d652ead))

## [1.98.0](https://github.com/bataak/spellchecker/compare/v1.97.0...v1.98.0) (2026-10-05)


### Features

* **deftip:** dock the definition pane into the error panel or a side column ([9ba3d9a](https://github.com/bataak/spellchecker/commit/9ba3d9a39a8c66ba441350dfb2187a2dd0b3d6ff))
* **deftip:** pin and drag the definition tip ([ed9def9](https://github.com/bataak/spellchecker/commit/ed9def9515f5544f05e2bdfae7cbfeb840596afd))
* **deftip:** show word definition on Ctrl+hover below the pointer ([b97d5d9](https://github.com/bataak/spellchecker/commit/b97d5d9d774fef0f3b746c415c9816cce74850fc))
* **deftip:** top-of-panel dock, drag out of dock, remembered pin, Shift to hold ([65adda0](https://github.com/bataak/spellchecker/commit/65adda09bd1b3f1ada58fca5ae9c867cb9b15fd7))


### Bug Fixes

* **lookup:** look up -гч agent nouns derived from verb stems ([e34e7f2](https://github.com/bataak/spellchecker/commit/e34e7f208ea1a37da8c0e7da542daba29a649574))
* **lookup:** look up -гч agent nouns derived from verb stems ([5ec1328](https://github.com/bataak/spellchecker/commit/5ec1328a5ff955c0a9c8a1a28bc5c5355f6099bc))
* **topbar:** keep status text and editor steady when markdown bar toggles ([975ad0a](https://github.com/bataak/spellchecker/commit/975ad0a4dbdb27ec67fb3359bc44fe0134882fe9))

## [1.97.0](https://github.com/bataak/spellchecker/compare/v1.96.0...v1.97.0) (2026-10-02)


### Features

* flag long dashes inside hyphenated dictionary names ([6d0f1ed](https://github.com/bataak/spellchecker/commit/6d0f1ed842e8ea649f7248288f20ad36a54d130b))
* **markdown:** turn -- and --- into en and em dashes in preview and office export ([ac95a66](https://github.com/bataak/spellchecker/commit/ac95a66db434f2f59a981a50c63cc2a4a12b3252))


### Bug Fixes

* **mobile:** stop iOS from zooming in when the editor gets focus ([0084d6d](https://github.com/bataak/spellchecker/commit/0084d6dbdcb0913228fa485503ddb55080f03e2f))
* **shortcuts:** copy with Ctrl+ё and flash the copy button on selection ([230c543](https://github.com/bataak/spellchecker/commit/230c543703e432412b6cc141295e1caa438a35d3))
* **toolbar:** open the template menu below its button on every screen ([549b4fd](https://github.com/bataak/spellchecker/commit/549b4fd4ddbce57ffa47d54eb6cc3126a0331d0f))
* **update:** reload to the latest version when a stale worker fails to load ([172eae2](https://github.com/bataak/spellchecker/commit/172eae258e80fbde5fcbee73d3ffc657a43f4d64))

## [1.96.0](https://github.com/bataak/spellchecker/compare/v1.95.1...v1.96.0) (2026-10-01)


### Features

* **export:** embed images in DOCX, ODT, LaTeX and PDF exports ([cd78c1b](https://github.com/bataak/spellchecker/commit/cd78c1bd2cab811e94faa745d78631f1af6edf37))
* **hint:** hide onboarding hints on touch devices ([80ea161](https://github.com/bataak/spellchecker/commit/80ea161402124a11a2f2ca3ae4b7a4189bfd2fb3))
* **markdown:** add a page break button that inserts \newpage ([003506d](https://github.com/bataak/spellchecker/commit/003506d45b65ab421110b9e41bff9d3f254aace0))
* **markdown:** show images in the preview from in-memory picks ([003506d](https://github.com/bataak/spellchecker/commit/003506d45b65ab421110b9e41bff9d3f254aace0))
* **preview:** resize images from their corners and rotate them in place ([40eb5d6](https://github.com/bataak/spellchecker/commit/40eb5d6a659602d26b8b04bcc9aad2c8ee009260))
* **print:** print markdown images, rotated and sized as written ([ccd8b7c](https://github.com/bataak/spellchecker/commit/ccd8b7c2d237e0e56b89a52d729337f224b6c51e))
* **slides:** place images on PPTX, ODP and printed slides ([7147604](https://github.com/bataak/spellchecker/commit/71476042aada1d63822468f89cf42d562d21a6eb))
* **toolbar:** list the application example before the minutes ([6fb54ac](https://github.com/bataak/spellchecker/commit/6fb54aca42153b56cf51c358efcd58c6fe011cc1))
* **toolbar:** rename list buttons and space list items like paragraphs ([d70bb97](https://github.com/bataak/spellchecker/commit/d70bb972e3f524b936f379644577f14c60dcda4f))


### Bug Fixes

* **export:** keep the caption after a signature fill line ([47b89d7](https://github.com/bataak/spellchecker/commit/47b89d78e6082df3ecfdfc6f95a921ad5b8e51bc))

## [1.95.1](https://github.com/bataak/spellchecker/compare/v1.95.0...v1.95.1) (2026-09-30)


### Bug Fixes

* **office:** split wide edits into word hunks across mixed-format runs ([6bd4565](https://github.com/bataak/spellchecker/commit/6bd45654d34cfdbc35ac31f4a87ad1662ab3f633))

## [1.95.0](https://github.com/bataak/spellchecker/compare/v1.94.0...v1.95.0) (2026-09-30)


### Features

* **export:** save markdown without fenced div lines ([060be95](https://github.com/bataak/spellchecker/commit/060be95b7bbbb91a8f5ce61bd2e9272ae8f364f6))
* **markdown:** render \today as the current date ([0051a5a](https://github.com/bataak/spellchecker/commit/0051a5a831281e8cc230ddde57243c5cbcbb65da))
* **print:** print presentations with two slides per A4 page ([369cb19](https://github.com/bataak/spellchecker/commit/369cb198254aa509cdd16cbdc38b35fca19f5ebb))
* **toolbar:** add align and signature buttons to the markdown toolbar ([05423c2](https://github.com/bataak/spellchecker/commit/05423c2ab7764591c89336d82cb1baa7ce0a9005))


### Bug Fixes

* **export:** initialize the export control before entering markdown mode ([8d9c1dc](https://github.com/bataak/spellchecker/commit/8d9c1dcc341de31fbd63d6a48dfd8b43588a44d6))
* **export:** keep paragraph and line spacing in aligned blocks ([a8ba544](https://github.com/bataak/spellchecker/commit/a8ba54424e780b5c47bffac33c1f34d110941d48))
* **toolbar:** keep a separate draft and caret for each template example ([d70df3c](https://github.com/bataak/spellchecker/commit/d70df3c91b3fa4acc7352177d2ccd6d65d3f2bd8))

## [1.94.0](https://github.com/bataak/spellchecker/compare/v1.93.0...v1.94.0) (2026-09-29)


### Features

* **print:** print documents in the ODT layout and break headings with a backslash ([4105031](https://github.com/bataak/spellchecker/commit/410503131dcc222671d614078ae7063825b8a7a5))


### Bug Fixes

* **layout:** align the markdown toolbar with the bottom toolbar ([395c377](https://github.com/bataak/spellchecker/commit/395c377b27dce4fc68783287028562bff9a7a59d))
* **preview:** keep the preview closed when returning to markdown mode ([57c9a86](https://github.com/bataak/spellchecker/commit/57c9a86a0cc8f28e7cf4298a4be5ee6870473fe2))
* **update:** wait for the new version before reloading ([88c35a3](https://github.com/bataak/spellchecker/commit/88c35a36d9d5e966e44866ccafc427cb081b8a72))

## [1.93.0](https://github.com/bataak/spellchecker/compare/v1.92.0...v1.93.0) (2026-09-29)


### Features

* open preview for md templates and add one-time onboarding hints ([28bb327](https://github.com/bataak/spellchecker/commit/28bb327a6ba65aa243f0819a3a1e5a247f053f5b))


### Bug Fixes

* **export:** add LaTeX preamble packages only when the document uses them ([eb956d9](https://github.com/bataak/spellchecker/commit/eb956d9a109382120f37f8ff7e7be78c8ec8b64e))
* **export:** unpack the TeX bundle without a blob worker ([2697343](https://github.com/bataak/spellchecker/commit/269734303e4910694129dedf78b0dc63835df30e))
* **hint:** reword the open file hint ([1ec2105](https://github.com/bataak/spellchecker/commit/1ec210565454d340aa6e11e047beaf4bc4d5faa5))
* **markdown:** do not treat a line break alone as markdown ([013962c](https://github.com/bataak/spellchecker/commit/013962c4edec785871cab4f7982ed09d675d96e8))

## [1.92.0](https://github.com/bataak/spellchecker/compare/v1.91.0...v1.92.0) (2026-09-28)


### Features

* **editor:** use a monospace font in markdown slots ([e31c8f5](https://github.com/bataak/spellchecker/commit/e31c8f5473a865c9453d9fc9d9e465e068ed8062))
* **export:** richer markdown export with example documents ([9f693b9](https://github.com/bataak/spellchecker/commit/9f693b90bc817ae627c00e4195f3d8d768f62d0d))
* **export:** save documents and presentations as PDF ([9e90a30](https://github.com/bataak/spellchecker/commit/9e90a3059da61cf8008bda233ba067282b074f21))
* **letter:** mark the signature block with a «Гарын үсэг» line ([618585c](https://github.com/bataak/spellchecker/commit/618585c36b49f4000a3130248ea69cb5eb4039f9))
* **markdown:** add H4 and letter case buttons to the toolbar ([07aedcc](https://github.com/bataak/spellchecker/commit/07aedcc53c339266628a50d28d99e8454f031c03))
* **markdown:** give the toolbar the full title row when it needs it ([ead9b5c](https://github.com/bataak/spellchecker/commit/ead9b5ca3a05a1f4e2615c29313bbb4c27dfa50d))
* **markdown:** mark fill-in lines with a run of underscores ([6d4b5fd](https://github.com/bataak/spellchecker/commit/6d4b5fdd103d147fa376a3a2eccfa788dd792587))
* **markdown:** support math formulas and LaTeX environments ([28d337d](https://github.com/bataak/spellchecker/commit/28d337dbc0a3549f2bf5c34f9ad76fd50531a285))


### Bug Fixes

* align the footer toolbar with the editor panel ([b5da1bb](https://github.com/bataak/spellchecker/commit/b5da1bbaa42768bc0ed47b5877edcc9f0714facf))
* align the page title with the editor panel ([188f356](https://github.com/bataak/spellchecker/commit/188f356fcd1bf4f30da1243329d9d59ef5196c98))
* **export:** keep words whole in Word and ODT tables ([a7e3d93](https://github.com/bataak/spellchecker/commit/a7e3d93cff9ec2aa57c7084ca6ab69aa659492a0))
* **export:** use the same page margins on every page ([fb186bb](https://github.com/bataak/spellchecker/commit/fb186bba0e6ca22dcbb6ae9445494874c6e8562f))
* **markdown:** escape only what would change the meaning when tidying ([14222c9](https://github.com/bataak/spellchecker/commit/14222c99330fbdf8b7a84bd9e2b5e231cbc6d39b))

## [1.91.0](https://github.com/bataak/spellchecker/compare/v1.90.1...v1.91.0) (2026-09-25)


### Features

* **export:** add Beamer output for presentations ([a381198](https://github.com/bataak/spellchecker/commit/a38119801d943bdaa1e9abbebb54e3cda29702bc))
* **export:** export documents as Word ([cd915e7](https://github.com/bataak/spellchecker/commit/cd915e7f8663ff84989ac78a57ea48382c291770))
* **export:** export markdown documents as LaTeX source ([2ce6137](https://github.com/bataak/spellchecker/commit/2ce6137d2232aeccdaaa80c5f63e3152615c63d3))
* **export:** export presentations as ODP and PPTX ([c8a9360](https://github.com/bataak/spellchecker/commit/c8a936069a4ba28066e18ac4e74bf4b68559aa6a))
* open the export dialog with Shift+click on Save ([4fcd587](https://github.com/bataak/spellchecker/commit/4fcd5879d540429f33c1663e02bf09065780c69d))
* reduce document templates to five slots ([d1524ff](https://github.com/bataak/spellchecker/commit/d1524ff89772733465c39cd8df4d407c448a8515))
* **stardict:** look up -с plurals by their singular form ([189ca27](https://github.com/bataak/spellchecker/commit/189ca27ddedb62a7a809339454d8a92cce11a162))


### Bug Fixes

* **export:** set code blocks and page header to 12 pt ([da30a5b](https://github.com/bataak/spellchecker/commit/da30a5b4143de6685eab796ce6875e1e3a0b07e6))
* **export:** use the complete ODT writer ([2cbb8c4](https://github.com/bataak/spellchecker/commit/2cbb8c4ebf72bb2b319ace3062173908d445532f))

## [1.90.1](https://github.com/bataak/spellchecker/compare/v1.90.0...v1.90.1) (2026-09-23)


### Bug Fixes

* **gutter:** scale line-number width with digit count ([c24f79b](https://github.com/bataak/spellchecker/commit/c24f79ba805b96ef7d527d2d629003c4ec39c187))


### Performance Improvements

* coalesce active-line updates per frame ([1c483f3](https://github.com/bataak/spellchecker/commit/1c483f3d37247e77ddf0dc83839ab1b8b7c542da))
* defer backdrop marks until scroll settles ([ca37fcc](https://github.com/bataak/spellchecker/commit/ca37fccdf4135fa198d8f6505cd158d9114d09cc))
* defer full recheck on large texts ([3924b4b](https://github.com/bataak/spellchecker/commit/3924b4b800af55652d643d16feb51418f11d7fd3))
* hit-test only marks in the chunk under the pointer ([6ebdb98](https://github.com/bataak/spellchecker/commit/6ebdb98280aa7e3e694af8b9a8996f0e8fb6d9c6))
* paint suggestion replacement before full recheck ([8f2511d](https://github.com/bataak/spellchecker/commit/8f2511d2077f05a7fefe20a3d3831d7bec379ced))
* reuse caret line for narrow-screen line info ([3074737](https://github.com/bataak/spellchecker/commit/30747371761436ff671f258ce5efe5d1a0d0abf9))
* skip redundant rebuild of mark-free chunks ([4e1dfb3](https://github.com/bataak/spellchecker/commit/4e1dfb3687605fbc1e9b370208a735f0ca375cde))
* tokenize once per render ([cb49b71](https://github.com/bataak/spellchecker/commit/cb49b7165592cb1d0403cdbe80ea1cb504083a22))

## [1.90.0](https://github.com/bataak/spellchecker/compare/v1.89.0...v1.90.0) (2026-09-21)


### Features

* **stardict:** separate file and folder buttons in the dictionary manager ([e060f25](https://github.com/bataak/spellchecker/commit/e060f253751056a13835db13407e3bd96db751eb))


### Bug Fixes

* **deftip:** keep the definition tip above the toolbar ([c490a7d](https://github.com/bataak/spellchecker/commit/c490a7da1094bf1b6fc4969e9e97774e4b9362e9))
* **popover:** clear the popover height cap before measuring its content ([eb7074b](https://github.com/bataak/spellchecker/commit/eb7074b87e13dee23d69116a97623b6c79af388e))
* **stardict:** use a subtle focus ring in the dictionary manager ([52d6d35](https://github.com/bataak/spellchecker/commit/52d6d35e57efd7cd450fff9a5f2103e80bf29ea7))

## [1.89.0](https://github.com/bataak/spellchecker/compare/v1.88.0...v1.89.0) (2026-09-21)


### Features

* **stardict:** show the dictionary manager shortcut on the definition button ([616dec8](https://github.com/bataak/spellchecker/commit/616dec85a8626f1530cb76804a2f85ac2e0a13e7))
* **toolbar:** describe long-press actions in button tooltips ([86db642](https://github.com/bataak/spellchecker/commit/86db64254ee19ea02f48865a799799fdd83e3083))

## [1.88.0](https://github.com/bataak/spellchecker/compare/v1.87.1...v1.88.0) (2026-09-21)


### Features

* **dictmenu:** open the spell-check dictionary menu with Ctrl+Shift+L ([4fdcae5](https://github.com/bataak/spellchecker/commit/4fdcae5f7175e3fe0b6f8df4e27323aa79b66abf))


### Bug Fixes

* **stardict:** shorten the missing dictionary files message ([7517792](https://github.com/bataak/spellchecker/commit/7517792c42292dac8c2a5ad86f74499377c55ff6))
* **stardict:** style the dictionary manager like the other dialogs ([94a4882](https://github.com/bataak/spellchecker/commit/94a4882bdf327714e51a6aff30e214be47ae85fb))

## [1.87.1](https://github.com/bataak/spellchecker/compare/v1.87.0...v1.87.1) (2026-09-20)


### Bug Fixes

* **stardict:** ignore punctuation at the edges of a selected word ([313280e](https://github.com/bataak/spellchecker/commit/313280ef01aab86e52bfce411229f1b1d70550d8))

## [1.87.0](https://github.com/bataak/spellchecker/compare/v1.86.0...v1.87.0) (2026-09-20)


### Features

* **stardict:** look up singular headwords for -чид plural nouns ([ea37fc9](https://github.com/bataak/spellchecker/commit/ea37fc97f940b6dd6fbbbb1937120158627b6b77))

## [1.86.0](https://github.com/bataak/spellchecker/compare/v1.85.0...v1.86.0) (2026-09-20)


### Features

* **toolbar:** remember horizontal scroll position across restarts ([532a4a6](https://github.com/bataak/spellchecker/commit/532a4a648109f5c847c56f2685c2281e70cf3e19))


### Bug Fixes

* **mobile:** keep keyboard open on toolbar taps and announce layout shifts ([b7bb0a4](https://github.com/bataak/spellchecker/commit/b7bb0a4c9588864c37df73ec51f962c11350ca3e))
* **popover:** keep popovers stable across keyboard and touch interactions ([faa95e0](https://github.com/bataak/spellchecker/commit/faa95e0d4706b02879150668fdf2cbb85283ca6c))

## [1.85.0](https://github.com/bataak/spellchecker/compare/v1.84.0...v1.85.0) (2026-09-20)


### Features

* **mobile:** float toolbar above on-screen keyboard while editing ([dfa7f0f](https://github.com/bataak/spellchecker/commit/dfa7f0fa6d8b2254ef9f4570861a64d669c60e81))


### Bug Fixes

* **mobile:** detect keyboard in installed PWA where layout viewport shrinks ([ea143fd](https://github.com/bataak/spellchecker/commit/ea143fd9514db89025341e828d897382d192a516))
* **mobile:** fit layout to the visual viewport while the keyboard is open ([c6af698](https://github.com/bataak/spellchecker/commit/c6af69802383d8fae1fa0c83a8d2bc821024a2e9))
* **mobile:** keep keyboard toolbar usable in installed PWA ([401bf12](https://github.com/bataak/spellchecker/commit/401bf121522217056c74dfb4610f75a6d2eccf9e))

## [1.84.0](https://github.com/bataak/spellchecker/compare/v1.83.0...v1.84.0) (2026-09-20)


### Features

* **mobile:** float toolbar above on-screen keyboard while editing ([888f9bc](https://github.com/bataak/spellchecker/commit/888f9bc754dbed524a89e3959d122942c3484d1e))

## [1.83.0](https://github.com/bataak/spellchecker/compare/v1.82.0...v1.83.0) (2026-09-19)


### Features

* **stardict:** resolve derived verbs and bare stems to infinitive headwords ([0c73cd5](https://github.com/bataak/spellchecker/commit/0c73cd51460407f43263a2d48c70baf7024391ac))

## [1.82.0](https://github.com/bataak/spellchecker/compare/v1.81.1...v1.82.0) (2026-09-19)


### Features

* **stardict:** resolve completive -чих forms to infinitive headwords ([e62e4ee](https://github.com/bataak/spellchecker/commit/e62e4ee55baf4ebd77596b211047cd2ebfc2f7c6))


### Bug Fixes

* **popover:** show definition dot on every suggestion with a definition ([ee37cab](https://github.com/bataak/spellchecker/commit/ee37cab73c67f18ef87052f2f2e5599e0a7fb820))

## [1.81.1](https://github.com/bataak/spellchecker/compare/v1.81.0...v1.81.1) (2026-09-18)


### Bug Fixes

* match the toolbar button to the keyboard shortcut on desktop ([37a91f9](https://github.com/bataak/spellchecker/commit/37a91f9ff8d107399e9d9d700eb349786dec020c))

## [1.81.0](https://github.com/bataak/spellchecker/compare/v1.80.4...v1.81.0) (2026-09-18)


### Features

* show suggestions or definitions from the toolbar button ([6f256e9](https://github.com/bataak/spellchecker/commit/6f256e9445fa957959710ab862dd8fb0f1a1a454))

## [1.80.4](https://github.com/bataak/spellchecker/compare/v1.80.3...v1.80.4) (2026-09-18)


### Bug Fixes

* stay silent when a word has no definition ([8fefdaf](https://github.com/bataak/spellchecker/commit/8fefdaf74c9b9e138894b0c9496ad4d2f0dcbde9))

## [1.80.3](https://github.com/bataak/spellchecker/compare/v1.80.2...v1.80.3) (2026-09-18)


### Bug Fixes

* keep the mobile definition panel anchored and on screen ([a3303da](https://github.com/bataak/spellchecker/commit/a3303da5c135c62e56f7aecbd8809bac6bf1f1b1))

## [1.80.2](https://github.com/bataak/spellchecker/compare/v1.80.1...v1.80.2) (2026-09-18)


### Bug Fixes

* fit the mobile definition panel within the viewport ([da0f802](https://github.com/bataak/spellchecker/commit/da0f802ce5ecff9b743a23c91f14ba017b1bb750))

## [1.80.1](https://github.com/bataak/spellchecker/compare/v1.80.0...v1.80.1) (2026-09-18)


### Bug Fixes

* clear the missing-definition notice after a few seconds ([7aaeb84](https://github.com/bataak/spellchecker/commit/7aaeb84da0a811e83efcea59ea30403f2aa21803))

## [1.80.0](https://github.com/bataak/spellchecker/compare/v1.79.0...v1.80.0) (2026-09-18)


### Features

* look up definitions for any word, on desktop and mobile ([01dbcd3](https://github.com/bataak/spellchecker/commit/01dbcd3552249e84960cce62186de267661dcee3))


### Bug Fixes

* group definition dots by dictionary headword ([75442f8](https://github.com/bataak/spellchecker/commit/75442f8603e1c0e9787b55b570caa9a6870b9424))


### Performance Improvements

* stream definitions from IndexedDB and load every StarDict ([9cfe588](https://github.com/bataak/spellchecker/commit/9cfe588c05eda70333c8252dcbc91c652ceacd79))

## [1.79.0](https://github.com/bataak/spellchecker/compare/v1.78.0...v1.79.0) (2026-09-16)


### Features

* **popover:** show dictionary definitions on suggestion dots ([f7df750](https://github.com/bataak/spellchecker/commit/f7df750d28feabd707baacc7a563d8afcdd835c2))
* **stardict:** add StarDict parser and loader ([a26ad30](https://github.com/bataak/spellchecker/commit/a26ad3083557188526289b4f32a162c0b4091810))
* **stardict:** derive infinitive headwords from verb stems ([c92e7ba](https://github.com/bataak/spellchecker/commit/c92e7badf8b408a4d33e03d84d9279911e63e103))
* **worker:** add dictionary lookup and define RPCs ([a9510da](https://github.com/bataak/spellchecker/commit/a9510dae7a53e5f6c144e9c494bbc6d664e95e71))


### Bug Fixes

* keep layout width independent of editor font scale ([ae44af8](https://github.com/bataak/spellchecker/commit/ae44af8968f05fbe0cb412cc850fc23d64dff353))

## [1.78.0](https://github.com/bataak/spellchecker/compare/v1.77.1...v1.78.0) (2026-09-15)


### Features

* **suggest:** skip words already accepted by the dictionary ([f919ccd](https://github.com/bataak/spellchecker/commit/f919ccd95eb1c7c268b9d9f5833d85b7f8a25983))

## [1.77.1](https://github.com/bataak/spellchecker/compare/v1.77.0...v1.77.1) (2026-09-07)


### Bug Fixes

* hide the backdrop trailer unless the text ends in a newline ([3063c0e](https://github.com/bataak/spellchecker/commit/3063c0e1c63a886d687dd34db0edd0c776cd422f))

## [1.77.0](https://github.com/bataak/spellchecker/compare/v1.76.1...v1.77.0) (2026-09-07)


### Features

* **dict:** add stems, шаах REP rules, and tighten N1 conditions ([b4ebfdb](https://github.com/bataak/spellchecker/commit/b4ebfdb17f2143a223a2585f253177831bcb380d))

## [1.76.1](https://github.com/bataak/spellchecker/compare/v1.76.0...v1.76.1) (2026-09-07)


### Bug Fixes

* read editor measure from a single source ([6e1cf89](https://github.com/bataak/spellchecker/commit/6e1cf89dbfb9a3d80e11f627bc4c02b85d426369))

## [1.76.0](https://github.com/bataak/spellchecker/compare/v1.75.1...v1.76.0) (2026-08-31)


### Features

* **dict:** update stems and add replacement pairs ([a0dfb3a](https://github.com/bataak/spellchecker/commit/a0dfb3a243c6d4a364c6f9da3bb34ef02597bcb8))


### Bug Fixes

* pin the ignore button below the suggestion list ([774af09](https://github.com/bataak/spellchecker/commit/774af0955442d6260ca0ae2181c52c50f1e3dbd3))

## [1.75.1](https://github.com/bataak/spellchecker/compare/v1.75.0...v1.75.1) (2026-08-31)


### Bug Fixes

* **markdown:** require flanking context for emphasis delimiters ([c1a58d5](https://github.com/bataak/spellchecker/commit/c1a58d572e2cda8f07d440f8dc6a66a3f9af4e6e))

## [1.75.0](https://github.com/bataak/spellchecker/compare/v1.74.0...v1.75.0) (2026-08-30)


### Features

* export documents as ODT with template framing ([898e327](https://github.com/bataak/spellchecker/commit/898e327af40be40582f9fd2289bb0e768a701a32))
* offer ASCII hyphen for long-dash abbreviation suffixes ([aa707c9](https://github.com/bataak/spellchecker/commit/aa707c9081b5c5a3243d6c5d348dfed1d28f35c6))


### Bug Fixes

* hold the app title for three seconds after clearing ([1a5227f](https://github.com/bataak/spellchecker/commit/1a5227f0a3fae4bbeefd2c34afef0650b73a367c))
* keep the suggestion popover usable when it does not fit ([d47e572](https://github.com/bataak/spellchecker/commit/d47e572e38431fb07cc7c9858217fb7878448a13))

## [1.74.0](https://github.com/bataak/spellchecker/compare/v1.73.0...v1.74.0) (2026-08-28)


### Features

* keep a draft per template and show the selector whenever the editor is focused ([0773426](https://github.com/bataak/spellchecker/commit/07734262ac7518ed9bcb296df77a1f255e1329d6))
* select example blocks on tap ([1341dde](https://github.com/bataak/spellchecker/commit/1341dde336ab1d9e0c2059e51f9fac29ab3750f6))


### Bug Fixes

* allow horizontal scrolling of the toolbar on touch devices ([c3afca5](https://github.com/bataak/spellchecker/commit/c3afca5d1e3545a30d460c3cdd096e11841e8a9d))

## [1.73.0](https://github.com/bataak/spellchecker/compare/v1.72.0...v1.73.0) (2026-08-22)


### Features

* add document templates ([8eab6f9](https://github.com/bataak/spellchecker/commit/8eab6f95bb7b8a76c7230e9a9d3e2543c79272f1))
* add format-independent document representation ([ce43f91](https://github.com/bataak/spellchecker/commit/ce43f912571f8bc7470dd977d03ef262635f6aa7))
* add formatting toolbar and export dialog ([8fe1111](https://github.com/bataak/spellchecker/commit/8fe11118a4528d5823887b5d725c6ab5f3587969))
* add markdown editing primitives ([4a4cc7a](https://github.com/bataak/spellchecker/commit/4a4cc7a3b804cb62d635e41288f5e981d3a7aef1))
* label template selector by purpose ([fe1d6e6](https://github.com/bataak/spellchecker/commit/fe1d6e6a7d0c49ab631390508c086271ab6e4bd3))
* parse bold italic and strikethrough markup ([52c8e1d](https://github.com/bataak/spellchecker/commit/52c8e1d7281477cda28b95edfee8f831d69072df))
* reveal layout control briefly on load ([83dbf84](https://github.com/bataak/spellchecker/commit/83dbf84af29dabada2dc3c5edfd3562af04085e8))


### Bug Fixes

* hang when a heading marker has no text ([4491070](https://github.com/bataak/spellchecker/commit/449107035199fcb1bcca2a8aecf052d376e2f91e))

## [1.72.0](https://github.com/bataak/spellchecker/compare/v1.71.0...v1.72.0) (2026-08-19)


### Features

* suggest space split for word-number tokens ([ac5a9f9](https://github.com/bataak/spellchecker/commit/ac5a9f9962b0ae167cffb90731bb604ae4112767))

## [1.71.0](https://github.com/bataak/spellchecker/compare/v1.70.2...v1.71.0) (2026-08-19)


### Features

* keep the opened file name across reloads ([5220b0e](https://github.com/bataak/spellchecker/commit/5220b0ec461d9baf7f4abb6af7bd1b582ffb936d))
* **markdown:** refine markdown detection and support file extension check ([6f00542](https://github.com/bataak/spellchecker/commit/6f00542065e1b205a43b4dd9b4c249f0466696db))
* reveal clipped toolbar buttons on first tap ([b6b1b17](https://github.com/bataak/spellchecker/commit/b6b1b178c5c71f529e435ac1daa7d9bd92804e15))
* show opened text file name in the status line ([c7413c2](https://github.com/bataak/spellchecker/commit/c7413c2c1bbc0e8746235f86339352d3e73b60d5))


### Bug Fixes

* keep .md extension when saving downloaded text ([417e5c1](https://github.com/bataak/spellchecker/commit/417e5c103af51105604d06cdede3f1dec1c2a288))
* keep the layout button clear of the editor scrollbar ([07dfd84](https://github.com/bataak/spellchecker/commit/07dfd84f5903fe0b69705c296aeceda8878d2888))

## [1.70.2](https://github.com/bataak/spellchecker/compare/v1.70.1...v1.70.2) (2026-08-18)


### Bug Fixes

* keep the layout button clear of the editor scrollbar ([0926300](https://github.com/bataak/spellchecker/commit/0926300bba06e5224f66c8b8109ee78e7c6b69ce))

## [1.70.1](https://github.com/bataak/spellchecker/compare/v1.70.0...v1.70.1) (2026-08-18)


### Bug Fixes

* **fonts:** declare 700 weight face and preload it instead of italic ([74f7828](https://github.com/bataak/spellchecker/commit/74f7828bbff76e57fcdf29444ec423493d54c620))
* hide the preview panel below the desktop breakpoint ([c7a23ba](https://github.com/bataak/spellchecker/commit/c7a23bad62c87fe29d28cdd850cb9c7ecfd29eff))


### Performance Improvements

* **fonts:** re-subset italic without hinting, match 400 coverage ([a89b299](https://github.com/bataak/spellchecker/commit/a89b299c592b85c8ff8b592b344fb5d4385084fc))

## [1.70.0](https://github.com/bataak/spellchecker/compare/v1.69.1...v1.70.0) (2026-08-18)


### Features

* add layout picker, markdown preview and PDF rendering ([d2bd226](https://github.com/bataak/spellchecker/commit/d2bd22654c2d2cc0571ac5cbfc58bde1ee420277))
* **suggest:** offer a space between a number and its unit ([9ad88e0](https://github.com/bataak/spellchecker/commit/9ad88e0dadfd47fc263e735c202caac240b5dbea))

## [1.69.1](https://github.com/bataak/spellchecker/compare/v1.69.0...v1.69.1) (2026-08-14)


### Bug Fixes

* **pdf:** drop soft hyphens when joining wrapped lines ([65af3cb](https://github.com/bataak/spellchecker/commit/65af3cb916cf175304662401c8ab778659fdbf92))
* **pdf:** strip control characters from extracted text ([15791df](https://github.com/bataak/spellchecker/commit/15791dfe11565d6e4ded6d73df1bdf2d86d26cfc))

## [1.69.0](https://github.com/bataak/spellchecker/compare/v1.68.0...v1.69.0) (2026-08-13)


### Features

* **dict:** update mn_MN to 2026.08.13 ([7503634](https://github.com/bataak/spellchecker/commit/750363450a23b971bb41774552940284ae50c0d9))

## [1.68.0](https://github.com/bataak/spellchecker/compare/v1.67.3...v1.68.0) (2026-08-11)


### Features

* check a bracketed abbreviation together with the suffix after it ([448728c](https://github.com/bataak/spellchecker/commit/448728c13aa6306efbcc197c2301a5780de08bef))


### Bug Fixes

* check a numeral together with its case ending ([383e8c6](https://github.com/bataak/spellchecker/commit/383e8c6e8b0b88b0b9b5ac40285c9c106b14eb23))

## [1.67.3](https://github.com/bataak/spellchecker/compare/v1.67.2...v1.67.3) (2026-08-11)


### Bug Fixes

* announce the copied error words without animating the status ([4c89ef5](https://github.com/bataak/spellchecker/commit/4c89ef5945784c6e1f56b19785b904b4391d1bb4))

## [1.67.2](https://github.com/bataak/spellchecker/compare/v1.67.1...v1.67.2) (2026-08-10)


### Bug Fixes

* do not copy when the editor is empty ([6adecf1](https://github.com/bataak/spellchecker/commit/6adecf151146b5a8b4fa2adcff576465b7fb995b))
* do not overwrite the clipboard when the editor is empty ([ab26ac0](https://github.com/bataak/spellchecker/commit/ab26ac07515eee269afce9fd0ee513f5536c1bad))

## [1.67.1](https://github.com/bataak/spellchecker/compare/v1.67.0...v1.67.1) (2026-08-09)


### Bug Fixes

* keep the PDF prepare notice on screen for three seconds ([cea8544](https://github.com/bataak/spellchecker/commit/cea8544809aa4f77d0b62b878b337f8a14952bc8))

## [1.67.0](https://github.com/bataak/spellchecker/compare/v1.66.1...v1.67.0) (2026-08-08)


### Features

* report progress while opening large pdfs ([42d4249](https://github.com/bataak/spellchecker/commit/42d4249474b89ff1e83d64cc952bc8b0e8dcf8fe))

## [1.66.1](https://github.com/bataak/spellchecker/compare/v1.66.0...v1.66.1) (2026-08-08)


### Bug Fixes

* pin pdfjs-dist to 5.4.624 so pdfs open on ios ([8c2a063](https://github.com/bataak/spellchecker/commit/8c2a063e3275c31849f8557f5b794b45f8017c62))

## [1.66.0](https://github.com/bataak/spellchecker/compare/v1.65.10...v1.66.0) (2026-08-08)


### Features

* tighten suggestion popover lifecycle ([b631850](https://github.com/bataak/spellchecker/commit/b6318508d5463e84131dc1dc77071f836f687745))

## [1.65.10](https://github.com/bataak/spellchecker/compare/v1.65.9...v1.65.10) (2026-08-08)


### Bug Fixes

* show the decode button for office documents ([91b68af](https://github.com/bataak/spellchecker/commit/91b68afb905b3816069c2fc9166da6055c06fe52))

## [1.65.9](https://github.com/bataak/spellchecker/compare/v1.65.8...v1.65.9) (2026-08-08)


### Bug Fixes

* offer and apply initial splits without altering letter case ([0284bd7](https://github.com/bataak/spellchecker/commit/0284bd784de3ff3cd93d16b37ac08a39f07e1339))

## [1.65.8](https://github.com/bataak/spellchecker/compare/v1.65.7...v1.65.8) (2026-08-08)


### Bug Fixes

* apply insertions that fall inside a replaced range ([21461c2](https://github.com/bataak/spellchecker/commit/21461c2b072020e54a63f35a562808eefcd3a76c))
* hold important status messages so stats do not overwrite them ([c9ca2ca](https://github.com/bataak/spellchecker/commit/c9ca2ca9dfaad141bbee563a89d3789c58419fe1))

## [1.65.7](https://github.com/bataak/spellchecker/compare/v1.65.6...v1.65.7) (2026-08-07)


### Bug Fixes

* split digit-letter compounds on both sides of the hyphen ([5e05611](https://github.com/bataak/spellchecker/commit/5e056115bb699385c74f70a72f860ca25c15c22b))

## [1.65.6](https://github.com/bataak/spellchecker/compare/v1.65.5...v1.65.6) (2026-08-07)


### Bug Fixes

* jump straight to the latest version on reload click ([370ee61](https://github.com/bataak/spellchecker/commit/370ee61901a27417b921baa6595caa698e9c9c94))

## [1.65.5](https://github.com/bataak/spellchecker/compare/v1.65.4...v1.65.5) (2026-08-07)


### Bug Fixes

* precache pdf.js so PDFs open offline ([a0aa9d9](https://github.com/bataak/spellchecker/commit/a0aa9d9b9bd9b17951cd04bd270215432f06031d))

## [1.65.4](https://github.com/bataak/spellchecker/compare/v1.65.3...v1.65.4) (2026-08-07)


### Bug Fixes

* cache pdf.js chunks at runtime for offline use ([f359d7c](https://github.com/bataak/spellchecker/commit/f359d7cc42b25e34ea617eee351438852514ba9a))

## [1.65.3](https://github.com/bataak/spellchecker/compare/v1.65.2...v1.65.3) (2026-08-07)


### Bug Fixes

* check for mojibake when opening an office document ([e42d1b2](https://github.com/bataak/spellchecker/commit/e42d1b2804ed72e541e9d13b76476d5c98d994a8))
* split conversion edits per word on equal-length lines ([ba52a68](https://github.com/bataak/spellchecker/commit/ba52a683a2929cf3382462a79460926fef02dfc3))

## [1.65.2](https://github.com/bataak/spellchecker/compare/v1.65.1...v1.65.2) (2026-08-07)


### Bug Fixes

* keep the caret and scroll position after conversion ([7deb648](https://github.com/bataak/spellchecker/commit/7deb6480fbf6c59b4717833a2009b506d4ba85e3))
* keep typographic quotes intact next to genuine Cyrillic ([84439c7](https://github.com/bataak/spellchecker/commit/84439c7e21ca540894396fe9a29da013b796f152))

## [1.65.1](https://github.com/bataak/spellchecker/compare/v1.65.0...v1.65.1) (2026-08-07)


### Performance Improvements

* narrow when the mojibake check runs while editing ([dcf418f](https://github.com/bataak/spellchecker/commit/dcf418fa06f47984e96430aa5e0fc9dec41e91a2))

## [1.65.0](https://github.com/bataak/spellchecker/compare/v1.64.4...v1.65.0) (2026-08-07)


### Features

* add an editor button that repairs mojibake Cyrillic text ([c4b6e54](https://github.com/bataak/spellchecker/commit/c4b6e541fd8a3993fc9715497562c468b9b2c75d))

## [1.64.4](https://github.com/bataak/spellchecker/compare/v1.64.3...v1.64.4) (2026-08-07)


### Bug Fixes

* convert Cyrillic letters encoded as non-letter symbols ([ceb33ff](https://github.com/bataak/spellchecker/commit/ceb33ff3b40983e0c9e9ffa6b08b6f98faba40ae))

## [1.64.3](https://github.com/bataak/spellchecker/compare/v1.64.2...v1.64.3) (2026-08-07)


### Bug Fixes

* read PDF text via the stream reader for Safari compatibility ([8af7d2e](https://github.com/bataak/spellchecker/commit/8af7d2ea80f840988fd80cc272675b3ba488f262))

## [1.64.2](https://github.com/bataak/spellchecker/compare/v1.64.1...v1.64.2) (2026-08-06)


### Bug Fixes

* repair mixed Unicode and mojibake text word by word ([ccf15de](https://github.com/bataak/spellchecker/commit/ccf15de2dd1971b296202292976013ce9f6f24d8))

## [1.64.1](https://github.com/bataak/spellchecker/compare/v1.64.0...v1.64.1) (2026-08-06)


### Bug Fixes

* use the pdfjs legacy build so PDF text extraction works in Safari ([4db7885](https://github.com/bataak/spellchecker/commit/4db7885674c2c3bc729a5620e4aae880023fdb0c))

## [1.64.0](https://github.com/bataak/spellchecker/compare/v1.63.0...v1.64.0) (2026-08-06)


### Features

* read text from PDF files with cp1251 and T2A encoding repair ([f8ca944](https://github.com/bataak/spellchecker/commit/f8ca944c6519e6ec85f107effb4107072eba6d29))

## [1.63.0](https://github.com/bataak/spellchecker/compare/v1.62.1...v1.63.0) (2026-08-06)


### Features

* show a reload control when the running bundle is out of date ([d6069d8](https://github.com/bataak/spellchecker/commit/d6069d865fd98c1876f51b750f75a87a6cba0597))

## [1.62.1](https://github.com/bataak/spellchecker/compare/v1.62.0...v1.62.1) (2026-08-06)


### Bug Fixes

* keep placeholder title larger than note on narrow screens ([066256a](https://github.com/bataak/spellchecker/commit/066256a653c4fedab0f433688889683b8ccf7d9d))

## [1.62.0](https://github.com/bataak/spellchecker/compare/v1.61.2...v1.62.0) (2026-08-05)


### Features

* refresh the Mongolian dictionary in the background when a newer version is published ([c46bf13](https://github.com/bataak/spellchecker/commit/c46bf1328d9b873a47d0f14cd724afc30eb4a7cc))

## [1.61.2](https://github.com/bataak/spellchecker/compare/v1.61.1...v1.61.2) (2026-08-03)


### Bug Fixes

* split words joined by long dashes or repeated hyphens ([79c8a54](https://github.com/bataak/spellchecker/commit/79c8a545d5dc592a01021e2b33e8760b3f5c1b24))

## [1.61.1](https://github.com/bataak/spellchecker/compare/v1.61.0...v1.61.1) (2026-08-03)


### Performance Improvements

* lazy-load office mode by extracting filename helper ([8a4c775](https://github.com/bataak/spellchecker/commit/8a4c7751dde091bb58421eff5113ae2ef3283b36))

## [1.61.0](https://github.com/bataak/spellchecker/compare/v1.60.0...v1.61.0) (2026-08-03)


### Features

* mention docx and pptx file checking in empty state tips ([34242cd](https://github.com/bataak/spellchecker/commit/34242cdd45bd202a6b060cac003224df97fe48c9))

## [1.60.0](https://github.com/bataak/spellchecker/compare/v1.59.0...v1.60.0) (2026-08-03)


### Features

* add bold weight to bundled editor serif ([6318f75](https://github.com/bataak/spellchecker/commit/6318f752c71620c9247612068c06c1e646640b38))


### Bug Fixes

* align backdrop and editor padding on narrow screens ([c9b70c0](https://github.com/bataak/spellchecker/commit/c9b70c03019226692bb9fa308b9c5743ae272439))

## [1.59.0](https://github.com/bataak/spellchecker/compare/v1.58.0...v1.59.0) (2026-08-03)


### Features

* bundle PT Serif Cyrillic subset for deterministic editor metrics ([9c44552](https://github.com/bataak/spellchecker/commit/9c44552ff3a8aaed7d2f7385fc18b4b4bbdc663b))
* preload and precache the editor webfont ([e302956](https://github.com/bataak/spellchecker/commit/e302956cd5c109ed6c8333bf18e9f9e3fe58d957))


### Bug Fixes

* pin editor font metrics and share line-height between editor and gutter ([cd82d97](https://github.com/bataak/spellchecker/commit/cd82d97562e8e37f0ed70d6fe83a22390f30275a))
* re-render backdrop after fonts finish loading ([6683348](https://github.com/bataak/spellchecker/commit/6683348fee7ce93e25d9d4a5cb51b48c7aecb8ce))

## [1.58.0](https://github.com/bataak/spellchecker/compare/v1.57.2...v1.58.0) (2026-08-03)


### Features

* show survey only on the seventh day of use ([74efff3](https://github.com/bataak/spellchecker/commit/74efff33b9396ed562fe831c0a5f2976df113f2e))

## [1.57.2](https://github.com/bataak/spellchecker/compare/v1.57.1...v1.57.2) (2026-08-02)


### Bug Fixes

* keep the visible result of word fields ([29ff360](https://github.com/bataak/spellchecker/commit/29ff3603d1489f076a1963e032794fa85f68d424))

## [1.57.1](https://github.com/bataak/spellchecker/compare/v1.57.0...v1.57.1) (2026-08-02)


### Bug Fixes

* keep trailing quotes and apostrophes out of words ([52c30eb](https://github.com/bataak/spellchecker/commit/52c30ebc704c24d4f7c04ef69c55d5acf01431e1))

## [1.57.0](https://github.com/bataak/spellchecker/compare/v1.56.1...v1.57.0) (2026-08-02)


### Features

* suggest inserting a space at a period inside a word ([209c522](https://github.com/bataak/spellchecker/commit/209c52282b11aee22cdb58fadbbab58f7f6e1446))

## [1.56.1](https://github.com/bataak/spellchecker/compare/v1.56.0...v1.56.1) (2026-08-02)


### Bug Fixes

* treat a period between letters as part of the word ([bcbd832](https://github.com/bataak/spellchecker/commit/bcbd8326d35f3ab24629431947fd97858f1b9ee4))

## [1.56.0](https://github.com/bataak/spellchecker/compare/v1.55.0...v1.56.0) (2026-08-02)


### Features

* support office documents, line numbers and code-aware checking ([0b85c45](https://github.com/bataak/spellchecker/commit/0b85c4548da4593ac71610afc3b1d37d2683b81a))

## [1.55.0](https://github.com/bataak/spellchecker/compare/v1.54.3...v1.55.0) (2026-07-31)


### Features

* add new stems and 40 REP pairs to mn_MN ([27af596](https://github.com/bataak/spellchecker/commit/27af596b3d5fa6457bf6aaef52da14fcff273857))

## [1.54.3](https://github.com/bataak/spellchecker/compare/v1.54.2...v1.54.3) (2026-07-31)


### Bug Fixes

* correct paste button tooltip wording ([4351de6](https://github.com/bataak/spellchecker/commit/4351de61e4fad26a239370b5811130cc13741dec))
* repaint error marks immediately after a selection delete ([dbd9505](https://github.com/bataak/spellchecker/commit/dbd950552ac0b42b729d5831dbcc9370c80a7f62))
* sync empty-state aria-hidden with visibility ([d7e096a](https://github.com/bataak/spellchecker/commit/d7e096af9e444cca8d79e6cc3e0ba1cf477ce7c5))

## [1.54.2](https://github.com/bataak/spellchecker/compare/v1.54.1...v1.54.2) (2026-07-27)


### Bug Fixes

* keep suggest submit button disabled from send until dialog closes ([c09fa2e](https://github.com/bataak/spellchecker/commit/c09fa2e3d73544b9027cb4b8c1b553e0f4002950))

## [1.54.1](https://github.com/bataak/spellchecker/compare/v1.54.0...v1.54.1) (2026-07-23)


### Bug Fixes

* prevent duplicate survey submission after success ([a364f5f](https://github.com/bataak/spellchecker/commit/a364f5f73a241349abd9ebf47adbc05684965c5d))

## [1.54.0](https://github.com/bataak/spellchecker/compare/v1.53.1...v1.54.0) (2026-07-23)


### Features

* add Толь link to toolbar ([68e1936](https://github.com/bataak/spellchecker/commit/68e1936a3bfd1c6ae330fee3da0f7a31f93854da))

## [1.53.1](https://github.com/bataak/spellchecker/compare/v1.53.0...v1.53.1) (2026-07-22)


### Bug Fixes

* return focus to editor when dictionary menu closes ([79b59c2](https://github.com/bataak/spellchecker/commit/79b59c23de9e54e11cab29d866f0ca6d5eee6711))

## [1.53.0](https://github.com/bataak/spellchecker/compare/v1.52.1...v1.53.0) (2026-07-22)


### Features

* choose active English dictionary (British / American) ([e9435ae](https://github.com/bataak/spellchecker/commit/e9435aef01eabb032dbe3eff4c3c7a19e1618c5c))

## [1.52.1](https://github.com/bataak/spellchecker/compare/v1.52.0...v1.52.1) (2026-07-20)


### Bug Fixes

* allow survey dialog scrolling on mobile ([4f3d9c3](https://github.com/bataak/spellchecker/commit/4f3d9c3239e38fb256a7b4d3ff48864cac9d06ab))
* correct survey validation message wording ([877a766](https://github.com/bataak/spellchecker/commit/877a76640fad31f98ad81279b22724ff5db053c0))

## [1.52.0](https://github.com/bataak/spellchecker/compare/v1.51.0...v1.52.0) (2026-07-20)


### Features

* open survey after idle delay in addition to finish signals ([f1cf12f](https://github.com/bataak/spellchecker/commit/f1cf12f471e56d50191553f20c3e08ddb243435e))

## [1.51.0](https://github.com/bataak/spellchecker/compare/v1.50.3...v1.51.0) (2026-07-18)


### Features

* add one-time satisfaction survey dialog ([9da04e7](https://github.com/bataak/spellchecker/commit/9da04e75f1fac7c653ec60572b5bc3772541cd44))

## [1.50.3](https://github.com/bataak/spellchecker/compare/v1.50.2...v1.50.3) (2026-07-15)


### Bug Fixes

* **suggest:** revert idle Turnstile prewarm (reload regression on iOS) ([1831eed](https://github.com/bataak/spellchecker/commit/1831eed8fcd1855db9108604727f697dbc88045c))

## [1.50.2](https://github.com/bataak/spellchecker/compare/v1.50.1...v1.50.2) (2026-07-15)


### Bug Fixes

* **suggest:** prewarm Turnstile challenge at idle to prevent iOS page kill ([854c9d4](https://github.com/bataak/spellchecker/commit/854c9d44dbe9590d79dd554cdfdc4317a3e8dea9))

## [1.50.1](https://github.com/bataak/spellchecker/compare/v1.50.0...v1.50.1) (2026-07-15)


### Bug Fixes

* **suggest:** prewarm Turnstile challenge at idle to prevent iOS page kill ([87209fd](https://github.com/bataak/spellchecker/commit/87209fd4c0c164ce5919fbc8ff9ae27caad72867))

## [1.50.0](https://github.com/bataak/spellchecker/compare/v1.49.2...v1.50.0) (2026-07-14)


### Features

* copy suggestion words via Ctrl+C and long-press ([caa1181](https://github.com/bataak/spellchecker/commit/caa118117360fe29d1788bda07b615d64c80ce2e))

## [1.49.2](https://github.com/bataak/spellchecker/compare/v1.49.1...v1.49.2) (2026-07-14)


### Bug Fixes

* scope Ctrl+C to suggestion words while dialog is open ([33ef1ab](https://github.com/bataak/spellchecker/commit/33ef1ab3deb34ed557008d8102d6508a9dec0961))

## [1.49.1](https://github.com/bataak/spellchecker/compare/v1.49.0...v1.49.1) (2026-07-13)


### Bug Fixes

* prevent backdrop mark drift when text ends with blank lines ([8248a9f](https://github.com/bataak/spellchecker/commit/8248a9f89dc60059d6c676e91f886ce2e148582f))

## [1.49.0](https://github.com/bataak/spellchecker/compare/v1.48.1...v1.49.0) (2026-07-11)


### Features

* rotate placeholder tips randomly ([d02e4e5](https://github.com/bataak/spellchecker/commit/d02e4e521051e15ea826beaf7a1ac0257b3cf8ab))

## [1.48.1](https://github.com/bataak/spellchecker/compare/v1.48.0...v1.48.1) (2026-07-10)


### Bug Fixes

* merge stems with a dropped vowel while keeping consonant-skip suffix handling ([b85356a](https://github.com/bataak/spellchecker/commit/b85356abcc983f350abba80a97661ce267d779b0))

## [1.48.0](https://github.com/bataak/spellchecker/compare/v1.47.0...v1.48.0) (2026-07-09)


### Features

* show font size controls on mobile toolbar ([d542081](https://github.com/bataak/spellchecker/commit/d5420818c22cceacbd594764e4a4a1d73760d49b))


### Bug Fixes

* prevent double-tap zoom on buttons and links ([c637ab9](https://github.com/bataak/spellchecker/commit/c637ab992639eb319a1fb868426e34028b149715))

## [1.47.0](https://github.com/bataak/spellchecker/compare/v1.46.2...v1.47.0) (2026-07-08)


### Features

* add morphology-based root dedup and extract testable helper modules ([2b26550](https://github.com/bataak/spellchecker/commit/2b26550ef686bd960bc2494b85fbc254aeb7b033))

## [1.46.2](https://github.com/bataak/spellchecker/compare/v1.46.1...v1.46.2) (2026-07-08)


### Bug Fixes

* cap consecutive single-char morphemes to prevent conflating distinct stems like Шилхинцэг/Шилгэнцэг ([2063267](https://github.com/bataak/spellchecker/commit/2063267d2b3053cd86b4ec34fb3551fcb0ebf7a2))

## [1.46.1](https://github.com/bataak/spellchecker/compare/v1.46.0...v1.46.1) (2026-07-08)


### Bug Fixes

* wrap submitted-words title count in muted count span ([2ab341a](https://github.com/bataak/spellchecker/commit/2ab341ac4060d0f937829f42bfbd8ebd2cde79b7))

## [1.46.0](https://github.com/bataak/spellchecker/compare/v1.45.0...v1.46.0) (2026-07-08)


### Features

* show word counts in suggest and ignore dialogs with consistent styling ([890f783](https://github.com/bataak/spellchecker/commit/890f7836ff46ade44b6b8375bcd0f8b67982e3f1))

## [1.45.0](https://github.com/bataak/spellchecker/compare/v1.44.0...v1.45.0) (2026-07-07)


### Features

* show word count in suggest label, red when over the limit ([cf61f6a](https://github.com/bataak/spellchecker/commit/cf61f6aba43e5bb56b7d604c9c11582eed50d9cb))

## [1.44.0](https://github.com/bataak/spellchecker/compare/v1.43.0...v1.44.0) (2026-07-07)


### Features

* add submitted-words view, morphology-based root dedup, and mobile long-press to suggest dialog ([063bfaf](https://github.com/bataak/spellchecker/commit/063bfafb5e9edebb648aa845bf2b54d516b3e814))
* style submitted-words view, clear-all button, and condensed mobile action row ([eb22f89](https://github.com/bataak/spellchecker/commit/eb22f898255640377deaa02233a934ad051ec548))


### Bug Fixes

* require letters in checkable tokens and pass isDashSuffix to suggest ([b76c34a](https://github.com/bataak/spellchecker/commit/b76c34a3bd4ae2bc243d359c22f3b7d15a31147d))

## [1.43.0](https://github.com/bataak/spellchecker/compare/v1.42.0...v1.43.0) (2026-07-06)


### Features

* **dict:** update mn_MN to 2026.07.06 (620149 stems, +14 REP rules) ([a5071fd](https://github.com/bataak/spellchecker/commit/a5071fdda0faeb25310d87f0a45b7407d0c3fbfc))
* prefill all error words and cap suggestions at 50 ([28d17ce](https://github.com/bataak/spellchecker/commit/28d17ce58147e6ac5e9d739d3711cd9c775b41cc))


### Bug Fixes

* keep suggest chip overflow cut at half a row on all devices ([a76e9e5](https://github.com/bataak/spellchecker/commit/a76e9e5713901e2656a054200f389cb66dc73a61))

## [1.42.0](https://github.com/bataak/spellchecker/compare/v1.41.0...v1.42.0) (2026-07-06)


### Features

* **dict:** update mn_MN to 2026.07.06 (620149 stems, +14 REP rules) ([a5071fd](https://github.com/bataak/spellchecker/commit/a5071fdda0faeb25310d87f0a45b7407d0c3fbfc))

## [1.41.0](https://github.com/bataak/spellchecker/compare/v1.40.0...v1.41.0) (2026-07-06)


### Features

* add help link and submitted-words link, refine suggest hint ([465af91](https://github.com/bataak/spellchecker/commit/465af91b66317a0bbb1094755f07a3d6c59b78f4))

## [1.40.0](https://github.com/bataak/spellchecker/compare/v1.39.1...v1.40.0) (2026-07-05)


### Features

* scrollable chip lists, unlimited prefill, and improved ignore dialog layout ([6cbafe7](https://github.com/bataak/spellchecker/commit/6cbafe74e9d31338150e59af4c123a0cf29372e3))

## [1.39.1](https://github.com/bataak/spellchecker/compare/v1.39.0...v1.39.1) (2026-07-05)


### Bug Fixes

* rename mobile toolbar ignore button to Үг алгасах ([7991fcf](https://github.com/bataak/spellchecker/commit/7991fcf64c0caad6c09b4d01e7a8fc10ba864f1a))

## [1.39.0](https://github.com/bataak/spellchecker/compare/v1.38.1...v1.39.0) (2026-07-05)


### Features

* add ignore-word feature with case-aware matching, management dialog, and import/export ([dd1a4ac](https://github.com/bataak/spellchecker/commit/dd1a4ac49b9cbf8910ebbabc28caf0cd5bc3e96f))

## [1.38.1](https://github.com/bataak/spellchecker/compare/v1.38.0...v1.38.1) (2026-07-05)


### Bug Fixes

* don't hijack keyboard shortcuts when form inputs are focused ([89ee404](https://github.com/bataak/spellchecker/commit/89ee4047968ceaf61c346079367fbc2da5abc548))

## [1.38.0](https://github.com/bataak/spellchecker/compare/v1.37.0...v1.38.0) (2026-07-05)


### Features

* refine suggestion form layout and Enter submission ([0df34af](https://github.com/bataak/spellchecker/commit/0df34aff00c930d43c7683d289353267b5c4687d))

## [1.37.0](https://github.com/bataak/spellchecker/compare/v1.36.0...v1.37.0) (2026-07-05)


### Features

* match suggestion input font size to editor on desktop ([920d24a](https://github.com/bataak/spellchecker/commit/920d24a2c6408f768dafe1fd7e885a0fa2df94f2))

## [1.36.0](https://github.com/bataak/spellchecker/compare/v1.35.0...v1.36.0) (2026-07-05)


### Features

* remove word input placeholder ([35b72c0](https://github.com/bataak/spellchecker/commit/35b72c036620e0c5a40a95413c2bdf71c3d35e56))

## [1.35.0](https://github.com/bataak/spellchecker/compare/v1.34.1...v1.35.0) (2026-07-05)


### Features

* restore placeholder in word input matching main editor style ([d837dc9](https://github.com/bataak/spellchecker/commit/d837dc937eae92cc88b3d1f0bf7ac48f546262f3))

## [1.34.1](https://github.com/bataak/spellchecker/compare/v1.34.0...v1.34.1) (2026-07-05)


### Bug Fixes

* resolve merge conflict markers in suggest.js ([9e73039](https://github.com/bataak/spellchecker/commit/9e73039684e792627817b8c7e60e855fbfd8ca1c))

## [1.34.0](https://github.com/bataak/spellchecker/compare/v1.33.0...v1.34.0) (2026-07-05)


### Features

* switch Turnstile to invisible mode ([0ce7103](https://github.com/bataak/spellchecker/commit/0ce71037f04d87039622a0203ddd92ce73f9aea1))

## [1.33.0](https://github.com/bataak/spellchecker/compare/v1.32.0...v1.33.0) (2026-07-04)


### Features

* prefill error words as chips, mobile fullscreen form ([1865525](https://github.com/bataak/spellchecker/commit/18655254dcafb7e5444c9095949a9a0f0d3c9cc1))

## [1.32.0](https://github.com/bataak/spellchecker/compare/v1.31.0...v1.32.0) (2026-07-04)


### Features

* support multiple word chips in suggestion form ([31bc41f](https://github.com/bataak/spellchecker/commit/31bc41f3fd8b9c6a2a600c8a2f78297eedb62836))

## [1.31.0](https://github.com/bataak/spellchecker/compare/v1.30.0...v1.31.0) (2026-07-04)


### Features

* add word suggestion form with Turnstile verification ([d6eccc8](https://github.com/bataak/spellchecker/commit/d6eccc85146a46c9fe495f1be579cb6348ed464e))
* add word suggestion links to error panel and toolbar ([1a54a83](https://github.com/bataak/spellchecker/commit/1a54a8384a8b6735a32c4df54da241c1953fd3a0))

## [1.30.0](https://github.com/bataak/spellchecker/compare/v1.29.0...v1.30.0) (2026-07-04)


### Features

* add word submission link to toolbar for mobile ([9d59d88](https://github.com/bataak/spellchecker/commit/9d59d8843a9989a7549d16480e2e5325b6d218f0))

## [1.29.0](https://github.com/bataak/spellchecker/compare/v1.28.2...v1.29.0) (2026-07-04)


### Features

* add new word submission link to error panel footer ([18bbc7c](https://github.com/bataak/spellchecker/commit/18bbc7c19b0cf7912e37b27c2c2a7a4c97efe5b8))

## [1.28.2](https://github.com/bataak/spellchecker/compare/v1.28.1...v1.28.2) (2026-07-04)


### Bug Fixes

* contain editor overscroll so touch scroll doesn't move the page on iOS ([4c97579](https://github.com/bataak/spellchecker/commit/4c975792780334094165011f95f7afdefee55a0c))

## [1.28.1](https://github.com/bataak/spellchecker/compare/v1.28.0...v1.28.1) (2026-07-04)


### Bug Fixes

* surface batch-check progress and format status counts ([5d29ac0](https://github.com/bataak/spellchecker/commit/5d29ac05536df99b3470789f17373f687fd1c370))

## [1.28.0](https://github.com/bataak/spellchecker/compare/v1.27.0...v1.28.0) (2026-07-03)


### Features

* two-tier draft storage, windowed rendering, revert status effect ([5d81cb0](https://github.com/bataak/spellchecker/commit/5d81cb0c735b7c224b660177b8e5b020f75061f0))


### Bug Fixes

* restore status reveal effect styles ([faf2d55](https://github.com/bataak/spellchecker/commit/faf2d5545eebbfb25daba522e3f23742faf6f324))

## [1.27.0](https://github.com/bataak/spellchecker/compare/v1.26.16...v1.27.0) (2026-07-03)


### Features

* move clear shortcut to Ctrl+Shift+Backspace and harden core logic ([9fcdc42](https://github.com/bataak/spellchecker/commit/9fcdc42ef1122a2a373f7bf4d4c999d3f551be27))

## [1.26.16](https://github.com/bataak/spellchecker/compare/v1.26.15...v1.26.16) (2026-07-03)


### Bug Fixes

* do not flag cyrillic words when the mn dictionary is unavailable ([ac6ef36](https://github.com/bataak/spellchecker/commit/ac6ef3634a4412cda5e94692b0f1b52a07c2f3e4))


### Performance Improvements

* start mongolian checking as soon as mn_MN loads ([4d0dea2](https://github.com/bataak/spellchecker/commit/4d0dea29bdcdb5fd9ad6e14ab273531f88ce50e6))

## [1.26.15](https://github.com/bataak/spellchecker/compare/v1.26.14...v1.26.15) (2026-07-03)


### Bug Fixes

* serve wasm from precache offline via cache-first fetch ([c00d4ba](https://github.com/bataak/spellchecker/commit/c00d4badbde8230b1a4316a5175033c7367bc073))

## [1.26.14](https://github.com/bataak/spellchecker/compare/v1.26.13...v1.26.14) (2026-07-02)


### Bug Fixes

* detect gzip by magic bytes, not filename ([7f0a987](https://github.com/bataak/spellchecker/commit/7f0a9873bbc4a1c49f3abf90182fd81dcc9a880f))
* fail safe when a gz dictionary is missing or malformed ([dbd72e9](https://github.com/bataak/spellchecker/commit/dbd72e9bfc9865d73918ffa10dde10a195ec23aa))

## [1.26.13](https://github.com/bataak/spellchecker/compare/v1.26.12...v1.26.13) (2026-07-02)


### Bug Fixes

* load dicts from precache with ignoreSearch offline ([b5df2d1](https://github.com/bataak/spellchecker/commit/b5df2d13a2fbda0574624233f58f9e4a730b6393))

## [1.26.12](https://github.com/bataak/spellchecker/compare/v1.26.11...v1.26.12) (2026-07-02)


### Bug Fixes

* remove redundant dict runtimeCaching route ([cd9e191](https://github.com/bataak/spellchecker/commit/cd9e1919771b9e6c5d20f9490b96c91b3c9f530f))

## [1.26.11](https://github.com/bataak/spellchecker/compare/v1.26.10...v1.26.11) (2026-07-02)


### Bug Fixes

* restore paste fallback hint on newer ios ([0c24ae3](https://github.com/bataak/spellchecker/commit/0c24ae34debfe104b94180010d855af7ceb35205))

## [1.26.10](https://github.com/bataak/spellchecker/compare/v1.26.9...v1.26.10) (2026-07-02)


### Bug Fixes

* restore native paste callout over paste button ([83bbe30](https://github.com/bataak/spellchecker/commit/83bbe30e0743348a070230b9faad084c169dd28c))

## [1.26.9](https://github.com/bataak/spellchecker/compare/v1.26.8...v1.26.9) (2026-07-01)


### Bug Fixes

* move placeholder out of editor-wrap so it fades in place without shifting when error panel opens ([025b378](https://github.com/bataak/spellchecker/commit/025b378d99782444911b436ae82335e709293601))

## [1.26.8](https://github.com/bataak/spellchecker/compare/v1.26.7...v1.26.8) (2026-07-01)


### Bug Fixes

* hide placeholder on first character instead of waiting for separator input ([7fbc0b8](https://github.com/bataak/spellchecker/commit/7fbc0b8b392579f04f88942c1d4c344ee13dfa72))

## [1.26.7](https://github.com/bataak/spellchecker/compare/v1.26.6...v1.26.7) (2026-07-01)


### Bug Fixes

* call file input click before decorative trigger to preserve user activation on Ctrl+O ([1442497](https://github.com/bataak/spellchecker/commit/1442497433eb51dc7fec55b2eea00abe54cda5d3))

## [1.26.6](https://github.com/bataak/spellchecker/compare/v1.26.5...v1.26.6) (2026-07-01)


### Bug Fixes

* defer booting class removal until after text restore to stop placeholder flash on refresh ([33ff248](https://github.com/bataak/spellchecker/commit/33ff248a2a9b54b20d44021f41c1e5709fdc58d3))

## [1.26.5](https://github.com/bataak/spellchecker/compare/v1.26.4...v1.26.5) (2026-07-01)


### Bug Fixes

* drive empty-state via value length instead of :placeholder-shown to stop flicker during IME composition ([d5462ff](https://github.com/bataak/spellchecker/commit/d5462ff63351413f1ccb117021949c780b543c2f))

## [1.26.4](https://github.com/bataak/spellchecker/compare/v1.26.3...v1.26.4) (2026-07-01)


### Bug Fixes

* remove booting class in main.js as fallback to restore placeholder ([c84fabc](https://github.com/bataak/spellchecker/commit/c84fabc4eaef00db830bf4975c44627185d442cc))

## [1.26.3](https://github.com/bataak/spellchecker/compare/v1.26.2...v1.26.3) (2026-07-01)


### Bug Fixes

* open file synchronously on Ctrl+O in Firefox to preserve user activation ([20e9c71](https://github.com/bataak/spellchecker/commit/20e9c7108d5405e55c466770b6567870164d6d63))

## [1.26.2](https://github.com/bataak/spellchecker/compare/v1.26.1...v1.26.2) (2026-07-01)


### Bug Fixes

* suppress empty-state placeholder flash on reload ([216b01f](https://github.com/bataak/spellchecker/commit/216b01f2b1a3acd4e07291e63e01c20ed3342701))

## [1.26.1](https://github.com/bataak/spellchecker/compare/v1.26.0...v1.26.1) (2026-07-01)


### Bug Fixes

* ignore soft hyphen (U+00AD) via IGNORE directive ([db184dc](https://github.com/bataak/spellchecker/commit/db184dca92c72e5952d95d6aacddd7ea97dd55a5))
* treat soft hyphen (U+00AD) as word-continuation in tokenizer ([b16ca1e](https://github.com/bataak/spellchecker/commit/b16ca1e3b9ec3de9cf85664e877b07384c460dd1))

## [1.26.0](https://github.com/bataak/spellchecker/compare/v1.25.0...v1.26.0) (2026-06-29)


### Features

* dash-suffix parity for en/em dash, scale suggestion count ([e59d572](https://github.com/bataak/spellchecker/commit/e59d572504c711a011fa83a316724af72417193c))

## [1.25.0](https://github.com/bataak/spellchecker/compare/v1.24.7...v1.25.0) (2026-06-29)


### Features

* coordinate clear/save toolbar snap, rename rule link ([5ef7f39](https://github.com/bataak/spellchecker/commit/5ef7f3921cc8002ed8df7594dcc6fa32a41825e3))

## [1.24.7](https://github.com/bataak/spellchecker/compare/v1.24.6...v1.24.7) (2026-06-28)


### Bug Fixes

* restore readText paste flow broken by pre-focus ([efe54c6](https://github.com/bataak/spellchecker/commit/efe54c6d44d1b7ba6c9b3821b84faa595ccd67fb))

## [1.24.6](https://github.com/bataak/spellchecker/compare/v1.24.5...v1.24.6) (2026-06-28)


### Bug Fixes

* guide native paste on touch when clipboard read is blocked ([13d57c0](https://github.com/bataak/spellchecker/commit/13d57c02834d128ff178c0585b1d3b437eea7481))

## [1.24.5](https://github.com/bataak/spellchecker/compare/v1.24.4...v1.24.5) (2026-06-28)


### Bug Fixes

* show paste guidance in status bar when clipboard read fails ([c9d2be9](https://github.com/bataak/spellchecker/commit/c9d2be91ce21bf4e8be34245508ba7b2983659cf))

## [1.24.4](https://github.com/bataak/spellchecker/compare/v1.24.3...v1.24.4) (2026-06-27)


### Bug Fixes

* route ios paste to native menu after clipboard read is blocked ([43f8f5d](https://github.com/bataak/spellchecker/commit/43f8f5deb9ff940aa34a824bfd77ce4493947383))

## [1.24.3](https://github.com/bataak/spellchecker/compare/v1.24.2...v1.24.3) (2026-06-27)


### Bug Fixes

* retry clipboard read after ios paste permission grant ([b315785](https://github.com/bataak/spellchecker/commit/b315785bc43e69bdee75d60de406ef32a12f573b))

## [1.24.2](https://github.com/bataak/spellchecker/compare/v1.24.1...v1.24.2) (2026-06-27)


### Bug Fixes

* graceful paste fallback when clipboard read is blocked ([c5ea370](https://github.com/bataak/spellchecker/commit/c5ea370235e38cb4d971526799354d18be67de49))

## [1.24.1](https://github.com/bataak/spellchecker/compare/v1.24.0...v1.24.1) (2026-06-27)


### Bug Fixes

* focus editor before clipboard read for ios 26 paste ([3e5e0ce](https://github.com/bataak/spellchecker/commit/3e5e0ce113deeb4437b322bc300a17b101d9e0e3))

## [1.24.0](https://github.com/bataak/spellchecker/compare/v1.23.3...v1.24.0) (2026-06-26)


### Features

* show repeat-count badge in error panel ([fbcd5eb](https://github.com/bataak/spellchecker/commit/fbcd5eb95ddb48e9f5e6c206af3c4f4cadc40485))

## [1.23.3](https://github.com/bataak/spellchecker/compare/v1.23.2...v1.23.3) (2026-06-25)


### Bug Fixes

* drop clear-button snap anchor in toolbar ([9c8a567](https://github.com/bataak/spellchecker/commit/9c8a5679995d9ee797cfbf005bd464b530f20ba4))

## [1.23.2](https://github.com/bataak/spellchecker/compare/v1.23.1...v1.23.2) (2026-06-25)


### Bug Fixes

* guard against iOS smart-delete merging adjacent words ([c7636fb](https://github.com/bataak/spellchecker/commit/c7636fb0b43f2b96126f8ce8522ba4640026ae54))

## [1.23.1](https://github.com/bataak/spellchecker/compare/v1.23.0...v1.23.1) (2026-06-25)


### Bug Fixes

* keep replace-all for whole hyphenated tokens ([38fcc41](https://github.com/bataak/spellchecker/commit/38fcc41de45330f831374cb89d1cf4b3652f1050))

## [1.23.0](https://github.com/bataak/spellchecker/compare/v1.22.0...v1.23.0) (2026-06-25)


### Features

* mobile toolbar snap and long-press error-word copy ([2084578](https://github.com/bataak/spellchecker/commit/208457820be6921afedda0210e232416bd3dd785))

## [1.22.0](https://github.com/bataak/spellchecker/compare/v1.21.0...v1.22.0) (2026-06-24)


### Features

* js proximity snap for mobile toolbar ([2705020](https://github.com/bataak/spellchecker/commit/2705020f4f3df9757f9cf6829662729175baaecc))

## [1.21.0](https://github.com/bataak/spellchecker/compare/v1.20.0...v1.21.0) (2026-06-24)


### Features

* soft snap mobile toolbar to clear button ([7d45138](https://github.com/bataak/spellchecker/commit/7d45138e750a5815252c99d12a281d1052012853))

## [1.20.0](https://github.com/bataak/spellchecker/compare/v1.19.1...v1.20.0) (2026-06-24)


### Features

* scroll mobile toolbar to clear button on load ([eef8f3b](https://github.com/bataak/spellchecker/commit/eef8f3bed4f4260da39974688e2e802e8cb57479))

## [1.19.1](https://github.com/bataak/spellchecker/compare/v1.19.0...v1.19.1) (2026-06-24)


### Bug Fixes

* show error count and list only after all dictionaries load ([e762610](https://github.com/bataak/spellchecker/commit/e7626103bed76dfc6a42b89bee25789cc479096c))

## [1.19.0](https://github.com/bataak/spellchecker/compare/v1.18.0...v1.19.0) (2026-06-24)


### Features

* refine status UI and error panel, fix copy and caret behavior ([3f60f20](https://github.com/bataak/spellchecker/commit/3f60f20fc564c963fe7ab6542f403d0bc040c7f8))

## [1.18.0](https://github.com/bataak/spellchecker/compare/v1.17.0...v1.18.0) (2026-06-24)


### Features

* move error count to panel on desktop, animate status messages ([752b419](https://github.com/bataak/spellchecker/commit/752b419a945fec834aeddc55fdc676a799173148))

## [1.17.0](https://github.com/bataak/spellchecker/compare/v1.16.0...v1.17.0) (2026-06-24)


### Features

* move error count to panel title and animate status messages ([099e02c](https://github.com/bataak/spellchecker/commit/099e02cc5451b180030a9f1ea6b7b764845d2f25))

## [1.16.0](https://github.com/bataak/spellchecker/compare/v1.15.1...v1.16.0) (2026-06-24)


### Features

* move error count to panel title and animate status messages ([fed7c73](https://github.com/bataak/spellchecker/commit/fed7c734a0395f1d7bfe891b42af9964068405e8))

## [1.15.1](https://github.com/bataak/spellchecker/compare/v1.15.0...v1.15.1) (2026-06-24)


### Performance Improvements

* move hunspell to web worker for non-blocking spell-check ([41f05b8](https://github.com/bataak/spellchecker/commit/41f05b88d751656b6feb11ea0de15cdab902817b))

## [1.15.0](https://github.com/bataak/spellchecker/compare/v1.14.0...v1.15.0) (2026-06-23)


### Features

* switch dictionaries to versioned gzip with native decompression ([6c8023f](https://github.com/bataak/spellchecker/commit/6c8023fd14cf850d717363ff7f10fb0eea396741))

## [1.14.0](https://github.com/bataak/spellchecker/compare/v1.13.0...v1.14.0) (2026-06-23)


### Features

* improve editor caret handling for paste, reload, and error panel ([28a4ebf](https://github.com/bataak/spellchecker/commit/28a4ebf74e61a64e7fa1900629cfb88a8f0a2dea))

## [1.13.0](https://github.com/bataak/spellchecker/compare/v1.12.1...v1.13.0) (2026-06-23)


### Features

* reflect clean state in error panel title ([4285966](https://github.com/bataak/spellchecker/commit/4285966578b0cd3671021691d3bba7213543dbd8))

## [1.12.1](https://github.com/bataak/spellchecker/compare/v1.12.0...v1.12.1) (2026-06-22)


### Bug Fixes

* downgrade hunspell engine to 1.7.2 for correct suggestions ([3273073](https://github.com/bataak/spellchecker/commit/327307338bc73793d62467977d3cdd04658c3d4a))

## [1.12.0](https://github.com/bataak/spellchecker/compare/v1.11.0...v1.12.0) (2026-06-22)


### Features

* add desktop error-word panel and related editor fixes ([d8b0aa0](https://github.com/bataak/spellchecker/commit/d8b0aa0fe963826696c880a45375dbccfdb921de))

## [1.11.0](https://github.com/bataak/spellchecker/compare/v1.10.0...v1.11.0) (2026-06-22)


### Features

* add desktop error-word panel with copy and jump-to-word ([9d16747](https://github.com/bataak/spellchecker/commit/9d16747039e2afcccd1ea755fcb7f002a2c0b63a))

## [1.10.0](https://github.com/bataak/spellchecker/compare/v1.9.5...v1.10.0) (2026-06-22)


### Features

* **suggest:** close popover on deliberate editor scroll ([bba1200](https://github.com/bataak/spellchecker/commit/bba120061511d96c3236455268f38106ba0eec5a))

## [1.9.5](https://github.com/bataak/spellchecker/compare/v1.9.4...v1.9.5) (2026-06-21)


### Bug Fixes

* **suggest:** switch to rotemdan prebuilt wasm for speed ([ae58a3f](https://github.com/bataak/spellchecker/commit/ae58a3f2dee3fa61e5ee2179d0bfc2ec24eaee76))

## [1.9.4](https://github.com/bataak/spellchecker/compare/v1.9.3...v1.9.4) (2026-06-21)


### Bug Fixes

* **suggest:** vendor -O0 hunspell build, drop case-fallback ([2fe420f](https://github.com/bataak/spellchecker/commit/2fe420f994aeea5906c4b232a952973201ac23a8))

## [1.9.3](https://github.com/bataak/spellchecker/compare/v1.9.2...v1.9.3) (2026-06-20)


### Bug Fixes

* **suggest:** fall back to lowercase for Cyrillic uppercase words ([4291f2b](https://github.com/bataak/spellchecker/commit/4291f2b20ab8964c74ae129beed2b00f13a84e45))

## [1.9.2](https://github.com/bataak/spellchecker/compare/v1.9.1...v1.9.2) (2026-06-20)


### Bug Fixes

* **pwa:** add standard mobile-web-app-capable meta tag ([73520c1](https://github.com/bataak/spellchecker/commit/73520c1ba1412efcc6798c5b163eaf8208699019))

## [1.9.1](https://github.com/bataak/spellchecker/compare/v1.9.0...v1.9.1) (2026-06-20)


### Bug Fixes

* **offline:** show readiness on first load + collapsible version ([efa01f8](https://github.com/bataak/spellchecker/commit/efa01f840cd6852e7059a7b776a4314013e88511))

## [1.9.0](https://github.com/bataak/spellchecker/compare/v1.8.1...v1.9.0) (2026-06-20)


### Features

* **ui:** collapsible version label in toolbar ([adf111e](https://github.com/bataak/spellchecker/commit/adf111ed041e6b1e988f5dd85ee470c2aba420c8))

## [1.8.1](https://github.com/bataak/spellchecker/compare/v1.8.0...v1.8.1) (2026-06-20)


### Bug Fixes

* **spell:** vendor rebuilt hunspell.wasm with full suggestions ([60c48a0](https://github.com/bataak/spellchecker/commit/60c48a04e185aee4f9caab1a14ece1be301a3937))

## [1.8.0](https://github.com/bataak/spellchecker/compare/v1.7.2...v1.8.0) (2026-06-19)


### Features

* show dictionary version in footer ([c6d88d0](https://github.com/bataak/spellchecker/commit/c6d88d06c4c1f26ea97570e2a627d74ef8c523e6))

## [1.7.2](https://github.com/bataak/spellchecker/compare/v1.7.1...v1.7.2) (2026-06-18)


### Bug Fixes

* drop offline network requests and reword readiness status ([a8f1d83](https://github.com/bataak/spellchecker/commit/a8f1d83261fcd60fe1b9a361d0f32d5908faabf6))

## [1.7.1](https://github.com/bataak/spellchecker/compare/v1.7.0...v1.7.1) (2026-06-18)


### Bug Fixes

* prevent blank offline launch and make readiness check accurate ([4c1f8cb](https://github.com/bataak/spellchecker/commit/4c1f8cb8d15c7096ed087e93b8dea8a3c4931a9f))

## [1.7.0](https://github.com/bataak/spellchecker/compare/v1.6.4...v1.7.0) (2026-06-18)


### Features

* add keyboard shortcuts with OS-aware hints ([7139f57](https://github.com/bataak/spellchecker/commit/7139f57b442e0cbdaf41a4ba6b9d54ee28ee477e))
* in-place save on Chrome, Open button everywhere, faster CI ([e1bbec0](https://github.com/bataak/spellchecker/commit/e1bbec0a72a10b94702b6086e6494afb94916c13))
* native undo/redo for programmatic edits ([d6b9621](https://github.com/bataak/spellchecker/commit/d6b96219d46e5884ae41f6f82c127fa9bd863462))
* offline support, iOS safe-area, Open button, renamed home label ([4b44a9f](https://github.com/bataak/spellchecker/commit/4b44a9f395910e54b2cc5d73cbb2555ab7b845a4))
* persistence, installable PWA, dictionary-driven hyphen checks, and UI polish ([cd3875f](https://github.com/bataak/spellchecker/commit/cd3875f49fdbbd2b3fa08b0fb21adfac5bc13a87))
* reliable offline PWA via durable storage and readiness indicator ([964d1b2](https://github.com/bataak/spellchecker/commit/964d1b294f8b0d2382292515325c967fdde56b10))
* remember opened file name for save, add drag-and-drop open ([428943a](https://github.com/bataak/spellchecker/commit/428943ad2e07ddace0b08d5eecb292aaf6527c63))
* show app version in toolbar from package.json ([d645a9a](https://github.com/bataak/spellchecker/commit/d645a9a80882a3743bce411e019c7b135bee8fc2))
* show hunspell version in app footer ([56963f1](https://github.com/bataak/spellchecker/commit/56963f182d5e0c6dc780f31b5a04a144f079a874))
* **ui:** desktop font-size controls + tooltip/label fixes ([29e06f9](https://github.com/bataak/spellchecker/commit/29e06f9001855ef5d7d4db83c0b105262690edc3))


### Bug Fixes

* **config:** resolve offline white-screen crash in PWA ([afd7007](https://github.com/bataak/spellchecker/commit/afd7007e0751f17afb090f4f33ccf28ad099fdea))
* guarantee the app renders offline regardless of the module script ([8d3845b](https://github.com/bataak/spellchecker/commit/8d3845ba9b3740273714231b65752a2bd28dda92))
* hyphen-suffix tokenizing, viewport-fit layout, keyboard-aware suggestion popover ([dc6c41e](https://github.com/bataak/spellchecker/commit/dc6c41e3d5427274ec71af4e441431992986719e))
* preserve each occurrence's own case when replacing words ([a4cb5b6](https://github.com/bataak/spellchecker/commit/a4cb5b67caea29918dd04cf3522b868893675dfd))
* prevent blank screen on offline launch ([3c571e9](https://github.com/bataak/spellchecker/commit/3c571e9ad587619cc7746cae6a33204dc9412b3d))
* **pwa:** optimize precaching for reliable first-time offline boot ([4e4df96](https://github.com/bataak/spellchecker/commit/4e4df96eaceae8afd75e222b984251ecedf0c6f3))
* swap copy/save buttons and shorten saved filename on mobile ([af9c89c](https://github.com/bataak/spellchecker/commit/af9c89cd11bd28e85ca8ca56ee70ccee5167a730))
* **ui:** make mobile status bar a single-line horizontal scroll (hidden scrollbar) ([816054e](https://github.com/bataak/spellchecker/commit/816054e2d48a55b5a2fcb7efbde9e7c94ddee39c))
* use a dark theme-color so iOS safe areas aren't red ([be2d6f0](https://github.com/bataak/spellchecker/commit/be2d6f0b8f140e2e9ce4913ff08ffb58dda715e0))

## [1.6.4](https://github.com/bataak/spellchecker/compare/v1.6.3...v1.6.4) (2026-06-18)


### Bug Fixes

* **pwa:** optimize precaching for reliable first-time offline boot ([4e4df96](https://github.com/bataak/spellchecker/commit/4e4df96eaceae8afd75e222b984251ecedf0c6f3))

## [1.6.3](https://github.com/bataak/spellchecker/compare/v1.6.2...v1.6.3) (2026-06-18)


### Bug Fixes

* **config:** resolve offline white-screen crash in PWA ([afd7007](https://github.com/bataak/spellchecker/commit/afd7007e0751f17afb090f4f33ccf28ad099fdea))

## [1.6.2](https://github.com/bataak/spellchecker/compare/v1.6.1...v1.6.2) (2026-06-18)


### Bug Fixes

* use a dark theme-color so iOS safe areas aren't red ([be2d6f0](https://github.com/bataak/spellchecker/commit/be2d6f0b8f140e2e9ce4913ff08ffb58dda715e0))

## [1.6.1](https://github.com/bataak/spellchecker/compare/v1.6.0...v1.6.1) (2026-06-18)


### Bug Fixes

* guarantee the app renders offline regardless of the module script ([8d3845b](https://github.com/bataak/spellchecker/commit/8d3845ba9b3740273714231b65752a2bd28dda92))

## [1.6.0](https://github.com/bataak/spellchecker/compare/v1.5.1...v1.6.0) (2026-06-18)


### Features

* add keyboard shortcuts with OS-aware hints ([7139f57](https://github.com/bataak/spellchecker/commit/7139f57b442e0cbdaf41a4ba6b9d54ee28ee477e))

## [1.5.1](https://github.com/bataak/spellchecker/compare/v1.5.0...v1.5.1) (2026-06-18)


### Bug Fixes

* prevent blank screen on offline launch ([3c571e9](https://github.com/bataak/spellchecker/commit/3c571e9ad587619cc7746cae6a33204dc9412b3d))

## [1.5.0](https://github.com/bataak/spellchecker/compare/v1.4.0...v1.5.0) (2026-06-18)


### Features

* in-place save on Chrome, Open button everywhere, faster CI ([e1bbec0](https://github.com/bataak/spellchecker/commit/e1bbec0a72a10b94702b6086e6494afb94916c13))

## [1.4.0](https://github.com/bataak/spellchecker/compare/v1.3.0...v1.4.0) (2026-06-17)


### Features

* remember opened file name for save, add drag-and-drop open ([428943a](https://github.com/bataak/spellchecker/commit/428943ad2e07ddace0b08d5eecb292aaf6527c63))

## [1.3.0](https://github.com/bataak/spellchecker/compare/v1.2.1...v1.3.0) (2026-06-17)


### Features

* offline support, iOS safe-area, Open button, renamed home label ([4b44a9f](https://github.com/bataak/spellchecker/commit/4b44a9f395910e54b2cc5d73cbb2555ab7b845a4))

## [1.2.1](https://github.com/bataak/spellchecker/compare/v1.2.0...v1.2.1) (2026-06-17)


### Bug Fixes

* swap copy/save buttons and shorten saved filename on mobile ([af9c89c](https://github.com/bataak/spellchecker/commit/af9c89cd11bd28e85ca8ca56ee70ccee5167a730))

## [1.2.0](https://github.com/bataak/spellchecker/compare/v1.1.1...v1.2.0) (2026-06-17)


### Features

* native undo/redo for programmatic edits ([d6b9621](https://github.com/bataak/spellchecker/commit/d6b96219d46e5884ae41f6f82c127fa9bd863462))

## [1.1.1](https://github.com/bataak/spellchecker/compare/v1.1.0...v1.1.1) (2026-06-17)


### Bug Fixes

* preserve each occurrence's own case when replacing words ([a4cb5b6](https://github.com/bataak/spellchecker/commit/a4cb5b67caea29918dd04cf3522b868893675dfd))

## [1.1.0](https://github.com/bataak/spellchecker/compare/v1.0.0...v1.1.0) (2026-06-17)


### Features

* show hunspell version in app footer ([56963f1](https://github.com/bataak/spellchecker/commit/56963f182d5e0c6dc780f31b5a04a144f079a874))

## 1.0.0 (2026-06-16)


### Features

* persistence, installable PWA, dictionary-driven hyphen checks, and UI polish ([cd3875f](https://github.com/bataak/spellchecker/commit/cd3875f49fdbbd2b3fa08b0fb21adfac5bc13a87))
* show app version in toolbar from package.json ([d645a9a](https://github.com/bataak/spellchecker/commit/d645a9a80882a3743bce411e019c7b135bee8fc2))
* **ui:** desktop font-size controls + tooltip/label fixes ([29e06f9](https://github.com/bataak/spellchecker/commit/29e06f9001855ef5d7d4db83c0b105262690edc3))


### Bug Fixes

* hyphen-suffix tokenizing, viewport-fit layout, keyboard-aware suggestion popover ([dc6c41e](https://github.com/bataak/spellchecker/commit/dc6c41e3d5427274ec71af4e441431992986719e))
* **ui:** make mobile status bar a single-line horizontal scroll (hidden scrollbar) ([816054e](https://github.com/bataak/spellchecker/commit/816054e2d48a55b5a2fcb7efbde9e7c94ddee39c))
