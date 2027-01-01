# All measurements

The last two parts are the newest. Everything above those was measured before version 0.1.0 was finished.

Made with `node bench/table.js`. Node 22.24, Intel Xeon 2.1 GHz in a cloud machine, medians of 3 to 5 rounds. `get` looks up keys that exist, `miss` keys that do not, `mix` is 80% look up, 10% insert, 5% delete and 5% reading 20 in order.

The `wasm` row for 100,000 ids was noisy. The rerun below is the one to use. `lazy` was stopped with a million ids, because the mix took too long.

Bytes per key for 1,000 keys are up to 10 too low, except in the table by size. The script didn't wait for earlier memory to be freed. That is fixed, and the numbers for 100,000 keys were checked again and hold.

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 2,013 | 1,205 | 1,583 | 1,364 | 2,622 | 6,626 | 378,213 | 124 | 2,298 | 169 |
| sorted | 877 | 473 | 755 | 591 | 886 | 1,854 | 40,256 | 55 | 967 | 35 |
| plain | 452 | 168 | 481 | 398 | 661 | 1,029 | 31,016 | 41 | 578 | 32 |
| heads | 336 | 150 | 278 | 217 | 481 | 825 | 33,955 | 37 | 422 | 39 |
| heads+map | 455 | 266 | 164 | 98 | 635 | 877 | 37,456 | 31 | 357 | 75 |
| lazy | 154 | 191 | 200 | 99 | 200 | 1,976 | 33,749 | 74 | 49,763 | 94 |
| wasm | 242 | 156 | 277 | 192 | 270 | 838 | 40,024 | 31 | 353 | 31 |
| native | 237 | 123 | 253 | 192 | 248 | 835 | 35,774 | 29 | 362 | 35 |
| map | 111 | 115 | 99 | 63 | 104 | – | – | – | – | 53 |
| flat | 317 | 188 | 285 | 180 | 371 | 682 | 29,890 | 43 | 402 | 42 |
| copies | 381 | 140 | 398 | 317 | 561 | 951 | 34,974 | 42 | 496 | 32 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 1,931 | 1,223 | 1,679 | 1,429 | 2,760 | 7,312 | 364,905 | 99 | 2,294 | 153 |
| sorted | 949 | 531 | 931 | 764 | 1,104 | 2,080 | 36,925 | 54 | 1,068 | 35 |
| plain | 512 | 204 | 586 | 476 | 686 | 1,171 | 15,881 | 39 | 689 | 32 |
| heads | 421 | 178 | 384 | 223 | 548 | 994 | 14,728 | 35 | 500 | 54 |
| heads+map | 559 | 313 | 236 | 141 | 709 | 1,018 | 23,208 | 35 | 355 | 90 |
| lazy | 157 | 183 | 298 | 140 | 232 | 1,595 | 46,407 | 64 | 74,866 | 94 |
| wasm | 334 | 203 | 434 | 246 | 350 | 1,142 | 20,385 | 48 | 475 | 63 |
| native | 286 | 170 | 343 | 225 | 329 | 1,093 | 20,202 | 38 | 432 | 72 |
| map | 113 | 128 | 189 | 124 | 106 | – | – | – | – | 37 |
| flat | 372 | 249 | 392 | 186 | 538 | 1,092 | 16,225 | 44 | 497 | 53 |
| copies | 508 | 182 | 604 | 443 | 688 | 1,148 | 16,963 | 36 | 663 | 32 |

**path, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 2,087 | 1,358 | 1,925 | 1,715 | 3,330 | 7,620 | 383,469 | 100 | 2,631 | 153 |
| sorted | 1,130 | 610 | 1,107 | 980 | 1,230 | 2,465 | 38,197 | 59 | 1,309 | 35 |
| plain | 670 | 260 | 831 | 651 | 880 | 1,550 | 16,891 | 37 | 928 | 32 |
| heads | 698 | 316 | 706 | 518 | 765 | 1,633 | 19,593 | 46 | 831 | 54 |
| heads+map | 911 | 474 | 318 | 212 | 1,045 | 1,621 | 24,604 | 41 | 487 | 90 |
| lazy | 191 | 203 | 389 | 218 | 253 | 1,965 | 23,610 | 88 | 80,661 | 94 |
| wasm | 597 | 337 | 693 | 483 | 576 | 1,676 | 21,768 | 43 | 750 | 93 |
| native | 499 | 231 | 612 | 420 | 521 | 1,447 | 21,179 | 39 | 654 | 99 |
| map | 130 | 137 | 262 | 205 | 116 | – | – | – | – | 37 |
| flat | 804 | 489 | 802 | 574 | 807 | 1,877 | 14,296 | 40 | 963 | 53 |
| copies | 656 | 241 | 834 | 645 | 875 | 1,590 | 17,128 | 42 | 914 | 32 |

