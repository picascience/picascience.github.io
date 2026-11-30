// Contenu de cours — Macro S1B, Dossier 4 : séquence des comptes PERRUC
window.ACCOUNTS = [
  { id:"P", num:"1", letter:"P", name:"Compte de production", family:"courant",
    obj:"Faire apparaître la valeur ajoutée créée par le SI grâce à son activité productive.",
    L:["Consommations intermédiaires (CI)"],
    R:["Production : marchande au prix de base, non marchande au coût de revient, pour emploi final propre"],
    solde:"Valeur ajoutée brute (VAB)", f:"VAB = Production − CI",
    tip:"Prix de base = prix d’acquisition − impôts sur les produits + subventions sur les produits. Les impôts sur les produits (TVA…) n’apparaissent donc jamais en emploi chez les SI hors APU." },
  { id:"E", num:"2", letter:"E", name:"Compte d’exploitation", family:"courant",
    obj:"Partage primaire de la valeur ajoutée entre les facteurs de production : les salariés (rémunération), l’entreprise (EBE) et l’État (autres impôts nets sur la production).",
    L:["Rémunération des salariés versée = salaires nets + CSS + CSP (coût total du travail, « super-brut »)","Autres impôts sur la production nets des subventions d’exploitation (CET, taxe foncière…)"],
    R:["VAB"],
    solde:"EBE (SNF, SF, APU) ou Revenu mixte brut (entrepreneurs individuels, ménages)", f:"EBE = VAB − Rémunération des salariés − Autres impôts nets sur la production",
    tip:"Revenu mixte : chez l’entrepreneur individuel, on ne peut pas séparer la rémunération de son travail de son profit. L’EBE est le bon indicateur du profit brut des SNF/SF et leur principal revenu primaire." },
  { id:"R1", num:"3", letter:"R", name:"Compte de répartition primaire (affectation des revenus primaires)", family:"courant",
    obj:"Décrire la formation des revenus primaires : revenus issus de la participation directe à la production (travail et propriété du capital), avant toute redistribution.",
    L:["Revenus de la propriété versés (intérêts, dividendes…)"],
    R:["EBE / Revenu mixte","Rémunération des salariés reçue (ménages)","Impôts sur la production et les importations reçus (APU, dont TVA)","Subventions versées, en négatif (APU)","Revenus de la propriété reçus"],
    solde:"Solde brut des revenus primaires (SBRP ou SRP)", f:"SBRP = EBE (ou RMB) + RS reçue + impôts nets reçus + revenus de la propriété reçus − revenus de la propriété versés",
    tip:"Le salaire versé est en EMPLOI dans le compte d’exploitation des SNF, mais en RESSOURCE dans le compte de répartition primaire des ménages : même opération, comptes différents !" },
  { id:"R2", num:"4", letter:"R", name:"Compte de répartition secondaire (redistribution du revenu)", family:"courant",
    obj:"Enregistrer les opérations de redistribution, qui ne sont pas directement liées à la production, pour obtenir le revenu après redistribution.",
    L:["Impôts courants sur le revenu, les sociétés et le patrimoine (versés)","Cotisations sociales (versées)","Prestations sociales autres qu’en nature (versées)","Autres transferts courants (versés)"],
    R:["SBRP","Impôts courants sur le revenu, les sociétés, le patrimoine (reçus)","Cotisations sociales (reçues)","Prestations sociales autres qu’en nature (reçues)","Autres transferts courants (reçus)"],
    solde:"Revenu disponible brut (RDB)", f:"RDB = SBRP + transferts courants reçus − transferts courants versés",
    tip:"Les cotisations sociales sont un EMPLOI des MÉNAGES (pas des employeurs) et une RESSOURCE des APU. Le RDB est ce qui pourra être consommé." },
  { id:"U", num:"5", letter:"U", name:"Compte d’utilisation du revenu disponible", family:"courant",
    obj:"Décrire l’utilisation du RDB : consommation finale ou épargne.",
    L:["Consommation finale (CF) : seulement ménages, APU et ISBLSM"],
    R:["RDB"],
    solde:"Épargne brute (EB)", f:"EB = RDB − Consommation finale",
    tip:"SNF et SF n’ont pas de consommation finale : pour elles, ce compte ne joue aucun rôle et RDB = EB. Les APU et ISBLSM consomment elles-mêmes leur production non marchande. L’épargne fait le lien entre opérations courantes et accumulation." },
  { id:"C", num:"6", letter:"C", name:"Compte de capital", family:"accumulation",
    obj:"Utilisation NON financière de l’épargne brute et des transferts en capital nets : la formation du capital (accumulation non financière).",
    L:["FBCF (investissement)","Variations de stocks (ΔS)","Acquisitions nettes d’objets de valeur","Acquisitions nettes d’actifs non financiers non produits (terrains, actifs incorporels)","Capacité (+) ou besoin (−) de financement"],
    R:["Épargne brute (EB)","Transferts en capital à recevoir (+) : aides à l’investissement, impôts en capital, autres transferts","Transferts en capital à payer (−)"],
    solde:"Capacité (+) ou besoin (−) de financement", f:"CF/BF = EB + transferts en capital nets − FBCF − ΔS − acquisitions nettes d’actifs non produits / objets de valeur",
    tip:"Convention : la capacité/besoin de financement se place TOUJOURS à gauche (côté variations d’actifs), en + si capacité, en − si besoin. C’est LE solde des comptes non financiers." },
  { id:"F", num:"7", letter:"F", name:"Compte financier (hors programme)", family:"accumulation",
    obj:"Décrire les opérations financières : comment la capacité est placée ou comment le besoin est financé.",
    L:["Acquisition nette d’actifs financiers (variation de créances)"],
    R:["Capacité (+) ou besoin (−) de financement","Accroissement net des passifs (variation de dettes)"],
    solde:"Accroissement net des passifs (solde financier)", f:"Capacité ⇒ hausse des actifs financiers ; Besoin ⇒ hausse des passifs",
    tip:"Articulation : capacité de financement (non financier) ⇒ variation POSITIVE des ACTIFS financiers ; besoin de financement ⇒ variation POSITIVE des PASSIFS." }
];

