# Measurements in browsers

Nanoseconds per operation, lower is better. January 2027, on GitHub's shared machines, medians of 3 to 7 rounds. Compare within one table, and only trust large differences. Browsers round their clock, so numbers under 50 are rough.

`fast` and `big` are Tree of Bee with that version chosen. All packages ran in the same page, which only saw one type of key. WebKit here is Playwright's build, which is close to Safari but not the same.

Made by the workflow `browser-bench.yml`.

**chromium 161.0.8219.4, Linux, 1,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 126 | 96 | 120 | 223 | 14 |
| sorted-btree | 184 | 136 | 228 | 403 | 14 |
| js-sdsl | 104 | 102 | 108 | 1,040 | 16 |
| Map | 20 | 16 | 12 | – | – |
| fast | 126 | 92 | 116 | 207 | 16 |
| big | 148 | 84 | 164 | 260 | 20 |

**chromium 161.0.8219.4, Linux, 1,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 80 | 70 | 88 | 177 | 18 |
| sorted-btree | 134 | 88 | 168 | 290 | 12 |
| js-sdsl | 68 | 60 | 72 | 1,077 | 22 |
| Map | 30 | 22 | 20 | – | – |
| fast | 76 | 62 | 100 | 177 | 18 |
| big | 110 | 58 | 88 | 177 | 20 |

**chromium 161.0.8219.4, Linux, 100,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 227 | 229 | 312 | 733 | 23 |
| sorted-btree | 450 | 427 | 548 | 1,010 | 16 |
| js-sdsl | 353 | 373 | 402 | 2,087 | 37 |
| Map | 51 | 148 | 52 | – | – |
| fast | 226 | 223 | 310 | 570 | 26 |
| big | 256 | 209 | 356 | 773 | 29 |

**chromium 161.0.8219.4, Linux, 100,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 181 | 155 | 214 | 293 | 17 |
| sorted-btree | 273 | 207 | 350 | 473 | 11 |
| js-sdsl | 242 | 283 | 298 | 1,797 | 28 |
| Map | 57 | 54 | 56 | – | – |
| fast | 177 | 152 | 208 | 327 | 17 |
| big | 197 | 125 | 184 | 277 | 19 |

**chromium 161.0.8219.4, Linux, 1,000,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 460 | 462 | 624 | 1,330 | 30 |
| sorted-btree | 849 | 865 | 1,076 | 1,900 | 18 |
| js-sdsl | 794 | 786 | 965 | 3,540 | 29 |
| Map | 86 | 244 | 102 | – | – |
| fast | 378 | 522 | 635 | 1,063 | 20 |
| big | 357 | 480 | 661 | 1,437 | 34 |

**chromium 161.0.8219.4, Linux, 1,000,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 281 | 217 | 274 | 700 | 27 |
| sorted-btree | 439 | 351 | 573 | 820 | 11 |
| js-sdsl | 591 | 625 | 766 | 2,753 | 26 |
| Map | 105 | 104 | 114 | – | – |
| fast | 291 | 300 | 358 | 697 | 20 |
| big | 266 | 214 | 269 | 690 | 27 |

**firefox 162.0.1, Linux, 1,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 260 | 140 | 200 | 433 | 40 |
| sorted-btree | 420 | 280 | 520 | 833 | 20 |
| js-sdsl | 300 | 220 | 240 | 1,567 | 60 |
| Map | 40 | 40 | 40 | – | – |
| fast | 220 | 140 | 200 | 433 | 40 |
| big | 240 | 120 | 240 | 533 | 40 |

**firefox 162.0.1, Linux, 1,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 160 | 100 | 120 | 400 | 40 |
| sorted-btree | 300 | 120 | 400 | 567 | 20 |
| js-sdsl | 180 | 80 | 120 | 1,367 | 80 |
| Map | 40 | 20 | 40 | – | – |
| fast | 160 | 80 | 120 | 400 | 40 |
| big | 180 | 80 | 160 | 333 | 40 |

**firefox 162.0.1, Linux, 100,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 400 | 340 | 420 | 767 | 20 |
| sorted-btree | 890 | 680 | 1,080 | 1,600 | 30 |
| js-sdsl | 660 | 620 | 740 | 2,933 | 80 |
| Map | 90 | 170 | 160 | – | – |
| fast | 400 | 340 | 400 | 767 | 30 |
| big | 390 | 300 | 480 | 967 | 40 |

