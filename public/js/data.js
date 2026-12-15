// ===== VoidKings Shared Data =====
/* Roster Wild Rift 7.3g: roles principales y flex de draft */
const ROSTER=`Sylas|MJ
Aatrox|B
Ahri|M
Akali|M
Akshan|M
Alistar|S
Ambessa|B
Amumu|J
Annie|MS
Ashe|AS
Aurelion Sol|M
Aurora|M
Bard|S
Blitzcrank|S
Brand|M
Braum|S
Caitlyn|A
Camille|B
Cho'Gath|B
Corki|AM
Darius|B
Diana|J
Dr. Mundo|B
Draven|A
Ekko|M
Evelynn|J
Ezreal|A
Fiddlesticks|J
Fiora|B
Fizz|M
Galio|M
Garen|B
Gnar|B
Gragas|BJ
Graves|J
Gwen|B
Hecarim|J
Heimerdinger|M
Hwei|MS
Irelia|B
Janna|S
Jarvan IV|J
Jax|B
Jayce|B
Jhin|A
Jinx|A
K'Sante|BJ
Kai'Sa|A
Kalista|A
Karma|S
Kassadin|M
Katarina|M
Kayle|B
Kayn|J
Kennen|BM
Kha'Zix|J
Kindred|J
Kog'Maw|A
Lee Sin|J
Leona|S
Lillia|J
Lissandra|M
Lucian|A
Lulu|S
Lux|MS
Malphite|B
Maokai|SB
Master Yi|J
Mel|M
Milio|S
Miss Fortune|A
Mordekaiser|B
Morgana|S
Nami|S
Nasus|B
Nautilus|S
Nidalee|J
Nilah|A
Nocturne|J
Norra|M
Nunu & Willump|J
Olaf|J
Orianna|M
Ornn|B
Pantheon|J
Poppy|BJ
Pyke|S
Rakan|S
Rammus|J
Rell|S
Renekton|B
Rengar|J
Riven|B
Rumble|B
Ryze|M
Samira|A
Senna|AS
Seraphine|SA
Sett|B
Shen|BS
Shyvana|J
Singed|B
Sion|B
Sivir|A
Skarner|J
Smolder|A
Sona|S
Soraka|S
Swain|M
Syndra|M
Taliyah|M
Talon|J
Teemo|B
Thresh|S
Tristana|A
Tryndamere|B
Twisted Fate|M
Twitch|A
Urgot|B
Varus|A
Vayne|AB
Veigar|M
Vel'Koz|M
Vex|M
Vi|J
Viego|J
Viktor|M
Vladimir|M
Volibear|B
Warwick|J
Wukong|J
Xayah|A
Xin Zhao|J
Yasuo|M
Yone|M
Yunara|A
Yuumi|S
Zed|M
Zeri|A
Ziggs|M
Zilean|S
Zoe|M
Zyra|S`;