**mixed, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 2,112 | 1,452 | 1,782 | 1,710 | 3,171 | 7,643 | 409,074 | 104 | 2,557 | 152 |
| sorted | 1,049 | 646 | 1,050 | 928 | 1,238 | 2,330 | 38,159 | 54 | 1,199 | 35 |
| plain | 830 | 379 | 1,022 | 852 | 1,119 | 1,834 | 17,957 | 42 | 1,112 | 32 |
| heads | 475 | 275 | 474 | 327 | 661 | 1,461 | 19,750 | 50 | 644 | 37 |
| heads+map | 654 | 415 | 336 | 228 | 841 | 1,579 | 24,252 | 50 | 543 | 78 |
| lazy | 308 | 250 | 370 | 227 | 400 | 2,985 | 41,368 | 59 | 22,697 | 97 |
| wasm | 416 | 293 | 521 | 322 | 525 | 1,459 | 20,919 | 54 | 609 | 47 |
| native | 395 | 213 | 464 | 339 | 510 | 1,450 | 19,064 | 36 | 587 | 51 |
| flat | 490 | 333 | 480 | 291 | 697 | 1,537 | 17,951 | 38 | 707 | 36 |
| copies | 586 | 274 | 652 | 501 | 797 | 1,688 | 22,671 | 54 | 816 | 32 |

**num, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 1,816 | 1,523 | 639 | 686 | 1,988 | 3,947 | – | 93 | 1,200 | 166 |
| sorted | 495 | 368 | 307 | 297 | 569 | 893 | – | 61 | 488 | 35 |
| plain | 409 | 173 | 254 | 201 | 449 | 614 | – | 43 | 380 | 32 |
| heads | 249 | 99 | 199 | 139 | 247 | 479 | – | 23 | 274 | 31 |
| heads+map | 371 | 191 | 101 | 73 | 313 | 441 | – | 23 | 227 | 59 |
| lazy | 114 | 131 | 118 | 78 | 110 | 606 | – | 40 | 735 | 81 |
| wasm | 546 | 516 | 276 | 139 | 202 | 848 | – | 37 | 246 | 209 |
| native | 252 | 146 | 193 | 153 | 197 | 535 | – | 15 | 264 | 74 |
| map | 98 | 95 | 83 | 64 | 76 | – | – | – | – | 43 |

**id, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 2,313 | 1,804 | 837 | 906 | 2,259 | 4,903 | – | 120 | 1,538 | 148 |
| sorted | 644 | 482 | 394 | 375 | 717 | 1,181 | – | 66 | 593 | 29 |
| plain | 477 | 207 | 280 | 238 | 505 | 755 | – | 46 | 455 | 29 |
| heads | 475 | 222 | 204 | 155 | 455 | 611 | – | 40 | 409 | 46 |
| heads+map | 558 | 285 | 125 | 101 | 493 | 632 | – | 37 | 289 | 72 |
| lazy | 113 | 128 | 159 | 115 | 107 | 716 | – | 37 | 1,026 | 79 |
| wasm | 644 | 622 | 355 | 194 | 265 | 1,016 | – | 39 | 363 | 211 |
| native | 287 | 200 | 227 | 178 | 244 | 676 | – | 17 | 319 | 72 |
| map | 93 | 99 | 125 | 100 | 72 | – | – | – | – | 26 |

**path, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 2,559 | 1,803 | 1,019 | 1,087 | 2,509 | 6,020 | – | 123 | 1,690 | 147 |
| sorted | 797 | 594 | 510 | 486 | 889 | 1,480 | – | 105 | 720 | 34 |
| plain | 558 | 262 | 350 | 309 | 603 | 877 | – | 51 | 563 | 35 |
| heads | 699 | 425 | 303 | 248 | 662 | 983 | – | 45 | 565 | 49 |
| heads+map | 775 | 491 | 179 | 172 | 629 | 906 | – | 38 | 342 | 81 |
| lazy | 144 | 139 | 229 | 185 | 128 | 828 | – | 55 | 1,068 | 77 |
| wasm | 1,014 | 796 | 588 | 336 | 415 | 1,520 | – | 48 | 690 | 275 |
| native | 402 | 258 | 290 | 239 | 317 | 854 | – | 18 | 397 | 139 |
| map | 120 | 116 | 183 | 170 | 88 | – | – | – | – | 25 |

