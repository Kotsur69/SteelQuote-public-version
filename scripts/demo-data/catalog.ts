// Fictional reference data for the demo generator: companies, places, people and the short
// texts salespeople and approvers type. Every company and person here is invented; e-mail
// addresses use the reserved example.com domain and phone numbers the unassigned +48 000
// prefix, so nothing points at a real party.

import type { SteelType } from '@/lib/calculatorData';

export type FlowCode = 'FLOW1' | 'FLOW2';

export interface City {
  name: string;
  postalCode: string;
  /** Approximate road distance from the Krakow dispatch point, km. */
  distanceKm: number;
}

export const CITIES: Record<string, City> = {
  Krakow: { name: 'Kraków', postalCode: '31-587', distanceKm: 14 },
  Tarnow: { name: 'Tarnów', postalCode: '33-100', distanceKm: 86 },
  Katowice: { name: 'Katowice', postalCode: '40-203', distanceKm: 80 },
  Gliwice: { name: 'Gliwice', postalCode: '44-100', distanceKm: 105 },
  Bielsko: { name: 'Bielsko-Biała', postalCode: '43-300', distanceKm: 92 },
  NowySacz: { name: 'Nowy Sącz', postalCode: '33-300', distanceKm: 102 },
  Kielce: { name: 'Kielce', postalCode: '25-659', distanceKm: 118 },
  Czestochowa: { name: 'Częstochowa', postalCode: '42-202', distanceKm: 148 },
  Rzeszow: { name: 'Rzeszów', postalCode: '35-232', distanceKm: 168 },
  Opole: { name: 'Opole', postalCode: '45-449', distanceKm: 182 },
  Radom: { name: 'Radom', postalCode: '26-600', distanceKm: 205 },
  Piotrkow: { name: 'Piotrków Trybunalski', postalCode: '97-300', distanceKm: 232 },
  Wroclaw: { name: 'Wrocław', postalCode: '54-613', distanceKm: 272 },
  Lublin: { name: 'Lublin', postalCode: '20-209', distanceKm: 268 },
  Lodz: { name: 'Łódź', postalCode: '93-231', distanceKm: 279 },
  Warszawa: { name: 'Warszawa', postalCode: '02-285', distanceKm: 296 },
  Kalisz: { name: 'Kalisz', postalCode: '62-800', distanceKm: 330 },
  Legnica: { name: 'Legnica', postalCode: '59-220', distanceKm: 334 },
  Plock: { name: 'Płock', postalCode: '09-411', distanceKm: 352 },
  Poznan: { name: 'Poznań', postalCode: '61-311', distanceKm: 418 },
  Torun: { name: 'Toruń', postalCode: '87-100', distanceKm: 440 },
  Bydgoszcz: { name: 'Bydgoszcz', postalCode: '85-758', distanceKm: 462 },
  Bialystok: { name: 'Białystok', postalCode: '15-399', distanceKm: 478 },
  Olsztyn: { name: 'Olsztyn', postalCode: '10-417', distanceKm: 512 },
  Elblag: { name: 'Elbląg', postalCode: '82-300', distanceKm: 556 },
  Gdansk: { name: 'Gdańsk', postalCode: '80-298', distanceKm: 578 },
  Szczecin: { name: 'Szczecin', postalCode: '70-777', distanceKm: 642 },
  Koszalin: { name: 'Koszalin', postalCode: '75-736', distanceKm: 688 },
};

export interface CompanySeed {
  company: string;
  cityKey: keyof typeof CITIES;
  flow: FlowCode;
  /** Steel types the company mostly buys; the rest still appear, just less often. */
  favours: SteelType[];
}