**firefox 162.0.1, Linux, 100,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 320 | 250 | 320 | 533 | 30 |
| sorted-btree | 580 | 350 | 680 | 800 | 20 |
| js-sdsl | 390 | 340 | 380 | 1,967 | 50 |
| Map | 90 | 40 | 60 | – | – |
| fast | 310 | 240 | 300 | 567 | 30 |
| big | 280 | 200 | 260 | 533 | 40 |

**firefox 162.0.1, Linux, 1,000,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 506 | 590 | 888 | 2,400 | 74 |
| sorted-btree | 1,774 | 1,639 | 2,434 | 3,367 | 59 |
| js-sdsl | 1,587 | 1,451 | 1,668 | 5,133 | 97 |
| Map | 170 | 591 | 622 | – | – |
| fast | 677 | 826 | 928 | 1,933 | 42 |
| big | 523 | 579 | 920 | 2,867 | 90 |

**firefox 162.0.1, Linux, 1,000,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 358 | 353 | 448 | 1,000 | 47 |
| sorted-btree | 1,012 | 759 | 1,410 | 1,500 | 30 |
| js-sdsl | 820 | 805 | 1,072 | 3,767 | 97 |
| Map | 164 | 77 | 160 | – | – |
| fast | 500 | 513 | 610 | 1,267 | 33 |
| big | 359 | 335 | 576 | 967 | 53 |

**webkit 27.2, Linux, 1,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 180 | 120 | 160 | 400 | 20 |
| sorted-btree | 320 | 240 | 400 | 633 | 20 |
| js-sdsl | 220 | 160 | 200 | 1,067 | 80 |
| Map | 60 | 20 | 40 | – | – |
| fast | 180 | 120 | 120 | 400 | 40 |
| big | 220 | 120 | 240 | 500 | 40 |

**webkit 27.2, Linux, 1,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 140 | 60 | 80 | 233 | 20 |
| sorted-btree | 260 | 120 | 240 | 333 | 0 |
| js-sdsl | 80 | 40 | 120 | 800 | 80 |
| Map | 60 | 40 | 40 | – | – |
| fast | 120 | 40 | 80 | 267 | 40 |
| big | 140 | 60 | 120 | 267 | 40 |

**webkit 27.2, Linux, 100,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 320 | 340 | 360 | 767 | 30 |
| sorted-btree | 760 | 680 | 960 | 1,467 | 30 |
| js-sdsl | 610 | 610 | 740 | 2,400 | 60 |
| Map | 130 | 120 | 100 | – | – |
| fast | 310 | 310 | 360 | 867 | 30 |
| big | 320 | 330 | 420 | 933 | 30 |

**webkit 27.2, Linux, 100,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 240 | 180 | 260 | 433 | 20 |
| sorted-btree | 410 | 270 | 520 | 633 | 10 |
| js-sdsl | 270 | 240 | 300 | 1,467 | 30 |
| Map | 100 | 30 | 20 | – | – |
| fast | 220 | 180 | 240 | 433 | 20 |
| big | 240 | 150 | 220 | 467 | 30 |

**webkit 27.2, Linux, 1,000,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 442 | 707 | 894 | 2,633 | 82 |
| sorted-btree | 1,743 | 2,019 | 2,602 | 4,000 | 81 |
| js-sdsl | 1,590 | 1,785 | 2,066 | 5,500 | 74 |
| Map | 261 | 550 | 402 | – | – |
| fast | 513 | 766 | 888 | 2,100 | 57 |
| big | 429 | 688 | 864 | 2,600 | 72 |

**webkit 27.2, Linux, 1,000,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 294 | 278 | 416 | 900 | 64 |
| sorted-btree | 589 | 511 | 860 | 1,333 | 24 |
| js-sdsl | 577 | 637 | 852 | 3,467 | 94 |
| Map | 119 | 78 | 130 | – | – |
| fast | 339 | 332 | 466 | 1,300 | 64 |
| big | 281 | 282 | 376 | 1,000 | 47 |

