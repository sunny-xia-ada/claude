#!/bin/bash
cd /home/claude/tut
(node film.mjs hand) > out/L_a 2>&1 &
(node film.mjs touch; node film.mjs open) > out/L_b 2>&1 &
(node film.mjs rec; node film.mjs end) > out/L_c 2>&1 &
(node film.mjs card; node film.mjs dress; node film.mjs intro) > out/L_d 2>&1 &
wait; echo done > out/L_done
