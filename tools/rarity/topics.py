"""What Wikipedia adds between brackets when a word has more meanings, for every question. 'Queen' -> 'Queen (band)'."""

QUALIFIERS = {
    "a country": "country", "a capital city": "city", "a U.S. state": "state", "a city": "city", "a river": "river",
    "a mountain": "mountain,volcano", "a desert": "desert", "a sea": "sea,bay", "an island": "island", "a language": "language",
    "a currency": "currency", "a famous building": "building,monument", "a lake": "lake", "a type of pasta": "pasta", "a cheese": "cheese",
    "a fruit": "fruit", "a vegetable": "vegetable", "a herb or spice": "herb,spice", "a nut or": "nut,seed", "a type of bread": "bread",
    "a cake, pie": "cake,pastry,dessert", "a soup or stew": "soup,stew", "something you can put on a pizza": "food", "something people eat for breakfast": "food",
    "something you can put in a sandwich": "food", "a Japanese food": "food,dish", "a Mexican": "food,dish", "a dish or bread from India": "food,dish",
    "a chocolate bar": "chocolate bar,candy,confectionery", "a fast-food": "restaurant,company,restaurant chain", "a soft drink": "drink,soft drink,brand",
    "an ice cream flavour": "ice cream,food", "a sauce, dip": "sauce,condiment,food", "a dish made with potatoes": "food,dish", "a food that is usually green": "food,vegetable",
    "a fish or other seafood": "fish,food", "a type of coffee": "coffee,drink,tea", "a cocktail": "cocktail,drink", "a mammal": "animal,mammal", "a bird": "bird",
    "a dog breed": "dog,dog breed", "an animal you might see on a safari": "animal", "an animal that lives in the wild in Australia": "animal",
    "an animal that lives on a farm": "animal", "an insect": "insect", "something that lives in the sea": "animal,fish", "a dinosaur": "dinosaur,genus",
    "a tree": "tree,plant", "a flower": "flower,plant", "a reptile": "reptile,animal", "a big or small wild cat": "animal,cat", "a monkey, ape": "animal,primate",
    "an animal": "animal", "a rodent": "rodent,animal", "a kind of shark": "animal,shark", "a word for a baby animal": "animal", "a cat breed": "cat,cat breed",
    "a chemical element": "element", "a planet, moon": "planet,moon,dwarf planet", "a constellation": "constellation,astrology", "a star you": "star",
    "somebody who has been to space": "astronaut,cosmonaut,dog", "a spacecraft": "spacecraft,rocket,space station", "a famous scientist": "scientist,physicist,mathematician",
    "a bone": "bone", "a part of the inside": "anatomy,organ", "a unit": "unit", "an “-ology”": "science", "a gemstone": "mineral,gemstone",
    "something you find in a science lab": "laboratory,chemistry", "a programming": "programming language", "a type of weather": "weather,meteorology",
    "something that uses electricity": "device", "a disease": "disease,medicine", "a technology or internet company": "company,website,software",
    "something in space": "astronomy", "a means of transport": "vehicle,transport", "a letter from the Greek": "letter", "a shape": "geometry,shape",
    "a kind of doctor": "medicine,profession", "a vitamin": "nutrient,vitamin", "an animated Disney": "film,Disney film", "a superhero": "character,DC Comics,Marvel Comics,comics",
    "a character from the Harry Potter": "Harry Potter,character", "a character from Star Wars": "Star Wars,character", "a Pokémon": "Pokémon",
    "a musical instrument": "instrument,musical instrument", "a style of music": "music,music genre,genre", "a song by the Beatles": "Beatles song,song",
    "a song or an album by Taylor Swift": "Taylor Swift song,Taylor Swift album,song,album", "a James Bond film": "film", "a video game": "video game,video game series,game,series",
    "a mob": "Minecraft", "a Nintendo character": "character,Nintendo,Nintendo character", "an animated TV series": "TV series,animated TV series,American TV series,franchise",
    "a film director": "director,filmmaker,film director", "a Marvel film": "film", "a film by Studio Ghibli": "film", "a character from The Lord": "Middle-earth,character",
    "a Muppet": "Muppet,Sesame Street,character", "a country that has won": "country", "a band": "band,group,American band,musical group,duo",
    "a comedy series": "TV series,American TV series,British TV series,sitcom", "a musical, on": "musical,film", "a robot, android": "character,robot,Star Wars,Transformers",
    "a classical composer": "composer", "a sport": "sport", "a winter sport": "sport", "a board game": "board game,game", "a card game": "card game,game",
    "a martial art": "martial art", "a football (soccer) club": "football club", "a footballer": "footballer,soccer", "an NBA": "basketball", "an NFL": "American football",
    "a Formula 1": "racing driver,Formula One", "a tennis player": "tennis,tennis player", "a famous athlete": "athlete,sprinter,basketball,boxer,swimmer",
    "a yoga pose": "exercise,yoga", "a playground game": "game", "a games console": "console,video game console,computer", "a type of dance": "dance",
    "something you would find at a stadium": "sport", "a Major League": "baseball", "an NHL": "ice hockey", "a toy": "toy", "something you can do in": "sport,swimming",
    "something you find in a kitchen": "kitchen,utensil,cooking", "something you find in a bathroom": "bathroom,hygiene", "a tool": "tool,hand tool", "a piece of clothing": "clothing,garment",
    "a hat": "hat,headgear", "a kind of shoe": "shoe,footwear", "a piece of furniture": "furniture", "a colour": "color,colour", "a job": "profession,occupation",
    "a school subject": "subject,education", "something round": "object", "something with wheels": "vehicle", "a fabric": "fabric,textile,material", "a hobby": "hobby,game",
    "a feeling": "emotion", "a god, goddess": "mythology,Greek myth,deity", "a mythical": "mythology,legendary creature,folklore", "a president": "president",
    "a king or queen": "king,queen,monarch", "a play by": "play", "a fairy tale": "fairy tale,fable", "something people take on holiday": "travel", "something you keep in a fridge": "food",
}


