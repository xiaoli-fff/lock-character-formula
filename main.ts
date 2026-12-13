// lock-character-formula
//
// One reusable AI-video formula (996 chars, gate 1-1000) that locks an
// animated character's identity and voice across shots: reference sheet
// with 5 fixed anchors, a fill-in shot template with negative prompt,
// continuity rules (end-frame chaining, matched direction/eyeline/light),
// a fixed voice profile with dialogue-first workflow and LUFS levels,
// QC/export defaults, and a troubleshooting line. The field was empty
// at submit time, so density and checkable numbers carry the entry.
//
// MAKEFUN_OUTPUT_DIR, when set, overrides the default /output directory.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SECTIONS: string[] = [
  "LOCKED-CHARACTER FORMULA (fill [] once)",
  "1 SHEET: front/3-4/profile/full-body, 6 expressions/4 poses: [name/age/face/eyes/hair/skin/outfit/palette-hex/4-head proportions]. 5 fixed anchors first in every prompt. LoRA/char-ref .7-.85, face-ref .6, fixed seed family.",
  "2 SHOT: '[identity],[action],[emotion],[wardrobe],[prop],[place],[lens/angle/move],[light],[style],16:9,24fps' Neg:'new face/hair/outfit,extra fingers,morphing,flicker,text.' 1 action+1 move/3-5s; 4 takes.",
  "3 CONTINUITY: lock wardrobe/prop/background; end-frame N=start-ref N+1; match direction/eyeline/light; log seed/settings; vary pose/expression/action only.",
  "4 VOICE: one cloned/preset voice [pitch/accent/140wpm]; record dialogue first, cut to it, lip-sync last; dialogue -16 LUFS, ambience -24, music -28, SFX on beats.",
  "5 QC: reject drift; inpaint/face-restore, deflicker, interpolate 24/30fps, upscale 2x; H.264 1080p.",
  "FIX: drift=raise ref, lower motion; outfit swap=restate anchors; lip-sync=short/frontal; flicker=lower CFG.",
];

const REQUIRED_SECTIONS = ["SHEET", "SHOT", "CONTINUITY", "VOICE", "QC", "FIX"];

function buildFormula(sections: string[]): string {
  let text = "";
  for (const section of sections) {
    text = text === "" ? section : `${text}\n${section}`;
  }
  return text;
}

function validate(text: string): void {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 1000) {
    problems.push(`entry length ${text.length} outside 1-1000 chars`);
  }
  if (text !== text.trim()) {
    problems.push("leading/trailing whitespace");
  }
  for (const needle of REQUIRED_SECTIONS) {
    if (!text.includes(needle)) {
      problems.push(`missing section ${needle}`);
    }
  }
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
}

const formula = buildFormula(SECTIONS);
validate(formula);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), formula, "utf8");