/* Datos editables: Nombre|Roles|Tags|Counters */
const DATA=`Shen|BJ|tank,engage,peel|Fiora,Camille,Garen,Irelia
K'Sante|B|tank,engage,dive|Darius,Jax
Garen|B|ad,dive,antitank|Teemo
Gwen|BJ|ap,scale,antitank|Shen,K'Sante,Malphite,Ornn,Poppy
Vayne|BA|ad,aa,scale,antitank|Shen,K'Sante,Malphite,Ornn,Poppy
Malphite|BJ|tank,engage,antiaa|Vayne,Kog'Maw,Smolder,Kai'Sa,Garen,Fiora,Jax,Xayah
Irelia|BM|ad,dive|Ryze
Teemo|B|antiaa,poke|Garen,Fiora,Jax,Darius,Irelia,Camille
Mordekaiser|B|ap,tank|Garen,Fiora
Ambessa|BJ|ad,dive|Ryze
Aatrox|BJ|ad,dive|Garen,Darius
Camille|BJ|ad,dive,antitank|Gwen,Ryze
Fiora|B|ad,antitank|Malphite,Ornn,Poppy,Mordekaiser
Jax|B|ad,antiaa,scale|Garen,Irelia
Ornn|B|tank,engage|Fiora
Poppy|BJ|tank,disengage,engage|Camille,Irelia,Akali,Zed,Kai'Sa,Rakan
Darius|B|ad,dive|Garen
Amumu|J|tank,engage|Jarvan IV
Skarner|J|tank,engage,pick|Lee Sin,Nidalee
Nunu & Willump|J|tank,engage,peel|Viego
Rammus|J|tank,antiaa,engage|Kai'Sa,Vayne,Smolder,Kog'Maw,Lee Sin,Jarvan IV,Wukong
Nocturne|J|ad,dive,pick|Orianna,Hwei,Brand,Syndra
Jarvan IV|J|ad,engage,dive|Hwei,Orianna,Syndra
Wukong|J|ad,engage,dive|Hwei,Syndra
Lee Sin|J|ad,dive|Hwei,Brand
Viego|J|ad,scale|Hwei
Nidalee|J|ap,pick|
Hwei|MS|ap,poke,scale|
Brand|MS|ap,poke|
Orianna|M|ap,poke,engage|Zed,Akali
Galio|M|ap,tank,engage|Syndra,Hwei,Brand,Orianna,Ryze,Viktor
Lissandra|M|ap,engage,pick|Zed,Akali
Syndra|M|ap,poke|Akali
Ryze|M|ap,scale|
Viktor|M|ap,poke|
Akali|M|ad,dive|Hwei,Syndra,Orianna,Brand
Zed|M|ad,dive|Hwei,Syndra,Brand
Swain|M|ap,tank|Zed,Akali
Kog'Maw|A|aa,scale,antitank|Shen,K'Sante,Malphite,Ornn,Poppy,Amumu
Smolder|A|ad,aa,scale|
Ezreal|A|ad,poke|
Kai'Sa|A|ad,aa,dive|Syndra,Brand
Xayah|A|ad,aa,peel|
Senna|AS|ad,poke|
Jhin|A|ad,pick|
Corki|A|ad,poke|
Ashe|A|ad,aa,pick|
Nautilus|S|tank,engage,pick|Kai'Sa,Kog'Maw,Ezreal,Jhin,Xayah,Smolder,Senna
Braum|S|tank,peel,disengage|Nautilus,Leona,Alistar,Rakan,Kai'Sa
Thresh|S|peel,pick,engage|Kai'Sa,Jhin,Senna
Rakan|S|engage,peel|
Leona|S|tank,engage|Kai'Sa,Jhin,Ezreal,Smolder
Janna|S|peel,disengage|Nautilus,Leona,Rakan,Alistar,Jarvan IV,Kai'Sa,Zed,Akali
Morgana|SM|ap,peel|Nautilus,Leona,Rakan,Alistar,Thresh,Lissandra,Galio,Jarvan IV,Amumu,Skarner,Rammus,Malphite
Lulu|S|peel,disengage|Jarvan IV,Zed,Akali,Camille,Irelia
Alistar|S|tank,engage,peel|Kai'Sa,Jhin,Ezreal
Bard|S|pick,peel|
Rell|S|tank,engage|`;