// 28 distribution / fabrication buyers (Flow 1) and 12 project buyers (Flow 2).
export const COMPANIES: CompanySeed[] = [
  { company: 'Ferrobud Wiślany Sp. z o.o.', cityKey: 'Tarnow', flow: 'FLOW1', favours: ['HRS', 'PICKLED'] },
  { company: 'Blachodom Zachód Sp. z o.o.', cityKey: 'Wroclaw', flow: 'FLOW1', favours: ['HDG', 'ZM'] },
  { company: 'Profilstal Podgórze S.A.', cityKey: 'Krakow', flow: 'FLOW1', favours: ['HRS', 'CR'] },
  { company: 'Metalkraft Opolski Sp. z o.o.', cityKey: 'Opole', flow: 'FLOW1', favours: ['CR', 'HDG'] },
  { company: 'Hutserwis Silesia Sp. z o.o.', cityKey: 'Katowice', flow: 'FLOW1', favours: ['HRS', 'TEARDROP'] },
  { company: 'Stalpunkt Mazowsze Sp. z o.o.', cityKey: 'Warszawa', flow: 'FLOW1', favours: ['HRS', 'HDG'] },
  { company: 'Arkusz i Krąg Sp. j.', cityKey: 'Lodz', flow: 'FLOW1', favours: ['CR', 'PICKLED'] },
  { company: 'Nordmet Blachy Bałtyckie Sp. z o.o.', cityKey: 'Gdansk', flow: 'FLOW1', favours: ['HDG', 'HRS'] },
  { company: 'Centrum Stali Wartka Sp. z o.o.', cityKey: 'Poznan', flow: 'FLOW1', favours: ['HRS', 'CR', 'HDG'] },
  { company: 'Gięcie i Cięcie Morawiec Sp. k.', cityKey: 'Bielsko', flow: 'FLOW1', favours: ['PICKLED', 'CR'] },
  { company: 'Konstrukcje Dunajcowe Sp. z o.o.', cityKey: 'NowySacz', flow: 'FLOW1', favours: ['HRS', 'TEARDROP'] },
  { company: 'Ślusarnia Brzozowy Gaj Sp. z o.o.', cityKey: 'Rzeszow', flow: 'FLOW1', favours: ['HRS', 'PICKLED'] },
  { company: 'Termoprofil Świętokrzyski Sp. z o.o.', cityKey: 'Kielce', flow: 'FLOW1', favours: ['HDG', 'CR'] },
  { company: 'Stalkonstrukt Jurajski Sp. z o.o.', cityKey: 'Czestochowa', flow: 'FLOW1', favours: ['HRS'] },
  { company: 'Wisłokowe Zakłady Metalowe Sp. z o.o.', cityKey: 'Rzeszow', flow: 'FLOW1', favours: ['CR', 'ZM'] },
  { company: 'Dachownia Gliwicka Sp. z o.o.', cityKey: 'Gliwice', flow: 'FLOW1', favours: ['HDG', 'ZM'] },
  { company: 'Prasownia Lubelska Sp. z o.o.', cityKey: 'Lublin', flow: 'FLOW1', favours: ['CR', 'PICKLED'] },
  { company: 'Ogrodzenia Panelowe Borówka Sp. z o.o.', cityKey: 'Radom', flow: 'FLOW1', favours: ['ZM', 'HDG'] },
  { company: 'Kotłotech Kaliski Sp. z o.o.', cityKey: 'Kalisz', flow: 'FLOW1', favours: ['HRS', 'PICKLED'] },
  { company: 'Przyczepy Noteckie Sp. z o.o.', cityKey: 'Bydgoszcz', flow: 'FLOW1', favours: ['HRS', 'TEARDROP'] },
  { company: 'Agrostal Warmiński Sp. z o.o.', cityKey: 'Olsztyn', flow: 'FLOW1', favours: ['HDG', 'HRS'] },
  { company: 'Regały Wektorowe S.A.', cityKey: 'Piotrkow', flow: 'FLOW1', favours: ['CR', 'ZM'] },
  { company: 'Spawalnia Odrzańska Sp. z o.o.', cityKey: 'Szczecin', flow: 'FLOW1', favours: ['HRS', 'PICKLED'] },
  { company: 'Kanałówka Systemy Wentylacji Sp. z o.o.', cityKey: 'Torun', flow: 'FLOW1', favours: ['HDG', 'ZM'] },
  { company: 'Blacharstwo Grynwald i Syn Sp. j.', cityKey: 'Legnica', flow: 'FLOW1', favours: ['ZM', 'CR'] },
  { company: 'Metaloplastyka Podlaska Sp. z o.o.', cityKey: 'Bialystok', flow: 'FLOW1', favours: ['CR', 'HDG'] },
  { company: 'Maszyny Rolnicze Kłosowe Sp. z o.o.', cityKey: 'Plock', flow: 'FLOW1', favours: ['HRS', 'PICKLED'] },
  { company: 'Elbor Silosy i Zbiorniki Sp. z o.o.', cityKey: 'Elblag', flow: 'FLOW1', favours: ['HDG', 'HRS'] },
  { company: 'Grupa Budowlana Pionierska S.A.', cityKey: 'Warszawa', flow: 'FLOW2', favours: ['HRS', 'TEARDROP'] },
  { company: 'Przęsło Mosty i Wiadukty Sp. z o.o.', cityKey: 'Wroclaw', flow: 'FLOW2', favours: ['HRS', 'PICKLED'] },
  { company: 'Kratownica Hale Przemysłowe S.A.', cityKey: 'Poznan', flow: 'FLOW2', favours: ['HDG', 'ZM', 'HRS'] },
  { company: 'Turbina Północ Energetyka Sp. z o.o.', cityKey: 'Koszalin', flow: 'FLOW2', favours: ['HRS', 'HDG'] },
  { company: 'Semaforia Infrastruktura Kolejowa Sp. z o.o.', cityKey: 'Katowice', flow: 'FLOW2', favours: ['HRS', 'TEARDROP'] },
  { company: 'Mewa Konstrukcje Offshore Sp. z o.o.', cityKey: 'Gdansk', flow: 'FLOW2', favours: ['HRS', 'PICKLED'] },
  { company: 'Paletopark Magazyny Logistyczne S.A.', cityKey: 'Lodz', flow: 'FLOW2', favours: ['ZM', 'HDG'] },
  { company: 'Kotwica Remonty Statków Sp. z o.o.', cityKey: 'Szczecin', flow: 'FLOW2', favours: ['HRS', 'TEARDROP'] },
  { company: 'Promienna Energia Słoneczna Sp. z o.o.', cityKey: 'Lublin', flow: 'FLOW2', favours: ['ZM', 'HDG'] },
  { company: 'Rampa Parkingi Wielopoziomowe Sp. z o.o.', cityKey: 'Krakow', flow: 'FLOW2', favours: ['HDG', 'TEARDROP'] },
  { company: 'Retorta Instalacje Procesowe S.A.', cityKey: 'Plock', flow: 'FLOW2', favours: ['PICKLED', 'HRS'] },
  { company: 'Spichlerz Terminale Zbożowe Sp. z o.o.', cityKey: 'Elblag', flow: 'FLOW2', favours: ['HDG', 'ZM'] },
];

