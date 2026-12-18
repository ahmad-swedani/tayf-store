/**
 * The bottle flying into the bag: a copy of the picture leaves where the
 * perfume is shown, shrinks along an arc and drops into the bag in the
 * header, which gives a small bounce as it lands.
 */
export interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
}

/** How big the bottle is as it drops into the bag. */
const LANDING = 22;
/** A launch from the button when the picture is out of view. */
const FROM_BUTTON = 96;
const STEPS = 12;
const DURATION = 760;

/** Gentle, so the bottle is still seen while in the air and is small only as it reaches the bag. */
const easeOut = (t: number) => 1 - (1 - t) ** 2;

/**
 * The flight as keyframes for the copy, which sits over the picture: a
 * quadratic curve whose bend rises above both ends, so a bag below the
 * picture is still reached by a lift and a drop, and a scale that only ever
 * falls, to a bottle small enough to go in.
 */
export const flightFrames = (from: Box, to: Box): { transform: string; opacity: number }[] => {
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const end = Math.min(1, LANDING / Math.max(from.width, from.height, 1));
    const lift = Math.min(180, Math.max(70, Math.hypot(dx, dy) * 0.3));
    const cx = dx * 0.5;
    const cy = Math.min(0, dy) - lift;
    return Array.from({ length: STEPS + 1 }, (_, i) => {
        const t = i / STEPS;
        const x = 2 * (1 - t) * t * cx + t * t * dx;
        const y = 2 * (1 - t) * t * cy + t * t * dy;
        const s = 1 - (1 - end) * easeOut(t);
        const opacity = t < 0.8 ? 1 : 1 - ((t - 0.8) / 0.2) * 0.6;
        return { transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`, opacity: Number(opacity.toFixed(3)) };
    });
};

/**
 * Where the flight leaves from: the picture when at least half of it is in
 * view; else a small bottle over the button that was pressed (a phone that
 * scrolled past the gallery to «أضف للسلة»); else nowhere.
 */
export const launchBox = (picture: Box, viewport: { width: number; height: number }, button: Box | null): Box | null => {
    const seenH = Math.min(picture.top + picture.height, viewport.height) - Math.max(picture.top, 0);
    const seenW = Math.min(picture.left + picture.width, viewport.width) - Math.max(picture.left, 0);
    if (picture.width > 0 && picture.height > 0 && seenH >= picture.height / 2 && seenW >= picture.width / 2) return picture;
    if (!button) return null;
    const size = Math.min(FROM_BUTTON, Math.max(button.height, 48) * 2);
    return { left: button.left + button.width / 2 - size / 2, top: button.top + button.height / 2 - size / 2, width: size, height: size };
};

const boxOf = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
};

const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && getComputedStyle(el).visibility !== 'hidden';
};

/** The bag the bottle goes into: the header's, which stays in view as the page scrolls. */
const bagTarget = () => Array.from(document.querySelectorAll('[data-bag-target]')).find(shown) || null;

/** Every bag icon gives a little bounce: the header's and the phone's bottom bar. */
const bounceBags = () => {
    document.querySelectorAll('[data-bag-target] svg').forEach((icon) => {
        icon.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(0.94)' }, { transform: 'scale(1)' }], {
            duration: 420,
            easing: 'ease-out',
        });
    });
};

/**
 * Fly the picture inside `source` into the bag. `button` is where to leave
 * from when the picture is out of view. Fewer moves asked for, or nothing
 * to fly: the bag only bounces.
 */
export function flyToBag(source: Element | null | undefined, button?: Element | null) {
    if (typeof window === 'undefined') return;
    const target = bagTarget();
    const picture = source instanceof HTMLImageElement ? source : source?.querySelector('img');
    if (!target || !picture || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof picture.animate !== 'function') {
        bounceBags();
        return;
    }
    const pictureBox = boxOf(picture);
    const from = launchBox(pictureBox, { width: window.innerWidth, height: window.innerHeight }, button ? boxOf(button) : null);
    if (!from) {
        bounceBags();
        return;
    }

    const look = getComputedStyle(picture);
    const bottle = document.createElement('img');
    bottle.src = picture.currentSrc || picture.src;
    bottle.alt = '';
    bottle.setAttribute('aria-hidden', 'true');
    // Over everything, the quick view's window included: a popover is put in the top layer above it.
    const topLayer = typeof bottle.showPopover === 'function';
    if (topLayer) bottle.setAttribute('popover', 'manual');
    Object.assign(bottle.style, {
        position: 'fixed',
        inset: 'auto',
        left: `${from.left}px`,
        top: `${from.top}px`,
        width: `${from.width}px`,
        height: `${from.height}px`,
        margin: '0',
        border: '0',
        padding: from === pictureBox ? look.padding : '4px',
        boxSizing: 'border-box',
        objectFit: 'contain',
        background: 'transparent',
        overflow: 'visible',
        // The shop's bottles are shot on white: multiplied, the white drops away over the light page, as on the cards.
        mixBlendMode: 'multiply',
        pointerEvents: 'none',
        zIndex: '2147483647',
        transformOrigin: 'center',
        willChange: 'transform, opacity',
    });
    document.body.append(bottle);
    if (topLayer) bottle.showPopover();

    const flight = bottle.animate(flightFrames(from, boxOf(target)), { duration: DURATION, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' });
    const land = () => {
        bottle.remove();
        bounceBags();
    };
    flight.finished.then(land, land);
}
