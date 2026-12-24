'use strict'

// Miniatures drawn on a 48-unit grid. Each instance owns its gradient IDs.
const item = (() => {
  let seq = 0
  const colors = {
    gold: ['#fff890','#ffce33','#ff9420'],
    bronze: ['#ffbd14','#ea7812','#ad430e'],
    ice: ['#fff','#f2fbff','#a2d4eb'],
    blue: ['#68eeff','#269aff','#355cde'],
    teal: ['#45ffe2','#08cfc4','#007599'],
    mint: ['#f5ff94','#a5ef43','#41ca57'],
    red: ['#ffafa3','#ff544f','#dc2147'],
    hot: ['#ffda27','#ff7b13','#ff3434']
  }
  const glyphs = {
    logo: `
      <path fill="@ice" d="M24 1Q35 6 43 7Q46 7 46 10V19Q46 36 26 46Q24 47 22 46Q2 36 2 19V10Q2 7 5 7Q13 6 24 1Z"/>
      <path fill="@teal" stroke="#0980a7" stroke-width="1.5" d="M24 5Q35 10 42 11V19Q42 33 24 42Q6 33 6 19V11Q13 10 24 5Z"/>
      <path fill="#073b89" opacity=".27" d="M6 22Q14 17 24 22T42 22Q41 34 24 42Q9 34 6 22Z"/>
      <path fill="white" d="M21 11H27V16H32V22H27V31Q31 30 33 27L30 26L38 23L37 32L35 30Q31 35 24 37Q17 35 13 30L11 32L10 23L18 26L15 27Q17 30 21 31V22H16V16H21Z"/>
      <path stroke="white" stroke-width="2" opacity=".55" fill="none" d="M9 17V13L16 11"/>`,
    heart: `
      <path fill="#a01547" stroke="#681933" stroke-width="2.4" d="M24 11C10 -4 -6 15 6 29Q13 38 24 45Q35 38 42 29C54 15 38 -4 24 11Z"/>
      <path fill="@red" d="M24 12C13 -2 -5 12 7 27Q13 35 24 42Q35 35 41 27C53 12 35 -2 24 12Z"/>
      <path fill="#ffb5a6" d="M4 20Q5 3 21 10Q12 2 5 12Z"/>
      <ellipse cx="12" cy="15" rx="5.6" ry="3.3" transform="rotate(-36 12 15)" fill="#fff" opacity=".86"/>
      <path d="M33 10Q38 9 40 14" stroke="#ffd8d0" stroke-width="3" fill="none"/>`,
    coin: `
      <circle cx="24" cy="25" r="22" fill="@bronze" stroke="#86410b" stroke-width="2"/>
      <circle cx="24" cy="23" r="21.5" fill="@gold"/>
      <circle cx="24" cy="23" r="16.5" fill="@bronze" stroke="#fff390" stroke-width="1.5"/>
      <circle cx="24" cy="24" r="14.8" fill="#ffae21"/>
      <path fill="#ce5a08" d="M24 11L28 21L38 22L30 29L32 39L24 34L16 39L18 29L10 22L20 21Z"/>
      <path fill="@gold" stroke="#fff5a0" stroke-width="1.6" d="M24 11L28 19L37 20L30 26L32 35L24 31L16 35L18 26L11 20L20 19Z"/>
      <path fill="none" stroke="#ffffdb" stroke-width="3.2" d="M8 12Q12 6 19 5"/>`,
    star: `
      <path fill="@bronze" stroke="#853a0a" stroke-width="2" d="M21 6Q24 0 27 6L32 16L44 18Q49 19 45 24L36 32L38 43Q38 48 33 45L24 40L15 45Q10 48 10 43L12 32L3 24Q-1 19 4 18L16 16Z"/>
      <path fill="@gold" stroke="#ffe46b" stroke-width="1.8" d="M22 4Q24 0 26 4L32 16L44 17Q48 18 44 21L34 30L37 42L24 35L11 42L14 30L4 21Q0 18 4 17L16 16Z"/>
      <path fill="#fff6ac" d="M24 5V24L17 17L5 19L16 16Z"/>
      <path fill="#ff9b0a" d="M24 24L34 30L36 40L24 34Z"/>
      <path fill="#fff" d="M22 7L20 15L17 16Z"/>`,
    fire: `
      <path fill="@hot" stroke="#a72c1c" stroke-width="2" d="M21 1Q33 6 34 19Q38 18 39 13C59 53 -4 58 7 22Q8 18 12 14Q13 21 17 21Q24 13 21 1Z"/>
      <path fill="@gold" d="M17 44Q6 37 13 25L17 30Q24 24 25 12Q32 21 30 28L35 23Q44 35 30 44Z"/>
      <path fill="#fffdb1" d="M24 27Q12 42 24 46Q34 42 29 33L26 36Z"/>
      <path fill="none" stroke="#fff69c" stroke-width="2.6" d="M25 5Q30 9 31 14"/>`,
    bolt: `
      <path fill="@bronze" stroke="#9e4709" stroke-width="2.6" d="M21 3H40L29 19H42L16 46L20 29H6Z"/>
      <path fill="@gold" stroke="#fff39a" stroke-width="1.6" d="M21 2H39L27 18H41L17 43L22 26H7Z"/>
      <path fill="#fff" d="M22 4H33L24 7L13 22Z"/>`,
    desk: `
      <g transform="rotate(-6 24 24)">
        <path stroke="#633413" stroke-width="2.4" fill="@bronze" d="M3 39V11Q3 7 7 7H18L23 12H40Q44 12 44 16V40Z"/>
        <path stroke="#df9520" stroke-width="1.5" fill="@ice" d="M9 32V8Q9 5 12 5H35L40 10V31Z"/>
        <path fill="#92bdd7" d="M33 5V12H40Z"/>
        <path fill="none" stroke="#7ab9d6" stroke-width="2.5" d="M15 12H26M15 17H32"/>
        <path fill="#e1710a" stroke="#743a0c" stroke-width="2.3" d="M3 23Q3 20 7 20H18L22 23H42Q46 23 45 27L43 39Q43 43 39 43H8Q4 43 4 40Z"/>
        <path fill="@gold" d="M3 23Q3 20 7 20H18L22 23H42Q46 23 45 27L43 37Q43 40 39 40H8Q4 40 4 37Z"/>
        <path stroke="#fffab4" stroke-width="2" fill="none" d="M6 25V23H17L21 26H42"/>
        <path fill="#fffbe4" d="M29 30H39V35H29Z"/>
      </g>`,
    upgrades: `
      <g stroke="#0f564d" stroke-width="2.2">
        <path fill="#0c906c" d="M6 34L23 23L40 34V46L23 36L6 46ZM6 16L23 4L40 16V29L23 19L6 29Z"/>
        <path fill="@mint" d="M6 32L23 20L40 32V43L23 32L6 43ZM6 14L23 2L40 14V25L23 14L6 25Z"/>
      </g>
      <path stroke="#fcffb5" stroke-width="1.8" fill="none" d="M9 15L23 5L37 15M9 33L23 23L37 33"/>
      <path fill="#fff887" d="M40 1L42 6L48 8L42 10L40 16L38 10L33 8L38 6ZM5 22L7 26L11 28L7 29L5 34L4 29L0 28L4 26Z"/>`,
    book: `
      <g transform="rotate(-9 24 24)">
        <path stroke="#0c245d" stroke-width="2.5" fill="#275dcc" d="M7 39V9Q7 4 13 4H38Q41 4 41 7V42Q41 45 38 45H13Q7 45 7 39Z"/>
        <path fill="@ice" d="M39 34V42H14Q7 42 11 35Z"/>
        <path fill="#ff6669" stroke="#9d2b45" stroke-width="1.2" d="M27 36H35V47L31 44L27 47Z"/>
        <path stroke="#12377d" stroke-width="2.1" fill="@blue" d="M7 39V8Q7 3 13 3H39Q42 3 42 6V33Q42 36 39 36H13Q8 36 7 39Z"/>
        <path stroke="#a1faff" stroke-width="2" d="M12 6H38"/>
        <path stroke="#0a54b7" stroke-width="3" d="M13 5V34"/>
        <path fill="#fff" d="M24 12H30V17H35V23H30V28H24V23H19V17H24Z"/>
      </g>`,
    trophy: `
      <path fill="#274da9" stroke="#101d51" stroke-width="2" d="M12 38H36L39 46H9Z"/>
      <path fill="@gold" d="M17 40H31V45H17ZM21 27H27Q26 34 34 36V39H14V36Q22 34 21 27Z"/>
      <path fill="none" stroke="@gold" stroke-width="4" d="M12 9H3Q2 25 17 25M36 9H45Q46 25 31 25"/>
      <path stroke="#b86014" stroke-width="2" fill="@gold" d="M10 6H38Q38 31 24 31Q10 31 10 6Z"/>
      <path fill="none" stroke="#fffcb0" stroke-width="3.4" d="M15 10Q15 20 19 24"/>
      <path fill="#f58911" d="M24 9L27 15L33 16L28 20L29 26L24 23L19 26L20 20L15 16L21 15Z"/>
      <rect x="7" y="2" width="34" height="6" rx="3" fill="@gold"/>
      <path stroke="#fff" stroke-width="2" d="M11 4H24"/>`,
    daily: `
      <g transform="rotate(5 24 24)">
        <rect x="4" y="7" width="40" height="38" rx="6" fill="#6399bf" stroke="#132e59" stroke-width="2.6"/>
        <rect x="4" y="6" width="40" height="36" rx="6" fill="@ice"/>
        <path fill="@red" d="M4 18V11Q4 6 10 6H38Q44 6 44 11V18Z"/>
        <path fill="none" stroke="#732747" stroke-width="6" d="M14 5V11M34 5V11"/>
        <path fill="none" stroke="#c3e9fd" stroke-width="4" d="M14 3V10M34 3V10"/>
        <path fill="none" stroke="#00847d" stroke-width="6" d="M15 29L21 35L33 23"/>
        <path fill="none" stroke="#12c697" stroke-width="4.3" d="M15 28L21 34L33 22"/>
      </g>`,
    hint: `
      <rect x="17" y="31" width="14" height="15" rx="5" fill="#4785aa" stroke="#203b66" stroke-width="2"/>
      <path fill="@gold" stroke="#ab540d" stroke-width="2.4" d="M17 34C17 28 9 26 9 17A15 15 0 0 1 39 17C39 26 31 28 31 34Z"/>
      <path fill="none" stroke="#fff" stroke-width="3.4" d="M15 16Q15 10 21 8"/>
      <path fill="none" stroke="#ce6512" stroke-width="2.5" d="M22 32L19 21L24 24L29 21L26 32"/>
      <path stroke="#a2e3ff" stroke-width="2.4" d="M19 37H29M20 41H28"/>
      <path fill="none" stroke="#ffae0a" stroke-width="3" d="M2 12L5 13M3 25L6 23M46 12L43 13M45 25L42 23"/>`,
    scan: `
      <path fill="none" stroke="#18345d" stroke-width="9" d="M29 29L40 40"/>
      <path fill="none" stroke="#822443" stroke-width="12" d="M35 35L41 41"/>
      <path fill="none" stroke="@red" stroke-width="8" d="M35 35L41 41"/>
      <circle cx="19" cy="19" r="17" stroke="#0b3059" stroke-width="2.5" fill="@ice"/>
      <circle cx="19" cy="19" r="13" stroke="#1b5498" stroke-width="2" fill="@blue"/>
      <path fill="white" opacity=".23" d="M8 25Q18 20 25 8Q16 4 10 10Q4 16 8 25Z"/>
      <path stroke="white" stroke-width="3.5" fill="none" d="M11 18Q12 12 18 11"/>`
  }

  return function item(name, size = 34) {
    const uid = 'harbor' + (++seq) + '-'
    const used = new Set()
    const graphic = (glyphs[name] || glyphs.logo).replace(/@(\w+)/g, (_, key) => {
      used.add(key)
      return 'url(#' + uid + key + ')'
    })
    const defs = Array.from(used, key => {
      const [a,b,c] = colors[key]
      return `<linearGradient id="${uid}${key}" x1=".3" y1="0" x2=".6" y2="1"><stop stop-color="${a}"/><stop offset=".54" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
    }).join('')
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="item item-${name}" width="${size}" height="${size}" viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${graphic}</svg>`
  }
})()