**mixed, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 2,447 | 1,901 | 919 | 949 | 2,312 | 5,479 | – | 137 | 1,627 | 151 |
| sorted | 707 | 539 | 467 | 464 | 876 | 1,405 | – | 93 | 669 | 37 |
| plain | 723 | 343 | 543 | 467 | 846 | 1,175 | – | 55 | 703 | 34 |
| heads | 485 | 221 | 252 | 196 | 557 | 707 | – | 31 | 462 | 44 |
| heads+map | 561 | 303 | 185 | 154 | 552 | 694 | – | 30 | 365 | 77 |
| lazy | 218 | 168 | 217 | 155 | 201 | 841 | – | 28 | 554 | 83 |
| wasm | 754 | 573 | 297 | 235 | 401 | 983 | – | 55 | 497 | 614 |
| native | 374 | 239 | 263 | 204 | 309 | 740 | – | 23 | 411 | 210 |

**num, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 3,276 | 1,432 | 2,764 | 2,731 | 4,500 | 9,867 | 580,893 | 194 | 3,559 | 168 |
| sorted | 1,428 | 454 | 1,600 | 1,376 | 1,902 | 3,829 | 58,167 | 92 | 1,846 | 35 |
| plain | 831 | 271 | 1,215 | 1,085 | 1,238 | 3,731 | 17,218 | 51 | 1,657 | 32 |
| heads | 439 | 131 | 639 | 405 | 581 | 1,483 | 42,663 | 45 | 1,445 | 34 |
| heads+map | 848 | 608 | 398 | 236 | 1,291 | 1,596 | 54,094 | 44 | 694 | 64 |
| lazy | 297 | 323 | 425 | 265 | 361 | 3,287 | 49,808 | 98 | 740,912 | 88 |
| wasm | 367 | 210 | 902 | 516 | 591 | 3,907 | 56,140 | 69 | 902 | 32 |
| native | 398 | 184 | 743 | 483 | 504 | 3,727 | 52,585 | 76 | 750 | 36 |
| map | 235 | 230 | 318 | 162 | 242 | – | – | – | – | 45 |
| flat | 365 | 199 | 614 | 346 | 534 | 3,157 | 26,151 | 58 | 702 | 37 |

**id, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 4,323 | 1,886 | 3,690 | 3,525 | 5,846 | 12,879 | 755,884 | 197 | 5,043 | 152 |
| sorted | 2,035 | 660 | 2,274 | 2,031 | 2,810 | 4,736 | 99,534 | 118 | 2,731 | 35 |
| plain | 1,228 | 252 | 1,660 | 1,447 | 1,791 | 3,376 | 19,400 | 50 | 1,924 | 32 |
| heads | 723 | 172 | 1,029 | 506 | 1,145 | 2,015 | 36,734 | 53 | 3,013 | 49 |
| heads+map | 1,217 | 860 | 706 | 517 | 1,620 | 2,218 | 40,656 | 56 | 801 | 79 |
| flat | 496 | 215 | 777 | 334 | 978 | 1,940 | 32,946 | 55 | 816 | 48 |
| wasm | 632 | 376 | 867 | 448 | 791 | 2,283 | 54,314 | 63 | 903 | 65 |
| native | 463 | 182 | 843 | 435 | 830 | 2,228 | 49,736 | 71 | 864 | 73 |
| map | 237 | 320 | 625 | 445 | 302 | – | – | – | – | 29 |

**path, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 4,750 | 1,969 | 4,052 | 3,922 | 6,290 | 14,172 | 798,149 | 195 | 4,956 | 152 |
| sorted | 2,185 | 690 | 2,411 | 2,221 | 2,825 | 4,774 | 89,372 | 112 | 2,883 | 35 |
| plain | 1,469 | 312 | 1,966 | 1,707 | 2,014 | 3,814 | 19,199 | 46 | 2,107 | 32 |
| heads | 1,068 | 329 | 1,319 | 914 | 1,527 | 2,627 | 30,665 | 50 | 1,429 | 49 |
| flat | 1,057 | 464 | 1,337 | 893 | 1,485 | 2,880 | 28,628 | 52 | 1,426 | 48 |
| wasm | 1,201 | 552 | 1,238 | 786 | 1,118 | 9,286 | 51,683 | 61 | 1,582 | 87 |
| native | 732 | 396 | 1,098 | 711 | 1,125 | 2,698 | 50,784 | 71 | 1,187 | 100 |