window.PRINCIPLES = [
  ["Deux familles d’opérations","Création / usage de la richesse (production, consommation, importation…) et répartition de la richesse (salaires versés/reçus, impôts, cotisations…)."],
  ["Opération de répartition = 2 inscriptions","Inscrite chez DEUX SI différents, une fois en emploi, une fois en ressource : ce que gagne un SI est déduit du revenu d’un autre. Ex : cotisations = emploi des ménages, ressource des APU."],
  ["Opération sur produits = 1 inscription","Création/usage de richesse : apparaît une seule fois, dans la séquence du SI concerné, côté emploi OU ressource."],
  ["Comptes articulés","Le solde d’un compte (ressources − emplois) devient la première ressource du compte suivant."],
  ["Courants vs accumulation","Comptes 1 à 5 : emplois / ressources. Comptes 6 et 7 : variations d’actifs / variations de passifs (patrimoine)."],
  ["Même structure pour tous","La séquence est identique pour tous les SI résidents ; seul le Reste du monde a une séquence différente."],
  ["Brut","Tous les soldes sont BRUTS (avant consommation de capital fixe) : VAB, EBE, SBRP, RDB, EB."]
];

window.SECTORS = {
  "Ménages": [
    ["P","CI","Production marchande ; production pour emploi final propre (ex : loyers imputés)","VAB"],
    ["E","Rémunération des salariés (les ménages peuvent être employeurs) ; autres impôts nets","VAB","Revenu mixte"],
    ["R1","Revenus de la propriété versés (intérêts…)","Revenu mixte ; rémunération des salariés reçue ; revenus de la propriété reçus","SBRP"],
    ["R2","Impôts sur le revenu ; cotisations sociales ; autres transferts courants","SBRP ; prestations sociales (hors transferts en nature) ; autres transferts courants","RDB"],
    ["U","Dépense de consommation finale","RDB","Épargne brute"],
    ["C","FBCF (logement) ; variation de stocks ; terrains (acquisitions − cessions) ; CF/BF","Épargne brute ; transferts en capital reçus − versés","Capacité / besoin de financement"]
  ],
  "SNF": [
    ["P","CI","Production marchande ; production pour emploi final propre","VAB"],
    ["E","Rémunération des salariés ; autres impôts nets sur la production","VAB","EBE"],
    ["R1","Revenus de la propriété versés (intérêts, dividendes)","EBE ; revenus de la propriété reçus","SBRP"],
    ["R2","Impôt sur les sociétés ; primes d’assurance ; prestations sociales ; autres transferts courants","SBRP ; cotisations sociales ; autres transferts courants","RDB"],
    ["U","(pas de consommation finale)","RDB","Épargne brute = RDB"],
    ["C","FBCF ; variation de stocks ; terrains ; CF/BF","Épargne brute ; transferts en capital reçus − versés","Capacité / besoin de financement"]
  ],
  "APU": [
    ["P","CI","Production marchande ; production pour emploi final propre ; production non marchande","VAB"],
    ["E","Rémunération des salariés (fonctionnaires) ; autres impôts nets","VAB","EBE"],
    ["R1","Revenus de la propriété versés (intérêts de la dette)","EBE ; revenus de la propriété reçus ; TVA ; autres impôts sur la production et les importations − subventions","SBRP"],
    ["R2","Prestations sociales","SBRP ; impôts sur le revenu et le patrimoine ; cotisations sociales","RDB"],
    ["U","Consommation finale individuelle ; consommation finale collective","RDB","Épargne brute"],
    ["C","FBCF ; CF/BF","Épargne brute ; transferts en capital reçus − versés","Capacité / besoin de financement"]
  ]
};
window.SECTOR_NB = {
  "Ménages":"NB : les ménages peuvent aussi être employeurs et verser des rémunérations à leurs salariés. Leur solde d’exploitation s’appelle revenu mixte (entrepreneurs individuels).",
  "SNF":"NB : certaines SNF touchent des cotisations et versent des prestations (ex : pensions de certaines grandes entreprises publiques). Pas de consommation finale ⇒ RDB = EB.",
  "APU":"NB : les APU peuvent avoir une production marchande (ex : la cantine d’une école publique, non séparée en UPH). Elles consomment elles-mêmes leur production non marchande. Ce sont elles qui reçoivent tous les impôts sur la production (dont TVA) au compte de répartition primaire."
};

