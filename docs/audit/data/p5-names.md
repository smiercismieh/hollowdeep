# P5: player-visible names (computed by `tools/audit/p5_names.py` from src/)

253 names in 21 categories. Category = the module the literal is in (an approximation; a module can hold UI words).

## 1. Names per category

| category | n | names |
|---|---|---|
| talent | 54 | Long Edge, Quick Hands, Rooted Spin, Piercing Lunge, Light Feet, Footwork Guard, Flanker, Heartseeker, Thick Smoke, Quick Smoke, Smoke Cloak, Shadow Run, Quick Wind, Deep Wind, Fault Line, Epicentre, Anchored Wind, Rolling Wind, Longshot, Quick Draw, Wide Fan, Tight Fan, Deflecting Draw, Skirmisher, Close Quarters, Through-Shot, Focal Recall, Barbed Return, Tripwire, Arrow Step, Pinning Draw, Quick Nock, Homing Storm, Long Rain, Rain Cloak, Stormrunner, Lance, Scatter, Snap Rune, Echo Rune, Charge Ward, Strafing Casts, Repelling Bolts, Drawing Bolts, Chain Glyphs, Mine Field, Warding Glyphs, Fleet Glyphs, Marking Bolts, Spike Bolts, Greater Demon, Bound Strikes, Blood Bond, Soul Swap |
| augment | 49 | Lingering Heat, Wildfire, Long Embers, Broad Trail, Flare Step, Smoulder, Firebrand, Stoke, Fan the Flames, Lingering Frost, Rime Shards, Cold Front, Shatterstep, Permafrost, Fracture, Glacier Skin, Chill Aura, Forked Bolt, Surge, Discharge, Feedback, Static Trail, Wide Arc, High Voltage, Spark Gap, Tailwind, Windrunner, Gust, Catch Breath, Crosswind, Rhythm, Phase Step, Lightfoot, Fortify, Mend, Feast, Leech, Sunder, Shockwave, Defiance, Adrenaline, Cold Snap, Glacial Edge, Cyclone, Tailspin, Execution, Grim Harvest, Wraithwalk, Hollow Mark |
| boon / family | 29 | Ember, Rime, Volt, Zephyr, Wraith, Searing Edge, Blazing Wake, Cinder Burst, Kindled Spirit, Frostbite, Glacial Step, Brittle, Hoarfrost, Ice Ward, Static Strike, Overcharge, Dash Strike, Live Wire, Fleet Foot, Second Wind, Gale Force, Updraft, Featherlight, Vitality, Bloodletting, Heavy Hand, Reaping, Soul Drain, Last Stand |
| foe skin | 18 | Ash Husk, Ashcaller, Slag Brute, Elite Slag Brute, Cinder Mite, Soot Hexer, Mossbound Husk, Thorncaller, Barkhide Brute, Elite Barkhide, Spore Gnat, Bloom Hexer, Gilded Husk, Dawncaller, Gilded Brute, Elite Gilded Brute, Ash Moth, Eclipse Hexer |
| foe | 14 | Husk, Bonecaller, Cinder Thrall, Flarecaster, Bulwark, Swarmer, Hexer, Sporecap, Vinelasher, Stalker, Oathknight, Sunsworn Champion, Dusk Lancer, Crescent Adept |
| hub upgrade | 12 | Vigor, Might, Swiftness, Quick Dash, Second Chance, Fortune, Arsenal, Sorcery, Augury, Shard Purse, Exile, Wider Stock |
| 03_input | 9 | Move up, Move left, Move down, Move right, Attack, Special, Dash, Mute, Fullscreen |
| 06_arena | 8 | Four Pillars, Broken Altar, Collapsed Halls, Crypt Teeth, Open Court, Colonnade, Broken Nave, Fallen Colonnade |
| Pact modifier | 8 | Hard Hits, Relentless, Horde, Anointed, Drought, Scarce Gifts, Deadline, Wrathful Lords |
| combo | 7 | Thermal Shock, Arc Furnace, Superconductor, Frozen Heart, Slipstream, Bloodrush, Funeral Pyre |
| variant | 7 | Bastion, Volley, Glyphs, Shade, Maul, Binder, Downpour |
| boss | 6 | The Hollow Warden, The Throne of Dusk, The Eclipsed King, The Warden, The Kiln Colossus, The Thornmother |
| Forge ware | 6 | Boon, Temper, Augment, Mend, Whetstone, Reroll |
| 16j_boss_thornmother | 5 | The Root Heart, The Thornmother, Anchor Root, Brood Pod, Heart Petal |
| affix | 4 | Volatile, Swift, Warded, Mortar |
| biome | 4 | The Sunken Crypt, The Cinderworks, The Rootbound Vault, The Gloaming Court |
| 16f_boss_kiln | 3 | The Kiln Heart, The Kiln Colossus, Stoker |
| class | 3 | Duelist, Ranger, Occultist |
| weapon | 3 | Blade, Bow, Staff |
| currency / resource | 3 | Embers, Shards, Charge |
| 14_bot | 1 | expert |

## 2. A word shared by names of different categories (collision candidates)

| word | categories |
|---|---|
| arc | augment, combo |
| bolt | augment, talent |
| charge | currency / resource, talent |
| cinder | boon / family, foe, foe skin |
| colossu | 16f_boss_kiln, boss |
| court | 06_arena, biome |
| crypt | 06_arena, biome |
| dash | 03_input, boon / family, hub upgrade |
| dusk | boss, foe |
| edge | augment, boon / family, talent |
| ember | augment, boon / family, currency / resource |
| fan | augment, talent |
| fleet | boon / family, talent |
| glacial | augment, boon / family |
| glyph | talent, variant |
| hand | boon / family, talent |
| heart | 16f_boss_kiln, 16j_boss_thornmother, combo |
| hexer | foe, foe skin |
| hollow | augment, boss |
| husk | foe, foe skin |
| kiln | 16f_boss_kiln, boss |
| long | augment, talent |
| mend | Forge ware, augment |
| quick | hub upgrade, talent |
| rime | augment, boon / family |
| second | boon / family, hub upgrade |
| shard | augment, currency / resource, hub upgrade |
| snap | augment, talent |
| soul | boon / family, talent |
| static | augment, boon / family |
| step | augment, boon / family, talent |
| strike | boon / family, talent |
| thornmother | 16j_boss_thornmother, boss |
| ward | boon / family, talent |
| wide | augment, talent |
| wind | boon / family, talent |

## 3. Names longer than 16 characters

The Hollow Warden (17, boss), Elite Gilded Brute (18, foe skin), Sunsworn Champion (17, foe), The Kiln Colossus (17, 16f_boss_kiln), The Throne of Dusk (18, boss), The Eclipsed King (17, boss), The Kiln Colossus (17, boss), The Rootbound Vault (19, biome), The Gloaming Court (18, biome)

# complete
