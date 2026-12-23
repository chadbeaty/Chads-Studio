import type { BatBalance } from "./store/types";

/**
 * Gapper's slowpitch bat catalog: brands and models a hitter can pick instead of typing.
 *
 * Rebuilt 2026-12-23 from the published product lists of twelve slowpitch stores (Smash It Sports, Headbanger Sports,
 * CheapBats, SPC Sports, Diamond Sport Gear, Softball Universal, Suncoast, Bats Plus, Baseball Monkey, and the
 * Anarchy, Axe and Proton stores), the makers' own pages (DeMarini, Easton, Miken, Worth, Combat, Onyx, Spartan,
 * Greinert, StringKing, California), Slo-Pitch Central's reviews, and the USSSA, NSA and SSUSA licensed-maker lists,
 * plus older bats named in store and resale listings. It aims to hold every slowpitch bat, but new ones and small-run editions
 * come out all the time, so "Not listed (type it)" always stays: this list never blocks saving a bat.
 *
 * One entry per model: lengths, weights, years and one-piece/two-piece builds are collapsed. A licensed maker whose
 * models no source names has an empty list, and the form asks for the model. To add a bat, add a line to its brand;
 * never add one that no store, maker or listing shows, and leave loads or stamps blank when no source gives them.
 *
 * Shorthand "Name|loads|stamps": loads E = end-loaded (incl. Maxload, Supermax, XL, Ya Ya, Big Boy, Motherload),
 * H = half-ounce / mid load, B = balanced. Stamps U = USSSA, A = USA/ASA, N = NSA, I = ISA, S = SSUSA senior.
 * The most common comes first and fills in the form; the player can still change it. ("USA" means U, S and A.)
 */

export const BAT_CERTS = ["USSSA", "USA/ASA", "NSA", "ISA", "SSUSA (senior)", "Multi-stamp", "Other"] as const;

export type CatalogModel = {
  name: string;
  /** Load options this model comes in (first is the most common). */
  loads?: Exclude<BatBalance, "unknown">[];
  /** Stamps this model comes in (first is the most common). */
  certs?: string[];
};
export type CatalogBrand = { brand: string; models: CatalogModel[] };

const LOAD: Record<string, Exclude<BatBalance, "unknown">> = { E: "end-loaded", H: "half-end", B: "balanced" };
const CERT: Record<string, string> = { U: "USSSA", A: "USA/ASA", N: "NSA", I: "ISA", S: "SSUSA (senior)" };

/** "Name|EB|UA" → model. Loads and stamps are optional. */
function parse(entry: string): CatalogModel {
  const [name, l = "", c = ""] = entry.split("|");
  const m: CatalogModel = { name: name.trim() };
  if (l) m.loads = [...l].map((k) => LOAD[k]).filter(Boolean);
  if (c) m.certs = [...c].map((k) => CERT[k]).filter(Boolean);
  return m;
}