/* Profile tags adicionales */
const PROFILE={
"Aatrox":["ad"],"Ahri":["ap","pick"],"Akali":["ap","dive"],"Akshan":["ad","dive","pick"],"Alistar":["tank","engage","peel"],"Ambessa":["ad","dive"],"Amumu":["tank","engage"],"Annie":["ap","peel"],"Ashe":["peel","poke","aa"],"Aurelion Sol":["ap","scale"],"Aurora":["ap"],"Bard":["ap","engage","peel","pick"],"Blitzcrank":["tank","pick"],"Brand":["ap","poke"],"Braum":["tank","peel","disengage"],"Caitlyn":["poke","aa"],"Camille":["ad","dive"],"Cho'Gath":["ap","tank"],"Corki":["ad","poke"],"Darius":["ad"],"Diana":["ap","engage","dive"],"Dr. Mundo":["tank"],"Draven":["ad","scale","aa"],"Ekko":["ap","dive"],"Evelynn":["ap","dive"],"Ezreal":["poke","scale"],"Fiddlesticks":["ap","engage","pick"],"Fiora":["ad"],"Fizz":["ap","dive","pick"],"Galio":["ap","tank","engage"],"Garen":["tank"],"Gnar":["tank"],"Gragas":["ap","tank","engage"],"Graves":["ad"],"Hecarim":["tank","engage","dive"],"Heimerdinger":["ap","poke"],"Hwei":["ap","poke"],"Irelia":["ad","dive"],"Janna":["peel","disengage"],"Jarvan IV":["engage","dive"],"Jax":["ad"],"Jayce":["ad"],"Jhin":["ad","pick","aa"],"Jinx":["ad","scale","aa"],"K'Sante":["tank"],"Kai'Sa":["ad","dive","scale","aa"],"Kalista":["ad","aa"],"Karma":["peel"],"Kassadin":["ap","dive","scale"],"Katarina":["ap","dive"],"Kayle":["ap","scale"],"Kayn":["ad","dive"],"Kennen":["ap","engage"],"Kha'Zix":["ad","dive","pick"],"Kindred":["ad","scale","aa"],"Kog'Maw":["ad","scale","aa"],"Lee Sin":["ad","dive"],"Leona":["tank","engage"],"Lillia":["ap","engage","dive"],"Lissandra":["ap","pick"],"Lucian":["ad","aa"],"Lulu":["peel","disengage"],"Lux":["ap","peel","poke"],"Malphite":["tank","engage"],"Maokai":["ap","tank","engage","peel"],"Master Yi":["ad","dive","scale","aa"],"Mel":["ap","poke"],"Milio":["peel","disengage"],"Miss Fortune":["ad","poke","aa"],"Mordekaiser":["tank"],"Morgana":["ap","peel","disengage","pick"],"Nami":["ap","peel","disengage"],"Nasus":["tank"],"Nautilus":["tank","engage"],"Nidalee":["pick"],"Nilah":["ad","dive","aa"],"Nocturne":["dive","pick"],"Norra":["ap"],"Nunu & Willump":["tank","engage"],"Olaf":["ad","dive"],"Orianna":["ap","poke","scale"],"Ornn":["tank","engage"],"Pantheon":["ad","engage","dive"],"Poppy":["tank","engage","disengage"],"Pyke":["pick"],"Rakan":["engage","peel"],"Rammus":["tank"],"Rell":["tank","engage"],"Renekton":["ad"],"Rengar":["ad","dive","pick"],"Riven":["ad","dive"],"Rumble":["ap"],"Ryze":["ap","scale"],"Samira":["ad","dive","aa"],"Senna":["ad","peel"],"Seraphine":["ap","peel","disengage"],"Sett":["ad","tank"],"Shen":["tank","engage","peel"],"Shyvana":["ad"],"Singed":["ap","tank"],"Sion":["tank","engage"],"Sivir":["ad","poke","scale","aa"],"Skarner":["tank","engage"],"Smolder":["ad","poke","scale","aa"],"Sona":["ap","peel","disengage"],"Soraka":["ap","peel","disengage"],"Swain":["ap","tank","engage"],"Syndra":["ap","poke"],"Taliyah":["ap","engage","poke"],"Talon":["ad","dive"],"Teemo":["ad"],"Thresh":["peel","disengage","pick"],"Tristana":["ad","dive","aa"],"Tryndamere":["ad"],"Twisted Fate":["ap","pick"],"Twitch":["ad","scale","aa"],"Urgot":["ad","tank"],"Varus":["ad","poke"],"Vayne":["ad","scale","aa"],"Veigar":["ap","poke","scale"],"Vel'Koz":["ap","poke"],"Vex":["ap","pick"],"Vi":["ad","engage","dive"],"Viego":["ad","dive"],"Viktor":["ap","poke","scale"],"Vladimir":["ap","scale"],"Volibear":["ad","tank","engage"],"Warwick":["ad","tank","dive"],"Wukong":["ad","tank","engage"],"Xayah":["aa"],"Xin Zhao":["ad"],"Yasuo":["ad","dive","scale"],"Yone":["ad","dive","scale"],"Yunara":["ad","scale","aa"],"Yuumi":["peel"],"Zed":["ad","dive"],"Zeri":["ad","dive","scale","aa"],"Ziggs":["ap","poke"],"Zilean":["ap","peel","disengage"],"Zoe":["ap","pick","poke"],"Zyra":["ap","pick","poke"],
"Alistar":["ap"],"Amumu":["ap"],"Blitzcrank":["ap"],"Braum":["ap"],"Caitlyn":["ad"],
"Dr. Mundo":["ad"],"Gnar":["ad"],"Hecarim":["ad"],"Janna":["ap"],"Karma":["ap"],
"K'Sante":["ad"],"Leona":["ap"],"Lulu":["ap"],"Malphite":["ap"],"Milio":["ap"],
"Nasus":["ad"],"Nautilus":["ap"],"Nunu & Willump":["ap"],"Ornn":["ap"],"Pyke":["ad"],
"Poppy":["ad"],"Rakan":["ap"],"Rammus":["ap"],"Rell":["ap"],"Shen":["ad"],
"Sion":["ad"],"Skarner":["ap"],"Thresh":["ap"],"Yuumi":["ap"],
"Gwen":["tank","dive"],"Sylas":["ap","dive","engage"]
};

