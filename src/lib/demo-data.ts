export type MenuAddon = {
  id: string;
  name: string;
  price: number;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  allergens: string;
  addons: MenuAddon[];
};

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  categories: string[];
  image: string;
  distance: string;
  prepTime: string;
  open: boolean;
  delivery: boolean;
  deliveryFee: number;
  address: string;
  description: string;
  menu: MenuItem[];
};

export const categories = [
  { id: "Sve", label: "Sve", icon: "sparkles" },
  { id: "Pizza", label: "Pizza", icon: "pizza" },
  { id: "Burgeri", label: "Burgeri", icon: "burger" },
  { id: "Kava", label: "Kava", icon: "coffee" },
  { id: "Pekara", label: "Pekara", icon: "croissant" },
  { id: "Azijska", label: "Azijska", icon: "asian" },
  { id: "Zdravo", label: "Zdravo", icon: "salad" },
] as const;

const pizzaAddons: MenuAddon[] = [
  { id: "mozzarella", name: "Dodatna mozzarella", price: 1.5 },
  { id: "rukola", name: "Svježa rukola", price: 1 },
  { id: "chilli", name: "Chilli ulje", price: 0.5 },
];

const burgerAddons: MenuAddon[] = [
  { id: "cheese", name: "Dodatni sir", price: 1.2 },
  { id: "bacon", name: "Hrskava slanina", price: 1.8 },
  { id: "fries", name: "Porcija krumpirića", price: 2.5 },
];

const sharedAddons: MenuAddon[] = [
  { id: "bread", name: "Domaći kruh", price: 1 },
  { id: "sauce", name: "Dodatni umak", price: 0.7 },
];

