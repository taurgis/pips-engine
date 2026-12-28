/**
 * @param {Object} of
 * @param {any} of.renderer after `splitByKind`
 * @param {any} of.scene
 * @param {any} of.camera
 * @param {{ actor: any, scene: any }} of.ink
 * @param {boolean} [of.fresh] the lines take the hue of the figure
 */
export function createPlaces({ renderer, scene, camera, ink, fresh }: {
    renderer: any;
    scene: any;
    camera: any;
    ink: {
        actor: any;
        scene: any;
    };
    fresh?: boolean;
}): {
    set: (place?: Place | null) => void;
    /** "Extra clear": applies to the place that is set now, and to those after it. @param {boolean} on */
    setExtraClear(on: boolean): void;
};
export type Place = {
    /**
     * what the figures stand on: `light` (a mat, ice, a pale tunnel) makes
     * their line darker and thicker, `dark` (a wreck, a roof, a pond) puts a light edge round it
     */
    floor?: "light" | "dark";
    /**
     * changes to that: the width of the
     * line, the width of the light edge, and how far back in depth the edge lies (0.02 at most where
     * figures overlap)
     */
    line?: {
        width?: number;
        edge?: number;
        back?: number;
    };
    /**
     * the surroundings: what scenery goes towards (paler by day, darker by night), how far (0 to 1), how much of
     * its colour it loses (0 to 1), the corners of the board in the world (outside them it mists; an empty list: everywhere) and over how
     * many CSS px it comes up. Only materials `withMist` has seen take it.
     */
    mist?: {
        color?: string;
        strength?: number;
        grey?: number;
        around?: number[][];
        soft?: number;
    };
    /**
     * what "Extra clear" changes of that mist: corners that lie closer
     * round the board, a colour that sets the pieces off better
     */
    extraMist?: Place["mist"];
    /**
     * the light from below
     */
    below?: any;
};
