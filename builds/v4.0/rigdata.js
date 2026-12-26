// PROTOTYPE - NOT FOR PRODUCTION
// The skeleton and its poses, as plain data and nothing else: no drawing, no logic, so that a Unity importer can read the same
// numbers (rig.js is what plays them here). Lengths are in units of a body `size` high; angles in radians, positive leans forward;
// w is how quickly a joint follows its goal (a critically damped spring, 1/s): low is heavy, high is brisk.
'use strict';
window.RIG_DATA = {
  skeletons: {
    adult: { size: 170, ankle: 5.5, heel: 5, toe: 15, // the boot: ankle over the sole, heel behind it, toe in front
      bones: [ // name, parent, length
        ['hips', 'root', 0], ['spine', 'hips', 26], ['chest', 'spine', 28], ['neck', 'chest', 10], ['head', 'neck', 13],
        ['upperArm.near', 'chest', 27], ['foreArm.near', 'upperArm.near', 25], ['upperArm.far', 'chest', 27], ['foreArm.far', 'upperArm.far', 25],
        ['thigh.near', 'hips', 40], ['shin.near', 'thigh.near', 38], ['foot.near', 'shin.near', 11], ['thigh.far', 'hips', 40], ['shin.far', 'thigh.far', 38], ['foot.far', 'shin.far', 11],
      ] },
    // John as the approved sheet has him: a short body on long legs, a long neck, long arms
    johnArt: { size: 170, ankle: 7.4, heel: 5, toe: 15,
      bones: [
        ['hips', 'root', 0], ['spine', 'hips', 19.5], ['chest', 'spine', 19.5], ['neck', 'chest', 14], ['head', 'neck', 13],
        ['upperArm.near', 'chest', 27], ['foreArm.near', 'upperArm.near', 29], ['upperArm.far', 'chest', 27], ['foreArm.far', 'upperArm.far', 29],
        ['thigh.near', 'hips', 40], ['shin.near', 'thigh.near', 36.2], ['foot.near', 'shin.near', 11], ['thigh.far', 'hips', 40], ['shin.far', 'thigh.far', 36.2], ['foot.far', 'shin.far', 11],
      ] },
    child: { size: 100, ankle: 4, heel: 4, toe: 10,
      bones: [
        ['hips', 'root', 0], ['spine', 'hips', 12], ['chest', 'spine', 13], ['neck', 'chest', 8], ['head', 'neck', 15],
        ['upperArm.near', 'chest', 16.5], ['foreArm.near', 'upperArm.near', 15], ['upperArm.far', 'chest', 16.5], ['foreArm.far', 'upperArm.far', 15],
        ['thigh.near', 'hips', 13.5], ['shin.near', 'thigh.near', 13], ['foot.near', 'shin.near', 6.5], ['thigh.far', 'hips', 13.5], ['shin.far', 'thigh.far', 13], ['foot.far', 'shin.far', 6.5],
      ] },
  },
  // John facing us, from the table up. Unit: half the width of his face. The origin is the middle of his face as he sits at rest;
  // x to our right, y down, z towards us. L and R are our left and right. A hand has a place in the room, not on his body: a hand
  // on the table stays there while the shoulders move. face 1: it goes with his mouth instead. pole: the way the elbow points.
  front: {
    john: {
      waist: 6.2, neck: 1.3, shoulder: [1.18, 2.18], upperArm: 2.5, foreArm: 2.25, hand: 0.42, mouth: 1.08,
      w: { chest: 8, sh: 11, head: 8, nod: 9, hand: 15, turn: 13, pole: 9, face: 16, tip: 13, cloth: 7 },
      // chest: x, y, roll, fwd (bent towards us); sh: shoulders, down is positive; head: x, y, tilt; nod: 1 down .. -1 back; k: 0 open .. 1 a fist.
      // A pose says only how it differs from rest.
      poses: {
        rest: { chest: [0, 0, 0, 0.15], sh: [0, 0], head: [0, 0, 0], nod: 0.12, gaze: [0, 0.2], shut: 0, pain: 0, open: 0, tip: 0,
          L: { at: [-1.3, 6.1, 2], a: -0.1, k: 0.7, face: 0, pole: [-1, 0.2, -0.3] }, R: { at: [1.65, 6.03, 2], a: 3.2, k: 0.35, face: 0, pole: [1, 0.2, -0.3] } },
        bowed: { chest: [0, 0.1, 0, 0.8], sh: [0.12, 0.12], head: [0, 0.15, 0], nod: 0.95, gaze: [0, 1] },
        // a drink
        look: { chest: [0.05, 0.02, 0.01, 0.3], head: [0.08, 0.08, 0.04], nod: 0.5, gaze: [0.7, 1] },
        lift: { chest: [0, 0.02, 0, 0.4], sh: [0.04, -0.1], head: [0.05, 0.14, 0.03], nod: 0.36, gaze: [0.3, 1], tip: 0.12, R: { at: [1.15, 3.7, 2.3], a: 3.35, pole: [0.9, 0.7, 0] } },
        lips: { chest: [0, 0, 0, 0.3], sh: [0.05, -0.2], head: [0.02, 0.1, 0], nod: 0.16, shut: 1, tip: 0.4, R: { at: [0.47, 1.76, 1.2], a: 3.4, face: 1, pole: [0.75, 1, 0.2] } },
        gulp: { chest: [0, -0.04, 0, -0.05], sh: [0.05, -0.26], head: [0, -0.02, -0.03], nod: -0.8, shut: 1, tip: 0.85, R: { at: [0.47, 1.52, 1.2], a: 3.5, face: 1, pole: [0.85, 0.9, 0.2] } },
        drain: { chest: [0, -0.07, 0, -0.15], sh: [0.05, -0.32], head: [0, -0.05, -0.05], nod: -1.3, shut: 1, tip: 1.1, R: { at: [0.47, 1.42, 1.2], a: 3.55, face: 1, pole: [0.95, 0.8, 0.2] } },
        burn: { chest: [-0.03, 0.04, -0.01, 0.35], sh: [-0.16, -0.16], head: [-0.06, 0.1, -0.05], nod: 0.3, shut: 1, pain: 0.8, tip: 0.1, R: { at: [1.2, 3.8, 2.3], a: 3.3, pole: [0.9, 0.7, 0] } },
        down: { chest: [0.02, 0.12, 0.01, 0.45], sh: [0.1, 0.14], head: [0, 0.14, 0], nod: 0.55, shut: 1, pain: 0.2 },
        breath: { chest: [0, 0.14, 0, 0.35], sh: [0.16, 0.16], head: [0, 0.12, 0], nod: 0.42, shut: 1, open: 0.8 },
        // the handkerchief, and the cough
        catch: { chest: [0, -0.1, 0, 0.05], sh: [-0.2, -0.2], head: [0, -0.02, 0], nod: -0.05, pain: 0.5, gaze: [0, 0], open: 0.5 },
        overEdge: { chest: [-0.08, 0, -0.02, 0.35], sh: [-0.14, -0.1], nod: 0.3, pain: 0.7, open: 0.3, L: { at: [-1.5, 3.3, 1.5], a: 0.6, k: 0.5, pole: [-0.9, 0.55, -0.6] }, R: { at: [1.95, 5.65, 2.2], a: 2.9, k: 0.1 } },
        pocket: { chest: [-0.12, 0.12, -0.05, 0.4], sh: [0.12, -0.1], nod: 0.4, pain: 0.9, shut: 1, L: { at: [-1.3, 5.4, 0.7], a: 1.3, k: 0.5, pole: [-0.9, 0.2, -0.8] }, R: { at: [2.15, 6, 2.1], a: 2.75, k: 0.05 } },
        toMouth: { chest: [0, 0.05, 0, 0.5], sh: [-0.2, -0.16], head: [0, 0.14, 0], nod: 0.35, pain: 1, shut: 1, L: { at: [-0.12, 1.2, 1.1], a: -0.8, k: 0.8, face: 1, pole: [-0.7, 1, 0.1] }, R: { at: [2.15, 6, 2.1], a: 2.75, k: 0.05 } },
        fold: { chest: [0, 0.12, 0.01, 0.9], sh: [-0.3, -0.36], head: [0, 0.2, 0.02], nod: 0.55, pain: 1, shut: 1, L: { at: [-0.12, 1.2, 1.1], a: -0.8, k: 0.9, face: 1, pole: [-0.7, 1, 0.1] }, R: { at: [2.15, 6, 2.1], a: 2.75, k: 0.05 } },
        double: { chest: [-0.05, 0.4, 0.035, 1.5], sh: [-0.34, -0.45], head: [0, 0.34, 0.06], nod: 0.85, pain: 1, shut: 1, L: { at: [-0.12, 1.2, 1.1], a: -0.7, k: 1, face: 1, pole: [-0.8, 0.9, 0.1] }, R: { at: [2.15, 6, 2.1], a: 2.75, k: 0.2 } },
        spent: { gaze: [-0.4, 1.6], chest: [0, 0.25, 0.01, 1], sh: [0.05, -0.05], head: [0, 0.2, 0.02], nod: 0.6, pain: 0.4, shut: 1, open: 0.6, L: { at: [-0.35, 2.7, 2], a: -0.7, k: 0.7, pole: [-0.8, 0.9, 0.1] }, R: { at: [2.15, 6, 2.1], a: 2.75, k: 0.2 } },
        seen: { chest: [0, 0.2, 0, 0.8], sh: [0.16, 0.12], head: [-0.05, 0.16, -0.03], nod: 0.85, gaze: [-0.5, 1.6], open: 0.4, L: { at: [-0.6, 3.45, 2.3], a: -0.45, k: 0.45, pole: [-0.9, 0.8, 0] }, R: { at: [2.15, 6, 2.1], a: 2.75, k: 0.2 } },
        // a cough into his bare hand, and what it leaves there. The other hand stays with whatever it is doing (R is the scene's own)
        cover: { chest: [0, 0.05, 0, 0.55], sh: [-0.18, -0.16], head: [0, 0.12, 0.01], nod: 0.34, pain: 0.9, shut: 1, L: { at: [-0.08, 1.24, 1.1], a: -0.8, k: 0.75, face: 1, pole: [-0.75, 1, 0.1] } },
        coverLow: { chest: [-0.02, 0.14, 0.01, 0.85], sh: [-0.24, -0.26], head: [0, 0.2, 0.02], nod: 0.5, pain: 1, shut: 1, L: { at: [-0.08, 1.24, 1.1], a: -0.75, k: 0.85, face: 1, pole: [-0.75, 1, 0.1] } },
        coverDeep: { chest: [-0.05, 0.36, 0.035, 1.35], sh: [-0.32, -0.42], head: [0, 0.32, 0.05], nod: 0.8, pain: 1, shut: 1, L: { at: [-0.08, 1.24, 1.1], a: -0.7, k: 0.95, face: 1, pole: [-0.8, 0.9, 0.1] } },
        eased: { chest: [0, 0.2, 0.01, 0.8], sh: [0.04, -0.02], head: [0, 0.18, 0.01], nod: 0.5, pain: 0.3, shut: 1, open: 0.5, L: { at: [-0.16, 1.7, 1.5], a: -0.8, k: 0.6, face: 0.6, pole: [-0.8, 0.9, 0.1] } },
        palm: { chest: [0, 0.12, 0, 0.55], sh: [0.08, 0.08], head: [-0.05, 0.12, -0.03], nod: 0.72, gaze: [-0.3, 1.5], open: 0.3, L: { at: [-0.42, 3.0, 2.2], a: -0.95, k: 0.05, pole: [-0.9, 0.7, 0] } },
        fist: { chest: [0, 0.14, 0, 0.45], sh: [0.12, 0.1], head: [-0.03, 0.12, -0.02], nod: 0.66, gaze: [-0.3, 1.5], pain: 0.25, L: { at: [-0.45, 3.1, 2.2], a: -0.85, k: 1, pole: [-0.9, 0.7, 0] } },
        // at the bench, the knife in his hand
        carve: { chest: [0, 0.04, 0, 0.45], sh: [0.02, 0], head: [0, 0.1, 0], nod: 0.5, gaze: [0, 1.2] },
        slump: { chest: [0, 0.3, 0.02, 1], sh: [0.24, 0.2], head: [0, 0.28, 0.05], nod: 0.95, shut: 1 },
      },
      clips: { // [when, pose]; sip and reach run 0..1 over the time config.js gives them, choke in seconds of a cough of 3 s
        sip: [[0, 'rest'], [0.1, 'look'], [0.27, 'lift'], [0.4, 'lips'], [0.52, 'gulp'], [0.66, 'drain'], [0.8, 'burn'], [0.91, 'down'], [1, 'breath']],
        reach: [[0, 'rest'], [0.14, 'catch'], [0.32, 'overEdge'], [0.46, 'pocket'], [0.62, 'pocket'], [0.76, 'overEdge'], [0.96, 'toMouth']],
        choke: [[0, 'toMouth'], [0.3, 'fold'], [0.9, 'fold'], [1.3, 'double'], [2.6, 'double'], [3.3, 'spent'], [3.9, 'seen']],
      },
      // light and heavy in seconds of a cough of 1.5 s and of 3 s; after 0..1 over palmTime. 'base' is however the scene has him
      coughs: { light: [[0, 'base'], [0.3, 'cover'], [0.9, 'coverLow'], [1.25, 'coverLow'], [1.5, 'eased']], heavy: [[0, 'base'], [0.28, 'cover'], [0.9, 'coverLow'], [1.35, 'coverDeep'], [2.55, 'coverDeep'], [3, 'eased']], afterDry: [[0, 'eased'], [0.45, 'base']], after: [[0, 'eased'], [0.2, 'palm'], [0.5, 'palm'], [0.64, 'fist'], [0.9, 'base']] },
      lightHits: [[0, 0.6], [0.41, 0.85], [0.72, 0.5]],
      // carving: how far the body goes with the knife. follow: chest and head to the side of the cut; effort: the weight put behind a stroke; turn: the wrist
      carving: { follow: 0.05, roll: 0.014, head: 0.05, effort: 0.16, shoulder: 0.16, turn: 0.3, rock: 0.006 },
      under: [0.33, 0.73], // the part of reach in which his hand is behind the table's edge
      hits: [[0, 0.75], [0.47, 0.5], [0.84, 1], [1.31, 0.6], [1.68, 0.85], [2.15, 1]], // when each cough of the heavy fit is heard (sound.js), and how hard it takes him
      hit: { chest: 0.26, sh: -0.2, head: 0.24, nod: 0.4, roll: 0.02, lag: 0.05 }, // what one does to him; the head comes a moment after the chest
      breathIn: { chest: -0.16, sh: -0.14, nod: -0.22, time: 0.2 }, // and the breath snatched before it
    },
  },
  // step: half a stride; pace: the speed that stride is for (units/s), above it the stride grows; full: the speed at which the walk is whole;
  // swing: the part of a cycle a foot is in the air; rest: where the near and the far foot stand.
  people: {
    john: { // old and tired: short steps, feet that hardly leave the ground, a bent back, arms that hang
      skeleton: 'adult', hip: 80, step: 39, pace: 66, full: 55, swing: 0.37, lift: 3.4, toeOff: 0.5, strike: -0.12, armSwing: 0.26, armLoaded: 0.07, elbow: 0.2, sway: 1.6, shoulders: 2.4, dip: 1.4, settle: 0.42, rest: [5, -5],
      w: { body: 7, hip: 16, arm: 8, fore: 5.5, hand: 8, coat: 9, head: 6, can: 5 },
      poses: { //            lower back, upper back, head, knees given
        stand: { lean: 0.03, curl: 0.2, head: 0.1, crouch: 1 },
        walk: { lean: 0.1, curl: 0.24, head: 0.16, crouch: 0 },
        pour: { lean: 0.27, curl: 0.3, head: 0.3, crouch: 4 },
        putDown: { lean: 0.92, curl: 0.42, head: 0.1, crouch: 17 },
        lower: { lean: 0.6, curl: 0.24, head: -0.1, crouch: 0 }, // halfway down onto a chair, weight forward
        sit: { lean: -0.02, curl: 0.24, head: 0, crouch: 0 },
        bow: { lean: 0.16, curl: 0.5, head: 0.5, crouch: 0 },
      },
    },
    man: { // in the street and at work: a long easy stride, on his way somewhere
      skeleton: 'adult', hip: 82, step: 47, pace: 100, full: 60, swing: 0.4, lift: 5, toeOff: 0.62, strike: -0.24, armSwing: 0.36, armLoaded: 0.1, elbow: 0.24, sway: 1.4, shoulders: 2.8, dip: 1.8, settle: 0.32, rest: [6, -5],
      w: { body: 9, hip: 20, arm: 11, fore: 8, hand: 11, coat: 11, head: 9, can: 7 },
      poses: { stand: { lean: 0, curl: 0.03, head: 0, crouch: 0.4 }, walk: { lean: 0.05, curl: 0.04, head: 0, crouch: 0 } },
    },
    woman: { // under a skirt: shorter, smoother steps, the arms close
      skeleton: 'adult', hip: 82, step: 37, pace: 85, full: 55, swing: 0.38, lift: 3.4, toeOff: 0.26, strike: -0.12, armSwing: 0.2, armLoaded: 0.08, elbow: 0.3, sway: 1, shoulders: 1.8, dip: 1.1, settle: 0.34, rest: [4, -4],
      w: { body: 9, hip: 18, arm: 10, fore: 7, hand: 10, coat: 7, head: 9, can: 7 },
      poses: { stand: { lean: 0, curl: 0.02, head: 0, crouch: 0.4 }, walk: { lean: 0.03, curl: 0.03, head: 0, crouch: 0 } },
    },
    mother: { // she must not turn round: head down, no swing in her arms
      skeleton: 'adult', hip: 80.5, step: 34, pace: 80, full: 55, swing: 0.37, lift: 3, toeOff: 0.22, strike: -0.1, armSwing: 0.09, armLoaded: 0.05, elbow: 0.34, sway: 1, shoulders: 1.2, dip: 1.1, settle: 0.4, rest: [4, -4],
      w: { body: 7, hip: 16, arm: 8, fore: 6, hand: 8, coat: 7, head: 6, can: 6 },
      poses: { stand: { lean: 0, curl: 0.06, head: 0.1, crouch: 0.4 }, walk: { lean: 0.07, curl: 0.12, head: 0.2, crouch: 1 } },
    },
    young: { // John as he was: upright, light on his feet, the arms free
      skeleton: 'adult', hip: 82.2, step: 46, pace: 95, full: 55, swing: 0.41, lift: 6.5, toeOff: 0.7, strike: -0.28, armSwing: 0.46, armLoaded: 0.1, elbow: 0.34, sway: 1.2, shoulders: 3.2, dip: 2.4, settle: 0.26, rest: [6, -5],
      w: { body: 10, hip: 22, arm: 13, fore: 10, hand: 14, coat: 12, head: 11, can: 8 },
      poses: { stand: { lean: 0, curl: 0.02, head: -0.04, crouch: 0.4 }, walk: { lean: 0.05, curl: 0.02, head: -0.05, crouch: 0 }, kneel: { lean: 0.98, curl: 0.24, head: -0.2, crouch: 0 } },
    },
    wife: { // Mary grown: small quick steps, nothing heavy in them
      skeleton: 'adult', hip: 82.2, step: 34, pace: 85, full: 50, swing: 0.39, lift: 4, toeOff: 0.3, strike: -0.14, armSwing: 0.24, armLoaded: 0.08, elbow: 0.36, sway: 1, shoulders: 2, dip: 1.6, settle: 0.28, rest: [4, -4],
      w: { body: 10, hip: 20, arm: 12, fore: 9, hand: 12, coat: 8, head: 11, can: 8 },
      poses: { stand: { lean: 0, curl: 0.02, head: -0.03, crouch: 0.4 }, walk: { lean: 0.03, curl: 0.02, head: -0.04, crouch: 0 } },
    },
    child: { // quick feet, a bounce in every step
      skeleton: 'child', hip: 30, step: 17, pace: 60, full: 30, swing: 0.42, lift: 4, toeOff: 0.7, strike: -0.2, armSwing: 0.5, armLoaded: 0.2, elbow: 0.4, sway: 0.8, shoulders: 1.6, dip: 2, settle: 0.24, rest: [3.4, -3.4],
      w: { body: 12, hip: 24, arm: 14, fore: 11, hand: 14, coat: 13, head: 11, can: 9 },
      poses: { stand: { lean: 0, curl: 0, head: 0, crouch: 0.6 }, walk: { lean: 0.05, curl: 0.02, head: 0, crouch: 0 } },
    },
  },
};
// John from the sheet moves as John does; only his build differs. side: how far each shoulder is from the middle of the chest [forward, down].
RIG_DATA.people.johnArt = { ...RIG_DATA.people.john, skeleton: 'johnArt', hip: 83, rest: [1, 1], side: { near: [-12.3, 4], far: [8.6, 5] } };
// Paul, his friend and the two rich men are built as he is, and move as other men do
RIG_DATA.people.ladArt = RIG_DATA.people.stoutArt = RIG_DATA.people.mateArt = RIG_DATA.people.smithArt = RIG_DATA.people.doctorArt = RIG_DATA.people.paulArt = RIG_DATA.people.friendArt = RIG_DATA.people.ownerArt = RIG_DATA.people.buyerArt = { ...RIG_DATA.people.man, skeleton: 'johnArt', hip: 84, rest: [1, 1], side: RIG_DATA.people.johnArt.side };
// Mary and John when they were young, from sheets drawn over his as well: his build, their own way of moving
RIG_DATA.people.youngArt = RIG_DATA.people.groomArt = { ...RIG_DATA.people.young, poses: { ...RIG_DATA.people.young.poses, kneel: { lean: 0.72, curl: 0.2, head: -0.04, crouch: 0 } }, skeleton: 'johnArt', hip: 84, rest: [1, 1], side: RIG_DATA.people.johnArt.side };
RIG_DATA.people.greyArt = RIG_DATA.people.nurseArt = RIG_DATA.people.maryArt = RIG_DATA.people.brideArt = RIG_DATA.people.goldArt = RIG_DATA.people.illArt = RIG_DATA.people.fadedArt = { ...RIG_DATA.people.wife, skeleton: 'johnArt', hip: 84, side: RIG_DATA.people.johnArt.side };