/* Tierlist Wild Rift 7.3g */
const TIERLIST={
  S:['Rammus','Kog\'Maw','Diana','Amumu','Shen','Lillia','Galio','Vladimir','Nocturne','Ashe','Camille','Karma','Ekko','Viktor','Braum','Shyvana','Skarner','Ornn','Hwei','Jax','Smolder','Jarvan IV','Orianna','Kayn','Janna','Kai\'Sa','Senna','Teemo','Thresh','Rell','Samira','Kennen','Gnar','Cho\'Gath','Dr. Mundo','Renekton','Nautilus','Ambessa','Zyra','Leona','Jayce','Maokai','K\'Sante','Nami','Malphite','Xayah','Kalista','Twisted Fate','Talon','Syndra','Varus','Nunu & Willump','Sett','Brand','Yunara','Caitlyn','Kayle','Sion','Pantheon','Mordekaiser','Taliyah','Twitch','Milio'],
  A:['Kassadin','Katarina','Kha\'Zix','Kindred','Lee Sin','Lissandra','Lucian','Lulu','Lux','Master Yi','Mel','Miss Fortune','Morgana','Nasus','Nidalee','Nilah','Norra','Olaf','Poppy','Pyke','Rakan','Rengar','Riven','Rumble','Ryze','Seraphine','Sivir','Singed','Sona','Soraka','Swain','Tristana','Tryndamere','Urgot','Vayne','Veigar','Vel\'Koz','Vex','Vi','Viego','Volibear','Warwick','Wukong','Xin Zhao','Yasuo','Yone','Yuumi','Zed','Zeri','Ziggs','Zilean','Zoe'],
  B:['Ahri','Akali','Akshan','Alistar','Annie','Aurelion Sol','Aurora','Bard','Blitzcrank','Corki','Darius','Draven','Evelynn','Ezreal','Fiddlesticks','Fiora','Fizz','Garen','Gragas','Graves','Hecarim','Heimerdinger','Irelia','Jhin','Jinx','K\'Sante'],
  C:[],
  D:[]
};

/* Composiciones del equipo (parche 7.3g) */
const COMPS=[
{id:1,name:'Front to Back',style:'peel',roles:{B:['Shen',"K'Sante",'Garen'],J:['Amumu','Skarner','Nunu & Willump'],M:['Hwei','Brand','Orianna'],A:["Kog'Maw",'Ezreal'],S:['Braum','Thresh','Nautilus']},bans:['Rammus','Malphite','Nocturne','Janna','Teemo']},
{id:2,name:'Anti-Tank Scaling',style:'scale',roles:{B:['Gwen','Garen','Irelia'],J:['Skarner','Amumu','Nunu & Willump'],M:['Hwei','Brand','Orianna'],A:['Vayne','Smolder',"Kog'Maw"],S:['Braum','Nautilus','Thresh']},bans:['Nocturne','Rammus','Malphite','Teemo','Janna']},
{id:3,name:'Hard Engage / Dive',style:'dive',roles:{B:["K'Sante",'Shen','Malphite'],J:['Jarvan IV','Nocturne','Wukong'],M:['Galio','Orianna','Lissandra'],A:["Kai'Sa",'Xayah','Ezreal'],S:['Nautilus','Rakan','Leona']},bans:['Poppy','Janna','Morgana','Lulu','Alistar']}];

/*
 * Orden competitivo del draft Wild Rift:
 * 1) Primera fase de bans: 3 por equipo (B-R-B-R-B-R).
 * 2) Primera fase de picks: 3 por equipo (B-R-R-B-B-R).
 * 3) Segunda fase de bans: 2 por equipo (R-B-R-B).
 * 4) Picks finales: 2 por equipo (R-B-B-R).
 * Total: 10 bans y 10 picks; cada equipo termina con 5 de cada uno.
 */