# Categories from the studies with people that are not a question in the game.
QUALIFIERS |= {
    "a building for religious": "building", "a college": "university", "a drug": "drug", "a female first name": "given name,female given name", "a male first name": "given name,male given name",
    "a football penalty": "American football", "a football position": "American football", "a football team name": "American football", "a four": "animal", "a gardener": "tool",
    "a kind of money": "currency,coin,money", "a liquid": "liquid,drink", "a member of the clergy": "clergy,religion", "a metal": "metal,element", "a military title": "military rank",
    "a natural earth": "landform,geology", "a non-alcoholic": "drink", "a part of a building": "architecture,building", "a part of speech": "grammar", "a part of the human": "anatomy,body",
    "a precious stone": "gemstone,mineral", "a relative": "family,kinship", "a science": "science", "a snake": "snake", "a state": "state", "a substance for flavoring": "spice,food",
    "a thing that flies": "animal,aircraft", "a type of car": "car,automobile", "a type of footwear": "footwear,shoe", "a type of fuel": "fuel", "a type of human dwelling": "house,building",
    "a type of music": "music genre,music", "a type of reading": "publication,literature", "a type of ship": "ship,boat", "a type of vehicle": "vehicle", "a unit of": "unit",
    "a weapon": "weapon", "a weather": "weather", "an alcoholic": "alcoholic drink,drink", "an article of clothing": "clothing,garment", "an article of furniture": "furniture",
    "an elective office": "politics,office", "an herb": "herb,plant", "an occupation": "occupation,profession", "a crime": "crime", "a carpenter": "tool",
    "a bathroom": "bathroom", "a boat": "boat,ship", "a body of water": "water,geography", "a book genre": "literature,fiction,genre", "a building": "building,architecture",
    "a building material": "material,building material", "a citrus": "fruit", "a cosmetic": "cosmetics,makeup", "a dairy": "food,dairy", "a day of": "day", "a family": "family,kinship",
    "a farm animal": "animal", "a fish": "fish", "a fraction": "number,mathematics", "a fuel": "fuel", "a gardening": "tool,gardening", "a geometric": "geometry,shape", "a green vegetable": "vegetable,plant",
    "a hair colour": "hair,color", "a healthcare": "profession,medicine", "a human dwelling": "house,building", "a kitchen": "kitchen,utensil,cooking", "a legal": "law,profession", "a medical": "medicine",
    "a month": "month", "a natural landform": "landform,geology", "a negative": "emotion,psychology", "a non-violent": "crime", "a part of a boat": "nautical,ship", "a part of a tree": "plant,botany",
    "a part of the face": "anatomy", "a personal": "psychology,trait", "a piece of camping": "camping,equipment", "a piece of jewellery": "jewellery,jewelry", "a piece of living": "furniture",
    "a political": "politics,government", "a positive": "emotion,psychology", "a prime": "number", "a psychological": "mental disorder,disorder", "a racket": "sport", "a religion": "religion",
    "a religious building": "building,religion", "a room": "room", "a royal": "title", "a social": "event,social", "a statistical": "statistics", "a stinging": "insect", "a string": "musical instrument,instrument",
    "a symptom": "medicine,symptom", "a team": "sport", "a three": "geometry,shape", "a time": "time,day", "a two-dimensional": "geometry,shape", "a two-wheeled": "vehicle", "a type of meat": "meat,food",
    "a type of word": "grammar,linguistics", "a vehicle": "vehicle", "a violent": "crime", "a water bird": "bird", "a water sport": "sport", "a wind": "musical instrument,instrument",
    "an academic": "subject,discipline", "an art form": "art", "an artistic": "art,movement", "an emotion": "emotion", "an infectious": "disease", "an injury": "injury,medicine",
}


def qualifiers(topic: str) -> list[str]:
    """The longest match wins, so 'a winter sport' goes before 'a sport'."""
    found = [start for start in QUALIFIERS if topic.lower().startswith(start.lower())]
    return QUALIFIERS[max(found, key=len)].split(",") if found else []
