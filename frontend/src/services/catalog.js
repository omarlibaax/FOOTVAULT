/** Choices for the admin product form. Every list also lets the admin type something else. */
export const BRANDS = [
  'Nike', 'Adidas', 'Puma', 'New Balance', 'Umbro', 'Under Armour', 'Hummel', 'Kappa', 'Castore', 'Joma', 'Macron', 'Mizuno', 'Asics', 'Reebok', 'Diadora', 'Lotto',
  'Kelme', 'Errea', 'Jako', 'Le Coq Sportif', 'EA7', 'Skechers', 'Select', 'Mitre', 'Molten', 'Derbystar', 'Uhlsport', 'Reusch', 'Elite Sport', 'Fox 40', 'KICKZONE',
]

export const NATIONAL = 'National teams'

/** Leagues and their clubs. Names match the ones the shop already uses. */
export const LEAGUES = {
  'Premier League': ['Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford', 'Brighton', 'Burnley', 'Chelsea', 'Crystal Palace', 'Everton', 'Fulham', 'Leeds United', 'Liverpool', 'Man City', 'Man United', 'Newcastle', 'Nottingham Forest', 'Sunderland', 'Tottenham', 'West Ham', 'Wolves'],
  'La Liga': ['Athletic Club', 'Atletico Madrid', 'Barcelona', 'Celta Vigo', 'Espanyol', 'Getafe', 'Girona', 'Mallorca', 'Osasuna', 'Rayo Vallecano', 'Real Betis', 'Real Madrid', 'Real Sociedad', 'Sevilla', 'Valencia', 'Villarreal'],
  'Serie A': ['AC Milan', 'Atalanta', 'Bologna', 'Fiorentina', 'Inter Milan', 'Juventus', 'Lazio', 'Napoli', 'Roma', 'Torino'],
  Bundesliga: ['Bayer Leverkusen', 'Bayern Munich', 'Borussia Dortmund', 'Borussia Mönchengladbach', 'Eintracht Frankfurt', 'Freiburg', 'Hamburg', 'RB Leipzig', 'Stuttgart', 'Werder Bremen'],
  'Ligue 1': ['Lille', 'Lyon', 'Marseille', 'Monaco', 'Nice', 'PSG', 'Rennes'],
  Eredivisie: ['Ajax', 'Feyenoord', 'PSV'],
  'Primeira Liga': ['Benfica', 'Porto', 'Sporting CP'],
  'Scottish Premiership': ['Celtic', 'Rangers'],
  'Super Lig': ['Besiktas', 'Fenerbahce', 'Galatasaray'],
  'Saudi Pro League': ['Al Ahli', 'Al Hilal', 'Al Ittihad', 'Al Nassr'],
  MLS: ['Inter Miami', 'LA Galaxy', 'LAFC'],
  'Somali Premier League': ['Dekedaha', 'Elman', 'Heegan', 'Horseed', 'Mogadishu City Club'],
  'Other clubs': ['Boca Juniors', 'Flamengo', 'River Plate'],
}

export const NATIONS = [
  'Algeria', 'Argentina', 'Belgium', 'Brazil', 'Cameroon', 'Canada', 'Colombia', 'Croatia', 'Denmark', 'Djibouti', 'Egypt', 'England', 'Ethiopia', 'France', 'Germany', 'Ghana', 'Italy',
  'Ivory Coast', 'Japan', 'Kenya', 'Mexico', 'Morocco', 'Netherlands', 'Nigeria', 'Norway', 'Portugal', 'Qatar', 'Saudi Arabia', 'Scotland', 'Senegal', 'Somalia', 'South Africa', 'South Korea',
  'Spain', 'Sweden', 'Switzerland', 'Tunisia', 'Turkey', 'United States', 'Uruguay', 'Wales',
]

/** A season starts in July: in December 2026 the current one is 26/27. */
const start = new Date().getFullYear() - (new Date().getMonth() < 6 ? 1 : 0)
const season = (year) => `${String(year).slice(-2)}/${String(year + 1).slice(-2)}`
export const CURRENT_SEASON = season(start)
export const SEASONS = Array.from({ length: 13 }, (_, i) => season(start + 1 - i))

export const GROUNDS = [
  { value: 'FG', label: 'FG: dry natural grass' },
  { value: 'AG', label: 'AG: artificial grass' },
  { value: 'SG', label: 'SG: wet, soft grass' },
  { value: 'TF', label: 'TF: small turf pitch' },
  { value: 'IC', label: 'IC: indoor hall' },
]

const CLOTHES = ['S', 'M', 'L', 'XL', 'XXL']
export const SIZE_SETS = {
  Clothing: CLOTHES,
  Boot: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
  Sock: ['S', 'M', 'L', 'XL'],
  Glove: ['7', '8', '9', '10', '11'],
  'Shin guard': ['S', 'M', 'L'],
  Ball: ['Size 3', 'Size 4', 'Size 5'],
  'One size': ['One size'],
}

/** What each product type usually needs: its category and its sizes. */
const TYPES = {
  Boots: ['Football Boots', 'Boot'],
  Socks: ['Football Socks', 'Sock'],
  'Referee equipment': ['Referee Equipment', 'One size'],
  Football: ['Footballs', 'Ball'],
  'Goalkeeper gloves': ['Goalkeeper Gloves', 'Glove'],
  'Shin guards': ['Protection', 'Shin guard'],
  Bag: ['Bags & Bottles', 'One size'],
  Bottle: ['Bags & Bottles', 'One size'],
  'Training equipment': ['Training Equipment', 'One size'],
  Sportswear: ['Sportswear', 'Clothing'],
  Fitness: ['Fitness Accessories', 'One size'],
}
export const PRODUCT_TYPES = ['Jersey', ...Object.keys(TYPES)]
export const sizesFor = (type) => SIZE_SETS[type === 'Jersey' ? 'Clothing' : TYPES[type]?.[1] || 'One size']

/** Category names for a product, main category first. */
export function categoriesFor(p) {
  if (p.product_type !== 'Jersey') return TYPES[p.product_type] ? [TYPES[p.product_type][0]] : []
  const kit = `${p.kit_type} Jerseys`
  return p.team_type === 'national' ? ['National Team Jerseys', kit] : [kit, 'Club Jerseys']
}

export const jerseyName = (p) => (p.club_name ? `${p.club_name} ${p.kit_type === 'Training' ? 'Training Top' : `${p.kit_type} Jersey`} ${p.season}`.trim() : '')
