// MK Apps — service worker : le launcher ET toutes les applis marchent sans réseau.
//
// - Installation : télécharge le launcher + tous les fichiers des applis (liste générée par
//   `node scripts/build.mjs`, entre les marqueurs ci-dessous) + les polices/bibliothèques externes.
// - Ensuite : « réseau d'abord » (tu as toujours la dernière version), avec repli sur le cache
//   si le réseau est absent, en erreur ou trop lent (> 3 s).
// - Les vidéos ne sont jamais mises en cache (trop lourdes) ; tout le reste de ce que tu ouvres l'est.
//
// NE PAS éditer à la main le bloc PRECACHE : il est réécrit à chaque build.
/*PRECACHE_START*/
const BUILD = "ee5926c657";
const FILES = ["./", "index.html", "apps.json", "manifest.webmanifest", "apple-touch-icon.png", "assets/carnet/carnet.css", "assets/carnet/carnet.js", "assets/icon-180.png", "assets/icon-32.png", "assets/icon-512.png", "assets/icones-reserve/etoile.jpg", "assets/icones-reserve/lune.jpg", "assets/icones-reserve/planete.jpg", "assets/icones-reserve/soleil.jpg", "assets/mk-apps.svg", "assets/wallpaper.jpg", "icons/500-mots.jpg", "icons/battle-tank.jpg", "icons/cours-algebre.jpg", "icons/cours-analyse.jpg", "icons/demonstration.jpg", "icons/galaxie-infinie.jpg", "icons/game-assets.jpg", "icons/hifdh-coach.jpg", "icons/idle-particule.jpg", "icons/microeconomie.jpg", "icons/quran.jpg", "icons/surchauffe-claude.jpg", "icons/surchauffe-gemini.jpg", "apps/ma-police/", "apps/ma-police/icon.svg", "apps/ma-police/index.html", "apps/ma-police/installer.html", "apps/ma-police/karim-manuscrit.mobileconfig", "apps/ma-police/karim-manuscrit.ttf", "apps/ouvre-tout/", "apps/ouvre-tout/base.json", "apps/ouvre-tout/dist/3MFLoader-ZNZXZLQD.js", "apps/ouvre-tout/dist/AMFLoader-GJCBEKCO.js", "apps/ouvre-tout/dist/ColladaLoader-CMNNUGBM.js", "apps/ouvre-tout/dist/EXRLoader-GDDJR7NT.js", "apps/ouvre-tout/dist/FBXLoader-7WICTGPO.js", "apps/ouvre-tout/dist/GCodeLoader-ES7G7VWT.js", "apps/ouvre-tout/dist/GLTFLoader-5LURG3TF.js", "apps/ouvre-tout/dist/LWOLoader-5ABA6LVP.js", "apps/ouvre-tout/dist/OBJLoader-ZA2C7IYX.js", "apps/ouvre-tout/dist/PCDLoader-NFYGZJQ4.js", "apps/ouvre-tout/dist/PLYLoader-HNYAZCEE.js", "apps/ouvre-tout/dist/RGBELoader-4ROKVVX6.js", "apps/ouvre-tout/dist/STLLoader-FJPU77BR.js", "apps/ouvre-tout/dist/TDSLoader-ANNHV2Q2.js", "apps/ouvre-tout/dist/TGALoader-L6IPFIXE.js", "apps/ouvre-tout/dist/USDZLoader-IK6YAJ2X.js", "apps/ouvre-tout/dist/UTIF-PYEUMJNU.js", "apps/ouvre-tout/dist/VOXLoader-ERTLTJBV.js", "apps/ouvre-tout/dist/VRMLLoader-XC3GLDHH.js", "apps/ouvre-tout/dist/XYZLoader-RTBANU6X.js", "apps/ouvre-tout/dist/chunk-4BOBZ47E.js", "apps/ouvre-tout/dist/chunk-DGLQ4XBH.js", "apps/ouvre-tout/dist/chunk-KJUJTED4.js", "apps/ouvre-tout/dist/chunk-P5CMWBZK.js", "apps/ouvre-tout/dist/chunk-YIAKVYJW.js", "apps/ouvre-tout/dist/colore-IGEHWZGR.js", "apps/ouvre-tout/dist/dist-4EQFER4P.js", "apps/ouvre-tout/dist/esm-ZOJMVP7P.js", "apps/ouvre-tout/dist/jszip.min-S3SGZRIW.js", "apps/ouvre-tout/dist/libarchive-UMJRYTPV.js", "apps/ouvre-tout/dist/main.js", "apps/ouvre-tout/dist/mammoth.browser-FOZAESHP.js", "apps/ouvre-tout/dist/marked.esm-BC7AJKVR.js", "apps/ouvre-tout/dist/meshopt_decoder.module-B6HGR4YT.js", "apps/ouvre-tout/dist/pdf.min-CVWWLWQ7.js", "apps/ouvre-tout/dist/purify.es-MRMOCQ6X.js", "apps/ouvre-tout/dist/trois-4U6MLQNC.js", "apps/ouvre-tout/dist/xlsx-3YCLCJXO.js", "apps/ouvre-tout/icon.svg", "apps/ouvre-tout/index.html", "apps/ouvre-tout/lib/libarchive.wasm", "apps/ouvre-tout/lib/standard_fonts/FoxitDingbats.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitFixed.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitFixedBold.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitFixedBoldItalic.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitFixedItalic.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitSerif.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitSerifBold.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitSerifBoldItalic.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitSerifItalic.pfb", "apps/ouvre-tout/lib/standard_fonts/FoxitSymbol.pfb", "apps/ouvre-tout/lib/standard_fonts/LICENSE_FOXIT", "apps/ouvre-tout/lib/standard_fonts/LICENSE_LIBERATION", "apps/ouvre-tout/lib/standard_fonts/LiberationSans-Bold.ttf", "apps/ouvre-tout/lib/standard_fonts/LiberationSans-BoldItalic.ttf", "apps/ouvre-tout/lib/standard_fonts/LiberationSans-Italic.ttf", "apps/ouvre-tout/lib/standard_fonts/LiberationSans-Regular.ttf", "apps/ouvre-tout/lib/worker-bundle.js", "apps/ouvre-tout/samples/budget.xlsx", "apps/ouvre-tout/samples/fusee.glb", "apps/ouvre-tout/samples/secret.karim", "apps/ouvre-tout/samples/surprise.zip", "apps/ouvre-tout/src/colore.js", "apps/ouvre-tout/src/construire.sh", "apps/ouvre-tout/src/fr.js", "apps/ouvre-tout/src/generer-base.py", "apps/ouvre-tout/src/main.js", "apps/ouvre-tout/src/outils.js", "apps/ouvre-tout/src/perso.js", "apps/ouvre-tout/src/trois.js", "apps/ouvre-tout/src/types.js", "apps/ouvre-tout/src/vues.js", "apps/ouvre-tout/style.css", "apps/erreurs-micro/", "apps/erreurs-micro/erreurs.json", "apps/erreurs-micro/icon.svg", "apps/erreurs-micro/index.html", "apps/erreurs-algebre-1/", "apps/erreurs-algebre-1/erreurs.json", "apps/erreurs-algebre-1/icon.svg", "apps/erreurs-algebre-1/index.html", "apps/erreurs-algo/", "apps/erreurs-algo/erreurs.json", "apps/erreurs-algo/icon.svg", "apps/erreurs-algo/index.html", "apps/erreurs-analyse-1/", "apps/erreurs-analyse-1/erreurs.json", "apps/erreurs-analyse-1/icon.svg", "apps/erreurs-analyse-1/index.html", "apps/fondant/", "apps/fondant/engine.js", "apps/fondant/game.js", "apps/fondant/icon.svg", "apps/fondant/index.html", "apps/fondant/levels.js", "apps/fortune-mill/", "apps/fortune-mill/core.js", "apps/fortune-mill/darts.js", "apps/fortune-mill/gacha.js", "apps/fortune-mill/icon.svg", "apps/fortune-mill/index.html", "apps/fortune-mill/lotto.js", "apps/fortune-mill/main.js", "apps/fortune-mill/pachi.js", "apps/fortune-mill/pixel.ttf", "apps/fortune-mill/style.css", "apps/fortune-mill/sushi.js", "apps/macro-croissance/", "apps/macro-croissance/icon.svg", "apps/macro-croissance/index.html", "apps/99-noms/", "apps/99-noms/fonts/amiri-arabic-400-normal.woff2", "apps/99-noms/icon.jpg", "apps/99-noms/index.html", "apps/99-noms/names.json", "apps/99-noms/widget.js", "apps/macro-rattrapage/", "apps/macro-rattrapage/icon.jpg", "apps/macro-rattrapage/index.html", "apps/macro-tee/", "apps/macro-tee/icon.jpg", "apps/macro-tee/index.html", "apps/deluge/", "apps/deluge/game.js", "apps/deluge/icon.jpg", "apps/deluge/index.html", "apps/deluge/sim.js", "apps/abysses/", "apps/abysses/game.js", "apps/abysses/icon.jpg", "apps/abysses/index.html", "apps/abysses/questions.js", "apps/abysses/sons/click_002.ogg", "apps/abysses/sons/confirmation_002.ogg", "apps/abysses/sons/drop_002.ogg", "apps/abysses/sons/error_004.ogg", "apps/abysses/sons/glass_002.ogg", "apps/abysses/sons/impactBell_heavy_000.ogg", "apps/abysses/sons/lowDown.ogg", "apps/abysses/sons/maximize_003.ogg", "apps/abysses/sons/question_001.ogg", "apps/abysses/sons/tick_002.ogg", "apps/vague-priere/", "apps/vague-priere/icon.jpg", "apps/vague-priere/index.html", "apps/nova/", "apps/nova/assets/img/circle_05.png", "apps/nova/assets/img/enemyBlack1.png", "apps/nova/assets/img/enemyBlack3.png", "apps/nova/assets/img/enemyBlack5.png", "apps/nova/assets/img/enemyBlue2.png", "apps/nova/assets/img/enemyBlue4.png", "apps/nova/assets/img/enemyBlue5.png", "apps/nova/assets/img/enemyGreen3.png", "apps/nova/assets/img/enemyGreen5.png", "apps/nova/assets/img/enemyRed1.png", "apps/nova/assets/img/enemyRed2.png", "apps/nova/assets/img/enemyRed4.png", "apps/nova/assets/img/fire08.png", "apps/nova/assets/img/flare_01.png", "apps/nova/assets/img/laserBlue01.png", "apps/nova/assets/img/laserGreen11.png", "apps/nova/assets/img/laserRed01.png", "apps/nova/assets/img/laserRed10.png", "apps/nova/assets/img/light_01.png", "apps/nova/assets/img/meteorBrown_big1.png", "apps/nova/assets/img/meteorBrown_med3.png", "apps/nova/assets/img/meteorGrey_big2.png", "apps/nova/assets/img/meteorGrey_med1.png", "apps/nova/assets/img/playerShip1_blue.png", "apps/nova/assets/img/playerShip1_red.png", "apps/nova/assets/img/playerShip2_blue.png", "apps/nova/assets/img/playerShip2_green.png", "apps/nova/assets/img/playerShip2_orange.png", "apps/nova/assets/img/playerShip3_green.png", "apps/nova/assets/img/playerShip3_red.png", "apps/nova/assets/img/powerupBlue_bolt.png", "apps/nova/assets/img/powerupBlue_shield.png", "apps/nova/assets/img/powerupGreen_star.png", "apps/nova/assets/img/powerupRed_bolt.png", "apps/nova/assets/img/powerupRed_shield.png", "apps/nova/assets/img/powerupYellow_star.png", "apps/nova/assets/img/shield2.png", "apps/nova/assets/img/smoke_04.png", "apps/nova/assets/img/spaceMissiles_004.png", "apps/nova/assets/img/spaceShips_001.png", "apps/nova/assets/img/spaceShips_002.png", "apps/nova/assets/img/spaceShips_003.png", "apps/nova/assets/img/spaceShips_004.png", "apps/nova/assets/img/spaceShips_005.png", "apps/nova/assets/img/spaceShips_006.png", "apps/nova/assets/img/spaceShips_007.png", "apps/nova/assets/img/spaceShips_008.png", "apps/nova/assets/img/spaceShips_009.png", "apps/nova/assets/img/spaceStation_022.png", "apps/nova/assets/img/spark_05.png", "apps/nova/assets/img/star_04.png", "apps/nova/assets/img/things_gold.png", "apps/nova/assets/img/ufoRed.png", "apps/nova/assets/img/ufoYellow.png", "apps/nova/assets/sfx/click_002.ogg", "apps/nova/assets/sfx/confirmation_002.ogg", "apps/nova/assets/sfx/highUp.ogg", "apps/nova/assets/sfx/impactMetal_heavy_000.ogg", "apps/nova/assets/sfx/laser4.ogg", "apps/nova/assets/sfx/lowDown.ogg", "apps/nova/assets/sfx/lowThreeTone.ogg", "apps/nova/assets/sfx/pepSound1.ogg", "apps/nova/assets/sfx/phaseJump1.ogg", "apps/nova/assets/sfx/phaserDown3.ogg", "apps/nova/assets/sfx/phaserUp3.ogg", "apps/nova/assets/sfx/powerUp2.ogg", "apps/nova/assets/sfx/powerUp7.ogg", "apps/nova/assets/sfx/sfx_lose.ogg", "apps/nova/assets/sfx/sfx_shieldDown.ogg", "apps/nova/assets/sfx/sfx_shieldUp.ogg", "apps/nova/assets/sfx/spaceTrash1.ogg", "apps/nova/assets/sfx/threeTone1.ogg", "apps/nova/assets/sfx/twoTone1.ogg", "apps/nova/assets/sfx/zap1.ogg", "apps/nova/assets/sfx/zapThreeToneUp.ogg", "apps/nova/game.js", "apps/nova/icon.jpg", "apps/nova/index.html", "apps/macro-perruc/", "apps/macro-perruc/data.js", "apps/macro-perruc/icon.jpg", "apps/macro-perruc/index.html", "apps/citadelles/", "apps/citadelles/icon.jpg", "apps/citadelles/index.html", "apps/fusion-2/", "apps/fusion-2/icon.jpg", "apps/fusion-2/index.html", "apps/telepixel/", "apps/telepixel/app.js", "apps/telepixel/icon.jpg", "apps/telepixel/index.html", "apps/telepixel/vendor/jsQR.js", "apps/telepixel/vendor/qrcode.js", "apps/harada-mariage/", "apps/harada-mariage/icon.jpg", "apps/harada-mariage/index.html", "apps/quench/", "apps/quench/icon.jpg", "apps/quench/index.html", "apps/adhkar/", "apps/adhkar/fonts/amiri-arabic-400-normal.woff2", "apps/adhkar/icon.jpg", "apps/adhkar/index.html", "apps/comete/", "apps/comete/icon.jpg", "apps/comete/index.html", "apps/fractale/", "apps/fractale/icon.jpg", "apps/fractale/index.html", "apps/micro-lab/", "apps/micro-lab/icon.jpg", "apps/micro-lab/index.html", "apps/orbite/", "apps/orbite/core.js", "apps/orbite/icon.jpg", "apps/orbite/index.html", "apps/orbite/levels.js", "apps/patrimoine-halal/", "apps/patrimoine-halal/icon.jpg", "apps/patrimoine-halal/index.html", "apps/qibla/", "apps/qibla/icon.jpg", "apps/qibla/index.html", "apps/traversee/", "apps/traversee/icon.jpg", "apps/traversee/index.html", "apps/caravane/", "apps/caravane/game.js", "apps/caravane/icon.jpg", "apps/caravane/index.html", "apps/caravane/style.css", "apps/racines/", "apps/racines/app.js", "apps/racines/data.js", "apps/racines/icon.jpg", "apps/racines/index.html", "apps/racines/style.css", "apps/marche-unie/", "apps/marche-unie/icon.jpg", "apps/marche-unie/index.html", "apps/rempart/", "apps/rempart/icon.jpg", "apps/rempart/index.html", "apps/bottle-flip/", "apps/bottle-flip/icon.jpg", "apps/bottle-flip/index.html", "apps/cristaux/", "apps/cristaux/engine.js", "apps/cristaux/guide.js", "apps/cristaux/icon.jpg", "apps/cristaux/index.html", "apps/cristaux/levels.js", "apps/fitra-40/", "apps/fitra-40/icon.jpg", "apps/fitra-40/index.html", "apps/bon-plan-pc/", "apps/bon-plan-pc/data.js", "apps/bon-plan-pc/duel.html", "apps/bon-plan-pc/icon.jpg", "apps/bon-plan-pc/index.html", "apps/oasis/", "apps/oasis/icon-180.png", "apps/oasis/icon.jpg", "apps/oasis/index.html", "apps/oasis/main.js", "apps/oasis/style.css", "apps/surface-3d/", "apps/surface-3d/icon.jpg", "apps/surface-3d/index.html", "apps/surface-3d/lib/OrbitControls.js", "apps/surface-3d/lib/three.min.js", "apps/tajweed/", "apps/tajweed/css/app.css", "apps/tajweed/data/course.json", "apps/tajweed/data/glossary.json", "apps/tajweed/data/modules/m00.json", "apps/tajweed/data/modules/m01.json", "apps/tajweed/data/modules/m02.json", "apps/tajweed/data/modules/m03.json", "apps/tajweed/data/modules/m04.json", "apps/tajweed/data/modules/m05.json", "apps/tajweed/data/modules/m06.json", "apps/tajweed/data/modules/m07.json", "apps/tajweed/data/modules/m08.json", "apps/tajweed/data/modules/m09.json", "apps/tajweed/data/modules/m10.json", "apps/tajweed/data/quran/001.json", "apps/tajweed/data/quran/078.json", "apps/tajweed/data/quran/079.json", "apps/tajweed/data/quran/080.json", "apps/tajweed/data/quran/081.json", "apps/tajweed/data/quran/082.json", "apps/tajweed/data/quran/083.json", "apps/tajweed/data/quran/084.json", "apps/tajweed/data/quran/085.json", "apps/tajweed/data/quran/086.json", "apps/tajweed/data/quran/087.json", "apps/tajweed/data/quran/088.json", "apps/tajweed/data/quran/089.json", "apps/tajweed/data/quran/090.json", "apps/tajweed/data/quran/091.json", "apps/tajweed/data/quran/092.json", "apps/tajweed/data/quran/093.json", "apps/tajweed/data/quran/094.json", "apps/tajweed/data/quran/095.json", "apps/tajweed/data/quran/096.json", "apps/tajweed/data/quran/097.json", "apps/tajweed/data/quran/098.json", "apps/tajweed/data/quran/099.json", "apps/tajweed/data/quran/100.json", "apps/tajweed/data/quran/101.json", "apps/tajweed/data/quran/102.json", "apps/tajweed/data/quran/103.json", "apps/tajweed/data/quran/104.json", "apps/tajweed/data/quran/105.json", "apps/tajweed/data/quran/106.json", "apps/tajweed/data/quran/107.json", "apps/tajweed/data/quran/108.json", "apps/tajweed/data/quran/109.json", "apps/tajweed/data/quran/110.json", "apps/tajweed/data/quran/111.json", "apps/tajweed/data/quran/112.json", "apps/tajweed/data/quran/113.json", "apps/tajweed/data/quran/114.json", "apps/tajweed/data/quran/index.json", "apps/tajweed/data/rules.json", "apps/tajweed/fonts/amiri-bold.woff2", "apps/tajweed/fonts/amiri-quran.woff2", "apps/tajweed/fonts/amiri.woff2", "apps/tajweed/icon.jpg", "apps/tajweed/index.html", "apps/tajweed/js/app.js", "apps/tajweed/js/ex.js", "apps/tajweed/js/quran.js", "apps/tajweed/js/store.js", "apps/galerie/", "apps/galerie/icon.jpg", "apps/galerie/index.html", "apps/galerie/media/fait-de-vos-mots.jpg", "apps/galerie/media/ibn-taymiyya.html", "apps/galerie/media/ibn-taymiyya.jpg", "apps/galerie/media/icones-mk-apps-coran.jpg", "apps/galerie/media/icones-mk-apps-dauphine.jpg", "apps/galerie/media/icones-mk-apps-dernieres.jpg", "apps/galerie/media/icones-mk-apps-jeux-2.jpg", "apps/galerie/media/icones-mk-apps-jeux.jpg", "apps/galerie/media/icones-mk-apps-maths.jpg", "apps/galerie/media/icones-mk-apps-outils.jpg", "apps/galerie/media/icones-mk-apps.jpg", "apps/galerie/media/karimonaute-studio.jpg", "apps/galerie/media/lanterne.jpg", "apps/galerie/media/lumiere-guide.jpg", "apps/galerie/media/mille-orbites.jpg", "apps/galerie/media/nuit-de-geometrie.jpg", "apps/galerie/media/nuit-du-desert.jpg", "apps/galerie/media/porte-cle-astronaute-vente.jpg", "apps/galerie/media/porte-cle-astronaute.jpg", "apps/galerie/media.json", "apps/neuro-economie/", "apps/neuro-economie/icon.jpg", "apps/neuro-economie/index.html", "apps/kinetic-pro/", "apps/kinetic-pro/app.js", "apps/kinetic-pro/icon.jpg", "apps/kinetic-pro/index.html", "apps/kinetic-pro/style.css", "apps/top-skills/", "apps/top-skills/data.js", "apps/top-skills/icon.jpg", "apps/top-skills/index.html", "apps/cao-3d/", "apps/cao-3d/gabarit.html", "apps/cao-3d/icon.jpg", "apps/cao-3d/index.html", "apps/cao-3d/models/airfryer.html", "apps/cao-3d/models/ballon-thermodynamique.html", "apps/cao-3d/models/climatiseur.html", "apps/cao-3d/models/ferme-porte.html", "apps/cao-3d/models/fusee-orbitale.html", "apps/cao-3d/models/nintendo-switch-2.html", "apps/cao-3d/models/rtx-2070-super.html", "apps/cao-3d/models/souris-sans-fil.html", "apps/cao-3d/models.json", "apps/cao-3d/thumbs/airfryer.webp", "apps/cao-3d/thumbs/ballon-thermodynamique.webp", "apps/cao-3d/thumbs/climatiseur.webp", "apps/cao-3d/thumbs/ferme-porte.webp", "apps/cao-3d/thumbs/fusee-orbitale.webp", "apps/cao-3d/thumbs/nintendo-switch-2.webp", "apps/cao-3d/thumbs/rtx-2070-super.webp", "apps/cao-3d/thumbs/souris-sans-fil.webp", "apps/kinetic/", "apps/kinetic/app.js", "apps/kinetic/icon.jpg", "apps/kinetic/index.html", "apps/kinetic/js/audio.js", "apps/kinetic/js/deck.js", "apps/kinetic/js/focus.js", "apps/kinetic/js/icons.js", "apps/kinetic/js/queue.js", "apps/kinetic/js/spring.js", "apps/kinetic/js/store.js", "apps/kinetic/js/ui.js", "apps/kinetic/style.css", "apps/raisonnement/", "apps/raisonnement/app.js", "apps/raisonnement/data.js", "apps/raisonnement/icon.jpg", "apps/raisonnement/index.html", "apps/compta-fi/", "apps/compta-fi/icon.jpg", "apps/compta-fi/index.html", "apps/macro-s1/", "apps/macro-s1/data.js", "apps/macro-s1/data2.js", "apps/macro-s1/data3.js", "apps/macro-s1/icon.jpg", "apps/macro-s1/index.html", "apps/cles-jannah/", "apps/cles-jannah/data.js", "apps/cles-jannah/fonts/amiri-arabic-400-normal.woff2", "apps/cles-jannah/fonts/amiri-arabic-700-normal.woff2", "apps/cles-jannah/fonts/amiri-quran-arabic-400-normal.woff2", "apps/cles-jannah/fonts/cormorant-garamond-latin-500-italic.woff2", "apps/cles-jannah/fonts/cormorant-garamond-latin-500-normal.woff2", "apps/cles-jannah/fonts/cormorant-garamond-latin-600-normal.woff2", "apps/cles-jannah/icon.jpg", "apps/cles-jannah/index.html", "apps/lumen/", "apps/lumen/assets/gui-CQGTY3PZ.js", "apps/lumen/assets/index-CJtwfeoF.js", "apps/lumen/assets/index-CtHC_V-O.css", "apps/lumen/icon-180.png", "apps/lumen/icon-192.png", "apps/lumen/icon-512.png", "apps/lumen/icon.jpg", "apps/lumen/icon.svg", "apps/lumen/index.html", "apps/lumen/manifest.webmanifest", "apps/lumen/sw.js", "apps/partiel-algebre/", "apps/partiel-algebre/icon.jpg", "apps/partiel-algebre/index.html", "apps/bienvenue/", "apps/bienvenue/icon.jpg", "apps/bienvenue/index.html", "apps/fusion-video/", "apps/fusion-video/icon.jpg", "apps/fusion-video/index.html"];
const EXTERNAL = ["https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js", "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css", "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js", "https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js", "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap", "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Instrument+Sans:wght@400;600;700&display=swap", "https://fonts.googleapis.com/css2?family=Archivo:wght@500;800&family=Source+Sans+3:wght@400;600;700&display=swap", "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap", "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap", "https://fonts.googleapis.com/css2?family=Fira+Code:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap", "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;700&display=swap", "https://fonts.googleapis.com/css2?family=Instrument+Sans:wdth,wght@75..100,400..700&family=Caveat+Brush&display=swap", "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap", "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;600&display=swap", "https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;800;900&display=swap", "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"];
/*PRECACHE_END*/

