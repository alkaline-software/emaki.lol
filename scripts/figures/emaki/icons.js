import aLargeSmall from "../../../assets/icons/a-large-small.svg";
import appWindow from "../../../assets/icons/app-window.svg";
import chart from "../../../assets/icons/chart-bar.svg";
import close from "../../../assets/icons/close.svg";
import cube from "../../../assets/icons/cube.svg";
import desktop from "../../../assets/icons/device-desktop.svg";
import download from "../../../assets/icons/download.svg";
import external from "../../../assets/icons/external-link.svg";
import eye from "../../../assets/icons/eye.svg";
import eyeOff from "../../../assets/icons/eye-off.svg";
import fileCode from "../../../assets/icons/file-code.svg";
import fileText from "../../../assets/icons/file-text.svg";
import folder from "../../../assets/icons/folder.svg";
import folderOpen from "../../../assets/icons/folder-open.svg";
import gauge from "../../../assets/icons/gauge.svg";
import globe from "../../../assets/icons/globe.svg";
import handles from "../../../assets/icons/separator-vertical.svg";
import image from "../../../assets/icons/image.svg";
import key from "../../../assets/icons/key.svg";
import language from "../../../assets/icons/language.svg";
import link from "../../../assets/icons/link.svg";
import list from "../../../assets/icons/list-details.svg";
import moon from "../../../assets/icons/moon.svg";
import network from "../../../assets/icons/network.svg";
import pencil from "../../../assets/icons/pencil.svg";
import pointer from "../../../assets/icons/pointer.svg";
import rename from "../../../assets/icons/pencil-simple.svg";
import rotate from "../../../assets/icons/rotate.svg";
import scroll from "../../../assets/icons/scroll.svg";
import shield from "../../../assets/icons/shield.svg";
import sparkles from "../../../assets/icons/sparkles.svg";
import sun from "../../../assets/icons/sun.svg";
import terminal from "../../../assets/icons/terminal.svg";
import trash from "../../../assets/icons/trash.svg";
import typography from "../../../assets/icons/typography.svg";
import unlink from "../../../assets/icons/unlink.svg";

/**
 * The app's own icons as the figures draw them: each file's strokes as one
 * path in a 24-unit box, read from assets/icons/ as the figures are
 * bundled (scripts/figures/build.sh), so a drawing's icon is the page's.
 * What a file masks is left out, since a path has no mask: the sheet behind
 * in the files' and the copy's is drawn here as far as the one before it
 * leaves it in sight.
 */
const strokes = (svg) => [...svg.replace(/<defs>[\s\S]*?<\/defs>/g, "").matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join("");

export const ICONS = Object.fromEntries(Object.entries({
  aLargeSmall, appWindow, chart, close, cube, desktop, download, external, eye, eyeOff, fileCode, fileText, folder, folderOpen, gauge, globe, handles,
  image, key, language, link, list, moon, network, pencil, pointer, rename, rotate, scroll, shield, sparkles, sun, terminal, trash, typography, unlink,
}).map(([name, svg]) => [name, strokes(svg)]));

const FRONT = "M8 10.5C8 8.643 8 7.464 8.732 6.732C9.464 6 10.643 6 12.5 6L15.5 6C17.357 6 18.536 6 19.268 6.732C20 7.464 20 8.643 20 10.5L20 17.5C20 19.357 20 20.536 19.268 21.268C18.536 22 17.357 22 15.5 22L12.5 22C10.643 22 9.464 22 8.732 21.268C8 20.536 8 19.357 8 17.5Z";
ICONS.files = "M4.9 17.4C4.84 17.36 4.78 17.31 4.732 17.268C4 16.536 4 15.357 4 13.5L4 6.5C4 4.643 4 3.464 4.732 2.732C5.464 2 6.643 2 8.5 2L11.5 2C13.357 2 14.536 2 15.268 2.732C15.33 2.79 15.38 2.85 15.43 2.92" + FRONT + "M12 12L16 12M12 16L14.4 16";
ICONS.copy = "M6.2 14.98C4.96 14.92 4.27 14.8 3.732 14.268C3 13.536 3 12.357 3 10.5L3 7.5C3 5.643 3 4.464 3.732 3.732C4.464 3 5.643 3 7.5 3L10.5 3C12.357 3 13.536 3 14.268 3.732C14.8 4.27 14.92 4.96 14.98 6.2M9 13.5C9 11.643 9 10.464 9.732 9.732C10.464 9 11.643 9 13.5 9L16.5 9C18.357 9 19.536 9 20.268 9.732C21 10.464 21 11.643 21 13.5L21 16.5C21 18.357 21 19.536 20.268 20.268C19.536 21 18.357 21 16.5 21L13.5 21C11.643 21 10.464 21 9.732 20.268C9 19.536 9 18.357 9 16.5Z";
/** All Sessions, Agents and Usage as the sidebar's small card has them, a few pixels high in most figures: the scroll without its lines and the bars as strokes, so each is still itself there. */
export const PAGES = [strokes(scroll).split("M10.25 7.5")[0], ICONS.sparkles, "M4.5 20.5V14M12 20.5V4M19.5 20.5V9.5"];