export const restaurants: Restaurant[] = [
  {
    id: "pizzeria-mondo",
    name: "Pizzeria Mondo",
    cuisine: "Napolitanska pizza",
    categories: ["Pizza"],
    image: "/images/pizza-mondo.jpg",
    distance: "1,2 km",
    prepTime: "15–20 min",
    open: true,
    delivery: true,
    deliveryFee: 2.5,
    address: "Ilica 42, Zagreb",
    description: "Kruh od dugo dizanog tijesta, rajčica San Marzano i mozzarella iz peći na drva.",
    menu: [
      {
        id: "margherita",
        name: "Margherita",
        description: "San Marzano rajčica, fior di latte, svježi bosiljak i maslinovo ulje.",
        price: 9.5,
        image: "/images/pizza-mondo.jpg",
        category: "Pizze",
        allergens: "Gluten, mlijeko",
        addons: pizzaAddons,
      },
      {
        id: "diavola",
        name: "Diavola",
        description: "Rajčica, mozzarella, pikantna salama, chilli i origano.",
        price: 12,
        image: "/images/pizza-mondo.jpg",
        category: "Pizze",
        allergens: "Gluten, mlijeko",
        addons: pizzaAddons,
      },
      {
        id: "ortolana",
        name: "Ortolana",
        description: "Pečeno povrće, mozzarella, cherry rajčica i svježi bosiljak.",
        price: 11.5,
        image: "/images/pizza-mondo.jpg",
        category: "Pizze",
        allergens: "Gluten, mlijeko",
        addons: pizzaAddons,
      },
      {
        id: "tiramisu",
        name: "Tiramisu",
        description: "Domaći tiramisu s espressom i nježnim mascarpone kremom.",
        price: 4.8,
        image: "/images/pekara-mlinar.jpg",
        category: "Slatko",
        allergens: "Gluten, jaja, mlijeko",
        addons: [],
      },
    ],
  },
  {
    id: "burger-bb",
    name: "Burger Bar BB",
    cuisine: "Smash burgeri",
    categories: ["Burgeri"],
    image: "/images/burger-bb.jpg",
    distance: "850 m",
    prepTime: "10–15 min",
    open: true,
    delivery: true,
    deliveryFee: 1.9,
    address: "Tkalčićeva 18, Zagreb",
    description: "Sočni smash burgeri, svježe pecivo i umaci koje pripremamo svaki dan.",
    menu: [
      {
        id: "classic-smash",
        name: "Classic smash",
        description: "Dvije goveđe pločke, cheddar, kiseli krastavci i BB umak.",
        price: 10.9,
        image: "/images/burger-bb.jpg",
        category: "Burgeri",
        allergens: "Gluten, mlijeko, jaja",
        addons: burgerAddons,
      },
      {
        id: "bbq-smash",
        name: "BBQ smash",
        description: "Goveđa pločka, dimljeni cheddar, slanina i BBQ umak.",
        price: 11.9,
        image: "/images/burger-bb.jpg",
        category: "Burgeri",
        allergens: "Gluten, mlijeko",
        addons: burgerAddons,
      },
      {
        id: "fries",
        name: "Krumpirići s ružmarinom",
        description: "Zlatni krumpirići, ružmarin i ljubljeni BB umak.",
        price: 3.5,
        image: "/images/burger-bb.jpg",
        category: "Prilozi",
        allergens: "Može sadržavati gluten",
        addons: [],
      },
    ],
  },
  {
    id: "wok-wok",
    name: "Wok Wok",
    cuisine: "Azijska kuhinja",
    categories: ["Azijska"],
    image: "/images/azijski-wok.jpg",
    distance: "2,1 km",
    prepTime: "20–25 min",
    open: true,
    delivery: false,
    deliveryFee: 0,
    address: "Heinzelova 33, Zagreb",
    description: "Brzi wok, svježe povrće i umaci puni okusa, pripremljeni po narudžbi.",
    menu: [
      {
        id: "teriyaki-noodles",
        name: "Teriyaki rezanci",
        description: "Rezanci, piletina, povrće, sezam i teriyaki umak.",
        price: 10.5,
        image: "/images/azijski-wok.jpg",
        category: "Wok",
        allergens: "Gluten, soja, sezam",
        addons: sharedAddons,
      },
      {
        id: "veggie-wok",
        name: "Veggie wok",
        description: "Tofu, šitake, brokula, mrkva i đumbir s jasmin rižom.",
        price: 9.8,
        image: "/images/azijski-wok.jpg",
        category: "Wok",
        allergens: "Soja, sezam",
        addons: sharedAddons,
      },
      {
        id: "spring-rolls",
        name: "Proljetni rolniči",
        description: "Hrskavi rolniči s povrćem i slatko-ljutim umakom.",
        price: 4.5,
        image: "/images/azijski-wok.jpg",
        category: "Grickalice",
        allergens: "Gluten, soja",
        addons: [],
      },
    ],
  },
  {
    id: "zelena-zdjelica",
    name: "Zelena zdjelica",
    cuisine: "Zdravo i svježe",
    categories: ["Zdravo"],
    image: "/images/zdrava-zdjelica.jpg",
    distance: "1,7 km",
    prepTime: "10–15 min",
    open: true,
    delivery: true,
    deliveryFee: 2.2,
    address: "Vlaška 71, Zagreb",
    description: "Sezonske zdjelice, pečeno povrće i kombinacije koje drže sitim bez žurbe.",
    menu: [
      {
        id: "mediterranean-bowl",
        name: "Mediteranska zdjelica",
        description: "Kvinoja, slanutak, pečeno povrće, avokado i tahini dressing.",
        price: 10.2,
        image: "/images/zdrava-zdjelica.jpg",
        category: "Zdjelice",
        allergens: "Sezam",
        addons: sharedAddons,
      },
      {
        id: "green-bowl",
        name: "Green bowl",
        description: "Baby špinat, krastavac, edamame, sjemenke i citrusni dressing.",
        price: 9.6,
        image: "/images/zdrava-zdjelica.jpg",
        category: "Zdjelice",
        allergens: "Soja, sezam",
        addons: sharedAddons,
      },
      {
        id: "soup",
        name: "Krem juha od bundeve",
        description: "Pečena bundeva, đumbir, kokos i tostirane sjemenke.",
        price: 5.5,
        image: "/images/zdrava-zdjelica.jpg",
        category: "Juhe",
        allergens: "Bez deklariranih alergena",
        addons: [],
      },
    ],
  },
  {
    id: "pekara-mlinar",
    name: "Pekara Mlinar",
    cuisine: "Pekara i kava",
    categories: ["Pekara", "Kava"],
    image: "/images/pekara-mlinar.jpg",
    distance: "500 m",
    prepTime: "5–10 min",
    open: false,
    delivery: false,
    deliveryFee: 0,
    address: "Frankopanska 8, Zagreb",
    description: "Svježi lisnati kroasani, domaći kruh i kava za polagani početak dana.",
    menu: [
      {
        id: "butter-croissant",
        name: "Kroasan s maslacem",
        description: "Lisnati kroasan s pravim maslacem, svježe pečen.",
        price: 2.4,
        image: "/images/pekara-mlinar.jpg",
        category: "Pekara",
        allergens: "Gluten, mlijeko",
        addons: [],
      },
      {
        id: "cappuccino",
        name: "Cappuccino",
        description: "Espresso s svježe mlijekom i nježnom mliječnom pjenom.",
        price: 2.2,
        image: "/images/pekara-mlinar.jpg",
        category: "Kava",
        allergens: "Mlijeko",
        addons: [],
      },
      {
        id: "cinnamon-roll",
        name: "Cimet rolnica",
        description: "Mekana rolnica s cimetom, smeđim šećerom i glazurom.",
        price: 3.1,
        image: "/images/pekara-mlinar.jpg",
        category: "Slatko",
        allergens: "Gluten, mlijeko, jaja",
        addons: [],
      },
    ],
  },
];

export function getRestaurant(id: string) {
  return restaurants.find((restaurant) => restaurant.id === id);
}

export function formatPrice(value: number) {
  return `${value.toFixed(2).replace(".", ",")} €`;
}
