// The sections in a few groups that always fit on the bar. A section the owner adds later goes to the last group (food) or by its kind (drinks).
export const GROUPS = {
  food: [
    { id: 'starters', name: 'Starters', full: 'Breakfast & starters', cats: ['break-fast', 'starters-soupes', 'salad-bar'] },
    { id: 'mains', name: 'Mains', full: 'Main dishes', cats: ['main-courses', 'grills-bbq', 'specialities', 'asian-dishes', 'sizzling', 'noodles'] },
    { id: 'fast', name: 'Burgers', full: 'Pizza & burgers', cats: ['pizza', 'burgers', 'sandwiches', 'wraps', 'pasta'] },
    { id: 'local', name: 'Local', full: 'Local food', cats: ['luwombo', 'boilo', 'ugali', 'veg-plates', 'boilo-2', 'gnut-box', 'accompagnements'] },
    { id: 'more', name: 'More', full: 'Snacks & more', cats: ['snacks', 'bakery', 'kids-menu', 'extras', 'reservation'] },
  ],
  drinks: [
    { id: 'coffee', name: 'Coffee', full: 'Coffee', cats: ['coffee', 'flavored-coffee', 'special-coffees', 'speciality-coffee', 'iced-coffee', 'blended-coffees'] },
    { id: 'tea', name: 'Tea', full: 'Tea', cats: ['tea', 'iced-tea', 'fruits-tea', 'iced-fruits-tea'] },
    { id: 'cold', name: 'Juices', full: 'Juices & soft drinks', cats: ['fresh-juices', 'smoothies', 'milk-shakes', 'mojito', 'soft-drinks'] },
    { id: 'bar', name: 'Bar', full: 'Beer & spirits', cats: ['beers', 'cocktail', 'whiskey', 'gin', 'vodka', 'tequila', 'cognac', 'liquors', 'liquor'] },
    { id: 'wine', name: 'Wine', full: 'Wine & champagne', cats: ['champagne', 'sparkling-wine', 'red-wines', 'white-wines', 'wines', 'wine-glasses'] },
  ],
};
export const groupOf = (c) => (GROUPS[c.section].find((g) => g.cats.includes(c.id)) || GROUPS[c.section].find((g) => g.id === (c.section === 'food' ? 'more' : c.layout === 'table' ? 'bar' : 'cold'))).id;