window.RDM = [
  ["Seules les opérations avec l’économie nationale","On n’enregistre que la contrepartie des opérations des résidents impliquant des non-résidents."],
  ["Séquence différente","Pas de comptes de production ni d’exploitation → compte extérieur des opérations sur biens et services. Répartition primaire + secondaire → compte extérieur des revenus primaires et des transferts courants. Le compte de capital demeure."],
  ["Biens et services : point de vue NATIONAL","Importations de la nation = RESSOURCE ; exportations de la nation = EMPLOI (dans le compte extérieur des opérations sur B&S). Solde : solde extérieur des biens et services."],
  ["Autres comptes : point de vue du RdM","Salaires, intérêts, dividendes versés à des non-résidents = RESSOURCES du RdM. Solde : solde des opérations courantes avec le RdM (SOC)."],
  ["Exemple du salarié en mission","Salaire versé par une société étrangère à un résident en mission de 3 mois = EMPLOI du RdM ; ses cotisations au pays étranger = RESSOURCES du RdM. S’il devient non-résident, plus rien n’est enregistré."],
  ["Lecture du solde","Si le RdM importe plus de la nation qu’il n’exporte vers elle (OR négligeables) : besoin de financement du RdM = capacité de financement de la nation, qui exporte des capitaux vers le RdM."]
];

// Exemples chiffrés du poly
window.EXAMPLES = {
  menage: { title:"Le ménage de l’intro (Tableau 3)",
    data:"Salaires 25 000 ; prestations 2 200 ; intérêts et dividendes 1 500 ; impôt 2 000 ; consommation 18 000 ; logement 8 000.",
    rows:[
      ["Production","VAB","0",""],
      ["Exploitation","Revenu mixte","0",""],
      ["Répartition primaire","SBRP","26 500","= 25 000 + 1 500"],
      ["Répartition secondaire","RDB","26 700","= 26 500 + 2 200 − 2 000"],
      ["Utilisation","Épargne brute","8 700","= 26 700 − 18 000"],
      ["Capital","Capacité de financement","700","= 8 700 − 8 000 (logement = FBCF)"]
    ]},
  impots: { title:"Traitement des impôts (Tableau 2)",
    data:"SNF : production 100 au prix de base, CI 40, impôts nets sur la production 30 dont 20 sur les produits ⇒ autres impôts = 10. Prix d’acquisition = 120.",
    rows:[
      ["SNF – Production","VAB","60","100 − 40"],
      ["SNF – Exploitation","EBE","50","60 − 10 (autres impôts)"],
      ["SNF – Rép. primaire","SBRP","50","EBE"],
      ["APU – Rép. primaire","SBRP","30","impôts nets sur la production reçus (20 + 10)"],
      ["Ménages – Utilisation","Consommation finale","120","au prix d’acquisition"]
    ],
    note:"Les 20 d’impôts sur les produits n’ont pas de ligne en emploi : on les lit « en miroir » = 120 (conso au prix d’acquisition) − 100 (production au prix de base). Ils apparaissent en ressource des APU : double enregistrement. 120 = 90 pour le producteur (avant CI) + 30 pour l’État." },
  cotis: { title:"Circuit des cotisations (annexe)",
    data:"Salaires nets 9 ; cotisations patronales (CSP) 5 ; cotisations salariales (CSS) 6.",
    rows:[
      ["SNF – Exploitation (emploi)","Rémunération des salariés","20","9 + 5 + 6"],
      ["Ménages – Rép. primaire (ressource)","Rémunération des salariés","20","SBRP = 20"],
      ["Ménages – Rép. secondaire (emploi)","Cotisations versées","11","5 + 6"],
      ["APU – Rép. secondaire (ressource)","Cotisations reçues","11","RDB des APU = 11"]
    ]}
};

