import type { Answer, Prompt } from "../game/types";
import { normalize } from "../game/answers";
import { parse, toAnswer } from "./parse";

/**
 * Every country once, with how obvious it is and what is special about it:
 * L landlocked, I island, K has a monarch, M on the Mediterranean, S Spanish and F French is an official
 * language, E on the equator, N next to Russia or China.
 */
const COUNTRIES: Record<string, string> = {
  africa: `
    30 Algeria M; 60 Angola; 85 Benin F; 60 Botswana L; 85 Burkina Faso L; 85 Burundi LF; 60 Cameroon F;
    85 Cape Verde=Cabo Verde I; 60 Central African Republic=CAR LF; 60 Chad LF; 85 Comoros IF;
    30 Democratic Republic of the Congo=DRC=DR Congo=Congo Kinshasa FE; 60 Republic of the Congo=Congo=Congo Brazzaville FE;
    85 Djibouti F; 10 Egypt M; 85 Equatorial Guinea SF; 85 Eritrea; 85 Eswatini=Swaziland LK; 30 Ethiopia L; 85 Gabon FE;
    85 Gambia; 30 Ghana; 85 Guinea F; 85 Guinea-Bissau; 60 Ivory Coast=Cote d'Ivoire F; 10 Kenya E; 85 Lesotho LK; 60 Liberia;
    30 Libya M; 30 Madagascar IF; 85 Malawi L; 60 Mali L; 85 Mauritania; 60 Mauritius I; 30 Morocco MK; 60 Mozambique;
    60 Namibia; 60 Niger L; 10 Nigeria; 60 Rwanda LF; 85 Sao Tome and Principe=Sao Tome IE; 30 Senegal F; 60 Seychelles IF;
    60 Sierra Leone; 30 Somalia E; 10 South Africa; 60 South Sudan L; 30 Sudan; 30 Tanzania; 85 Togo F; 30 Tunisia M;
    60 Uganda LE; 60 Zambia L; 30 Zimbabwe L`,
  asia: `
    30 Afghanistan LN; 60 Armenia L; 60 Azerbaijan LN; 60 Bahrain IK; 30 Bangladesh; 60 Bhutan LKN; 85 Brunei K; 60 Cambodia K;
    10 China N; 60 Georgia N; 10 India N; 30 Indonesia IE; 30 Iran; 30 Iraq; 30 Israel M; 10 Japan IK; 60 Jordan K;
    60 Kazakhstan LN; 60 Kuwait K; 85 Kyrgyzstan LN; 60 Laos LN; 60 Lebanon M; 30 Malaysia K; 60 Maldives IE; 30 Mongolia LN;
    60 Myanmar=Burma N; 30 Nepal LN; 30 North Korea N; 85 Oman K; 30 Pakistan N; 60 Palestine M; 30 Philippines I; 30 Qatar K;
    30 Saudi Arabia K; 30 Singapore I; 10 South Korea=Korea; 60 Sri Lanka I; 60 Syria M; 30 Taiwan I; 85 Tajikistan LN;
    10 Thailand K; 85 Timor-Leste=East Timor I; 85 Turkmenistan L; 30 United Arab Emirates=UAE=Emirates K; 85 Uzbekistan L;
    30 Vietnam N; 60 Yemen`,
  both: `60 Cyprus IM; 30 Russia N; 30 Turkey=Turkiye M`,
  europe: `
    60 Albania M; 85 Andorra LK; 30 Austria L; 60 Belarus LN; 30 Belgium KF; 85 Bosnia and Herzegovina=Bosnia M; 60 Bulgaria;
    30 Croatia M; 60 Czech Republic=Czechia L; 30 Denmark K; 60 Estonia N; 30 Finland N; 10 France MF; 10 Germany; 30 Greece M;
    60 Hungary L; 30 Iceland I; 30 Ireland I; 10 Italy M; 85 Kosovo L; 60 Latvia N; 85 Liechtenstein LK; 60 Lithuania N;
    60 Luxembourg LKF; 60 Malta IM; 85 Moldova L; 60 Monaco MKF; 85 Montenegro M; 30 Netherlands=Holland=the Netherlands K;
    85 North Macedonia=Macedonia L; 30 Norway KN; 30 Poland N; 30 Portugal; 60 Romania; 85 San Marino L; 60 Serbia L;
    60 Slovakia L; 85 Slovenia M; 10 Spain MKS; 30 Sweden K; 30 Switzerland LF; 30 Ukraine N;
    10 United Kingdom=UK=Great Britain=Britain=England=Scotland=Wales=Northern Ireland IK; 60 Vatican City=Vatican=Holy See LK`,
  americas: `
    85 Antigua and Barbuda=Antigua IK; 30 Bahamas IK; 60 Barbados I; 60 Belize K; 10 Canada KF; 30 Costa Rica S; 30 Cuba IS;
    85 Dominica I; 30 Dominican Republic IS; 60 El Salvador S; 85 Grenada IK; 60 Guatemala S; 60 Haiti IF; 60 Honduras S;
    30 Jamaica IK; 10 Mexico S; 60 Nicaragua S; 30 Panama S; 85 Saint Kitts and Nevis=St Kitts and Nevis=St Kitts IK;
    85 Saint Lucia=St Lucia IK; 85 Saint Vincent and the Grenadines=St Vincent=Saint Vincent IK; 60 Trinidad and Tobago=Trinidad I;
    10 United States=USA=US=America=United States of America=the States; 10 Argentina S; 60 Bolivia LS; 10 Brazil E; 30 Chile S;
    30 Colombia SE; 60 Ecuador SE; 85 Guyana; 60 Paraguay LS; 30 Peru S; 85 Suriname; 60 Uruguay S; 30 Venezuela S`,
  oceania: `
    10 Australia K; 30 Fiji I; 85 Kiribati IE; 85 Marshall Islands I; 85 Micronesia I; 85 Nauru I; 10 New Zealand IK; 85 Palau I;
    60 Papua New Guinea IK; 60 Samoa I; 85 Solomon Islands IK; 60 Tonga IK; 85 Tuvalu IK; 85 Vanuatu IF`,
};

