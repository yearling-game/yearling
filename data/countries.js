/* Countries. wage scales pay and prices, tax is the main income tax rate.
   royal: has a monarchy. death: has the death penalty. samesex: same-sex marriage is legal.
   freecare: public health care. freeuni: free university. pension: state pension.
   names: which name list in data/names.js to use. Amounts in the game are shown in dollars. */
Y.def('countries', {
  usa: { name: 'United States', flag: '🇺🇸', cities: ['Columbus', 'Tulsa', 'Sacramento', 'Pittsburgh', 'Boise', 'Atlanta', 'Phoenix', 'Boston', 'Detroit', 'Austin', 'Omaha', 'Reno'], wage: 1, tax: .24, death: true, samesex: true, pension: true, names: 'usa', drink: 21, estate: .4 },
  canada: { name: 'Canada', flag: '🇨🇦', cities: ['Halifax', 'Winnipeg', 'Calgary', 'Ottawa', 'Victoria', 'Saskatoon'], wage: .9, tax: .3, samesex: true, freecare: true, pension: true, names: 'usa', drink: 19 },
  uk: { name: 'United Kingdom', flag: '🇬🇧', cities: ['Leeds', 'Bristol', 'Glasgow', 'Norwich', 'Cardiff', 'Belfast', 'York'], wage: .85, tax: .3, royal: true, samesex: true, freecare: true, pension: true, names: 'uk', drink: 18, estate: .4 },
  ireland: { name: 'Ireland', flag: '🇮🇪', cities: ['Cork', 'Galway', 'Limerick', 'Dublin'], wage: .9, tax: .32, samesex: true, freecare: true, pension: true, names: 'uk', drink: 18 },
  france: { name: 'France', flag: '🇫🇷', cities: ['Lyon', 'Lille', 'Nantes', 'Toulouse', 'Rouen', 'Marseille'], wage: .85, tax: .33, samesex: true, freecare: true, freeuni: true, pension: true, names: 'fr', drink: 18 },
  germany: { name: 'Germany', flag: '🇩🇪', cities: ['Leipzig', 'Bremen', 'Dresden', 'Cologne', 'Hanover'], wage: .9, tax: .35, samesex: true, freecare: true, freeuni: true, pension: true, names: 'de', drink: 16 },
  spain: { name: 'Spain', flag: '🇪🇸', cities: ['Valencia', 'Bilbao', 'Seville', 'Zaragoza', 'Málaga'], wage: .65, tax: .3, royal: true, samesex: true, freecare: true, pension: true, names: 'es', drink: 18 },
  italy: { name: 'Italy', flag: '🇮🇹', cities: ['Turin', 'Bologna', 'Naples', 'Verona', 'Palermo'], wage: .7, tax: .33, freecare: true, pension: true, names: 'it', drink: 18 },
  netherlands: { name: 'Netherlands', flag: '🇳🇱', cities: ['Utrecht', 'Groningen', 'Eindhoven', 'Leiden'], wage: .9, tax: .37, royal: true, samesex: true, freecare: true, pension: true, names: 'de', drink: 18 },
  sweden: { name: 'Sweden', flag: '🇸🇪', cities: ['Malmö', 'Uppsala', 'Gothenburg', 'Umeå'], wage: .85, tax: .4, royal: true, samesex: true, freecare: true, freeuni: true, pension: true, names: 'nordic', drink: 18 },
  norway: { name: 'Norway', flag: '🇳🇴', cities: ['Bergen', 'Trondheim', 'Tromsø', 'Stavanger'], wage: 1.05, tax: .38, royal: true, samesex: true, freecare: true, freeuni: true, pension: true, names: 'nordic', drink: 18 },
  mexico: { name: 'Mexico', flag: '🇲🇽', cities: ['Puebla', 'Monterrey', 'Oaxaca', 'Mérida', 'Tijuana', 'León'], wage: .3, tax: .2, samesex: true, pension: true, names: 'es', drink: 18 },
  brazil: { name: 'Brazil', flag: '🇧🇷', cities: ['Recife', 'Curitiba', 'Salvador', 'Fortaleza', 'Belém'], wage: .3, tax: .22, samesex: true, freecare: true, pension: true, names: 'pt', drink: 18 },
  argentina: { name: 'Argentina', flag: '🇦🇷', cities: ['Rosario', 'Mendoza', 'Córdoba', 'La Plata'], wage: .3, tax: .25, samesex: true, freecare: true, freeuni: true, pension: true, names: 'es', drink: 18 },
  japan: { name: 'Japan', flag: '🇯🇵', cities: ['Sapporo', 'Sendai', 'Fukuoka', 'Nagoya', 'Kobe'], wage: .8, tax: .3, royal: true, death: true, freecare: true, pension: true, names: 'jp', drink: 20 },
  southkorea: { name: 'South Korea', flag: '🇰🇷', cities: ['Busan', 'Daegu', 'Incheon', 'Gwangju'], wage: .7, tax: .28, freecare: true, pension: true, names: 'kr', drink: 19 },
  india: { name: 'India', flag: '🇮🇳', cities: ['Pune', 'Jaipur', 'Lucknow', 'Kochi', 'Indore'], wage: .15, tax: .2, death: true, names: 'in', drink: 21 },
  nigeria: { name: 'Nigeria', flag: '🇳🇬', cities: ['Ibadan', 'Enugu', 'Kano', 'Port Harcourt'], wage: .12, tax: .2, death: true, names: 'ng', drink: 18 },
  southafrica: { name: 'South Africa', flag: '🇿🇦', cities: ['Durban', 'Pretoria', 'Gqeberha', 'Bloemfontein'], wage: .35, tax: .3, samesex: true, pension: true, names: 'za', drink: 18 },
  australia: { name: 'Australia', flag: '🇦🇺', cities: ['Adelaide', 'Hobart', 'Perth', 'Brisbane', 'Darwin'], wage: 1, tax: .3, samesex: true, freecare: true, pension: true, names: 'uk', drink: 18 },
  newzealand: { name: 'New Zealand', flag: '🇳🇿', cities: ['Dunedin', 'Wellington', 'Christchurch', 'Hamilton'], wage: .85, tax: .3, samesex: true, freecare: true, pension: true, names: 'uk', drink: 18 },
  egypt: { name: 'Egypt', flag: '🇪🇬', cities: ['Alexandria', 'Giza', 'Luxor', 'Aswan'], wage: .1, tax: .2, death: true, names: 'ar', drink: 21 },
  thailand: { name: 'Thailand', flag: '🇹🇭', cities: ['Chiang Mai', 'Khon Kaen', 'Hat Yai', 'Phuket'], wage: .2, tax: .2, royal: true, death: true, samesex: true, names: 'th', drink: 20 },
  monaco: { name: 'Monaco', flag: '🇲🇨', cities: ['Monte Carlo', 'Fontvieille'], wage: 1.6, tax: 0, royal: true, freecare: true, pension: true, names: 'fr', drink: 18 }
});