window.PIEGES = [
  "Les cotisations sociales PATRONALES sont versées par les ménages dans la séquence (compte de répartition secondaire), pas par les entreprises : pour les SNF, elles sont incluses dans la rémunération des salariés (compte d’exploitation).",
  "Rémunération des salariés = salaires NETS + CSS + CSP. Si l’énoncé donne les trois, il faut les additionner.",
  "TVA / impôts sur les produits : AUCUNE ligne en emploi pour les SNF (production au prix de base). Ressource des APU au compte de RÉPARTITION PRIMAIRE (pas secondaire !).",
  "Autres impôts sur la production (CET, taxe foncière) : emploi du compte d’EXPLOITATION des SI hors APU.",
  "Impôt sur le revenu / impôt sur les sociétés : compte de répartition SECONDAIRE (impôts courants), pas primaire.",
  "Intérêts et dividendes = revenus de la propriété = répartition PRIMAIRE (revenu primaire : propriété du capital).",
  "Prestations sociales en espèces : répartition SECONDAIRE. Transferts sociaux en nature : compte de redistribution du revenu en nature (→ RDB ajusté).",
  "SNF et SF : pas de consommation finale ⇒ RDB = Épargne brute.",
  "Achat de logement par un ménage = FBCF (compte de capital), PAS consommation finale.",
  "Achat de terrain = acquisition d’actif non financier NON PRODUIT (compte de capital), pas FBCF.",
  "Capacité / besoin de financement : toujours côté GAUCHE du compte de capital, signe − si besoin.",
  "Solde d’exploitation des ménages (EI) = REVENU MIXTE, pas EBE.",
  "Subventions sur la production : ressource des APU au compte de répartition primaire, mais en NÉGATIF.",
  "Reste du monde : importations = ressource et exportations = emploi (point de vue national) UNIQUEMENT pour le compte des biens et services ; ensuite, on prend le point de vue du RdM.",
  "Transferts en capital (aides à l’investissement, impôts en capital, legs, donations, annulations de dettes) : compte de CAPITAL, pas répartition secondaire.",
  "Production non marchande : évaluée au COÛT DE REVIENT ; production marchande : au PRIX DE BASE."
];

window.FLASH = [
  ["Que signifie PERRUC ?","Production – Exploitation – Répartition primaire – Répartition secondaire (Redistribution) – Utilisation du revenu – Capital"],
  ["Solde du compte de production","Valeur ajoutée brute (VAB) = Production − CI"],
  ["Solde du compte d’exploitation","EBE (SNF, SF, APU) ou revenu mixte brut (entrepreneurs individuels)"],
  ["Solde du compte de répartition primaire","Solde brut des revenus primaires (SBRP)"],
  ["Solde du compte de répartition secondaire","Revenu disponible brut (RDB)"],
  ["Solde du compte d’utilisation du revenu","Épargne brute (EB) = RDB − CF"],
  ["Solde du compte de capital","Capacité (+) ou besoin (−) de financement"],
  ["Solde du compte financier","Accroissement net des passifs (solde financier)"],
  ["Grandeur qui articule opérations courantes et accumulation","L’épargne brute"],
  ["Solde des comptes NON financiers","La capacité / le besoin de financement"],
  ["Dans quel compte lit-on le partage primaire de la VA ?","Le compte d’exploitation : VAB partagée entre salariés (rémunération), État (autres impôts nets sur la production) et entreprise (EBE)"],
  ["Qu’est-ce qu’un revenu primaire ?","Revenu reçu du fait de la participation directe à la production : revenus du travail et de la propriété du capital, avant redistribution"],
  ["Contenu de la rémunération des salariés","Salaires nets + cotisations sociales salariales (CSS) + cotisations sociales patronales (CSP) : le coût total du travail (« super-brut »)"],
  ["Qui n’a pas de consommation finale ?","SNF et SF ⇒ leur RDB = leur épargne brute"],
  ["Qui a une consommation finale ?","Ménages, APU et ISBLSM"],
  ["Comptes d’opérations courantes","Les 5 premiers (P, E, R, R, U) : raisonnement en emplois / ressources"],
  ["Comptes d’accumulation","Compte de capital + compte financier : raisonnement en variations d’actifs / variations de passifs"],
  ["Les 3 catégories de transferts en capital","Impôts en capital ; aides à l’investissement ; autres transferts en capital (legs, donations, indemnisations de dégâts, annulations de dettes…)"],
  ["Capacité de financement ⇒ dans le compte financier ?","Variation positive des ACTIFS financiers (placements)"],
  ["Besoin de financement ⇒ dans le compte financier ?","Variation positive des PASSIFS (emprunts, dettes)"],
  ["Où sont les impôts sur les produits (TVA) ?","Ressource des APU au compte de répartition primaire ; chez les autres SI, lus « en miroir » (production au prix de base vs conso au prix d’acquisition)"],
  ["Où sont les autres impôts sur la production ?","Emploi du compte d’exploitation des SI hors APU ; ressource des APU en répartition primaire"],
  ["Cotisations sociales : emploi de qui ? ressource de qui ?","Emploi des MÉNAGES, ressource des APU (compte de répartition secondaire)"],
  ["Comptes du RdM","Compte extérieur des opérations sur B&S ; compte extérieur des revenus primaires et transferts courants ; compte de capital"],
  ["RDB ajusté (RDBA)","RDB + transferts sociaux en nature reçus − versés (compte de redistribution du revenu en nature). Son utilisation : consommation finale effective"]
];

