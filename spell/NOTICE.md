# Lokales Wörterbuch
DeutschWerkstatt uses the original Hunspell WebAssembly port 0.3.0 by Rotem Dan (Hunspell, copyright the Hunspell contributors). The unmodified browser module and binary (base64-encoded for distribution) are taken from the following exact source release and the source, makefile, and build instructions can be downloaded there free of charge:
https://github.com/rotemdan/hunspell-wasm/tree/8f755ef64e8b047b77b676f9698b3dfa5cb1887d
Licensing: Hunspell LGPL/GPL/MPL tri-license; full notices and licenses in LICENSES.txt. The base64 file is a lossless transport encoding of the original wasm binary.
The original German Hunspell data, igerman98, version 20161207, Copyright (C) 1999–2016 Björn Jacke, comes unmodified from:
https://github.com/wooorm/dictionaries/tree/8cfea406b505e4d7df52d5a19bce525df98c54ab/dictionaries/de
Dictionary/affix: GPL-2.0 OR GPL-3.0. de.dic and de.aff are the readable, original source data; full GPL and original attribution in LICENSES.txt.
The app bridge engine.mjs and spell-worker.mjs are separate integration code. No user text is transmitted by the worker.