// requires: buddybattles
;(function(){
// CCBSMP V2 P26: 71 cards, opening health 20 / 23
// Generated from tools/buddy-battles/v2. Change source, then rebuild.
var BB2_CARDS = {"create1":{"name":"Adnestine","cost":1,"power":2,"maturePower":null,"rarity":"普通","text":"无能力。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create1"]},"create2":{"name":"Cog Jr","cost":1,"power":1,"maturePower":null,"rarity":"普通","text":"当被【驱动】时：「中继」【驱动】。 【登场】：若有基础费用至少为 2 的相邻友军，本牌获得 1 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create2","battles.ability.buddycards.ccbsmp_v2_create2_mesh"]},"create3":{"name":"Cog Sr","cost":2,"power":2,"maturePower":null,"rarity":"普通","text":"当被【驱动】时：「中继」【驱动】。 【登场】：若有基础费用为 1 的相邻友军，本牌获得 1 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create3","battles.ability.buddycards.ccbsmp_v2_create3_mesh"]},"create4":{"name":"Encase","cost":2,"power":2,"maturePower":null,"rarity":"普通","text":"【登场】：为一张正对敌军的受损相邻友军恢复最多 2 点力量，不超过其基础力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create4"]},"create5":{"name":"Gale","cost":2,"power":3,"maturePower":null,"rarity":"普通","text":"【主动】：将一张基础 1 费手牌置于牌库底部，发起【驱动】。己方所有#引擎#每回合共用一次常规【驱动】。当被【驱动】时：「中继」【驱动】。本牌发起的【驱动】结束时，若本牌仍在场，使一名接入本次「线路」的相邻友军获得 2 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create5"]},"create6":{"name":"Coppor","cost":1,"power":1,"maturePower":null,"rarity":"普通","text":"【登场】：你可以使一张基础费用为 2 的相邻友军获得 1 点力量。若如此做，本牌【耗尽】。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create6"]},"create7":{"name":"Zink","cost":1,"power":1,"maturePower":null,"rarity":"普通","text":"【登场】：若己方场上没有其他友军，你可以将一张手牌置于牌库底部，然后抽一张牌。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create7"]},"create8":{"name":"Krush","cost":3,"power":4,"maturePower":null,"rarity":"普通","text":"当被【驱动】时：对/本路/敌军造成 1 点伤害。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create8"]},"create9":{"name":"Bluprint","cost":2,"power":2,"maturePower":null,"rarity":"普通","text":"【登场】：若己方场上至少有一张#引擎#，查看牌库顶至多两张牌。你可以展示其中一张基础费用为 1 的牌并将其收入手牌，其余按原顺序放回。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create9"]},"create10":{"name":"Gloo","cost":1,"power":1,"maturePower":null,"rarity":"普通","text":"【登场】：使一张当前力量恰为 1 的相邻友军获得 1 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create10"]},"create11":{"name":"Conveyer","cost":2,"power":2,"maturePower":null,"rarity":"普通","text":"【登场】：若本牌位于/边路/，且另一条己方/边路/为空，你可以将己方/中路/的友军移至该空格。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create11"]},"create12":{"name":"Tunel","cost":2,"power":2,"maturePower":null,"rarity":"普通","text":"当被【驱动】时：「中继」【驱动】。 【登场】：你可以与一张相邻的己方#引擎#换位。若如此做，本牌获得 1 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create12","battles.ability.buddycards.ccbsmp_v2_create12_swap"]},"create13":{"name":"Boxxo","cost":2,"power":1,"maturePower":null,"rarity":"普通","text":"【死亡】：若本牌有相邻友军，抽一张牌。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create13"]},"create14":{"name":"Yardsale","cost":2,"power":2,"maturePower":null,"rarity":"普通","text":"【登场】：若双方均有手牌，你可以发起「易货」。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create14"]},"create15":{"name":"Coppacase","cost":3,"power":4,"maturePower":null,"rarity":"普通","text":"当被【驱动】时：为损失力量最多的一张受损相邻友军恢复 1 点力量。若并列，由你选择。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create15"]},"create16":{"name":"Vaultor","cost":3,"power":3,"maturePower":null,"rarity":"普通","text":"当被【驱动】时：本牌获得 2 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create16"]},"create17":{"name":"Brash","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"【登场】：若本牌两侧各有一张友军，且两者的基础费用不同，抽一张牌。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create17"]},"create18":{"name":"Case","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"装有「绝缘壳」的牌不计入下一次【驱动】的「线路」。 【登场】：你可以与一张相邻的己方#传动#牌换位。若如此做，为该牌装上「绝缘壳」。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create18","battles.ability.buddycards.ccbsmp_v2_create18_swap"]},"create19":{"name":"Piper","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"当被【驱动】时：若/本路/没有敌军，对一名正对相邻友军的敌军造成 1 点伤害。若有多个目标，由你选择。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create19"]},"create20":{"name":"Rose","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"当被【驱动】时：使/本路/敌军失去最多 2 点超出基础值的力量。不会因此低于其基础力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create20"]},"create21":{"name":"Sticky Finger","cost":3,"power":4,"maturePower":null,"rarity":"罕见","text":"【登场】：若本牌正对的格子为空，你可以将一张当前力量恰为 1 的相邻友军【移动】至该格，交由对手控制。保留其当前状态。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create21"]},"create22":{"name":"Cirkit","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"【主动】：将一张基础 1 费手牌置于牌库底部，发起【驱动】。己方所有#引擎#每回合共用一次常规【驱动】。当被【驱动】时：「中继」【驱动】。 本牌发起的【驱动】结束后：若置于牌库底部的是#传动#牌，你可以将本牌移至相邻的己方空格。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create22","battles.ability.buddycards.ccbsmp_v2_create22_mobile"]},"create23":{"name":"Blaz Treat","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"【死亡】：对/本路/敌军造成 1 点伤害。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create23"]},"create24":{"name":"Tee","cost":1,"power":2,"maturePower":null,"rarity":"罕见","text":"【登场】：若本牌位于/中路/且两侧都有友军，你可以交换这两张友军的位置。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create24"]},"create25":{"name":"Choko","cost":1,"power":1,"maturePower":null,"rarity":"罕见","text":"【登场】：为一张未正对敌军的受损相邻友军恢复最多 2 点力量，不超过其基础力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create25"]},"create26":{"name":"Expie","cost":2,"power":1,"maturePower":null,"rarity":"罕见","text":"【死亡】：对/本路/敌军造成 2 点伤害，然后本牌【耗尽】。即使/本路/没有敌军，本牌也会【耗尽】。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create26"]},"create27":{"name":"Traks","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"【登场】：若本牌位于/中路/，且只有一条己方/边路/有友军，你可以将该友军移至另一条己方/边路/。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create27"]},"create28":{"name":"Wistle","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"当被【驱动】时：若己方/中路/有#引擎#，且恰有一条己方/边路/为空，你可以将该#引擎#移至该空格。本次【驱动】的「线路」不变。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create28"]},"create29":{"name":"Armm","cost":3,"power":4,"maturePower":null,"rarity":"稀有","text":"【登场】：你可以与一张相邻友军换位。若如此做，清除该友军的一项负面状态。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create29"]},"create30":{"name":"Squeezer","cost":2,"power":3,"maturePower":null,"rarity":"稀有","text":"当被【驱动】时：你可以将一张当前力量至少为 2 的相邻友军的 1 点力量转移给另一张友军。接收力量的可以是本牌。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create30"]},"create31":{"name":"Mr.Blazt","cost":3,"power":4,"maturePower":null,"rarity":"稀有","text":"当被【驱动】时：若/本路/有敌军，对其造成 2 点伤害，然后若本牌仍在场，本牌受到 1 点伤害。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create31"]},"create32":{"name":"Speedo","cost":2,"power":2,"maturePower":null,"rarity":"稀有","text":"当被【驱动】时：「中继」【驱动】。 【登场】：你可以将本牌移至相邻的己方空格。若如此做，且原位置的另一侧有友军，你还可以将该友军拉入刚腾出的格子。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create32","battles.ability.buddycards.ccbsmp_v2_create32_tow"]},"create33":{"name":"Belch","cost":3,"power":4,"maturePower":null,"rarity":"稀有","text":"当被【驱动】时：你可以将/本路/敌军推至一个与其相邻的敌方空格。没有空格则不移动，不造成撞击伤害。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create33"]},"create34":{"name":"Stoks","cost":4,"power":4,"maturePower":null,"rarity":"稀有","text":"【主动】：将一张基础 1 费手牌置于牌库底部，或支付本牌 1 点力量（至少保留 1 点），发起【驱动】。己方所有 Stoks 每回合共用一次额外【驱动】，优先使用。用后仍可使用#引擎#共用的常规次数。当被【驱动】时：「中继」【驱动】。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create34"]},"create35":{"name":"Glasses","cost":2,"power":3,"maturePower":null,"rarity":"史诗","text":"当被【驱动】时：「中继」【驱动】。 当被【驱动】时：若/本路/有敌军，你可以选择一台接入本次「线路」、尚未结算且以/本路/敌军为目标的相邻己方#机器#，使其改以本牌正对的敌军为目标。每次【驱动】合计限一次。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create35","battles.ability.buddycards.ccbsmp_v2_create35_lens"]},"create36":{"name":"Rachet","cost":4,"power":4,"maturePower":null,"rarity":"史诗","text":"当被【驱动】时：你可以与一张相邻友军换位。无论是否换位，对/本路/敌军造成 1 点伤害（按本牌最终位置判定）。 【主动】（每名玩家每局限一次）：若本牌在己方#引擎#的「线路」上，你可以照常支付该引擎的发动代价，以重排代替本回合的常规【驱动】。双方各将所有手牌洗回自己的牌库，再各抽等同于自己洗回张数的牌。本次不触发被【驱动】时的效果。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_create36","battles.ability.buddycards.ccbsmp_v2_create36_reset"]},"delightful1":{"name":"Toemato","cost":1,"power":1,"maturePower":4,"rarity":"普通","text":"己方回合开始时：若本牌仍是幼苗，使其【成熟】。成熟时无额外效果。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful1"]},"delightful2":{"name":"Lettus","cost":1,"power":2,"maturePower":2,"rarity":"普通","text":"己方回合开始时：若本牌仍是幼苗，使其【成熟】。本牌【成熟】时：为另一张受损友军恢复 1 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful2"]},"delightful3":{"name":"Raiz","cost":1,"power":1,"maturePower":4,"rarity":"普通","text":"己方回合开始时：若本牌仍是幼苗，使其【成熟】。 【死亡】：若本牌已成熟，且你的手牌至多有两张，抽一张牌。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful3","battles.ability.buddycards.ccbsmp_v2_delightful3_harvest"]},"delightful4":{"name":"Milky","cost":2,"power":2,"maturePower":null,"rarity":"普通","text":"【登场】：若有其他友军，本牌获得 1 点力量。随后，选择一株己方幼苗使其立即【成熟】，或为一名受损友军恢复 1 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful4"]},"delightful5":{"name":"Eggcetra","cost":1,"power":2,"maturePower":null,"rarity":"普通","text":"【下厨】时：本牌获得 1 点力量。原料：已成熟的#作物#，或当前力量恰为 1 的友军。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful5"]},"delightful6":{"name":"Rop","cost":1,"power":1,"maturePower":2,"rarity":"普通","text":"己方回合开始时：若本牌仍是幼苗，使其【成熟】。 从手牌将本牌打出到一株己方#幼苗#上时：【耗尽】该幼苗，使本牌直接【成熟】。打出到空格时，本牌仍是幼苗。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful6","battles.ability.buddycards.ccbsmp_v2_delightful6_transplant"]},"delightful7":{"name":"Bakin","cost":2,"power":3,"maturePower":null,"rarity":"普通","text":"【登场】：若/本路/有敌军，你可以使另一张当前力量恰为 1 的友军死亡。若该友军确实死亡，对/本路/敌军造成 1 点伤害。这不是【下厨】。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful7"]},"delightful8":{"name":"Veri Beri","cost":1,"power":1,"maturePower":4,"rarity":"罕见","text":"己方回合开始时：若本牌仍是幼苗，使其【成熟】。 【死亡】：若本牌已成熟且对手手牌未满，你可以将本牌以幼苗面交到对手手中。若成功，抽一张牌。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful8","battles.ability.buddycards.ccbsmp_v2_delightful8_share"]},"delightful9":{"name":"Choco","cost":2,"power":2,"maturePower":null,"rarity":"罕见","text":"【登场】：抽一张牌。抽牌前，你可以先【洗牌】。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful9"]},"delightful10":{"name":"Soop","cost":2,"power":3,"maturePower":null,"rarity":"罕见","text":"【下厨】时：为另一张受损友军恢复最多 2 点力量。原料：已成熟的#作物#，或受损友军。没有治疗目标也可【下厨】。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful10"]},"delightful11":{"name":"Tatamidachi","cost":2,"power":3,"maturePower":5,"rarity":"罕见","text":"己方回合开始时：若本牌仍是幼苗，使其【成熟】。 【死亡】：若本牌已成熟，且己方另两格都有友军，使其中力量较低的一名获得 1 点力量。若并列，由你选择。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful11","battles.ability.buddycards.ccbsmp_v2_delightful11_harvest"]},"delightful12":{"name":"Mc Borgar","cost":3,"power":4,"maturePower":null,"rarity":"罕见","text":"【下厨】时：本牌获得 2 点力量。若原料被替换前的力量恰为 1，对/本路/敌军造成 1 点伤害。原料：已成熟的#作物#，或基础费用为 1 且不是#作物#的友军。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful12"]},"delightful13":{"name":"Pumpe","cost":2,"power":2,"maturePower":4,"rarity":"罕见","text":"己方回合开始时：若本牌仍是幼苗，使其【成熟】。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful13"]},"delightful14":{"name":"Bord","cost":3,"power":4,"maturePower":null,"rarity":"稀有","text":"【登场】：若有其他#作物#友军，本牌获得 1 点力量。随后，你可以选另一张当前力量恰为 1 的友军，并查看库顶至多两张牌。若其中有#作物#，你可以展示其中一张，再【耗尽】所选友军，将展示的牌以幼苗面种入原格，其余牌按原顺序放回；若未种下作物，不【耗尽】友军。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful14"]},"delightful15":{"name":"Kibble","cost":1,"power":2,"maturePower":null,"rarity":"稀有","text":"【登场】：若有相邻的己方#动物#且牌库非空，你可以将一张其他手牌置于库顶，然后从牌库底部抽一张牌。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful15"]},"delightful16":{"name":"Rattat","cost":3,"power":3,"maturePower":null,"rarity":"稀有","text":"【下厨】时：抽一张牌。若原料被替换前的力量恰为 1，你可以改为从牌库底部抽一张牌。原料：已成熟的#作物#，或基础费用至少为 2 的受损友军。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful16"]},"delightful17":{"name":"Crockpot","cost":3,"power":4,"maturePower":null,"rarity":"史诗","text":"当你在/另一路/【下厨】时：你可以保留本应被【耗尽】的原料。料理结算后，将原料重置并置于己方库顶；若为#作物#，以幼苗面放回。不触发死亡效果。每名玩家每局限一次。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful17"]},"delightful18":{"name":"Steve","cost":6,"power":5,"maturePower":null,"rarity":"史诗","text":"【下厨】时：你可以【开席】。若如此做，双方各将整手洗回各自牌库，然后各抽三张。原料：已成熟的#作物#，或基础费用至少为 2 且不是#作物#的友军。每名玩家每局限【开席】一次。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_delightful18"]},"buddycards:buddycard_base1":{"name":"Saps","cost":2,"power":2,"maturePower":null,"rarity":"原生联动","text":"己方回合开始时：获得 1 点力量。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_base1"]},"buddycards:buddycard_base2":{"name":"Rok","cost":2,"power":1,"maturePower":null,"rarity":"原生联动","text":"【登场】：对/本路/敌军造成 1 点伤害。若/本路/没有敌军，改为对敌方玩家造成 1 点伤害。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_base2"]},"buddycards:buddycard_base3":{"name":"Oinke","cost":3,"power":3,"maturePower":null,"rarity":"原生联动","text":"【死亡】：己方玩家恢复 2 点生命。","animal":true,"tags":["animal"],"faceKeys":["battles.ability.buddycards.ccbsmp_v2_base3"]},"buddycards:buddycard_base5":{"name":"Metalico","cost":3,"power":3,"maturePower":null,"rarity":"原生联动","text":"【击杀】后：获得 1 点力量。","animal":false,"tags":["enchantable","metal"],"faceKeys":["battles.ability.buddycards.ccbsmp_v2_base5"]},"buddycards:buddycard_base8":{"name":"Snowbelle","cost":1,"power":1,"maturePower":null,"rarity":"原生联动","text":"【登场】：对敌方玩家造成 1 点伤害。若结算前该玩家生命不超过 10，改为造成 2 点伤害。","animal":false,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_base8"]},"buddycards:buddycard_base10":{"name":"Fortuna","cost":1,"power":1,"maturePower":null,"rarity":"原生联动","text":"【死亡】：己方玩家恢复 1 点生命。","animal":false,"tags":["food"],"faceKeys":["battles.ability.buddycards.ccbsmp_v2_base10"]},"buddycards:buddycard_base24":{"name":"Melony","cost":2,"power":2,"maturePower":null,"rarity":"原生联动","text":"【死亡】：己方玩家恢复 2 点生命。","animal":false,"tags":["redstone"],"faceKeys":["battles.ability.buddycards.ccbsmp_v2_base24"]},"buddycards:buddycard_cave12":{"name":"Shooter","cost":2,"power":3,"maturePower":null,"rarity":"原生联动","text":"【登场】：使/本路/敌军<中毒>。","animal":false,"tags":["equipment"],"faceKeys":["battles.ability.buddycards.ccbsmp_v2_cave12"]},"buddycards:buddycard_base11":{"name":"Weet","cost":2,"power":2,"maturePower":null,"rarity":"原生联动","text":"【死亡】：所有己方#动物#各获得 2 点力量。","animal":false,"tags":["food"],"nativeAbility":"fresh_harvest","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base11"]},"buddycards:buddycard_base12":{"name":"Grassling","cost":2,"power":3,"maturePower":null,"rarity":"原生联动","text":"【登场】：所有己方#动物#各获得 1 点力量。","animal":false,"tags":[],"nativeAbility":"feeding_time","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base12"]},"buddycards:buddycard_base13":{"name":"Angsty Saps","cost":3,"power":4,"maturePower":null,"rarity":"原生联动","text":"己方回合开始时：若相邻的己方格子均有友军，获得 2 点力量。","animal":true,"tags":["animal"],"nativeAbility":"thick_thicket","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base13"]},"buddycards:buddycard_base15":{"name":"Aimy","cost":1,"power":1,"maturePower":null,"rarity":"原生联动","text":"【死亡】：所有其他友军各获得 1 点力量。","animal":false,"tags":["enchantable","metal"],"nativeAbility":"courage_chime","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base15"]},"buddycards:buddycard_base16":{"name":"Dropper","cost":2,"power":3,"maturePower":null,"rarity":"原生联动","text":"己方回合开始时：若己方手牌未满，本牌回到己方手牌。","animal":false,"tags":[],"nativeAbility":"drip_drop","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base16"]},"buddycards:buddycard_base17":{"name":"Yang","cost":4,"power":3,"maturePower":null,"rarity":"原生联动","text":"【击杀】后：抽一张牌。","animal":false,"tags":["enchantable"],"nativeAbility":"play_fetch","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base17"]},"buddycards:buddycard_base20":{"name":"Emerelda","cost":3,"power":1,"maturePower":null,"rarity":"原生联动","text":"【登场】：抽牌，直到己方手牌已满或牌库已空。","animal":false,"tags":["food"],"nativeAbility":"rich_trade","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base20"]},"buddycards:buddycard_base22":{"name":"Treatsy","cost":4,"power":3,"maturePower":null,"rarity":"原生联动","text":"【死亡】：己方玩家恢复 3 点生命。","animal":false,"tags":[],"nativeAbility":"delicious_desert","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base22"]},"buddycards:buddycard_nether1":{"name":"Brik","cost":4,"power":2,"maturePower":null,"rarity":"原生联动","text":"【登场】：对/本路/敌军造成 2 点伤害。若/本路/没有敌军，改为对敌方玩家造成 2 点伤害。","animal":false,"tags":[],"nativeAbility":"brick_toss","faceKeys":["battles.ability.buddycards.ccbsmp_v2_nether1"]},"buddycards:buddycard_nether2":{"name":"Obby","cost":5,"power":4,"maturePower":null,"rarity":"原生联动","text":"己方回合开始时：若本牌当前力量低于 3，将其恢复至 3。","animal":false,"tags":[],"nativeAbility":"tough_stuff","faceKeys":["battles.ability.buddycards.ccbsmp_v2_nether2"]},"buddycards:buddycard_nether4":{"name":"Slinky","cost":3,"power":2,"maturePower":null,"rarity":"原生联动","text":"【死亡】：若己方手牌未满，本牌以初始状态回到己方手牌。","animal":false,"tags":[],"nativeAbility":"bounce_back","faceKeys":["battles.ability.buddycards.ccbsmp_v2_nether4"]},"buddycards:buddycard_nether6":{"name":"Sol","cost":3,"power":3,"maturePower":null,"rarity":"原生联动","text":"【击杀】后：己方玩家恢复 1 点生命。","animal":false,"tags":[],"nativeAbility":"soul_steal","faceKeys":["battles.ability.buddycards.ccbsmp_v2_nether6"]},"buddycards:buddycard_end1":{"name":"Enrok","cost":3,"power":3,"maturePower":null,"rarity":"原生联动","text":"【登场】：有一半的概率对/本路/敌军造成 1 点伤害；若/本路/没有敌军，此次伤害改由敌方玩家承受。","animal":false,"tags":[],"nativeAbility":"cheese_toss","faceKeys":["battles.ability.buddycards.ccbsmp_v2_end1"]},"buddycards:buddycard_end6":{"name":"Libraria","cost":6,"power":4,"maturePower":null,"rarity":"原生联动","text":"己方回合开始时：额外抽一张牌。","animal":false,"tags":[],"nativeAbility":"endless_knowledge","faceKeys":["battles.ability.buddycards.ccbsmp_v2_end6"]},"buddycards:buddycard_end15":{"name":"Lingerer","cost":2,"power":1,"maturePower":null,"rarity":"原生联动","text":"【死亡】：若己方手牌未满，本牌以初始状态回到己方手牌。","animal":false,"tags":["food"],"nativeAbility":"lingering","faceKeys":["battles.ability.buddycards.ccbsmp_v2_end15"]},"buddycards:buddycard_end19":{"name":"Visionary","cost":5,"power":4,"maturePower":null,"rarity":"原生联动","text":"【登场】：抽一张牌。","animal":false,"tags":["monster"],"nativeAbility":"foresight","faceKeys":["battles.ability.buddycards.ccbsmp_v2_end19"]},"buddycards:buddycard_end21":{"name":"Spectre","cost":8,"power":5,"maturePower":null,"rarity":"原生联动","text":"【登场】：消灭按己方槽位顺序遇到的第一张其他友军，然后本牌获得 5 点力量。若没有其他友军，不发动。","animal":false,"tags":["monster"],"nativeAbility":"haunting","faceKeys":["battles.ability.buddycards.ccbsmp_v2_end21"]},"buddycards:buddycard_cave9":{"name":"Skelly","cost":2,"power":3,"maturePower":null,"rarity":"原生联动","text":"【死亡】：对敌方玩家造成 1 点伤害。若结算前该玩家生命不超过 8，改为造成 2 点伤害。","animal":false,"tags":["monster"],"nativeAbility":"bowmanship","faceKeys":["battles.ability.buddycards.ccbsmp_v2_cave9"]},"buddycards:buddycard_cave17":{"name":"Booms","cost":2,"power":2,"maturePower":null,"rarity":"原生联动","text":"【死亡】：对场上所有其他单位各造成 1 点伤害，再对敌方玩家造成 1 点伤害。","animal":false,"tags":["redstone"],"nativeAbility":"splode","faceKeys":["battles.ability.buddycards.ccbsmp_v2_cave17"]},"buddycards:buddycard_base28":{"name":"Whare","cost":5,"power":1,"maturePower":null,"rarity":"原生联动","text":"【登场】：场上每有一张牌（包括本牌），本牌获得 1 点力量。","animal":false,"tags":[],"nativeAbility":"travel_game","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base28"]},"buddycards:buddycard_end7":{"name":"Airow","cost":1,"power":1,"maturePower":null,"rarity":"原生联动","text":"【主动】：对/本路/敌军造成 1 点伤害。若/本路/没有敌军，改为对敌方玩家造成 1 点伤害。然后将本牌洗回己方牌库。","animal":false,"tags":[],"nativeAbility":"fire_away","faceKeys":["battles.ability.buddycards.ccbsmp_v2_end7"]},"buddycards:buddycard_end12":{"name":"Rokit","cost":2,"power":2,"maturePower":null,"rarity":"原生联动","text":"【主动】：除本牌外，场上所有其他单位各失去 1 点力量，然后将本牌洗回己方牌库。","animal":false,"tags":[],"nativeAbility":"big_bang","faceKeys":["battles.ability.buddycards.ccbsmp_v2_end12"]},"buddycards:buddycard_base7":{"name":"Betsy","cost":3,"power":3,"maturePower":null,"rarity":"原生联动","text":"【主动】：清除所有友军的状态。","animal":true,"tags":["animal"],"nativeAbility":"milk_maid","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base7"]},"buddycards:buddycard_base9":{"name":"Aqua","cost":1,"power":2,"maturePower":null,"rarity":"原生联动","text":"【登场】：所有#火系#单位各失去 1 点力量，并清除场上所有单位的<着火>状态。","animal":false,"tags":[],"nativeAbility":"wash_out","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base9"]},"buddycards:buddycard_base29":{"name":"Knall-Edgey","cost":8,"power":4,"maturePower":null,"rarity":"原生联动","text":"【登场】：所有己方#可附魔#牌各获得 2 点力量。 【击杀】后：所有己方#可附魔#牌各获得 1 点力量。","animal":false,"tags":["metal","redstone"],"nativeAbility":"premium_enchant+xp_farm","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base29","battles.ability.buddycards.ccbsmp_v2_base29_kill"]},"buddycards:buddycard_base30":{"name":"Caster","cost":9,"power":5,"maturePower":null,"rarity":"原生联动","text":"【登场】：对/本路/敌军造成 4 点伤害。若/本路/没有敌军，不对玩家造成伤害。 己方回合开始时：相邻的己方#金属#牌各获得 1 点力量。","animal":false,"tags":[],"nativeAbility":"anvil_drop+reforge","faceKeys":["battles.ability.buddycards.ccbsmp_v2_base30","battles.ability.buddycards.ccbsmp_v2_base30_reforge"]},"buddycards:buddycard_base4":{"name":"Cole","cost":3,"power":4,"maturePower":null,"animal":false,"nativeAbility":"stoke_flames","events":["DEATH"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_stoke_flames"],"text":"【死亡】：你的#火系#单位各获得 1 点力量。","effects":["添柴"]},"buddycards:buddycard_base6":{"name":"Dr.Lazuli","cost":4,"power":3,"maturePower":null,"animal":false,"nativeAbility":"simple_enchant","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_simple_enchant"],"text":"【登场】：使所有己方#可附魔#牌各获得 1 点力量。","effects":["简易附魔"]},"buddycards:buddycard_base14":{"name":"Coppor","cost":2,"power":2,"maturePower":null,"animal":true,"nativeAbility":"conduction","events":["POWERED"],"tags":["animal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_conduction"],"text":"获得供能时：本牌获得 1 点力量。","effects":["导电"]},"buddycards:buddycard_base18":{"name":"Yin","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"lazy_cat","events":["ACTIVATED"],"tags":["food"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_lazy_cat"],"text":"【主动】：若本牌没有状态，获得 2 点力量并陷入<睡眠>。","effects":["懒猫"]},"buddycards:buddycard_base19":{"name":"Bling","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"gilded_gift","events":["PLAYED"],"tags":["redstone"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_gilded_gift"],"text":"【登场】：你的#食物#单位各获得 1 点力量。","effects":["镀金礼物"]},"buddycards:buddycard_base21":{"name":"Dio","cost":7,"power":5,"maturePower":null,"animal":false,"nativeAbility":"unbreakable","events":["DAMAGED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_unbreakable"],"text":"受到伤害时：不额外恢复力量。","effects":["坚不可摧"]},"buddycards:buddycard_base23":{"name":"Red","cost":4,"power":4,"maturePower":null,"animal":false,"nativeAbility":"energize","events":["TURN"],"tags":["metal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_energize"],"text":"己方回合开始时：本牌为相邻的己方#红石#单位供能。","effects":["通电"]},"buddycards:buddycard_base25":{"name":"Spoopy","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"spook_em","events":["FIGHT"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_spook_em"],"text":"己方回合内，本牌【攻击】时：使/本路/敌军失去 1 点力量。","effects":["吓一跳"]},"buddycards:buddycard_base26":{"name":"Tick","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"pulse_extender","events":["POWERED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_pulse_extender"],"text":"获得供能时：若本牌力量不足 8，获得 1 点力量，并向相邻的己方#红石#单位各发出两次供能；同一单位不会因此连续结算两次。若本牌已至少有 8 点力量，改为本牌【死亡】。","effects":["脉冲延长"]},"buddycards:buddycard_base27":{"name":"Tock","cost":4,"power":1,"maturePower":null,"animal":false,"nativeAbility":"waiting_game","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_waiting_game"],"text":"【登场】：获得等于当前回合数一半的力量，向下取整。","effects":["伺机而动"]},"buddycards:buddycard_base31":{"name":"Pisty","cost":5,"power":3,"maturePower":null,"animal":false,"nativeAbility":"push_back","events":["PLAYED","POWERED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_push_back","battles.ability.buddycards.ccbsmp_v2_detail_empowered_push"],"text":"【登场】：若对手手牌未满，将/本路/敌军返回对手手中。 获得供能时：若对手手牌未满，将/本路/敌军返回对手手中。","effects":["推回","通电推进"]},"buddycards:buddycard_base32":{"name":"Knight","cost":6,"power":5,"maturePower":null,"animal":false,"nativeAbility":"prismarine_spines","events":["DAMAGED","TURN"],"tags":["redstone"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_prismarine_spines","battles.ability.buddycards.ccbsmp_v2_detail_laser_gaze"],"text":"受到其他单位的伤害时：伤害来源失去 1 点力量。 己方回合开始时：若当前是全场第 2、3、6、7……回合，对/本路/敌军造成 2 点伤害。","effects":["海晶尖刺","激光凝视"]},"buddycards:buddycard_base33":{"name":"Ambystoma","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"axo-regeneration","events":["KILL","PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_axo-regeneration","battles.ability.buddycards.ccbsmp_v2_detail_rare_blue"],"text":"【击杀】后：获得<再生>。 【登场】：本牌有十分之一的概率获得 6 点力量。","effects":["再生","稀有蓝色"]},"buddycards:buddycard_base34":{"name":"Kart","cost":5,"power":4,"maturePower":null,"animal":false,"nativeAbility":"railway","events":["TURN","POWERED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_railway","battles.ability.buddycards.ccbsmp_v2_detail_mine_crash"],"text":"己方回合开始时：将本牌【移动】至第一个相邻的己方空格。若成功，本牌获得 2 点力量。 获得供能时：若本牌至少有 10 点力量，对敌方玩家造成 10 点伤害。","effects":["轨道","矿车冲撞"]},"buddycards:buddycard_base35":{"name":"Creator","cost":8,"power":4,"maturePower":null,"animal":true,"nativeAbility":"grand_creation","events":["PLAYED","DEATH"],"tags":["animal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_grand_creation","battles.ability.buddycards.ccbsmp_v2_detail_craft_together"],"text":"【登场】：每有一个己方空格，从己方牌库随机取一张牌，使其在该格【登场】。 将要【死亡】时：将所有相邻友军洗回己方抽牌堆，本牌获得等同于它们当前力量总和的力量。","effects":["造物","合为一体"]},"buddycards:buddycard_base36":{"name":"Meltor","cost":6,"power":4,"maturePower":null,"animal":false,"nativeAbility":"smeltdown","events":["PLAYED","OBSERVE_DEATH"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_smeltdown","battles.ability.buddycards.ccbsmp_v2_detail_flaming_forge"],"text":"【登场】：每有一名其他非#金属#友军，本牌获得 2 点力量，然后使这些友军【死亡】。 #火系#单位【死亡】时：本牌和己方的#金属#单位各获得 2 点力量。","effects":["熔炼","烈焰熔炉"]},"buddycards:buddycard_nether3":{"name":"Brite","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"radiant_glow","events":["TURN"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_radiant_glow"],"text":"己方回合开始时：所有#怪物#敌军各失去 1 点力量。","effects":["耀眼光辉"]},"buddycards:buddycard_nether5":{"name":"Big Pig","cost":5,"power":3,"maturePower":null,"animal":true,"nativeAbility":"hearty_bacon","events":["DEATH"],"tags":["animal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_hearty_bacon"],"text":"【死亡】：你恢复 2 点生命，己方单位获得<力量>状态。","effects":["丰盛培根"]},"buddycards:buddycard_nether7":{"name":"Baisal","cost":2,"power":3,"maturePower":null,"animal":false,"nativeAbility":"igneous_extrusion","events":["FIGHT"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_igneous_extrusion"],"text":"【交战】时：若本牌带有<着火>，获得 2 点力量。","effects":["熔岩喷涌"]},"buddycards:buddycard_nether8":{"name":"Vinnie","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"warped_growth","events":["FIGHT"],"tags":["fungal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_warped_growth"],"text":"己方回合内，本牌【攻击】时：若有其他#菌类#友军，本牌获得 1 点力量。","effects":["诡异生长"]},"buddycards:buddycard_nether9":{"name":"Shroom","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"warping_spores","events":["DEATH"],"tags":["fungal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_warping_spores"],"text":"【死亡】：若致死来源是另一名仍在场的单位，使该单位陷入<睡眠>。","effects":["催眠孢子"]},"buddycards:buddycard_nether10":{"name":"Warp Nye","cost":2,"power":3,"maturePower":null,"animal":false,"nativeAbility":"spreading_spores","events":["PLAYED"],"tags":["fungal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_spreading_spores"],"text":"【登场】：若己方场上有其他#菌类#单位，抽一张牌。","effects":["孢子扩散"]},"buddycards:buddycard_nether11":{"name":"Fya","cost":1,"power":1,"maturePower":null,"animal":false,"nativeAbility":"spicy_flames","events":["DAMAGED"],"tags":["fire"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_spicy_flames"],"text":"受到来自单位的伤害时：使伤害来源陷入<着火>。","effects":["灼人烈焰"]},"buddycards:buddycard_nether12":{"name":"Magma","cost":5,"power":4,"maturePower":null,"animal":false,"nativeAbility":"meltdown","events":["PLAYED"],"tags":["fire"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_meltdown"],"text":"【登场】：所有非#火系#单位<着火>。","effects":["熔毁"]},"buddycards:buddycard_nether13":{"name":"Skully","cost":5,"power":5,"maturePower":null,"animal":false,"nativeAbility":"withering_strike","events":["FIGHT"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_withering_strike"],"text":"【交战】时：使/本路/敌军<凋零>。","effects":["凋零打击"]},"buddycards:buddycard_nether14":{"name":"Blazt","cost":5,"power":3,"maturePower":null,"animal":false,"nativeAbility":"flaming_shot","events":["ACTIVATED"],"tags":["fire","monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_flaming_shot"],"text":"【主动】（1 能量）：使/本路/敌军<着火>并失去 1 点力量。","effects":["火焰射击"]},"buddycards:buddycard_nether15":{"name":"Quazi","cost":3,"power":4,"maturePower":null,"animal":false,"nativeAbility":"subtraction","events":["POWERED"],"tags":["redstone"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_subtraction"],"text":"获得供能时：若/本路/有敌军，本牌失去 1 点力量。","effects":["减法"]},"buddycards:buddycard_nether16":{"name":"Hot Pot","cost":1,"power":2,"maturePower":null,"animal":false,"nativeAbility":"fire_resistance","events":["DEATH"],"tags":["food"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_fire_resistance"],"text":"【死亡】：清除其他友军的<着火>状态。每名因此解除<着火>的友军获得 2 点力量。","effects":["抗火"]},"buddycards:buddycard_nether17":{"name":"Crybaby","cost":6,"power":4,"maturePower":null,"animal":false,"nativeAbility":"tough_tears","events":["DAMAGED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_tough_tears"],"text":"受到伤害时：本牌获得 1 点力量。","effects":["坚强的眼泪"]},"buddycards:buddycard_nether18":{"name":"Fyo","cost":4,"power":4,"maturePower":null,"animal":false,"nativeAbility":"spirit_flames","events":["DAMAGED"],"tags":["fire"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_spirit_flames"],"text":"受到来自单位的伤害时：使伤害来源陷入<着火>并失去 1 点力量。","effects":["魂火"]},"buddycards:buddycard_nether19":{"name":"Lamp","cost":4,"power":3,"maturePower":null,"animal":false,"nativeAbility":"soul_light","events":["PLAYED"],"tags":["fire"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_soul_light"],"text":"【登场】：所有#怪物#敌军各失去 1 点力量。","effects":["灵魂之光"]},"buddycards:buddycard_nether20":{"name":"Ghost","cost":7,"power":5,"maturePower":null,"animal":false,"nativeAbility":"fire_spitball","events":["ACTIVATED"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_fire_spitball"],"text":"【主动】（2 能量）：使/本路/敌军<着火>并失去 2 点力量。","effects":["喷火弹"]},"buddycards:buddycard_nether21":{"name":"Stride","cost":3,"power":4,"maturePower":null,"animal":true,"nativeAbility":"magmawalk","events":["FIGHT"],"tags":["animal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_magmawalk"],"text":"【交战】时：若有其他#火系#友军，改为对对手造成等同于本牌力量的伤害。","effects":["熔岩行者"]},"buddycards:buddycard_nether22":{"name":"Bartender","cost":7,"power":4,"maturePower":null,"animal":false,"nativeAbility":"furious_cocktail","events":["PLAYED","ACTIVATED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_furious_cocktail","battles.ability.buddycards.ccbsmp_v2_detail_splashy_potion"],"text":"【登场】：每张友军随机获得一种状态：<力量>、<再生>或<抗性>。 【主动】（5 能量）：每名其他友军各随机获得一种状态：<中毒>、<虚弱>或<凋零>。没有其他友军时不消耗能量。","effects":["狂乱鸡尾酒","喷溅药水"]},"buddycards:buddycard_nether23":{"name":"Port","cost":9,"power":6,"maturePower":null,"animal":false,"nativeAbility":"hellish_welcome","events":["PLAYED","DEATH"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_hellish_welcome","battles.ability.buddycards.ccbsmp_v2_detail_unwelcome_guest"],"text":"【登场】：你的#下界系列#单位各获得 1 点力量。 【死亡】：从己方抽牌堆取出第一张#下界系列#牌。若找到，将本牌洗回抽牌堆，使取出的牌在原格【登场】。","effects":["下界欢迎你","不速之客"]},"buddycards:buddycard_nether24":{"name":"Triple","cost":6,"power":4,"maturePower":null,"animal":false,"nativeAbility":"withering_heights","events":["PLAYED","ACTIVATED"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_withering_heights","battles.ability.buddycards.ccbsmp_v2_detail_withering_shot"],"text":"【登场】：获得<飞行>。 【主动】（2 能量）：使/本路/敌军<凋零>并失去 1 点力量。","effects":["凋零升空","凋零射击"]},"buddycards:buddycard_nether25":{"name":"Anker","cost":5,"power":7,"maturePower":null,"animal":false,"nativeAbility":"charged_respawn","events":["OBSERVE_DEATH","ACTIVATED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_charged_respawn","battles.ability.buddycards.ccbsmp_v2_detail_respawn_recharge"],"text":"场上有单位将要【死亡】时：若本牌仍有力量，本牌失去 1 点力量，使该单位改为保留 1 点力量。敌军也能获救。 【主动】（2 能量）：本牌获得 1 点力量。","effects":["充能重生","重生充能"]},"buddycards:buddycard_nether26":{"name":"Beaker","cost":9,"power":5,"maturePower":null,"animal":false,"nativeAbility":"beacon_buff","events":["PLAYED","ACTIVATED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_beacon_buff","battles.ability.buddycards.ccbsmp_v2_detail_color_shift"],"text":"【登场】：其他友军各获得 2 点力量。 【主动】（4 能量）：从<力量>、<再生>和<抗性>中随机选一种状态，所有友军均获得该状态。","effects":["信标增益","变色"]},"buddycards:buddycard_nether27":{"name":"N-Rite","cost":9,"power":4,"maturePower":null,"animal":false,"nativeAbility":"ancient_coating","events":["PLAYED","ACTIVATED"],"tags":["enchantable","metal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_ancient_coating","battles.ability.buddycards.ccbsmp_v2_detail_gear_upgrade"],"text":"【登场】：所有友军各获得 2 点力量。若本牌<着火>，或一名友军正对#火系#敌军，该友军改为获得 4 点力量。 【主动】：其他友军各获得 1 点力量；其中的#可附魔#单位改为获得等同于本牌当前力量的力量。若有其他友军，将本牌洗回己方抽牌堆。","effects":["远古镀层","装备升级"]},"buddycards:buddycard_end2":{"name":"Chester","cost":4,"power":2,"maturePower":null,"animal":false,"nativeAbility":"take_inventory","events":["ACTIVATED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_take_inventory"],"text":"【主动】（1 能量）：抽一张牌。","effects":["整理背包"]},"buddycards:buddycard_end3":{"name":"Scales","cost":4,"power":3,"maturePower":null,"animal":false,"nativeAbility":"floating_membrane","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_floating_membrane"],"text":"【登场】：本牌获得<飞行>。","effects":["幻翼膜"]},"buddycards:buddycard_end4":{"name":"Vwoop","cost":5,"power":5,"maturePower":null,"animal":false,"nativeAbility":"teleport_away","events":["DAMAGED"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_teleport_away"],"text":"受到敌军伤害后：若本牌仍有力量，将其【传送】至第一个未正对敌军的己方空格。","effects":["传送脱身"]},"buddycards:buddycard_end5":{"name":"Silver","cost":1,"power":1,"maturePower":null,"animal":false,"nativeAbility":"silver_swarm","events":["DAMAGED"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_silver_swarm"],"text":"受到伤害时：从己方抽牌堆将一张银鱼加入手牌。","effects":["蠹虫群"]},"buddycards:buddycard_end8":{"name":"Webster","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"sticky_situation","events":["DAMAGED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_sticky_situation"],"text":"受到其他单位的伤害时：使伤害来源陷入<眩晕>。","effects":["粘住了"]},"buddycards:buddycard_end9":{"name":"Perl","cost":3,"power":2,"maturePower":null,"animal":false,"nativeAbility":"bounce_and_swap","events":["ACTIVATED"],"tags":["enchantable"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_bounce_and_swap"],"text":"【主动】（2 能量）：若你的手牌未满，本牌返回手牌。然后从手牌中随机选一张不是珍珠的牌，使其在原格【登场】。","effects":["弹回换位"]},"buddycards:buddycard_end10":{"name":"Frooty","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"tasty_teleportation","events":["DEATH"],"tags":["food"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_tasty_teleportation"],"text":"【死亡】：其他友军各获得 1 点力量，然后依次【传送】至随机的己方空格。没有空格的单位不移动。","effects":["美味传送"]},"buddycards:buddycard_end11":{"name":"Rod","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"mystical_glow","events":["DEATH"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_mystical_glow"],"text":"【死亡】：所有#怪物#敌军各失去 1 点力量。","effects":["神秘辉光"]},"buddycards:buddycard_end13":{"name":"Wally","cost":8,"power":6,"maturePower":null,"animal":false,"nativeAbility":"returned_home","events":["OBSERVE_DEATH"],"tags":["metal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_returned_home"],"text":"其他友军将要【死亡】时：若你的手牌未满，改为将其返回手牌。","effects":["送回家"]},"buddycards:buddycard_end14":{"name":"Flouer","cost":2,"power":1,"maturePower":null,"animal":false,"nativeAbility":"chorus_bloom","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_chorus_bloom"],"text":"【登场】：若己方手牌未满，从己方抽牌堆将一张歌莱加入手牌。","effects":["紫颂花开"]},"buddycards:buddycard_end16":{"name":"Chorus","cost":2,"power":1,"maturePower":null,"animal":false,"nativeAbility":"chorus_harmony","events":["PLAYED"],"tags":["food"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_chorus_harmony"],"text":"【登场】：本牌获得 2 点力量。其他名为歌莱的友军各获得 1 点力量。","effects":["紫颂和声"]},"buddycards:buddycard_end17":{"name":"Shulk","cost":4,"power":2,"maturePower":null,"animal":false,"nativeAbility":"shulking","events":["PLAYED"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_shulking"],"text":"【登场】：获得<抗性>；你手上每有一张其他牌，自身就获得 1 点力量。","effects":["潜匿"]},"buddycards:buddycard_end18":{"name":"Menace","cost":5,"power":4,"maturePower":null,"animal":false,"nativeAbility":"menacing","events":["PLAYED","FIGHT"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_menacing","battles.ability.buddycards.ccbsmp_v2_detail_insomnia"],"text":"【登场】：获得<飞行>。 【交战】时：再次获得<飞行>。","effects":["凌空威胁","失眠"]},"buddycards:buddycard_end20":{"name":"Sleeper","cost":5,"power":6,"maturePower":null,"animal":false,"nativeAbility":"falls_asleep","events":["PLAYED","DEATH"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_falls_asleep","battles.ability.buddycards.ccbsmp_v2_detail_sleeper_nova"],"text":"【登场】：陷入<睡眠>。 【死亡】：对场上所有其他单位和对手各造成 2 点伤害。","effects":["入眠","梦中爆发"]},"buddycards:buddycard_end22":{"name":"Package","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"package_surprise","events":["DEATH"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_package_surprise"],"text":"【死亡】：若你至少有 2 点能量且手牌未满，本牌返回手牌，消耗 2 点能量。然后从手牌中随机选一张不是珍珠的牌，使其在原格【登场】（可以是本牌）。","effects":["惊喜包裹"]},"buddycards:buddycard_end23":{"name":"Brok","cost":2,"power":5,"maturePower":null,"animal":false,"nativeAbility":"redirected_pain","events":["DAMAGED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_redirected_pain"],"text":"受到伤害时：你失去 2 点生命。若本牌剩余力量低于 1，将其设为 1。","effects":["转嫁痛苦"]},"buddycards:buddycard_end24":{"name":"Portz","cost":8,"power":5,"maturePower":null,"animal":false,"nativeAbility":"portal","events":["PLAYED"],"tags":["enchantable"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_portal"],"text":"【登场】：从你的手牌中随机选一张牌，使其在第一个己方空格【登场】。","effects":["传送门"]},"buddycards:buddycard_end25":{"name":"Crystal","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"crystal_power","events":["ACTIVATED"],"tags":["enchantable"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_crystal_power"],"text":"【主动】（2 能量）：你手牌中每有一张牌，本牌就获得 1 点力量。","effects":["水晶之力"]},"buddycards:buddycard_end26":{"name":"Glider","cost":3,"power":2,"maturePower":null,"animal":false,"nativeAbility":"gliding","events":["PLAYED"],"tags":["enchantable","equipment"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_gliding"],"text":"【登场】：本牌获得<飞行>，并使随机一名其他友军获得<飞行>。","effects":["滑翔"]},"buddycards:buddycard_end27":{"name":"Ender","cost":10,"power":9,"maturePower":null,"animal":false,"nativeAbility":"annihilation","events":["PLAYED","DEATH"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_annihilation","battles.ability.buddycards.ccbsmp_v2_detail_ender_fades"],"text":"【登场】：本牌获得<飞行>，然后使场上所有其他单位【死亡】。 【死亡】：你失去 4 点生命。","effects":["湮灭","末影消散"]},"buddycards:buddycard_cave1":{"name":"Pikax","cost":1,"power":1,"maturePower":null,"animal":false,"nativeAbility":"diggy_diggy_hole","events":["FIGHT","DAMAGED"],"tags":["metal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_diggy_diggy_hole","battles.ability.buddycards.ccbsmp_v2_detail_diggy_diggy_ouch"],"text":"【交战】时：获得 1 点能量。 受到伤害时：失去 1 点能量。","effects":["挖呀挖","挖疼了"]},"buddycards:buddycard_cave2":{"name":"Expire","cost":1,"power":1,"maturePower":null,"animal":false,"nativeAbility":"what_doesnt_grow_dies","events":["OBSERVE_ENEMY"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_what_doesnt_grow_dies"],"text":"敌军【登场】时：从己方抽牌堆将一张与本牌同名的牌加入手牌。若成功，你失去 1 点生命。","effects":["不长则亡"]},"buddycards:buddycard_cave3":{"name":"Bumblina","cost":2,"power":4,"maturePower":null,"animal":true,"nativeAbility":"shes_a_bumblebee","events":["FIGHT"],"tags":["animal"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_shes_a_bumblebee"],"text":"【交战】时：将本牌的力量设为 0。","effects":["最后一蜇"]},"buddycards:buddycard_cave4":{"name":"Potter","cost":4,"power":3,"maturePower":null,"animal":false,"nativeAbility":"yer_a_relic","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_yer_a_relic"],"text":"【登场】：从己方抽牌堆将一张陶片加入手牌。","effects":["出土文物"]},"buddycards:buddycard_cave5":{"name":"Shard","cost":2,"power":1,"maturePower":null,"animal":false,"nativeAbility":"tricolored","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_tricolored"],"text":"【登场】：除陶片外的所有友军各获得 1 点力量。","effects":["三色"]},"buddycards:buddycard_cave6":{"name":"Zombert","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"dont_dead","events":["DEATH"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_dont_dead"],"text":"将要【死亡】时：有50%概率改为保留 1 点力量。","effects":["死而不亡"]},"buddycards:buddycard_cave7":{"name":"Meddi Pot","cost":2,"power":3,"maturePower":null,"animal":false,"nativeAbility":"just_a_sip","events":["PLAYED"],"tags":["equipment"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_just_a_sip"],"text":"【登场】：其他友军获得<再生>。","effects":["喝一口"]},"buddycards:buddycard_cave8":{"name":"Hurm","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"knowledge","events":["ACTIVATED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_knowledge"],"text":"【主动】（3 能量）：抽两张牌。","effects":["求知"]},"buddycards:buddycard_cave10":{"name":"Flicker","cost":2,"power":2,"maturePower":null,"animal":false,"nativeAbility":"light_up_my_world","events":["PLAYED"],"tags":["equipment"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_light_up_my_world"],"text":"【登场】：敌军全部<着火>。","effects":["点亮世界"]},"buddycards:buddycard_cave11":{"name":"Sord","cost":1,"power":2,"maturePower":null,"animal":false,"nativeAbility":"so_sord","events":["PLAYED"],"tags":["equipment"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_so_sord"],"text":"【登场】：随机一名其他友军获得<力量>。","effects":["授剑"]},"buddycards:buddycard_cave13":{"name":"Butin","cost":2,"power":3,"maturePower":null,"animal":false,"nativeAbility":"treasure_hunt","events":["ACTIVATED"],"tags":["redstone"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_treasure_hunt"],"text":"【主动】（1 能量）：本牌为相邻的#红石#单位供能。","effects":["寻宝"]},"buddycards:buddycard_cave14":{"name":"Trumpet","cost":6,"power":4,"maturePower":null,"animal":false,"nativeAbility":"musical_talent","events":["PLAYED"],"tags":["equipment"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_musical_talent"],"text":"【登场】：随机一名其他友军获得<抗性>。","effects":["音乐天赋"]},"buddycards:buddycard_cave15":{"name":"Shush","cost":3,"power":3,"maturePower":null,"animal":false,"nativeAbility":"be_quiet","events":["OBSERVE_ENEMY"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_be_quiet"],"text":"敌军【登场】时：对其造成 1 点伤害。","effects":["安静！"]},"buddycards:buddycard_cave16":{"name":"Creep","cost":6,"power":4,"maturePower":null,"animal":false,"nativeAbility":"nice_everything","events":["ACTIVATED"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_nice_everything"],"text":"【主动】：对场上所有其他单位和对手各造成 1 点伤害。","effects":["一起爆炸"]},"buddycards:buddycard_cave18":{"name":"Vinder","cost":7,"power":5,"maturePower":null,"animal":false,"nativeAbility":"axe_you_a_question","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_axe_you_a_question"],"text":"【登场】：使己方槽位顺序中第一名#装备#友军或哼姆【死亡】，然后本牌获得 4 点力量。没有目标时不发动。","effects":["斧下问话"]},"buddycards:buddycard_cave19":{"name":"Flag","cost":4,"power":4,"maturePower":null,"animal":false,"nativeAbility":"already_surrendering","events":["PLAYED"],"tags":["equipment"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_already_surrendering"],"text":"【登场】：随机一名其他友军获得<再生>。","effects":["举旗"]},"buddycards:buddycard_cave20":{"name":"Blinky","cost":3,"power":4,"maturePower":null,"animal":false,"nativeAbility":"inverting_and_powering","events":["TURN"],"tags":["equipment"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_inverting_and_powering"],"text":"己方回合开始时：若当前是全场第 2、3、6、7……回合，为相邻的己方#红石#单位供能；否则本牌获得 1 点力量。","effects":["反转与供能"]},"buddycards:buddycard_cave21":{"name":"Watcher","cost":4,"power":4,"maturePower":null,"animal":false,"nativeAbility":"eyes_on_the_prize","events":["OBSERVE_ENEMY","POWERED"],"tags":["redstone"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_eyes_on_the_prize","battles.ability.buddycards.ccbsmp_v2_detail_eyes_energized"],"text":"敌军【登场】时：本牌获得 1 点力量。 获得供能时：获得 1 点能量。","effects":["紧盯目标","充能之眼"]},"buddycards:buddycard_cave22":{"name":"Veks","cost":4,"power":2,"maturePower":null,"animal":false,"nativeAbility":"super_hostile","events":["PLAYED"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_super_hostile"],"text":"【登场】：复制自身以填满你的其余空位。","effects":["成群出动"]},"buddycards:buddycard_cave23":{"name":"Ally","cost":4,"power":4,"maturePower":null,"animal":false,"nativeAbility":"supportive","events":["PLAYED"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_supportive"],"text":"【登场】：从你的牌库将一张#装备#加入手牌。","effects":["后勤支援"]},"buddycards:buddycard_cave24":{"name":"Lern","cost":5,"power":4,"maturePower":null,"animal":false,"nativeAbility":"take_a_look","events":["TURN","ACTIVATED"],"tags":["enchantable"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_take_a_look","battles.ability.buddycards.ccbsmp_v2_detail_knowledge_is_power"],"text":"己方回合开始时：抽一张牌。 【主动】：随机将一张手牌洗回己方抽牌堆。若成功，你获得 1 点能量。","effects":["翻阅","知识就是力量"]},"buddycards:buddycard_cave25":{"name":"Booms-To-Go","cost":5,"power":4,"maturePower":null,"animal":false,"nativeAbility":"just_a_ride","events":["TURN","POWERED"],"tags":["redstone"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_just_a_ride","battles.ability.buddycards.ccbsmp_v2_detail_just_a_ride_boom"],"text":"己方回合开始时：将本牌【移动】到第一个相邻空格，并使其获得 2 点力量。 获得供能时：若本牌力量至少为 10，对场上所有其他单位和对手各造成 4 点伤害。","effects":["搭个便车","爆破快车"]},"buddycards:buddycard_cave26":{"name":"Screamer","cost":9,"power":6,"maturePower":null,"animal":false,"nativeAbility":"constantly_screaming","events":["OBSERVE_ENEMY","OBSERVE_ALLY"],"tags":["monster"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_constantly_screaming","battles.ability.buddycards.ccbsmp_v2_detail_screaming_draw"],"text":"敌军【登场】时：使其<虚弱>。 你从手牌打出其他友军并使其【登场】时：双方各抽一张牌。","effects":["尖叫不止","尖叫回声"]},"buddycards:buddycard_cave27":{"name":"Spamsy","cost":7,"power":4,"maturePower":null,"animal":false,"nativeAbility":"spitting_shots","events":["POWERED","ACTIVATED"],"tags":["redstone"],"rarity":"原生联动","faceKeys":["battles.ability.buddycards.ccbsmp_v2_detail_spitting_shots","battles.ability.buddycards.ccbsmp_v2_detail_spitting_shots_manual"],"text":"获得供能时：对场上所有其他单位和对手各造成 1 点伤害。 【主动】：本牌发动一次伤害为 1 的攻击。","effects":["扫射","点射"]},"buddycards:buddycard_holiday1":{"name":"万圣甜心","cost":3,"power":3,"maturePower":null,"animal":true,"rarity":"少见","promo":true,"tags":["animal"],"faceKeys":["battles.ability.buddycards.ccbsmp_v2_holiday1"],"text":"【登场】：若/本路/有敌军，你可以使本牌和该敌军都陷入<睡眠>。"},"buddycards:buddycard_holiday2":{"name":"万圣骑士","cost":2,"power":2,"maturePower":null,"animal":false,"rarity":"少见","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_holiday2"],"text":"【登场】：若/本路/敌军已受损，对其造成 1 点伤害。"},"buddycards:buddycard_holiday3":{"name":"万圣嗡嗡","cost":4,"power":3,"maturePower":null,"animal":false,"rarity":"少见","promo":true,"tags":["monster"],"faceKeys":["battles.ability.buddycards.ccbsmp_v2_holiday3"],"text":"【登场】：若/本路/有敌军，你可以将一名受损的相邻友军返回手牌。"},"buddycards:buddycard_holiday4":{"name":"圣诞煤","cost":3,"power":4,"maturePower":null,"animal":false,"rarity":"少见","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_holiday4"],"text":"#火系#。【死亡】：使一名相邻友军获得 1 点力量。若该友军是#火系#，改为获得 2 点力量。","tags":["fire"],"v2Tags":["fire"]},"buddycards:buddycard_holiday5":{"name":"圣诞宝箱怪","cost":2,"power":2,"maturePower":null,"animal":false,"rarity":"少见","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_holiday5"],"text":"【登场】：若对手的手牌比你多，抽一张牌。"},"buddycards:buddycard_holiday6":{"name":"圣诞可可","cost":1,"power":1,"maturePower":null,"animal":false,"rarity":"少见","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_holiday6"],"text":"【死亡】：若有相邻友军，查看己方牌库顶的一张牌。你可以将其置于牌库底部。"},"buddycards:buddycard_bpc1":{"name":"周年骑士","cost":3,"power":3,"maturePower":null,"animal":false,"rarity":"史诗","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_bpc1"],"text":"相邻友军【击杀】后：对/本路/敌军造成 1 点伤害。本牌每回合限一次。"},"buddycards:buddycard_bpc2":{"name":"周年叮咚","cost":4,"power":3,"maturePower":null,"animal":false,"rarity":"史诗","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_bpc2"],"text":"【登场】：你可以与一名受损的相邻友军换位。若如此做，为该友军恢复最多 2 点力量。"},"buddycards:buddycard_bpc3":{"name":"周年床","cost":6,"power":5,"maturePower":null,"animal":false,"rarity":"史诗","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_bpc3"],"text":"【登场】：你可以使本牌陷入<睡眠>。若如此做，为其他友军各恢复最多 2 点力量。"},"buddycards:buddycard_bpc4":{"name":"周年盖尔","cost":2,"power":2,"maturePower":null,"animal":false,"rarity":"史诗","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_bpc4"],"text":"己方出牌阶段时：【主动】（每回合限一次）：将一张基础 1 费手牌置于牌库底部，使本牌与一名相邻友军换位。"},"buddycards:buddycard_bpc5":{"name":"周年美西螈","cost":7,"power":5,"maturePower":null,"animal":false,"rarity":"史诗","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_bpc5"],"text":"【登场】：查看己方牌库顶至多三张牌。你可以从中选至多两张基础费用不超过 4 的牌，各替换一名基础费用不超过 3 的其他友军。其余查看的牌按原顺序放回库顶。将被替换的友军置于牌库底部，使所选牌在对应的位置依次【登场】。每张牌结算【登场】后，若仍在己方场上，获得 2 点力量。"},"buddycards:buddycard_bpc6":{"name":"周年贝尔奇","cost":5,"power":3,"maturePower":null,"animal":false,"rarity":"史诗","promo":true,"faceKeys":["battles.ability.buddycards.ccbsmp_v2_bpc6"],"text":"【登场】：你可以将/本路/敌军推至一个相邻的敌方空格。若该敌军移到了友军正对的格子，该友军对其造成 1 点伤害。"}};
// Pure Create V2 card resolution. No globals other than the factory itself.
function buildCreateV2(api) {
  function number(c) {
    if (!c) return 0
    var m = /^create([1-9][0-9]?)$/.exec(c.id)
    return m ? Number(m[1]) : 0
  }
  function isEngine(c) { return [5,22,34].indexOf(number(c)) >= 0 }
  function isTransmission(c) { return [2,3,12,32,35].indexOf(number(c)) >= 0 }
  function isMachine(c) { return [8,15,16,19,20,28,30,31,33,36].indexOf(number(c)) >= 0 }
  function swap(b,a,z) { var t=b[a]; b[a]=b[z]; b[z]=t }
  function option(value,label) { return {value:value,label:label} }
  function choose(ctx,who,msg,opts,optional) {
    if (!opts.length) return -1
    if (!optional && opts.length===1) return opts[0].value
    if (optional) opts=opts.concat([option(-1,'跳过')])
    return api.pick(ctx,who,msg,opts)
  }
  function place(b,i) {
    return (i<3?'A':'B')+(1+i%3)+' · '+(b[i]?api.name(b[i])+' ('+b[i].power+')':'空槽')
  }
  function target(ctx,msg,slots,optional) {
    return choose(ctx,ctx.side,msg,slots.map(function(i){return option(i,place(ctx.s.board,i))}),optional)
  }
  function handChoice(ctx,who,msg,optional) {
    return choose(ctx,who,msg,ctx.s.players[who].hand.map(function(c,i){return option(i,(i+1)+' · '+api.name(c))}),optional)
  }
  function bottom(p,h) {
    var c=p.hand.splice(h,1)[0];api.reset(c);p.deck.push(c)
  }
  function play(ctx) {
    var s=ctx.s,b=s.board,i=ctx.self,who=ctx.side,c=ctx.card,p=s.players[who],q=s.players[1-who]
    var friends=api.slots(who),adj=api.adj(i),lane=api.opp(i),middle=friends[1]
    function occupied(j){return !!b[j]}
    function vacant(j){return !b[j]}
    var neighbors=adj.filter(occupied),a,z,t,top,opts,wing
    switch(number(c)) {
      case 2:
        if(neighbors.some(function(j){return b[j].cost>=2})){
          c.power++
          api.log(ctx,api.name(c)+' +1','meshBoost',c,1)
        }
        break
      case 3:
        if(neighbors.some(function(j){return b[j].cost===1})) c.power++
        break
      case 4: case 25:
        t=target(ctx,'选择要修复的邻友',neighbors.filter(function(j){
          return b[j].power<b[j].base && occupied(api.opp(j))===(number(c)===4)
        }),false)
        if(t>=0) api.heal(ctx,t,2)
        break
      case 6:
        t=target(ctx,'铆接：强化邻友并耗尽本牌？',neighbors.filter(function(j){return b[j].cost===2}),true)
        if(t>=0){ b[t].power++;api.exhaust(ctx,i) }
        break
      case 7:
        if(friends.filter(occupied).length===1) {
          t=handChoice(ctx,who,'置底哪张手牌并抽一张？',true)
          if(t>=0){bottom(p,t);api.draw(ctx,who)}
        }
        break
      case 9:
        if(friends.some(function(j){return isEngine(b[j])}) && p.deck.length) {
          top=p.deck.slice(0,2);opts=[]
          top.forEach(function(v,h){if(v.cost===1 && p.hand.length<3) opts.push(option(h,'展示并收入 '+api.name(v)))})
          opts.push(option(-1,'按原顺序放回'))
          var peek='库顶（从上往下）：'+top.map(function(v){return api.name(v)}).join('、')
          api.notice(ctx,who,'Bluprint · '+peek)
          t=api.pick(ctx,who,peek,opts,top)
          if(t>=0){api.log(ctx,'Bluprint 展示并收入 '+api.name(top[t]));p.hand.push(p.deck.splice(t,1)[0])}
        }
        break
      case 10:
        t=target(ctx,'选择当前 1 力量的邻友',neighbors.filter(function(j){return b[j].power===1}),false)
        if(t>=0)b[t].power++
        break
      case 11:
        if(i!==middle && b[middle]){
          wing=friends[0]+friends[2]-i
          if(!b[wing] && target(ctx,'将中路友军送到另一翼？',[wing],true)>=0) swap(b,middle,wing)
        }
        break
      case 12: case 18: case 29:
        t=target(ctx,'选择要交换位置的邻友',neighbors.filter(function(j){
          return number(c)===12?isEngine(b[j]):number(c)===18?isTransmission(b[j]):true
        }),true)
        if(t>=0){if(number(c)===29 && api.isNegative(b[t].status))b[t].status='';swap(b,i,t)
          if(number(c)===12){c.power++;api.log(ctx,api.name(c)+' +1','switchBoost',c,1)}
          if(number(c)===18){b[i].insulated=true;api.log(ctx,api.name(c)+' 为 '+api.name(b[i])+' 装上绝缘壳。','shellFit',c,0,b[i])}}
        break
      case 14:
        if(p.hand.length && q.hand.length){
          a=handChoice(ctx,who,'发起交换：将哪张手牌置底？',true)
          if(a>=0){z=handChoice(ctx,1-who,'交换：请选择要置底的手牌',false)
            bottom(p,a);bottom(q,z);api.draw(ctx,who);api.draw(ctx,1-who)}
        }
        break
      case 17:
        if(neighbors.length===2 && b[neighbors[0]].cost!==b[neighbors[1]].cost)api.draw(ctx,who)
        break
      case 21:
        if(!b[lane]){
          t=target(ctx,'将哪张 1 力邻友交给对手？',neighbors.filter(function(j){return b[j].power===1}),true)
          if(t>=0)swap(b,t,lane)
        }
        break
      case 24:
        if(neighbors.length===2 && target(ctx,'交换两翼？',[friends[2]],true)>=0)swap(b,friends[0],friends[2])
        break
      case 27:
        if(i===middle && neighbors.length===1){
          wing=friends[0]+friends[2]-neighbors[0]
          if(target(ctx,'把友军移到另一翼？',[wing],true)>=0)swap(b,neighbors[0],wing)
        }
        break
      case 32:
        t=target(ctx,'移入相邻空槽？',adj.filter(vacant),true)
        if(t>=0){swap(b,i,t)
          if(neighbors.length && target(ctx,'将另一侧友军拉入原槽？',neighbors,true)>=0)swap(b,i,neighbors[0])
        }
        break
    }
  }
  function death(ctx) {
    var i=ctx.self,b=ctx.s.board,n=number(ctx.card),j=api.opp(i)
    if(n===13 && api.adj(i).some(function(k){return !!b[k]}))api.draw(ctx,ctx.side)
    if(n===23 || n===26){
      if(b[j] && b[j].power>0)api.damage(ctx,j,n===23?1:2)
      if(n===26 && b[i]===ctx.card)api.exhaust(ctx,i)
    }
  }
  function previewDrive(s,who,start,blocked) {
    var b=s.board
    if(api.side(start)!==who || !isEngine(b[start]))return []
    var queue=[start],dist={},head=0
    dist[start]=0
    while(head<queue.length){
      var i=queue[head++]
      if(!isEngine(b[i]) && !isTransmission(b[i]))continue
      api.adj(i).concat([api.opp(i)]).forEach(function(j){
        if(dist[j]!==undefined || !b[j])return
        if(b[j].insulated){if(blocked && blocked.indexOf(j)<0)blocked.push(j);return}
        dist[j]=dist[i]+1;queue.push(j)
      })
    }
    return queue.sort(function(a,z){
      return dist[a]-dist[z] || (api.side(a)===who?0:1)-(api.side(z)===who?0:1) || a-z
    })
  }
  function canReorder(s,who,start) {
    return !s.players[who].reorderUsed && previewDrive(s,who,start).some(function(j){
      return api.side(j)===who && number(s.board[j])===36
    })
  }
  function driveMachine(ctx,run) {
    var s=ctx.s,b=s.board,i=ctx.self,c=ctx.card,who=ctx.side,n=number(c),adj=api.adj(i)
    var lane=api.opp(i),hasRedirect=run.redirect[c.uid]!==undefined
    if(hasRedirect)lane=api.locate(s,run.redirect[c.uid])
    function occupied(j){return !!b[j]}
    function vacant(j){return !b[j]}
    function liveLane(){return lane>=0 && api.side(lane)!==who && occupied(lane)}
    var friends=api.slots(who),neighbors=adj.filter(occupied),a,z,t,max,engine=friends[1],wings=[friends[0],friends[2]],targets
    switch(n){
      case 8:
        if(liveLane())api.damage(ctx,lane,1)
        break
      case 15:
        max=0;neighbors.forEach(function(j){max=Math.max(max,b[j].base-b[j].power)})
        if(max>0){
          t=target(ctx,'修复损失最多的邻友',neighbors.filter(function(j){return b[j].base-b[j].power===max}),false)
          api.heal(ctx,t,1)
        }
        break
      case 16:
        c.power+=2
        api.log(ctx,api.name(c)+' +2','driveBoost',c,2)
        break
      case 19:
        if(!b[api.opp(i)]){
          targets=neighbors.map(function(j){return api.opp(j)}).filter(occupied)
          t=target(ctx,'选择邻友正对的敌军',targets,false)
          if(t>=0)api.damage(ctx,t,1)
        }
        break
      case 20:
        if(liveLane())b[lane].power-=Math.min(2,Math.max(0,b[lane].power-b[lane].base))
        break
      case 28:
        if(isEngine(b[engine]) && wings.filter(vacant).length===1){
          t=target(ctx,'把中路引擎移入空翼？',wings.filter(vacant),true)
          if(t>=0)swap(b,engine,t)
        }
        break
      case 30:
        a=target(ctx,'从哪张邻友转移 1 力量？',neighbors.filter(function(j){return b[j].power>=2}),true)
        if(a>=0){
          z=target(ctx,'将力量移给哪张己方单位？',friends.filter(function(j){return j!==a && occupied(j)}),false)
          b[a].power--;b[z].power++
        }
        break
      case 31:
        if(liveLane()){
          api.damage(ctx,lane,2)
          t=api.locate(s,c.uid)
          if(t>=0 && b[t].power>0)api.damage(ctx,t,1)
        }
        break
      case 33:
        if(liveLane()){
          t=target(ctx,'将敌军推向相邻空槽？',api.adj(lane).filter(vacant),true)
          if(t>=0)swap(b,lane,t)
        }
        break
      case 35:
        if(!run.glassUsed && b[api.opp(i)]){
          t=target(ctx,'校准：将哪台未工作的邻机指向镜子正对的敌军？',neighbors.filter(function(j){
            return run.pending[b[j].uid] && [8,20,31,33,36].indexOf(number(b[j]))>=0
          }),true)
          if(t>=0){run.glassUsed=true;run.redirect[b[t].uid]=b[api.opp(i)].uid}
        }
        break
      case 36:
        t=target(ctx,'与邻友换位后开火？',neighbors,true)
        if(t>=0){swap(b,i,t);if(!hasRedirect)lane=api.opp(t)}
        if(liveLane())api.damage(ctx,lane,1)
        break
    }
  }
  // Allowances belong to the player. Reorder replaces only the shared start.
  function driveSlot(p,engine,mode) {
    if(mode==='drive' && number(engine)===34 && !p.stoksUsed)return 'stoksUsed'
    return p.driveUsed?null:'driveUsed'
  }
  function canSelfPower(c){return number(c)===34 && c.power>=2}
  function startDrive(ctx,start,inputIndex,mode) {
    var s=ctx.s,b=s.board,who=ctx.side,p=s.players[who],engine=b[start],alt=inputIndex===-1
    var allowance=driveSlot(p,engine,mode),blocked=[],route=previewDrive(s,who,start,blocked)
    if((mode!=='drive' && mode!=='reorder') || !route.length || s.active!==who || !allowance)return false
    if(mode==='reorder' && !canReorder(s,who,start))return false
    if(alt?!canSelfPower(engine):(!p.hand[inputIndex] || p.hand[inputIndex].cost!==1))return false
    var fromRelay=!alt && isTransmission(p.hand[inputIndex])
    var locked=route.map(function(j){return b[j].uid})
    if(alt)engine.power--;else bottom(p,inputIndex)
    p[allowance]=true
    if(mode==='reorder'){
      p.reorderUsed=true
      var counts=[]
      ;[who,1-who].forEach(function(owner){
        var player=s.players[owner];counts[owner]=player.hand.length
        while(player.hand.length)bottom(player,0)
        api.shuffle(ctx,player.deck)
      })
      ;[who,1-who].forEach(function(owner){for(var k=0;k<counts[owner];k++)api.draw(ctx,owner)})
      api.log(ctx,'Rachet 停线重排；本次没有驱动')
      return true
    }
    api.log(ctx,api.name(engine)+(allowance==='stoksUsed'?' 额外开机，锁定 ':' 开机，锁定 ')+locked.length+' 张牌','drive',engine)
    var shells=b.filter(function(c){return c && c.insulated})
    blocked.forEach(function(j){api.log(ctx,'绝缘壳：本次驱动未接入 '+api.name(b[j])+'。','shellBlock',engine,0,b[j])})
    var run={pending:{},redirect:{},glassUsed:false}
    locked.forEach(function(uid){run.pending[uid]=true})
    locked.forEach(function(uid){
      var j=api.locate(s,uid);delete run.pending[uid]
      if(j>=0)driveMachine({s:s,tx:ctx.tx,side:api.side(j),self:j,card:b[j]},run)
    })
    var now=api.locate(s,engine.uid)
    // Gale rewards the starter only. Use final positions, but never add a new UID to the route.
    if(number(engine)===5 && now>=0 && api.side(now)===who){
      var allies=api.adj(now).filter(function(j){
        return b[j] && b[j].power>0 && locked.indexOf(b[j].uid)>=0
      })
      var recipient=target(ctx,api.name(engine)+' → +2',allies,false)
      if(recipient>=0){
        b[recipient].power+=2
        api.log(ctx,api.name(engine)+' → '+api.name(b[recipient])+' +2','driveBoost',engine,2,b[recipient])
      }
    }
    if(number(engine)===22 && fromRelay && now>=0){
      var owner=api.side(now),endCtx={s:s,tx:ctx.tx,side:owner,self:now,card:engine}
      var t=target(endCtx,'Cirkit：驱动结束，移入相邻空槽？',api.adj(now).filter(function(j){return !b[j]}),true)
      if(t>=0)swap(b,now,t)
    }
    shells.forEach(function(c){delete c.insulated})
    return true
  }
  return {play:play,death:death,previewDrive:previewDrive,startDrive:startDrive,canReorder:canReorder,
    driveSlot:driveSlot,canSelfPower:canSelfPower,isEngine:isEngine,isTransmission:isTransmission,isMachine:isMachine}
}

// Plain JS shared by the Rhino runtime and deterministic Node tests.
function buildFarmV2(api) {
  // Growth is a change of printed face, not a heal, buff, or PLAYED event.
  function crop(c) { return !!c && api.maturePower(c)!=null }
  function hurt(c) { return c.power < c.base }
  function friends(x,except,test) {
    return api.slots(x.side).filter(function(i) {
      var c=x.s.board[i]
      return i!==except && c && c.power>0 && (!test || test(c))
    })
  }
  function opt(value,label) { return {value:value,label:label} }
  function titled(x,i) { return (i%3+1)+' 路 · '+api.name(x.s.board[i]) }
  function choose(x,title,opts,optional,seen) {
    if (!opts.length) return -1
    if (optional) opts.push(opt(-1,'跳过'))
    return api.pick(x,x.side,title,opts,seen)
  }
  function target(x,title,slots,optional) {
    return choose(x,title,slots.map(function(i) { return opt(i,titled(x,i)) }),optional)
  }
  function grow(x,i) {
    var c=x.s.board[i]
    if (!crop(c) || c.mature) return
    var ripe=api.maturePower(c)
    c.power+=ripe-c.base; c.base=ripe; c.mature=true
    api.log(x,api.name(c)+' 已成熟','grow',c)
    if (c.id==='delightful2') {
      var j=target(x,'生菜成熟：为另一张友军恢复 1 力量',friends(x,i,hurt),false)
      if (j!==-1) api.heal(x,j,1)
    }
  }
  function turnStart(x) {
    api.slots(x.side).forEach(function(i) { grow(x,i) })
  }
  function yes(x,title,label) { return choose(x,title,[opt(1,label)],true)===1 }
  function canReplace(s,side,card,slot) {
    if (!card || api.side(slot)!==side) return false
    var ingredient=s.board[slot]
    if (!ingredient || ingredient.power<=0) return false
    var plant=crop(ingredient), ripe=plant && ingredient.mature===true
    switch(card.id) {
    case 'delightful6': return plant && !ingredient.mature
    case 'delightful5': return ripe || ingredient.power===1
    case 'delightful10': return ripe || hurt(ingredient)
    case 'delightful12': return ripe || (!plant && ingredient.cost===1)
    case 'delightful16': return ripe || (ingredient.cost>=2 && hurt(ingredient))
    case 'delightful18': return ripe || (!plant && ingredient.cost>=2)
    default: return false
    }
  }
  function feast(x) {
    var p=x.s.players[x.side]
    if (p.feastUsed || !yes(x,'Steve：双方将整手洗回，各抽三张？','开席')) return
    p.feastUsed=true
    x.s.players.forEach(function(owner) {
      while (owner.hand.length) owner.deck.push(owner.hand.shift())
      api.shuffle(x,owner.deck)
    })
    x.s.players.forEach(function(owner,side) { for(var k=0;k<3;k++) api.draw(x,side) })
    api.log(x,'Steve 开席')
  }
  function replace(x,slot) {
    if (!canReplace(x.s,x.side,x.card,slot)) return false
    var s=x.s, p=s.players[x.side], c=x.card, ingredient=s.board[slot], power=ingredient.power
    if (c.id==='delightful6') {
      api.exhaust(x,slot); s.board[slot]=c; grow(x,slot)
      return true
    }
    var stew=!p.stewUsed && friends(x,slot,function(a){return a.id==='delightful17'}).length>0
      && yes(x,'慢炖：料理结算后，将原料放在自己的牌库顶？','保留原料')
    if (stew) { p.stewUsed=true; s.board[slot]=null }
    else api.exhaust(x,slot)
    s.board[slot]=c
    api.log(x,api.name(c)+' 下厨，原料：'+api.name(ingredient),'cook',c,0,ingredient)
    var j
    switch(c.id) {
    case 'delightful5': c.power++; break
    case 'delightful10':
      j=target(x,'汤：为另一张受损友军恢复最多 2 力量',friends(x,slot,hurt),false)
      if(j!==-1) api.heal(x,j,2)
      break
    case 'delightful12':
      c.power+=2;api.log(x,'Mc Borgar +2','promoBuff',c,2)
      j=api.opp(slot); if(power===1 && s.board[j]) api.damage(x,j,1)
      break
    case 'delightful16':
      var bottom=power===1 && p.deck.length>0 && p.hand.length<3
        && yes(x,'Rattat：改从库底抽牌？','从库底抽')
      api.draw(x,x.side,bottom); break
    case 'delightful18': feast(x); break
    }
    if(stew) {
      api.reset(ingredient); p.deck.unshift(ingredient)
      api.log(x,'慢炖：'+api.name(ingredient)+' 回到牌库顶')
    }
    return true
  }
  function death(x) {
    var c=x.card, p=x.s.players[x.side]
    if (!c || !c.mature) return
    switch(c.id) {
    case 'delightful3':
      if(p.hand.length<=2) api.draw(x,x.side)
      break
    case 'delightful8':
      if(x.s.players[1-x.side].hand.length<3 && yes(x,'分莓：把这张幼苗给对手，然后你抽一张？','分莓')
        && api.removeToHand(x,x.self,1-x.side)) api.draw(x,x.side)
      break
    case 'delightful11':
      var slots=friends(x,x.self)
      if(slots.length!==2) break
      var low=Math.min(x.s.board[slots[0]].power,x.s.board[slots[1]].power)
      var j=target(x,'Tatamidachi：为力量较低的友军 +1',slots.filter(function(i){return x.s.board[i].power===low}),false)
      x.s.board[j].power++
      break
    }
  }
  function compost(x) {
    var deck=x.s.players[x.side].deck
    if(!deck.length) return
    // Pick the potential feedstock before looking. Declining the crop, or
    // finding none, never exhausts it and never reorders the viewed cards.
    var slot=target(x,'堆肥：选择一张 1 力友军，查看库顶两张',friends(x,x.self,function(c){return c.power===1}),true)
    if(slot===-1) return
    var top=deck.slice(0,2), opts=[]
    top.forEach(function(c,i){ if(crop(c)) opts.push(opt(i,api.name(c))) })
    var seen=top.map(function(c){return api.name(c)}).join('、')
    api.notice(x,x.side,'堆肥查看（由顶向下）：'+seen)
    var j=choose(x,'库顶：'+seen+'；展示并种入一株作物？',opts,true,top)
    if(j===-1) return
    var seed=deck.splice(j,1)[0]
    api.exhaust(x,slot); api.reset(seed); x.s.board[slot]=seed
    api.log(x,'堆肥：展示并种下 '+api.name(seed))
  }
  function play(x) {
    var c=x.card, s=x.s, p=s.players[x.side], j, opp=api.opp(x.self)
    switch(c.id) {
    case 'delightful4':
      if(friends(x,x.self).length){c.power++;api.log(x,'Milky +1','promoBuff',c,1)}
      // A damaged seedling may legally be chosen for either operation.
      var opts=[]
      friends(x,-1).forEach(function(i) {
        var ally=s.board[i]
        if(crop(ally) && !ally.mature) opts.push(opt(i,'催熟 · '+titled(x,i)))
        if(hurt(ally)) opts.push(opt(i+6,'恢复 · '+titled(x,i)))
      })
      j=choose(x,'Milky：催熟幼苗或恢复 1 力量',opts,false)
      if(j>=6) api.heal(x,j-6,1)
      else if(j!==-1) grow(x,j)
      break
    case 'delightful7':
      if(!s.board[opp]) break
      j=target(x,'煎制：使另一张 1 力友军正常死亡？',friends(x,x.self,function(a){return a.power===1}),true)
      if(j!==-1) {
        var uid=s.board[j].uid
        api.damage(x,j,1)
        if(api.locate(s,uid)===-1 && s.board[opp]) api.damage(x,opp,1)
      }
      break
    case 'delightful9':
      if(p.deck.length && yes(x,'Choco：抽牌前先洗自己的牌库？','洗牌')) api.shuffle(x,p.deck)
      api.draw(x,x.side); break
    case 'delightful14':
      if(friends(x,x.self,crop).length){c.power++;api.log(x,'Bord +1','promoBuff',c,1)}
      compost(x); break
    case 'delightful15':
      if(!p.deck.length || !p.hand.length || !api.adj(x.self).some(function(i){return s.board[i] && s.board[i].animal})) break
      j=choose(x,'翻袋取粮：选择一张手牌置顶，然后从库底抽一张',p.hand.map(function(a,i){return opt(i,api.name(a))}),true)
      if(j!==-1) { p.deck.unshift(p.hand.splice(j,1)[0]); api.draw(x,x.side,true) }
      break
    }
  }
  return {play:play, death:death, turnStart:turnStart, canReplace:canReplace, replace:replace}
}

// Ability names, trigger and printed stats: buddybattles-1.21.1-0.1.0.jar,
// com.aelux.buddybattles.engine.cards.{Base,Nether,End,Cave}SetCards.register,
// per-card factories & lambda bodies. original.json uses actual registered item
// numbers (factory declaration order differs), Buddycards en_us and animal tag.
function buildOriginalV2(api) {
  var prefix='buddycards:buddycard_'
  function key(c){ return c && c.id.indexOf(prefix)===0 ? c.id.substring(prefix.length) : '' }
  function live(c){return c && c.power>0}
  function report(x,c,msg){api.log(x,api.name(c)+'：'+msg)}
  function buffRow(x,n,animalsOnly){
    var affected=[]
    api.slots(x.side).forEach(function(i){
      var c=x.s.board[i]
      if(i===x.self || !live(c) || (animalsOnly&&!c.animal))return
      c.power+=n;affected.push(api.name(c))
    })
    if(affected.length)report(x,x.card,affected.join('、')+' 力量 +'+n)
  }
  function face(x,n){
    x.s.players[1-x.side].hp-=n;report(x,x.card,'敌方玩家生命 -'+n)
  }
  function toss(x,n){
    var i=api.opp(x.self)
    if(x.s.board[i]) api.damage(x,i,n)
    else face(x,n)
  }
  function draw(x,c,fill){
    var n=0
    while(api.draw(x,x.side)){n++;if(!fill)break}
    if(n)report(x,c,'抽 '+n+' 张牌')
  }
  function bounce(x,i,c){
    if(api.removeToHand(x,i,x.side))report(x,c,'返回手牌')
  }
  function taggedBuff(x,indices,tag,n){indices.forEach(function(i){var c=x.s.board[i];if(live(c)&&api.tagged(c,tag))c.power+=n})}
  // Native hooks share the same transaction as the paid play, including
  // free deployments, damage reactions and choices made by the opposite seat.
  var all=[0,1,2,3,4,5],positive=['strength','regeneration','resistance']
  function row(x){return api.slots(x.side)}
  function others(x){return row(x).filter(function(i){return i!==x.self&&live(x.s.board[i])})}
  function rival(x){return api.opp(x.self)}
  function owner(x){return x.s.players[x.side]}
  function at(x,i){return api.child(x,i,x.s.board[i])}
  function choose(x,a){return a.length?a[Math.floor(api.random(x)*a.length)]:null}
  function once(s,i,event){
    var seen=s.nativeEvents||(s.nativeEvents={}),token=event+i
    if(seen[token])return false
    seen[token]=true;return true
  }
  function trigger(x,event,target){
    var d=api.catalog[x.card.id],index=d.events?d.events.indexOf(event):-1
    if(index<0)return false
    if(!once(x.s,x.self,event))return false
    api.log(x,api.name(x.card)+' · '+d.effects[index]+(target?' → '+api.name(target):''),'effect',x.card,0,target)
    return true
  }
  function add(x,i,n){
    var c=x.s.board[i];if(!c||!n)return
    c.power+=n
    api.log(x,api.name(c)+' +'+n,'promoBuff',x.card,n,c)
  }
  function move(x,i,j){
    var b=x.s.board;if(j==null||!b[i]||b[j])return
    b[j]=b[i];b[i]=null
    api.log(x,api.name(b[j])+' '+(i%3+1)+' → '+(j%3+1),'effect',b[j])
  }
  function moveFirst(x,indices){
    for(var n=0;n<indices.length;n++)if(!x.s.board[indices[n]]){
      move(x,x.self,indices[n]);return indices[n]
    }
    return -1
  }
  function take(deck,match){
    for(var n=0;n<deck.length;n++)if(match(deck[n]))return deck.splice(n,1)[0]
    return null
  }
  function tutor(x,match){
    var pl=owner(x);if(pl.hand.length>=3)return false
    var c=take(pl.deck,match);if(!c)return false
    pl.hand.push(c);api.log(x,api.name(x.card)+' +1','promoDraw',x.card,1)
    return true
  }
  function summon(x,i,c){
    if(!c)return
    if(x.s.board[i]){owner(x).deck.push(c);return}
    api.enter(api.child(x,i,c))
  }
  function fromHand(x,i,noPearl){
    var h=owner(x).hand,c=choose(x,h.filter(function(a){return !noPearl||key(a)!=='end9'}))
    if(c)summon(x,i,h.splice(h.indexOf(c),1)[0])
  }
  function exchange(x){
    var pl=owner(x)
    if(pl.energy<2||!api.removeToHand(x,x.self,x.side))return false
    pl.energy-=2;fromHand(x,x.self,true);return true
  }
  function push(x){var j=rival(x);if(live(x.s.board[j]))api.removeToHand(x,j,1-x.side)}
  function aoe(x,n){
    var b=x.s.board,ids=b.map(function(c){return c&&c.uid})
    ids.forEach(function(uid,i){if(i!==x.self&&uid!=null&&b[i]&&b[i].uid===uid)api.damage(x,i,n)})
    face(x,n)
  }
  function monsters(x){api.pulse(x,api.slots(1-x.side).filter(function(i){return api.tagged(x.s.board[i],'monster')}))}
  function energy(x,n){var pl=owner(x);pl.energy=Math.min(10,Math.max(0,pl.energy+n))}
  function isNether(c){return key(c).indexOf('nether')===0}
  function taggedAlly(x,tag){return others(x).some(function(i){return api.tagged(x.s.board[i],tag)})}
  function power(x){
    var b=x.s.board
    api.adj(x.self).forEach(function(i){
      if(!live(b[i])||!api.tagged(b[i],'redstone'))return
      var y=at(x,i),c=y.card
      if(!trigger(y,'POWERED'))return
      switch(key(c)){
      case 'base14':add(y,i,1);break
      case 'base26':
        // Two emissions hit the same slot; native POWERED is deduplicated.
        if(c.power>=8)api.destroy(y,i);else{add(y,i,1);power(y)}break
      case 'base31':push(y);break
      case 'base34':if(c.power>=10)face(y,10);break
      case 'nether15':if(b[rival(y)])api.damage(y,i,1,true);break
      case 'cave21':energy(y,1);break
      case 'cave25':if(c.power>=10)aoe(y,4);break
      case 'cave27':aoe(y,1);break
      }
    })
  }
  var fees={base18:0,nether14:1,nether20:2,nether22:5,nether24:2,nether25:2,nether26:4,nether27:0,
    end2:1,end9:2,end25:2,cave8:3,cave13:1,cave16:0,cave24:0,cave27:0}
  function active(s,i){
    var c=s.board[i],k=key(c),p=api.side(i),pl=s.players[p]
    if(!live(c)||s.nativeEvents&&s.nativeEvents['ACTIVATED'+i])return false
    if(k==='base7')return api.slots(p).some(function(j){var a=s.board[j];return a&&a.status&&a.status!=='EMPTY'})
    if(k==='end7'||k==='end12')return true
    if(fees[k]==null||pl.energy<fees[k])return false
    switch(k){
    case 'base18':return !c.status
    case 'nether14':case 'nether20':case 'nether24':return live(s.board[api.opp(i)])
    case 'nether22':case 'nether27':return api.slots(p).some(function(j){return i!==j&&live(s.board[j])})
    case 'end2':return pl.hand.length<3&&pl.deck.length>0
    case 'end9':return pl.hand.length<3
    case 'cave24':return pl.hand.length>0
    }
    return true
  }
  function activateMore(x,k){
    var b=x.s.board,pl=owner(x),i=x.self,j=rival(x),c=x.card,a=others(x),v
    if(!trigger(x,'ACTIVATED'))return
    if(k==='end9'){exchange(x);return}
    energy(x,-fees[k])
    switch(k){
    case 'base18':add(x,i,2);c.status='sleep';break
    case 'nether14':case 'nether20':case 'nether24':
      b[j].status=k==='nether24'?'wither':'fire';api.damage(x,j,k==='nether20'?2:1,true);break
    case 'nether22':a.forEach(function(t){b[t].status=choose(x,['poison','weakness','wither'])});break
    case 'nether25':add(x,i,1);break
    case 'nether26':v=choose(x,positive);row(x).forEach(function(t){if(b[t])b[t].status=v});break
    case 'nether27':a.forEach(function(t){add(x,t,api.tagged(b[t],'enchantable')?c.power:1)});api.recycle(x,i);break
    case 'end2':case 'cave8':draw(x,c,false);if(k==='cave8')draw(x,c,false);break
    case 'end25':add(x,i,pl.hand.length);break
    case 'cave13':power(x);break
    case 'cave16':aoe(x,1);break
    case 'cave24':pl.deck.push(pl.hand.splice(Math.floor(api.random(x)*pl.hand.length),1)[0]);api.shuffle(x,pl.deck);energy(x,1);break
    case 'cave27':if(c.status==='sleep'||c.status==='stunned')c.status=''
      else if(fight(x,1)>=0)toss(x,1);break
    }
  }
  function playMore(x){
    var b=x.s.board,c=x.card,k=key(c),a=others(x),r=row(x),pl=owner(x),i=x.self,t
    if(!trigger(x,'PLAYED'))return
    switch(k){
    case 'base6':case 'base19':taggedBuff(x,r,k==='base6'?'enchantable':'food',1);break
    case 'base27':add(x,i,Math.floor(x.s.turn/2));break
    case 'base31':push(x);break
    case 'base33':if(api.random(x)<.1)add(x,i,6);break
    case 'base35':
      // Draw both jobs before any of the free deployments can change the deck.
      var jobs=[]
      r.forEach(function(j){if(!b[j]&&pl.deck.length)jobs.push([j,pl.deck.splice(Math.floor(api.random(x)*pl.deck.length),1)[0]])})
      jobs.forEach(function(q){summon(x,q[0],q[1])});break
    case 'base36':
      var fuel=a.filter(function(j){return !api.tagged(b[j],'metal')})
      add(x,i,2*fuel.length);fuel.forEach(function(j){api.destroy(x,j)});break
    case 'nether10':if(taggedAlly(x,'fungal'))draw(x,c,false);break
    case 'nether12':all.forEach(function(j){if(b[j]&&!api.tagged(b[j],'fire'))b[j].status='fire'});break
    case 'nether19':monsters(x);break
    case 'nether22':r.forEach(function(j){if(b[j])b[j].status=choose(x,positive)});break
    case 'nether23':r.forEach(function(j){if(isNether(b[j]))add(x,j,1)});break
    case 'nether24':case 'end3':case 'end18':c.status='airborne';break
    case 'nether26':a.forEach(function(j){add(x,j,2)});break
    case 'nether27':r.forEach(function(j){if(b[j])add(x,j,c.status==='fire'||api.tagged(b[api.opp(j)],'fire')?4:2)});break
    case 'end14':tutor(x,function(d){return key(d)==='end16'});break
    case 'end16':r.forEach(function(j){if(key(b[j])==='end16')add(x,j,j===i?2:1)});break
    case 'end17':c.status='resistance';add(x,i,pl.hand.length);break
    case 'end20':c.status='sleep';break
    case 'end24':t=r.filter(function(j){return !b[j]})[0];if(t!=null)fromHand(x,t,false);break
    case 'end26':c.status='airborne';t=choose(x,a);if(t!=null)b[t].status='airborne';break
    case 'end27':c.status='airborne';all.forEach(function(j){if(i!==j)api.destroy(x,j)});break
    case 'cave4':tutor(x,function(d){return key(d)==='cave5'});break
    case 'cave5':a.forEach(function(j){if(key(b[j])!=='cave5')add(x,j,1)});break
    case 'cave7':a.forEach(function(j){b[j].status='regeneration'});break
    case 'cave10':api.slots(1-x.side).forEach(function(j){if(b[j])b[j].status='fire'});break
    case 'cave11':case 'cave14':case 'cave19':
      t=choose(x,a);if(t!=null)b[t].status=k==='cave11'?'strength':k==='cave14'?'resistance':'regeneration';break
    case 'cave18':
      t=a.filter(function(j){return key(b[j])==='cave8'||api.tagged(b[j],'equipment')})[0]
      if(t!=null){api.destroy(x,t);if(b[i]===c)add(x,i,4)}break
    case 'cave22':
      r.forEach(function(j){
        if(b[j])return
        // Keep deterministic synthetic copies distinct from both decks and AI dummies.
        x.s.nextCopy=(x.s.nextCopy||1000000)+1
        summon(x,j,api.make(c.id,x.s.nextCopy))
      });break
    case 'cave23':tutor(x,function(d){return api.tagged(d,'equipment')});break
    }
  }
  function observePlay(x,fromHand){
    var b=x.s.board
    api.slots(1-x.side).forEach(function(i){
      if(!live(b[i]))return
      var y=at(x,i)
      if(!trigger(y,'OBSERVE_ENEMY',x.card))return
      switch(key(y.card)){
      case 'cave2':if(tutor(y,function(c){return key(c)==='cave2'}))owner(y).hp--;break
      case 'cave15':if(b[x.self]===x.card)api.damage(y,x.self,1);break
      case 'cave21':add(y,i,1);break
      case 'cave26':if(b[x.self]===x.card)x.card.status='weakness';break
      }
    })
    if(fromHand)others(x).forEach(function(i){
      var y=at(x,i)
      if(trigger(y,'OBSERVE_ALLY',x.card)){api.draw(y,x.side);api.draw(y,1-x.side)}
    })
  }
  function turnMore(x){
    var c=x.card,k=key(c),i=x.self,j=rival(x),b=x.s.board,even=Math.floor(x.s.turn/2)%2===1
    // 0.1.0 writes regeneration/wither into state then restores turnPower.
    // Mixed poison and sleep keep the established V2 rules.
    if(c.status==='fire'){
      if(api.random(x)<.5)c.status=''
      else if(--c.power<=0){api.die(x,i);return}
    }
    if(!trigger(x,'TURN'))return
    switch(k){
    case 'base23':power(x);break
    case 'base32':if(even&&live(b[j]))api.damage(x,j,2);break
    case 'base34':case 'cave25':
      var dest=moveFirst(x,api.adj(i));if(dest!==-1)add(x,dest,2);break
    case 'nether3':monsters(x);break
    case 'cave20':if(even)power(x);else add(x,i,1);break
    case 'cave24':draw(x,c,false);break
    }
  }
  function fight(x,n){
    var c=x.card,b=x.s.board,i=x.self,j=rival(x),k=key(c)
    if(c.status==='airborne'){
      c.status='';x.s.players[1-x.side].hp-=Math.max(0,c.power)
      api.log(x,api.name(c)+' → '+Math.max(0,c.power),'strike',c,Math.max(0,c.power),null,x.side,i)
      return -1
    }
    // Strength and weakness clear, but native updatePower overwrites their delta.
    if(c.status==='strength'||c.status==='weakness')c.status=''
    if(!trigger(x,'FIGHT',b[j]))return n
    switch(k){
    case 'base25':if(x.side===x.s.active&&live(b[j]))b[j].power--;break
    case 'nether7':if(c.status==='fire'){c.power+=2;n+=2}break
    case 'nether8':if(x.side===x.s.active&&taggedAlly(x,'fungal')){c.power++;n++}break
    case 'nether13':if(b[j])b[j].status='wither';break
    case 'nether21':if(taggedAlly(x,'fire')){face(x,Math.max(0,c.power));return -1}break
    case 'end18':c.status='airborne';break
    case 'cave1':energy(x,1);break
    case 'cave3':c.power=0;break
    }
    return n
  }
  function damaged(x,source){
    var b=x.s.board,c=x.card,k=key(c),src=source&&source!==c?api.locate(x.s,source.uid):-1
    if(!trigger(x,'DAMAGED',source))return
    switch(k){
    case 'base21':break // native state-only +1 is overwritten, just like resistance
    case 'nether11':case 'nether18':case 'base32':case 'end8':
      if(src<0)return
      if(k!=='base32')source.status=k==='end8'?'stunned':'fire'
      if(k==='base32'||k==='nether18')api.damage(x,src,1,true)
      break
    case 'nether17':c.power++;break
    case 'end4':if(c.power>0&&src>=0&&api.side(src)!==x.side)
      moveFirst(x,row(x).filter(function(i){return !b[api.opp(i)]}));break
    case 'end5':tutor(x,function(d){return key(d)==='end5'});break
    case 'end23':owner(x).hp-=2;c.power=Math.max(1,c.power);break
    case 'cave1':energy(x,-1);break
    }
  }
  function prevent(x){
    // A replacement removes the old occupant or saves it in place. Its slot
    // must never be recycled again by the outer death settlement.
    var c=x.card,k=key(c),b=x.s.board,pl=owner(x)
    if(!trigger(x,'DEATH',x.source))return false
    switch(k){
    case 'base35':
      api.adj(x.self).forEach(function(i){if(b[i]){c.power+=b[i].power;api.recycle(x,i)}})
      return c.power>0
    case 'nether23':
      var next=take(pl.deck,isNether)
      if(next){api.recycle(x,x.self);summon(x,x.self,next);return true}
      break
    case 'end22':return exchange(x)
    case 'cave6':if(api.random(x)<.5){c.power=1;return true}break
    case 'base4':taggedBuff(x,row(x),'fire',1);break
    case 'nether5':pl.hp+=2;others(x).forEach(function(i){b[i].status='strength'});break
    case 'nether9':if(x.source&&x.source!==c&&api.locate(x.s,x.source.uid)>=0)x.source.status='sleep';break
    case 'nether16':others(x).forEach(function(i){if(b[i].status==='fire'){b[i].status='';add(x,i,2)}});break
    case 'end10':
      var a=others(x);a.forEach(function(i){add(x,i,1)})
      a.forEach(function(i){move(x,i,choose(x,row(x).filter(function(j){return !b[j]})))});break
    case 'end11':monsters(x);break
    case 'end20':aoe(x,2);break
    case 'end27':pl.hp-=4;break
    }
    return false
  }
  function observeDeath(x){
    var b=x.s.board
    for(var i=0;i<6;i++){
      if(!live(b[i])||i===x.self)continue
      var y=at(x,i),k=key(y.card)
      if(k==='end13'&&(y.side!==x.side||owner(y).hand.length>=3))continue
      if(k==='base36'&&!api.tagged(x.card,'fire'))continue
      if(!trigger(y,'OBSERVE_DEATH',x.card))continue
      if(k==='end13'&&api.removeToHand(y,x.self,y.side))return
      if(k==='nether25'){
        x.card.power=1
        if(--y.card.power<=0)api.die(y,i)
        return
      }
      if(k==='base36')row(y).forEach(function(j){if(j===i||api.tagged(b[j],'metal'))add(y,j,2)})
    }
  }
  function priority(s,i){var k=key(s.board[i]),foe=s.board[api.opp(i)];if(k==='base7')return 5
    if(fees[k]!=null)return 1
    if(k==='end7')return (foe&&foe.power===1)||(!foe&&s.players[1-api.side(i)].hp===1)?8:0
    var n=0;s.board.forEach(function(c,j){if(j!==i&&c&&c.power===1)n+=api.side(i)===api.side(j)?-1:1});return n>0?7:0}
  function activate(x){var s=x.s,k=key(x.card)
    if(fees[k]!=null){activateMore(x,k);return}
    once(s,x.self,'ACTIVATED')
    if(k==='base7'){api.slots(x.side).forEach(function(i){if(s.board[i])s.board[i].status='' });return}
    if(k==='end7')toss(x,1)
    if(k==='end12')api.pulse(x,[0,1,2,3,4,5].filter(function(i){return i!==x.self}))
    var i=api.locate(s,x.card.uid);if(i>=0)api.recycle(x,i)
  }
  function play(x){
    if(api.catalog[x.card.id].events){playMore(x);return}
    switch(key(x.card)){
    case 'base28':x.card.power+=x.s.board.filter(live).length;break
    case 'base29':taggedBuff(x,api.slots(x.side),'enchantable',2);break
    case 'base30':api.damage(x,api.opp(x.self),4);break
    case 'base9':
      var lit=[0,1,2,3,4,5].filter(function(i){return api.tagged(x.s.board[i],'fire')})
      x.s.board.forEach(function(c){if(c&&c.status==='fire')c.status=''});api.pulse(x,lit);break
    case 'base12':buffRow(x,1,true);break
    case 'base20':draw(x,x.card,true);break
    case 'nether1':toss(x,2);break
    // Enrok's actual directAttack argument is 1; the native log icon erroneously says 2.
    case 'end1':if(api.random(x)<0.5)toss(x,1);break
    case 'end19':draw(x,x.card,false);break
    case 'end21':
      var row=api.slots(x.side)
      for(var k=0;k<row.length;k++){
        var i=row[k]
        if(i===x.self || !live(x.s.board[i]))continue
        report(x,x.card,'消灭 '+api.name(x.s.board[i]))
        api.destroy(x,i)
        if(x.s.board[x.self]===x.card){x.card.power+=5;report(x,x.card,'力量 +5')}
        break
      }
      break
    }
  }
  function death(x){
    switch(key(x.card)){
    case 'base11':buffRow(x,2,true);break
    case 'base15':buffRow(x,1,false);break
    case 'base22':x.s.players[x.side].hp+=3;report(x,x.card,'己方玩家恢复 3 生命');break
    case 'nether4':case 'end15':bounce(x,x.self,x.card);break
    case 'cave9':face(x,x.s.players[1-x.side].hp<=8?2:1);break
    case 'cave17':
      // CardEffects.dealAoeDamage iterates every OTHER occupied slot, then enemy HP.
      for(var i=0;i<6;i++)if(i!==x.self && live(x.s.board[i]))api.damage(x,i,1)
      face(x,1);break
    }
  }
  function kill(x){
    if(trigger(x,'KILL'))x.card.status='regeneration'
    switch(key(x.card)){
    case 'base29':taggedBuff(x,api.slots(x.side),'enchantable',1);break
    case 'base17':draw(x,x.card,false);break
    case 'nether6':x.s.players[x.side].hp++;report(x,x.card,'己方玩家恢复 1 生命');break
    }
  }
  function turnStart(x){
    var start=x.s.board.slice()
    api.slots(x.side).forEach(function(i){
      var c=x.s.board[i]
      if(!live(c)||start[i]!==c)return
      turnMore(at(x,i))
      if(c!==x.s.board[i])return
      switch(key(c)){
      case 'base30':taggedBuff(x,api.adj(i),'metal',1);break
      case 'base13':
        if(api.adj(i).every(function(j){return live(x.s.board[j])})){
          c.power+=2;report(x,c,'相邻友方槽均有牌，力量 +2')
        }
        break
      case 'base16':bounce(x,i,c);break
      case 'nether2':if(c.power<3){c.power=3;report(x,c,'力量恢复至 3')}break
      case 'end6':draw(x,c,false);break
      }
    })
  }
  return {activate:activate,priority:priority,active:active,play:play,death:death,turnStart:turnStart,kill:kill,
    fight:fight,damaged:damaged,prevent:prevent,observeDeath:observeDeath,observePlay:observePlay}
}

// All IDs refer to the physical promo prints, never to a role or a translated name.
function buildPromosV2(A,enter) {
  var prefix='buddycards:buddycard_'
  function key(c){return c && c.id.slice(0,prefix.length)===prefix?c.id.slice(prefix.length):''}
  function alive(c){return c && c.power>0}
  function wounded(c){return alive(c) && c.power<c.base}
  function opt(v,l){return {value:v,label:l}}
  function ask(x,text,opts,may,seen){
    if(!opts.length)return -1
    if(may)opts=opts.concat([opt(-1,'放弃')])
    return A.pick(x,x.side,text,opts,seen)
  }
  function square(x,i){return opt(i,['左','中','右'][i%3]+' · '+(x.s.board[i]?A.name(x.s.board[i]):'空格'))}
  function slot(x,text,ids,may,seen){return ask(x,text,ids.map(function(i){return square(x,i)}),may,seen)}
  function yes(x,text,seen){return ask(x,text,[opt(1,'发动')],true,seen)===1}
  function note(x,msg,t,other,n){A.log(x,A.name(x.card)+'：'+msg,t||'effect',x.card,n||0,other)}
  function heal(x,i){var c=x.s.board[i],before=c.power;if(A.heal(x,i,2))note(x,'为'+A.name(c)+'恢复 '+(c.power-before)+' 点力量','promoHeal',c,c.power-before)}
  function cheap(c,n){return c && A.baseCost(c)<=n}
  function rework(x){
    var b=x.s.board,p=x.s.players[x.side],top=p.deck.slice(0,3),pairs=[]
    if(!top.length)return
    var seen='库顶（从上到下）：'+top.map(A.name).join('、');A.notice(x,x.side,seen)
    var slots=A.slots(x.side).filter(function(i){return i!==x.self && alive(b[i]) && cheap(b[i],3)})
    var opts=[];top.forEach(function(c,i){if(cheap(c,4))opts.push(opt(i,(i+1)+' · '+A.name(c)))})
    while(pairs.length<2 && opts.length && slots.length){
      var k=ask(x,seen+'；选择下一张登场牌或完成返工',opts,true,top);if(k===-1)break
      var i=slot(x,'替换哪张友军？',slots,false,top)
      pairs.push({c:top[k],slot:i});opts=opts.filter(function(o){return o.value!==k});slots.splice(slots.indexOf(i),1)
    }
    // Reserve all pairs before the first on-play can draw, move or fill a slot.
    pairs.forEach(function(q){p.deck.splice(p.deck.indexOf(q.c),1)})
    pairs.forEach(function(q){var old=b[q.slot];b[q.slot]=null;p.deck.push(A.reset(old));note(x,'将'+A.name(old)+'置于库底','effect',old)})
    pairs.forEach(function(q){
      if(b[q.slot]){p.deck.push(q.c);return}
      enter({s:x.s,side:x.side,self:q.slot,card:q.c,tx:x.tx})
      // Finish this deployment before rewarding it. A mover keeps the bonus;
      // a skipped, exhausted or transferred unit cannot pass it to an occupant.
      var j=A.locate(x.s,q.c.uid)
      if(j>=0 && A.side(j)===x.side && alive(b[j])){
        b[j].power+=2;note(x,A.name(b[j])+' +2','promoBuff',b[j],2)
      }
    })
  }
  function play(x){
    var b=x.s.board,i=x.self,j=A.opp(i),c=x.card,p=x.s.players[x.side],adj=A.adj(i),t,ally
    var hurt=adj.filter(function(k){return wounded(b[k])})
    switch(key(c)){
    case 'holiday1':
      if(alive(b[j]) && yes(x,'一起打盹：使双方陷入睡眠？')){c.status=b[j].status='sleep';note(x,'与'+A.name(b[j])+'一起陷入睡眠','effect',b[j])}break
    case 'holiday2':if(wounded(b[j]))A.damage(x,j,1);break
    case 'holiday3':
      if(alive(b[j]) && p.hand.length<3){t=slot(x,'披床单出逃：收回哪张友军？',hurt,true)
        if(t>=0){ally=b[t];A.removeToHand(x,t,x.side);note(x,'将'+A.name(ally)+'返回手牌','effect',ally)}}break
    case 'holiday5':
      if(x.s.players[1-x.side].hand.length>p.hand.length && A.draw(x,x.side))note(x,'抽一张牌','promoDraw');break
    case 'bpc2':
      t=slot(x,'换班疗养：与哪张友军换位？',hurt,true)
      if(t>=0){b[i]=b[t];b[t]=c;heal(x,i)}break
    case 'bpc3':
      if(yes(x,'床头留灯：睡下，为其他友军疗伤？')){
        c.status='sleep';note(x,'陷入睡眠');A.slots(x.side).forEach(function(k){if(k!==i && wounded(b[k]))heal(x,k)})
      }break
    case 'bpc5':rework(x);break
    case 'bpc6':
      if(!alive(b[j]))break
      t=slot(x,'送风入阵：将敌军推到哪里？',A.adj(j).filter(function(k){return !b[k]}),true)
      if(t>=0){b[t]=b[j];b[j]=null;note(x,'推开'+A.name(b[t]),'effect',b[t])
        var a=A.opp(t);if(alive(b[a]))A.damage({s:x.s,side:x.side,self:a,card:b[a],tx:x.tx},t,1)}
      break
    }
  }
  function death(x){
    var b=x.s.board,adj=A.adj(x.self).filter(function(i){return alive(b[i])}),p=x.s.players[x.side]
    if(!adj.length)return
    if(key(x.card)==='holiday4'){
      var i=slot(x,'留一块炭：强化哪张友军？',adj,false),n=A.tagged(b[i],'fire')?2:1
      b[i].power+=n;note(x,A.name(b[i])+'获得 '+n+' 点力量','promoBuff',b[i],n)
    }else if(key(x.card)==='holiday6' && p.deck.length){
      var c=p.deck[0],msg='杯底留香：库顶是'+A.name(c);A.notice(x,x.side,msg)
      // Pin the chosen card across the ordinary death recycle/shuffle.
      var bottom=yes(x,msg+'，置于库底？',[c]);return {card:c,bottom:bottom}
    }
  }
  function active(s,i){var c=s.board[i];return key(c)==='bpc4' && c.leverTurn!==s.turn && A.side(i)===s.active &&
    A.adj(i).some(function(j){return alive(s.board[j])}) && s.players[s.active].hand.some(function(f){return A.baseCost(f)===1})}
  function activate(x){
    var p=x.s.players[x.side],b=x.s.board,opts=[]
    p.hand.forEach(function(c,h){if(A.baseCost(c)===1)opts.push(opt(h,A.name(c)))})
    var h=ask(x,'换轨手柄：选择置底的 1 费手牌',opts,false)
    var t=slot(x,'与哪张相邻友军换位？',A.adj(x.self).filter(function(j){return alive(b[j])}),false)
    p.deck.push(A.reset(p.hand.splice(h,1)[0]));x.card.leverTurn=x.s.turn;b[x.self]=b[t];b[t]=x.card;note(x,'换轨手柄：与'+A.name(b[x.self])+'换位','effect',b[x.self])
  }
  function observers(s,i){return A.adj(i).filter(function(j){return key(s.board[j])==='bpc1' && alive(s.board[j])}).map(function(j){return s.board[j].uid})}
  function afterKill(x,ids,killer){
    ids.forEach(function(uid){var b=x.s.board,i=A.locate(x.s,uid),k=A.locate(x.s,killer)
      if(i<0||k<0||A.side(i)!==A.side(k)||!alive(b[i])||!alive(b[k])||b[i].scareTurn===x.s.turn||!alive(b[A.opp(i)]))return
      b[i].scareTurn=x.s.turn;A.damage({s:x.s,self:i,side:A.side(i),card:b[i],tx:x.tx},A.opp(i),1)
    })
  }
  return {play:play,death:death,active:active,activate:activate,observers:observers,afterKill:afterKill}
}

// Plain data + deterministic choice replay. A pending transaction is never committed twice.
var BB2 = (function(catalog) {
  function copy(x){return JSON.parse(JSON.stringify(x))}
  function side(i){return i<3?0:1}
  function slots(p){return p?[3,4,5]:[0,1,2]}
  function adj(i){return slots(side(i)).filter(function(j){return Math.abs(i-j)===1})}
  function opp(i){return (i+3)%6}
  function locate(s,id){for(var i=0;i<6;i++)if(s.board[i]&&s.board[i].uid===id)return i;return -1}
  function name(c){return c?catalog[c.id].name:'空槽'}
  function replayFrame(s){return copy({board:s.board,active:s.active,players:s.players.map(function(p){
    return {hp:p.hp,energy:p.energy,hand:p.hand}
  })})}
  function log(ctx,t,type,unit,n,target,owner,src){
    var s=ctx.s,c=unit||ctx.card;s.log.push(String(t));s.logSeq=(s.logSeq||0)+1
    if(!s.events)s.events=[]
    var e={type:type||'effect',card:c?c.id:null,other:target?target.id:null,n:n||0,owner:owner==null?ctx.side:owner,src:src==null?-1:src}
    if(s.replay)e.frame=replayFrame(s)
    s.events.push(e)
    if(s.log.length>90){s.log.shift();s.events.shift()}
  }
  function notice(ctx,p,t){var a=ctx.s.players[p].privateLog;a.push(String(t));if(a.length>12)a.shift()}
  function rnd(s){s.rng=(1664525*s.rng+1013904223)>>>0;return s.rng/4294967296}
  function shuffle(ctx,a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd(ctx.s)*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  // Usage stamps belong to a physical copy and turn, not to its slot/status.
  function reset(c){var d=catalog[c.id];c.cost=d.cost;c.base=d.power;c.power=d.power;c.mature=false;c.status='';delete c.insulated;return c}
  function make(id,uid){if(!Object.prototype.hasOwnProperty.call(catalog,id))throw Error('V2 不支持该牌：'+id);
    return reset({id:id,uid:uid,animal:catalog[id].animal===true})}
  function exhaust(ctx,i){var c=ctx.s.board[i];ctx.s.board[i]=null;return c}
  function draw(ctx,p,bottom){var pl=ctx.s.players[p];if(!pl.deck.length||pl.hand.length>=3)return false;
    pl.hand.push(bottom?pl.deck.pop():pl.deck.shift());return true}
  function removeToHand(ctx,i,p){var c=ctx.s.board[i],h=ctx.s.players[p].hand;if(!c||h.length>=3)return false;
    h.push(reset(exhaust(ctx,i)));return true}
  function heal(ctx,i,n){var c=ctx.s.board[i];if(!c||c.power<=0||c.power>=c.base||n<=0)return false;c.power=Math.min(c.base,c.power+n);return true}
  // All child effects share this transaction cursor, including enemy-controlled choices and nested deaths.
  function child(ctx,i,c){return {s:ctx.s,side:side(i),self:i,card:c,tx:ctx.tx}}
  function pick(ctx,p,prompt,options,seen){
    if(!options.length)throw Error('无合法选项：'+prompt)
    if(options.length===1)return options[0].value
    var tx=ctx.tx
    if(tx.pos<tx.answers.length){
      var v=tx.answers[tx.pos++]
      if(!options.some(function(o){return o.value===v}))throw Error('选择已失效：'+prompt)
      return v
    }
    tx.question={side:p,prompt:String(prompt),options:copy(options)}
    if(seen)tx.question.seen=seen.map(function(c){return c.id})
    throw STOP
  }
  var STOP={}, BASE='buddycards:buddycard_base'
  function die(ctx,i,source){
    var c=ctx.s.board[i]
    if(!c||c.power>0||ctx.tx.dying.indexOf(c.uid)>=0)return
    ctx.tx.dying.push(c.uid)
    var dc=child(ctx,i,c),pinned
    dc.source=source||null
    if(original&&original.prevent(dc)){ctx.tx.dying.pop();return}
    log(dc,name(c)+' 死亡','death',c,0,null,side(i))
    if(c.id.indexOf('create')===0)create.death(dc)
    else if(c.id.indexOf('delightful')===0)farm.death(dc)
    else if(c.id===BASE+'3'||c.id===BASE+'24')ctx.s.players[side(i)].hp+=2
    else if(c.id===BASE+'10')ctx.s.players[side(i)].hp++
    else if(catalog[c.id].promo)pinned=promo.death(dc)
    else if(original)original.death(dc)
    if(original&&ctx.s.board[i]===c)original.observeDeath(dc)
    // Buddy Battles removeCard → returnToDeck pushes and shuffles. Only ordinary
    // deaths recycle; a death replacement (gift / exhaust) already removed this UID.
    var j=locate(ctx.s,c.uid)
    if(j>=0&&c.power<=0){ctx.s.board[j]=null;var deck=ctx.s.players[side(j)].deck;deck.unshift(reset(c));shuffle(ctx,deck)
      if(pinned){var ix=deck.indexOf(pinned.card);if(ix>=0){deck.splice(ix,1);if(pinned.bottom)deck.push(pinned.card);else deck.unshift(pinned.card)}}}
    ctx.tx.dying.pop()
  }
  function damage(ctx,i,n,raw){var c=ctx.s.board[i];if(!c||c.power<=0||n<=0)return false;c.power-=n;log(ctx,desc(ctx.s,i)+' '+name(c)+' 受到 '+n+' 点伤害','damage',ctx.card,n,c,ctx.side)
    if(original&&!raw)original.damaged(child(ctx,i,c),ctx.card)
    if(ctx.s.board[i]===c&&c.power<=0)die(ctx,i,ctx.card);return true}
  function recycle(ctx,i){var c=exhaust(ctx,i);if(c){var deck=ctx.s.players[side(i)].deck;deck.unshift(reset(c));shuffle(ctx,deck)}}
  // Resolve a simultaneous row/pulse before any of its death triggers fire.
  function pulse(ctx,indices){var dead=[];indices.forEach(function(i){var c=ctx.s.board[i];if(c&&c.power>0&&--c.power===0)dead.push(c.uid)});dead.forEach(function(uid){var i=locate(ctx.s,uid);if(i>=0)die(ctx,i)})}
  function negative(s){return ['fire','sleep','weakness','poison','wither','stunned'].indexOf(String(s).toLowerCase())>=0}
  var api={recycle:recycle,pulse:pulse,tagged:function(c,tag){return !!c&&(catalog[c.id].tags||[]).indexOf(tag)>=0},destroy:function(ctx,i){var c=ctx.s.board[i];if(!c||c.power<=0)return false;c.power=0;die(ctx,i);return true},random:function(ctx){return rnd(ctx.s)},maturePower:function(c){return c&&catalog[c.id]?catalog[c.id].maturePower:null},side:side,slots:slots,adj:adj,opp:opp,locate:locate,name:name,draw:draw,damage:damage,heal:heal,
    exhaust:exhaust,removeToHand:removeToHand,reset:reset,shuffle:shuffle,log:log,notice:notice,pick:pick,isNegative:negative}
  api.baseCost=function(c){return catalog[c.id].cost}
  api.catalog=catalog;api.enter=enter;api.child=child;api.die=die;api.make=make
  var promo=buildPromosV2(api,enter),create=buildCreateV2(api),farm=buildFarmV2(api),original=typeof buildOriginalV2==="function"?buildOriginalV2(api):null
  function checkWin(s){var a=s.players[0].hp<=0,b=s.players[1].hp<=0;if(a||b)s.winner=a&&b?-1:a?1:0}
  function turnStart(ctx){var s=ctx.s,p=s.active,pl=s.players[p];pl.driveUsed=false;pl.stoksUsed=false;var drew=draw(ctx,p)
    log(ctx,'第 '+s.turn+' 回合，'+(s.participantNames?s.participantNames[p]:(p===0?'甲方':'乙方'))+(drew?'抽一张牌。':'未能抽牌。'),'draw',null,0,null,p)
    var bank=pl.energy;pl.energy=Math.min(10,bank+Math.min(5,s.turn))
    log(ctx,(s.participantNames?s.participantNames[p]:(p===0?'甲方':'乙方'))+'获得能量：'+(pl.energy-bank),'energy',null,pl.energy-bank,null,p)
    slots(p).forEach(function(i){var c=s.board[i];if(!c)return
      if(c.id===BASE+'1')c.power++
      if(c.status==='poison'&&c.power>1)c.power--
    })
    var sc={s:s,side:p,self:-1,card:null,tx:ctx.tx};if(original)original.turnStart(sc);farm.turnStart(sc)
  }
  function newGame(deck0,deck1,seed,replay,participantNames){
    var s={rng:Number(seed)>>>0,replay:!!replay,active:0,turn:1,board:[null,null,null,null,null,null],players:[],log:[],winner:null,pending:null}
    if(participantNames)s.participantNames=participantNames.slice(0,2)
    var uid=1,ctx={s:s,side:0,tx:{answers:[],pos:0,dying:[]}}
    ;[deck0,deck1].forEach(function(ids,p){
      if(!ids.length||ids.length>128)throw Error('牌库张数不合法')
      var deck=ids.map(function(id){return make(id,uid++)})
      shuffle(ctx,deck);s.players.push({hand:[],deck:deck,startingList:ids.slice().sort(),hp:p===0?20:23,energy:0,privateLog:[],driveUsed:false,stoksUsed:false,reorderUsed:false,feastUsed:false,stewUsed:false})
      draw(ctx,p);draw(ctx,p)
    })
    log(ctx,'双方抽取起手牌。','opening',null,s.players[0].hand.length+s.players[1].hand.length);turnStart(ctx);return s
  }
  function endTurn(ctx){var s=ctx.s,p=s.active;
    // Snapshot combat damage together. No second attack from moving into another lane during settlement.
    var fallen=[],kills=[]
    function awake(c){if(c.status!=='sleep'&&c.status!=='stunned')return true
      if(c.status==='stunned'){c.status='';log(ctx,name(c)+' · STUNNED','effect',c);return false}
      c.status='';log(ctx,name(c)+' 从睡眠中醒来，跳过此次攻击。','effect',c);return false}
    function kill(i){kills.push({uid:s.board[i].uid,watch:promo.observers(s,i)})}
    if(slots(p).some(function(i){return !!s.board[i]}))log(ctx,'开始攻击。','attackStart')
    function fight(i,c,n){
      if(!awake(c))return -1
      return original?original.fight(child(ctx,i,c),n):n
    }
    function mark(c,attacker,i,hit){
      if(c.power>0||locate(s,c.uid)<0)return
      fallen.push({id:c.uid,source:hit>0?attacker:null})
      if(hit>0&&s.board[i]===attacker)kill(i)
    }
    var starters=s.board.slice()
    slots(p).forEach(function(i){var a=s.board[i],j=opp(i),b=s.board[j];if(!a||a!==starters[i]||a.power<=0)return
      var ap=fight(i,a,a.power)
      if(!b){if(ap>=0){s.players[1-p].hp-=ap;log(ctx,desc(s,i)+' '+name(a)+' 直击对手，造成 '+ap+' 点伤害','strike',a,ap,null,p,i)}
        mark(a,null,j,0);return}
      var bp=b.power
      if(ap>=0){b.power-=ap;log(ctx,name(a)+' 攻击 '+name(b)+'：'+ap,'strike',a,ap,b,p,i)
        if(original)original.damaged(child(ctx,j,b),a)}
      var counter=s.board[j]===b?fight(j,b,bp):-1
      if(counter>=0&&s.board[i]===a){a.power-=counter;log(ctx,name(b)+' 反击 '+name(a)+'：'+counter,'strike',b,counter,a,1-p,j)
        if(original)original.damaged(child(ctx,i,a),b)}
      mark(b,a,i,ap);mark(a,b,j,counter)
    })
    fallen.forEach(function(f){var i=locate(s,f.id);if(i>=0)die(ctx,i,f.source)})
    kills.forEach(function(k){var i=locate(s,k.uid);if(i>=0){if(s.board[i].id===BASE+'5')s.board[i].power++;else if(original&&s.board[i].id.indexOf(':')>=0)original.kill(child(ctx,i,s.board[i]))
      promo.afterKill(ctx,k.watch,k.uid)}})
    checkWin(s);if(s.winner!==null)return
    if(s.players.every(function(pl){return !pl.hand.length&&!pl.deck.length})&&!s.board.some(Boolean)){s.winner=-1;log(ctx,'双方都没有剩余手牌、牌库或场上单位：平局');return}
    if(s.turn>=160){s.winner=-1;log(ctx,'回合上限：平局');return}
    s.turn++;s.active=1-p;turnStart(ctx);delete s.nativeEvents
  }
  function desc(s,i){return (s.participantNames?s.participantNames[side(i)]+' · ':(i<3?'甲':'乙'))+['左','中','右'][i%3]}
  function legal(s){
    if(s.winner!==null||s.pending)return []
    var p=s.active,pl=s.players[p],out=[],home=slots(p)
    pl.hand.forEach(function(c,h){if(c.cost>pl.energy)return
      home.forEach(function(i){var occupied=s.board[i]
        if(!occupied||farm.canReplace(s,p,c,i))out.push({type:occupied?'replace':'play',slot:i,hand:h,label:name(c)+' → '+desc(s,i)+(occupied?'（替换 '+name(occupied)+'）':'')})
      })
    })
    home.forEach(function(i){if(promo.active(s,i)||original&&original.active(s,i))out.push({type:'activateNative',slot:i,label:'发动 '+name(s.board[i])})})
    home.forEach(function(i){var e=s.board[i];if(!e||!create.isEngine(e))return
      var allowance=create.driveSlot(pl,e,'drive')
      if(!allowance)return
      var reorder=!pl.driveUsed&&create.canReorder(s,p,i)
      var inputs=[];pl.hand.forEach(function(c,h){if(c.cost===1)inputs.push(h)})
      if(create.canSelfPower(e))inputs.push(-1)
      inputs.forEach(function(h){var fuel=h<0?'本机 1 力量':name(pl.hand[h])+'置底'
        out.push({type:'drive',slot:i,input:h,label:desc(s,i)+' '+name(e)+(allowance==='stoksUsed'?' 额外开机 · ':' 开机 · ')+fuel})
        if(reorder)out.push({type:'reorder',slot:i,input:h,label:'停线重排 · '+desc(s,i)+' · '+fuel})
      })
    })
    out.push({type:'end',label:'结束出牌并交战'});return out
  }
  function preview(s,a){if(a.type==='reorder')return '停线重排：双方整手洗回、抽回实际洗入数。本次不驱动。'
    if(a.type!=='drive')return ''
    var list=create.previewDrive(s,s.active,a.slot),links=[]
    list.forEach(function(i){var c=s.board[i];if(!create.isEngine(c)&&!create.isTransmission(c))return
      adj(i).concat([opp(i)]).forEach(function(j){
        if(list.indexOf(j)===-1)return
        var k=desc(s,Math.min(i,j))+'↔'+desc(s,Math.max(i,j))
        if(links.indexOf(k)<0)links.push(k)
      })
    })
    return '线路：'+(links.join('、')||'独立引擎')+'；结算顺序：'+list.map(function(i){var c=s.board[i]
      return desc(s,i)+' '+name(c)+(create.isMachine(c)?'〔受驱〕':c.id==='create35'?'〔校准〕':'')
    }).join(' → ')
  }
  function execute(ctx,a){var s=ctx.s,pl=s.players[ctx.side];if(a.type==='end')endTurn(ctx)
    else if(a.type==='activateNative'){ctx.self=a.slot;ctx.card=s.board[a.slot];if(promo.active(s,a.slot))promo.activate(ctx);else original.activate(ctx)}
    else if(a.type==='drive'||a.type==='reorder'){
      ctx.self=a.slot;ctx.card=s.board[a.slot]
      if(create.startDrive(ctx,a.slot,a.input,a.type)===false)throw Error('开机条件不满足')
    }else{
      var c=pl.hand.splice(a.hand,1)[0];pl.energy-=c.cost;ctx.self=a.slot;ctx.card=c
      if(a.type==='replace'){log(ctx,desc(s,a.slot)+' 打出 '+name(c),'play',c,c.cost);farm.replace(ctx,a.slot)}
      else enter(ctx,true)
      if(original&&a.type==='replace')original.observePlay(ctx,true)
    }
    checkWin(s)
  }
  function enter(ctx,fromHand){var c=ctx.card,s=ctx.s,i=ctx.self;s.board[i]=c
        log(ctx,desc(s,i)+' 打出 '+name(c),'play',c,c.cost)
        if(c.id.indexOf('create')===0)create.play(ctx)
        else if(c.id.indexOf('delightful')===0)farm.play(ctx)
        else if(catalog[c.id].promo)promo.play(ctx)
        else if(c.id==='buddycards:buddycard_cave12'&&s.board[opp(i)])s.board[opp(i)].status='poison'
        else if(c.id===BASE+'8')s.players[1-ctx.side].hp-=(s.players[1-ctx.side].hp<=10?2:1)
        else if(c.id===BASE+'2'){if(s.board[opp(i)])damage(ctx,opp(i),1);else s.players[1-ctx.side].hp--}
        else if(original)original.play(ctx)
        if(original)original.observePlay(ctx,fromHand)
  }
  function apply(base,a,answers){
    var s=copy(base),tx={answers:answers,pos:0,question:null,dying:[]}
    try{execute({s:s,side:s.active,self:-1,card:null,tx:tx},a)}
    catch(err){if(err!==STOP)throw err;s.pending=tx.question;s._tx={base:base,action:a,answers:answers}}
    return s
  }
  function act(s,a){
    var key=function(x){return [x.type,x.slot,x.hand,x.input].join(':')}
    var list=legal(s),i;for(i=0;i<list.length;i++)if(key(list[i])===key(a))return apply(s,list[i],[])
    throw Error('非法行动或不在出牌阶段')
  }
  function choose(s,p,v){if(!s.pending||s.pending.side!==p||!s.pending.options.some(function(o){return o.value===v}))throw Error('无权或无效选择')
    return apply(s._tx.base,s._tx.action,s._tx.answers.concat([v]))
  }
  function greedy(s){
    if(s.pending){var opts=s.pending.options;
      // Prefer an actual use over passing; sample alternatives deterministically without reading hidden hands.
      var useful=opts.filter(function(o){return o.value!==-1&&o.value!==false})
      var choices=useful.length?useful:opts
      return {choice:choices[(s.turn+s._tx.answers.length)%choices.length].value}
    }
    var moves=legal(s),best=moves[moves.length-1],high=0
    moves.forEach(function(a){
      var score=0,i=a.slot,c=s.players[s.active].hand[a.hand],other=s.board[opp(i)]
      if(a.type==='play'||a.type==='replace'){
        score=5+c.power+(other&&other.power<=c.power?1.5:0)+(i%3===1?0.2:0)
        var d=catalog[c.id], attack=c.power,defender=other?other.power:0
        // Prefer profitable exchanges, keep fragile seedlings alive, use open lanes for pressure.
        if(other){
          if(attack<defender)score-=2
          if(attack>=defender)score+=Math.min(2,defender)*0.8
        }else score+=Math.min(attack,3)*0.38
        if(d.maturePower!==null&&d.maturePower!==undefined)score+=other&&defender>=attack?-1.4:1.6
        if(a.type==='replace'){
          var mat=s.board[i]
          score-=Math.max(0,mat.power-1)
          if(c.id==='delightful12'&&mat.power===1&&other)score+=2
          if(c.id==='delightful16'&&s.players[s.active].hand.length<3)score+=1.7
        }
        if(c.id==='create5'||c.id==='create22'||c.id==='create34')score+=1
      }else if(a.type==='activateNative'){score=promo.active(s,i)?1:original.priority(s,i)}else if(a.type==='drive'){
        var r=create.previewDrive(s,s.active,i)
        var mine=0,theirs=0;r.forEach(function(j){if(create.isMachine(s.board[j])){if(side(j)===s.active)mine++;else theirs++}})
        score=mine?4+mine-2*theirs:0
      }else if(a.type==='reorder')score=s.players[s.active].hand.length>=2&&s.players[s.active].energy===0?0.8:0
      if(score>high){high=score;best=a}
    })
    return best
  }
  function ai(s){
    if(s.winner!==null)return s
    var a=greedy(s)
    return s.pending?choose(s,s.pending.side,a.choice):act(s,a)
  }
  return {catalog:catalog,name:name,legal:legal,preview:preview,act:act,choose:choose,ai:ai,greedy:greedy,newGame:newGame}
})(BB2_CARDS);

// Same deterministic policy in Rhino NPCs and offline self-play. A counterfactual
// starts from an observation, never a copy of the live hidden state or replay frames.
;(function(E){
  var catalog=E.catalog,base='buddycards:buddycard_base',pool=[base+'3',base+'8','create1',base+'5','create16',base+'24']
  function shallow(o){var v={};Object.keys(o).forEach(function(k){v[k]=o[k]});return v}
  function observation(s,p,seen,played){
    var uid=-1 // negative IDs mark hypothetical cards, not physical draw order
    function dummy(id){var d=catalog[id];return {id:id,uid:uid--,power:d.power,base:d.power,cost:d.cost,status:'',mature:false,animal:!!d.animal}}
    // Own submitted list is known, current order is not. Remove visible own
    // copies and announced top cards; ignore the opponent's submitted list.
    var pl=s.players[p],bag=(pl.startingList||[]).slice()
    function subtract(id){var i=bag.indexOf(id);if(i>=0)bag.splice(i,1)}
    pl.hand.forEach(function(c){subtract(c.id)})
    s.board.slice(p*3,p*3+3).forEach(function(c){if(c)subtract(c.id)})
    ;(seen||[]).forEach(subtract)
    var r=11491+s.turn*197
    function hidden(n,offset,top,own){
      var a=[];for(var i=0;i<n;i++){
        r=(1664525*r+1013904223)>>>0
        var id=top&&top[i]
        if(!id)id=own&&bag.length?bag.splice(r%bag.length,1)[0]:pool[(s.turn+i+offset)%pool.length]
        a.push(dummy(id))
      }return a
    }
    var players=s.players.map(function(pl,q){
      var hand=q===p?pl.hand.map(shallow):hidden(pl.hand.length,2)
      if(played&&q!==p)hand[played.hand]=dummy(played.id)
      return {hp:pl.hp,energy:pl.energy,hand:hand,deck:hidden(pl.deck.length,3*q,q===p?seen:null,q===p),
        privateLog:[],driveUsed:pl.driveUsed,stoksUsed:pl.stoksUsed,reorderUsed:pl.reorderUsed,feastUsed:pl.feastUsed,stewUsed:pl.stewUsed}
    })
    return {active:s.active,turn:s.turn,rng:(17623+s.turn*877)>>>0,board:s.board.map(function(c){return c&&shallow(c)}),
      players:players,winner:s.winner,log:[],events:[],logSeq:0,pending:null,replay:false,
      nativeEvents:shallow(s.nativeEvents||{}),nextCopy:s.nextCopy}
  }
  // Estimate the imminent simultaneous exchange and the next unblocked reply.
  // Death/growth are not guaranteed future face damage: price them separately.
  function value(s,p){
    if(s.winner!==null)return s.winner===-1?0:s.winner===p?10000:-10000
    var active=s.active,pts=[0,0],direct=[0,0],threat=[0,0]
    for(var j=0;j<3;j++){
      var a=s.board[active*3+j],b=s.board[(1-active)*3+j]
      var ap=a?Math.max(a.power,0):0,bp=b?Math.max(b.power,0):0
      var hit=a&&a.status!=='sleep'?ap:0,counter=b&&b.status!=='sleep'?bp:0
      if(!b)direct[active]+=hit
      for(var q=0;q<2;q++){
        var own=q===active,c=own?a:b,enemy=own?b:a
        if(!c||c.power<=0)continue
        var left=Math.max(0,c.power-(own?counter:hit)),d=catalog[c.id]
        pts[q]+=.20*c.power
        if(left){
          pts[q]+=1.0+1.30*left
          if(d.maturePower&&!c.mature)pts[q]+=.95*Math.max(0,d.maturePower-c.base)
          if(c.id===base+'1'||c.id===base+'13')pts[q]+=.9
          if(j===1)pts[q]+=.06
          if(!own&&(!a||ap<=counter)&&(!enemy?c.status!=='sleep':true))threat[q]+=left
        }else if(c.id===base+'3'||c.id===base+'24')pts[q]+=1.7
      }
    }
    var h=[s.players[0].hp-direct[1],s.players[1].hp-direct[0]]
    // This is a forecast, not a terminal state: death abilities can still intervene.
    for(var k=0;k<2;k++){
      var pl=s.players[k];pts[k]+=h[k]*1.15+Math.min(0,h[k]-6)*.55
      if(h[k]<=0)pts[k]-=800
      if(h[k]<=threat[1-k]&&h[k]>0)pts[k]-=45
      pts[k]+=.38*pl.hand.length+.16*Math.min(8,pl.energy)+.50*threat[k]
      if(k===p){
        pl.hand.forEach(function(c){
          pts[k]+=.15*Math.min(5,c.power)
          // Banking is valuable when it actually enables a card next own turn.
          if(c.cost>5 && pl.energy+Math.min(5,s.turn+2)>=c.cost)pts[k]+=.7
        })
      }
    }
    return pts[p]-pts[1-p]
  }
  function fallback(opts){for(var i=0;i<opts.length;i++)if(opts[i].value===-1)return -1;return opts[0].value}
  // Each option is controlled by its actual owner (even during the other turn).
  function settle(s,p,budget,depth){
    if(!s.pending)return s
    var t=s.pending,opts=t.options,best=null,hi=-Infinity,sign=t.side===p?1:-1
    if(depth>=5||budget.n<opts.length){
      return settle(E.choose(s,t.side,fallback(opts)),p,budget,depth+1)
    }
    budget.n-=opts.length
    for(var i=0;i<opts.length;i++){
      var branch=settle(E.choose(s,t.side,opts[i].value),p,{n:Math.floor(budget.n/opts.length)},depth+1)
      var v=sign*value(branch,p)
      if(v>hi||(v===hi&&opts[i].value===-1)){best=branch;hi=v}
    }
    return best
  }
  function pendingChoice(s,search){
    var t=s.pending,p=t.side,tx=s._tx,a=tx.action,baseState=tx.base,played=null
    // If someone else's deployment opened our dialog, that physical card is
    // public. Do not read any other hand slot, even for opponent-owned choices.
    if(p!==baseState.active&&(a.type==='play'||a.type==='replace')){
      var event=s.events.slice(-(s.logSeq-baseState.logSeq)).filter(function(v){return v.type==='play'})[0]
      if(!event)return fallback(t.options)
      played={id:event.card,hand:a.hand}
    }
    var m=observation(baseState,p,t.seen,played)
    // Hidden shuffle/death chains can yield a different question in the model.
    // Never recover by opening the real deck or using real RNG.
    var legal=E.legal(m).filter(function(b){return same(a,b)})
    if(!legal.length)return fallback(t.options)
    var z=E.act(m,legal[0])
    for(var i=0;i<tx.answers.length;i++){
      if(!z.pending)return fallback(t.options)
      var v=z.pending.side===p?tx.answers[i]:fallback(z.pending.options)
      if(!z.pending.options.some(function(o){return o.value===v}))return fallback(t.options)
      z=E.choose(z,z.pending.side,v)
    }
    if(!z.pending||p!==z.pending.side||z.pending.prompt!==t.prompt)return fallback(t.options)
    if(search&&!(t.seen&&t.seen.length===1&&a.type==='end')){
      var plan=search(z,p)
      if(t.options.some(function(o){return o.value===plan.choice}))return plan.choice
    }
    var best=fallback(t.options),hi=-Infinity
    t.options.forEach(function(o){if(!z.pending.options.some(function(k){return k.value===o.value}))return
      var branch=settle(E.choose(z,p,o.value),p,{n:20},0),v=value(branch,p)
      // Scry: the single announced top card is ours to inspect, not the next one.
      if(t.seen&&t.seen.length===1&&z.pending.seen&&a.type==='end'&&o.value===1){
        var d=catalog[t.seen[0]];v+=d.cost>Math.min(10,s.players[p].energy+Math.min(5,s.turn+1)) ? .5 : -.25
      }
      if(v>hi||(v===hi&&o.value===-1)){hi=v;best=o.value}
    })
    return best
  }
  function same(a,b){return a.type===b.type&&a.hand===b.hand&&a.slot===b.slot&&a.input===b.input}
  function candidates(s,p,second){
    var arr=[{a:{type:'end'},v:value(s,p),s:s}],moves=E.legal(s)
    moves.forEach(function(a){
      if(a.type==='end')return
      var ix=a.hand!=null?a.hand:a.input,h=ix!=null&&ix>=0?s.players[p].hand[ix]:null
      if(h&&h.uid<0)return // don't plan a continuation using an unknown draw
      var z=settle(E.act(s,a),p,{n:second?8:18},0)
      arr.push({a:a,s:z,v:value(z,p)})
    })
    arr.sort(function(a,b){return b.v-a.v})
    return arr
  }
  function decide(s){
    if(s.pending)return {choice:pendingChoice(s)}
    var legal=E.legal(s);if(legal.length<=1)return legal[0]
    var p=s.active,root=candidates(observation(s,p),p,false),best=root[0],hi=best.v,families={},beam=[],extras=[]
    for(var i=0;i<root.length;i++){
      var k=root[i];if(k.a.type==='end'||k.s.winner!==null)continue
      var family=k.a.type+':'+(k.a.hand!=null?k.a.hand:k.a.slot)
      if(!families[family]){families[family]=true;beam.push(k)}else extras.push(k)
    }
    // Equivalent lanes of the strongest card must not evict the entire setup line.
    beam=beam.concat(extras).slice(0,3)
    for(var j=0;j<beam.length;j++){
      var k=beam[j],next=candidates(k.s,p,true)[0].v,v=k.v+.90*(next-k.v)
      if(v>hi+.00001){best=k;hi=v}
    }
    return best.a
  }
  // A plan ends at a committed combat (or an earlier win), not at a large
  // board just before retaliation. Simulations never use the live transaction.
  function plan(root,p){
    var start=root.turn,remaining=112
    function rank(z){
      if(z.winner!==null)return value(z,p)
      // The opposing draw and start-of-turn abilities have resolved. Reprice
      // pressure, lethal exposure, next-turn resources and surviving engines.
      var v=value(z,p),pl=z.players[p],energy=Math.min(10,pl.energy+Math.min(5,z.turn+1))
      for(var i=p*3;i<p*3+3;i++){
        var c=z.board[i];if(!c)continue
        if(c.id==='create5'||c.id==='create22'||c.id==='create34'){
          if(pl.hand.some(function(h){return h.uid>=0&&h.cost===1}))v+=.35
        }
        if(c.cost<=3&&pl.hand.some(function(h){return h.id==='buddycards:buddycard_bpc5'&&h.uid>=0&&energy>=h.cost}))v+=.45
      }
      // Distinguish a forced public loss from a risky open lane. Near lethal,
      // resolve the opponent's pass (including death triggers), then stress
      // test an affordable body in an open lane. No real opponent cards here.
      if(pl.hp<=9&&z.active!==p){
        var foe=z.players[1-p],open=-1
        for(var j=0;j<3;j++)if(!z.board[3*p+j]&&!z.board[3*(1-p)+j]){open=j;break}
        var pass=E.act(z,{type:'end'})
        if(!pass.pending&&pass.winner===1-p)return v-250
        if(open>=0&&foe.hand.length){
          var h=-1
          for(var a=0;a<foe.hand.length;a++){
            var card=foe.hand[a]
            if(card.cost<=foe.energy&&(h<0||card.power>foe.hand[h].power))h=a
          }
          if(h>=0){
            var reply=E.act(z,{type:'play',slot:open+3*(1-p),hand:h})
            if(!reply.pending&&reply.winner===null){reply=E.act(reply,{type:'end'})}
            if(!reply.pending&&reply.winner===1-p)v-=5
          }
        }
      }
      return v
    }
    function solve(s,depth,quota){
      var pick=null,hi=-Infinity,low=remaining-quota
      if(s.pending){
        var t=s.pending,sign=t.side===p?1:-1
        if(quota<t.options.length)return {v:value(s,p),choice:fallback(t.options)}
        for(var i=0;i<t.options.length;i++){
          var o=t.options[i],left=t.options.length-i,share=Math.floor((remaining-low)/left)
          remaining--
          var child=E.choose(s,t.side,o.value)
          var v=solve(child,depth,share-1).v
          if(v*sign>hi||(v*sign===hi&&o.value===-1)){hi=v*sign;pick=o.value}
        }
        return {choice:pick,v:hi*sign}
      }
      if(s.winner!==null||s.turn!==start||s.active!==p)return {v:s.winner===p?10001:rank(s)}
      if(quota<1)return {v:value(s,p)}
      remaining--
      var end=E.act(s,{type:'end'})
      hi=end.pending?solve(end,0,Math.min(12,remaining-low)).v:rank(end)
      pick={type:'end'}
      if(hi>=10000||!depth||remaining<=low)return {v:hi,a:pick}
      var moves=E.legal(s),opts=[]
      for(var j=0;j<moves.length;j++){
        var a=moves[j],h=s.players[p].hand[a.hand!=null?a.hand:a.input]
        if(a.type==='end'||h&&h.uid<0)continue
        // A synthetic draw is not a known card. Replan on actual draws.
        opts.push(a)
      }
      // Split effort across all viable lanes, not just the highest printed power.
      // Re-evaluate the chosen line after each real action or revealed choice.
      for(var k=0;k<opts.length&&remaining-low>=2;k++){
        var m=opts[k],n=Math.max(2,Math.floor((remaining-low)/(opts.length-k)))
        remaining--
        var z=E.act(s,m)
        var score=solve(z,depth-1,n-1).v
        if(score>hi+.00001){hi=score;pick=m}
        if(hi>=10000)break
      }
      return {a:pick,v:hi}
    }
    return solve(root,3,remaining)
  }
  function tactical(s){
    if(s.pending)return {choice:pendingChoice(s,plan)}
    var moves=E.legal(s)
    if(moves.length<=1)return moves[0]
    return plan(observation(s,s.active),s.active).a
  }
  function step(s,choose){if(s.winner!==null)return s;var a=choose(s);return s.pending?E.choose(s,s.pending.side,a.choice):E.act(s,a)}
  // 1: printed stats and obvious trades. 2: resolve one action and its choices.
  // 3 (also the ungraded simulation default): search through combat.
  function immediate(s){
    if(s.pending)return {choice:pendingChoice(s)}
    var moves=E.legal(s)
    if(moves.length<=1)return moves[0]
    return candidates(observation(s,s.active),s.active,false)[0].a
  }
  function policy(level){return level===1?E.greedy:level===2?immediate:tactical}
  E.legacyAi=E.ai
  E.decision=function(s,level){return policy(level)(s)}
  E.twoPlyAi=function(s){return step(s,decide)}
  E.ai=function(s,level){return step(s,policy(level))}
})(BB2);

// Shared by the inventory tooltip and server-side virtual item stacks. Never call
// getString() here: the viewer, not the server, supplies the language at render time.
function bb2FaceLines(d,c) {
  var Component=Java.loadClass('net.minecraft.network.chat.Component')
  var icon='item.buddycards.buddycard.'
  var stats=Component.literal(String(c.cost)).append(Component.translatable(icon+'cost'))
    .append(Component.translatable(icon+'number_separator')).append(String(c.power)).append(Component.translatable(icon+'power'))
  if(c.mature)stats.append(' · ').append(Component.translatable('battles.ability.buddycards.ccbsmp_v2_mature'))
  else if(d.maturePower!=null)stats.append(' → '+d.maturePower).append(Component.translatable(icon+'power'))
  var rows=[stats]
  ;(d.faceKeys||['battles.ability.buddycards.ccbsmp_v2_plain']).forEach(function(key){
    rows.push(Component.translatable(key).withColor(0xaaaaaa),Component.translatable(key+'.desc').withColor(0x555555))
  })
  return rows
}

// Keep true native vanilla cards playable without flattening unported native abilities.
// Run after registry bootstrap and data pack tags. All in-memory decks remain rules snapshots.
function bb2RefreshCatalog(){
  var prefix='com.aelux.buddybattles.engine.'
  var R=Java.loadClass(prefix+'CardBattleStatsRegistry'),tags=Java.loadClass(prefix+'CardTags')
  var iter=R.getAllRegisteredItems().iterator(),count=0
  while(iter.hasNext()){
    var item=iter.next(),st=Item.of(item),id=String(st.id)
    if(/^createbuddycards:buddycard_create\d+$|^delightfulbuddycards:buddycard_delightful\d+$/.test(id)||BB2.catalog[id])continue
    var stats=R['get(net.minecraft.world.item.ItemStack)'](st).orElse(null)
    if(!stats||!stats.abilities().isEmpty()||stats.power()<1)continue
    BB2.catalog[id]={name:String(st.getHoverName().getString()),cost:stats.cost(),power:stats.power(),maturePower:null,
      animal:st['is(net.minecraft.tags.TagKey)'](tags.ANIMAL),tags:st['is(net.minecraft.tags.TagKey)'](tags.FIRE)?['fire']:[],rarity:'原生联动',text:'无特殊能力；可按基础费用、标签与当前状态参与联动。'}
    count++
  }
  Object.keys(BB2.catalog).forEach(function(id){var m=/^(create|delightful)\d+$/.exec(id)
    var st=Item.of(m?m[1]+'buddycards:buddycard_'+id:id),d=BB2.catalog[id]
    d.animal=st['is(net.minecraft.tags.TagKey)'](tags.ANIMAL)
    ;[['fire',tags.FIRE],['monster',tags.MONSTER],['animal',tags.ANIMAL],['redstone',tags.REDSTONE],
      ['food',tags.FOOD],['fungal',tags.FUNGAL],['enchantable',tags.ENCHANTABLE],['metal',tags.METAL],['equipment',tags.EQUIPMENT]].forEach(function(k){
      var list=d.tags||(d.tags=[]),ix=list.indexOf(k[0]),has=st['is(net.minecraft.tags.TagKey)'](k[1])
      // V2-only tags survive registry refresh without changing native cards or item tags.
      if(d.v2Tags && d.v2Tags.indexOf(k[0])>=0)has=true
      if(has&&ix<0)list.push(k[0]);else if(!has&&ix>=0)list.splice(ix,1)
    })
  })
  console.info('[BB2] 已接入 '+count+' 张额外的原生白板牌')
}

// Server scripts cannot write global. Keep just the native lookup keys while a
// match is live, including headless proxy matches with no connected player.
function bb2SessionIndex(server){
  var root=server.persistentData,key='ccbsmp_bb2_active'
  var manager=Java.loadClass('com.aelux.buddybattles.session.BattleSessionManager').INSTANCE
  function interrupt(id,expected){
    var s=manager.get(id).orElse(null)
    if(s && s.ccbsmpOwnsRules && !s.isEnded() && (!expected || String(s.sessionId)===expected))s.interrupt()
  }
  return {
    track:function(s){
      var tag=root.getCompound(key)
      tag.putUUID(String(s.sessionId),s.p1.getParticipantId())
      root.put(key,tag)
    },
    forget:function(s){
      var tag=root.getCompound(key)
      tag.remove(String(s.sessionId))
      if(tag.isEmpty())root.remove(key)
    },
    retire:function(reload){
      if(reload){
        // The old stop hook can mutate the original tag during interrupt().
        var saved=root.getCompound(key).copy(),keys=saved.getAllKeys().iterator()
        while(keys.hasNext()){
          var k=String(keys.next())
          if(saved.hasUUID(k))interrupt(saved.getUUID(k),k)
        }
        // First upgrade from a script with no session index.
        var players=server.getPlayerList().getPlayers().iterator()
        while(players.hasNext())interrupt(players.next().profile.getId(),null)
      }
      root.remove(key)
    }
  }
}

// Server-only adapter for the registered Buddy Battles BattleMenu/BattleScreen protocol.
// The only transport substitutions are for FakePlayer testing. No real inventory stack
// enters the snapshot, and no opponent hand identity, deck or private log is serialized.

var bb2NativeSend=function(p,payload){
  Java.loadClass('net.neoforged.neoforge.network.PacketDistributor').sendToPlayer(p,payload)
}
var bb2NativePayload,bb2NativeTable,bb2NativeRelease,bb2NativeOwns,bb2NativeAdopt
;(function(){
  var base='com.aelux.buddybattles.',NativeMenu=Java.loadClass(base+'menu.BattleMenu')

  var Manager=Java.loadClass(base+'session.BattleSessionManager'),Packet=Java.loadClass(base+'network.BattleSyncPayload')
  var View=Java.loadClass(base+'engine.BoardSnapshot$PlayerView'),Status=Java.loadClass(base+'engine.BattleStatusEffect')
  var Icons=Java.loadClass(base+'engine.log.TextureBattleIcon'),Collections=Java.loadClass('java.util.Collections')
  var Stack=Java.loadClass('net.minecraft.world.item.ItemStack'),List=Java.loadClass('java.util.ArrayList')
  var Ints=Java.loadClass('java.util.stream.IntStream'),Tag=Java.loadClass('net.minecraft.nbt.CompoundTag')
  var Components=Java.loadClass('net.minecraft.core.component.DataComponents'),Custom=Java.loadClass('net.minecraft.world.item.component.CustomData')
  var viewers={}
  function display(c,compact){
    if(!c)return Stack.EMPTY
    var series=/^(create|delightful)\d+$/.exec(c.id),id=series?series[1]+'buddycards:buddycard_'+c.id:c.id
    var st=Item.of(id);if(compact)return st
    var d=BB2.catalog[c.id],tag=new Tag()
    tag.putInt('ccbsmp_v2_cost',c.cost);st.set(Components.CUSTOM_DATA,Custom.of(tag))
    // Use the real Buddycard item/art; keep the physical collection completely separate.
    if(d){var rows=bb2FaceLines(d,c)
      if(c.insulated){var C=Java.loadClass('net.minecraft.network.chat.Component'),k='battles.ability.buddycards.ccbsmp_v2_create18'
        rows.push(C.translatable(k).withColor(0xaaaaaa),C.translatable(k+'.desc').withColor(0x555555))}
      st=st.withLore(rows)}
    return st
  }
  function frame(s,seat,compact){
    var mine=s.players[seat],other=s.players[1-seat],board=[],power=[],status=[],hand=[]
    var i
    for(i=0;i<6;i++){
      var c=s.board[i];board.push(display(c,compact));power.push(c?c.power:0)
      status.push(c&&c.status?Status.valueOf(String(c.status).toUpperCase()).ordinal():Status.EMPTY.ordinal())
    }
    for(i=0;i<3;i++)hand.push(display(mine.hand[i],compact))
    var snap=new View(s.players[0].hp,s.players[1].hp,s.players[0].energy,s.players[1].energy,board,power,status,hand,other.hand.length,s.active===0)
    return snap
  }
  var CardIcon=Java.loadClass(base+'engine.log.BuddycardBattleIcon'),art={}
  function picture(id){if(!art[id]){var m=/^(create|delightful)\d+$/.exec(id)
    art[id]=CardIcon.create(Item.of(m?m[1]+'buddycards:buddycard_'+id:id))}return art[id]}
  function symbols(e,seat){
    var a=new List(),sp=e.owner===seat?Icons.playerSpacerIcon:Icons.opponentSpacerIcon
    if(e.card)a.add(picture(e.card))
    switch(e.type){
      case 'opening':for(var i=0;i<e.n;i++)a.add(Icons.drawIcon);break
      case 'draw':a.add(sp);a.add(Icons.drawIcon);a.add(sp);break
      case 'energy':a.add(Icons.energyIcon(e.n));break
      case 'promoDraw':a.add(Icons.drawIcon);break
      case 'meshBoost':case 'switchBoost':case 'driveBoost':case 'promoBuff':a.add(Icons.addIcon(e.n));break
      case 'promoHeal':a.add(Icons.healIcon(e.n));break
      case 'play':a.add(Icons.playIcon);break
      case 'shellFit':case 'shellBlock':a.add(Icons.dividerIcon);break
      case 'attackStart':a.add(Icons.invisibleSpacerIcon);a.add(Icons.startAttackIcon);a.add(Icons.invisibleSpacerIcon);break
      case 'strike':case 'damage':a.add(Icons.damageIcon(e.n));break
      case 'death':a.add(Icons.deathIcon);break
      case 'win':a.add(Icons.winIcon);break
      case 'wait':a.add(Icons.questionIcon);break
      default:a.add(Icons.powerIcon);break
    }
    if(e.other)a.add(picture(e.other));return a
  }
  // Buddy Battles draws icons in the panel and reads recentLog[row] on hover.
  // Keep text and icons at their original absolute indices when old replay snapshots expire.
  bb2NativePayload=function(s,seat,history){
    if(seat!==0 && seat!==1)throw Error('V2：无效座位')
    var v=frame(s,seat),h=v.myHand(),b=v.board(),hist=history||[],seen=hist.seen||0,total=s.logSeq||0
    var key=JSON.stringify([s.turn,s.active,s.players.map(function(p){return [p.hp,p.energy,p.hand.length]}),s.board,s.players[seat].hand,s.pending?s.pending.prompt:null,s.winner,total])
    function row(text,e,state){var ix=e.type==='strike'&&e.src>=0&&e.src<6?e.src:-1
      hist.push({v:state===s?v:frame(state,seat),compact:frame(state,seat,true),src:ix,animation:ix===-1?'':'attack',icons:symbols(e,seat),text:String(text)})}
    var first=Math.max(seen,total-s.log.length),i
    for(i=first;i<total;i++){
      var pos=i-total+s.log.length,e=s.events[pos];row(s.log[pos],e,i===total-1?s:e.frame||s)
    }
    if(s.winner!=null && !hist.finished){
      row(s.winner===-1?'平局':(s.winner===seat?'胜利':'落败'),{type:'win',owner:s.winner},s);hist.finished=true
    }else if(i===first && key!==hist.key){
      row(s.pending?'等待效果选择':'行动结算',{type:s.pending?'wait':'effect',owner:s.active},s)
    }
    hist.seen=total;hist.key=key
    var logs=new List(),abilities=new List(),views=new List(),icons=new List()
    hist.forEach(function(x,i){if(i<hist.length-4)x.v=x.compact
      logs.add(x.text);abilities.add(x.animation);views.add(x.v);icons.add(x.icons)})
    // List<Integer>, not Rhino JS Doubles: the native packet codec casts each element.
    var src=Ints.range(0,hist.length).map(function(i){return hist[i].src}).boxed().toList()
    return new Packet(v.health1(),v.health2(),v.energy1(),v.energy2(),Math.min(5,s.turn),s.turn,s.active===0,seat===0,
      h[0],h[1],h[2],b[0],b[1],b[2],b[3],b[4],b[5],v.power(),v.status(),v.opponentHandCount(),logs,src,abilities,views,icons,
      s.winner!=null,s.winner===seat,s.winner===-1)
  }
  function key(p){return String(p.profile.getId())}
  bb2NativeOwns=function(p){var x=viewers[key(p)];return !!(x && x.menu===p.containerMenu)}
  bb2NativeRelease=function(p){delete viewers[key(p)]}
  bb2NativeAdopt=function(p,seat,session){
    var registered=Manager.INSTANCE.get(p.profile.getId()).orElse(null)
    if(!session || registered!==session || !(p.containerMenu instanceof NativeMenu))throw Error('原生对局或牌桌已失效。')
    viewers[key(p)]={menu:p.containerMenu,seat:seat,session:session,history:[]}
  }
  bb2NativeTable=function(p,s,seat){
    var x=viewers[key(p)]
    if(!x || x.menu!==p.containerMenu || x.seat!==seat)return false
    var registered=Manager.INSTANCE.get(p.profile.getId()).orElse(null)
    // Native end() unregisters just before its terminal hook; allow the last result
    // only on the exact same menu whose session just ended.
    if(registered!==x.session && !(registered===null && x.session.isEnded() && s.winner!=null))return false
    bb2NativeSend(p,bb2NativePayload(s,seat,x.history));return true
  }
  PlayerEvents.loggedOut(function(e){bb2NativeRelease(e.player)})
})()







// Accepted target duels only. No air-use listener, challenge list, presets or command.
// Session.beginGame is reached AFTER the native handler has verified the entity, accepted
// the mutual player challenge / cooldown, selected the NPC deck and opened its BattleMenu.
var bb2NativeInput
var bb2SendView=function(p,v){p.sendData('ccbsmp_bb2_view',{json:JSON.stringify(v)})}
;(function(){
  var S=Java.loadClass('com.aelux.buddybattles.session.BattleSession'),matches={},views={},epoch=Date.now().toString(36),serial=0
  function key(p){return String(p.profile.getId())}
  function sid(session){return String(session.sessionId)}
  function send(p,text){p.tell(Text.literal(text))}
  function visible(p){var v=views[key(p)];return !!v && v.menu===p.containerMenu && bb2NativeOwns(p)}
  function cards(part){
    // Native getDeck is the canonical accepted deck, not necessarily the box currently
    // held (PvP challenger is snapshotted); Villager/MobParticipant cache their selection.
    var a=part.getDeck(),ids=[],extension=false,missing=''
    for(var i=0;i<a.length;i++){
      var id=String(a[i].id),m=/^(create|delightful)buddycards:buddycard_\1([1-9][0-9]*)$/.exec(id)
      if(m){id=m[1]+m[2];extension=true}
      if(BB2.catalog[id] && BB2.catalog[id].promo)extension=true
      if(!Object.prototype.hasOwnProperty.call(BB2.catalog,id)&&!missing)missing=id
      ids.push(id)
    }
    return {ids:ids,extension:extension,missing:missing}
  }
  function render(m,seat,page,filter,preview){
    var p=m.people[seat],s=m.state;if(!p||!bb2NativeOwns(p))return
    if(!bb2NativeTable(p,s,seat))return
    var menu=p.containerMenu,revision=epoch+'-'+(++serial),handlers={},n=0,turn=s.pending?s.pending.side:s.active
    var v={v:1,mode:'battle',menu:Number(menu.containerId),key:revision,side:seat,title:'',dialog:false,buttons:[],plays:[],activates:[],endId:'',quitId:''}
    function add(fn){var id='a'+(++n);handlers[id]=fn;return id}
    function button(t,fn){v.buttons.push({label:String(t),id:add(fn)})}
    function back(){render(m,seat)}
    function dialog(t){v.dialog=true;v.title=String(t)}
    function move(a){advance(m,BB2.act(s,a))}
    if(s.winner==null){
      v.quitId=add(function(){render(m,seat,'quit')})
      if(page==='quit'){
        dialog('确认认输？');button('认输',function(){s.winner=1-seat;advance(m,s)});button('继续对局',back)
      }else if(page==='preview'){
        dialog('确认驱动线路');v.detail=BB2.preview(s,preview)
        button('确认支付并结算',function(){move(preview)});button('取消',back)
      }else if(turn===seat){
        if(s.pending){
          dialog(s.pending.prompt)
          s.pending.options.forEach(function(o){button(o.label,function(){advance(m,BB2.choose(s,seat,o.value))})})
        }else{
          var engines={}
          BB2.legal(s).forEach(function(a){
            if(a.type==='play'||a.type==='replace'){v.plays.push({hand:a.hand,slot:a.slot,id:add(function(){move(a)})});return}
            if(a.type==='end'){v.endId=add(function(){move(a)});return}
            if(a.type==='activateNative'){v.activates.push({slot:a.slot,id:add(function(){move(a)})});return}
            if(a.type==='drive'||a.type==='reorder'){
              if(!engines[a.slot]){engines[a.slot]=true;v.activates.push({slot:a.slot,id:add(function(){render(m,seat,'engine',a.slot)})})}
              if(page==='engine'&&filter===a.slot)button(a.label,function(){render(m,seat,'preview',null,a)})
            }
          })
          if(page==='engine'){dialog('选择驱动材料与线路');button('取消',back)}
        }
      }
    }
    var memo=s.players[seat].privateLog||[];if(memo.length)v.privateNote=memo[memo.length-1]
    views[key(p)]={session:m.session,menu:menu,key:revision,h:handlers};bb2SendView(p,v)
  }
  bb2NativeInput=function(p,menu,revision,id){
    var v=views[key(p)]
    if(!v||!visible(p)||v.session.isEnded()||Number(v.menu.containerId)!==Number(menu)||v.key!==String(revision)||!Object.prototype.hasOwnProperty.call(v.h,String(id)))return false
    var fn=v.h[String(id)];v.h={}
    try{fn()}catch(err){
      console.error('对局操作异常：'+err);if(!v.session.isEnded())v.session.interrupt()
    }return true
  }
  // Hotai suppresses both participant ticks for V2-owned sessions. Keep
  // headless proxy games off the synchronous human-response path.
  var queue=[],guarded={}
  function isProxy(part){return part.isAI() && typeof part.hexxybuddyProxyValid==='function'}
  function validate(m){
    for(var i=0;i<m.proxies.length;i++)
      if(!m.proxies[i].hexxybuddyProxyValid())return false
    return true
  }
  ServerEvents.tick(function(e){
    // /reload replaces network handlers but never fires ServerEvents.loaded.
    // Wait for the live generation's first server tick, not script evaluation.
    if(!battleServer)bind(e.server,true)
    // Native AI does not tick during a V2 human's turn either.
    Object.keys(guarded).forEach(function(id){
      var m=matches[id]
      if(!m || m.session.isEnded()){delete guarded[id];return}
      try{if(validate(m))return}catch(err){console.error('Proxy check: '+err)}
      m.session.interrupt()
    })
    if(!queue.length)return
    var budget=Math.min(4,queue.length),until=Date.now()+5
    for(var i=0;i<budget;i++){
      if(i && Date.now()>=until)break
      var id=queue.shift(),m=matches[id]
      if(!m||m.session.isEnded())continue
      try{
        if(!validate(m)){
          m.session.interrupt();continue
        }
        var s=m.state=aiStep(m,m.state)
        if(s.winner==null)queue.push(id)
        else advance(m,s)
      }catch(err){
        console.error('Proxy AI: '+err)
        if(!m.session.isEnded())m.session.interrupt()
      }
    }
  })
  // Lock the opponent's tier at acceptance. Never use translated or custom names.
  var battleServer,index
  function npcLevel(part){
    if(!part.isAI())return null
    if(typeof part.getVillager==='function'){
      var rank=part.getVillager().getVillagerData().getLevel()
      return rank<=1?1:rank<=3?2:3
    }
    if(!battleServer || typeof part.getParticipantId!=='function' ||
       typeof part.hexxybuddyProxyValid==='function')return null
    // MobParticipant exposes its UUID, not the mob. One indexed lookup per dimension.
    var mob=battleServer.getEntityByUUID(part.getParticipantId())
    if(!mob)return null
    var type=String(mob.type)
    return type==='minecraft:piglin'?2:type==='buddycards:enderling'?3:null
  }
  function aiStep(m,s){return BB2.ai(s,m.levels[s.pending?s.pending.side:s.active])}
  function advance(m,s){
    m.state=s
    var n=0
    while(s.winner==null && !m.people[s.pending?s.pending.side:s.active]){
      if(++n>256)throw Error('NPC 单次行动未终止')
      s=m.state=aiStep(m,s)
    }
    if(s.winner!=null){
      if(s.winner===-1)m.session.interrupt()
      else m.session.end(s.winner===0)
      return
    }
    m.people.forEach(function(p,i){if(p)render(m,i)})
  }
  function ended(session){
    var id=sid(session),m=matches[id];if(!m)return
    index.forget(session)
    delete guarded[id]
    delete matches[id]
    if(m.state.winner==null)m.state.winner=-1
    m.people.forEach(function(p,i){if(!p)return
      try{
        // The native participant already sent the ordinary end/interrupt notice and the
        // NPC has already applied native loot/AI restoration. Send the correct final board.
        if(bb2NativeOwns(p)){bb2NativeTable(p,m.state,i);bb2SendView(p,{v:1,mode:'closed'})}
      }finally{delete views[key(p)];bb2NativeRelease(p)}
    })
  }
  function begin(session){
    var a=cards(session.p1),b=cards(session.p2)
    var first=npcLevel(session.p1),second=npcLevel(session.p2)
    var proxies=[session.p1,session.p2].filter(isProxy)
    // Two real proxies are a supported pairing even with two base-only decks.
    if(!a.extension&&!b.extension&&!first&&!second&&proxies.length!==2)return false
    var people=[session.p1.isAI()?null:session.p1.getPlayer(),session.p2.isAI()?null:session.p2.getPlayer()]
    var headless=!people[0]&&!people[1]
    if(headless && !proxies.length)return false
    if(a.missing||b.missing||!a.ids.length||!b.ids.length){
      people.forEach(function(p){if(p)send(p,'对方或己方牌组含尚未移植的卡（'+(a.missing||b.missing||'空牌组')+'）；本局沿用 Buddy Battles 原版规则，扩展牌不使用工坊/下厨新效果。')})
      return false
    }
    var m
    try{
      m={session:session,people:people,proxies:proxies,levels:[first||3,second||3],state:BB2.newGame(a.ids,b.ids,Math.floor(Math.random()*2147483646)+1,true,
        [String(session.p1.getDisplayName().getString()),String(session.p2.getDisplayName().getString())])}
      people.forEach(function(p,i){if(p)bb2NativeAdopt(p,i,session)})
      matches[sid(session)]=m
      index.track(session)
      if(headless){
        queue.push(sid(session))
      }else{
        if(proxies.length)guarded[sid(session)]=true
        advance(m,m.state)
      }
      return true
    }catch(err){
      console.error('原生对局初始化失败：'+err)
      index.forget(session)
      delete guarded[sid(session)]
      delete matches[sid(session)];people.forEach(function(p){if(p){delete views[key(p)];bb2NativeRelease(p);bb2SendView(p,{v:1,mode:'closed'})}})
      // Never award loot for an adapter error. Let the accepted session clean up naturally.
      session.interrupt();return true
    }
  }
  function bind(server,reload){
    if(battleServer)return
    bb2RefreshCatalog()
    index=bb2SessionIndex(server)
    // The old stop callback must release its own menus before it is replaced.
    index.retire(reload)
    S.ccbsmpSetHooks(begin,ended)
    battleServer=server
    console.info('[BB2] hooks bound: '+(reload?'reload':'startup')+' '+epoch)
  }
  ServerEvents.loaded(function(e){bind(e.server,false)})
  ServerEvents.unloaded(function(){
    try{
      Object.keys(matches).forEach(function(k){var m=matches[k];if(m&&!m.session.isEnded())m.session.interrupt()})
    }finally{
      S.ccbsmpSetHooks(null,null)
      matches={};views={};queue=[];guarded={};battleServer=null
    }
  })
  NetworkEvents.dataReceived('ccbsmp_bb2_input',function(e){var t=e.data;bb2NativeInput(e.player,t.getInt('menu'),t.getString('key'),t.getString('id'))})
  PlayerEvents.loggedOut(function(e){
    var p=e.player,v=views[key(p)]
    if(v&&!v.session.isEnded())v.session.interrupt()
    delete views[key(p)];bb2NativeRelease(p)
  })
})()


})();