window.ORAL = [
  ["Dans quel compte lit-on le partage primaire de la valeur ajoutée ? Comment s’effectue-t-il ?","Dans le compte d’exploitation. La VAB (ressource) est partagée entre les facteurs de production : la rémunération des salariés (salaires nets + cotisations salariales et patronales), l’État via les autres impôts sur la production nets des subventions, et le reste, l’EBE (ou revenu mixte pour les EI), qui rémunère l’entreprise et le capital."],
  ["Quel est le solde du compte de capital d’un agent ? Quelles informations donne-t-il ?","La capacité (+) ou le besoin (−) de financement. C’est le solde de tous les comptes non financiers : il indique si, après ses opérations sur produits et de répartition, et après avoir financé son investissement (FBCF, stocks, terrains) avec son épargne et ses transferts en capital nets, le SI peut financer les autres SI (capacité) ou doit se financer auprès d’eux (besoin). Il se place toujours à gauche du compte de capital."],
  ["Citez la séquence des comptes et leurs soldes.","1. Production → VAB ; 2. Exploitation → EBE / revenu mixte ; 3. Répartition primaire → SBRP ; 4. Répartition secondaire → RDB ; 5. Utilisation du revenu → épargne brute ; 6. Capital → capacité/besoin de financement ; 7. Financier → accroissement net des passifs."],
  ["Pourquoi dit-on que les comptes sont « articulés » ?","Parce que le solde de chaque compte (ressources − emplois) constitue la première ressource du compte suivant, dont on étudie ensuite l’utilisation. Ex : la VAB est le solde de P et la ressource de E."],
  ["Différence entre répartition primaire et secondaire ?","La répartition primaire enregistre les revenus liés directement à la production (travail : rémunération des salariés ; capital : revenus de la propriété ; impôts sur la production pour les APU). La répartition secondaire enregistre la redistribution, non liée à la production : impôts courants sur le revenu et le patrimoine, cotisations, prestations sociales, autres transferts courants."],
  ["Quel est le rôle de l’épargne brute dans la séquence ?","Solde du compte d’utilisation du revenu (RDB − CF), elle fait le lien entre les comptes d’opérations courantes et les comptes d’accumulation : elle est la première ressource du compte de capital et finance l’accumulation non financière, puis financière."],
  ["Pourquoi les SNF ont-elles RDB = épargne brute ?","Parce qu’elles n’ont pas de dépense de consommation finale (réservée aux ménages, APU et ISBLSM) : le compte d’utilisation du revenu ne joue aucun rôle pour elles."],
  ["Comment sont enregistrés les impôts sur la production ?","Les autres impôts nets sur la production (CET, taxe foncière) sont un emploi du compte d’exploitation des SI hors APU. Les impôts nets sur les produits (TVA) n’apparaissent pas en emploi : la production est au prix de base, on les lit en miroir entre consommation au prix d’acquisition et production au prix de base. L’ensemble est une ressource des APU au compte de répartition primaire."],
  ["Expliquez le circuit des cotisations sociales dans la séquence.","Pour les SNF, la rémunération des salariés versée (emploi d’exploitation) = salaires nets + CSS + CSP : c’est le coût du travail. Les ménages reçoivent ce total en ressource de répartition primaire, puis versent l’ensemble des cotisations (CSS + CSP) en emploi de répartition secondaire. Les APU les reçoivent en ressource de répartition secondaire."],
  ["Différence entre EBE et revenu mixte ?","Les deux sont des soldes du compte d’exploitation. L’EBE (SNF, SF) mesure le profit brut. Le revenu mixte concerne les entrepreneurs individuels (ménages) : il mélange la rémunération du travail non salarié de l’entrepreneur et son profit, impossibles à séparer."],
  ["Pourquoi une opération de répartition est-elle inscrite deux fois ?","Parce qu’elle est un transfert de revenu entre deux SI : ce qui est gagné par l’un est déduit par l’autre. Elle apparaît en emploi chez le payeur et en ressource chez le receveur (ex : cotisations, emploi des ménages, ressource des APU). Une opération sur produits n’apparaît qu’une fois."],
  ["Comment s’articulent comptes non financiers et compte financier ?","Par la capacité/besoin de financement, solde du compte de capital. Une capacité se traduit dans le compte financier par une hausse des actifs financiers (placements) ; un besoin par une hausse des passifs (emprunts)."],
  ["En quoi la séquence du Reste du monde est-elle particulière ?","Elle ne retrace que les opérations avec les résidents. Pas de comptes de production et d’exploitation : un compte extérieur des opérations sur B&S (point de vue national : importations en ressources, exportations en emplois). Ensuite un compte extérieur des revenus primaires et transferts courants (point de vue du RdM), puis le compte de capital."],
  ["Que mesure le RDB et pourquoi est-il essentiel ?","Le revenu disponible brut est le revenu après redistribution (solde du compte de répartition secondaire). Il mesure ce que le SI peut consommer ou épargner."],
  ["Qu’est-ce que la capacité de financement d’un ménage dans l’exemple du cours ?","SBRP = 25 000 + 1 500 = 26 500 ; RDB = 26 500 + 2 200 − 2 000 = 26 700 ; EB = 26 700 − 18 000 = 8 700 ; capacité = 8 700 − 8 000 (logement, FBCF) = 700."]
];

