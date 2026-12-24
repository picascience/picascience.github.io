// ext : famille | description | avec quoi l'ouvrir pour de vrai
const T=`
png|image|Image sans perte, garde la transparence|
jpg jpeg jfif|image|Photo compressée, le format le plus courant|
gif|image|Image animée, 256 couleurs|
webp|image|Image web légère de Google|
avif|image|Image très compressée, dérivée de la vidéo AV1|
heic heif|image|Photo iPhone|Photos (Apple)
bmp|image|Image brute de Windows, non compressée|
ico|image|Icône Windows ou de site web|
svg|image|Dessin vectoriel, net à toutes les tailles|Inkscape, Illustrator, Figma
tif tiff|image|Image haute qualité pour l'impression et le scan|
psd psb|image|Projet Photoshop avec calques|Photoshop, Photopea (gratuit)
ai|image|Dessin Adobe Illustrator|Illustrator, Inkscape
kra|image|Projet Krita avec calques|Krita (gratuit)
xcf|image|Projet GIMP avec calques|GIMP (gratuit)
procreate|image|Dessin Procreate|Procreate sur iPad
sketch|image|Maquette d'interface Sketch|Sketch, Figma
fig|image|Maquette Figma|Figma
cr2 cr3|image|Photo brute d'un appareil Canon|Lightroom, darktable (gratuit)
nef|image|Photo brute d'un appareil Nikon|Lightroom, darktable (gratuit)
arw|image|Photo brute d'un appareil Sony|Lightroom, darktable (gratuit)
dng|image|Photo brute, format ouvert d'Adobe|Lightroom, darktable (gratuit)
raf orf rw2|image|Photo brute d'appareil photo|darktable (gratuit)
qoi|image|Image sans perte, format minuscule créé par une seule personne|
mp4 m4v|video|Vidéo, le format universel|
mov|video|Vidéo Apple QuickTime|
webm|video|Vidéo web ouverte|
mkv|video|Conteneur vidéo avec pistes et sous-titres|VLC (gratuit)
avi|video|Vieux conteneur vidéo de Windows|VLC (gratuit)
wmv flv|video|Ancienne vidéo web ou Windows|VLC (gratuit)
prproj|video|Projet Premiere Pro|Premiere Pro
aep|video|Projet After Effects|After Effects
drp|video|Projet DaVinci Resolve|DaVinci Resolve (gratuit)
mp3|audio|Son compressé, lu partout|
wav|audio|Son brut non compressé|
m4a aac|audio|Son compressé, format d'Apple et du web|
ogg oga opus|audio|Son compressé, format libre|VLC (gratuit)
flac|audio|Son compressé sans perte|
aif aiff|audio|Son brut d'Apple|
pdf|doc|Document figé, identique partout|
doc|doc|Ancien document Word|Word, LibreOffice (gratuit)
docx|doc|Document Word|Word, LibreOffice (gratuit)
odt|doc|Document LibreOffice|LibreOffice (gratuit)
rtf|doc|Texte mis en forme, vieux format commun|
pages|doc|Document Pages|Pages (Apple)
epub|doc|Livre numérique|Livres (Apple), Calibre
md|doc|Texte avec mise en forme simple|
txt|doc|Texte brut|
tex|doc|Document LaTeX, très utilisé en maths|Overleaf (gratuit)
xlsx xlsm xlsb|tableau|Classeur Excel|Excel, LibreOffice (gratuit)
xls|tableau|Ancien classeur Excel|Excel, LibreOffice (gratuit)
ods|tableau|Tableur LibreOffice|LibreOffice (gratuit)
numbers|tableau|Tableur Numbers|Numbers (Apple)
csv tsv|tableau|Tableau en texte brut|
pptx|doc|Présentation PowerPoint|PowerPoint, LibreOffice (gratuit)
ppt|doc|Ancienne présentation PowerPoint|PowerPoint, LibreOffice (gratuit)
key|doc|Présentation Keynote|Keynote (Apple)
odp|doc|Présentation LibreOffice|LibreOffice (gratuit)
zip|archive|Dossier compressé|
rar|archive|Archive WinRAR|7-Zip (gratuit)
7z|archive|Archive 7-Zip, très compressée|7-Zip (gratuit)
tar gz tgz bz2 xz|archive|Archive du monde Linux|7-Zip (gratuit)
iso|archive|Copie complète d'un CD ou DVD|
cbz cbr|archive|Livre d'images : une archive renommée|
jar|archive|Programme Java : un ZIP renommé|Java
apk|archive|Appli Android : un ZIP renommé|Android
ipa|archive|Appli iPhone : un ZIP renommé|
dmg|archive|Disque d'installation Mac|macOS
exe|systeme|Programme Windows|Windows
msi|systeme|Installateur Windows|Windows
dll|systeme|Morceau de programme partagé, Windows|
bat|systeme|Suite de commandes Windows|
sh|code|Suite de commandes Linux ou Mac|
blend|3d|Scène Blender|Blender (gratuit)
glb gltf|3d|Modèle 3D pour le web et les jeux|Blender (gratuit)
obj|3d|Modèle 3D en texte, le plus échangé|Blender (gratuit)
stl|3d|Modèle pour l'impression 3D|Blender, Cura (gratuits)
fbx|3d|Modèle 3D animé d'Autodesk|Blender (gratuit)
3mf|3d|Modèle moderne pour l'impression 3D|Cura, PrusaSlicer (gratuits)
ply|3d|Modèle ou nuage de points scanné|MeshLab (gratuit)
dae|3d|Modèle 3D d'échange COLLADA|Blender (gratuit)
3ds|3d|Vieux modèle 3D Studio|Blender (gratuit)
usdz|3d|Modèle 3D en réalité augmentée d'Apple|
vox|3d|Modèle en cubes MagicaVoxel|MagicaVoxel (gratuit)
gcode|3d|Trajet de la buse d'une imprimante 3D|Cura (gratuit)
step stp|3d|Pièce CAO exacte|FreeCAD (gratuit)
f3d|3d|Projet Fusion 360|Fusion
fcstd|3d|Projet FreeCAD|FreeCAD (gratuit)
skp|3d|Modèle SketchUp|SketchUp
dwg dxf|3d|Plan AutoCAD|AutoCAD, LibreCAD (gratuit)
max|3d|Scène 3ds Max|3ds Max
c4d|3d|Scène Cinema 4D|Cinema 4D
py|code|Programme Python|Python, VS Code (gratuits)
ipynb|code|Carnet Jupyter : code, texte et résultats|Google Colab (gratuit)
js mjs|code|Programme JavaScript|
ts tsx jsx|code|JavaScript typé ou avec interface|VS Code (gratuit)
html htm|code|Page web|N'importe quel navigateur
css|code|Style d'une page web|
json|code|Données structurées en texte|
xml|code|Données structurées avec balises|
yml yaml toml ini|code|Réglages en texte|
c h|code|Programme C|
cpp hpp|code|Programme C++|
cs|code|Programme C#|
java|code|Programme Java|
gd|code|Script Godot|Godot (gratuit)
tscn godot|code|Scène ou projet Godot|Godot (gratuit)
sql|code|Requêtes de base de données|
db sqlite sqlite3|systeme|Base de données SQLite|DB Browser for SQLite (gratuit)
rbxl rbxm|3d|Monde ou modèle Roblox|Roblox Studio (gratuit)
unitypackage|archive|Paquet Unity|Unity
ttf otf|police|Police d'écriture|
woff woff2|police|Police d'écriture pour le web|
srt vtt|video|Sous-titres|
torrent|systeme|Adresse d'un partage pair à pair|
sav|systeme|Sauvegarde de jeu ou données SPSS|
ics|doc|Événement de calendrier|Calendrier
vcf|doc|Fiche de contact|Contacts
eml|doc|E-mail enregistré|Mail
`;
export const FR={};
for(const l of T.trim().split('\n')){const[e,f,d,o]=l.split('|');for(const x of e.split(' '))FR[x]={f,d,o}}
export const FAM={image:['Image','#e5484d'],video:['Vidéo','#8e4ec6'],audio:['Son','#d6409f'],doc:['Document','#0b68cb'],tableau:['Tableau','#16803c'],archive:['Archive','#946800'],'3d':['3D','#c2410c'],code:['Code','#0e7490'],police:['Police','#5b5bd6'],systeme:['Système','#52606d'],perso:['Perso','#d9480f'],autre:['Autre','#52606d']};
