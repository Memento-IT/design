# Third-party notices — @memento/ui

The kit (`src/styles/theme.css`, `src/components/`) came from Atlas' console and takes code and
values from the projects below. The font ships inside the package (`fonts/`, no CDN).

## T3 Code — token values and component patterns

<https://github.com/pingdotgg/t3code> (`apps/web/src/index.css`, `apps/web/src/components/ui/*`):
the semantic token set and its starting values, the single control radius, the 44px coarse-pointer
hit areas and the pressed-button scale.

```
MIT License

Copyright (c) 2026 T3 Tools Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## shadcn-vue — the primitives in `src/components/`

<https://github.com/unovue/shadcn-vue>: the components were generated with its CLI and are owned
code here (edited for the Atlas look). Their classes and structure come from it; their behaviour now
comes from OpenVue (MIT, a dependency, unstyled) instead of Reka UI.

```
MIT License

Copyright (c) 2023 unovue

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Lucide — icons

<https://lucide.dev>, through `lucide-vue-next` (ISC License, Copyright (c) for portions of Lucide
are held by Cole Bemis 2013-2022 as part of Feather (MIT); all other copyright (c) for Lucide are
held by Lucide Contributors 2022).

## Inter — the bundled font

`fonts/inter-latin-wght-normal.woff2`, SIL Open Font License 1.1: see `fonts/LICENSE-Inter.txt`.
