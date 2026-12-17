import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const beat = 'Play Pause SkipForward SkipBack ArrowLeft ArrowRight CaretLeft CaretRight CaretDown X Check CheckCircle LockSimple LockSimpleOpen ArrowCounterClockwise ArrowClockwise Question SlidersHorizontal GearSix MusicNotes Plus Minus TShirt CoatHanger SpeakerHigh SpeakerSlash House Clock VinylRecord Headphones Playlist HandTap Keyboard Trophy Star Metronome Sparkle Lightning Waveform MicrophoneStage CornersOut CornersIn Medal Crown Heart Disc MusicNote Confetti ChartBar Equalizer PianoKeys SpeakerSimpleHigh FlagCheckered Scales Sliders List MagnifyingGlass Timer CursorClick GameController Info Repeat ShootingStar DotsThree'.split(' ');
const cloud = 'ArrowRight CaretRight CaretLeft ArrowLeft ArrowClockwise ArrowCounterClockwise ArrowUp ArrowDown ArrowUpRight X Check CheckCircle Plus Minus Star Heart Lightning Sparkle Sun Moon Wind CalendarDots CalendarCheck CalendarStar Cloud CloudRain CloudSun Compass CompassRose MapTrifold Gear GearSix EnvelopeSimple Envelope EnvelopeOpen PaperPlaneTilt Mailbox Medal Trophy Crown Certificate Ticket MusicNotes SpeakerHigh SpeakerSlash CornersOut CornersIn Play Pause House UserCircle Users PencilSimple DownloadSimple UploadSimple Trash FloppyDisk Sneaker TShirt BaseballCap Handbag CoatHanger MagicWand Shuffle LockSimple LockSimpleOpen MagnifyingGlass Gift BookOpen Notebook Books Stamp Camera Package Flag Clock Timer Info Question GameController Backpack Leaf Snowflake Flower Waves Bird SealCheck Path Drop Mouse CursorClick DotsThree HandTap SunHorizon Keyboard Record Coins Smiley MapPin NavigationArrow CloudArrowUp'.split(' ');

// Both interfaces use Phosphor. One uses an SVG symbol sheet and the other
// clones individual shapes by their data-i attribute.
export async function symbols(game) {
  const concert = game === 'beat-show';
  const markup = [];
  for (const name of (concert ? beat : cloud)) {
    const mod = await import('@phosphor-icons/react/dist/ssr/' + name);
    const strong = /^(Check|X|Plus|Minus|Caret|Arrow|Corners|List)/.test(name);
    const weights = concert ? [strong ? 'bold' : 'fill'] : ['bold', 'fill'];
    for (const weight of weights) {
      const attrs = concert ? {'aria-hidden': 'true'} :
        {focusable: 'false', 'data-i': name + (weight === 'fill' ? 'F' : '')};
      const svg = renderToStaticMarkup(createElement(mod[name], {size: '1em', weight, ...attrs}));
      markup.push(concert ? '<symbol id="i-' + name + '" viewBox="0 0 256 256">' +
        svg.slice(svg.indexOf('>') + 1, -6) + '</symbol>' : svg);
    }
  }
  return markup.join(' ');
}
