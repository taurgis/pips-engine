/**
 * The short side of the screen says what kind of device it is, not the height of the page: a
 * tablet on its side with the browser's bars can leave little more than 500 px. The page has to
 * be wider than the screen's short side too, so that a keyboard that makes an upright page low
 * does not count.
 *
 * @param {{ coarse: boolean, width: number, height: number, screenWidth: number, screenHeight: number }} view
 *   `coarse`: fingers, not a mouse. `width` and `height`: the page. `screen…`: the whole screen.
 */
export function isSideways({ coarse, width, height, screenWidth, screenHeight }: {
    coarse: boolean;
    width: number;
    height: number;
    screenWidth: number;
    screenHeight: number;
}): boolean;
