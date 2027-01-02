import { parse } from "./parse";

export const food = parse("food", `
? Name a type of pasta
10 spaghetti, macaroni = mac = mac and cheese, penne
15 orzo
30 lasagna = lasagne, fusilli, ravioli, tagliatelle, linguine, fettuccine, farfalle = bow tie = bow ties, rigatoni, tortellini
60 angel hair = capelli d'angelo, cannelloni, conchiglie = shells = pasta shells, gnocchi, orecchiette, pappardelle, vermicelli, ziti, cavatappi, bucatini, ditalini, tortelloni, rotini, manicotti, gemelli, cappelletti, stelline = stars, noodles = egg noodles
85 campanelle, casarecce, cavatelli, garganelli, mafaldine = mafalda, paccheri, pici, radiatori = radiatore, strozzapreti, trofie, tagliolini, agnolotti, bigoli, lumache, lumaconi, mezzelune, calamarata, capellini, chitarra = spaghetti alla chitarra, fregola, maltagliati, malloreddus = gnocchetti sardi, pastina, acini di pepe, anelli, rotelle = wheels = wagon wheels, sedani, tubetti, tubettini, spaghettini, spaghettoni, sagne, scialatielli, tortiglioni, trottole, gigli, busiate, culurgiones, pansotti, sorprese, troccoli, fileja, lasagnette, elicoidali, mezze maniche, alphabet pasta = alphabet = alphabetti
100 su filindeu

? Name a cheese
10 cheddar, mozzarella, parmesan = parmigiano = parmigiano reggiano, gouda
15 blue cheese = blue
30 brie, feta, swiss = swiss cheese, camembert, goat cheese = goats cheese = chevre, cream cheese, ricotta, edam, halloumi, american = american cheese, provolone, emmental = emmentaler, cottage cheese
60 gorgonzola, roquefort, stilton, gruyere, manchego, mascarpone, monterey jack, pepper jack, pecorino = pecorino romano, paneer, burrata, havarti, colby = colby jack, red leicester, wensleydale, babybel, string cheese, philadelphia, raclette, asiago, jarlsberg, port salut, boursin
85 appenzeller, beaufort, bel paese, bleu d'auvergne, brick, brillat-savarin, caerphilly, caciocavallo, cantal, chaource, cheshire, comte, cotija, crottin, danish blue, double gloucester, epoisses, fontina, grana padano, humboldt fog, idiazabal, kashkaval, labneh, lancashire, leerdammer, limburger, maasdam, mimolette, morbier, munster = muenster, neufchatel, oaxaca, ossau-iraty, pont l'eveque, queso fresco, quark, reblochon, robiola, saint-nectaire, scamorza, stracchino, stracciatella, tete de moine, tomme, vacherin, cambozola, dubliner, stinking bishop, taleggio, tilsit = tilsiter, velveeta, yarg = cornish yarg, chhurpi, leyden, boerenkaas, old amsterdam, saint agur, saint andre, wagasi, akkawi, nabulsi
100 casu marzu

? Name a fruit
10 apple, banana, orange
15 dragon fruit = pitaya
30 strawberry, grape, pear, mango, pineapple, watermelon, peach, cherry, lemon, kiwi = kiwifruit, blueberry, raspberry, lime, plum, coconut, avocado
60 blackberry, grapefruit, melon, cantaloupe, honeydew, apricot, papaya, pomegranate, passion fruit = maracuja, fig, date, lychee, tangerine, mandarin, clementine, cranberry, nectarine, guava, tomato, olive, starfruit = carambola, jackfruit, durian, plantain, prune, raisin, blackcurrant, redcurrant, gooseberry
85 acai, acerola, ackee, boysenberry, breadfruit, cherimoya, cloudberry, crabapple, currant, damson, elderberry, feijoa, goji berry = goji, greengage, huckleberry, jabuticaba, jujube, kumquat, lingonberry, longan, loganberry, loquat, mangosteen, medlar, mulberry, persimmon = sharon fruit, physalis = cape gooseberry, pomelo, prickly pear = cactus fruit, quince, rambutan, rose hip, salak = snake fruit, santol, sapodilla, satsuma, sloe, soursop = guanabana, tamarillo, tamarind, ugli fruit = ugli, yuzu, bergamot, blood orange, calamondin, custard apple, finger lime, langsat, marionberry, miracle fruit, noni, pawpaw, pepino, plumcot = pluot, rhubarb, sea buckthorn, tayberry, white currant, wolfberry, bilberry, chokeberry = aronia, juniper berry, cacao, cucumber, pumpkin, pepper
100 buddha's hand

? Name a vegetable
10 carrot, broccoli, potato, lettuce
15 artichoke
30 onion, cucumber, spinach, cabbage, cauliflower, corn = sweetcorn, peas = pea, celery, green beans = green bean = string beans, pepper = bell pepper, tomato, garlic, zucchini = courgette, eggplant = aubergine, asparagus, kale, pumpkin, mushroom, sweet potato
60 beet = beetroot, brussels sprouts = brussels sprout = sprouts, radish, leek, turnip, parsnip, squash = butternut squash, bok choy = pak choi, chard = swiss chard, okra, fennel, arugula = rocket, spring onion = scallion = green onion, shallot, rutabaga = swede, chili = chili pepper = chilli, ginger, iceberg, romaine, lima beans, yam, endive, water chestnut, bean sprouts, celeriac, watercress, collard greens = collards, edamame
85 bamboo shoots, bitter melon, black salsify = salsify, bitterleaf, cardoon, cassava = yuca, chayote, chicory, chinese cabbage = napa cabbage, daikon, dandelion, fiddleheads, horseradish, jerusalem artichoke = sunchoke, jicama, kohlrabi, lotus root, mustard greens, nopal, pattypan, purple sprouting broccoli, radicchio, romanesco, samphire, savoy cabbage, seaweed, snow peas = mangetout, sugar snap peas, sorrel, taro, tomatillo, wasabi, winter melon, broad beans = fava beans, broccolini = tenderstem, broccoli rabe = rapini, cress, mizuna, tatsoi, oca, purslane, luffa, kelp, gherkin, habanero, jalapeno, red onion, red cabbage, runner beans, skirret, sea kale
100 crosne

? Name a herb or spice
10 salt, pepper = black pepper, basil, cinnamon
15 saffron
30 oregano, parsley, mint, thyme, rosemary, garlic = garlic powder, ginger, paprika, cumin, curry = curry powder, turmeric, chili = chili powder = chilli, cilantro = coriander, nutmeg, vanilla
60 bay leaf = bay leaves = bay, cayenne = cayenne pepper, cardamom, chives = chive, cloves = clove, dill, sage, tarragon, fennel = fennel seed, mustard = mustard seed, star anise, allspice, lemongrass, marjoram, sesame = sesame seed, lavender, horseradish, wasabi, onion powder, italian seasoning, garam masala, msg
85 ajwain, anise = aniseed, annatto = achiote, asafoetida = hing, black cardamom, borage, caraway, catnip, celery seed, chervil, chamomile, curry leaf = curry leaves, dukkah, epazote, fenugreek, galangal, grains of paradise, juniper, kaffir lime = makrut lime, lemon balm, liquorice = licorice, long pepper, lovage, mace, mahlab, nigella = black seed, old bay, pandan, pink peppercorn, poppy seed, ras el hanout, rue, savory, shiso, sichuan pepper = szechuan pepper, sorrel, sumac, summer savory, tamarind, white pepper, za'atar, hyssop, five spice = chinese five spice, baharat, berbere, filé = gumbo file, herbes de provence, shichimi = togarashi, tonka bean, mugwort, woodruff, verbena = lemon verbena
100 amchur = mango powder

? Name a nut or an edible seed
10 peanut, almond, cashew, walnut
15 macadamia
30 pistachio, pecan, hazelnut = filbert, sunflower seed = sunflower, chestnut, brazil nut = brazil, pumpkin seed = pepita, coconut, pine nut, sesame = sesame seed
60 chia = chia seed, poppy seed, flaxseed = linseed = flax, acorn, hemp seed = hemp, quinoa, mustard seed, cocoa bean = cacao, coffee bean, tiger nut, fennel seed
85 candlenut = kukui, ginkgo = ginkgo nut, hickory, kola nut = cola nut, lotus seed, melon seed = watermelon seed, nigella, soy nut, beechnut, butternut, pili nut = pili, betel nut = areca, sacha inchi, shea nut, psyllium, pomegranate seed, egusi, breadnut, cobnut, baru, monkey puzzle nut, caraway seed, cumin seed, coriander seed, celery seed, amaranth, basil seed, wattleseed
100 mongongo = mongongo nut

? Name a type of bread
10 white = white bread, baguette, sourdough, garlic bread
15 banana bread
30 naan, pita, bagel, rye = rye bread, whole wheat = wholemeal = brown bread = wheat, ciabatta, focaccia, croissant, tortilla, toast, bun = roll, brioche, flatbread, french bread
60 breadstick = grissini, challah, chapati, cornbread, english muffin, pretzel, pumpernickel, roti, soda bread = irish soda bread, multigrain, hot dog bun, hamburger bun = burger bun, matzo = matzah, monkey bread, raisin bread, texas toast, crumpet, paratha, dinner roll, wrap, bao, zucchini bread, unleavened bread
85 anpan, arepa, bannock, barbari, batard, bialy, bolillo, boule, bruschetta, cottage loaf, crispbread = knackebrod, damper, fougasse, frybread, hallulla, injera, kulcha, lavash, lefse, limpa, malt loaf, melonpan, michetta, milk bread = shokupan = hokkaido milk bread, pain de mie, pane carasau, panettone, pan de sal, pao de queijo, piadina, pizza bianca, popover, potato bread, puri, rusk, sangak, scone, simit, spelt, stollen, tiger bread = dutch crunch, tsoureki, vienna = vienna bread, yorkshire pudding, khachapuri, bap, barmbrack, ezekiel bread, granary, hoagie roll, kaiser roll, laffa, msemen, obwarzanek, pain au levain, pogaca, raisin toast, steamed bun, vanocka, zopf
100 blaa

? Name a cake, pie or other sweet bake
10 chocolate cake, apple pie, cheesecake, cookie = cookies = biscuit
15 red velvet = red velvet cake
30 brownie = brownies, cupcake, carrot cake, doughnut = donut, muffin, pumpkin pie, birthday cake, cherry pie, pancake, croissant, tiramisu, cinnamon roll, waffle, sponge cake, ice cream cake, wedding cake, pound cake, angel food cake, macaron
60 banana bread, black forest gateau = black forest cake = black forest, boston cream pie, christmas cake = fruitcake, coffee cake, cream puff = profiterole, creme brulee, eclair, fudge cake, gingerbread, key lime pie, lemon meringue pie = lemon meringue, pecan pie, scone, shortbread, strudel = apple strudel, swiss roll, victoria sponge, baklava, blueberry pie, bundt cake, churro = churros, funnel cake, danish = danish pastry, lava cake = molten cake, meringue, peach cobbler = cobbler, flapjack, rhubarb crumble = crumble = apple crumble, turnover, pain au chocolat, marble cake, tart, sweet potato pie, upside-down cake = pineapple upside down cake, whoopie pie, custard tart, lemon cake, lemon bar, pop tart
85 angel cake, baba = rum baba, bakewell tart, banoffee pie, battenberg, beignet, berliner, blondie, brandy snap, cannoli, canele, cassata, chelsea bun, chess pie, chiffon cake, clafoutis, croquembouche, dacquoise, devil's food cake, dobos torte, dundee cake, eccles cake, financier, florentine, french silk pie, frangipane, friand, galette, genoise, german chocolate cake, grasshopper pie, hamantaschen, hummingbird cake, jaffa cake, jam tart, kaiserschmarrn, king cake, kouign-amann, kringle, lady finger, lamington, lardy cake, lebkuchen, linzer torte, madeira cake, madeleine, medovik = honey cake, mille-feuille = napoleon, mince pie, mississippi mud pie = mud pie, mooncake, opera cake, panettone, parkin, paris-brest, pastel de nata, pavlova, petit four, pithivier, princess cake, rock cake, rugelach, sachertorte, saint honore, sfogliatella, shoofly pie, simnel cake, snickerdoodle, spotted dick, sticky toffee pudding, stollen, stroopwafel, sugar cream pie, tarte tatin, tres leches = tres leches cake, treacle tart, welsh cake, yule log, kladdkaka, limburgse vlaai = vlaai, poffertjes, kunefe, mochi, smith island cake, tompouce
100 schneeball

? Name a soup or stew
10 tomato = tomato soup, chicken noodle = chicken noodle soup = chicken soup, ramen
15 gazpacho
30 clam chowder = chowder, minestrone, french onion = onion soup, mushroom = cream of mushroom = mushroom soup, vegetable = vegetable soup, pumpkin = pumpkin soup, beef stew, pho, miso = miso soup, lentil = lentil soup, split pea = pea soup, chili = chili con carne, broccoli cheddar = broccoli and cheddar, potato soup, goulash, alphabet soup
60 borscht, bouillabaisse, butternut squash = butternut squash soup, egg drop = egg drop soup, gumbo, hot and sour = hot and sour soup, irish stew, lobster bisque = bisque, tom yum, wonton = wonton soup, tortilla soup, leek and potato = potato leek, corn chowder, black bean soup, beef bourguignon, curry, ratatouille, jambalaya, udon, laksa, carrot soup, cabbage soup, asparagus soup, fish soup, italian wedding soup, coq au vin, pot roast, matzo ball soup
85 ajiaco, avgolemono, ash, bak kut teh, birria, brunswick stew, bun bo hue, burgoo, caldo verde, callaloo, caldo de pollo, canh chua, cassoulet, cioppino, cock-a-leekie, cullen skink, congee, feijoada, fish chowder, fufu soup, harira, hot pot, jjigae = kimchi jjigae, kharcho, khao soi, lobscouse = scouse, menudo, moqueca, mulligatawny, oxtail = oxtail soup, pepper pot, pozole, ribollita, rasam, sancocho, shchi, samgyetang, solyanka, sopa de ajo, stracciatella, sukiyaki, tagine, tarator, tom kha = tom kha gai, vichyssoise, waterzooi, zuppa toscana, zurek, zarzuela, snert = erwtensoep, hutspot, hunter's stew = bigos, peanut stew = groundnut stew, peanut soup, egusi soup, sinigang, tteokguk, turtle soup, shark fin soup, mercimek, pea and ham, doenjang jjigae, sambar
100 bird's nest = bird's nest soup

? Name something you can put on a pizza
10 cheese = mozzarella, pepperoni, mushrooms = mushroom, tomato = tomato sauce = tomatoes
15 pineapple
30 ham, sausage, olives = olive = black olives, onion = onions = red onion, bacon, peppers = pepper = bell pepper = green pepper, chicken = bbq chicken, basil, anchovies = anchovy, spinach, salami, garlic, beef = ground beef = minced beef, jalapeno = jalapenos
60 arugula = rocket, artichoke = artichokes = artichoke hearts, barbecue sauce = bbq sauce, chorizo, prosciutto = parma ham, sweetcorn = corn, tuna, feta, parmesan, ricotta, goat cheese, broccoli, chili = chili flakes, oregano, pesto, egg = eggs, meatballs = meatball, pulled pork, sun-dried tomatoes, eggplant = aubergine, zucchini = courgette, shrimp = prawns = prawn, gorgonzola = blue cheese, cheddar, buffalo chicken, kebab = doner, steak, hot sauce, ranch
85 avocado, banana, asparagus, burrata, capers, caramelized onions, clams, duck, figs = fig, fries, gouda, honey = hot honey, kale, lamb, mashed potato, mussels, 'nduja, nutella = chocolate, pancetta, pear, potato = potatoes, provolone, salmon = smoked salmon, squid = calamari, truffle = truffle oil, turkey, walnuts, pickles = pickle, kimchi, mac and cheese, mortadella, bresaola, speck, leek, brussels sprouts, cauliflower, creme fraiche, crab, lobster, scallops, rosemary, pine nuts, balsamic = balsamic glaze, apple, sauerkraut, kangaroo, peas, green curry, tofu, pepperoncini, hot dog, cherry tomatoes, snails
100 zebra

? Name something people eat for breakfast
10 cereal, eggs = egg = fried egg = scrambled eggs, toast, pancakes = pancake
15 avocado toast
30 bacon, waffles = waffle, oatmeal = porridge, yogurt = yoghurt, bagel, croissant, sausage = sausages, fruit, muffin, omelette = omelet, french toast, banana, granola, donut = doughnut, bread
60 baked beans = beans, hash browns = hash brown, burrito = breakfast burrito, smoothie = smoothie bowl, english muffin, muesli, cornflakes, cheerios, eggs benedict, full english = english breakfast = full english breakfast, pop tarts = pop tart, biscuits and gravy = biscuits, grits, ham, leftover pizza = pizza, cinnamon roll, crumpets = crumpet, poached egg, boiled egg, jam, peanut butter, cheese, coffee, orange juice, apple, blueberries, protein shake, toaster strudel, breakfast sandwich = mcmuffin = egg mcmuffin, avocado, frittata, quiche, crepes = crepe, lucky charms, weetabix, frosted flakes, strawberries
85 acai bowl = acai, arepas, black pudding, chia pudding, chilaquiles, churros, congee, corned beef hash, dim sum, dosa, dutch baby, english kippers = kippers, ful medames = ful, hagelslag = chocolate sprinkles, huevos rancheros, idli, kedgeree, kaya toast, lox, marmalade, menemen, miso soup, natto, nasi lemak, pain au chocolat, pandesal, paratha, pho, poha, rice, scrapple, shakshuka, smoked salmon, soldiers = egg and soldiers, steak and eggs, tamago = tamagoyaki, tofu scramble, upma, vegemite = marmite, youtiao, migas, puri, tamales, gallo pinto, breakfast taco = breakfast tacos, overnight oats, rusk, mushrooms, tomatoes, babka, danish, jianbing, simit, olives, honey, nutella
100 cold spaghetti

? Name something you can put in a sandwich
10 ham, cheese, lettuce, peanut butter = peanut butter and jelly = pb&j
15 potato chips = chips = crisps
30 turkey, tomato, chicken, bacon, tuna, egg = egg salad = egg mayo, mayonnaise = mayo, jam = jelly, mustard, salami, butter, roast beef = beef, cucumber, onion, pickles = pickle, ketchup
60 avocado, hummus, pastrami, cream cheese, nutella, banana, steak, meatballs = meatball, sausage, pepperoni, grilled cheese, cheddar, mozzarella, spinach, sprouts, pulled pork, coleslaw, chicken salad, honey, bologna, olives, corned beef, peppers, smoked salmon = salmon, swiss cheese, hot sauce, prawn = shrimp, falafel, brie, prosciutto, arugula = rocket, pesto, fish fingers, marmite, barbecue sauce, fried egg
85 anchovies, artichoke, beetroot, black pudding, chutney, crab, cranberry sauce, duck, eggplant, fries = chip butty, goat cheese, halloumi, horseradish, ice cream, kimchi, liverwurst, lobster, marshmallow fluff = fluff, mortadella, sauerkraut, sardines, sprinkles = fairy bread, spam, tempeh, tofu, tongue, vegemite, veggie burger, portobello = mushrooms = mushroom, tahini, piccalilli, pate, pickled herring = herring, prosciutto cotto, chorizo, apple, pear, grape, carrot, kale, radish, relish, aioli, sriracha, guacamole, croqueta, hagelslag = chocolate sprinkles, soft-shell crab, sugar, watercress, stuffing, yorkshire pudding, cheese and onion, chocolate, bread, oysters = po' boy, fried chicken, schnitzel, gherkin, lox
100 toast = toast sandwich

? Name a Japanese food or drink
10 sushi, ramen
15 fugu = pufferfish
30 tempura, sashimi, miso soup = miso, teriyaki = chicken teriyaki, udon, soba, mochi, sake, edamame, gyoza, matcha, wasabi, katsu = tonkatsu = chicken katsu, rice, soy sauce
60 bento, california roll, dango, dorayaki, donburi, green tea, katsu curry = japanese curry, kobe beef, maki, nigiri, okonomiyaki, onigiri, panko, pocky, ramune, seaweed = nori, shabu-shabu, sukiyaki, takoyaki, taiyaki, teppanyaki, tofu, wagyu, yakisoba, yakitori, ponzu, gyudon, temaki, asahi, tamagoyaki = tamago, karaage
85 agedashi tofu, anmitsu, anpan, chawanmushi, chankonabe = chanko, daifuku, dashi, furikake, gari, hayashi rice, hijiki, inari = inarizushi, kaiseki, kakigori, kamaboko, katsuobushi = bonito flakes, katsudon, kombu, kushikatsu, manju, melonpan, mentaiko, mirin, monjayaki, motsunabe, mugicha, nabe, natto, nikujaga, oden, omurice, oyakodon, senbei, shochu, shoyu, somen, tare, tataki, tsukemen, tsukemono, umeboshi, unagi, unadon, uni, warabi mochi, wakame, yakiniku, yokan, yuba, yudofu, zaru soba, zosui, hiyayakko, konjac = konnyaku, shirataki, calpis, chirashi, castella, ikura, goma dare, strawberry sando = sando, sapporo, yuzu
100 basashi

? Name a Mexican or Tex-Mex dish
10 taco = tacos, burrito, quesadilla, nachos
15 chili con carne = chili
30 enchilada = enchiladas, guacamole, fajita = fajitas, salsa, churros = churro, tortilla = tortilla chips, tamales = tamale, refried beans, queso = chile con queso
60 chimichanga, pico de gallo, tostada, mole = mole poblano, pozole, chilaquiles, elote, carne asada, carnitas, ceviche, huevos rancheros, taquito = taquitos, tres leches, flan, burrito bowl, barbacoa, al pastor = tacos al pastor, horchata, chile relleno = chiles rellenos, tortilla soup, fish taco = fish tacos, empanada, birria, flautas, torta, sopaipilla, mexican rice
85 sopes = sope, gorditas = gordita, huaraches = huarache, menudo, cochinita pibil, tlayuda, esquites, chiles en nogada, arroz con leche, cabrito, caldo de res, cemita, champurrado, conchas = concha = pan dulce, chapulines, discada, escamoles, panucho, salbutes, pambazo, memela, molletes, migas, nopales, papadzules, pastel azteca, queso fundido, romeritos, tinga, tlacoyo, aguachile, chorizo, frijoles charros, chicharron, michelada, tejuino, buñuelos, alambre, camarones a la diabla, capirotada, machaca, walking taco = frito pie, seven-layer dip, sincronizada
100 huitlacoche

? Name a dish or bread from India or its neighbours
10 naan, curry, butter chicken = murgh makhani, chicken tikka masala = tikka masala
15 chicken vindaloo = vindaloo
30 samosa, biryani, tandoori chicken = tandoori, korma, dal = daal = lentils, roti, papadum = poppadom, pakora, chapati, paneer, chai, rice, raita, palak paneer = saag paneer, chutney
60 dosa, onion bhaji = bhaji, lassi = mango lassi, paratha, jalfrezi, rogan josh, madras, saag, chana masala = chole, aloo gobi, gulab jamun, kulfi, idli, vada, sambar, matar paneer, mango chutney, momo, pani puri = golgappa, pav bhaji, puri, korma curry, balti, seekh kebab, tikka = chicken tikka, pilau = pulao, ladoo = laddu, jalebi, dal makhani, naan bread
85 aloo paratha, aloo tikki, appam, barfi = burfi, bhatura, bhel puri, bhindi masala, butter naan, chaat, chettinad, dahi puri, dhansak, dhokla, fish curry, gajar halwa, goan fish curry, haleem, halwa, keema, kheer, khichdi, korma naan, kothu roti, kottu, kulcha, lahmacun, malai kofta, medu vada, misal pav, nihari, nilgiri, papdi chaat, pasanda, peshwari naan, poha, pongal, pootharekulu, puttu, rajma, rasam, rasgulla, rasmalai, sev, shahi paneer, sheer khurma, tadka dal, thali, thukpa, uttapam, upma, vada pav, xacuti, chicken 65, hoppers, pathia, makki di roti, undhiyu, baingan bharta, dal bhat, litti chokha, cafreal, sorpotel
100 bombil = bombay duck

? Name a chocolate bar or candy
10 Snickers, KitKat, Twix, M&M's = MMs
15 Candy corn
30 Mars = Mars bar, Skittles, Reese's = Reese's peanut butter cups, Milky Way, Hershey's = Hershey bar, Haribo = gummy bears, Bounty, Starburst, Jolly Rancher, Oreo, lollipop, Toblerone, Milka, gum = bubblegum
60 Almond Joy, Butterfinger, Crunch = Nestle Crunch, Sour Patch Kids, Swedish Fish, Twizzlers, Smarties, Maltesers, Dairy Milk, Crunchie, Flake, Aero, Galaxy, Ferrero Rocher, Kinder Bueno, Kinder Surprise, Lindt, Tic Tac, Mentos, Werther's = Werther's Original, 3 Musketeers = Three Musketeers, Airheads, Nerds, Baby Ruth, Hershey's Kisses = Kisses, Jelly Beans = Jelly Belly, liquorice = licorice, Lion, Mike and Ike, Milk Duds, Payday, Pez, Rolo, Tootsie Roll, Twirl, Wispa, York Peppermint Pattie, caramel, toffee, fudge, marshmallow, cotton candy, candy cane, Laffy Taffy, Tony's Chocolonely, Warheads, Take 5, Cadbury Creme Egg = Creme Egg, Ring Pop
85 100 Grand, 5th Avenue, After Eight, Bassetts, Big Hunk, Boost, Bit-O-Honey, Bon Bon, Caramello, Celebrations, Charleston Chew, Chomp, Chupa Chups, Curly Wurly, Daim, Dove, Dots, Double Decker, Drumstick, Dum Dums, Fizz Wiz, Freddo, Fruit Pastilles, Fry's Turkish Delight, Good & Plenty, Goobers, Guylian, Heath = Heath bar, Hi-Chew, Hot Tamales, Jawbreaker = Gobstopper, Junior Mints, Krackel, Lemonheads, Life Savers, Love Hearts, Mallo Cup, Mamba, Mounds, Mr. Goodbar, Necco Wafers, Oh Henry, Parma Violets, Picnic, Polo, Pop Rocks, Quality Street, Raisinets, Red Vines, Refreshers, Riesen, Ritter Sport, Roses, Runts, Salt water taffy, Sherbet, Skor, Smarties Rockets, SweeTarts, Symphony, Terry's Chocolate Orange, Topic, Violet Crumble, Whatchamacallit, Whoppers, Wine Gums, Wonka Bar, Yorkie, Zero, Zagnut, Zotz, drop = salted liquorice, rock candy, Sugus, Duplo, Hanuta, Knoppers
100 Chick-O-Stick

? Name a fast-food or coffee chain
10 McDonald's = McDonald, Burger King, KFC = Kentucky Fried Chicken, Starbucks
15 In-N-Out = In-N-Out Burger
30 Subway, Wendy's, Taco Bell, Pizza Hut, Domino's, Chick-fil-A, Dunkin = Dunkin' Donuts, Five Guys, Popeyes, Chipotle
60 Arby's, Dairy Queen, Panda Express, Papa John's, Little Caesars, Sonic, Jack in the Box, Shake Shack, White Castle, Costa = Costa Coffee, Greggs, Tim Hortons, Nando's, Panera = Panera Bread, Krispy Kreme, Whataburger, Carl's Jr, Hardee's, Jimmy John's, Jersey Mike's, Culver's, Wingstop, Long John Silver's, Auntie Anne's, Cinnabon, Quiznos, Raising Cane's = Canes, Jollibee, Baskin-Robbins, A&W
85 Bojangles, Checkers, Rally's, Church's = Church's Chicken, Del Taco, El Pollo Loco, Zaxby's, Krystal, Steak 'n Shake, Freddy's, Smashburger, Habit = The Habit, Fatburger, Firehouse Subs, Potbelly, Qdoba, Moe's = Moe's Southwest Grill, Blaze Pizza, Sbarro, Marco's, Peet's = Peet's Coffee, Caffe Nero, Pret = Pret a Manger, Leon, Wagamama, Wimpy, Yo Sushi, Itsu, Chicken Cottage, Quick, Max, Hesburger, Mos Burger, Lotteria, Yoshinoya, Hungry Jack's, Red Rooster, Oporto, Guzman y Gomez, FEBO, Kwalitaria, Nordsee, Telepizza, Vapiano, Gong Cha, Luckin = Luckin Coffee, Mixue, Dutch Bros, Jamba = Jamba Juice, Wienerschnitzel, Nathan's = Nathan's Famous, Dave's Hot Chicken, Captain D's, Crumbl, Insomnia Cookies, Wetzel's Pretzels, Chopt, Sweetgreen, Cava, Noodles & Company, Steers, Harvey's, Mary Brown's, Swiss Chalet, Pollo Tropical, Taco John's, Taco Cabana, Runza
100 Skyline Chili

? Name a soft drink or soda brand
10 Coca-Cola = Coke, Pepsi, Fanta, Sprite
15 Dr Pepper
30 7UP = Seven Up, Mountain Dew, Red Bull, Monster, Gatorade, Root Beer, Diet Coke, Lipton = ice tea = Lipton Ice Tea, Schweppes, ginger ale, lemonade
60 A&W, Canada Dry, Crush, Dasani, Powerade, Mug, Barq's, Sunkist, Snapple, Arizona, Oasis, Lucozade, Ribena, Irn-Bru, Lilt, Tango, Orangina, San Pellegrino, Perrier, La Croix, Rockstar, Mello Yello, Mirinda, Coke Zero = Coca-Cola Zero, Pepsi Max, Cream soda, tonic water, Kool-Aid, Capri Sun, Prime, Bang, Celsius, Squirt, Fresca, Mr Pibb = Pibb, Sierra Mist, Tropicana, Jarritos, Vitaminwater, Body Armor, Ramune, Hawaiian Punch
85 Ale-8-One, Almdudler, Aquarius, Apollo, Big Red, Bionade, Bundaberg, Cheerwine, Chinotto, Club-Mate, Cherry Coke = Cherry Cola, Vanilla Coke, Dandelion and Burdock, Faygo, Fentimans, Fritz-Kola, Guarana = Guarana Antarctica, Hansen's, IBC, Inca Kola, Jolt, Jones = Jones Soda, Julmust, Kas, Kinnie, Kvass, L&P = Lemon & Paeroa, Limca, Milkis, Moxie, NOS, Ocean Spray, Ollipop = Olipop, Poppi, Pocari Sweat, R. White's, RC Cola = Royal Crown, Rivella, Rubicon, Sarsaparilla, Shloer, Slice, Solo, Sumol, Surge, TaB, Thums Up, Ting, Tizer, Topo Chico, Vernors, Vimto, Virgil's, Virgin Cola, Vita Coco, Calpis, Crystal Pepsi, Chubby, Cactus Cooler, Bubly, Waterloo, Spindrift, Stewart's, Hires, Dad's, Burn, Relentless, Reign, Ghost, Bawls
100 Green River

? Name an ice cream flavour
10 vanilla, chocolate, strawberry
15 bubblegum
30 mint chocolate chip = mint choc chip = mint = mint chip, cookie dough, cookies and cream = oreo, pistachio, coffee, caramel = salted caramel, banana, rocky road, mango, lemon, chocolate chip = stracciatella, coconut, raspberry, hazelnut
60 rum raisin = rum and raisin, butter pecan, birthday cake, neapolitan, peanut butter, cherry, cotton candy, matcha = green tea, blueberry, cheesecake, dulce de leche, pineapple, peach, toffee, moose tracks, orange = creamsicle, brownie = fudge brownie, chocolate fudge = fudge, french vanilla, honeycomb, maple walnut, melon, pecan, praline, blackberry, butterscotch, passion fruit, tutti frutti, watermelon, white chocolate, yogurt, apple = apple pie, lime, nutella, superman, cherry garcia, marshmallow, pumpkin = pumpkin spice, speculoos = biscoff, cinnamon
85 amarena, avocado, bacon, beer, black sesame, blue moon, black raspberry, burnt almond, chili = chili chocolate, cardamom, corn, durian, earl grey, eggnog, fior di latte, garlic, ginger, guava, gingerbread, gianduja, grapefruit, hokey pokey, horchata, key lime, kulfi, lavender, licorice = liquorice, lychee, malaga, malt, olive oil, panna cotta, papaya, pear, pepper, pomegranate, red bean, rhubarb, rose, saffron, smurf, soursop, spumoni, sweet potato = ube, taro, tiramisu, tres leches, turkish delight, wasabi, zabaglione, champagne, charcoal, buttermilk, brown butter, rainbow sherbet = sherbet, honey, fig, mastic, mascarpone, amaretto, basil, violet
100 lobster

? Name a sauce, dip or condiment
10 ketchup = tomato ketchup, mayonnaise = mayo, mustard, barbecue = bbq = bbq sauce = barbecue sauce
15 ranch = ranch dressing
30 soy sauce, hot sauce = tabasco, salsa, guacamole, hummus, sriracha, tomato sauce = marinara, gravy, pesto, honey mustard, garlic sauce = garlic mayo, tartar sauce = tartare, curry sauce = curry ketchup, sour cream
60 aioli, alfredo, balsamic vinegar = vinegar, bechamel, bolognese, buffalo sauce, caesar dressing = caesar, chutney = mango chutney, cranberry sauce, hollandaise, horseradish, hoisin, maple syrup, peanut sauce = satay, oyster sauce, relish, sweet chili = sweet chili sauce, sweet and sour, tahini, teriyaki, thousand island, tzatziki, wasabi, worcestershire sauce = worcester sauce, fish sauce, blue cheese = blue cheese dressing, brown sauce = HP sauce, cheese sauce = queso, chocolate sauce = chocolate syrup, duck sauce, big mac sauce = burger sauce, mint sauce, carbonara, cocktail sauce, olive oil, vinaigrette = italian dressing
85 a1 = a1 sauce = steak sauce, adobo, ajvar, arrabbiata, baba ganoush = baba ghanoush, bagna cauda, bernaise = bearnaise, bread sauce, chimichurri, chipotle mayo, creme anglaise = custard, demi-glace, dijon, doubanjiang, enchilada sauce, gochujang, harissa, labneh, mole, mornay, muhammara, mushroom sauce, nam jim, nuoc cham, peppercorn sauce, peri-peri = piri piri, piccalilli, pico de gallo, plum sauce, ponzu, puttanesca, raita, ragu, remoulade, romesco, sambal = sambal oelek, salsa verde, samurai sauce, schezwan, tapenade, taramasalata, tonkatsu sauce, toum, veloute, vodka sauce, white sauce, xo sauce, za'atar dip, yum yum sauce, zhug, joppiesaus, fry sauce, banana ketchup, kewpie, lingonberry jam, apple sauce, redeye gravy, mostarda, marie rose, caramel sauce, spinach dip = spinach artichoke dip, french onion dip, hot honey, mumbo sauce = mambo sauce, gentleman's relish
100 garum

? Name a dish made with potatoes
10 french fries = fries, chips = crisps = potato chips, mashed potatoes = mash = mashed potato, baked potato = jacket potato
15 tater tots
30 potato salad, hash browns = hash brown, roast potatoes, potato wedges = wedges, curly fries, potato soup, shepherd's pie, fish and chips, scalloped potatoes, potato skins, poutine, gratin = potato gratin = au gratin, sweet potato fries
60 gnocchi, latkes = latke = potato pancake, potato pancakes, croquettes = croquette, waffle fries, cottage pie, hasselback potatoes = hasselback, loaded fries, bangers and mash, tortilla espanola = spanish omelette = spanish tortilla, dauphinoise = potatoes dauphinoise, boiled potatoes, twice-baked potatoes, colcannon, pierogi, raclette, new potatoes, potato bread, rosti, clam chowder, home fries, aloo gobi, beef stew, smiley fries, loaded baked potato
85 aligot, aloo paratha, aloo tikki, batata vada, bombay potatoes = bombay aloo, boxty, bubble and squeak, champ, causa, cepelinai, chip butty, duchess potatoes, fondant potatoes, funeral potatoes, gamjatang, hachis parmentier, irish stew, janssons temptation, kartoffelsalat, knish, kroppkaka, kugel, lefse, llapingachos, lyonnaise = lyonnaise potatoes, massaman curry, masala dosa, nikujaga, papas a la huancaina, papas arrugadas, patatas bravas, pommes anna, pommes souffles, potato dauphine, potato kugel, potato scone = tattie scone, rappie pie, rakfisk, samosa, scouse, stamppot, stovies, tartiflette, truffade, vada pav, korokke, kapsalon, tornado potato, salchipapas, rumbledethumps, gamja jorim, knodel = kartoffelknodel = potato dumplings, hutspot, lomo saltado, potato farl, neeps and tatties, kumpir
100 clapshot

? Name a food that is usually green
10 lettuce, broccoli, cucumber, peas = pea
15 pistachio
30 spinach, lime, avocado, kale, green beans = beans, apple = green apple, grapes = green grapes, cabbage, celery, asparagus, kiwi, guacamole, pickle = pickles = gherkin, zucchini = courgette, green pepper = bell pepper = pepper
60 brussels sprouts = sprouts, olives = green olives, pesto, edamame, leek, mint, basil, parsley, cilantro = coriander, okra, bok choy = pak choi, artichoke, arugula = rocket, pear, matcha, seaweed = nori, jalapeno, wasabi, green onion = spring onion = scallion, honeydew = honeydew melon, collard greens, watercress, green tea, jello = green jello, mint chocolate chip, lima beans, pea soup = split pea soup, salad, gummy bear, dill, chives, rosemary, thyme, sage, oregano
85 bitter melon, broccolini, caesar salad, chard, chayote, chimichurri, chlorella, dolmades = stuffed grape leaves, endive, fava beans = broad beans, feijoa, fennel, fiddleheads, green curry, green tomato = fried green tomatoes, green eggs, greengage, iceberg, key lime pie, kohlrabi, lemongrass, mangetout = snow peas, moss, mung beans, mushy peas, nettles = nettle, nopal, palak paneer = saag, pandan, poblano, pumpkin seeds = pepitas, purslane, romaine, romanesco, rosemary oil, salsa verde, samphire, savoy, shamrock shake, sorrel, soursop, spirulina, sugar snap peas, tarragon, tomatillo, turnip greens, mustard greens, capers, cactus, gooseberry, guava, thai basil, grasshopper pie, creme de menthe, swiss chard, zhug, samosa chutney, ackee, aloe vera, mojito, caviar
100 green ham = green eggs and ham

? Name a fish or other seafood that people eat
10 salmon, tuna, shrimp = prawn = prawns, cod
15 caviar = roe
30 crab, lobster, squid = calamari, octopus, oyster = oysters, mussels = mussel, clam = clams, trout, tilapia, sardine = sardines, haddock, halibut, herring, mackerel, sea bass = bass, anchovy = anchovies, catfish, scallop = scallops, swordfish
60 carp, crayfish = crawfish, eel, flounder, grouper, mahi-mahi, monkfish, plaice, pollock = pollack, red snapper = snapper, sole, sea bream = bream, turbot, perch, pike, cuttlefish, langoustine = scampi, sea urchin = uni, krill, pufferfish = fugu, shark, skate, stingray = ray, whitebait, barramundi, king crab, tiger prawn, hake, conch, seaweed, walleye, marlin
85 abalone, amberjack, arctic char = char, arapaima, barracuda, blowfish, bonito, branzino, burbot, butterfish, chilean sea bass, cockle = cockles, coley, cusk, dab, dogfish, dorade = dorado, garfish, geoduck, gurnard, hamachi = yellowtail, jellyfish, john dory, kingfish, lamprey, ling, limpet, mullet, milkfish, mantis shrimp, orange roughy, orata, pangasius = basa, periwinkle = winkle, pilchard, pompano, porgy, razor clam, redfish, rockfish, roach, sablefish = black cod, sailfish, sea cucumber, smelt, snow crab, soft-shell crab, spider crab, sprat, stockfish, sturgeon, surimi, tench, tilefish, tooth fish = patagonian toothfish, whelk, whiting, wolffish, wahoo, zander = pikeperch, yabby, dungeness crab, goose barnacle = barnacle = percebes, shad, lumpfish, rainbow trout, unagi, escolar, opah, lionfish
100 sea squirt

? Name a type of coffee or tea
10 latte = cafe latte, cappuccino, espresso, green tea, black tea
15 decaf
30 iced coffee, mocha, americano, black coffee, earl grey, chamomile = camomile, matcha, iced tea, herbal tea, mint tea = peppermint tea, english breakfast = english breakfast tea, macchiato, frappuccino = frappe, flat white, chai = chai tea, milk tea, bubble tea = boba = boba tea, instant coffee
60 cold brew, oolong, white tea, jasmine tea = jasmine, lemon tea, ginger tea, rooibos, pumpkin spice latte, irish coffee, turkish coffee, filter coffee = drip coffee, cortado, ristretto, peach tea = peach iced tea, oat milk latte, chai latte, caramel macchiato, iced latte, matcha latte, vanilla latte, lungo, white coffee = coffee with milk, darjeeling, lady grey, yerba mate = mate, fruit tea, raspberry tea, hibiscus tea, double espresso = doppio, affogato, hazelnut latte, milk coffee, sweet tea, assam, cafe au lait, kombucha, arabica, robusta, dalgona = dalgona coffee, builder's tea, sleepy tea, vietnamese coffee = egg coffee, nitro cold brew
85 antoccino, barley tea, black eye, blooming tea, breve = cafe breve, bulletproof coffee, butterfly pea tea, butter tea, cafe con leche = cafe con hielo, cafe de olla, cafezinho, caffe corretto = corretto, ceylon = ceylon tea, chaga tea, chrysanthemum tea, cinnamon tea, civet coffee = kopi luwak, coffee with condensed milk, cowboy coffee, cuban coffee = cafe cubano, dandelion tea = dandelion coffee, dirty chai, echinacea tea, espresso con panna, espresso martini, espresso tonic, fennel tea, french press = french press coffee = cafetiere coffee, galao, gingerbread latte, ginseng tea, genmaicha, gibraltar, greek coffee = freddo espresso = freddo cappuccino, gunpowder tea = gunpowder, hojicha, hong kong milk tea, hot toddy, irish breakfast = irish breakfast tea, karak = karak chai, keemun, kenyan coffee = kenyan tea, kopi, kopi tubruk, lapsang souchong = lapsang, latte macchiato, lavender latte, lemongrass tea, licorice tea = liquorice tea, liberica, linden tea, long black, long island iced tea, magic, mazagran, masala chai, melange = wiener melange = einspanner, mocha frappe, moroccan mint tea = moroccan mint, mushroom coffee, nettle tea, noon chai, pour over = pour-over coffee, prince of wales, pu-erh, pumpkin spice tea, red eye, red tea, rose tea, rosehip tea, russian caravan, sage tea, sencha, sikhye, smoky tea, thai tea = thai iced tea, teh tarik, tieguanyin, turmeric latte = golden milk, turmeric tea, vienna coffee, yellow tea, yuzu tea, yuenyeung, white chocolate mocha = white mocha, koffie verkeerd, pharisaer
100 cascara

? Name a cocktail or mixed drink
10 mojito, margarita, martini, pina colada, cosmopolitan = cosmo
15 long island iced tea
30 gin and tonic = gin tonic = g&t, old fashioned, sex on the beach, moscow mule, bloody mary, aperol spritz = aperol, espresso martini, mimosa, manhattan, rum and coke = cuba libre, daiquiri = strawberry daiquiri, tequila sunrise, white russian, negroni, whiskey sour = whisky sour, screwdriver = vodka orange, mai tai, vodka soda, jagerbomb
60 pornstar martini = passion fruit martini, caipirinha, bellini, blue lagoon, black russian, dark and stormy = dark 'n' stormy, paloma, tom collins, singapore sling, hurricane, dirty martini, vodka martini, amaretto sour, appletini, blue hawaiian = blue hawaii, buck's fizz, kir royale = kir, lemon drop = lemon drop martini, mint julep, pimm's, pink gin, punch = fruit punch, sangria, sazerac, shirley temple, sidecar, vodka cranberry, vodka red bull, white claw, zombie, hugo spritz = hugo, french 75, gimlet, jungle bird, kamikaze, irish coffee, eggnog, mudslide, whiskey and coke = jack and coke, vesper = vesper martini, baby guinness, strawberry margarita = spicy margarita, limoncello spritz, campari spritz, snakebite, fuzzy navel, grasshopper, highball, virgin mojito, michelada, shandy = radler, mocktail
85 adonis, alabama slammer, americano, angel face, aviation, b-52, bay breeze = sea breeze, bahama mama, bee's knees, between the sheets, bijou, black velvet, blood and sand, boulevardier, bramble, brandy alexander = alexander, brandy sour, bronx, bullshot, caesar, canchanchara, cape codder, caipiroska, champagne cocktail, clover club, colorado bulldog, corpse reviver = corpse reviver no. 2, crusta = brandy crusta, death in the afternoon, derby, dubonnet, el diablo, electric lemonade = blue lemonade, fernet con coca = fernandito, fizz = gin fizz = ramos gin fizz, flaming lamborghini, flaming moe, french connection, french martini, garibaldi, gibson, gin gin mule, gin sling, gluhwein = mulled wine, godfather, godmother, golden cadillac, golden dream, green beast, grog, hanky panky, harvey wallbanger, hemingway special = hemingway daiquiri, horse's neck, hot buttered rum, hot toddy, illegal, john collins, jungle juice, kalimotxo, kentucky mule, last word, london mule, martinez, mary pickford, melon ball, midori sour, milk punch, monkey gland, naked and famous, new york sour, nuclear daiquiri, old cuban, painkiller, paper plane, paradise, penicillin, picante, pink lady, pisco sour, planter's punch, ramos, roffignac, rob roy, rose kennedy, rossini, rusty nail, rum punch, rum runner, russian spring punch, salty dog, scorpion, scorpion bowl, seven and seven, sgroppino, sherry cobbler, singapore, sloe gin fizz, southside, spicy fifty, spritz veneziano, stinger, suffering bastard, swimming pool, tequila slammer, ti' punch, tequila sour, tinto de verano, tipperary, tommy's margarita, toronto, transfusion, trinidad sour, tuxedo, vieux carre, ve.n.to, ward eight, white lady, white negroni, woo woo, yellow bird, green tea shot, four horsemen, washington apple, bobbie burns, chartreuse swizzle, queen's park swizzle
100 pan galactic gargle blaster
`);