const DRAFT_PHASES=[
  {id:'ban-first',label:'BANS · FASE 1',shortLabel:'BAN 1',kind:'ban',sequence:'brbrbr',hint:'3 por equipo'},
  {id:'pick-first',label:'PICKS · FASE 1',shortLabel:'PICK 1',kind:'pick',sequence:'brrbbr',hint:'3 por equipo'},
  {id:'ban-second',label:'BANS · FASE 2',shortLabel:'BAN 2',kind:'ban',sequence:'rbrb',hint:'2 por equipo'},
  {id:'pick-final',label:'PICKS · FASE FINAL',shortLabel:'PICK 2',kind:'pick',sequence:'rbbr',hint:'2 por equipo'}
];
const STEPS=DRAFT_PHASES.flatMap(phase=>[...phase.sequence].map(s=>({t:phase.kind,s,phase:phase.id,phaseLabel:phase.shortLabel})));
const ROLES=['B','J','M','A','S'],RN={B:'Barón',J:'Jungla',M:'Mid',A:'ADC',S:'Soporte'};
const ROLEAB={B:'TOP',J:'JG',M:'MID',A:'ADC',S:'SUP'};

/* Win rates y ban rates parche 7.3f */
const METAT=`Rammus|54.8|2.5
Kog'Maw|54.8|0.3
Diana|54.4|0.6
Amumu|54.3|0.2
Shen|54.2|0.5
Lillia|54.1|0.8
Galio|54.0|5.3
Vladimir|53.8|2.2
Nocturne|53.6|16.7
Ashe|53.5|0.6
Camille|53.4|0.3
Karma|53.3|0.7
Ekko|53.2|0.6
Viktor|53.1|2.9
Braum|53.1|2.8
Shyvana|53.1|1.9
Skarner|52.9|0.9
Ornn|52.8|0.9
Hwei|52.8|13.2
Jax|52.6|1.5
Smolder|52.6|6.9
Jarvan IV|52.5|1.2
Orianna|52.5|1.0
Kayn|52.5|1.0
Janna|52.4|0.5
Kai'Sa|52.2|1.5
Senna|52.2|2.8
Teemo|52.2|25.2
Thresh|52.2|16.9
Rell|52.1|1.8
Samira|52.1|7.6
Kennen|51.9|1.4
Gnar|51.8|0.8
Cho'Gath|51.8|9.3
Dr. Mundo|51.8|4.2
Renekton|51.8|2.4
Nautilus|51.8|8.1
Ambessa|51.7|1.5
Zyra|51.7|29.3
Leona|51.7|9.7
Jayce|51.6|1.6
Maokai|51.6|1.3
K'Sante|51.6|15.8
Nami|51.6|0.7
Malphite|51.5|33.2
Xayah|51.5|0.8
Kalista|51.5|17.4
Twisted Fate|51.4|0.6
Talon|51.4|1.0
Syndra|51.3|9.3
Varus|51.3|1.2
Nunu & Willump|51.2|0.1
Sett|51.2|2.3
Brand|51.2|15.8
Yunara|51.2|9.4
Caitlyn|50.9|6.3
Kayle|50.9|0.7
Sion|50.9|0.5
Pantheon|50.9|4.6
Mordekaiser|50.8|23.9
Taliyah|50.8|0.9
Twitch|50.8|1.3
Milio|50.8|1.3
Ahri|50.7|1.1
Zed|50.7|3.0
Master Yi|50.6|44.0
Vex|50.6|1.1
Corki|50.6|0.2
Sona|50.6|0.7
Veigar|50.6|21.5
Vi|50.5|0.7
Lux|50.5|24.8
Aurora|50.5|2.8
Gwen|50.5|2.6
Darius|50.5|13.7
Graves|50.4|1.9
Kha'Zix|50.4|0.9
Yuumi|50.4|26.8
Jhin|50.3|1.4
Seraphine|50.1|6.0
Alistar|50.1|1.6
Wukong|50.1|0.8
Sivir|50.0|0.2
Akali|49.9|3.5
Ezreal|49.9|1.2
Garen|49.8|3.3
Heimerdinger|49.8|3.3
Soraka|49.6|2.1
Yone|49.5|9.5
Aurelion Sol|49.5|1.3
Jinx|49.5|2.1
Rakan|49.5|1.2
Warwick|49.5|0.4
Rumble|49.4|0.9
Lee Sin|49.4|12.1
Xin Zhao|49.4|2.6
Volibear|49.3|11.2
Sylas|49.3|48.4
Lissandra|49.2|3.3
Aatrox|49.2|18.4
Ryze|49.2|2.3
Ziggs|49.1|4.2
Blitzcrank|49.1|8.0
Yasuo|49.1|15.2
Kindred|49.0|0.4
Fiora|49.0|0.9
Morgana|49.0|28.3
Olaf|49.0|2.6
Lucian|48.9|1.1
Rengar|48.8|2.6
Riven|48.4|1.5
Mel|48.4|17.4
Lulu|48.4|5.2
Viego|48.4|4.6
Fiddlesticks|48.4|0.4
Vayne|48.1|10.7
Norra|48.1|5.3
Vel'Koz|48.0|0.6
Urgot|48.0|2.4
Miss Fortune|47.8|1.9
Pyke|47.5|4.6
Tristana|47.5|0.7
Annie|47.3|0.6
Katarina|47.2|1.4
Tryndamere|47.0|28.8
Akshan|47.0|0.1
Draven|47.0|13.1
Evelynn|46.9|1.0
Zeri|46.8|0.2
Nasus|46.7|2.4
Nidalee|46.4|1.8
Swain|46.2|9.8
Hecarim|46.1|0.7
Fizz|45.7|11.6
Zoe|44.9|0.5
Irelia|44.7|1.6
Bard|50.6|0.3
Gragas|50.8|0.0
Kassadin|51.9|0.4
Nilah|54.4|1.5
Poppy|49.3|0.2
Singed|53.7|0.8
Zilean|49.1|0.8`;