**chromium 161.0.8219.4, Mac, 1,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 188 | 118 | 164 | 323 | 28 |
| sorted-btree | 350 | 200 | 344 | 467 | 28 |
| js-sdsl | 126 | 132 | 144 | 1,280 | 24 |
| Map | 58 | 30 | 24 | – | – |
| fast | 154 | 136 | 188 | 347 | 18 |
| big | 236 | 136 | 220 | 347 | 22 |

**chromium 161.0.8219.4, Mac, 1,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 132 | 112 | 112 | 217 | 18 |
| sorted-btree | 198 | 164 | 368 | 420 | 20 |
| js-sdsl | 112 | 80 | 120 | 1,420 | 18 |
| Map | 86 | 50 | 72 | – | – |
| fast | 162 | 84 | 144 | 213 | 26 |
| big | 172 | 86 | 156 | 350 | 22 |

**chromium 161.0.8219.4, Mac, 100,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 363 | 389 | 460 | 927 | 49 |
| sorted-btree | 726 | 614 | 820 | 1,490 | 32 |
| js-sdsl | 490 | 721 | 738 | 2,647 | 29 |
| Map | 71 | 285 | 78 | – | – |
| fast | 364 | 417 | 408 | 890 | 26 |
| big | 316 | 316 | 612 | 1,007 | 56 |

**chromium 161.0.8219.4, Mac, 100,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 274 | 234 | 328 | 557 | 29 |
| sorted-btree | 499 | 357 | 456 | 723 | 24 |
| js-sdsl | 343 | 395 | 492 | 2,193 | 29 |
| Map | 79 | 58 | 84 | – | – |
| fast | 216 | 210 | 282 | 363 | 24 |
| big | 278 | 161 | 248 | 410 | 36 |

**chromium 161.0.8219.4, Mac, 1,000,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 623 | 740 | 805 | 2,337 | 49 |
| sorted-btree | 1,583 | 1,703 | 2,202 | 3,100 | 33 |
| js-sdsl | 1,567 | 1,523 | 1,428 | 4,800 | 21 |
| Map | 190 | 495 | 284 | – | – |
| fast | 646 | 922 | 1,065 | 1,973 | 36 |
| big | 644 | 723 | 1,050 | 2,103 | 61 |

**chromium 161.0.8219.4, Mac, 1,000,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 422 | 399 | 523 | 1,173 | 63 |
| sorted-btree | 575 | 547 | 941 | 1,330 | 21 |
| js-sdsl | 1,059 | 1,119 | 1,148 | 3,130 | 20 |
| Map | 214 | 250 | 306 | – | – |
| fast | 415 | 464 | 509 | 1,063 | 26 |
| big | 393 | 364 | 398 | 1,303 | 48 |

**firefox 162.0.1, Mac, 1,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 300 | 240 | 320 | 667 | 20 |
| sorted-btree | 660 | 500 | 720 | 1,000 | 20 |
| js-sdsl | 360 | 300 | 400 | 2,067 | 40 |
| Map | 120 | 120 | 80 | – | – |
| fast | 360 | 240 | 280 | 567 | 20 |
| big | 360 | 180 | 360 | 633 | 20 |

**firefox 162.0.1, Mac, 1,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 280 | 200 | 200 | 433 | 40 |
| sorted-btree | 400 | 240 | 440 | 600 | 20 |
| js-sdsl | 200 | 160 | 160 | 1,667 | 40 |
| Map | 80 | 20 | 40 | – | – |
| fast | 300 | 200 | 200 | 400 | 20 |
| big | 240 | 160 | 200 | 400 | 40 |

**firefox 162.0.1, Mac, 100,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 580 | 680 | 720 | 1,567 | 30 |
| sorted-btree | 1,580 | 1,450 | 1,680 | 2,933 | 40 |
| js-sdsl | 1,170 | 1,450 | 1,720 | 5,767 | 140 |
| Map | 130 | 400 | 580 | – | – |
| fast | 560 | 650 | 800 | 1,467 | 40 |
| big | 540 | 570 | 780 | 1,900 | 60 |