const CACHE = "mk-apps-" + BUILD;
const PREFIX = "mk-apps-";
const SLOW_MS = 3000;
// Domaines externes gérés = ceux trouvés dans les applis au build (+ les fichiers de police de Google).
const EXTERNAL_HOSTS = new Set([...EXTERNAL.map(u => new URL(u).hostname), "fonts.gstatic.com"]);

const OFFLINE_PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#07070d;color:#e5e7eb;font:16px system-ui;text-align:center;padding:24px">
<div><div style="font-size:42px">📡</div><p>Cette page n'est pas disponible hors connexion.<br>Ouvre-la une fois avec du réseau et elle sera gardée.</p></div>`;

// ---------- Installation : précache ----------
async function precache() {
  const cache = await caches.open(CACHE);
  const scope = self.registration.scope;
  const fresh = u => new Request(u, { cache: "reload" }); // contourne le cache HTTP (GitHub Pages: 10 min)

  // Le cœur du launcher doit être là, sinon l'installation échoue (et réessaiera).
  const core = ["./", "index.html", "apps.json", "manifest.webmanifest"];
  await Promise.all(core.map(async p => {
    const res = await fetch(fresh(new URL(p, scope)));
    if (!res.ok) throw new Error(p + " " + res.status);
    await cache.put(new URL(p, scope), res);
  }));

  // Le reste : au mieux. Un fichier manquant n'empêche pas l'installation.
  const rest = FILES.filter(p => !core.includes(p));
  await Promise.allSettled(rest.map(async p => {
    const res = await fetch(fresh(new URL(p, scope)));
    if (res.ok) await cache.put(new URL(p, scope), res);
  }));

  // Bibliothèques / polices externes (KaTeX, Google Fonts...). On lit les feuilles de style
  // pour récupérer aussi les fichiers de police (.woff2) qu'elles référencent.
  await Promise.allSettled(EXTERNAL.map(async url => {
    const res = await fetch(url);
    if (!res.ok) return;
    const isCss = /\.css(\?|$)|\/css2?\?/.test(url);
    const css = isCss ? await res.clone().text() : "";
    await cache.put(url, res);
    if (!isCss) return;
    const fonts = [...css.matchAll(/url\(\s*['"]?([^'")\s]+\.woff2[^'")\s]*)['"]?\s*\)/g)].map(m => new URL(m[1], url).href);
    await Promise.allSettled([...new Set(fonts)].map(async f => {
      const r = await fetch(f);
      if (r.ok) await cache.put(f, r);
    }));
  }));
}

self.addEventListener("install", e => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  // On ne supprime QUE nos anciens caches (celui de Lumen, par exemple, n'est pas à nous).
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ---------- Requêtes ----------
const storable = (req, res) =>
  res && res.status === 200 && res.type === "basic" && !req.headers.has("range");

async function networkFirst(e) {
  const req = e.request;
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req, { ignoreSearch: true });

  // no-cache : on redemande toujours au serveur (sinon le cache HTTP de GitHub Pages garde l'ancienne version 10 min).
  const net = fetch(req, { cache: "no-cache" }).then(res => {
    if (storable(req, res)) {
      const copy = res.clone();
      e.waitUntil(cache.put(req, copy).catch(() => {}));
    }
    return res;
  });
  e.waitUntil(net.catch(() => {})); // laisse la mise à jour du cache finir même si on a déjà répondu

  if (!cached) {
    return net.catch(() => req.mode === "navigate"
      ? new Response(OFFLINE_PAGE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })
      : Response.error());
  }
  const usable = net.then(res => (res.ok ? res : cached)).catch(() => cached);
  const slow = new Promise(r => setTimeout(() => r(cached), SLOW_MS));
  return Promise.race([usable, slow]);
}

async function cacheFirstExternal(e) {
  const req = e.request;
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === "opaque")) e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
  return res;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (req.headers.has("range") || req.destination === "video" || req.destination === "audio") return; // vidéos : réseau direct
    e.respondWith(networkFirst(e));
  } else if (EXTERNAL_HOSTS.has(url.hostname)) {
    e.respondWith(cacheFirstExternal(e));
  }
  // Autres domaines (ex. api.github.com) : on ne touche à rien.
});