// Opérations à ranger : [libellé, SI, compte, côté G/D, explication]
window.OPS = [
  ["Rémunération des salariés reçue","Ménages","R1","D","Revenu primaire du travail : ressource du compte de répartition primaire des ménages."],
  ["Intérêts et dividendes reçus","Ménages","R1","D","Revenus de la propriété reçus : ressource de répartition primaire."],
  ["Intérêts versés sur un crédit","Ménages","R1","G","Revenus de la propriété versés : emploi de répartition primaire."],
  ["Loyers imputés (propriétaires de leur logement)","Ménages","P","D","Production pour emploi final propre : ressource du compte de production."],
  ["Consommations intermédiaires d’un artisan","Ménages","P","G","CI : emploi du compte de production."],
  ["Impôt sur le revenu","Ménages","R2","G","Impôt courant sur le revenu : emploi de répartition secondaire."],
  ["Cotisations sociales (salariales + patronales)","Ménages","R2","G","Les cotisations sont un emploi des MÉNAGES en répartition secondaire."],
  ["Allocations familiales reçues","Ménages","R2","D","Prestation sociale en espèces : ressource de répartition secondaire."],
  ["Dépense de consommation finale","Ménages","U","G","Emploi du compte d’utilisation du RDB."],
  ["Achat d’un logement neuf","Ménages","C","G","FBCF : variation d’actif du compte de capital (pas de la consommation !)."],
  ["Achat d’un terrain","Ménages","C","G","Actif non financier non produit : compte de capital, côté variations d’actifs."],
  ["Héritage reçu","Ménages","C","D","Autre transfert en capital reçu : compte de capital, côté variations de passifs (ressource)."],
  ["Salaire versé à une aide à domicile","Ménages","E","G","Les ménages peuvent être employeurs : rémunération versée = emploi d’exploitation."],
  ["Revenu mixte (comme ressource)","Ménages","R1","D","Solde de E, il devient la 1re ressource du compte de répartition primaire."],
  ["Salaires nets + CSS + CSP versés","SNF","E","G","Rémunération des salariés = coût total du travail : emploi d’exploitation."],
  ["Contribution économique territoriale (CET)","SNF","E","G","Autre impôt sur la production : emploi d’exploitation."],
  ["Taxe foncière payée par l’entreprise","SNF","E","G","Autre impôt sur la production : emploi d’exploitation."],
  ["Dividendes versés aux actionnaires","SNF","R1","G","Revenus de la propriété versés : emploi de répartition primaire."],
  ["Intérêts d’un emprunt bancaire","SNF","R1","G","Revenus de la propriété versés : emploi de répartition primaire."],
  ["Dividendes reçus d’une filiale","SNF","R1","D","Revenus de la propriété reçus : ressource de répartition primaire."],
  ["EBE (comme ressource)","SNF","R1","D","Solde de E, il devient la 1re ressource de la répartition primaire."],
  ["Impôt sur les sociétés","SNF","R2","G","Impôt courant sur les sociétés : emploi de répartition secondaire."],
  ["Prime d’assurance dommages","SNF","R2","G","Autre transfert courant : emploi de répartition secondaire."],
  ["Production vendue (au prix de base)","SNF","P","D","Ressource du compte de production."],
  ["Matières premières consommées","SNF","P","G","Consommations intermédiaires : emploi du compte de production."],
  ["Achat d’une machine","SNF","C","G","FBCF : variation d’actif du compte de capital."],
  ["Hausse des stocks","SNF","C","G","Variation de stocks : variation d’actif du compte de capital."],
  ["Aide à l’investissement reçue de l’État","SNF","C","D","Transfert en capital reçu : compte de capital, côté droit."],
  ["Pensions versées (grande entreprise publique)","SNF","R2","G","Prestations sociales versées : emploi de répartition secondaire."],
  ["TVA reçue","APU","R1","D","Impôt sur les produits : ressource des APU en répartition PRIMAIRE."],
  ["Autres impôts sur la production reçus","APU","R1","D","Ressource de répartition primaire des APU."],
  ["Subventions d’exploitation versées","APU","R1","D","Inscrites en ressource de répartition primaire, avec un signe NÉGATIF."],
  ["Impôt sur le revenu reçu","APU","R2","D","Ressource de répartition secondaire."],
  ["Impôt sur les sociétés reçu","APU","R2","D","Ressource de répartition secondaire."],
  ["Cotisations sociales reçues","APU","R2","D","Ressource de répartition secondaire (miroir de l’emploi des ménages)."],
  ["Allocations chômage versées","APU","R2","G","Prestations sociales versées : emploi de répartition secondaire."],
  ["Traitements des fonctionnaires","APU","E","G","Rémunération des salariés : emploi d’exploitation."],
  ["Production non marchande (au coût de revient)","APU","P","D","Ressource du compte de production."],
  ["Production de la cantine d’une école publique","APU","P","D","Production marchande des APU : ressource du compte de production."],
  ["Dépense de défense nationale","APU","U","G","Consommation finale collective : emploi du compte d’utilisation."],
  ["Construction d’une route","APU","C","G","FBCF : variation d’actif du compte de capital."],
  ["Intérêts de la dette publique","APU","R1","G","Revenus de la propriété versés : emploi de répartition primaire."],
  ["Droits de succession reçus","APU","C","D","Impôt en capital : transfert en capital, compte de capital côté droit."]
];

