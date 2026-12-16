// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-13
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Day 1 (seconds unless noted)
  openingTime: { value: 5.5, min: 1, max: 12, step: 0.5 },     // the title over black; the knife is heard first
  faceTime: { value: 6, min: 1, max: 15, step: 0.5 },           // his face at the bench before the cut to his hands
  keyDrag: { value: 260, min: 50, max: 800, step: 10 },         // px/s of drag a held Space stands for
  leaveLook: { value: 3, min: 0.5, max: 8, step: 0.1 },         // the closed street before the match
  leaveWalk: { value: 2.6, min: 0.5, max: 6, step: 0.1 },        // he comes out of the workshop door and walks to where he stops
  signTime: { value: 22, min: 4, max: 60, step: 1 },            // the neighbours' signs coming down behind him
  strikeDrag: { value: 420, min: 60, max: 1500, step: 20 },     // px of drag to strike a match
  puffTime: { value: 1.5, min: 0.3, max: 5, step: 0.1 },        // a full pull on the cigarette
  puffs: { value: 2, min: 1, max: 6, step: 1 },
  grindDrag: { value: 900, min: 100, max: 3000, step: 50 },     // px of drag to grind the butt out
  stepTime: { value: 0.72, min: 0.3, max: 1.5, step: 0.02 },    // one heavy step
  walkTime: { value: 9, min: 2, max: 30, step: 0.5 },           // holding, until his steps become hers
  dropTime: { value: 1.6, min: 0.5, max: 4, step: 0.1 },        // the butt falling to his feet before the view rises to the cobbles
  shiftTime: { value: 3, min: 1, max: 8, step: 0.25 },         // his steps turning into a child's, beside his mother's (walks by itself)
  snowTime: { value: 3, min: 1, max: 8, step: 0.25 },           // holding beside her until the cobbles are snow
  holdSlip: { value: 5.5, min: 1, max: 15, step: 0.5 },         // her hand slipping out while the player holds on
  letSlip: { value: 3, min: 0.5, max: 10, step: 0.5 },          // and when nobody holds
  motherSpeed: { value: 58, min: 30, max: 250, step: 5 },       // px/s as she walks away
  aloneTime: { value: 4.5, min: 1, max: 12, step: 0.5 },
  wipeRadius: { value: 62, min: 20, max: 160, step: 2 },        // px of pane one wipe clears
  wipeNeed: { value: 0.42, min: 0.1, max: 0.95, step: 0.02 },   // share of the pane before the gate is seen
  windowZoom: { value: 1.35, min: 1, max: 2, step: 0.05 },      // how close the view sits on the orphanage window
  boyY: { value: 492, min: 440, max: 600, step: 2 },            // the boy's head at the sill (px); the sill is at 466, so less shows more of his head above it
  seeTime: { value: 2.8, min: 0.5, max: 8, step: 0.1 },         // looking at the gate
  liftTime: { value: 3.4, min: 0.5, max: 8, step: 0.1 },        // his head coming up in the tavern
  sipTime: { value: 1.7, min: 0.5, max: 5, step: 0.1 },
  drinks: { value: 3, min: 1, max: 6, step: 1 },                // drinks before the blood; one more after
  foldDrag: { value: 420, min: 60, max: 1500, step: 20 },       // px of drag to fold the handkerchief
  houseTime: { value: 5, min: 1, max: 12, step: 0.5 },
  lampRadius: { value: 300, min: 120, max: 600, step: 10 },     // px of room the lamp lights
  lampSpeed: { value: 210, min: 60, max: 600, step: 10 },       // px/s he carries it
  brightDrag: { value: 2600, min: 400, max: 8000, step: 100 },  // px of carrying the lamp about before the room is fully lit
  brightNeed: { value: 0.55, min: 0.1, max: 1, step: 0.05 },     // how lit the room must be before the lamp on the keepsake table can be lit
  lightReach: { value: 80, min: 30, max: 200, step: 5 },          // px from the table lamp at which his lamp lights it
  popTime: { value: 2.2, min: 0.5, max: 6, step: 0.1 },           // the table lamp lit, its drawer sliding open, before the close-up
  nightbedTime: { value: 4, min: 1, max: 10, step: 0.5 },
  diaryGive: { value: 1.1, min: 0.3, max: 4, step: 0.1 },       // how long the cover gives before his hand comes down
  boxLead: { value: 3, min: 0.5, max: 8, step: 0.1 },           // the tune plays in the drawer this long before the light comes up
  boxBloom: { value: 1.2, min: 0.3, max: 4, step: 0.1 },          // the light coming up over the box, into the wedding
  weddingIntro: { value: 2.4, min: 0.5, max: 6, step: 0.1 },      // the wedding opens close on the box in his hand, then draws back
  weddingIntroZoom: { value: 3.4, min: 1, max: 6, step: 0.1 },
  diaryOpen: { value: 0.75, min: 0.2, max: 1, step: 0.05 },      // how far the cover lifts under a drag
  diaryPull: { value: 160, min: 30, max: 600, step: 10 },         // px of drag for the cover to lift all the way it will
  pressHold: { value: 1, min: 0.2, max: 3, step: 0.1 },          // his right hand holding the cover shut, before it goes back to its place
  clickMove: { value: 14, min: 4, max: 60, step: 1 },            // px a press may move and still count as a click (put the diary back), not a drag
  hugTime: { value: 2.6, min: 0.5, max: 8, step: 0.1 },         // holding the horse until the light comes
  swings: { value: 9, min: 2, max: 30, step: 1 },               // rocking it with Mary
  glowTime: { value: 5, min: 1, max: 12, step: 0.5 },
  sleepTime: { value: 5.5, min: 1, max: 12, step: 0.5 },

  // Day 2's morning (seconds unless noted)
  fadeTime: { value: 1.6, min: 0.2, max: 5, step: 0.1 },        // dawn fading to black and up on the bed
  slideTime: { value: 1.8, min: 0.3, max: 4, step: 0.1 },       // the frame sliding across to the next scene
  dawnTime: { value: 7, min: 1, max: 15, step: 0.5 },           // the full-screen dawn
  eyesOpenAt: { value: 4.4, min: 0.5, max: 10, step: 0.5 },       // John asleep, seen from the ceiling, until he opens his eyes
  bedAfterEyes: { value: 1.8, min: 0.2, max: 6, step: 0.1 },    // eyes open before the frame moves on
  doorTime: { value: 1.2, min: 0.2, max: 4, step: 0.1 },        // the garden door opening
  gardenWalkSpeed: { value: 150, min: 40, max: 400, step: 10 }, // px/s walking to the middle of the garden
  gardenStopX: { value: 700, min: 400, max: 1100, step: 10 },  // where in the garden he stops (px)
  tendTime: { value: 2, min: 0.5, max: 6, step: 0.1 },          // one spell of gardening; clicks wait for it
  gardenAfter: { value: 3.4, min: 0, max: 6, step: 0.1 },       // the garden at full yellow before the frame moves on
  bedZoom: { value: 2, min: 1, max: 3.5, step: 0.1 },            // how close the ceiling view sits over his face
  gardenZoom: { value: 1.6, min: 1, max: 3, step: 0.1 },        // camera on John walking in the garden
  tendZoom: { value: 1.9, min: 1, max: 3, step: 0.1 },          // closer while he tends the flowers
  streetZoom: { value: 1.7, min: 1, max: 3, step: 0.1 },        // camera on John in the street
  revealTime: { value: 2.6, min: 0.5, max: 8, step: 0.1 },      // last seconds of walking, pulling back to show the workshop
  deskZoom: { value: 1.3, min: 1, max: 2, step: 0.05 },         // how much of the square frame John fills
  tableLampGlow: { value: 0.2, min: 0, max: 1, step: 0.05 },     // her lamp on the keepsake table: a dim glow, not a bright one
  tableLampR: { value: 250, min: 100, max: 600, step: 10 },
  tableLampDark: { value: 0.6, min: 0.2, max: 0.95, step: 0.05 },  // how dark the room stays once it is lit
  dealGrey: { value: 1, min: 0, max: 1, step: 0.05 },            // D2.6: the street through the big window, drained
  dealPale: { value: 0.45, min: 0, max: 1, step: 0.05 },          // D2.6: how washed out the two men's colours are
  tavernDull: { value: 0.55, min: 0, max: 1, step: 0.05 },        // D2.8: how much of the tavern's colour drains
  tavernGlow: { value: 0.45, min: 0, max: 1, step: 0.05 },        // D2.8: how much of its lamp light reaches the street
  johnGrey: { value: 0.88, min: 0, max: 1, step: 0.05 },          // how far John's own colours drain toward grey (his depression)
  johnStoop: { value: 0.16, min: 0, max: 0.5, step: 0.02 },     // how far John's shoulders and head hang forward (rad)
  crowdSpeed: { value: 270, min: 60, max: 400, step: 10 },      // px/s the grey walkers hurry past; John walks far slower
  crowdStride: { value: 40, min: 10, max: 80, step: 1 },        // px of travel per radian of walk cycle; higher = slower arm and leg swing
  workshopGlow: { value: 560, min: 200, max: 1200, step: 20 },  // px radius of the warm light around the workshop
  dofBlur: { value: 2.6, min: 0, max: 8, step: 0.2 },           // px of background blur when the camera is close
  fgBlur: { value: 7, min: 0, max: 16, step: 0.5 },             // px of blur on things right at the lens
  fgParallax: { value: 0.9, min: 0, max: 3, step: 0.1 },        // how much faster than the scene the foreground slides
  camBreath: { value: 6, min: 0, max: 20, step: 1 },            // px of slow drift that keeps the camera alive
  leadRoom: { value: 170, min: 0, max: 400, step: 10 },         // px of room left ahead of John while he walks
  dawnZoom: { value: 1.15, min: 1, max: 2, step: 0.05 },        // the dawn tilt's framing
  bedRevealTime: { value: 3.4, min: 0.5, max: 8, step: 0.1 },   // pulling back from her tulip to John
  bedRevealZoom: { value: 4.4, min: 2, max: 8, step: 0.1 },     // how close the bed shot opens on the tulip
  hushTime: { value: 1.8, min: 0, max: 5, step: 0.1 },          // the hard silence when John opens his eyes
  bedPushTime: { value: 1.8, min: 0.3, max: 5, step: 0.1 },     // pushing in on her tulip before the match cut
  matchBedZoom: { value: 9, min: 3, max: 14, step: 0.5 },       // how close the bed shot ends on her tulip
  matchGardenZoom: { value: 2.4, min: 1.7, max: 4, step: 0.1 }, // how close the garden opens on a grey tulip
  matchTime: { value: 1.5, min: 0.3, max: 4, step: 0.1 },       // the dissolve from her tulip to his
  matchHold: { value: 1.2, min: 0, max: 4, step: 0.1 },         // holding on the grey tulip before the door opens
  gardenLinger: { value: 2.6, min: 0, max: 6, step: 0.1 },      // John stays, looking at the yellow tulips, before the camera pulls back
  clockInsertTime: { value: 2.8, min: 0.5, max: 6, step: 0.1 }, // the tower clock insert on the way to work
  pianoVol: { value: 0.07, min: 0, max: 0.3, step: 0.01 },      // the nocturne under John's present
  pianoBeat: { value: 0.72, min: 0.3, max: 2, step: 0.02 },      // s per beat: how slow it goes
  orphanVol: { value: 0.11, min: 0, max: 0.3, step: 0.01 },      // the violin piece for the orphanage
  orphanLead: { value: 2.5, min: 0, max: 8, step: 0.5 },        // s of walking before the steps shrink when the violin starts
  orphanBeat: { value: 0.85, min: 0.3, max: 2, step: 0.02 },
  maryVol: { value: 0.06, min: 0, max: 0.3, step: 0.01 },        // the bright waltz for the memories of Mary
  weddingPiano: { value: 0.06, min: 0, max: 0.3, step: 0.01 },  // the bright piano under the music box at the wedding
  maryBeat: { value: 0.46, min: 0.2, max: 1.5, step: 0.02 },
  musicVol: { value: 0.16, min: 0, max: 0.5, step: 0.01 },      // the piano and the music box
  crowd: { value: 26, min: 0, max: 60, step: 1 },               // grey faceless walkers on the street
  streetPhaseA: { value: 3, min: 1, max: 10, step: 0.5 },       // holding: left edge to the middle of the screen
  streetPhaseB: { value: 5, min: 1, max: 15, step: 0.5 },       // camera follows; the colour starts to warm
  streetPhaseC: { value: 5, min: 1, max: 15, step: 0.5 },       // the workshop comes into view; he stops at its door
  warmthAtB: { value: 0.45, min: 0, max: 1, step: 0.05 },       // how warm the street is at the end of phase B (0 grey, 1 full)
  doorPause: { value: 1.2, min: 0, max: 5, step: 0.1 },         // standing at the workshop door before the frame moves up
  deskSettle: { value: 1.5, min: 0, max: 6, step: 0.1 },        // the desk frame holds before a click moves on

  // The rest of Day 2 (seconds unless noted)
  lookTime: { value: 6, min: 1, max: 20, step: 0.5 },           // holding, looking at her empty chair
  lookAfter: { value: 3.4, min: 1, max: 8, step: 0.1 },         // his head going down, before he leaves for work
  deskDay2Time: { value: 4, min: 1, max: 12, step: 0.5 },       // his face at the bench before his hands
  day2Row: { value: 8, min: 0, max: 9, step: 1 },               // identical figures on the bench on Day 2
  carveLenDay2: { value: 1500, min: 300, max: 8000, step: 100 }, // px of drag for the one figure
  dealAt: { value: 0.2, min: 0, max: 0.9, step: 0.05 },         // how far into the figure the two men begin to shake on it
  dealTime: { value: 6, min: 2, max: 15, step: 0.5 },           // the bargain, start to end
  benchAfter: { value: 3.6, min: 1, max: 10, step: 0.2 },       // the men walking off, the figure in its row
  day2Puffs: { value: 1, min: 1, max: 6, step: 1 },
  lampOutAt: { value: 4.5, min: 1, max: 20, step: 0.5 },        // when the workshop's window goes dark behind him
  staggerTime: { value: 3.4, min: 1, max: 8, step: 0.1 },       // out of the tavern, until he is about to fall
  pushDrag: { value: 420, min: 60, max: 1500, step: 20 },       // px of drag to push Paul off
  pushAfter: { value: 5.6, min: 2, max: 12, step: 0.2 },        // Paul left in the light
  leaveSpeed: { value: 82, min: 20, max: 250, step: 2 },        // px/s John stumbles away
  windDrag: { value: 1500, min: 200, max: 8000, step: 100 },    // px of drag to wind the music box
  springTime: { value: 25, min: 6, max: 60, step: 1 },          // the wedding lasts as long as the spring
  stillTime: { value: 4.5, min: 1, max: 12, step: 0.5 },        // the silent box in his hands

  // Day 3 (seconds unless noted): the same morning, quicker
  dawnDay3: { value: 4, min: 1, max: 15, step: 0.5 },
  eyesDay3: { value: 2.6, min: 0.5, max: 10, step: 0.1 },
  lookDay3: { value: 0.5, min: 0.1, max: 1, step: 0.05 },       // share of the look before the memory comes
  bulbsArrive: { value: 6, min: 1, max: 12, step: 0.5 },        // the cold window turning into the memory: tulips sink, sun, she sits, he walks in
  chairJohnX: { value: 300, min: 0, max: 500, step: 10 },        // Day 3: how far right of the window he stands
  plantTime: { value: 1.2, min: 0.4, max: 4, step: 0.1 },       // one bulb
  bulbsGlow: { value: 7, min: 2, max: 15, step: 0.5 },          // her hand on her belly
  cloudTime: { value: 2.6, min: 0.5, max: 8, step: 0.1 },       // the clouds closing
  cloudDrag: { value: 700, min: 100, max: 4000, step: 50 },     // px of drag to push them aside, once they have fully closed in
  cloudClear: { value: 1.6, min: 0.3, max: 6, step: 0.1 },      // the sun on her before they come back
  cloudEnd: { value: 5, min: 1, max: 12, step: 0.5 },
  signLook: { value: 3.4, min: 1, max: 10, step: 0.2 },         // seeing it from across the street
  fragTime: { value: 2.4, min: 0.8, max: 6, step: 0.1 },        // a fragment of memory after each nail
  youngGlow: { value: 6.5, min: 2, max: 15, step: 0.5 },        // the two of them, before the hammer is heard again
  clearedWalk: { value: 6, min: 1, max: 20, step: 0.5 },        // holding, across the emptied workshop
  memAt: { value: 740, min: 400, max: 800, step: 10 },          // where he has walked past the two men, and everything stops
  memTurn: { value: 2.8, min: 0.8, max: 8, step: 0.1 },          // the two men becoming the two of them, the room lighting up
  memDone: { value: 2.6, min: 0.8, max: 8, step: 0.1 },          // the peacock and the doll finished together
  memDrain: { value: 3.4, min: 1, max: 10, step: 0.1 },          // the gold draining from the edges in
  memPeacockY: { value: 492, min: 440, max: 540, step: 2 },     // the peacock up on its block, wheels in plain sight
  memDollY: { value: 464, min: 400, max: 540, step: 2 },        // the doll sitting up on her box
  memX: { value: 440, min: 200, max: 900, step: 10 },
  memZoom: { value: 1.7, min: 1, max: 3, step: 0.05 },
  wheelPull: { value: 140, min: 40, max: 400, step: 10 },        // px of drag that carries a wheel onto the peacock
  wheelKey: { value: 0.7, min: 0.2, max: 3, step: 0.1 },         // s of held Space that does the same
  foldOpenDrag: { value: 320, min: 60, max: 1500, step: 20 },   // px of drag for one fold of the letter
  readTime: { value: 8, min: 1, max: 30, step: 0.5 },           // the letter before his hands can answer it
  crushDrag: { value: 800, min: 100, max: 3000, step: 50 },     // px of drag to crumple it
  faintBlur: { value: 9, min: 0, max: 24, step: 0.5 },          // px of blur as he faints
  wakeTime: { value: 3.2, min: 0.5, max: 10, step: 0.1 },       // holding, until his eyes are open
  wardLook: { value: 3.4, min: 1, max: 10, step: 0.2 },         // looking at the ceiling
  spoonDrag: { value: 300, min: 60, max: 1500, step: 20 },      // px of drag to move the spoon aside
  gentle: { value: 190, min: 60, max: 1000, step: 10 },         // px/s, the most his hand will follow: this refusal is soft
  corridorWalk: { value: 9, min: 2, max: 25, step: 0.5 },       // holding, down the corridor
  officeLook: { value: 5.5, min: 1, max: 15, step: 0.5 },       // the three of them, before the paper
  signDrag: { value: 900, min: 100, max: 4000, step: 50 },      // px of drag for the whole signature
  signPace: { value: 330, min: 60, max: 2000, step: 10 },       // px/s, the most the pen will follow
  smileTime: { value: 11, min: 5, max: 25, step: 0.5 },         // his face, until the page goes light
  slumpTime: { value: 10, min: 4, max: 20, step: 0.5 },

  // Colour as John's loneliness. 0 = the scene keeps its own colours, 1 = drained and cold.
  // The world around him keeps its warmth; what is near him loses it.
  lonelyDrain: { value: 0.85, min: 0, max: 1, step: 0.05 },      // how much of its own colour a fully lonely area loses
  lonelyBlue: { value: 0.3, min: 0, max: 1, step: 0.05 },        // and how much blue takes its place
  lonelyCold: { value: 0.45, min: 0, max: 1, step: 0.05 },        // how far it darkens
  lonelyBenchA: { value: 0.3, min: 0, max: 1, step: 0.05 },     // the bench on the first figure
  lonelyBenchB: { value: 0.75, min: 0, max: 1, step: 0.05 },      // and by the last: each identical figure takes some colour
  lonelyBrush: { value: 1, min: 0, max: 1, step: 0.05 },         // after Paul's hand is brushed off
  paulWarmth: { value: 0.6, min: 0, max: 1, step: 0.05 },        // the warm light Paul's hand brings, and takes away with it
  lonelyFace: { value: 0.75, min: 0, max: 1, step: 0.05 },       // his face at the bench, Day 1
  lonelyDesk: { value: 0.4, min: 0, max: 1, step: 0.05 },        // the same frame on Day 2's morning
  lonelyLeave: { value: 0.85, min: 0, max: 1, step: 0.05 },      // the closed street; only the shop window stays warm
  lonelyWalk: { value: 0.7, min: 0, max: 1, step: 0.05 },        // cobbles and boots; the lit doorways above stay warm
  lonelyYardA: { value: 0.1, min: 0, max: 1, step: 0.05 },       // the yard while his mother is there
  lonelyYardB: { value: 0.85, min: 0, max: 1, step: 0.05 },      // once she has gone
  lonelyWindow: { value: 0.8, min: 0, max: 1, step: 0.05 },      // the room he waits in; spring outside keeps its colours
  lonelyTavern: { value: 0.85, min: 0, max: 1, step: 0.05 },     // the cold around John among the warm crowd
  tavernGrey: { value: 1, min: 0, max: 1, step: 0.05 },         // the whole tavern drained to black and white
  tavernCrowdDark: { value: 0.5, min: 0, max: 0.9, step: 0.05 },  // how much darker the crowd behind him is than John
  lonelyHouse: { value: 0.8, min: 0, max: 1, step: 0.05 },       // his dark house between the neighbours' lit windows
  lonelyRoom: { value: 0.95, min: 0, max: 1, step: 0.05 },       // the rooms beyond the lamp
  lonelyBed: { value: 0.6, min: 0, max: 1, step: 0.05 },         // the bed at night
  lonelyDrawer: { value: 0.8, min: 0, max: 1, step: 0.05 },      // the diary and the horse, until he holds the horse
  lonelyChair: { value: 0.85, min: 0, max: 1, step: 0.05 },      // the window and her chair; only the tulips keep their colour
  lonelyBenchDay2: { value: 0.85, min: 0, max: 1, step: 0.05 },  // the bench on Day 2; the afternoon outside stays golden
  lonelyDoor: { value: 0.9, min: 0, max: 1, step: 0.05 },        // the street beyond the tavern's light
  lonelySpring: { value: 0.95, min: 0, max: 1, step: 0.05 },     // the wedding when the spring has run down
  lonelyClouds: { value: 0.9, min: 0, max: 1, step: 0.05 },      // what her illness takes out of the sunlit room
  lonelySign: { value: 0.85, min: 0, max: 1, step: 0.05 },       // the street the sign comes down in; the board keeps its colour
  lonelyCleared: { value: 0.85, min: 0, max: 1, step: 0.05 },    // the emptied workshop
  lonelyLetter: { value: 0.85, min: 0, max: 1, step: 0.05 },     // his bench under the letter
  lonelyWard: { value: 0.75, min: 0, max: 1, step: 0.05 },       // the ward
  lonelyOffice: { value: 0.95, min: 0, max: 1, step: 0.05 },     // the doctor's room; here the colour turns round
  reliefWarm: { value: 0.4, min: 0, max: 1, step: 0.05 },        // and the warmth is John's own
  smileGlow: { value: 300, min: 40, max: 600, step: 10 },        // px: how far from his heart the colour comes back when he smiles
  smileWarm: { value: 0.1, min: 0, max: 0.6, step: 0.02 },        // and how faint the warmth in it is
  lonelyBoy: { value: 0.7, min: 0, max: 1, step: 0.05 },        // the boy's corner, until Mary's horse reaches him

  // Pacing (seconds)
  placeTime: { value: 1.2, min: 0.3, max: 3, step: 0.1 },     // a finished figure lifting into the row
  arriveTime: { value: 0.9, min: 0.3, max: 3, step: 0.1 },    // the next block sliding in
  pauseBeforePaul: { value: 1.2, min: 0, max: 5, step: 0.1 }, // silence after the heavy cough
  withdrawTime: { value: 2.4, min: 0.5, max: 6, step: 0.1 },  // Paul's hand leaving after the brush-off
  afterBrush: { value: 1.6, min: 0, max: 5, step: 0.1 },      // beat before he leaves the workshop

  // Carving: px of drag needed per figure; the 2nd and 3rd go faster and duller
  figures: { value: 3, min: 1, max: 6, step: 1 },             // figures carved before Paul's moment
  carveLen1: { value: 2600, min: 400, max: 8000, step: 100 },
  carveLen2: { value: 1800, min: 400, max: 8000, step: 100 },
  carveLen3: { value: 1100, min: 300, max: 8000, step: 100 },
  cutDepth: { value: 0.09, min: 0.01, max: 0.5, step: 0.01 }, // px of wood a px of drag notches at the knife
  // Snap: 0 = the knife cuts where you drag, 1 = it slides into the same groove every time
  snapStart1: { value: 0.0, min: 0, max: 1, step: 0.05 },
  snapEnd1: { value: 0.55, min: 0, max: 1, step: 0.05 },
  snapEnd2: { value: 0.85, min: 0, max: 1, step: 0.05 },
  snapEnd3: { value: 1.0, min: 0, max: 1, step: 0.05 },
  knifeFollow: { value: 14, min: 2, max: 40, step: 1 },       // how fast the knife catches the groove (per second)
  keyCarveSpeed: { value: 420, min: 100, max: 1500, step: 20 }, // px/s of stroke while Space is held

  // Coughing
  coughAt2: { value: 0.45, min: 0, max: 1, step: 0.05 },      // progress of figure 2 at which John coughs
  coughAt3: { value: 0.55, min: 0, max: 1, step: 0.05 },
  coughTime: { value: 1.5, min: 0.3, max: 5, step: 0.1 },
  heavyCoughTime: { value: 3.0, min: 0.5, max: 8, step: 0.1 },
  heavyAt: { value: 0.12, min: 0, max: 1, step: 0.02 },       // progress on the next block when the heavy cough comes
  heavyIdle: { value: 5, min: 1, max: 20, step: 0.5 },        // or after this many seconds on that block
  coughShake: { value: 0, min: 0, max: 30, step: 1 },         // px of frame shake (0: the cough is his hand at his mouth instead)
  trembleLead: { value: 0.22, min: 0.05, max: 0.6, step: 0.01 }, // share of a figure before a cough over which his knife hand starts to shake
  trembleAmp: { value: 7, min: 0, max: 20, step: 0.5 },         // px the knife hand shakes at worst
  gougeAt: { value: 0.7, min: 0.2, max: 1, step: 0.05 },        // how far into the shaking the knife slips into the figure
  coughHandUp: { value: 0.22, min: 0.05, max: 0.5, step: 0.01 }, // share of a cough spent bringing the hand to his mouth (and the same back down)
  coughBlood: { value: 3, min: 0, max: 12, step: 1 },           // drops of blood on the bench after a cough
  heavyBlood: { value: 8, min: 0, max: 20, step: 1 },           // and after the heavy one

  // Paul
  patInterval: { value: 3.2, min: 1, max: 10, step: 0.1 },    // seconds between his gentle pats
  brushDistance: { value: 110, min: 30, max: 400, step: 10 }, // px of drag on his hand that brushes it off
  brushReach: { value: 120, min: 40, max: 300, step: 10 },    // px from his hand where a drag may start

  // Shelf toys
  toyGlowRate: { value: 3, min: 0.5, max: 10, step: 0.5 },    // how fast a hovered toy warms (per second)
  startRow: { value: 7, min: 0, max: 9, step: 1 },            // identical figures already on the bench
};
