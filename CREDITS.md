# Sources and credits

## Campus

- The [Reichman campus directory](https://www.runi.ac.il/media/yczlkc3x/campus-map_82x174_2024.pdf) informed the study of building locations, numbers and shapes. The [avenue](https://www.runi.ac.il/media/j10nyoqg/flags-av.png) and [glass façade](https://www.runi.ac.il/media/atsahd3k/flags-psy.jpg) photographs informed the flag scene. The study uses a compressed game layout.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The filtered [extract](evidence/area.osm) and projected survey data remain under ODbL. [collect.py](collect.py) projects the geometry, with north pointing right and east down. See the [boundary](https://www.openstreetmap.org/way/365951344) and [library](https://www.openstreetmap.org/way/182814089).
- The research used [Google Maps](https://www.google.com/maps/@32.17627,34.83674,18z/data=!3m1!1e3) and Playwright. The repository contains no Google imagery. The map and cursor animation illustrate the lookup offline.
- The [library photograph](https://commons.wikimedia.org/wiki/File:Marc_Rich_library_8088.jpg) by יעקב (Yaakov) is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The film uses a cropped and resized view of the upper façade with metadata removed.

## Art and sound

- [Poly Haven](https://polyhaven.com/license) supplied the processed surface maps, vegetation and sky panoramas in `art/surfaces` under CC0. The flag atlas in that folder uses [Flag Icons](https://github.com/lipis/flag-icons) under [MIT](art/Flag-icons-MIT.txt).
- The bundled fonts include [Anton](art/anton-LICENSE.txt), [Barlow](art/Barlow.txt), [Barlow Condensed](art/Barlow-Condensed.txt) and lettering derived from [Heebo](art/Heebo-OFL.txt) under SIL OFL 1.1. Yellowtail is copyright 2011 Brian J. Bonislawsky DBA Astigmatic (AOETI), distributed under [Apache 2.0](art/yellowtail-LICENSE.txt).
- The original score *Signal* uses an A–F–C–G pattern at 96 BPM. [Salamander Grand Piano](https://github.com/sfzinstruments/SalamanderGrandPiano) samples by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), were sourced as MP3s through [Tone.js](https://tonejs.github.io/audio/salamander/). The files in `music/` have been stripped of metadata. The mixer trims, repitches and layers the samples with synthesized effects. Keep this attribution with rendered copies.
- [Three.js](https://threejs.org/) powers the renderer under [MIT](art/Three-MIT.txt). The package lock records dependency versions.
- The [Sagrada Família camera studies](https://github.com/krishnerkar/sagrada-familia/blob/main/evidence/cameras.md) inspired the matched viewpoints. All camera paths, scenes and music were produced for this project.

Third-party materials retain their respective licenses. No endorsement by the university or tool providers is implied.
