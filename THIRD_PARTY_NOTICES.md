# Third-party notices

This fork keeps the upstream BSD-3-Clause license in `LICENSE` and adds its own copyright line there. The notices below name the pieces this repository builds on. They are not an endorsement by those authors.

## OpenSheetMusicDisplay

Copyright 2019 PhonicScore. BSD-3-Clause. The upstream project is https://github.com/opensheetmusicdisplay/opensheetmusicdisplay. This fork is not an official OSMD release. Scores under `test/data` and `demo/` come from that repository, stay byte-for-byte with `upstream/develop` except for this fork's own `test_mxl4_*` files, and are not published content of this fork.

## VexFlow

Copyright (c) 2010 Mohit Muthanna Cheppudira. MIT License. This repository vendors a patched copy of VexFlow 1.2.93 under `src/VexFlowPatch`.

## JSZip

Copyright (c) 2009-2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso. JSZip is dual-licensed. This fork uses it under the MIT license.

## loglevel

Copyright (c) 2013 Tim Perry. MIT License.

## typescript-collections

Copyright (c) 2010-2017 Tomasz Ciborski. MIT License.

## W3C MusicXML

`tools/schema/musicxml-4.0/` is the MusicXML 4.0 W3C XML Schema from the tag `v4.0` (`799e2defb2ece0ae7bafe08dcbcac25b2c631d53`). `tools/schema/musicxml-4.1/` is the MusicXML 4.1 draft schema from `w3c/musicxml` branch `gh-pages` (`51243ac44d3873fbb431a49ecc801d6a442a7aec`). Copyright © 2004-2021 the Contributors to the MusicXML Specification, published by the W3C Music Notation Community Group under the W3C Community Final Specification Agreement (https://www.w3.org/community/about/agreements/final/).

This fork's `test/data/test_mxl4_*` scores are original minimal cases written for the support matrix. They are not copies of the W3C examples. If a later score is derived from a specification example, the file and this notice must say: "Derived from MusicXML 4.0 / 4.1 specification examples, W3C Music Notation Community Group, under the W3C Community Contributor License Agreement".