**mixed, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| avl | 4,243 | 1,947 | 3,616 | 3,640 | 5,918 | 13,149 | 795,469 | 193 | 4,692 | 152 |
| sorted | 2,165 | 683 | 2,344 | 2,242 | 2,717 | 4,616 | 93,826 | 99 | 2,657 | 35 |
| plain | 1,738 | 426 | 2,390 | 2,072 | 2,396 | 4,190 | 18,544 | 44 | 2,477 | 32 |
| heads | 802 | 229 | 1,126 | 721 | 1,201 | 2,302 | 29,181 | 53 | 1,254 | 44 |
| flat | 662 | 300 | 957 | 560 | 1,103 | 2,440 | 25,927 | 50 | 1,168 | 48 |
| wasm | 612 | 257 | 1,131 | 658 | 1,061 | 2,664 | 60,622 | 58 | 1,202 | 45 |
| native | 619 | 242 | 1,013 | 620 | 962 | 2,349 | 55,444 | 65 | 1,108 | 51 |

## Rerun of the noisy ones

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| wasm | 325 | 184 | 371 | 242 | 337 | 1,095 | 20,408 | 41 | 452 | 63 |
| native | 291 | 165 | 355 | 225 | 335 | 1,040 | 19,440 | 39 | 437 | 72 |

## sorted-btree comparing with < only, one type of key

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| sorted< | 497 | 279 | 346 | 234 | 572 | 840 | 24,615 | 45 | 457 | 35 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| sorted< | 705 | 345 | 682 | 546 | 886 | 1,607 | 28,338 | 40 | 827 | 35 |

## Process that only ever sees one type of key

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| sorted | 664 | 425 | 564 | 416 | 683 | 1,314 | 33,342 | 39 | 664 | 35 |
| plain | 382 | 119 | 369 | 306 | 511 | 891 | 19,356 | 33 | 451 | 48 |
| heads | 319 | 123 | 262 | 207 | 390 | 851 | 19,355 | 33 | 366 | 39 |
| flat | 288 | 159 | 199 | 162 | 322 | 760 | 21,278 | 35 | 351 | 42 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| sorted | 865 | 466 | 852 | 704 | 978 | 1,900 | 33,806 | 52 | 972 | 35 |
| plain | 471 | 162 | 549 | 437 | 656 | 1,102 | 16,127 | 33 | 618 | 32 |
| heads | 437 | 202 | 392 | 234 | 573 | 1,057 | 15,380 | 33 | 511 | 54 |
| flat | 373 | 258 | 342 | 182 | 518 | 1,072 | 16,895 | 37 | 473 | 53 |

## Ways to search inside a compiled node, and node sizes

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| wasm-simd | 246 | 155 | 284 | 199 | 265 | 833 | 37,412 | 26 | 351 | 31 |
| wasm-count | 199 | 157 | 236 | 161 | 203 | 774 | 38,433 | 29 | 317 | 31 |
| wasm-count-simd | 189 | 155 | 190 | 145 | 186 | 695 | 36,715 | 24 | 279 | 31 |
| wasm-cap16 | 254 | 160 | 289 | 210 | 283 | 866 | 39,204 | 34 | 359 | 34 |
| wasm-cap64 | 240 | 155 | 260 | 178 | 262 | 831 | 38,833 | 34 | 345 | 31 |
| native-count | 204 | 160 | 212 | 148 | 201 | 733 | 37,635 | 21 | 300 | 35 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| wasm-simd | 333 | 184 | 392 | 240 | 343 | 1,121 | 20,780 | 41 | 463 | 63 |
| wasm-count | 298 | 230 | 327 | 191 | 307 | 1,016 | 21,000 | 38 | 413 | 63 |
| wasm-count-simd | 330 | 253 | 356 | 210 | 318 | 1,044 | 20,141 | 41 | 443 | 63 |
| wasm-cap16 | 344 | 195 | 402 | 275 | 347 | 1,162 | 22,191 | 43 | 475 | 69 |
| wasm-cap64 | 338 | 180 | 379 | 225 | 344 | 1,080 | 19,409 | 38 | 454 | 63 |
| native-count | 257 | 194 | 302 | 170 | 296 | 948 | 19,945 | 32 | 382 | 72 |

## JavaScript, 16 keys per node

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 450 | 175 | 490 | 421 | 736 | 1,068 | 33,720 | 40 | 579 | 42 |
| heads | 319 | 86 | 299 | 246 | 525 | 895 | 35,889 | 30 | 414 | 45 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 547 | 220 | 663 | 527 | 800 | 1,288 | 20,642 | 47 | 726 | 42 |
| heads | 454 | 210 | 451 | 266 | 693 | 1,216 | 17,788 | 45 | 542 | 64 |

