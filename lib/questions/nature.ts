import { parse } from "./parse";

export const nature = parse("nature", `
? Name a mammal
10 dog, cat, elephant, lion, human = person, whale
15 platypus
30 bear, cow, horse, pig, tiger, dolphin, giraffe, monkey, mouse, rabbit, sheep, zebra, wolf, kangaroo, gorilla, bat, deer, fox, goat, rat, chimpanzee = chimp, panda, koala, squirrel, seal
60 hippo = hippopotamus, rhino = rhinoceros, camel, donkey, hedgehog, otter, moose, leopard, cheetah, jaguar, panther, orangutan, raccoon, skunk, sloth, hamster, guinea pig, beaver, badger, blue whale, orca = killer whale, polar bear, walrus, sea lion, manatee, buffalo = bison, llama, alpaca, hyena, meerkat, lemur, hare, hyrax, antelope, gazelle, reindeer = caribou, elk, lynx, puma = cougar = mountain lion, coyote, armadillo, anteater, opossum = possum, porcupine, wombat, mole, baboon, chipmunk, gerbil, ferret, weasel, yak
85 aardvark, aardwolf, addax, agouti, aye-aye, babirusa, bandicoot, beluga = beluga whale, bilby, binturong, blackbuck, bobcat, bongo, bonobo, bushbaby = galago, capybara, caracal, chinchilla, civet, coati, colobus, colugo, dik-dik, dingo, dormouse, dugong, echidna, eland, ermine = stoat, fennec = fennec fox, fossa, gaur, gemsbok, genet, gibbon, gnu = wildebeest, groundhog = woodchuck, guanaco, honey badger, humpback whale = humpback, ibex, impala, jackal, kinkajou, kudu, lemming, loris = slow loris, macaque, mandrill, maned wolf, margay, markhor, marmoset, marmot, marten = pine marten, mink, mongoose, muntjac, muskox, muskrat, narwhal, numbat, nutria = coypu, nyala, ocelot, okapi, oryx, pangolin, peccary, pika, pipistrelle, pony, porpoise, potoroo, prairie dog, pronghorn, pudu, quokka, quoll, raccoon dog = tanuki, red panda, sable, saiga, serval, shrew, snow leopard, solenodon, sperm whale, springbok, sugar glider, sun bear, takin, tamarin, tapir, tarsier, tasmanian devil, tenrec, tree kangaroo, vicuna, vole, wallaby, warthog, water buffalo, wild boar = boar, wolverine, zebu, zorilla, narwhale
100 pink fairy armadillo

? Name a bird
10 eagle, parrot, pigeon, chicken, penguin
15 dodo
30 owl, duck, robin, crow, flamingo, ostrich, seagull = gull, swan, peacock, hawk, sparrow, turkey, goose, hummingbird, woodpecker, raven, dove, blue jay
60 falcon, cardinal, canary, blackbird, magpie, pelican, toucan, vulture, stork, heron, kingfisher, emu, kiwi, budgie = budgerigar = parakeet, cockatoo, cockatiel, macaw, albatross, puffin, swallow, finch, goldfinch, pheasant, quail, rooster = cockerel, bald eagle, barn owl, kookaburra, lovebird, condor, osprey, crane, cuckoo, lark, nightingale, starling, kestrel, buzzard, mockingbird, chickadee, wren, oriole, roadrunner, partridge, blue tit, great tit, jay, cassowary
85 avocet, barbet, bee-eater, bittern, booby = blue-footed booby, bowerbird, bullfinch, bunting, bustard, caracara, chaffinch, chough, coot, cormorant, corncrake, cowbird, curlew, dipper, dunlin, dunnock, egret, eider, firecrest, flycatcher, frigatebird, gannet, goldcrest, grackle, great auk, grebe, grouse, guillemot, guineafowl, harpy eagle, hoatzin, hobby, hoopoe, hornbill, ibis, jackdaw, junco, kakapo, kea, killdeer, kite = red kite, kittiwake, lapwing, linnet, loon = diver, lorikeet, lyrebird, macaroni penguin, mallard, martin = house martin, merganser, merlin, moorhen, mynah = myna, nighthawk, nightjar, nutcracker, nuthatch, oxpecker, oystercatcher, painted bunting, peregrine falcon = peregrine, petrel, pipit, plover, ptarmigan, quetzal = resplendent quetzal, rail, razorbill, redstart, rhea, rook, sandpiper, secretary bird, shelduck, shoebill, shrike, siskin, skua, skylark, snipe, snowy owl, spoonbill, sunbird, swift, tanager, teal, tern = arctic tern, thrush = song thrush, treecreeper, turaco, turnstone, vireo, wagtail, warbler, waxwing, weaver, whippoorwill, wigeon, willet, wood duck, woodcock, yellowhammer
100 andean cock-of-the-rock = cock-of-the-rock

? Name a dog breed
10 labrador = labrador retriever = lab, poodle, german shepherd = alsatian, golden retriever, chihuahua, bulldog
15 shiba inu = shiba
30 beagle, pug, dalmatian, husky = siberian husky, rottweiler, boxer, dachshund = sausage dog = wiener dog, yorkshire terrier = yorkie, corgi, great dane, shih tzu, doberman = dobermann, french bulldog = frenchie, border collie = collie, jack russell = jack russell terrier, pitbull
60 saint bernard = st bernard, greyhound, pomeranian, maltese, cocker spaniel = spaniel, chow chow = chow, basset hound, bichon frise, shar pei, akita, whippet, schnauzer, pekingese, mastiff, bloodhound, australian shepherd, springer spaniel, cavalier king charles spaniel = king charles spaniel = cavalier, newfoundland, old english sheepdog, staffordshire bull terrier = staffy, bull terrier, boston terrier, west highland terrier = westie, samoyed, irish setter, papillon, weimaraner, pointer, scottish terrier = scottie, bernese mountain dog = bernese, malamute = alaskan malamute, afghan hound
85 affenpinscher, airedale = airedale terrier, american bully, basenji, beauceron, bearded collie, bedlington terrier, belgian malinois = malinois, bergamasco, border terrier, borzoi, bouvier = bouvier des flandres, boerboel, boykin spaniel, briard, brittany = brittany spaniel, brussels griffon, bullmastiff, cairn terrier, cane corso, canaan dog, catahoula, chinese crested, clumber spaniel, coton de tulear, curly coated retriever, dandie dinmont, deerhound = scottish deerhound, dogo argentino, dogue de bordeaux, english setter, eurasier, field spaniel, flat coated retriever, fox terrier, foxhound, german pinscher, german shorthaired pointer, gordon setter, great pyrenees = pyrenean mountain dog, harrier, havanese, hovawart, irish terrier, irish water spaniel, irish wolfhound = wolfhound, italian greyhound, jindo, kelpie, keeshond, kerry blue terrier, komondor, kooikerhondje, kuvasz, lagotto romagnolo, lakeland terrier, leonberger, lhasa apso, lowchen, lurcher, manchester terrier, markiesje, miniature pinscher, munsterlander, neapolitan mastiff, norfolk terrier, norwegian elkhound = elkhound, norwich terrier, nova scotia duck tolling retriever, otterhound, pharaoh hound, plott hound, podenco, portuguese water dog, presa canario, puli, pumi, rat terrier, redbone coonhound = coonhound, rhodesian ridgeback, saluki, schipperke, sealyham terrier, shetland sheepdog = sheltie, silky terrier, skye terrier, sloughi, spitz, stabyhoun, sussex spaniel, swedish vallhund, thai ridgeback, tibetan mastiff, tibetan terrier, toy fox terrier, treeing walker coonhound, vizsla, welsh terrier, wheaten terrier, xoloitzcuintli = xolo, cattle dog = blue heeler = australian cattle dog, labradoodle, cockapoo, puggle, cavapoo, goldendoodle
100 norwegian lundehund

? Name an animal you might see on a safari in Africa
10 lion, elephant, giraffe, zebra
15 honey badger
30 rhino = rhinoceros, hippo = hippopotamus, cheetah, leopard, crocodile, buffalo = cape buffalo, hyena, gazelle, antelope, ostrich, gorilla, monkey, meerkat, warthog, wildebeest = gnu
60 baboon, impala, flamingo, vulture, chimpanzee = chimp, snake, springbok, kudu, jackal, wild dog = african wild dog = painted dog, mongoose, aardvark, oryx, eland, lemur, camel, python, black mamba, porcupine, pangolin, eagle, turtle = tortoise, lizard, chameleon, rhinoceros beetle, dung beetle, guineafowl, bat, mosquito, tsetse fly, termite, scorpion, fennec fox, caracal, serval, hedgehog
85 aardwolf, addax, african grey parrot, bat-eared fox, black rhino, blesbok, bongo, bonobo, bushbaby, bushbuck, bushpig, civet, colobus, crowned crane = crane, cobra, dik-dik, duiker, egret, fish eagle, gemsbok, genet, gerenuk, grysbok, hare, hartebeest, hornbill, hyrax = dassie, ibis, klipspringer, kingfisher, lilac-breasted roller, lechwe, lovebird, mandrill, marabou stork, monitor lizard, naked mole-rat, nyala, okapi, oribi, oxpecker, pelican, puff adder, reedbuck, roan, sable, secretary bird, sitatunga, spoonbill, springhare, steenbok, suni, topi, tsessebe, vervet monkey, waterbuck, weaver, white rhino, wildcat, goliath frog, goliath beetle, african penguin = penguin, shoebill, stork, elephant shrew = sengi
100 zorilla

? Name an animal that lives in the wild in Australia
10 kangaroo, koala
15 platypus
30 wombat, tasmanian devil, dingo, emu, crocodile = saltwater crocodile = saltie, wallaby, snake, spider, kookaburra, shark = great white shark, possum = opossum, echidna
60 cockatoo, redback spider = redback, funnel-web spider = funnel web, huntsman spider = huntsman, cassowary, quokka, bandicoot, camel, rabbit, fox, cane toad, box jellyfish = jellyfish, blue-ringed octopus, stonefish, galah, magpie, sugar glider, bilby, flying fox = fruit bat = bat, frilled lizard, goanna, taipan = inland taipan, brown snake = eastern brown snake, tiger snake, black swan, parrot, lorikeet = rainbow lorikeet, penguin = little penguin = fairy penguin, dolphin, whale, turtle, seal, lizard, frog, stingray, dugong, tree kangaroo, pelican, eagle = wedge-tailed eagle
85 numbat, quoll, potoroo, bettong, pademelon, wallaroo, thorny devil, bearded dragon, blue-tongued lizard = blue tongue, shingleback, lyrebird, bowerbird, budgerigar = budgie, cockatiel, ibis = bin chicken = white ibis, tawny frogmouth, brolga, curlew, kea, lungfish, barramundi, yabby, witchetty grub, bogong moth, bull ant = bulldog ant, green ant, cicada, magpie goose, masked lapwing = plover, mulgara, dunnart, antechinus, phascogale, marsupial mole, rakali = water rat, glider, cuscus, sea lion, leafy sea dragon = sea dragon, cone snail, irukandji, mosquito, water buffalo = buffalo, brumby = horse, deer, pig = feral pig, cat = feral cat, donkey, goat, noisy miner, currawong, rosella, death adder, carpet python = python, fly, gecko, whale shark, manta ray, clownfish, seahorse, wobbegong, galaxias, skink, mouse, crab, olive python
100 peacock spider

? Name an animal that lives on a farm
10 cow = bull = cattle, pig, chicken = hen, sheep, horse
15 llama
30 goat, duck, rooster = cockerel, turkey, dog = sheepdog, cat, donkey, goose, lamb, rabbit, mouse
60 alpaca, pony, bee = honeybee, rat, calf, piglet, chick, ox, mule, fish = trout = salmon, ostrich, crow, barn owl = owl, fox, fly, emu, buffalo = bison, snail, duckling, worm = earthworm
85 quail, guineafowl, peacock, pheasant, pigeon, mink, water buffalo, deer, yak, silkworm, crocodile, ferret, hare, mole, camel, swan, spider, swallow, goldfish, guinea pig, reindeer, oyster, mealworm, cricket, shrimp, hamster, sparrow, squirrel, kangaroo, weasel, badger, hedgehog, frog, toad, tick, grasshopper, locust, zebu, chinchilla
100 cochineal

? Name an insect
10 ant, bee, butterfly, mosquito, fly
15 cockroach = roach
30 ladybug = ladybird, grasshopper, beetle, wasp, moth, dragonfly, cricket, praying mantis = mantis, flea, termite, hornet, firefly = lightning bug, caterpillar
60 locust, bumblebee, louse = lice, earwig, stick insect = walking stick, cicada, fruit fly, horsefly, gnat, midge, aphid = greenfly, stink bug, dung beetle, silverfish, bed bug, stag beetle, weevil, fire ant, monarch butterfly = monarch, damselfly, mayfly, honeybee, yellowjacket, daddy longlegs = crane fly, bluebottle, housefly, june bug, maggot, katydid = bush cricket, leaf insect, water strider = pond skater, scarab, tsetse fly, silkworm, bullet ant, army ant, leafcutter ant
85 ant lion, assassin bug, backswimmer, blowfly, botfly, caddisfly, carpenter ant, carpenter bee, click beetle, cockchafer, cochineal, colorado beetle, deathwatch beetle, diving beetle, goliath beetle, hawk moth, hercules beetle, hoverfly, ichneumon wasp, jewel beetle, kissing bug, lacewing, lanternfly, leafhopper, longhorn beetle, luna moth, mealybug, mole cricket, atlas moth, painted lady, peacock butterfly, potato bug, psyllid, red admiral, rhinoceros beetle, rove beetle, sawfly, scale insect, shield bug, soldier fly, springtail, stonefly, swallowtail, thrips, treehopper, velvet ant, water boatman, water scorpion, weta, whitefly, woodworm, booklouse, blackfly, sandfly, robber fly, scorpionfly, snakefly, froghopper, giant water bug, mealworm, murder hornet, cabbage white, tarantula hawk, bombardier beetle
100 rosy maple moth

? Name something that lives in the sea
10 shark, whale, dolphin, octopus, clownfish = fish
15 blobfish
30 jellyfish, crab, seahorse, starfish = sea star, lobster, squid, turtle = sea turtle, stingray = ray, tuna, shrimp = prawn, coral, seal, orca = killer whale, swordfish, salmon, eel, blue whale, clam
60 sea lion, walrus, manatee, pufferfish, hammerhead = hammerhead shark, great white shark = great white, manta ray, oyster, mussel, sea urchin, anglerfish, narwhal, sponge = sea sponge, krill, plankton, sea anemone = anemone, barracuda, cod, mackerel, herring, sardine, sea cucumber, seaweed, kelp, electric eel, moray eel, hermit crab, sperm whale, humpback whale, giant squid, cuttlefish, beluga, penguin, otter = sea otter, angelfish, blue tang, marlin, tiger shark, whale shark, sea snake, snail, halibut, anchovy, sunfish = mola mola, lionfish, catfish
85 abalone, barnacle, barreleye, basking shark, bioluminescent algae = algae, blue dragon = glaucus, blue-ringed octopus, box jellyfish, brittle star, butterflyfish, chiton, coelacanth, colossal squid, cone snail, conch, copepod, cookiecutter shark, cusk eel, damselfish, dragonfish, dugong, dumbo octopus, fangtooth, feather star, flounder, flying fish, frilled shark, garden eel, giant isopod = isopod, goblin shark, goby, grouper, gulper eel, hagfish, horseshoe crab, hatchetfish, icefish, lamprey, leafy sea dragon = sea dragon, lanternfish, leatherback, limpet, mahi-mahi, mako = mako shark, mandarinfish, mantis shrimp, megamouth, mimic octopus, monkfish, nautilus, nudibranch = sea slug, nurse shark, oarfish, parrotfish, pilot whale, pipefish, pistol shrimp, polychaete = bristle worm, porpoise, portuguese man o' war = man o war, pyrosome, remora, right whale, sailfish, salp, sand dollar, sawfish, scallop, sea cow, sea lettuce, sea pen, sea spider, shipworm, siphonophore, skate, snapper, spider crab, squat lobster, stonefish, sturgeon, tripod fish, triggerfish, trilobite, tube worm = giant tube worm, vampire squid, viperfish, whelk, wolffish, wrasse, yeti crab, zooplankton, tardigrade, cockle, mullet, sea bass
100 immortal jellyfish

? Name a dinosaur or other prehistoric animal
10 Tyrannosaurus rex = t rex = tyrannosaurus, Triceratops, Velociraptor = raptor, Stegosaurus
15 Megalodon
30 Brontosaurus, Pterodactyl, Brachiosaurus, Diplodocus, Spinosaurus, woolly mammoth = mammoth, saber-toothed tiger = sabre-toothed tiger = smilodon = saber tooth tiger, Ankylosaurus, dodo
60 Allosaurus, Iguanodon, Dilophosaurus, Parasaurolophus, Plesiosaurus = plesiosaur, Ichthyosaurus = ichthyosaur, Mosasaurus = mosasaur, Apatosaurus, Pachycephalosaurus, Compsognathus, Archaeopteryx, Giganotosaurus, Indominus rex, Protoceratops, Pteranodon, trilobite, ammonite, ground sloth = giant sloth, cave bear, Megaraptor, Carnotaurus, woolly rhino, Gallimimus, Oviraptor, mastodon, dire wolf, Indoraptor
85 Abelisaurus, Achelousaurus, Albertosaurus, Amargasaurus, Anomalocaris, Argentinosaurus, auroch = aurochs, Baryonyx, Beipiaosaurus, Camarasaurus, Camptosaurus, Carcharodontosaurus, Caudipteryx, Centrosaurus, Ceratosaurus, Chasmosaurus, Coelophysis, Concavenator, Corythosaurus, Cryolophosaurus, Deinocheirus, Deinonychus, Dimetrodon, Dimorphodon, Doedicurus, Dracorex, Dreadnoughtus, Dromaeosaurus, Dunkleosteus, Edmontosaurus, Elasmosaurus, Eoraptor, Euoplocephalus, Gastonia, glyptodon, Gorgosaurus, Hadrosaurus = hadrosaur, Herrerasaurus, Hypsilophodon, Irish elk = megaloceros, Kentrosaurus, Kosmoceratops, Kronosaurus, Lambeosaurus, Leedsichthys, Liopleurodon, Lystrosaurus, Maiasaura, Majungasaurus, Mamenchisaurus, Megalosaurus, Megatherium, Meganeura, Microraptor, Nanotyrannus, Nigersaurus, Nodosaurus, Ornithomimus, Ouranosaurus, Patagotitan, Pentaceratops, Plateosaurus, Psittacosaurus, Quetzalcoatlus, Rugops, Saltasaurus, Sarcosuchus, Saurophaganax, Scelidosaurus, Sinosauropteryx, Stygimoloch, Struthiomimus, Styracosaurus, Suchomimus, Tarbosaurus, terror bird, Therizinosaurus, Thescelosaurus, Tiktaalik, Titanoboa, Titanosaurus, Torosaurus, Torvosaurus, Troodon, Tylosaurus, Utahraptor, Yutyrannus, Zuniceratops, Basilosaurus, Arthropleura, Edmontonia, Pliosaurus = pliosaur, Hallucigenia, Helicoprion
100 Micropachycephalosaurus

? Name a tree
10 oak, pine, maple, palm = palm tree, apple = apple tree, christmas tree
15 baobab
30 birch, willow = weeping willow, cherry = cherry blossom, redwood, cedar, elm, ash, fir, spruce, lemon, orange, coconut, beech, olive, bonsai, sycamore, chestnut = horse chestnut
60 aspen, bamboo, banana, banyan, cypress, dogwood, eucalyptus = gum tree, ebony, fig, hazel, hickory, holly, juniper, larch, lime = linden, magnolia, mahogany, mango, mangrove, pear, peach, plum, poplar, rubber tree, sequoia = giant sequoia, teak, walnut, yew, acacia, alder, almond, avocado, balsa, cottonwood, evergreen, hawthorn, hemlock, laurel, monkey puzzle = monkey puzzle tree, pecan, rowan, sweetgum, tulip tree, joshua tree, jacaranda, date palm, douglas fir, cocoa = cacao, conker
85 alligator juniper, araucaria, argan, black locust = locust, box elder, bottlebrush, boxwood, breadfruit, bristlecone pine, buckeye, buckthorn, camphor, carob, cashew, casuarina, catalpa, cinchona, clove, cork oak, crabapple, crape myrtle, dragon blood tree = dragon tree, durian, elder = elderberry, flame tree, frangipani = plumeria, ginkgo, guava, hackberry, hornbeam, ironwood, jackfruit, jarrah, judas tree, kapok, karri, kauri, koa, laburnum, lilac, live oak, lychee, macadamia, medlar, mesquite, mimosa, moringa, mulberry, neem, nutmeg, osage orange, ohia, paperbark, papaya, paulownia, pawpaw, persimmon, pistachio, pohutukawa, pomegranate, quince, rainbow eucalyptus, rosewood, sandalwood, sassafras, silver birch, sugar maple, sumac, sweet chestnut, tamarind, tamarisk, tree of heaven, tree fern, wattle, whitebeam, witch hazel, wych elm, yellowwood, ylang-ylang, zelkova, traveller's palm, sausage tree
100 manchineel

? Name a flower
10 rose, tulip, sunflower, daisy, lily
15 venus flytrap
30 orchid, daffodil, dandelion, violet, poppy, lavender, carnation, iris, hibiscus, lotus, peony, marigold, cherry blossom, pansy, lilac, hydrangea, jasmine
60 begonia, bluebell, buttercup, camellia, chrysanthemum, crocus, dahlia, forget-me-not, foxglove, freesia, gardenia, geranium, gladiolus, heather, hyacinth, magnolia, morning glory, petunia, primrose, snapdragon, snowdrop, sweet pea, water lily, wisteria, zinnia, aster, azalea, bougainvillea, clover, honeysuckle, poinsettia, rhododendron, daylily, lily of the valley, baby's breath, black-eyed susan, edelweiss, fuchsia, impatiens = busy lizzie, chamomile, tiger lily, calla lily
85 agapanthus, allium, alstroemeria, alyssum, amaranth, amaryllis, anemone, angelica, anthurium, aquilegia = columbine, arum, astilbe, aubrieta, bergamot = bee balm, bird of paradise, bleeding heart, bottlebrush, calendula, campanula = bellflower, canna, catmint, celandine, clematis, coneflower = echinacea, coreopsis, cornflower, corpse flower = titan arum, cosmos, cowslip, cyclamen, delphinium, dianthus, evening primrose, forsythia, frangipani = plumeria, fritillary = snake's head fritillary, gaillardia, gazania, gentian, gerbera, goldenrod, heliotrope, hellebore, hollyhock, hosta, indian paintbrush, king protea = protea, kangaroo paw, larkspur, lantana, liatris, lisianthus, lobelia, love-in-a-mist = nigella, lupin = lupine, mimosa, monkshood = wolfsbane = aconite, muscari = grape hyacinth, myrtle, narcissus, nasturtium, nemesia, oleander, oxeye daisy, passion flower, penstemon, periwinkle, phlox, pitcher plant, plumbago, ragwort, ranunculus, red hot poker, rafflesia, rudbeckia, salvia, saxifrage, scabious, sedum, speedwell, stargazer lily, statice, stock, strelitzia, sweet william, thistle, trillium, tuberose, verbena, viola, wallflower, waratah, yarrow
100 bat flower

? Name a reptile or an amphibian
10 snake, frog, crocodile, lizard, turtle
15 axolotl
30 alligator, toad, tortoise, gecko, chameleon, iguana, salamander, komodo dragon, rattlesnake, cobra, python, newt, anaconda, sea turtle
60 viper, black mamba = mamba, boa constrictor = boa, tree frog, poison dart frog, bearded dragon, skink, king cobra, grass snake, adder, bullfrog, corn snake, sidewinder, garter snake, coral snake, monitor lizard, cane toad, copperhead, cottonmouth = water moccasin, t rex = tyrannosaurus = dinosaur, tadpole, gila monster, terrapin, snapping turtle, slow worm, leatherback = leatherback turtle, tuatara, caiman, leopard gecko, green iguana
85 agama, african dwarf frog, anole, asp, basilisk, blue-tongued skink, boomslang, box turtle, bushmaster, caecilian, chuckwalla, crested gecko, death adder, diamondback, fer-de-lance, fire salamander, fire-bellied toad, flying dragon = draco, frilled lizard, gaboon viper, galapagos tortoise, gharial, glass frog, glass lizard, goanna, goliath frog, green mamba, hawksbill, hellbender, hognose = hognose snake, horned frog = pacman frog, horned lizard, hyla, inland taipan = taipan, kingsnake, krait, leopard frog, loggerhead, matamata, marine iguana, midwife toad, milk snake, moloch = thorny devil, mudpuppy, natterjack = natterjack toad, olm, puff adder, race runner, racer = black racer, rat snake, reticulated python, sea snake, siren, slider = red-eared slider, spadefoot toad, spring peeper, sand lizard, surinam toad, tegu, tiger snake, tokay gecko, wall lizard, whiptail, wood frog, worm lizard, xenopus, green anole, day gecko, perentie
100 hairy frog = wolverine frog

? Name a big or small wild cat
10 lion, tiger, leopard, cheetah
15 black panther = panther
30 jaguar, puma = cougar = mountain lion, lynx, snow leopard, bobcat
60 ocelot, wildcat = european wildcat, caracal, serval, white tiger, liger, siberian tiger, bengal tiger, sumatran tiger, clouded leopard, smilodon = saber-toothed cat = saber tooth tiger = sabre-toothed tiger
85 margay, pallas's cat = pallas cat = manul, sand cat, fishing cat, jungle cat, jaguarundi, oncilla, kodkod, black-footed cat, leopard cat, marbled cat, rusty-spotted cat, iberian lynx, canada lynx, eurasian lynx, african golden cat = golden cat, asian golden cat, flat-headed cat, geoffroy's cat, colocolo = pampas cat, andean cat = andean mountain cat, bay cat, florida panther, amur leopard, asiatic lion, barbary lion, tigon, african wildcat, scottish wildcat, chinese mountain cat, sunda clouded leopard, iriomote cat, cave lion
100 tigrina = northern tigrina

? Name a monkey, ape or other primate
10 gorilla, chimpanzee = chimp, orangutan, baboon, human = person
15 lemur
30 spider monkey, gibbon, howler monkey, mandrill, capuchin, macaque, marmoset, king kong = donkey kong
60 bonobo, ring-tailed lemur, proboscis monkey, rhesus monkey = rhesus macaque, squirrel monkey, tamarin = emperor tamarin, slow loris = loris, bushbaby = galago, tarsier, aye-aye, colobus, langur, japanese macaque = snow monkey, silverback = mountain gorilla, vervet monkey = vervet, golden lion tamarin, barbary macaque = barbary ape
85 cotton-top tamarin, drill, gelada, guenon, hamadryas baboon, indri, mangabey, mona monkey, mouse lemur, night monkey = owl monkey, patas monkey, pygmy marmoset, potto, saki, siamang, sifaka, silvery gibbon, snub-nosed monkey = golden snub-nosed monkey, titi = titi monkey, uakari = bald uakari, woolly monkey, neanderthal, homo erectus, gigantopithecus, diana monkey, douc = red-shanked douc, crab-eating macaque, celebes crested macaque, pig-tailed macaque, talapoin, angwantibo, muriqui, tapanuli orangutan, de brazza's monkey, grivet, lar gibbon, lion-tailed macaque, black howler
100 zanzibar red colobus = red colobus

? Name an animal with stripes or spots
10 zebra, tiger, leopard, cheetah, giraffe, dalmatian
15 okapi
30 jaguar, ladybug = ladybird, bee, skunk, clownfish, hyena, snow leopard, deer = fawn, raccoon, butterfly, cow, wasp, tabby cat = cat, chipmunk, badger
60 ocelot, lynx, bongo, tapir, whale shark, wild boar = boar, zebrafish, coral snake, garter snake, king snake, lionfish, salamander = fire salamander, leopard gecko, appaloosa, leopard seal, tiger shark, mosquito = tiger mosquito, serval, caterpillar, hornet, numbat, kudu, manta ray = eagle ray, leopard frog, poison dart frog, guineafowl, lemur = ring-tailed lemur, red panda, tasmanian tiger = thylacine, civet, genet, moth, bobcat, fennec, owl = spotted owl, pufferfish, python, trout, horse, dog, pig, beetle, angelfish, octopus, mackerel
85 aardwolf, angelshark, axis deer = chital, banded mongoose, bandicoot, blue-ringed octopus, cobra, colorado beetle, cuscus, duiker, emperor angelfish, flamingo tongue snail, gila monster, harlequin shrimp, hoopoe, humbug damselfish, margay, moorish idol, morays = moray eel, nyala, paca, peacock spider, pallas's cat, quoll, sika deer, snow bunting, spotted hyena, starling, tenrec, triggerfish, turkey, woodpecker, zebra finch, zebra shark, zebra mussel, zorse, zonkey, sugar glider, sergeant major fish, cuttlefish, emu chick, mantis shrimp, perch, pike, spotted salamander, seal = harbor seal, wrasse, nightjar, gecko, leopard tortoise, hoverfly, banded sea krait = sea krait = sea snake
100 zebroid = zedonk

? Name an animal that is mostly awake at night
10 owl, bat, raccoon
15 kiwi
30 hedgehog, fox, cat, mouse, rat, opossum = possum, badger, skunk, moth, firefly, hamster, cockroach, koala, wolf, aardvark, coyote, sloth
60 wombat, beaver, hyena, leopard, bushbaby = galago, tarsier, slow loris = loris, porcupine, tasmanian devil, kangaroo, scorpion, cricket, mosquito, mole, gecko, sugar glider, armadillo, pangolin, lion, tiger, lynx, bobcat, otter, red panda, nightingale, frog, toad = tree frog, tarantula = spider, aye-aye, chinchilla, ferret, dormouse, flying squirrel, rabbit, deer, hippo = hippopotamus, crocodile, platypus, echidna, bilby, slug = snail, bed bug, catfish, octopus, black rhino, barn owl, hare, red fox, jaguar, ocelot
85 aardwolf, bandicoot, binturong, caracal, civet, coati, capybara, eel, fennec fox, fossa, frogmouth = tawny frogmouth, genet, gerbil, honey badger, jerboa, kakapo, kinkajou, kit fox, leopard cat, lobster, margay, marten, naked mole-rat, night heron, night monkey = owl monkey, nightjar, whippoorwill, nighthawk, numbat, pallas's cat, polecat, potto, potoroo, quoll, ringtail, sand cat, serval, shrew, tapir, tenrec, vampire bat, vole, weasel, woodcock, centipede, king snake, krait, coral snake, moray eel, nautilus, oilbird, stick insect, earwig, silverfish, termite, woodlouse, maned wolf, moonrat, paca, glider, cuscus, potoo = great potoo
100 solenodon

? Name a rodent
10 mouse, rat, hamster, squirrel
15 capybara
30 guinea pig, beaver, gerbil, chipmunk, porcupine, chinchilla
60 groundhog = woodchuck, prairie dog, gopher, lemming, vole, muskrat, marmot, dormouse, flying squirrel, field mouse, naked mole-rat, grey squirrel = gray squirrel, red squirrel, mole-rat, kangaroo rat, degu
85 agouti, cavy, coypu = nutria, deer mouse, ground squirrel, harvest mouse, hutia, jerboa, jird, mara = patagonian mara, mountain beaver, packrat = woodrat, paca, pacarana, pocket gopher, pocket mouse, springhare, viscacha, water vole, wood mouse, african pouched rat = pouched rat, souslik, cane rat, zokor, maned rat, spiny mouse, house mouse, brown rat, black rat, prehensile-tailed porcupine, gundi, cloud rat, tuco-tuco, scaly-tailed squirrel = anomalure, rock squirrel, fox squirrel, dassie rat, grasshopper mouse
100 long-eared jerboa

? Name a kind of shark, whale or dolphin
10 great white = great white shark, blue whale, hammerhead = hammerhead shark, orca = killer whale
15 megalodon
30 humpback = humpback whale, tiger shark, whale shark, sperm whale, bull shark, beluga = beluga whale, bottlenose dolphin = bottlenose, narwhal, nurse shark
60 basking shark, mako = mako shark = shortfin mako, reef shark = grey reef shark, blue shark, lemon shark, leopard shark, goblin shark, minke = minke whale, pilot whale, right whale, grey whale = gray whale, porpoise, thresher = thresher shark, pink river dolphin = river dolphin = pink dolphin = boto, fin whale, bowhead whale = bowhead, greenland shark, spinner dolphin, cookiecutter shark, blacktip = blacktip reef shark, whitetip = oceanic whitetip
85 angelshark, atlantic spotted dolphin, baiji, beaked whale = cuvier's beaked whale, bonnethead, bryde's whale, carpet shark, catshark, commerson's dolphin, common dolphin, cow shark, dogfish = spiny dogfish, dusky dolphin, dusky shark, dwarf lantern shark = lantern shark, epaulette shark, frilled shark, ganges river dolphin, hector's dolphin, maui's dolphin, horn shark, irrawaddy dolphin, megamouth = megamouth shark, melon-headed whale, porbeagle, port jackson shark, pygmy sperm whale, risso's dolphin, sand tiger shark = ragged-tooth shark, sandbar shark, sawshark, sei whale, silky shark, sixgill = sixgill shark, sleeper shark, smooth-hound, striped dolphin, swell shark, white-sided dolphin, wobbegong, zebra shark, vaquita, false killer whale, rough-toothed dolphin, galapagos shark, salmon shark, spade-toothed whale, bramble shark, pyjama shark
100 strap-toothed whale

? Name an animal that starts with the letter C
10 cat, cow, crocodile, camel
15 chameleon
30 cheetah, chicken, crab, chimpanzee = chimp, cobra, crow, caterpillar, chipmunk, coyote, cougar, canary, clownfish, cockroach, cricket, chinchilla, calf
60 caribou, catfish, centipede, chihuahua, clam, cockatoo, cod, collie, condor, coral, corgi, crane, crayfish = crawfish, cuckoo, cuttlefish, capybara, cardinal, carp, cassowary, chick, cicada, chickadee, cattle, collared dove, coral snake, corn snake, cub, colt, cormorant, cockatiel, cockerel, cockapoo
85 caecilian, caiman, caracal, caracara, chaffinch, chamois, chiton, chough, civet, coati, cockle, coelacanth, colobus, colugo, comb jelly, conch, coot, copperhead, cottonmouth, corncrake, coypu, crossbill, curlew, cuscus, cusk, capuchin, cacomistle, caddisfly, cape buffalo, capercaillie, cavy, chital, chow chow, chuckwalla, cichlid, colossal squid, cockchafer, copepod, crane fly, crested gecko, cane toad, camel spider, catbird, cleaner wrasse, clumber spaniel, cane corso, chub, cardinalfish, cinnamon bear, clydesdale
100 chevrotain

? Name an animal that starts with the letter P
10 pig, penguin, panda, parrot
15 platypus
30 peacock, pigeon, polar bear, panther, puppy, porcupine, puma, pony, pelican, python, piranha, puffin, poodle, pug, possum, pheasant, praying mantis, prawn, pufferfish
60 parakeet, partridge, porpoise, prairie dog, pangolin, plankton, perch, pike, pointer, pomeranian, pekingese, papillon, peregrine falcon = peregrine, piglet, pitbull, plaice, pit viper, puff adder, pygmy hippo, pygmy marmoset, proboscis monkey, pine marten, ptarmigan, pink river dolphin, pinscher, poison dart frog, pilot whale, pollock, peacock spider
85 paca, pademelon, paddlefish, painted dog, pallas's cat, parrotfish, peccary, petrel, pika, pilchard, pintail, pipefish, pipistrelle, pipit, plover, pochard, polecat, pond skater, potoo, potoroo, potto, pronghorn, przewalski's horse, pudu, puli, pumpkinseed, purple emperor, patas monkey, pearl oyster, pelican eel, periwinkle, pacman frog, painted turtle, palm civet, paradise flycatcher, pardelote, pigfish, pine siskin, pistol shrimp, planarian, platy, plesiosaur, poorwill, porbeagle, portuguese man o' war, portuguese water dog, pocket gopher, pterodactyl, pigmy shrew = pygmy shrew, percheron, palomino
100 pacarana

? Name a word for a baby animal, like puppy
10 kitten, calf, lamb, chick
15 joey
30 cub, foal, duckling, piglet, kid, pup, tadpole, bunny = kit
60 fawn, caterpillar, cygnet, gosling, hatchling, owlet, leveret, larva, fry, infant = baby, colt, filly, eaglet, whelp, nymph, kitty
85 alevin, cheeper, codling, cria, elver, ephyra, eyas, farrow, fingerling, fledgling, froglet, heifer, hoglet, maggot, nestling, parr, poult, polliwog = pollywog, pinkie = pinky, porcupette, pullet, shoat, shelduckling, smolt, snakelet, spat, spiderling, squab, weaner, yearling, grub, puggle, pluteus, veliger, nauplius, squeaker, turkey poult, planula, leptocephalus, antling, wriggler, cockerel, neonate
100 polyp

? Name a cat breed
10 siamese = siamese cat, persian = persian cat, maine coon, sphynx = sphinx
15 munchkin = munchkin cat
30 bengal, ragdoll, british shorthair, scottish fold, tabby, russian blue
60 american shorthair, birman, burmese, norwegian forest cat = norwegian forest, abyssinian, himalayan, calico, tortoiseshell, savannah, manx, domestic shorthair, exotic shorthair, devon rex, siberian, tuxedo, turkish angora, egyptian mau, domestic longhair, balinese, ginger = orange tabby, street cat = alley cat
85 american bobtail, american curl, american wirehair, aegean, asian, australian mist, bambino, bombay, british longhair, burmilla, california spangled, chantilly, chartreux, chausie, colorpoint shorthair, cornish rex, cymric, cyprus cat, donskoy, european shorthair, german rex, havana brown, highlander, japanese bobtail, javanese, khao manee, korat, kurilian bobtail, laperm, lykoi = werewolf cat, minuet = napoleon, nebelung, ocicat, ojos azules, oriental shorthair, peterbald, pixie-bob, raas, ragamuffin, selkirk rex, serengeti, singapura, snowshoe, sokoke, somali, suphalak, thai, tonkinese, toyger, turkish van, york chocolate, oriental longhair, brazilian shorthair, elf cat, arabian mau
100 ural rex

? Name an animal that no longer exists
10 dodo, mammoth = woolly mammoth, tyrannosaurus rex = t-rex = tyrannosaurus = dinosaur = dinosaurs, sabre-toothed tiger = saber-toothed tiger = smilodon = saber tooth tiger = sabre tooth tiger
15 megalodon
30 triceratops, tasmanian tiger = thylacine, velociraptor, stegosaurus, pterodactyl, woolly rhino = woolly rhinoceros, brachiosaurus, great auk, moa, passenger pigeon, giant sloth = ground sloth = megatherium, quagga, mastodon
60 aurochs, archaeopteryx, ankylosaurus, carolina parakeet, cave lion, cave bear, dire wolf, elephant bird, giant beaver, golden toad, haast's eagle, irish elk, ivory-billed woodpecker, mosasaurus, neanderthal = neanderthals, plesiosaur, pterosaur, spinosaurus, steller's sea cow, trilobite, western black rhino = black rhino, west african black rhinoceros, barbary lion, baiji = yangtze river dolphin, caribbean monk seal, pinta island tortoise = lonesome george, diplodocus, allosaurus, ammonite, short-faced bear, homo erectus, caspian tiger, javan tiger, bali tiger, cave hyena, pyrenean ibex
85 acanthostega, andrewsarchus, anomalocaris, arthropleura, atlas bear, atlas wild ass, bluebuck, bramble cay melomys, bubal hartebeest, caribbean sloth, chinese paddlefish, chalicotherium, cuban macaw, deinotherium, diprotodon, doedicurus, dimetrodon, dunkleosteus, dusky seaside sparrow, eastern cougar, elasmotherium, entelodont, eurypterid = sea scorpion, falkland islands wolf = warrah, gastric-brooding frog, giant lemur, gigantopithecus, glyptodon, guam flying fox, hallucigenia, heath hen, huia, ichthyosaur, iguanodon, indricotherium = paraceratherium, japanese wolf = honshu wolf, japanese sea lion, kauai oo, labrador duck, laughing owl, leedsichthys, liopleurodon, macrauchenia, marsupial lion = thylacoleo, megaloceros, meganeura, mexican grizzly, norfolk kaka, opabinia, paradise parrot, parasaurolophus, pig-footed bandicoot, protoceratops, procoptodon, quetzalcoatlus, rodrigues solitaire, saudi gazelle, schomburgk's deer, sea mink, sicilian wolf, sivatherium, spectacled cormorant, splendid poison frog, stephens island wren, syrian wild ass, tarpan, terror bird, tiktaalik, titanoboa, titanis, toolache wallaby, torosaurus, tylosaurus, utahraptor, wake island rail, xerces blue, pliosaur, megalania, homo habilis, denisovan, hipparion, eohippus, australopithecus, lesser bilby, desert rat-kangaroo
100 tecopa pupfish

? Name an animal with horns, antlers or tusks
10 deer = stag, elephant, rhino = rhinoceros, bull = cow = ox, goat
15 unicorn
30 moose, reindeer = caribou, ram = sheep, walrus, buffalo = water buffalo, antelope, bison, elk, triceratops, narwhal, wild boar = boar = warthog
60 gazelle, ibex, bighorn sheep, mammoth, kudu, oryx, impala, wildebeest = gnu, giraffe, yak, hippo = hippopotamus, longhorn = texas longhorn, mountain goat, musk ox, roe deer, fallow deer, markhor, pronghorn, springbok, highland cow, chameleon = jackson's chameleon, rhinoceros beetle, stag beetle, cape buffalo, devil = satan, pig = hog, red deer, snail
85 addax, argali, aoudad = barbary sheep, babirusa, banteng, blackbuck, blesbok, bongo, bushbuck, chamois, chital = axis deer, dik-dik, duiker, eland, elephant seal, four-horned antelope = chousingha, gaur, gemsbok, gerenuk, grysbok, hartebeest, hercules beetle, hog deer, horned lizard = horned toad, horned viper, hyrax, jacob sheep, klipspringer, lechwe, mastodon, mouflon, mule deer, muntjac, musk deer, nilgai, nyala, okapi, peccary, pere david's deer, pudu, puku, reedbuck, roan antelope, rhinoceros hornbill, sable antelope, saiga, sambar, saola, serow, sika deer, sitatunga, steenbok, takin, thorny devil, topi, tsessebe, tur, urial, vicuna, white-tailed deer, waterbuck, zebu, chevrotain, horned owl, horned puffin, longhorn beetle, unicornfish, gerenuk antelope, styracosaurus, dall sheep, goral, water deer, rocky mountain goat, tahr
100 tufted deer
`);