interface Country extends Answer { region: string; tags: string }

const countries: Country[] = Object.entries(COUNTRIES).flatMap(([region, list]) => list.split(";").map(item => {
  const [, points, names, tags = ""] = /^\s*(\d+) (.+?)(?: ([A-Z]{1,5}))?\s*$/.exec(item) ?? [];
  if (!names) throw new Error(`Cannot read this country: "${item}"`);
  return { ...toAnswer(names, Number(points)), region, tags };
}));

/**
 * Builds a question from the country list. `star` is the answer worth 100 points. When none of the
 * matching countries is an obvious one, the most obvious that are left count as such.
 */
function countryPrompt(text: string, star: string, fits: (country: Country) => boolean): Prompt {
  const found = countries.filter(fits);
  const easiest = Math.min(...found.map(country => country.points));
  const answers = found.map(({ id, label, points, aliases }): Answer => ({
    id, label, aliases,
    points: id === normalize(star) ? 100 : points === easiest ? 10 : points,
  }));
  return { id: normalize(text), theme: "world", text, answers };
}

const has = (tag: string) => (country: Country) => country.tags.includes(tag);
const inRegion = (...regions: string[]) => (country: Country) => regions.includes(country.region);
const starts = (letter: string) => (country: Country) => country.label.startsWith(letter);
const letters = (country: Country) => country.label.toLowerCase().replace(/[^a-z]/g, "");

const fromCountries = [
  countryPrompt("Name a country in Africa", "Lesotho", inRegion("africa")),
  countryPrompt("Name a country in Asia", "Timor-Leste", inRegion("asia", "both")),
  countryPrompt("Name a country in Europe", "San Marino", inRegion("europe", "both")),
  countryPrompt("Name a country in North, Central or South America", "Suriname", inRegion("americas")),
  countryPrompt("Name a country that is an island or a group of islands", "Nauru", has("I")),
  countryPrompt("Name a landlocked country, one without any coast", "Eswatini", has("L")),
  countryPrompt("Name a country that has a king, queen, emir, sultan or other monarch", "Tuvalu", has("K")),
  countryPrompt("Name a country on the Mediterranean Sea", "Montenegro", has("M")),
  countryPrompt("Name a country where Spanish is an official language", "Equatorial Guinea", has("S")),
  countryPrompt("Name a country where French is an official language", "Vanuatu", has("F")),
  countryPrompt("Name a country that shares a land border with Russia or China", "Bhutan", has("N")),
  countryPrompt("Name a country that the equator runs through", "Kiribati", has("E")),
  countryPrompt("Name a country that starts with the letter B", "Burundi", starts("B")),
  countryPrompt("Name a country that starts with the letter C", "Comoros", starts("C")),
  countryPrompt("Name a country that starts with the letter M", "Mauritania", starts("M")),
  countryPrompt("Name a country that starts with the letter S", "Solomon Islands", starts("S")),
  countryPrompt("Name a country that starts with the letter T", "Togo", starts("T")),
  countryPrompt("Name a country that ends in “ia”", "North Macedonia", country => letters(country).endsWith("ia")),
  countryPrompt("Name a country that ends in the letter N", "Benin", country => letters(country).endsWith("n")),
  countryPrompt("Name a country with a double letter in its name, like the two Es in Greece", "Seychelles", country => /([a-z])\1/.test(letters(country))),
  countryPrompt("Name a country with five letters or fewer", "Palau", country => letters(country).length <= 5),
];