## JavaScript, 64 keys per node

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 466 | 164 | 440 | 370 | 648 | 959 | 28,322 | 28 | 555 | 28 |
| heads | 325 | 119 | 234 | 189 | 411 | 715 | 31,188 | 26 | 393 | 36 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 539 | 200 | 551 | 452 | 671 | 1,101 | 14,058 | 34 | 650 | 28 |
| heads | 434 | 168 | 332 | 202 | 554 | 897 | 14,420 | 23 | 485 | 49 |

## JavaScript, 128 keys per node

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 534 | 166 | 406 | 346 | 689 | 927 | 27,194 | 29 | 558 | 26 |
| heads | 390 | 116 | 220 | 188 | 468 | 697 | 25,805 | 23 | 386 | 34 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 613 | 194 | 544 | 454 | 719 | 1,106 | 13,076 | 30 | 672 | 25 |
| heads | 493 | 168 | 326 | 201 | 631 | 892 | 8,550 | 25 | 499 | 47 |

## flat, calculating instead of jumping

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| flat | 284 | 210 | 296 | 141 | 352 | 608 | 29,638 | 46 | 369 | 42 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| flat | 361 | 280 | 412 | 162 | 586 | 1,112 | 17,104 | 40 | 511 | 53 |

## By size, JavaScript versions only

**id, 100 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 838 | 426 | 401 | 319 | 1,018 | 1,204 | – | 93 | 879 | 37 |
| heads | 1,341 | 796 | 446 | 330 | 1,316 | 1,473 | – | 122 | 1,096 | 63 |
| flat | 1,334 | 1,042 | 406 | 275 | 1,119 | 1,597 | – | 115 | 1,180 | 69 |

**num, 100 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 750 | 356 | 322 | 260 | 841 | 1,086 | – | 82 | 727 | 37 |
| heads | 902 | 520 | 260 | 205 | 835 | 1,094 | – | 114 | 810 | 46 |
| flat | 1,162 | 790 | 307 | 216 | 885 | 1,120 | – | 116 | 1,004 | 53 |

**id, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 451 | 189 | 273 | 239 | 490 | 698 | – | 53 | 412 | 32 |
| heads | 427 | 189 | 203 | 156 | 426 | 613 | – | 34 | 383 | 43 |
| flat | 473 | 295 | 204 | 152 | 454 | 623 | – | 20 | 354 | 51 |

**num, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 395 | 167 | 238 | 199 | 470 | 596 | – | 35 | 386 | 32 |
| heads | 269 | 106 | 175 | 131 | 271 | 441 | – | 24 | 269 | 35 |
| flat | 363 | 204 | 174 | 129 | 344 | 390 | – | 21 | 270 | 34 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 529 | 201 | 617 | 479 | 713 | 1,189 | 16,037 | 42 | 676 | 32 |
| heads | 435 | 183 | 411 | 230 | 597 | 1,093 | 15,606 | 39 | 510 | 54 |
| flat | 380 | 248 | 360 | 181 | 498 | 1,028 | 16,988 | 41 | 483 | 53 |

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 444 | 166 | 476 | 395 | 672 | 1,026 | 29,979 | 34 | 561 | 32 |
| heads | 310 | 136 | 255 | 207 | 425 | 788 | 32,933 | 33 | 404 | 39 |
| flat | 292 | 177 | 223 | 167 | 334 | 631 | 28,283 | 31 | 358 | 42 |

**id, 300,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 665 | 188 | 912 | 707 | 918 | 1,672 | 23,285 | 39 | 992 | 32 |
| heads | 476 | 154 | 554 | 292 | 660 | 1,389 | 21,095 | 44 | 687 | 46 |
| flat | 416 | 211 | 506 | 225 | 690 | 1,480 | 16,213 | 43 | 570 | 44 |

**num, 300,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 548 | 155 | 720 | 648 | 750 | 1,359 | 22,425 | 38 | 914 | 32 |
| heads | 315 | 103 | 361 | 283 | 392 | 1,467 | 20,024 | 38 | 604 | 32 |
| flat | 303 | 133 | 375 | 208 | 339 | 1,726 | 34,846 | 43 | 460 | 32 |

**id, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 1,079 | 220 | 1,506 | 1,259 | 1,565 | 3,022 | 17,832 | 49 | 1,600 | 32 |
| heads | 675 | 264 | 865 | 431 | 975 | 1,892 | 33,795 | 56 | 2,175 | 49 |
| flat | 446 | 224 | 684 | 278 | 887 | 1,827 | 29,598 | 49 | 741 | 48 |