// QCM : [question, [choix], index bonne réponse, explication]
window.QCM = [
  ["Quel est l’ordre de la séquence PERRUC ?",["Production, Exploitation, Répartition primaire, Répartition secondaire, Utilisation, Capital","Production, Épargne, Revenu, Répartition, Utilisation, Capital","Exploitation, Production, Répartition, Revenu, Utilisation, Consommation","Production, Exploitation, Revenu, Redistribution, Usage, Crédit"],0,"P-E-R-R-U-C (+ compte financier)."],
  ["Le solde du compte de production est :",["L’EBE","La VAB","Le SBRP","La production au prix de base"],1,"VAB = Production − CI."],
  ["Le solde du compte d’exploitation d’une SNF est :",["Le revenu mixte","La VAB","L’EBE","Le SBRP"],2,"EBE pour SNF, SF (et APU) ; revenu mixte pour les EI."],
  ["Le solde du compte d’exploitation d’un entrepreneur individuel est :",["L’EBE","Le revenu mixte brut","Le salaire","Le RDB"],1,"Il mêle rémunération du travail et profit, indissociables."],
  ["Le solde du compte de répartition secondaire est :",["L’épargne brute","Le SBRP","Le RDB","La capacité de financement"],2,"RDB = revenu après redistribution."],
  ["Le solde du compte de capital est :",["L’épargne brute","La capacité ou le besoin de financement","L’accroissement net des passifs","La FBCF"],1,"C’est le solde des comptes non financiers."],
  ["Quelle grandeur articule comptes d’opérations courantes et comptes d’accumulation ?",["La VAB","Le RDB","L’épargne brute","L’EBE"],2,"L’épargne brute, solde de U, est la 1re ressource du compte de capital."],
  ["On lit le partage primaire de la valeur ajoutée dans le :",["Compte de production","Compte d’exploitation","Compte de répartition primaire","Compte de répartition secondaire"],1,"VAB → salariés, État (autres impôts), EBE."],
  ["La rémunération des salariés versée par une SNF comprend :",["Les seuls salaires nets","Salaires nets + cotisations salariales","Salaires nets + cotisations salariales + patronales","Salaires nets + impôt sur le revenu"],2,"C’est le coût total du travail (« super-brut »)."],
  ["Les cotisations sociales patronales sont, dans la séquence :",["Un emploi des SNF au compte de répartition secondaire","Un emploi des ménages au compte de répartition secondaire","Une ressource des ménages au compte de capital","Absentes de la séquence"],1,"Elles sont incluses dans la RS reçue par les ménages, qui les reversent aux APU."],
  ["La TVA reçue par les APU est inscrite :",["En ressource du compte de répartition secondaire","En ressource du compte de répartition primaire","En emploi du compte d’exploitation des SNF","En ressource du compte de production des APU"],1,"Les impôts sur la production et les importations sont des revenus primaires des APU."],
  ["La taxe foncière payée par une SNF est inscrite :",["En emploi du compte d’exploitation","En emploi du compte de répartition secondaire","En emploi du compte de capital","Elle n’apparaît pas"],0,"Autre impôt sur la production : prélèvement sur la VA."],
  ["Pourquoi les impôts sur les produits n’apparaissent-ils pas en emploi chez les SNF ?",["Ils sont exonérés","La production est évaluée au prix de base","Ils sont payés par le RdM","Ils sont inclus dans l’EBE"],1,"Prix de base = prix d’acquisition − impôts sur les produits + subventions."],
  ["L’impôt sur les sociétés est inscrit en :",["Emploi de répartition primaire","Emploi d’exploitation","Emploi de répartition secondaire","Emploi du compte de capital"],2,"Impôt courant sur le revenu des sociétés."],
  ["Les dividendes versés par une SNF sont :",["Un emploi de répartition primaire","Un emploi de répartition secondaire","Un emploi d’exploitation","Une variation de passif"],0,"Revenus de la propriété → revenus primaires."],
  ["Pour les SNF :",["CF = RDB","RDB = Épargne brute","EBE = RDB","VAB = EBE"],1,"Pas de consommation finale."],
  ["Quels SI ont une dépense de consommation finale ?",["SNF et SF","Ménages, APU, ISBLSM","Ménages uniquement","Tous les SI"],1,"APU et ISBLSM consomment leur production non marchande."],
  ["L’achat d’un logement neuf par un ménage est :",["Une consommation finale","Une FBCF au compte de capital","Une CI","Un transfert en capital"],1,"Investissement des ménages."],
  ["Un ménage a une épargne brute de 8 700 et achète un logement 8 000 :",["Besoin de financement de 700","Capacité de financement de 700","Capacité de 8 700","RDB de 700"],1,"8 700 − 8 000 = +700."],
  ["Où se place la capacité/besoin de financement dans le compte de capital ?",["À droite, côté passifs","À gauche, côté variations d’actifs","Selon le signe","Hors du compte"],1,"Toujours à gauche, en négatif si besoin."],
  ["Une capacité de financement se traduit dans le compte financier par :",["Une hausse des passifs","Une hausse des actifs financiers","Une baisse de l’épargne","Une hausse de la FBCF"],1,"Le SI place sa capacité (prêts, titres…)."],
  ["Un besoin de financement se traduit dans le compte financier par :",["Une hausse des passifs","Une hausse des actifs","Une hausse de la VAB","Rien"],0,"Le SI emprunte / s’endette."],
  ["Une aide à l’investissement reçue par une entreprise est :",["Une subvention d’exploitation","Un transfert courant","Un transfert en capital","Une production"],2,"Compte de capital, côté droit."],
  ["Lequel N’EST PAS un transfert en capital ?",["Impôt en capital","Aide à l’investissement","Legs","Prestation sociale"],3,"La prestation sociale est un transfert courant (répartition secondaire)."],
  ["Les comptes d’accumulation raisonnent en :",["Emplois / ressources","Variations d’actifs / variations de passifs","Produits / charges","Stocks / flux"],1,"Ils retracent la variation du patrimoine."],
  ["Un revenu primaire est :",["Un revenu de redistribution","Un revenu issu de la participation directe à la production","Toujours un salaire","Un revenu versé par les APU"],1,"Travail ou propriété du capital."],
  ["Une opération de répartition est inscrite :",["Une fois, chez un seul SI","Deux fois, chez deux SI, une fois en emploi et une fois en ressource","Deux fois, chez le même SI","Uniquement chez les APU"],1,"Transfert entre SI."],
  ["Le salaire versé par une SNF à un ménage est inscrit :",["En emploi d’exploitation des SNF et ressource de répartition primaire des ménages","En emploi de répartition primaire des deux","En ressource d’exploitation des ménages","En emploi de répartition secondaire des SNF"],0,"Même opération, comptes différents."],
  ["Production non marchande des APU : elle est évaluée…",["Au prix de base","Au prix d’acquisition","Au coût de revient","Au prix du marché"],2,"Faute de prix de marché."],
  ["Les cotisations sociales reçues par les APU sont inscrites :",["Ressource de répartition primaire","Ressource de répartition secondaire","Ressource d’exploitation","Ressource du compte de capital"],1,"Miroir de l’emploi des ménages."],
  ["Dans le compte extérieur des opérations sur biens et services du RdM, les importations de la nation sont :",["Un emploi","Une ressource","Hors compte","Un transfert"],1,"Point de vue national : elles s’ajoutent aux produits disponibles."],
  ["Dans le compte extérieur des revenus, des dividendes versés à un non-résident sont :",["Un emploi du RdM","Une ressource du RdM","Non enregistrés","Une exportation"],1,"Pour ce compte, on adopte le point de vue du RdM."],
  ["Le RdM a un besoin de financement vis-à-vis de la nation. Donc :",["La nation a un besoin de financement","La nation a une capacité de financement et exporte des capitaux","La nation importe des capitaux","Le solde est nul"],1,"Ce que l’un doit, l’autre le finance."],
  ["Quels comptes sont supprimés pour le RdM ?",["Capital et financier","Production et exploitation","Utilisation et capital","Aucun"],1,"Remplacés par le compte extérieur des opérations sur B&S."],
  ["Les subventions d’exploitation versées par les APU apparaissent :",["En emploi de répartition secondaire","En ressource de répartition primaire, avec un signe négatif","En emploi du compte de capital","En ressource d’exploitation"],1,"Comme on le voit dans le tableau du compte d’affectation des revenus primaires."],
  ["Avec production 100 (prix de base), CI 40, autres impôts nets 10 : l’EBE vaut",["60","50","40","90"],1,"VAB 60 − 10 = 50."],
  ["Production 100 au prix de base, impôts sur les produits 20 : prix d’acquisition ?",["80","100","120","130"],2,"100 + 20."],
  ["Salaires nets 9, CSP 5, CSS 6 : les cotisations versées par les ménages valent",["5","6","11","20"],2,"CSS + CSP = 11 (RS reçue = 20)."],
  ["SBRP 26 500 ; prestations 2 200 ; impôt 2 000. RDB ?",["26 300","26 700","28 700","24 500"],1,"26 500 + 2 200 − 2 000."],
  ["Le compte qui donne le revenu disponible brut ajusté (RDBA) est :",["Le compte de redistribution du revenu en nature","Le compte d’utilisation","Le compte de capital","Le compte d’exploitation"],0,"RDBA = RDB + transferts sociaux en nature reçus − versés."],
  ["L’achat d’un terrain est enregistré :",["En FBCF","En acquisition nette d’actifs non financiers non produits","En consommation intermédiaire","Au compte financier"],1,"Un terrain n’est pas produit."],
  ["L’EBE est un bon indicateur :",["Du revenu des ménages","Du profit brut des SNF et SF","De l’épargne des APU","De la redistribution"],1,"C’est aussi leur principal revenu primaire."]
];
