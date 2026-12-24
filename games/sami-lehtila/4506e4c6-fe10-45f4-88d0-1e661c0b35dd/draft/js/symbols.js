// The ticket's pictures, each on a 60 x 60 square.
const icon = (body) => `<svg viewBox="0 0 60 60" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const SYMBOLS = {
  gift: icon(`<path d="M30 18C20 2 8 8 14 16C18 20 26 19 30 18C34 19 42 20 46 16C52 8 40 2 30 18Z" fill="#ffd27a" stroke="#d99a3c" stroke-width="2.5"/>
    <rect x="8" y="26" width="44" height="29" rx="3" fill="#c9293a"/><rect x="8" y="26" width="44" height="5" fill="#0002"/><rect x="5" y="17" width="50" height="11" rx="3" fill="#de3c4d"/>
    <rect x="25" y="28" width="10" height="27" fill="#ffd27a"/><rect x="25" y="17" width="10" height="11" fill="#ffe09b"/>`),
  tree: icon(`<rect x="26" y="48" width="8" height="9" rx="1.5" fill="#7a4a2c"/><path d="M30 26C37 38 45 44 53 47Q30 55 7 47C15 44 23 38 30 26Z" fill="#1f6b41"/>
    <path d="M30 16C36 27 42 32 48 35Q30 42 12 35C18 32 24 27 30 16Z" fill="#2c8451"/><path d="M30 7C34 16 39 20 43 23Q30 28 17 23C21 20 26 16 30 7Z" fill="#3a9d63"/>
    <path d="M18 24Q30 31 41 34M13 37Q28 47 46 47" fill="none" stroke="#ffd27a" stroke-width="2"/>
    <circle cx="25" cy="33" r="2.6" fill="#de3c4d"/><circle cx="38" cy="42" r="2.6" fill="#4fb4ff"/><circle cx="20" cy="45" r="2.6" fill="#ffc83d"/><circle cx="32" cy="21" r="2.2" fill="#ff8ad1"/>
    <path d="M30 1L32 5.500L37 6L33.300 9.200L34.400 14L30 11.500L25.600 14L26.700 9.200L23 6L28 5.500Z" fill="#ffc83d"/>`),
  bauble: icon(`<path d="M30 12V7M27 6a3 3 0 1 1 6 0" fill="none" stroke="#a87a2b" stroke-width="2.5"/><rect x="24" y="10" width="12" height="7" rx="2" fill="#e9b04f"/>
    <circle cx="30" cy="36" r="20" fill="#2f6fcf"/><path d="M10.500 32Q30 42 49.500 32L49.800 40Q30 50 10.200 40Z" fill="#fff6e3"/>
    <path d="M13 38L19 41L25 39.500L31 43L37 39.500L43 41L48 38" fill="none" stroke="#c9293a" stroke-width="2.4"/><path d="M17 28Q20 21 27 19" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.500"/>`),
  bell: icon(`<circle cx="30" cy="48" r="6" fill="#b87a22"/><path d="M30 12C17 12 17 26 15 35C14 41 9 42 9 46Q30 53 51 46C51 42 46 41 45 35C43 26 43 12 30 12Z" fill="#ffc83d"/>
    <path d="M11 43Q30 50 49 43" fill="none" stroke="#d99a3c" stroke-width="3"/><path d="M22 34Q22 22 27 18" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3.500"/>
    <path d="M30 13C22 2 12 6 16 12C19 16 26 15 30 13C34 15 41 16 44 12C48 6 38 2 30 13Z" fill="#de3c4d" stroke="#a81f30" stroke-width="1.500"/><circle cx="30" cy="12.500" r="3.500" fill="#a81f30"/>`),
  gingerbread: icon(`<path d="M21 27L10 31M39 27L50 31M25 42L20 52M35 42L40 52" stroke="#b8743a" stroke-width="11" fill="none"/><circle cx="30" cy="16" r="12" fill="#b8743a"/>
    <path d="M20 25H40L39 45H21Z" fill="#b8743a" stroke="#b8743a" stroke-width="3"/><circle cx="25.500" cy="14.500" r="1.900" fill="#3a2015"/><circle cx="34.500" cy="14.500" r="1.900" fill="#3a2015"/>
    <path d="M25 20Q30 24 35 20M8 27L11 35M52 27L49 35M15 50L23 54M45 50L37 54" fill="none" stroke="#fff6e3" stroke-width="2.200"/>
    <circle cx="30" cy="31" r="2.300" fill="#de3c4d"/><circle cx="30" cy="39" r="2.300" fill="#2c8451"/>`),
  snowman: icon(`<path d="M18 38L7 30M42 38L53 30" stroke="#7a4a2c" stroke-width="2.500"/><circle cx="30" cy="43" r="14.500" fill="#fff" stroke="#9db4dc" stroke-width="2"/><circle cx="30" cy="22" r="10.500" fill="#fff" stroke="#9db4dc" stroke-width="2"/>
    <rect x="22" y="3" width="16" height="10" rx="1.500" fill="#2a2f45"/><path d="M17 13.500H43" stroke="#2a2f45" stroke-width="3.500"/><path d="M22 10.500H38" stroke="#de3c4d" stroke-width="2.500" stroke-linecap="butt"/>
    <circle cx="26" cy="20" r="1.600" fill="#2a2f45"/><circle cx="34" cy="20" r="1.600" fill="#2a2f45"/><path d="M30 22.500L39 25L30 26Z" fill="#ff8f3a"/>
    <path d="M20.500 30Q30 36 39.500 30M36 32L38 43" fill="none" stroke="#de3c4d" stroke-width="4.500"/><circle cx="28" cy="42" r="1.700" fill="#2a2f45"/><circle cx="28" cy="49" r="1.700" fill="#2a2f45"/>`),
  candle: icon(`<circle cx="30" cy="14" r="12" fill="#ffc83d" opacity=".28"/><rect x="23" y="24" width="14" height="25" rx="2" fill="#de3c4d"/><path d="M23 26Q23 23 26 23H34Q37 23 37 26V31Q35 35 33.500 30Q31 28 30 34Q28.500 38 27 31Q25 28 23 31Z" fill="#ffb3b9"/>
    <path d="M30 23V18" stroke="#3a2015" stroke-width="2"/><path d="M30 4C36 11 36 19 30 20C24 19 24 11 30 4Z" fill="#ff9d2e"/><path d="M30 11C33 15 32.500 19 30 19C27.500 19 27 15 30 11Z" fill="#fff3b0"/>
    <path d="M30 49C22 40 11 42 7 49C14 55 24 55 30 49C38 40 49 42 53 49C46 55 36 55 30 49Z" fill="#2c8451"/><circle cx="26" cy="49" r="3.200" fill="#c9293a"/><circle cx="33" cy="51" r="3.200" fill="#c9293a"/><circle cx="31" cy="46" r="3.200" fill="#e5475a"/>`),
  star: icon(`<path d="M30 5L37.500 21.500L55 23.500L42 35.500L45.500 53L30 44.300L14.500 53L18 35.500L5 23.500L22.500 21.500Z" fill="#ffc83d" stroke="#e09a2b" stroke-width="3"/>
    <path d="M30 5V32L22.500 21.500ZM55 23.500L30 32L37.500 21.500ZM45.500 53L30 32L42 35.500ZM14.500 53L30 32L30 44.300ZM5 23.500L30 32L18 35.500Z" fill="#fff" opacity=".45"/>`),
  cane: icon(`<path d="M22 53V21C22 5 45 5 45 21V25" fill="none" stroke="#c4ccd8" stroke-width="13"/><path d="M22 53V21C22 5 45 5 45 21V25" fill="none" stroke="#fff" stroke-width="10.500"/>
    <path d="M22 53V21C22 5 45 5 45 21V25" fill="none" stroke="#de3c4d" stroke-width="10.500" stroke-dasharray="6 7" stroke-linecap="butt"/>
    <path d="M22 37C13 29 7 34 10 39C13 43 19 40 22 37C25 40 31 43 34 39C37 34 31 29 22 37Z" fill="#2c8451"/><circle cx="22" cy="37" r="3" fill="#1f6b41"/>`),
};