**num, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 882 | 262 | 1,277 | 1,077 | 1,310 | 3,699 | 18,272 | 51 | 1,834 | 32 |
| heads | 451 | 132 | 691 | 419 | 629 | 1,515 | 41,514 | 43 | 2,256 | 34 |
| flat | 364 | 190 | 583 | 334 | 496 | 3,105 | 24,237 | 53 | 658 | 37 |

**id, 10,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 625 | 214 | 388 | 304 | 797 | 857 | 8,997 | 53 | 478 | 31 |
| heads | 555 | 266 | 281 | 199 | 788 | 742 | 14,885 | 54 | 444 | 46 |
| flat | 557 | 383 | 350 | 211 | 548 | 600 | 9,379 | 51 | 579 | 39 |

**num, 10,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 295 | 120 | 278 | 248 | 327 | 537 | 8,356 | 53 | 340 | 33 |
| heads | 250 | 128 | 192 | 161 | 325 | 452 | 14,315 | 38 | 288 | 31 |
| flat | 484 | 321 | 178 | 148 | 317 | 390 | 8,744 | 44 | 422 | 29 |

**id, 30,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 518 | 276 | 414 | 350 | 741 | 909 | 10,458 | 41 | 613 | 32 |
| heads | 584 | 111 | 349 | 197 | 726 | 867 | 19,280 | 44 | 392 | 51 |
| flat | 467 | 373 | 325 | 184 | 623 | 886 | 12,209 | 46 | 632 | 46 |

**num, 30,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 479 | 234 | 364 | 305 | 594 | 774 | 17,067 | 43 | 568 | 32 |
| heads | 377 | 71 | 262 | 185 | 423 | 680 | 20,717 | 40 | 332 | 35 |
| flat | 359 | 257 | 218 | 165 | 392 | 577 | 13,455 | 43 | 484 | 37 |

## Where a WebAssembly call spends its time

```

id, 100000 keys in random order
an empty call                                                        7 ns per key
copy the string                                                     50 ns per key
copy the string and read it on the other side                       65 ns per key
copy the string and find it                                        275 ns per key
  ... and fetch the document                                       281 ns per key
  ... the same, 1,024 keys per call                                255 ns per key
insert one by one                                                  288 ns per key
insert, 1,024 keys per call                                        275 ns per key
only sort the keys, comparing with <                               382 ns per key
only sort the keys, without a comparison function                  295 ns per key
insert sorted keys, 1,024 per call                                 104 ns per key

num, 100000 keys in random order
an empty call                                                        8 ns per key
find it                                                            157 ns per key
  ... and fetch the document                                       159 ns per key
  ... the same, 1,024 keys per call                                140 ns per key
insert one by one                                                  207 ns per key
insert, 1,024 keys per call                                        184 ns per key
only sort the keys, comparing with <                               360 ns per key
only sort the keys, in a Float64Array                               95 ns per key
insert sorted keys, 1,024 per call                                  67 ns per key
```

## With `auto`

**id, 100 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 795 | 408 | 389 | 300 | 989 | 1,172 | – | 88 | 865 | 37 |
| heads | 1,321 | 767 | 446 | 332 | 1,304 | 1,375 | – | 118 | 1,015 | 63 |
| flat | 1,390 | 1,086 | 410 | 275 | 1,176 | 1,641 | – | 116 | 1,239 | 69 |
| auto | 987 | 662 | 463 | 361 | 1,148 | 1,352 | – | 117 | 1,097 | 40 |

**num, 100 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 806 | 395 | 344 | 275 | 973 | 1,135 | – | 95 | 764 | 37 |
| heads | 867 | 517 | 258 | 203 | 822 | 1,099 | – | 108 | 757 | 47 |
| flat | 1,149 | 810 | 300 | 215 | 913 | 1,116 | – | 120 | 975 | 53 |
| auto | 1,003 | 627 | 434 | 352 | 1,117 | 1,348 | – | 118 | 1,037 | 39 |

**id, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 451 | 226 | 282 | 246 | 523 | 709 | – | 50 | 462 | 34 |
| heads | 477 | 226 | 211 | 159 | 443 | 623 | – | 40 | 441 | 52 |
| flat | 528 | 342 | 241 | 175 | 507 | 722 | – | 24 | 397 | 49 |
| auto | 774 | 438 | 222 | 168 | 532 | 667 | – | 41 | 421 | 52 |

