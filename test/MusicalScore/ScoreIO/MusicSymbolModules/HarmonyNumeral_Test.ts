import { expect } from "vitest";
import { OpenSheetMusicDisplay } from "../../../../src/OpenSheetMusicDisplay/OpenSheetMusicDisplay";
import { TestUtils } from "../../../Util/TestUtils";
import { ChordSymbolContainer, HarmonyArrangement, HarmonyChord } from "../../../../src/MusicalScore/VoiceData/ChordSymbolContainer";
import { ChordSymbolEnum } from "../../../../src/MusicalScore/VoiceData/ChordSymbolContainer";
import { KeyInstruction } from "../../../../src/MusicalScore/VoiceData/Instructions/KeyInstruction";
import { NoteEnum } from "../../../../src/Common/DataObjects/Pitch";
import { MusicSheet } from "../../../../src/MusicalScore/MusicSheet";
import { SourceMeasure } from "../../../../src/MusicalScore/VoiceData/SourceMeasure";
import { GraphicalChordSymbolContainer } from "../../../../src/MusicalScore/Graphical/GraphicalChordSymbolContainer";

describe("Harmony numerals", () => {
    function chordContainers(sheet: MusicSheet): ChordSymbolContainer[] {
        const chords: ChordSymbolContainer[] = [];
        for (const measure of sheet.SourceMeasures) {
            const sourceMeasure: SourceMeasure = measure;
            for (const column of sourceMeasure.VerticalSourceStaffEntryContainers) {
                for (const entry of column?.StaffEntries ?? []) {
                    for (const chord of entry?.ChordContainers ?? []) {
                        if (chord) {
                            chords.push(chord);
                        }
                    }
                }
            }
        }
        return chords;
    }

    function drawnText(osmd: OpenSheetMusicDisplay): string {
        osmd.render();
        const labels: string[] = osmd.GraphicSheet.MeasureList
            .flatMap(measures => measures[0].staffEntries)
            .flatMap((entry): GraphicalChordSymbolContainer[] => entry.graphicalChordContainers)
            .map((chord: GraphicalChordSymbolContainer) => chord.GraphicalLabel.Label.text);
        return labels.join("\n");
    }

    it("draws stacked numerals diagonally, with inversion text and a bass separator", async () => {
        const osmd: OpenSheetMusicDisplay = TestUtils.createOpenSheetMusicDisplay(TestUtils.getDivElement(document));
        await osmd.load(TestUtils.getScore("test_mxl4_numeral.musicxml"));
        const chord: ChordSymbolContainer = chordContainers(osmd.Sheet)[0];
        expect(chord.Arrangement).to.equal(HarmonyArrangement.Diagonal);
        expect(chord.NumeralText).to.equal("V");
        expect(chord.HarmonyChords.map(part => part.NumeralText)).to.deep.equal(["V", "ii"]);
        const first: HarmonyChord = chord.HarmonyChords[0];
        expect(first.NumeralAlter).to.equal(0);
        expect(first.NumeralFifths).to.equal(-1);
        expect(first.NumeralMode).to.equal("major");
        expect(first.NumeralKeyPrint).to.equal(true);
        expect(first.InversionText).to.equal("6");
        expect(first.BassSeparator).to.equal("on");
        expect(first.BassArrangement).to.equal(HarmonyArrangement.Horizontal);
        expect(first.BassPitch.FundamentalNote).to.equal(NoteEnum.G);

        expect(drawnText(osmd)).to.equal("bV6 on G\n/ ii");
        osmd.clear();
    });

    function numeralWithInversion(inversion: string): string {
        return `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Melody</part-name></score-part></part-list>
  <part id="P1"><measure number="1">
    <attributes><divisions>1</divisions><key><fifths>0</fifths></key>
      <time><beats>4</beats><beat-type>4</beat-type></time>
      <clef><sign>G</sign><line>2</line></clef></attributes>
    <harmony>
      <numeral><numeral-root text="V">5</numeral-root></numeral>
      <kind>major</kind>
      ${inversion}
    </harmony>
    <note><pitch><step>G</step><octave>4</octave></pitch><duration>4</duration><type>whole</type></note>
  </measure></part>
</score-partwise>`;
    }

    it("prints inversion text on a plain numeral, and skips the number when text is absent", async () => {
        const withText: OpenSheetMusicDisplay = TestUtils.createOpenSheetMusicDisplay(TestUtils.getDivElement(document));
        await withText.load(numeralWithInversion('<inversion text="6">1</inversion>'));
        const printed: ChordSymbolContainer = chordContainers(withText.Sheet)[0];
        expect(printed.HarmonyChords[0].InversionText).to.equal("6");
        expect(drawnText(withText)).to.equal("V6");
        withText.clear();

        const withoutText: OpenSheetMusicDisplay = TestUtils.createOpenSheetMusicDisplay(TestUtils.getDivElement(document));
        await withoutText.load(numeralWithInversion("<inversion>1</inversion>"));
        const silent: ChordSymbolContainer = chordContainers(withoutText.Sheet)[0];
        expect(silent.NumeralText).to.equal("V");
        expect(silent.HarmonyChords).to.deep.equal([]);
        expect(drawnText(withoutText)).to.equal("V");
        withoutText.clear();
    });

    it("still draws a deprecated function, and warns", async () => {
        const warnings: string[] = TestUtils.catchLogs();
        const osmd: OpenSheetMusicDisplay = TestUtils.createOpenSheetMusicDisplay(TestUtils.getDivElement(document));
        try {
            await osmd.load(TestUtils.getScore("test_mxl4_function.musicxml"));
            const chord: ChordSymbolContainer = chordContainers(osmd.Sheet)[0];
            expect(chord.FunctionText).to.equal("V");
            expect(drawnText(osmd)).to.equal("V7");
            expect(warnings.some(warning => warning.includes("<function>") && warning.includes("deprecated"))).to.equal(true);
        } finally {
            osmd.clear();
        }
    });

    it("places the next numeral to the right, or below a horizontal line", () => {
        const container: ChordSymbolContainer = new ChordSymbolContainer(undefined, ChordSymbolEnum.none, undefined, [], undefined);
        const first: HarmonyChord = new HarmonyChord();
        first.NumeralText = "V";
        const second: HarmonyChord = new HarmonyChord();
        second.NumeralText = "ii";
        container.HarmonyChords = [first, second];
        const key: KeyInstruction = new KeyInstruction();

        container.Arrangement = HarmonyArrangement.Horizontal;
        expect(ChordSymbolContainer.calculateChordText(container, 0, key)).to.equal("V / ii");
        container.Arrangement = HarmonyArrangement.Vertical;
        expect(ChordSymbolContainer.calculateChordText(container, 0, key)).to.equal("V\n—\nii");
    });
});