export const world = [...fromCountries, ...parse("world", `
? Name a capital city in Europe
10 London, Paris, Rome, Madrid, Berlin
15 Reykjavik
30 Amsterdam, Athens, Brussels, Copenhagen, Dublin, Lisbon, Moscow, Oslo, Prague, Stockholm, Vienna, Warsaw, Kyiv = Kiev
60 Belgrade, Bern = Berne, Bratislava, Bucharest, Budapest, Helsinki, Luxembourg = Luxembourg City, Monaco, Riga, Sofia, Tallinn, Vilnius, Zagreb, Minsk, Ankara, Vatican City, Valletta
85 Andorra la Vella, Chisinau, Ljubljana, Nicosia, Podgorica, Pristina, San Marino, Sarajevo, Skopje, Tirana, Vaduz
100 Torshavn

? Name a capital city in Asia
10 Tokyo, Beijing, Seoul, Bangkok
15 Ulaanbaatar = Ulan Bator
30 New Delhi = Delhi, Jakarta, Manila, Hanoi, Singapore, Kuala Lumpur, Baghdad, Tehran, Jerusalem, Kabul, Kathmandu, Pyongyang, Taipei
60 Abu Dhabi, Amman, Ankara, Beirut, Damascus, Dhaka, Doha, Islamabad, Kuwait City, Phnom Penh, Riyadh, Muscat, Baku, Tbilisi, Yerevan, Colombo, Sanaa, Nicosia
85 Ashgabat, Astana = Nur-Sultan, Bandar Seri Begawan, Bishkek, Dushanbe, Male, Manama, Naypyidaw, Tashkent, Thimphu, Vientiane, Ramallah
100 Dili

? Name a capital city in Africa
10 Cairo, Nairobi, Cape Town
15 Abuja
30 Pretoria, Tunis, Tripoli, Rabat, Algiers, Addis Ababa, Accra, Dakar, Khartoum, Mogadishu
60 Kampala, Kigali, Kinshasa, Harare, Luanda, Lusaka, Maputo, Windhoek, Gaborone, Freetown, Monrovia, Antananarivo, Bamako, Dodoma, Yamoussoukro, Bloemfontein, Victoria, Port Louis
85 Asmara, Bangui, Banjul, Bissau, Brazzaville, Bujumbura, Gitega, Conakry, Djibouti, Juba, Libreville, Lilongwe, Lome, Malabo, Maseru, Mbabane, Lobamba, Moroni, N'Djamena, Niamey, Nouakchott, Ouagadougou, Porto-Novo, Praia, Sao Tome, Yaounde
100 Ciudad de la Paz

? Name a U.S. state
10 California, Texas, New York, Florida
15 Rhode Island
30 Alaska, Arizona, Colorado, Georgia, Hawaii, Illinois, Massachusetts, Michigan, Nevada, New Jersey, Ohio, Pennsylvania, Utah, Virginia, Washington
60 Alabama, Connecticut, Indiana, Kansas, Kentucky, Louisiana, Maine, Maryland, Minnesota, Mississippi, Missouri, Montana, New Mexico, North Carolina, Oklahoma, Oregon, South Carolina, Tennessee, Wisconsin, Wyoming
85 Arkansas, Idaho, Iowa, Nebraska, New Hampshire, North Dakota, South Dakota, Vermont, West Virginia
100 Delaware

? Name a U.S. state capital
10 Boston, Austin, Phoenix
15 Juneau
30 Atlanta, Denver, Honolulu, Nashville, Sacramento, Salt Lake City, Columbus, Indianapolis
60 Albany, Baton Rouge, Charleston, Cheyenne, Columbia, Des Moines, Hartford, Helena, Jackson, Lansing, Lincoln, Little Rock, Madison, Montgomery, Oklahoma City, Olympia, Providence, Raleigh, Richmond, Saint Paul = St Paul, Salem, Santa Fe, Springfield, Tallahassee, Topeka
85 Annapolis, Augusta, Bismarck, Boise, Carson City, Concord, Dover, Frankfort, Harrisburg, Jefferson City, Trenton, Pierre
100 Montpelier

? Name a city in the United States
10 New York = New York City = NYC, Los Angeles = LA, Chicago, Miami
15 Albuquerque
30 San Francisco, Las Vegas, Boston, Seattle, Houston, Dallas, Washington = Washington DC = DC, Philadelphia = Philly, Atlanta, Denver, Detroit, Phoenix, San Diego, New Orleans, Orlando, Austin
60 Nashville, Memphis, Portland, Minneapolis, Cleveland, Pittsburgh, Baltimore, Salt Lake City, Honolulu, Kansas City, Saint Louis = St Louis, Tampa, Sacramento, San Antonio, Milwaukee, Indianapolis, Columbus, Charlotte, Cincinnati, Buffalo, San Jose, Oakland, Jacksonville, Anchorage, Oklahoma City, Raleigh
85 Omaha, Tucson, El Paso, Fort Worth, Tulsa, Boise, Louisville, Richmond, Norfolk, Spokane, Tacoma, Reno, Santa Fe, Savannah, Charleston, Mobile, Birmingham, Little Rock, Wichita, Des Moines, Madison, Green Bay, Ann Arbor, Grand Rapids, Toledo, Akron, Dayton, Rochester, Syracuse, Albany, Hartford, Providence, Newark, Jersey City, Fresno, Bakersfield, Long Beach, Santa Monica, Santa Barbara, Berkeley, Pasadena, Anaheim, Palm Springs, Mesa, Scottsdale, Flagstaff, Boulder, Colorado Springs, Aspen, Fargo, Sioux Falls, Billings, Bozeman, Eugene, Fairbanks, Juneau, Galveston, Corpus Christi, Laredo, Lubbock, Amarillo, Waco, Shreveport, Baton Rouge, Jackson, Montgomery, Huntsville, Knoxville, Chattanooga, Lexington, Asheville, Durham, Key West, Fort Lauderdale, Saint Petersburg = St Petersburg, Tallahassee, Gainesville, Salem, Cambridge, Worcester, Portsmouth, Burlington, Duluth, Saint Paul = St Paul, Cedar Rapids, Peoria, Springfield
100 Truth or Consequences

? Name a city in Italy
10 Rome = Roma, Milan = Milano, Venice = Venezia
15 Verona
30 Florence = Firenze, Naples = Napoli, Turin = Torino, Pisa, Bologna, Palermo
60 Genoa = Genova, Siena, Parma, Modena, Rimini, Bari, Catania, Sorrento, Como, Bergamo, Trieste, Cagliari, Perugia
85 Padua = Padova, Lucca, Ravenna, Ferrara, Brescia, Vicenza, Trento, Bolzano, Treviso, Mantua = Mantova, Cremona, Piacenza, Assisi, Arezzo, Livorno, Ancona, Pescara, Salerno, Amalfi, Pompeii, Lecce, Brindisi, Taranto, Messina, Syracuse = Siracusa, Trapani, Agrigento, Sassari, Olbia, Udine, Novara, Pavia, L'Aquila, Foggia, Reggio Calabria, Cortina, Aosta, San Remo, La Spezia, Maranello, Orvieto
100 Matera

? Name a river
10 Nile, Amazon, Mississippi
15 Yangtze
30 Thames, Ganges, Danube, Rhine, Seine, Congo, Colorado, Tiber, Hudson, Niger, Volga, Mekong, Rio Grande
60 Zambezi, Euphrates, Tigris, Jordan, Indus, Potomac, Missouri, Ohio, Loire, Rhone, Po, Elbe, Orinoco, Murray, Yellow River = Huang He, Brahmaputra, Arno, Douro, Yukon, Snake, Columbia, Severn, Meuse = Maas, Limpopo, Orange
85 Oder, Vistula, Dnieper, Don, Dniester, Ural, Ob, Yenisei, Lena, Amur, Irtysh, Irrawaddy, Salween, Chao Phraya, Darling, Parana, Paraguay, Uruguay, Madeira, Magdalena, Mackenzie, Saint Lawrence = St Lawrence, Delaware, Susquehanna, Tennessee, Arkansas, Platte, Red River, Brazos, Sacramento, Shannon, Liffey, Tyne, Mersey, Trent, Avon, Clyde, Tay, Tweed, Cam, Garonne, Dordogne, Saone, Marne, Somme, Moselle, Main, Neckar, Inn, Weser, Spree, Scheldt, Ebro, Tagus, Guadalquivir, Drava, Sava, Neva, Blue Nile, White Nile, Volta, Senegal, Okavango, Krishna, Godavari, Yamuna, Kaveri, Pearl, Waikato
100 Styx

? Name a mountain, volcano or mountain range
10 Everest = Mount Everest = Chomolungma = Sagarmatha, Himalayas, Alps, Kilimanjaro = Mount Kilimanjaro
15 K2
30 Mount Fuji = Fuji, Andes, Rockies = Rocky Mountains, Vesuvius = Mount Vesuvius, Etna = Mount Etna, Mont Blanc, Matterhorn, Olympus = Mount Olympus, Mount Rushmore = Rushmore, Pyrenees, Appalachians = Appalachian Mountains, Krakatoa
60 Ben Nevis, Snowdon = Mount Snowdon, Denali = Mount McKinley, Mount Rainier = Rainier, Mount Saint Helens = Mount St Helens = St Helens, Atlas = Atlas Mountains, Urals = Ural Mountains, Table Mountain, Mauna Loa, Mauna Kea, Kilauea, Carpathians, Dolomites, Sierra Nevada, Popocatepetl, Aconcagua, Mount Kenya, Ararat = Mount Ararat, Sinai = Mount Sinai, Elbrus = Mount Elbrus, Annapurna, Sugarloaf = Sugarloaf Mountain, Eyjafjallajokull
85 Kangchenjunga, Lhotse, Makalu, Cho Oyu, Dhaulagiri, Manaslu, Nanga Parbat, Karakoram, Hindu Kush, Tatra = Tatras, Apennines, Balkans = Balkan Mountains, Caucasus, Jura, Vosges, Black Forest, Eiger, Jungfrau, Monte Rosa, Zugspitze, Teide = Mount Teide, Stromboli, Santorini, Cascades, Mount Hood, Mount Shasta, Mount Whitney, Pikes Peak, Grand Teton, Half Dome, El Capitan, Blue Ridge, Blue Mountains, Adirondacks, Ozarks, Catskills, Great Smoky Mountains = Smoky Mountains = Smokies, Cotopaxi, Chimborazo, Huascaran, Mount Cook = Aoraki, Mount Doom, Kosciuszko = Mount Kosciuszko, Uluru, Pinatubo = Mount Pinatubo, Tambora, Mount Logan, Vinson = Mount Vinson, Erebus = Mount Erebus, Drakensberg, Rwenzori, Altai, Tian Shan, Ghats = Western Ghats, Cairngorms, Brecon Beacons, Pennines, Scafell Pike
100 Gangkhar Puensum

? Name a desert
10 Sahara
15 Atacama
30 Gobi, Mojave, Kalahari, Arabian = Arabian Desert
60 Sonoran = Sonora, Namib, Great Victoria, Antarctica = Antarctic, Death Valley, Negev, Sinai, Thar, Outback, Chihuahuan
85 Great Basin, Patagonian, Taklamakan, Karakum, Kyzylkum, Syrian, Great Sandy, Gibson, Simpson, Tanami, Libyan, Nubian, Danakil, Judean, Empty Quarter = Rub al Khali, Arctic, White Sands, Black Rock, Tabernas, Wadi Rum, Painted Desert, Colorado Desert, Karoo, Cholistan, Sechura
100 Blue Desert

? Name a sea, bay, gulf or strait
10 Mediterranean, Red Sea = Red, Caribbean, Dead Sea = Dead
15 Bermuda Triangle
30 Black Sea = Black, North Sea = North, Baltic, Gulf of Mexico = Gulf of America, Arabian Sea = Arabian, Persian Gulf = Arabian Gulf, English Channel, South China Sea, Hudson Bay, Bay of Bengal, Strait of Gibraltar = Gibraltar
60 Adriatic, Aegean, Caspian, Irish Sea = Irish, Coral Sea = Coral, Tasman, Bering Sea = Bering, Bering Strait, Sea of Japan, Yellow Sea = Yellow, San Francisco Bay, Chesapeake Bay = Chesapeake, Bosphorus = Bosporus, Strait of Hormuz = Hormuz, Gulf of Aden, Bay of Biscay, Sargasso, Norwegian Sea, Ionian
85 Tyrrhenian, Ligurian, Sea of Marmara = Marmara, Sea of Azov = Azov, White Sea = White, Barents, Kara, Laptev, Greenland Sea, Labrador Sea, Baffin Bay, Beaufort, Gulf of Alaska, Gulf of California = Sea of Cortez, Monterey Bay, Tampa Bay, Bay of Fundy, Gulf of Bothnia, Gulf of Finland, Gulf of Thailand, Gulf of Tonkin, Gulf of Guinea, Gulf of Suez, Gulf of Aqaba, Strait of Malacca = Malacca, Strait of Magellan = Magellan, Bass Strait, Cook Strait, Java Sea, Celebes, Sulu, Banda, Timor Sea, Philippine Sea, East China Sea, Sea of Okhotsk = Okhotsk, Weddell, Ross, Scotia, Amundsen, Guantanamo Bay, Botany Bay, Ha Long Bay, Bay of Pigs, Solent, Skagerrak, Kattegat, Dardanelles, Sea of Galilee, Wadden Sea, Aral Sea = Aral
100 Sea of Tranquility

? Name an island
10 Hawaii, Greenland, Madagascar, Cuba
15 Easter Island = Rapa Nui
30 Bali, Iceland, Ireland, Great Britain = Britain, Sicily, Jamaica, Crete, Ibiza, Puerto Rico, Manhattan, Tasmania, Sri Lanka, Bahamas, Alcatraz, Bora Bora, Mallorca = Majorca, Cyprus, Malta
60 Corsica, Sardinia, Tenerife, Santorini, Mykonos, Rhodes, Corfu, Borneo, Java, Sumatra, New Guinea, Honshu, Okinawa, Tahiti, Fiji, Zanzibar, Mauritius, Galapagos, Aruba, Barbados, Maui, Oahu, Long Island, Staten Island, Key West, Ellis Island, Isle of Man, Isle of Wight, Skye = Isle of Skye, Jersey, Singapore, Phuket, Maldives, Seychelles, Hispaniola, Trinidad, Bermuda, Menorca, Gran Canaria, Lanzarote, Capri, Taiwan, Baffin Island, Vancouver Island
85 Kauai, Molokai, Lanai, Big Island, Hokkaido, Kyushu, Shikoku, Jeju, Hainan, Luzon, Mindanao, Palawan, Boracay, Lombok, Sulawesi, Komodo, Flores, Timor, Langkawi, Koh Samui, Guam, Saipan, Nauru, Palau, Tonga, Samoa, Vanuatu, Norfolk Island, Christmas Island, Kangaroo Island, Fraser Island, Lord Howe Island, Reunion, Mayotte, Robben Island, Gozo, Elba, Murano, Burano, Lampedusa, Zakynthos = Zante, Kos, Naxos, Paros, Ios, Lesbos, Patmos, Ithaca, Hvar, Krk, Madeira, Azores, Fuerteventura, La Palma, La Gomera, Formentera, Guernsey, Sark, Anglesey, Lindisfarne, Orkney, Shetland, Mull, Islay, Arran, Lewis, Iona, Texel, Zealand, Funen, Bornholm, Gotland, Oland, Svalbard, Faroe Islands = Faroes, Ellesmere, Victoria Island, Newfoundland, Prince Edward Island, Kodiak, Catalina, Martha's Vineyard, Nantucket, Block Island, Coney Island, Grenada, Dominica, Saint Lucia = St Lucia, Martinique, Guadeloupe, Antigua, Curacao, Bonaire, Tobago, Grand Cayman, Tortola, Saint Barts = St Barts, Anguilla, Cozumel, Roatan, Falklands = Falkland Islands, South Georgia, Tierra del Fuego, Saint Helena = St Helena, Ascension, Pitcairn, Diego Garcia, Socotra, Bahrain
100 Tristan da Cunha

? Name a language
10 English, Spanish, French, German
15 Latin
30 Chinese = Mandarin, Japanese, Korean, Italian, Portuguese, Russian, Arabic, Dutch, Hindi, Greek, Turkish, Swedish, Polish, Hebrew
60 Norwegian, Danish, Finnish, Icelandic, Irish = Gaelic, Welsh, Ukrainian, Czech, Hungarian, Romanian, Bulgarian, Croatian, Serbian, Cantonese, Vietnamese, Thai, Indonesian, Malay, Tagalog = Filipino, Bengali, Urdu, Punjabi, Tamil, Telugu, Persian = Farsi, Swahili, Afrikaans, Zulu, Catalan, Hawaiian, Maori, Sign language = ASL
85 Slovak, Slovenian = Slovene, Bosnian, Albanian, Macedonian, Lithuanian, Latvian, Estonian, Belarusian, Georgian, Armenian, Azerbaijani, Kazakh, Uzbek, Turkmen, Kyrgyz, Tajik, Pashto, Kurdish, Mongolian, Tibetan, Burmese, Khmer, Lao, Javanese, Sundanese, Nepali, Sinhala = Sinhalese, Gujarati, Marathi, Kannada, Malayalam, Odia, Assamese, Sanskrit, Yiddish, Maltese, Basque, Galician, Breton, Luxembourgish, Frisian, Scots, Scottish Gaelic, Manx, Cornish, Faroese, Sami, Xhosa, Yoruba, Igbo, Hausa, Amharic, Somali, Oromo, Shona, Wolof, Kinyarwanda, Lingala, Malagasy, Berber, Twi, Creole = Haitian Creole, Papiamento, Quechua, Guarani, Nahuatl, Navajo, Cherokee, Inuktitut, Samoan, Tongan, Fijian, Tahitian, Aramaic, Uyghur, Hokkien, Shanghainese, Cebuano, Ilocano, Romansh, Esperanto, Tok Pisin, Romani, Occitan, Sicilian, Tigrinya, Kikuyu
100 Klingon

? Name a currency
10 dollar = US dollar, euro, pound = pound sterling, yen
15 bitcoin
30 rupee, peso, franc = Swiss franc, yuan = renminbi, won, ruble = rouble, krona = Swedish krona, real
60 lira, rand, baht, dong, ringgit, dirham, dinar, shekel, zloty, forint, krone, koruna, rupiah, riyal, shilling, naira, hryvnia, cedi
85 leu, lev, kuna, birr, kwacha, kwanza, metical, pula, loti, lilangeni, dalasi, leone, nakfa, ouguiya, ariary, taka, kyat, kip, riel, tugrik, tenge, som, sum, somoni, manat, lari, dram, afghani, rial, rufiyaa, tala, paanga, vatu, kina, guarani, sol, boliviano, bolivar, colon, lempira, cordoba, quetzal, balboa, gourde, florin, denar, lek, mark, pataca, ethereum, dogecoin
100 ngultrum

? Name a famous building, monument or landmark
10 Eiffel Tower, Statue of Liberty, Big Ben, Great Wall of China = Great Wall
15 Stonehenge
30 Taj Mahal, Colosseum, Leaning Tower of Pisa = Tower of Pisa, Great Pyramid = Pyramids = Pyramids of Giza = Giza, Empire State Building, Burj Khalifa, White House, Golden Gate Bridge, Sydney Opera House, Buckingham Palace, Machu Picchu, Christ the Redeemer, Mount Rushmore, Louvre, Sphinx, Tower Bridge, London Eye
60 Notre-Dame, Sagrada Familia, Brandenburg Gate, Kremlin, Parthenon, Acropolis, Petra, Angkor Wat, Chichen Itza, Hollywood Sign, Space Needle, CN Tower, Arc de Triomphe, Versailles, Alhambra, Trevi Fountain, Pantheon, Sistine Chapel, Saint Peter's Basilica = St Peter's Basilica, Tower of London, Westminster Abbey, Windsor Castle, Edinburgh Castle, Forbidden City, Tokyo Tower, Petronas Towers, Chrysler Building, Brooklyn Bridge, Times Square, Lincoln Memorial, Washington Monument, Capitol, Gateway Arch, Hoover Dam, Alcatraz, Moai, Neuschwanstein, Hagia Sophia, Blue Mosque, Burj Al Arab, Marina Bay Sands, Atomium, Anne Frank House, Saint Basil's Cathedral = St Basil's
85 Tokyo Skytree, Shard, Gherkin, Saint Paul's Cathedral = St Paul's, Hadrian's Wall, Blarney Castle, Mont Saint-Michel, Centre Pompidou, Sacre-Coeur, Pont du Gard, Cologne Cathedral, Reichstag, Berlin Wall, Checkpoint Charlie, Prague Castle, Charles Bridge, Bran Castle, Rialto Bridge, Ponte Vecchio, Milan Cathedral = Duomo, Uffizi, Guggenheim, Park Guell, Belem Tower, Little Mermaid, Manneken Pis, Hermitage, Winter Palace, Abu Simbel, Karnak, Luxor Temple, Valley of the Kings, Borobudur, Shwedagon, Potala Palace, Terracotta Army, Golden Temple, Gateway of India, Lotus Temple, Red Fort, Hawa Mahal, Tiger's Nest, Merlion, Taipei 101, Harbour Bridge = Sydney Harbour Bridge, Teotihuacan, Tikal, Panama Canal, Nazca Lines, Willis Tower = Sears Tower, One World Trade Center, Flatiron Building, Grand Central = Grand Central Terminal, Pentagon, Alamo, Graceland, Independence Hall, Liberty Bell, Cloud Gate = The Bean, Habitat 67, Faisal Mosque, Wailing Wall = Western Wall, Dome of the Rock, Great Zimbabwe, Kinderdijk, Rijksmuseum
100 Svalbard Seed Vault = Global Seed Vault

? Name a lake
10 Lake Superior = Superior, Lake Michigan = Michigan, Loch Ness
15 Lake Titicaca = Titicaca
30 Lake Ontario = Ontario, Lake Erie = Erie, Lake Huron = Huron, Lake Victoria = Victoria, Lake Como = Como, Lake Garda = Garda, Lake Tahoe = Tahoe, Great Salt Lake = Salt Lake, Lake Geneva = Geneva = Lac Leman
60 Lake Baikal = Baikal, Caspian Sea = Caspian, Lake Placid = Placid, Lake Tanganyika = Tanganyika, Lake Malawi = Malawi, Lake Chad = Chad, Crater Lake, Lake Louise = Louise, Lake Lucerne = Lucerne, Lake Constance = Constance = Bodensee, Lake Maggiore = Maggiore, Dead Sea, Lake Windermere = Windermere, Loch Lomond, Lake Champlain = Champlain, Lake Mead = Mead, Lake Powell = Powell, Lake Bled = Bled, Aral Sea
85 Lake Winnipeg = Winnipeg, Great Bear Lake = Great Bear, Great Slave Lake = Great Slave, Lake Okeechobee = Okeechobee, Lake Pontchartrain = Pontchartrain, Lake George, Lake Havasu = Havasu, Mono Lake, Salton Sea, Lake Ladoga = Ladoga, Lake Onega = Onega, Lake Balaton = Balaton, Lake Ohrid = Ohrid, Lake Zurich = Zurich, Lake Lugano = Lugano, Lake Neuchatel, Lake Balkhash = Balkhash, Lake Van = Van, Lake Turkana = Turkana, Lake Volta = Volta, Lake Kariba = Kariba, Lake Nasser = Nasser, Lake Albert, Lake Edward, Lake Kivu = Kivu, Lake Eyre = Eyre, Lake Taupo = Taupo, Lake Wakatipu = Wakatipu, Lake Maracaibo = Maracaibo, Lake Nicaragua = Nicaragua, Lake Atitlan = Atitlan, Poyang, Lake Toba = Toba, Inle Lake = Inle, Dal Lake, Lake Biwa = Biwa, Lake Kawaguchi = Kawaguchi, Lake Manapouri, Hallstatt = Hallstatter See, Konigssee, Plitvice Lakes = Plitvice, Lake Nemi = Nemi, Lake Trasimeno, Loch Awe, Loch Morar, Ullswater, Derwentwater, Coniston Water, Lough Neagh, IJsselmeer, Lake Vostok = Vostok, Lake Hillier = Hillier, Lake Natron = Natron, Lake Retba = Retba, Moraine Lake = Moraine, Walden Pond
100 Lake Chargoggagoggmanchauggagoggchaubunagungamaugg = Webster Lake
`)];