**num, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 408 | 183 | 240 | 206 | 486 | 639 | – | 43 | 398 | 32 |
| heads | 303 | 122 | 182 | 138 | 293 | 491 | – | 27 | 281 | 35 |
| flat | 406 | 217 | 190 | 145 | 391 | 435 | – | 22 | 301 | 38 |
| auto | 547 | 289 | 180 | 141 | 281 | 448 | – | 23 | 271 | 34 |

**id, 30,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 524 | 263 | 420 | 357 | 671 | 943 | 10,537 | 42 | 586 | 32 |
| heads | 578 | 333 | 342 | 194 | 667 | 843 | 18,739 | 41 | 572 | 51 |
| flat | 491 | 373 | 331 | 179 | 625 | 871 | 12,671 | 42 | 640 | 47 |
| auto | 700 | 196 | 361 | 197 | 692 | 887 | 18,493 | 45 | 455 | 50 |

**num, 30,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 478 | 228 | 358 | 297 | 586 | 770 | 17,325 | 47 | 554 | 32 |
| heads | 371 | 75 | 243 | 188 | 439 | 731 | 21,155 | 43 | 342 | 35 |
| flat | 387 | 264 | 232 | 165 | 394 | 614 | 14,409 | 43 | 472 | 37 |
| auto | 458 | 171 | 313 | 198 | 473 | 786 | 21,060 | 48 | 351 | 35 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 537 | 214 | 634 | 492 | 734 | 1,206 | 17,046 | 40 | 725 | 32 |
| heads | 439 | 198 | 429 | 239 | 623 | 1,042 | 20,458 | 43 | 523 | 54 |
| flat | 395 | 256 | 372 | 189 | 523 | 1,013 | 16,449 | 47 | 496 | 53 |
| auto | 482 | 222 | 450 | 243 | 639 | 1,153 | 16,590 | 49 | 602 | 53 |

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 465 | 170 | 506 | 402 | 680 | 1,039 | 31,743 | 46 | 598 | 32 |
| heads | 321 | 141 | 284 | 214 | 447 | 823 | 33,984 | 36 | 453 | 39 |
| flat | 306 | 187 | 289 | 176 | 359 | 745 | 30,318 | 49 | 389 | 42 |
| auto | 349 | 157 | 292 | 221 | 465 | 975 | 34,089 | 40 | 498 | 38 |

**id, 300,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 708 | 205 | 1,000 | 744 | 993 | 1,703 | 24,535 | 43 | 1,062 | 32 |
| heads | 441 | 153 | 576 | 286 | 672 | 1,601 | 16,858 | 44 | 745 | 46 |
| flat | 419 | 205 | 551 | 226 | 771 | 1,582 | 17,081 | 44 | 620 | 44 |
| auto | 533 | 267 | 480 | 216 | 643 | 1,498 | 16,840 | 40 | 571 | 44 |

**num, 300,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| plain | 564 | 155 | 739 | 653 | 758 | 1,347 | 22,525 | 41 | 933 | 32 |
| heads | 334 | 108 | 395 | 293 | 419 | 1,552 | 15,646 | 42 | 695 | 32 |
| flat | 301 | 139 | 401 | 210 | 369 | 1,784 | 36,414 | 47 | 520 | 32 |
| auto | 394 | 189 | 329 | 234 | 372 | 969 | 34,721 | 45 | 557 | 34 |

## Switching, and building in one go

```
num
  the insert that switches, at key 501: 0.17 ms, longest 0.43 ms
  the insert that switches, at key 100,001: 9.38 ms, longest 11.86 ms
  100,000 sorted keys, one by one -> in one go: plain 11 -> 7 ms, heads 7 -> 4 ms, flat 11 -> 4 ms
  1,000,000 sorted keys, one by one -> in one go: plain 84 -> 46 ms, heads 73 -> 50 ms, flat 109 -> 18 ms

id
  the insert that switches, at key 501: 0.36 ms, longest 0.84 ms
  the insert that switches, at key 100,001: 12.90 ms, longest 18.41 ms
  100,000 sorted keys, one by one -> in one go: plain 22 -> 7 ms, heads 20 -> 15 ms, flat 17 -> 4 ms
  1,000,000 sorted keys, one by one -> in one go: plain 223 -> 38 ms, heads 138 -> 131 ms, flat 179 -> 65 ms

path
  the insert that switches, at key 501: 0.21 ms, longest 0.26 ms
  the insert that switches, at key 100,001: 14.98 ms, longest 19.04 ms
  100,000 sorted keys, one by one -> in one go: plain 30 -> 7 ms, heads 35 -> 17 ms, flat 33 -> 5 ms
  1,000,000 sorted keys, one by one -> in one go: plain 296 -> 38 ms, heads 317 -> 157 ms, flat 507 -> 95 ms
```