**firefox 162.0.1, Mac, 100,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 420 | 410 | 520 | 833 | 40 |
| sorted-btree | 840 | 720 | 1,140 | 1,567 | 20 |
| js-sdsl | 630 | 680 | 660 | 3,100 | 30 |
| Map | 100 | 40 | 60 | – | – |
| fast | 400 | 360 | 480 | 667 | 30 |
| big | 360 | 350 | 360 | 767 | 40 |

**firefox 162.0.1, Mac, 1,000,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 776 | 999 | 1,562 | 3,533 | 147 |
| sorted-btree | 3,203 | 3,294 | 5,220 | 5,933 | 83 |
| js-sdsl | 2,965 | 2,963 | 3,708 | 9,167 | 197 |
| Map | 345 | 588 | 1,018 | – | – |
| fast | 1,466 | 1,562 | 2,056 | 3,967 | 80 |
| big | 963 | 1,054 | 1,376 | 5,200 | 228 |

**firefox 162.0.1, Mac, 1,000,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 604 | 572 | 608 | 1,367 | 99 |
| sorted-btree | 1,760 | 1,410 | 2,622 | 3,133 | 34 |
| js-sdsl | 1,933 | 1,972 | 2,208 | 8,833 | 206 |
| Map | 225 | 175 | 222 | – | – |
| fast | 757 | 740 | 954 | 1,733 | 42 |
| big | 560 | 507 | 906 | 1,200 | 92 |

**webkit 27.2, Mac, 1,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 180 | 120 | 200 | 333 | 40 |
| sorted-btree | 360 | 280 | 400 | 700 | 20 |
| js-sdsl | 200 | 140 | 160 | 1,167 | 20 |
| Map | 40 | 20 | 40 | – | – |
| fast | 180 | 160 | 160 | 367 | 40 |
| big | 180 | 140 | 240 | 533 | 20 |

**webkit 27.2, Mac, 1,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 120 | 100 | 120 | 233 | 40 |
| sorted-btree | 240 | 140 | 240 | 367 | 20 |
| js-sdsl | 120 | 80 | 80 | 1,033 | 40 |
| Map | 40 | 20 | 40 | – | – |
| fast | 160 | 80 | 120 | 367 | 60 |
| big | 160 | 80 | 80 | 267 | 40 |

**webkit 27.2, Mac, 100,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 320 | 570 | 620 | 1,167 | 30 |
| sorted-btree | 830 | 1,050 | 1,120 | 2,500 | 40 |
| js-sdsl | 800 | 1,070 | 1,140 | 3,100 | 60 |
| Map | 90 | 210 | 200 | – | – |
| fast | 370 | 530 | 560 | 1,300 | 40 |
| big | 280 | 420 | 620 | 1,367 | 30 |

**webkit 27.2, Mac, 100,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 220 | 200 | 220 | 433 | 20 |
| sorted-btree | 340 | 330 | 500 | 700 | 20 |
| js-sdsl | 270 | 410 | 500 | 1,900 | 40 |
| Map | 40 | 20 | 20 | – | – |
| fast | 230 | 200 | 220 | 467 | 30 |
| big | 200 | 150 | 220 | 533 | 30 |

**webkit 27.2, Mac, 1,000,000 text keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 404 | 971 | 1,038 | 3,100 | 72 |
| sorted-btree | 2,590 | 2,551 | 3,784 | 5,733 | 71 |
| js-sdsl | 2,100 | 2,353 | 2,498 | 5,333 | 55 |
| Map | 286 | 348 | 234 | – | – |
| fast | 541 | 1,181 | 1,810 | 2,900 | 65 |
| big | 457 | 860 | 1,036 | 2,167 | 60 |

**webkit 27.2, Mac, 1,000,000 number keys**

| | add | look up | delete | read 10 | go through all |
|---|---:|---:|---:|---:|---:|
| Tree of Bee | 359 | 466 | 510 | 1,600 | 98 |
| sorted-btree | 732 | 976 | 1,224 | 1,367 | 25 |
| js-sdsl | 1,059 | 1,284 | 1,580 | 5,833 | 71 |
| Map | 147 | 71 | 116 | – | – |
| fast | 499 | 515 | 712 | 1,000 | 54 |
| big | 397 | 409 | 378 | 1,133 | 50 |