const RAW: Record<string, string[]> = {
  Adidas: [
    "Melee|B|S", "Ruckus|EB|U",
  ],
  Anarchy: [
    "100 Proof|E|U", "1776|H|A", "22 A Day|HE|UAS", "240 Twelve Orange|E|U", "33 Forever||UAS", "50 KAL|H|S", "98 Proof|E|A",
    "All Aloha|E|UA", "All Love|E|UAS", "Always Humble|B|UAS", "Ambush|E|U", "America|E|UAS", "American|H|A", "Amped John Williams||A",
    "Anarchy USA|E|S", "Annihilation|E|S", "Apocalyptic|E|U", "Archaic|H|S", "Atomic|E|UA", "Aurora|B|UAS", "Autism Awareness|EBH|UAS",
    "Awakening|E|AS", "Baked|EH|UA", "Bazooka|E|ASU", "Bazooka Grape Edition|E|USA", "Bazooka Pink Edition|E|UAS", "Beer|H|U",
    "Blizzard|H|S", "Blood Money|E|U", "Bloodline|E|SUA", "Bowser|E|SU", "BR14|E|S", "Brownie|E|U", "Bubble Bubble|EB|UA",
    "Busch Apple|E|UAS", "Busch Lime|E|UAS", "Cammed|E|S", "Carpe Diem|H|A", "Cerberus|EH|UA", "Childhood Cancer|E|UA", "Chomper|E|UA",
    "Code Green|B|AU", "Code Red|E|UA", "Como La Flor|E|U", "Crush Cancer Pink|E|A", "Crush Cancer Schiffhauer Strong|E|U", "Demon|EH|A",
    "Demon Black|E|A", "Demon Fire|H|A", "Demon LC Black Edition|H|A", "Demon LC Purple Edition|H|A", "Dia De Los Muertos|E|UA",
    "Diablo|H|S", "Disciple||A", "Don't Blink|E|UA", "Doodlebob|E|UA", "Double Dip Cookie Dough|E|UA", "Double Dip Cookies n Cream|HE|UA",
    "Double Dip Mint Chocolate Chip|E|AU", "Double Dip Neapolitan|E|UAS", "Double Dip Peanut Butter|E|UAS", "Double Dip Strawberry|H|UA",
    "El Capitan|E|S", "El Capitan 2.0|E|S", "El Capitan Black|E|SUA", "El Capitan Whiteout|E|S", "Every Child Matters|E|AU", "Fenrir|EH|UA",
    "Fireball|E|USA", "Firestick|E|UA", "Flip (Camo)|E|U", "Flip Money|EB|UA", "Foolish Black|HE|S", "Foolish Red|E|S", "Foolish Teal|B|S",
    "Foolish White|E|S", "Four Horsemen|E|U", "Free Smoke|E|UAS", "Fresh|E|UAS", "GAS|E|U", "GAS Nimmo|E|S", "GAS Pearson|E|U",
    "Gimmiedat|HE|UA", "GOAT|EB|UA", "GOAT White|B|U", "God Mode|E|AU", "Groovy|B|UAS", "Hades|E|UA", "Happy Holidays from Whoville|E|UA",
    "Helix Mutated 2||U", "Hellfire Club|E|UA", "Insurrection|E|A", "Invictus|E|S", "Jekyll|E|A", "Jester|E|UA", "Joker|EH|UAS",
    "Keep Going|E|AU", "Killshot|E|USA", "King of Kings Black Edition|E|U", "King of Kings White Edition|B|U", "Kings and Queens||U",
    "Kings of Anarchy|E|UA", "Klutch Black||U", "Klutch Prototype||U", "Klutch Zebra|B|U", "Lemonhead|E|SUA", "Loco||A", "Magic Mike|E|UA",
    "McQuades|E|A", "Memento Mori|E|UA", "Mic Drop|E|U", "Minotaur|E|UA", "Moon Child|H|U", "Mountain Dawe|B|UA", "MPT|EH|U", "Nation||U",
    "Naturdays|H|A", "Naughty or Nice|E|UA", "New Beginnings|E|U", "Nimmo|H|SU", "Nitrous|E|S", "Nitrous FA13 Forged||U", "OG|BHE|S",
    "OGKP|H|UA", "Ol' Reliable|E|UA", "Open Szn|E|SU", "Open Szn Night Edition||A", "Outkast|E|S", "Pasifika|E|UA", "Pathfinder|E|U",
    "Performer|E|S", "Phat Boy|E|U", "Pigskin|E|UAS", "Pineapple X|E|UA", "Pink|B|U", "Pitbull||A", "Poseidon|B|UA", "Prototype Black|E|U",
    "Prototype Blue|B|U", "Prototype Dawe Pink|B|U", "Prototype Mint|E|U", "Prototype White|EH|U", "Psychedelic V1|E|UA",
    "Psychedelic V2|E|UA", "PTSD Awareness|E|UAS", "Pura Calidad|E|U", "Purge|H|U", "Radioactive|EH|US", "Rapture|H|A", "Reawakening||A",
    "Rebellion||A", "Reign|E|A", "Relentless|E|UA", "Retro Man|E|UAS", "Rosa Reaper|E|UA", "Salvation|E|UA", "Samurai|EH|SUA",
    "Save 2nd Base|E|UA", "Seven|E|UA", "Shatter|E|U", "Shock & Dawe|B|UA", "Shock & Dawe Blackout|B|U",
    "Shock & Dawe Cartoon Edition|B|UA", "Shock & Dawe Whiteout|B|U", "Slick|E|UA", "Slick v2|E|A", "Slick v2 Hybrid|E|U", "Solo|E|U",
    "Sour Diesel|E|UA", "Still Dangerous|E|S", "Streets|E|U", "Streets Blue|E|U", "Streets Purple|E|A", "Subzero|H|U", "Syndicate|H|UA",
    "Tank|E|U", "Team Omen|E|S", "Temptation|E|UA", "Texas Smoke|H|U", "Thin Blue Line|E|USA", "Thin Red Line|E|USA", "Too Hefty|E|UA",
    "Trebellion|E|UAS", "Tribe|E|U", "Trick or Treat|E|UA", "Two Face|E|UA", "Unbroken Rose|E|UA", "Undisputed 14|E|U", "Vibranium|E|UA",
    "Viper|EB|U", "Vittoria|H|U", "War Club|E|U", "War Ready|E|US", "War Ready Spec Ops|E|UAS", "Wet N Wild|E|UA", "Whaley|E|UAS",
    "Whatabat Black||U", "Whatabat Orange||U", "Whatabat White||U", "Wolfpack Edition||A", "Young Money|E|UA", "Zeus|E|UA",
  ],
  Anderson: [
    "Ambush||UA", "Flex||AU", "Ignite", "Rocketech||AU", "Techzilla", "Wraith||U",
  ],
  "Anonymous Athletics": [],
  Axe: [
    "Avenge|EB|SA", "Avenge Pro|EB|U", "Avenge Pro Special Edition|EB|U", "Dabacle|BEH|UA", "Disturbance|EHB|AS",
    "Disturbance Kyle Pearson|H|S", "Element|EB|UA", "Fury|E|U", "Fury Bravo|EHB|U", "Fury Bravo i57 Team Edition|H|U",
    "Fury Bravo Joey Kampfer|EH|U", "Fury Bravo John Radich|H|U", "Fury Bravo Justine Smith|B|U", "Fury Bravo Money Mac Rio Edition|E|U",
    "Fury Bravo OG KP|E|U", "Fury Bravo Zane Migues|E|U", "Inferno||S", "Pro Hard Maple (wood)||A", "Scorch||A",
  ],
  "Boombah Pure": [
    "Boom Load (Green)|E|UN", "Boom Load (Royal Blue)|E|UN", "Ciara Lovato \"Yang\"|E|U", "Control (Purple)|B|UN", "Control (Teal)|B|UN",
    "Integrity||U", "Kylee Studioso \"Double Shot\"|E|U", "Mamba Mentality|H|U", "Meltron Straight Fire||U", "Nuke Load (Orange)|E|UN",
    "Nuke Load (Red)|E|UN", "Strike Eagle||S", "Vanessa Owsley \"Yin\"|E|U", "WOC Boom|E|UN",
  ],
  "California Bat Company": [
    "California Blue|H|S", "California Love|E|S", "Savage BSC Edition", "Special Forces",
  ],
  Combat: [
    "B1|E", "CR1 Badman|E|U", "CR1 Badman (Bradley Jones)|E|U", "CR1 Badman Outdoors|E|UA", "CR1 Big Rig (Cody Roton)|E|U",
    "CR1 Coastal (Bradley Jones)|E|UA", "CR1 Cookie Jar (Bradley Jones)|E|UA", "CR1 Cookies & Cream|B|U",
    "CR1 Cookies & Cream (Bradley Jones)|E|U", "CR1 Country Club|B|U", "CR1 Country Club (Bradley Jones)|E|U",
    "CR1 Country Club Throwback|B|U", "CR1 Gulf Racer (Bradley Jones)||U", "CR1 Midnight Rodeo|B|U",
    "CR1 Midnight Rodeo (Bradley Jones)|E|U", "CR1 Mint Militia|B|U", "CR1 Mint Militia (Bradley Jones)|E|U",
    "CR1 Mint Militia Throwback (Bradley Jones)|E|U", "CR1 Outdoor \"Big Barrels\" (Bradley Jones)|E|U",
    "CR1 Outdoor \"Shooters Shoot\" (Bradley Jones)|E|UA", "CR1 Rodeo|B|U", "CR1 Rodeo (Bradley Jones)|E|U", "CR1 Ruby Richie||U",
    "CR1 Sandstorm||U", "CR1 Sandstorm (Bradley Jones)||U", "CR1 Stang||A", "CR1 Stang (Cody Roton)||U",
    "CR1 Steel Horses (Bradley Jones)||U", "Maxum||S", "Sinister|EB|UA", "Virus|E|U", "Virus Morphed|EB|U", "Virus Plague|E|U",
    "Wanted|B|S", "XR1 Baja Kendo||S", "XR1 Coastal (Jason Kendrick)||S", "XR1 Cookie Jar \"Crumb Reaper\" (Jason Kendrick)||S",
    "XR1 Cookies & Cream|E|S", "XR1 Cookies & Cream (Jason Kendrick)|E|S", "XR1 Country Club (Jason Kendrick)|E|S",
    "XR1 Midnight Rodeo (Jason Kendrick)|E|S", "XR1 Mint Militia|E|S", "XR1 Mint Militia (Jason Kendrick)|E|S",
    "XR1 Outdoor \"Hunter\" (Craig Upton)||S", "XR1 Rodeo|E|S", "XR1 Rodeo (Jason Kendrick)|E|S", "XR1 Sandstorm|E|S",
    "XR1 Sandstorm (Jason Kendrick)|E|S",
  ],
  DeMarini: [
    "Caligold|H|S", "CL22 Juggy", "Corndog (wood)||UA", "Denny Crine|E|S", "Doublewall", "El Mero Mero|B|UN", "Flipper|H|A",
    "Flipper OG||A", "Flipper OG Aftermath||A", "Flyswatter|H|S", "Fu-Dawg||U", "Island Kings|E|UN", "J3 Juggernaut||A",
    "J3 Juggernaut Graffiti||A", "Juggernaut||A", "Juggy|E|A", "Juggy Extended|E|A", "Juggy OVL|E|A", "Kingpin|H|S", "Lady Cartel||U",
    "Larry Carter|H|S", "Magnum Signature (Jason Magnum)||U", "Maple Mistress||U", "Merciless|E|A", "Mercy|B|A", "Nautalai|H|U",
    "Nautalai Chris Larsen|E|UN", "Nautalai Lady Sni||U", "Nautalai MDA|E|U", "Silva Gorilla|E|S", "Stadium|E|UN", "Standard Issue|E|U",
    "Steaktastic|E|U", "Steel||UA", "The Culture|E|U", "The Standard|HE|UN", "Twisted Mistress|HE|UN", "Twisted Mistress Jeremy Yates|E|UN",
    "Twisted Mistress V2||U", "Twisted Mistress V2 Jeremy Yates|E|U", "Twisted Mistress V3||U", "Twisted Mistress XYU-27|H|U",
    "Ultimate Weapon|E|UA", "Vanilla Gorilla (Jason Magnum)|E|U", "Vanilla Gorilla V2 (Jason Magnum)|E|U", "Vizion",
  ],
  Dudley: [
    "Doom|EB|U", "Doom Power|E|U", "Lightning Legend|E|UN", "Lightning Legend Player Series McSadler|E|S", "Lightning Legend Retro|EB|S",
    "Lightning Legend Retro 2.0|EB|S", "Undertaker|EB|UN", "Undertaker Player Series|E|U",
  ],
  Easton: [
    "Alpha|EBH|UA", "Alpha 232|E|U", "Alpha Resmondo|EB|U", "Bamer Fire Flex|B|U", "Black Magic|E|U", "Boom Fire Flex|E|U", "Bubba 66|E|U",
    "Cartoon Fire Flex|E|U", "CD19||U", "Comic All In|E|U", "Comic Bahh|E|U", "Comic Kapow|E|U", "Comic Pow|E|U", "Comic Smack|E|U",
    "Connexion|E|U", "Crackle Fire Flex|B|U", "CXN|E|U", "Dunn Deal|H|A", "Empire|E|S", "Empire Dennis Rulli|E|S",
    "Empire Greg Connell|E|S", "Empire Mike Foster|E|S", "Empire Mike Foster Midnight Edition|E|S", "Fi Finau Island Life|E|U",
    "Fire and Ice|E|U", "Fire Flex|E|U", "Fire Flex Clark Mega Mule|E|U", "Fire Flex Greg Connell|B|U", "Fire Flex Tiphoon||U",
    "Hammer|EB|UA", "Helmer|E|U", "Helmer Blue Line|E|U", "Helmer Fire Flex|E|U", "Helmer Fire Flex Advanced|EB|U", "Helmer Hitman 44|E|S",
    "Helmer Hitman Hall of Fame||S", "Helmer Resmondo|E|U", "Hype Fire|E|UA", "Kapow Fire Flex|E|U", "Kapow Fire Flex Super Mule|E|U",
    "Lady Resmondo|E|U", "Marsh|E|UA", "Marsh Tyler Marshburn|E|UA", "Marvel Hulk Mule|E|U", "Marvel Iron Man|B|U", "Marvel Spider-Man|E|U",
    "Marvel Venom|E|U", "Obscura|EB|A", "Pop Fire Flex|E|U", "Power Brigade|E|U", "Power Brigade Wood Look|E|U", "Raw Power B1.0|B",
    "Raw Power B2.0|B", "Raw Power B3.0|B", "Raw Power L1.0 Helmer|E", "Raw Power L4.0 Brett Helmer|E", "Raw Power L6.0|E",
    "Raw Power L7.0|E", "Raw Power L8.0|E", "Raw Power L9.0|E", "Rebel|E|UA", "Redline|E|U", "Resmondo|BEH|U",
    "Resmondo 30th Anniversary|E|U", "Resmondo Chill Factor||U", "Resmondo Connell||U", "Resmondo Fire Flex|E|U",
    "Resmondo Limited Edition||U", "Resmondo Mule|E|U", "Resmondo Xtra|E|U", "Rival|E|UA", "Rival Alloy|B|UA", "Ronin|E|UA",
    "Ronin Alloy|EB|UA", "Salvo|E|U", "Salvo Comp 98", "Salvo Connexion", "Salvo Extra|E|U", "Salvo Multi-Wall", "Salvo Scandium",
    "Sisterhood|E|U", "Snap Fire Flex|E|U", "Stealth|E|U", "Stealth 100", "Stealth 98", "Stealth Camo|E|U", "Steele Mule|E|U",
    "Synergy|E|UA", "Synergy 100", "Synergy 98", "Synergy Throwback|E|UA", "Tantrum|EBH|UAS", "Tantrum Black|E|UA", "Tantrum Fire||U",
    "Tantrum Gold|E|U", "Tantrum Greg Connell|E|US", "Tantrum Mint|E|UA", "Tantrum Negotiator|E|UA", "Tantrum Purple||U",
    "Tantrum World Series Edition|E|U", "Thing|E|U", "Thing Megan Baltzell|E|U", "Thing Travis Clark|E|U",
  ],
  "Evil Sports": [
    "BamBoom Diablo (hybrid wood)||A", "BamBoom OG (hybrid wood)||A", "Evil/Anarchy Wolfpack Edition||A",
  ],
  "Greinert Sports": [
    "GS126-1 One-Piece||U", "GSF26-1 Two-Piece Flex||U", "GSS26-1 Two-Piece Stiff||U",
  ],
  Ikonic: [
    "B Ikonic|B|S", "EMC 2|E|S", "FireCracker|E|S", "Suicide Awareness Prevention|E|S",
  ],
  "Juno Athletics": [
    "MR-1|EH|U", "MR-1 Prototype||U", "MR-1 Senior||S", "MR-1 Twelve||U", "MR-2|H|U", "MR-3 Prototype||U", "MR-3 Senior||S",
  ],
  "Louisville Slugger": [
    "Genesis|BE|U", "Genesis Adam Ussery|E|U", "Genesis Andy Purcell|E|U", "Genesis APG|E|U", "Genesis Ice Cream|EB|U",
    "Genesis Ice Cream 3rd Edition|E|U", "Genesis Ironman|B|U", "Genesis Justin Lutheran|EH|U", "Genesis Kyle Knechtel|E|U",
    "Genesis Love The Moment|E|U", "Genesis Mangia Mangia|E|U", "Genesis Matt Brady|E|U", "Genesis Miami Dusk||U", "Genesis Neon|B|U",
    "Genesis Royal Geny Collection|EB|U", "Genesis Scott Hartling|E|U", "Genesis Splatter|B|U", "Genesis Stripes|E|U",
    "Genesis Tyler Marshburn|E|U", "Genesis VICE|E|U", "Genesis Viper|E|U", "Genesis Zach Ross|E|U", "GENY 2.0|BE|U", "Hyper Z|E|S",
    "KK41|E|U", "MSB3 (maple wood)", "Super Z|EB|UA", "Super Z-1000|E|UNI", "Z-3000|EB|UA", "Z1000|EB|UA", "Z4K|E|U",
  ],
  Marucci: [
    "Block Party|EB|U", "Blue Pencil|E|U", "CAT 1776|EH|A", "Chocolate Crush Blue|E|U", "Chocolate Crush Green|E|U",
    "Chocolate Crush Orange|B|U", "Chocolate Crush Red|E|U", "Chocolate Crush Yellow|E|A", "Cypher|E|US", "Cypher BH|E|U", "Cypher FF||U",
    "Cypher V2|E|US", "Cypher V2 BH|E|U", "Cypher V2 Brad Reckart|E|S", "Cypher V2 Fiana Finau|E|U", "Driipped|E|U", "Driippy|E|A",
    "Driippz|E|U", "Gridlock|E|UAS", "Gridlock Cobalt Blue|E|U", "Gridlock Grabber Blue|E|A", "Gridlock Red|E|U",
    "Gridlock Sublime Lime|E|S", "Neon Pencil|E|U", "NY Yankees|E|U", "Rckless|EB|U", "Rckless America|E|S", "Rckless BH|E|U",
    "Rckless Camo|E|UA", "Rckless Cream|E|U", "Rckless Cream Rewind|E|U", "Rckless Resmondo|E|U", "Toronto Blue Jays|E|U",
  ],
  Miken: [
    "Benefit the Badge|E|U", "Blueline|E|U", "Blueline Meagan Pearson|E|U", "DC41|E|U", "DC41 25th Anniversary|E|UA", "Freak|BE|UA",
    "Freak 12 Throwback|E|S", "Freak 20th Anniversary|E|A", "Freak 23|E|U", "Freak 30|E|U", "Freak Black|E|UA",
    "Freak Cancer Awareness|E|AU", "Freak Dirty Money|E|UA", "Freak Fire|E|U", "Freak Gold|EH|UA", "Freak Ice|E|U", "Freak Josh Riley||U",
    "Freak KP23|E|A", "Freak Lucky|E|UA", "Freak Lucky 8|E|U", "Freak OG 25th Anniversary|B|U", "Freak Patriot", "Freak Platinum|B|A",
    "Freak Primo|EB|AU", "Freak Purple|E|UA", "Freak Splatter|EB|UA", "Freak U|E|U", "Freak Ultramax Gold||U", "Freak Whiteout|E|U",
    "Freak12|E|U", "Freakadelic|E|UA", "Freakout|E|U", "FreakZilla|E|A", "HB12 Frosty|E|A", "HB12 Mint|E|U", "HB12 Retro|E|U",
    "HEROES Caledonia Fire|B|U", "Hot Sauce|E|U", "iPride|EB|A", "Josh Riley Signature|E|U", "JR9|E|U", "Kirby Murphy|E|S", "KP23|EB|UA",
    "KP23 Kyle Pearson|E|U", "KP23 Neon|E|UA", "KP23 Pro|E|U", "KP873|E|U", "Lucky 8|E|U", "M2950 Pro (bamboo/maple wood)||UA", "Mafia|E|U",
    "Maniac", "Marvel Captain America|E|U", "Marvel Deadpool||A", "Marvel Spider-Man|B|U", "Marvel Thor|E|U", "Murphy Hall of Fame||S",
    "MV1|E|U", "MV1 Wood Look|E|U", "Patriot|E|A", "Pearson DUO||U", "Primo|EB|UA", "PRO M1 Josh Riley||U", "PRO M1 Kyle Pearson||UA",
    "Psycho|E|UA", "Psycho Throwback|E|UA", "Recoil DFR180||A", "Riot|E|U", "Smash It 7|EB", "Super Freak Highlighter|E|UA", "Syko|E|UA",
    "Triad3 Xtreme|E|U", "Tunnel 2 Towers|E|U", "Ultra|EB|S", "Ultra Big Cat|E|S", "Ultra Fusion||S", "Ultra Gamer Bob O'Brien|E|S",
    "Ultra Gamer HOF Bob O'Brien|E|S", "Ultra Gamer HOF Johnny Bailey|E|S", "Ultra Gamer HOF Mike Dill|E|S",
    "Ultra Gamer Johnny Bailey JB26|E|S", "Ultra Gamer Mike Dill MD22|EB|S", "Ultra Gamer Mike Macenko|E|S", "Ultra Gamer Series|EB|S",
    "Ultra II|E|S", "Velo|EB|UA", "Vicious|EB|UA",
  ],
  Mizuno: [
    "Crush Andy Purcell|E|U", "Logan Rogers|E|U", "Techfire|H|AU", "Terry Lambright|E|U", "White Crush|B|U",
  ],
  Monsta: [
    "Black Sheep||A", "Black Sheep Hellspawn||A", "Blacklisted|B|U", "DNA|E|A", "DNA Comp Gold||A", "DNA Comp Series|E|A", "DNA Legacy||A",
    "DNA M1 Re-Issue||A", "DNA M5||A", "Fallout||A", "Fuel|E|U", "Kinetik||U", "King of Diamonds||A", "King of Diamonds Comp Gold||A",
    "King of Diamonds Gold||A", "KoD Comp Series|E|A", "KoD No Evil", "Mad Hatter|E|U", "Platinum DNA|E|A", "Platinum DNA M1 Re-Issue||A",
    "Say Hello to My Little Friend|H|U", "SB-1|E|A", "SB-2|E|A", "Sinister||A", "TKO Deuce Blue||A", "TKO Deuce Red||A",
    "TKO Deuce Yellow||A", "TKO Torch Black||A", "TKO Torch Gold||A", "TKO Torch Pink||A", "TKO Torch White||A", "Torch|HEB|A",
    "Torch Autism Edition||A", "Torch Banger||A", "Torch Candy SE||A", "Torch Comp Gold||A", "Torch Comp Series|E|A", "Torch DBOC||A",
    "Torch Gold||A", "Torch Gold Foil||A", "Torch Hulk||A", "Torch Hulk Comp Series||A", "Torch MX|H|A", "Torch Predator||A",
    "Torch Rasta|HB|A", "Torch Red Panda|H|A", "Torch Sarah Strong||A", "Torch Vice|H|A", "Torch Watermelon||A", "Trippin'|E|U",
    "Trippin' David Johnson|E|U", "Trippin' Special Edition||U", "Trippin' Tanner Gilmore|E|U", "Trippin' Torch|B|U",
  ],
  Onyx: [
    "1776 Legacy||U", "Big Chef \"The Kitchen\"|E|U", "Bomber||U", "Bougie Kevin Bourgeois||S", "Chef \"The Kitchen\"||US",
    "Chips for Kids||US", "Enough Said (Blue Red White)|E|S", "Enough Said Billy Hudson||S", "Enough Said Donnie Hudson (Green White)|B|S",
    "Enough Said Pilar Amaya|E|S", "Momentum Special Joint||U", "Stay Strong||U", "Whole Enchilada||U",
  ],
  Proton: [
    "98.0||A", "AtomCam||AS", "Buttercam||A", "DT34||SNI", "Hot Butter||UAS", "Hot Butter After Dark||UA", "Legacy Inverse||U",
    "Legacy Series 3||UAS", "Roadrunner||A", "Series 2 \"The Website\"", "Series 2 Neon Atomic Blue||U", "Series 2 Neon Bronco||S",
    "Series 3 Big Jon||UAS", "Series 3 Harvey||U", "Series 3 Herren||U", "Series 3 Neon||SAU", "Series 3 Project Roadrunner||US",
    "Series 3 Roxby||U", "Series 3 Streets||U", "Series 3 WeeHoo||U", "Series 4 Hot Butter||UANI", "Series 4 Project Roadrunner",
    "Series 4 Unique Abilities||UNI", "Series 4 WeeHoo", "Series 4 Yee Yee||UNI", "Smith||AS", "The Ervine Semicolon||UNI",
  ],
  "Punisher Sports": [],
  Reebok: [
    "Melee Legend|B|S", "Melee Legend Max||S",
  ],
  "RIP-IT": [],
  "Short Porch": [
    "Aim Higher|E|U", "Angry Troll|EH|U", "B*Power|B|S", "Bah, Humbug!|E|U", "Bah, Humbug! DDT|E|S", "Banana Milkshake|B|U",
    "Blackout X|E|UA", "Blackout X Monster|E|S", "Blackout X Noah Coleman|E|U", "Blueberry Jawbreaker|E|U", "BombPop Jawbreaker|E|US",
    "Cellblock Brandon Murray||S", "Cellblock Hangman||S", "Cellblock Wig Popper||S", "Cellblock Wig Popper Anniversary Edition||S",
    "Cheeseburger|E|S", "Cherry Lime Jawbreaker DDT|B|US", "Chili Dipper Kevlar|E|S", "DDT Autism Stay Cool|E|US",
    "DDT Bayou Brandon Murray|E|S", "DDT Blackout|E|S", "DDT Caged|E|S", "DDT Dave Velasquez|E|S", "DDT Hot|E|S",
    "DDT Kevlar Alan Hancock Jawbreaker|E|S", "DDT Kevlar Dave Velasquez||S", "DDT Scared After Dark||U", "DDT Scared Christmas||US",
    "DDT Scared Halloween|E|US", "Drip Edition Johnny Dykes||S", "Fat Guy BP|E|U", "Fat Guy BP Blackout|E|U",
    "Fat Guy BP Pink Charcoal|E|U", "Grape Ape||U", "Hell's Jalapeno|E|S", "Horror Shop|E|US", "Horror Shop Final Hours|E|US",
    "Hot Chicken|B|U", "Jawbreaker|E|U", "Kevlar Blackout X||S", "Kevlar Brew Town|E|S", "Kevlar Milkshake|B|U", "Kevlar MoonDoggy|E|U",
    "Kevlar Platano Power|E|S", "KV25|B|U", "Mike Macenko Big Cat|E|S", "Milkshake|B|U", "Mint Milkshake|B|U", "Nightlight|E|U",
    "One Hot Mama|E|US", "Peach Jawbreaker|E|A", "Pickle Juice||U", "Player Brandon Murray|E|S", "Polar Bear|E|A", "Psycho Tomato|E|U",
    "Recipe DDT|E|S", "Salty Dog||U", "Scared Summer Series|EB|US", "Scared Summer Series Pink Lemonade||U",
    "Scared Summer Series White Pink||U", "Sin City||S", "Sin City Hangover|H|US", "Sin City Vegas Edition||S", "Sour Apple Jawbreaker|E|U",
    "Sour Grape|E|S", "Sour Pickle Juice|E|U", "Summer Series|B", "Tax Man|E|A", "Team Series Bluegrass||S", "Team Series Old School||S",
    "Team Series Yeagerbomb||S", "The BOB Kevlar Bob Downs|E|S", "Wig Popper|EB|S", "Wig Popper 240|E|U", "Wig Popper 2nd Anniversary|E|S",
    "Wig Popper Blackout||S", "Wig Popper Blue Yellow|B|S", "Wig Popper Shawn Thompson|E|S", "Wig Popper Sunshine|B|S",
    "Wig Popper Whiteout|E|S", "Wig Popper Xtreme Distance|E|S", "X Girlfriend|E|U",
  ],
  "Soldier Sports": [],
  "Spartan Bat Co.": [
    "Apollo|B|SU", "Armed Forces William Biggs", "Caesar|E|S", "Firebird|E|SU", "Maximus|E|SU", "Messiah|E|SU", "Nomad|E|SU",
    "Undisputed|E|SU",
  ],
  StringKing: [
    "Metal||A", "Metal Pro||A",
  ],
  Suncoast: [
    "Backlash 2|BE|A", "Melee|EB|S", "Melee 3|EB|S", "Melee 3 Autism Awareness|EB|S", "Melee 3 OG|EB|S", "Melee 4|EB|S",
    "Melee 4 Megaload|E|S", "Melee 4 Megaload 2|E|S", "Melee Diamond|B|S", "Melee Diamond OG|EB|S", "Melee Diamond Pro|EB|S",
    "Melee Diamond Pro Elite|EBH|S", "Melee Diamond Pro Elite Military Series|EB|S", "Melee Max|EB|S", "Melee Max 2|EB|S",
    "Melee Max 3|EB|S", "Melee Megaload|E|S", "Melee Megaload 2|E|S", "Melee Megaload 2 Long Haul Bombers|E|S", "Melee Reloaded||S",
    "Melee Reloaded 2 Autism Awareness|E|S", "Melee Superload|E|S", "Melee Superload 2|E|S", "Melee Superload Fleadog Edition|E|S",
    "Ruckus|EB|UA", "Ruckus Max|EB|UNI", "Ruckus Max 2|BE|UNI", "Ruckus Max Autism Awareness|EB|NI", "Ruckus Max Competitive Edge|E",
    "Ruckus Max Competitive Edge 2", "Ruckus Max Competitive Edge Ervine|E|U", "Ruckus Max Megaload|E|U", "Ruckus Resurgence|EB|UA",
  ],
  Victus: [
    "Beacon|E|U", "Beacon Bomb Pop|E|U", "Beacon Copper|B|S", "Beacon Gold|E|U", "Beacon Happy Holidays|E|UA", "Beacon Neon|E|U",
    "Beacon Neon Green Travis Clark|E|U", "Beacon Neon Lime|E|U", "Beacon Neon Orange|E|U", "Beacon Neon Pink|E|A", "Beacon SAS|E|A",
    "Beacon Silver|E|U", "Beacon Stars and Stripes|E|A", "Beacon Travis Clark|E|U", "Beacon Vice|E|U", "Black Pencil|E|U",
    "Drop The Mic|E|U", "LA Dodgers|E|U", "Nox|EB|U", "Obsession JT|E|U", "Obsession Sarah|E|U", "Obsession Steele|E|U", "Pencil Extra|E|U",
    "Pencil Neon Pink|E|A", "Pink Pencil|E|A", "Pro Reserve SB24 (maple wood)", "Pro Reserve SB3F (maple wood)", "Toronto Blue Jays|E|U",
    "Uncle Lucky|E|US", "Uncle Lucky Moose||U", "Uncle Lucky Travis Clark|E|US", "Vandalized Black|E|U", "Vandalized Green|E|U",
    "Vandalized Purple|E|A", "Vandalized Red|E|U", "Vandalized Royal Blue|E|U", "Vandalized White|E|A", "Vibe|EB|USA", "Vibe 14|E|A",
    "Vibe 36|E|U", "Vibe 44|E|S", "Vibe Patriot|E|A", "Yellow Pencil|E|U",
  ],
  "Wicked Sports": [],
  "Wood (any brand)": [
    "Bamboo", "Bamboo/maple", "BamBooBat", "Brett Bros Thunder", "Maple",
  ],
  Worth: [
    "2 Legit|BE|AU", "2 Legit XL|E|UA", "454 Legit||A", "454 Mutant||UA", "454 Resmondo||A", "454 Resmondo Legit||U", "454 Titan",
    "454 Toxic", "AMP", "AT18 Alan Tanner Gamer|E|S", "Bedlam|B|U", "Bedlam Black XL|E|UA", "Bedlam Gamer||S", "Bedlam Gamer XL|E|S",
    "Bedlam Gold|E|U", "Bedlam Gold XL|E|U", "Bedlam Josh Riley|EB|U", "Bedlam Josh Riley XL|E|UA", "Bedlam Josh Riley XXL|E|U",
    "Bedlam Phil Matte|BE|U", "Bedlam Phil Matte XL|E|UA", "Bedlam XL|E|UAS", "Bedlam XXL|E|U", "Bigfoot XXL|E|U", "Chris Walker FBI|E|S",
    "EST|E|UA", "EST XXL||U", "Freedom|B|A", "Krecher Gamer XL|E|S", "Krecher Shannon Smith|E|U", "Krecher XL|E|UAS",
    "Krecher XL Blackout|E|U", "Krecher XL Jeremy Fry|E|U", "Krecher XL Terri Ross|E|U", "Legit|E|UA", "Legit FBI Hall of Fame||S",
    "Legit Highlighter XL|E|U", "Legit Jason Branch", "Legit Watermelon|H|U", "Legit Watermelon XL|E|UA", "Legit Watermelon XXL|E|S",
    "Mach 1|EB|UA", "Mach 1 Cobra Jet 428|E|U", "Mayhem|B|UA", "Mayhem 312|E|U", "Mayhem Maple/Bamboo (wood)", "Mutant Purple Haze XXL|E|U",
    "Mutant Retro TMNT XXL|E|U", "Mutant XXL|E|U", "Powercell Carl Rose Tribute|E|U", "Powercell XXL|E|U", "Resmondo|E|U",
    "Silverback XL|E|U", "Silverback XLT|E|U", "Steele's Hawk|E|U", "Supercell Alloy|EB|UA", "Supercell EST|EB|UA", "Supercell Gold XL|E|U",
    "The Grand XXL|E|UA", "Thumper XL|E|U", "Thumper XL Wood Look|E|U", "Watermelon Throwback XL|E|UA",
  ],
};

