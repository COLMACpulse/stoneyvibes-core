/* LIFTED STATES — CHEEBS SEED BANK INVENTORY v1
 * Author: Brendan (Col) — ingested from CHEEBS_SEED_BANK_DISCUSSION archive
 * 40 user-held seed entries with personal THC/CBG annotations (NOT lab verified).
 * Per BLEND doctrine: UNKNOWN terpene data MUST NOT be treated as zero.
 * These entries carry no batch terp % — tier is UNKNOWN for terpene math.
 */
(function(){
  'use strict';

  // 40 seed-bank entries — user inventory record. Fields:
  //   name       strain/cross name
  //   lean       INDICA / SATIVA / HYBRID (user label, not chemical)
  //   thc        user-supplied % (not lab verified)
  //   cbg        user-supplied %
  //   notes      optional
  var INVENTORY = [
    { name:'Keylime + NYCD',             lean:'HYBRID', thc:20, cbg:1 },
    { name:'Hawaiian Pineapple + Skywalker OG', lean:'HYBRID', thc:22, cbg:1, notes:'THC range 20–25% reported' },
    { name:'Tangie + Sherbert (Sunset Sherbert)', lean:'HYBRID', thc:18 },
    { name:'NYCD (Sour Diesel) + Northern Lights Haze', lean:'SATIVA', thc:19, cbg:1 },
    { name:'Ghana Durban + Strawberry OG', lean:'HYBRID', thc:18 },
    { name:'Sour Glue',                   lean:'HYBRID', thc:20, cbd:0, notes:'Sour Diesel × Gorilla Glue' },
    { name:'Cherry Pie + Tangie',         lean:'HYBRID', thc:16, cbg:1 },
    { name:'Strawberry',                  lean:'SATIVA', thc:18, cbg:1 },
    { name:'PC + NYCD + Sour Diesel',     lean:'HYBRID', thc:19, cbg:1, notes:'Three-way reported' },
    { name:'Peggie Sunset Sherbert + Tangie', lean:'HYBRID', thc:18, cbg:1 },
    { name:'Platinum Cookie + Tangie',    lean:'HYBRID', thc:21, cbg:1 },
    { name:'Tangie OG',                   lean:'HYBRID', thc:29, notes:'CBD unknown' },
    { name:'Bruce Banner + Tangie',       lean:'HYBRID', thc:19, cbg:1 },
    { name:'Purple Squeeze',              lean:'HYBRID' },
    { name:'Sugar Cookie',                lean:'HYBRID', thc:22, cbg:1 },
    { name:'Future OG',                   lean:'HYBRID', thc:23, cbg:1 },
    { name:'Super Skunk',                 lean:'INDICA', thc:16, cbg:1 },
    { name:'Fries Kush',                  lean:'HYBRID', thc:20, cbg:1, notes:'Local SD heritage, unverified identity' },
    { name:'Northern Lights',             lean:'INDICA', thc:18, cbg:1 },
    { name:'Zookie',                      lean:'HYBRID', thc:21, cbg:1 },
    { name:'Elmers Glue',                 lean:'HYBRID' },
    { name:'Sour Haze',                   lean:'HYBRID', notes:'NYCD SD × NLS Haze' },
    { name:'SAT × IND 1',                 lean:'HYBRID' },
    { name:'IND #3 × SAT',                lean:'HYBRID' },
    { name:'HDF SXI',                     lean:'HYBRID' },
    { name:'GG4 S1',                      lean:'HYBRID' },
    { name:"Frosty's Kush Pie",           lean:'HYBRID' },
    { name:"Alladin's Skunk",             lean:'HYBRID', notes:'heritage skunk' },
    { name:'Obama Husk Fallen Soldiers',  lean:'HYBRID', notes:'Mystery Cultivators × Obama Kush' },
    { name:'Dilated Pupil',               lean:'HYBRID', notes:'sensory exploration hypothesis' },
    { name:'Lemon Tree',                  lean:'HYBRID' },
    { name:'Sour Diesel × Zoda',          lean:'HYBRID' },
    { name:'GOD',                         lean:'INDICA' },
    { name:'GDP',                         lean:'INDICA', notes:'Granddaddy Purple reputation' },
    { name:'Alien Sourz',                 lean:'HYBRID' },
    { name:'Lemon Cherry Gelato',         lean:'HYBRID', notes:'modern dessert benchmark' },
    { name:'Champagne Showers',           lean:'HYBRID', notes:'social/mood hypothesis' },
    { name:'Kush Mints',                  lean:'INDICA' },
    { name:'UMAMI aka Geisha Breath',     lean:'HYBRID', notes:'unusual sensory profile; deep-thinking night' },
    { name:'B-Leaf Ninth Life',           lean:'HYBRID' }
  ];

  // Discussion categories (unverified historical rankings per Brendan's record)
  var DISCUSSION = {
    original_top_six: ['Sour Glue', 'Keylime + NYCD', 'Ghana Durban + Strawberry OG', 'Tangie + Sherbert (Sunset Sherbert)', 'Kush Mints', 'Northern Lights'],
    experimental_six: ['Lemon Cherry Gelato', 'UMAMI aka Geisha Breath', 'Alien Sourz', 'Champagne Showers', "Alladin's Skunk", 'Dilated Pupil'],
    bedtime: ['Northern Lights', 'GDP', 'Super Skunk'],
    deep_thinking_night: ['UMAMI aka Geisha Breath'],
    heavy_but_happy: ['GDP', 'Sugar Cookie', 'Kush Mints']
  };

  // Lemon Tree observation record (user verbatim)
  var OBSERVATIONS = {
    'Lemon Tree': {
      verbatim: "It's actually pretty stony. It's kind of heady, but then it's also fucking kind of zoner. Weird. Weird. Body tingle. And kind of zonie. I mean, I could get up and do something. I'm doing shit now, but it's like, I don't know. It's a little, fuck, I don't know. It's got to be a hybrid, I guess.",
      observed: ['heady','stony','zoning','body tingling','perceived ability to remain active'],
      unknown: ['dose','chemical profile','onset','duration','actual task performance','phenotype','repeatability']
    }
  };

  function findByName(name){
    var n = String(name||'').toUpperCase().trim();
    return INVENTORY.find(function(x){ return String(x.name||'').toUpperCase().trim() === n; }) || null;
  }

  function isInInventory(name){
    return !!findByName(name);
  }

  window.LS_SEED_BANK = {
    INVENTORY: INVENTORY,
    DISCUSSION: DISCUSSION,
    OBSERVATIONS: OBSERVATIONS,
    findByName: findByName,
    isInInventory: isInInventory,
    count: INVENTORY.length
  };
})();