/* Mapeo items WildRiftMeta (español/inglés) -> DDragon item IDs */
const ITEM_MAP={
  'Botas de velocidad':'boots-of-speed','Botas del mago':'sorcerers-shoes','Botas de acero revestido':'plated-steelcaps','Botas de mercurio':'mercurys-treads','Botas de movilidad':'boots-of-mobility','Botas de lucidez ionica':'ionian-boots-of-lucidity',
  'Espada de doran':'dorans-blade','Anillo de doran':'dorans-ring','Escudo de doran':'dorans-shield','Sello oscuro':'dark-seal','Cuchilla de asalto':'long-sword','Amplificador':'amplifying-tome','Capa de agilidad':'cloak-of-agility','Gema':'ruby-crystal','Capa de negatron':'negatron-cloak','Cota de malla':'chain-vest',
  'Filo infinito':'infinity-edge','Fuerza de trinidad':'trinity-force','Hidra voraz':'ravenous-hydra','Hidra titanica':'titanichydra','Recuerdo de lord dominik':'lord-dominiks-regards','Recordatorio mortal':'mortal-reminder','Bramble vest':'bramble-vest','Armadura de espinas':'thornmail','Fuerza de la naturaleza':'force-of-nature','Juramento del caballero':'knights-vow','Medalla de los solari':'locket-of-the-iron-solari','Redencion':'redemption','Mikaels blessing':'mikaels-blessing',
  'Cosechador de esencia':'essence-reaver','Huracan de runaan':'runaans-hurricane','Filoveloz navori':'navori-quickblades','Filo de la noche':'edge-of-night','Angustia de liandry':'liandrys-anguish','Ludens companion':'ludens-companion','Sombrero mortal de rabadon':'rabadons-deathcap','Reloj de arena de zhonya':'zhonyas-hourglass','Vara de las edades':'rod-of-ages','Cetro de cristal de rylai':'rylais-crystal-scepter','Morellonomicon':'morellonomicon','Vara del vacio':'void-staff','Horizonte cosmic':'cosmic-drive',
  'Eclipse':'eclipse','Garra del merodeador':'prowlers-claw','Filofantasma':'youmuus-ghostblade','Recortador':'the-collector','Serpiente de fuego':'serpentine-fang','Arco escudo inmortal':'immortal-shieldbow','Bebedor de sangre':'bloodthirster','Guardian angel':'guardian-angel','Navori quickblades':'navori-quickblades',
  'Encantamiento: Furor':'enchantment-fury','Encantamiento: Distorsion':'enchantment-distortion','Encantamiento: Alacridad':'enchantment-alacrity','Encantamiento: Teleportacion':'enchantment-teleportation',
  'Destello':'summoner-flash','Ignite':'summoner-ignite','Teleport':'summoner-teleport','Curar':'summoner-heal','Barrera':'summoner-barrier','Fantasma':'summoner-ghost','Claridad':'summoner-clarity','Smite':'summoner-smite','Debilitar':'summoner-exhaust',
  'Electrocutar':'electrocute','Conquistador':'conqueror','Cosecha oscura':'dark-harvest','Cometa arcano':'arcane-comet','Fase de destello':'phase-rush','Depredador':'predator','Lluvia de hojas':'lethal-tempo','Ritmo fatal':'lethal-tempo','Primer golpe':'first-strike',
  'Presencia de animo':'presence-of-mind','Claridad mental':'clarity','Golpe de gracia':'coup-de-grace','Ultimo recurso':'last-stand','Derribado':'takedown','Golpe bajo':'cheap-shot','Cazador incansable':'relentless-hunter','Cazador de tesoros':'treasure-hunter','Cazador voraz':'ravenous-hunter','Cazador definitivo':'ultimate-hunter',
  'Fuerza de los siglos':'grasp-of-the-undying','Despues del impacto':'aftershock','Guardian':'guardian','Fuente de vida':'font-of-life','Inquebrantable':'unflinching','Revestimiento de huesos':'bone-plating','Demoler':'demolish','Vitalidad excesiva':'overgrowth','Revitalizar':'revitalize',
  'Entrega de galletas':'biscuit-delivery','Calzado magico':'magical-footwear','Mercado del futuro':'future-market','Intuicion cosmica':'cosmic-insight','Tonic de distorsion temporal':'time-warp-tonic','Aproximacion':'approach-velocity',
  'Golpe de escudo':'shield-bash','Condicionamiento':'conditioning','Segunda vida':'second-wind','Determinacion inquebrantable':'unflinching',
  'Orbe del infinito':'infinity-orb','Orbe infinito':'infinity-orb','Infinity Orb':'infinity-orb',
  'Cuchilla de la ruina':'ruined-king-blade','Ruined King Blade':'ruined-king-blade',
  'Guantelete de sterak':'steraks-gage','Steraks Gage':'steraks-gage',
  'Fuerza de la trinidad':'trinity-force','Trinity Force':'trinity-force',
  'Sombrero mortal de rabadon':'rabadons-deathcap','Rabadons Deathcap':'rabadons-deathcap',
  'Reloj de arena de zhonya':'zhonyas-hourglass','Zhonyas Hourglass':'zhonyas-hourglass',
  'Vara de las edades':'rod-of-ages','Rod of Ages':'rod-of-ages',
  'Cetro de cristal de rylai':'rylais-crystal-scepter','Rylais Crystal Scepter':'rylais-crystal-scepter',
  'Morellonomicon':'morellonomicon',
  'Vara del vacio':'void-staff','Void Staff':'void-staff',
  'Horizonte cosmic':'cosmic-drive','Cosmic Drive':'cosmic-drive',
  'Cosechador de esencia':'essence-reaver','Essence Reaver':'essence-reaver',
  'Huracan de runaan':'runaans-hurricane','Runaans Hurricane':'runaans-hurricane',
  'Filoveloz navori':'navori-quickblades','Navori Quickblades':'navori-quickblades',
  'Angustia de liandry':'liandrys-anguish','Liandrys Anguish':'liandrys-anguish',
  'Ludens companion':'ludens-companion','Ludens Companion':'ludens-companion',
  'Eclipse':'eclipse','Garra del merodeador':'prowlers-claw','Prowlers Claw':'prowlers-claw',
  'Filofantasma':'youmuus-ghostblade','Youmuus Ghostblade':'youmuus-ghostblade',
  'Recortador':'the-collector','The Collector':'the-collector',
  'Serpiente de fuego':'serpentine-fang','Serpentine Fang':'serpentine-fang',
  'Arco escudo inmortal':'immortal-shieldbow','Immortal Shieldbow':'immortal-shieldbow',
  'Bebedor de sangre':'bloodthirster','Bloodthirster':'bloodthirster',
  'Guardian angel':'guardian-angel','Guardian Angel':'guardian-angel',
  'Encantamiento: Furor':'enchantment-fury','Enchantment: Fury':'enchantment-fury',
  'Encantamiento: Distorsion':'enchantment-distortion','Enchantment: Distortion':'enchantment-distortion',
  'Encantamiento: Alacridad':'enchantment-alacrity','Enchantment: Alacrity':'enchantment-alacrity',
  'Encantamiento: Teleportacion':'enchantment-teleportation','Enchantment: Teleportation':'enchantment-teleportation',
  'Destello':'summoner-flash','Flash':'summoner-flash',
  'Ignite':'summoner-ignite','Teleport':'summoner-teleport','Curar':'summoner-heal','Heal':'summoner-heal',
  'Barrera':'summoner-barrier','Barrier':'summoner-barrier','Fantasma':'summoner-ghost','Ghost':'summoner-ghost',
  'Claridad':'summoner-clarity','Clarity':'summoner-clarity','Smite':'summoner-smite','Debilitar':'summoner-exhaust','Exhaust':'summoner-exhaust',
  'Electrocutar':'electrocute','Conquistador':'conqueror','Cosecha oscura':'dark-harvest','Dark Harvest':'dark-harvest',
  'Cometa arcano':'arcane-comet','Arcane Comet':'arcane-comet','Fase de destello':'phase-rush','Phase Rush':'phase-rush',
  'Depredador':'predator','Predator':'predator','Lluvia de hojas':'lethal-tempo','Lethal Tempo':'lethal-tempo',
  'Primer golpe':'first-strike','First Strike':'first-strike',
  'Presencia de animo':'presence-of-mind','Presence of Mind':'presence-of-mind','Claridad mental':'clarity',
  'Golpe de gracia':'coup-de-grace','Coup de Grace':'coup-de-grace','Ultimo recurso':'last-stand','Last Stand':'last-stand',
  'Derribado':'takedown','Takedown':'takedown','Golpe bajo':'cheap-shot','Cheap Shot':'cheap-shot',
  'Cazador incansable':'relentless-hunter','Relentless Hunter':'relentless-hunter',
  'Cazador de tesoros':'treasure-hunter','Treasure Hunter':'treasure-hunter',
  'Cazador voraz':'ravenous-hunter','Ravenous Hunter':'ravenous-hunter',
  'Cazador definitivo':'ultimate-hunter','Ultimate Hunter':'ultimate-hunter',
  'Fuerza de los siglos':'grasp-of-the-undying','Grasp of the Undying':'grasp-of-the-undying',
  'Despues del impacto':'aftershock','Aftershock':'aftershock','Guardian':'guardian',
  'Fuente de vida':'font-of-life','Font of Life':'font-of-life','Inquebrantable':'unflinching','Unflinching':'unflinching',
  'Revestimiento de huesos':'bone-plating','Bone Plating':'bone-plating','Demoler':'demolish','Demolish':'demolish',
  'Vitalidad excesiva':'overgrowth','Overgrowth':'overgrowth','Revitalizar':'revitalize','Revitalize':'revitalize',
  'Entrega de galletas':'biscuit-delivery','Biscuit Delivery':'biscuit-delivery',
  'Calzado magico':'magical-footwear','Magical Footwear':'magical-footwear',
  'Mercado del futuro':'future-market','Future Market':'future-market',
  'Intuicion cosmica':'cosmic-insight','Cosmic Insight':'cosmic-insight',
  'Tonic de distorsion temporal':'time-warp-tonic','Time Warp Tonic':'time-warp-tonic',
  'Aproximacion':'approach-velocity','Approach Velocity':'approach-velocity',
  'Golpe de escudo':'shield-bash','Shield Bash':'shield-bash',
  'Condicionamiento':'conditioning','Conditioning':'conditioning',
  'Segunda vida':'second-wind','Second Wind':'second-wind',
  'Determinacion inquebrantable':'unflinching'
};