const byName = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true });

/** Every brand A–Z, each with its models A–Z. */
export const BAT_BRANDS: CatalogBrand[] = Object.entries(RAW)
  .map(([brand, models]) => ({ brand, models: models.map(parse).sort((a, b) => byName(a.name, b.name)) }))
  .sort((a, b) => byName(a.brand, b.brand));

export const BAT_MODEL_COUNT = BAT_BRANDS.reduce((n, b) => n + b.models.length, 0);

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

export function catalogBrand(brand: string): CatalogBrand | null {
  const k = norm(brand);
  if (!k) return null;
  return BAT_BRANDS.find((b) => norm(b.brand) === k) ?? null;
}

export function catalogModel(brand: string, model: string): CatalogModel | null {
  const b = catalogBrand(brand);
  const k = norm(model);
  if (!b || !k) return null;
  return b.models.find((m) => norm(m.name) === k) ?? null;
}

export type CatalogHit = { brand: string; model: CatalogModel };

/** Search brand + model together ("freak primo", "miken kp", "melee"). Every word must match; best matches first. */
export function searchCatalog(query: string, limit = 8): CatalogHit[] {
  const words = norm(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const hits: { brand: string; model: CatalogModel; rank: number }[] = [];
  for (const b of BAT_BRANDS) {
    const bn = norm(b.brand);
    for (const m of b.models) {
      const mn = norm(m.name);
      const hay = `${bn} ${mn}`;
      // "z1000" also finds "Super Z-1000", and "hypefire" finds "Hype Fire".
      const run = mn.replace(/ /g, "");
      if (!words.every((w) => hay.includes(w) || (w.length > 2 && run.includes(w)))) continue;
      // Model names that start with the first word rank first, then shorter names (the base model before its editions).
      const rank = (mn.startsWith(words[0]) ? 0 : hay.split(" ").some((t) => t.startsWith(words[0])) ? 1 : 2) * 1000 + mn.length;
      hits.push({ brand: b.brand, model: m, rank });
    }
  }
  return hits
    .sort((a, b) => a.rank - b.rank || byName(a.brand, b.brand))
    .slice(0, limit)
    .map(({ brand, model }) => ({ brand, model }));
}

/** When the list was last rebuilt from the sources in the header. Shown on the public bat pages. */
export const BAT_CATALOG_UPDATED = "2026-12-23";

/** Brands with a page of their own on /slowpitch-bats: every maker with at least one model. "Wood" isn't a maker. */
export const BAT_PAGE_BRANDS: CatalogBrand[] = BAT_BRANDS.filter((b) => b.models.length > 0 && !b.brand.startsWith("Wood"));

/** "Louisville Slugger" → "louisville-slugger". */
export const brandSlug = (brand: string) => norm(brand).replace(/ /g, "-");
export const brandFromSlug = (slug: string): CatalogBrand | null => BAT_PAGE_BRANDS.find((b) => brandSlug(b.brand) === slug) ?? null;

export type BatLoad = Exclude<BatBalance, "unknown">;
export type BatFilter = { q?: string; brand?: string | null; load?: BatLoad | null; cert?: string | null };

/** Every bat that fits the search, brand, load and stamp. A bat whose load or stamp isn't on file never fits a filter for one. */
export function findBats({ q = "", brand, load, cert }: BatFilter): CatalogHit[] {
  const base: CatalogHit[] = norm(q) ? searchCatalog(q, Infinity) : BAT_BRANDS.flatMap((b) => b.models.map((model) => ({ brand: b.brand, model })));
  return base.filter((h) => (!brand || h.brand === brand) && (!load || !!h.model.loads?.includes(load)) && (!cert || !!h.model.certs?.includes(cert)));
}