## Full memory cleanup with a million documents

Second of two runs. The last `no tree` shows how much the measurement itself drifts.

```
id, full cleanup in ms: no tree 49, avl 192, sorted 66, plain 60, heads 58, flat 49, wasm 51, no tree 46
num, full cleanup in ms: no tree 42, avl 224, sorted 85, plain 75, heads 68, flat 81, wasm 81, no tree 66
```

## Compared with other packages

`bee` is the public `TreeOfBee`. `sorted-as-is` is `sorted-btree` with its own comparison, `sdsl` is `js-sdsl`. Ranges give pairs of key and value. Here every package only ever saw one type of key.

**num, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 311 | 90 | 184 | 145 | 318 | 512 | – | 81 | 283 | 35 |
| sorted-as-is | 413 | 306 | 204 | 179 | 533 | 865 | – | 58 | 392 | 36 |
| sdsl | 424 | 251 | 214 | 196 | 363 | 4,114 | – | 142 | 780 | 89 |
| map | 106 | 102 | 85 | 67 | 81 | – | – | – | – | 45 |

**id, 1,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 540 | 171 | 211 | 175 | 532 | 777 | – | 114 | 456 | 52 |
| sorted-as-is | 554 | 452 | 338 | 309 | 721 | 1,311 | – | 77 | 590 | 35 |
| sdsl | 505 | 269 | 251 | 243 | 463 | 4,220 | – | 122 | 992 | 72 |
| map | 97 | 99 | 125 | 98 | 73 | – | – | – | – | 29 |

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 325 | 96 | 279 | 214 | 387 | 924 | 27,963 | 68 | 487 | 39 |
| sorted-as-is | 480 | 280 | 369 | 259 | 562 | 985 | 30,728 | 44 | 501 | 35 |
| sdsl | 388 | 77 | 412 | 394 | 497 | 4,327 | 234,890 | 86 | 975 | 88 |
| map | 108 | 112 | 97 | 62 | 101 | – | – | – | – | 53 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 444 | 158 | 404 | 239 | 524 | 1,217 | 27,674 | 66 | 615 | 54 |
| sorted-as-is | 780 | 417 | 760 | 642 | 942 | 1,923 | 38,437 | 50 | 916 | 35 |
| sdsl | 558 | 104 | 668 | 644 | 677 | 4,834 | 245,697 | 74 | 1,154 | 72 |
| map | 112 | 134 | 186 | 121 | 104 | – | – | – | – | 37 |

**num, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 370 | 75 | 435 | 252 | 457 | 1,537 | 43,961 | 77 | 516 | 39 |
| sorted-as-is | 719 | 221 | 761 | 527 | 1,027 | 1,596 | 49,922 | 68 | 916 | 35 |
| sdsl | 979 | 154 | 1,251 | 1,219 | 1,365 | 6,536 | 343,597 | 125 | 2,277 | 88 |
| map | 195 | 197 | 272 | 121 | 171 | – | – | – | – | 45 |

**id, 1,000,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 504 | 186 | 684 | 291 | 911 | 2,300 | 58,703 | 77 | 892 | 49 |
| sorted-as-is | 1,525 | 508 | 1,796 | 1,573 | 2,202 | 3,796 | 83,815 | 98 | 2,225 | 35 |
| sdsl | 1,461 | 163 | 1,700 | 1,800 | 1,798 | 7,700 | 354,917 | 119 | 2,345 | 72 |
| map | 261 | 329 | 650 | 470 | 321 | – | – | – | – | 29 |

And here each one saw numbers, short text and long text before, as in an app that has several trees:

**num, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 316 | 99 | 286 | 222 | 390 | 1,352 | 25,632 | 82 | 556 | 39 |
| sorted-as-is | 671 | 362 | 570 | 461 | 775 | 1,710 | 34,769 | 50 | 699 | 35 |
| sdsl | 515 | 93 | 613 | 569 | 614 | 4,973 | 247,646 | 100 | 1,141 | 72 |

**id, 100,000 keys** (nanoseconds per operation, bytes per key)

| Tree | insert | insertSorted | get | miss | delete | range10 | range1000 | walk | mix | bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bee | 436 | 174 | 415 | 239 | 543 | 1,338 | 23,844 | 83 | 634 | 54 |
| sorted-as-is | 807 | 461 | 789 | 646 | 984 | 1,915 | 39,769 | 53 | 936 | 35 |
| sdsl | 634 | 103 | 723 | 701 | 724 | 4,839 | 236,537 | 86 | 1,216 | 72 |
