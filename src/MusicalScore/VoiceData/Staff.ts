import {Voice} from "./Voice";
import {Instrument} from "../Instrument";
import { Tie } from "./Tie";

/** One MusicXML <line-detail>: line 1 is the bottom staff line. */
export class StaffLineDetail {
    constructor(line: number) {
        this.Line = line;
    }

    /** MusicXML line number, counting from the bottom. */
    public Line: number;
    /** print-object is yes unless the XML says no. */
    public Visible: boolean = true;
    /** Staff line width in tenths. Undefined keeps the default stroke. */
    public WidthTenths: number;
    public Color: string;
}

export class Staff {

    constructor(parentInstrument: Instrument, instrumentStaffId: number) {
        this.parentInstrument = parentInstrument;
        this.id = instrumentStaffId;
        this.audible = true;
        this.Visible = true;
        this.following = true;
    }

    public idInMusicSheet: number;
    public audible: boolean;
    public Visible: boolean;
    public following: boolean;
    public isTab: boolean = false;

    private parentInstrument: Instrument;
    private voices: Voice[] = [];
    private volume: number = 1;
    private id: number;
    private stafflineCount: number = 5;
    /** The number of staff lines the XML gives (<staff-lines>), undefined if it gives none.
     *  The percussion one-line layout keeps it, see EngravingRules.PercussionKeepXMLStafflineCount.
     */
    public xmlStafflineCount: number;
    /** The open strings of a tablature staff in halftones (like Pitch.getHalfTone()), from the lowest string (the bottom line),
     *  as the XML gives them (<staff-tuning>). Empty if it gives none. */
    public StringTuning: number[] = [];
    public hasLyrics: boolean = false;
    public openTieDict: { [_: number]: Tie } = {};
    private lineDetails: StaffLineDetail[] = [];
    /**
     * Latest MusicXML staff-size / 100 on this staff. 1 when the element is absent.
     * Each measure keeps the value that was current when it was read; see SourceMeasure.getStaffSpaceScale.
     */
    public StaffSpaceScale: number = 1;
    /**
     * Latest MusicXML staff-size@scaling / 100. When the element is present and the attribute is absent,
     * this matches StaffSpaceScale. 1 when there is no staff-size.
     */
    public NotationScale: number = 1;

    public get ParentInstrument(): Instrument {
        return this.parentInstrument;
    }
    public set ParentInstrument(value: Instrument) {
        this.parentInstrument = value;
    }
    public get Voices(): Voice[] {
        return this.voices;
    }
    public get Id(): number {
        return this.id;
    }
    public get Volume(): number {
        return this.volume;
    }
    public set Volume(value: number) {
        this.volume = value;
    }
    public get StafflineCount(): number {
        return this.stafflineCount;
    }
    public set StafflineCount(value: number) {
        this.stafflineCount = value;
    }
    public get LineDetails(): StaffLineDetail[] {
        return this.lineDetails;
    }
    /** Replaces an earlier detail for the same line. */
    public setLineDetail(detail: StaffLineDetail): void {
        this.lineDetails = this.lineDetails.filter((existing: StaffLineDetail): boolean => existing.Line !== detail.Line);
        this.lineDetails.push(detail);
    }
    /** Checks whether Staff.Visible and Staff.ParentInstrument.Visible. */
    public isVisible(): boolean {
        return this.Visible && this.ParentInstrument.Visible;
    }
}