export const STREETS = [
  'Przemysłowa', 'Fabryczna', 'Hutnicza', 'Składowa', 'Magazynowa', 'Kolejowa',
  'Logistyczna', 'Stalowa', 'Warsztatowa', 'Rzemieślnicza', 'Spedycyjna', 'Kowalska',
];

export const FIRST_NAMES = [
  'Anna', 'Piotr', 'Katarzyna', 'Tomasz', 'Magdalena', 'Marcin', 'Agnieszka', 'Paweł',
  'Joanna', 'Michał', 'Ewa', 'Krzysztof', 'Monika', 'Łukasz', 'Barbara', 'Grzegorz',
  'Aleksandra', 'Rafał', 'Natalia', 'Jakub', 'Dorota', 'Wojciech', 'Karolina', 'Bartosz',
];

export const LAST_NAMES = [
  'Wierzbicki', 'Sobczak', 'Kalinowski', 'Pawlak', 'Zalewski', 'Kozłowski', 'Jabłoński',
  'Wróblewski', 'Michalak', 'Szczepański', 'Górecki', 'Ostrowski', 'Lis', 'Baran',
  'Wieczorek', 'Kubiak', 'Mazurek', 'Duda', 'Sikora', 'Krajewski', 'Urbański', 'Czarnecki',
];

/** Feminine form of a Polish surname ending in -ski/-cki/-dzki; other surnames do not change. */
export function surnameFor(lastName: string, firstName: string): string {
  const feminine = firstName.endsWith('a');
  if (!feminine) return lastName;
  if (/(ski|cki|dzki)$/.test(lastName)) return `${lastName.slice(0, -1)}a`;
  return lastName;
}

/** ASCII local part for an example.com address. */
export function asciiSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

export const OFFER_NAMES_FLOW1 = [
  'Uzupełnienie stanów magazynowych',
  'Zamówienie ramowe - kwartał',
  'Blachy pod cięcie laserowe',
  'Arkusze na zabudowy przyczep',
  'Dostawa na produkcję seryjną',
  'Zapas na sezon',
  'Elementy ogrodzeń',
  'Blachy na obudowy maszyn',
  'Kręgi do rozkroju',
];

export const OFFER_NAMES_FLOW2 = [
  'Hala produkcyjna - konstrukcja',
  'Wiadukt drogowy - etap II',
  'Fundamenty farmy wiatrowej',
  'Magazyn wysokiego składowania',
  'Parking wielopoziomowy - stropy',
  'Estakada technologiczna',
  'Zbiorniki procesowe',
  'Modernizacja nabrzeża',
  'Konstrukcje wsporcze paneli PV',
];

export const WON_NOTES = [
  'Zamówienie potwierdzone mailowo.',
  'Klient potwierdził telefonicznie, zamówienie w drodze.',
  'Wygrana po doprecyzowaniu terminu dostawy.',
  'Stały odbiorca - zamówienie bez negocjacji.',
];

export const OTHER_LOST_NOTES = [
  'Inwestor przesunął projekt na przyszły rok.',
  'Zmiana specyfikacji po stronie klienta.',
  'Klient kupił z własnego zapasu.',
];

export const REJECTION_REASONS = [
  'Marża zbyt niska przy tym wolumenie - podnieś o 1 p.p.',
  'Proszę skrócić ważność oferty do 48h.',
  'Brak uzasadnienia rabatu - uzupełnij notatkę i wyślij ponownie.',
  'Cena bazowa poniżej akceptowalnego poziomu dla tego klienta.',
];

export const APPROVAL_COMMENTS = [
  'Akceptuję - klient strategiczny.',
  'OK przy tym wolumenie.',
  'Zgoda jednorazowa.',
  'Akceptuję, proszę pilnować terminu płatności.',
];