/* Summoner spells -> DDragon spell IDs */
const SPELL_MAP={
  'Destello':'summoner-flash','Flash':'summoner-flash',
  'Ignite':'summoner-ignite','Teleport':'summoner-teleport','Teleportación':'summoner-teleport',
  'Curar':'summoner-heal','Heal':'summoner-heal',
  'Barrera':'summoner-barrier','Barrier':'summoner-barrier',
  'Fantasma':'summoner-ghost','Ghost':'summoner-ghost',
  'Claridad':'summoner-clarity','Clarity':'summoner-clarity',
  'Smite':'summoner-smite','Castigar':'summoner-smite',
  'Debilitar':'summoner-exhaust','Exhaust':'summoner-exhaust',
  'Marca':'summoner-mark','Mark':'summoner-mark'
};

/* Export for browser ES modules and Node-based tooling. */
export {ROSTER,DATA,PROFILE,TIERLIST,COMPS,DRAFT_PHASES,STEPS,ROLES,RN,ROLEAB,METAT,ITEM_MAP,SPELL_MAP};
if(typeof module!=='undefined')module.exports={ROSTER,DATA,PROFILE,TIERLIST,COMPS,DRAFT_PHASES,STEPS,ROLES,RN,ROLEAB,METAT,ITEM_MAP,SPELL_MAP};